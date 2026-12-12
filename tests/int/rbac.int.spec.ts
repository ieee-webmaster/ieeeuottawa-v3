import { describe, expect, it, vi } from 'vitest'
import type { Page, User } from '@/payload-types'
import { fieldAffectsData } from 'payload/shared'
import { createRequest, testConfig } from '../helpers/payload'

import {
  buildCollectionAccess,
  buildGlobalAccess,
  buildTagWhere,
  canAccessTags,
  accessTagsSchema,
  getRoleIds,
  type RolePermission,
} from '../../src/plugins/payload-rbac/access'
import { ensureFirstUserIsSuperAdmin, rbacPlugin } from '../../src/plugins/payload-rbac'

describe('RBAC: id normalization', () => {
  it('extracts numeric role ids from a populated user', () => {
    expect(
      getRoleIds({ roles: [1, 2, { id: 3, name: 'Editor', createdAt: '', updatedAt: '' }] }),
    ).toEqual([1, 2, 3])
  })

  it('extracts numeric IDs from populated relationships', () => {
    expect(accessTagsSchema.safeParse([1, { id: '02' }, { id: 3, name: 'Public' }])).toEqual({
      success: true,
      data: [1, 2, 3],
    })
  })

  it.each(
    [
      [1, '1e0'],
      [1, 1.5],
    ].map((value) => ({ value })),
  )('rejects malformed input atomically: $value', ({ value }) => {
    expect(accessTagsSchema.safeParse(value).success).toBe(false)
  })
})

const pageAccess = {
  collection: 'pages',
  baseAccess: undefined,
  requireTagsForWrite: false,
  includeTagAccess: false,
}

describe('RBAC: collection access', () => {
  const pages = buildCollectionAccess(pageAccess)
  const users = buildCollectionAccess({ ...pageAccess, collection: 'users', selfUpdateField: 'id' })

  it('preserves base access for unauthenticated reads', async () => {
    const published = { _status: { equals: 'published' } }
    const posts = buildCollectionAccess({
      ...pageAccess,
      collection: 'posts',
      baseAccess: { read: () => published },
    })
    const { req } = await createRequest(null)
    expect(await posts.read({ req })).toEqual({ _status: { equals: 'published' } })
  })

  it('preserves explicit public create access for unauthenticated users', async () => {
    const forms = buildCollectionAccess({
      ...pageAccess,
      collection: 'form-submissions',
      baseAccess: { create: () => true },
    })
    const { req, find } = await createRequest(null)
    expect(await forms.create({ req })).toBe(true)
    expect(find).not.toHaveBeenCalled()
  })

  it('denies unauthenticated create by default', async () => {
    const { req } = await createRequest(null)
    expect(await pages.create({ req })).toBe(false)
  })

  it('denies updates when the user has no matching collection permissions', async () => {
    const { req } = await createRequest({}, [
      {
        collectionPermissions: [
          { collection: 'posts', actions: ['update'] },
          { collection: 'pages', actions: ['create'] },
        ],
      },
    ])
    expect(await pages.update({ req, data: {} })).toBe(false)
  })

  it('limits user updates to self without users:update', async () => {
    const { req } = await createRequest({ id: 42 })
    expect(await users.update({ req, data: {} })).toEqual({ id: { equals: 42 } })
  })

  it('grants full updates with users:update', async () => {
    const { req } = await createRequest({ id: 42 }, [
      { collectionPermissions: [{ collection: 'users', actions: ['update'] }] },
    ])
    expect(await users.update({ req, data: {} })).toBe(true)
  })
})

describe('RBAC: tag permissions', () => {
  const role: RolePermission = {
    tagPermissions: [
      { tag: 1, effect: 'allow', actions: ['update', 'delete'] },
      {
        tag: { id: 2, name: 'Private', slug: 'private', createdAt: '', updatedAt: '' },
        effect: 'deny',
        actions: ['update'],
      },
    ],
  }

  it('allows when one of the data tags matches an allow rule', () => {
    expect(canAccessTags([role], [1], 'update', false)).toBe(true)
    expect(canAccessTags([role], [1, 99], 'update', false)).toBe(true)
  })

  it('denies when no allow rules match', () => {
    expect(canAccessTags([role], [99], 'update', false)).toBe(false)
  })
})

describe('RBAC: tag where filters', () => {
  const role: RolePermission = {
    tagPermissions: [
      { tag: 1, effect: 'allow', actions: ['update'] },
      { tag: 2, effect: 'deny', actions: ['update'] },
    ],
  }

  it('returns null when there are no rules and tags are not required', () => {
    expect(buildTagWhere('accessTags', [], 'update', false)).toBeNull()
  })

  it('returns false when there are no rules and tags are required', () => {
    expect(buildTagWhere('accessTags', [], 'update', true)).toBe(false)
  })

  it('builds a permissive where with no required tags', () => {
    const where = buildTagWhere('accessTags', [role], 'update', false)
    expect(where).toMatchObject({
      and: [
        {
          or: [{ accessTags: { exists: false } }, { accessTags: { in: [1] } }],
        },
        { accessTags: { not_in: [2] } },
      ],
    })
  })

  it('builds a restrictive where when tags are required', () => {
    const where = buildTagWhere('accessTags', [role], 'update', true)
    expect(where).toMatchObject({
      and: [{ accessTags: { in: [1] } }, { accessTags: { not_in: [2] } }],
    })
  })
})

describe('RBAC: ensureFirstUserIsSuperAdmin', () => {
  const buildArgs = async (
    totalDocs: number,
    data: Partial<User>,
    user: Partial<User> | null = null,
  ) => {
    const { req, find } = await createRequest(user, [], totalDocs)
    await req.payload.init({
      config: {
        ...req.payload.config,
        telemetry: false,
        typescript: { ...req.payload.config.typescript, autoGenerate: false },
      },
      disableDBConnect: true,
      disableOnInit: true,
    })
    req.transactionID = 'test'
    req.payload.db.sessions.test = {
      db: req.payload.db.drizzle,
      resolve: async () => {},
      reject: async () => {},
    }
    // Only the transaction executor is mocked; these cases do not connect to a database.
    const execute = vi.spyOn(req.payload.db, 'execute').mockImplementation(async () => {
      expect(find).not.toHaveBeenCalled()
      return { command: 'SELECT', fields: [], oid: 0, rowCount: 1, rows: [] }
    })
    const collection = req.payload.config.collections.find(({ slug }) => slug === 'users')
    if (!collection) throw new Error('Missing users collection')
    return {
      args: { collection, context: req.context, data, operation: 'create' as const, req },
      find,
      execute,
    }
  }

  it('promotes when no users exist', async () => {
    const { args } = await buildArgs(0, { email: 'first@example.com' })
    expect(await ensureFirstUserIsSuperAdmin(args)).toMatchObject({ superAdmin: true })
  })

  it('locks before counting users and leaves subsequent users unprivileged', async () => {
    const { args, find, execute } = await buildArgs(1, { email: 'attacker@example.com' }, {})
    expect(await ensureFirstUserIsSuperAdmin(args)).not.toMatchObject({ superAdmin: true })
    expect(execute).toHaveBeenCalledOnce()
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({ collection: 'users', overrideAccess: true, req: args.req }),
    )
  })

  it('rejects a competing anonymous registration even when it supplies superAdmin', async () => {
    const { args } = await buildArgs(1, { email: 'attacker@example.com', superAdmin: true })
    args.req.payloadAPI = 'REST'
    await expect(ensureFirstUserIsSuperAdmin(args)).rejects.toMatchObject({ status: 403 })
  })

  it('refuses to promote without a transaction', async () => {
    const { args, find, execute } = await buildArgs(0, { email: 'first@example.com' })
    delete args.req.transactionID
    await expect(ensureFirstUserIsSuperAdmin(args)).rejects.toThrow(
      'requires a database transaction',
    )
    expect(find).not.toHaveBeenCalled()
    expect(execute).not.toHaveBeenCalled()
  })
})

describe('RBAC: superAdmin/roles field-level access', () => {
  const getCreateAccess = async (fieldName: string) => {
    const result = await rbacPlugin({ collections: ['pages'] })(testConfig)
    const users = result.collections?.find(({ slug }) => slug === 'users')
    const field = users?.fields.find((field) => fieldAffectsData(field) && field.name === fieldName)
    if (!field || !('access' in field) || !field.access?.create) {
      throw new Error(`Missing create access for ${fieldName}`)
    }
    return field.access.create
  }

  it.each([
    ['superAdmin', false, false],
    ['superAdmin', true, true],
    ['roles', false, false],
  ] as const)('create %s as superAdmin=%s returns %s', async (name, superAdmin, allowed) => {
    const create = await getCreateAccess(name)
    const { req } = await createRequest({ superAdmin })
    expect(create({ req })).toBe(allowed)
  })
})

describe('RBAC: tag updates', () => {
  const role: RolePermission = {
    collectionPermissions: [{ collection: 'pages', actions: ['update'] }],
    tagPermissions: [{ tag: 7, effect: 'allow', actions: ['update'] }],
  }
  const patch: Partial<Page> = { title: 'Patch without tags' }
  it.each([
    { requireTagsForWrite: true, data: { accessTags: [] }, allowed: false },
    { requireTagsForWrite: false, data: { accessTags: [] }, allowed: true },
    { requireTagsForWrite: true, data: patch, allowed: true },
  ])(
    'allows $data with required=$requireTagsForWrite: $allowed',
    async ({ requireTagsForWrite, data, allowed }) => {
      const { req } = await createRequest({}, [role])
      const access = buildCollectionAccess({
        ...pageAccess,
        includeTagAccess: true,
        requireTagsForWrite,
      })
      expect((await access.update({ req, data })) !== false).toBe(allowed)
    },
  )
})

describe('RBAC: loadRoles per-request cache', () => {
  it('only queries roles once per request across multiple access checks', async () => {
    const role: RolePermission = {
      collectionPermissions: [
        { collection: 'pages', actions: ['update'] },
        { collection: 'pages', actions: ['delete'] },
      ],
    }
    const { req, find } = await createRequest({}, [role])

    const access = buildCollectionAccess(pageAccess)
    expect(await access.update({ req, data: {} })).toBe(true)
    expect(await access.delete({ req })).toBe(true)

    expect(find).toHaveBeenCalledTimes(1)
    expect(find).toHaveBeenCalledWith(expect.objectContaining({ overrideAccess: true }))
  })
})

describe('RBAC: globals', () => {
  const header = buildGlobalAccess({ globalSlug: 'header', baseAccess: undefined })
  it('denies update for unauthenticated requests', async () => {
    const { req } = await createRequest(null)
    expect(await header.update({ req })).toBe(false)
  })

  it.each([
    [['update'], true],
    [['create', 'delete'], false],
  ] as const)('header permissions %j grant update: %s', async (actions, allowed) => {
    const { req } = await createRequest({}, [
      { collectionPermissions: [{ collection: 'header', actions: [...actions] }] },
    ])
    expect(await header.update({ req, data: {} })).toBe(allowed)
  })

  it('always allows update for super admins', async () => {
    const { req, find } = await createRequest({ superAdmin: true, roles: [] })
    expect(await header.update({ req, data: {} })).toBe(true)
    expect(find).not.toHaveBeenCalled()
  })
})

describe('RBAC: rbacPlugin global walk', () => {
  it('wraps only configured globals and lists them in the role editor', async () => {
    const baseConfig = {
      ...testConfig,
      globals: [
        { slug: 'header', access: { read: () => true }, fields: [] },
        { slug: 'footer', access: { read: () => true }, fields: [] },
        { slug: 'unmanaged', fields: [] },
      ],
    }
    const plugin = rbacPlugin({
      collections: ['pages'],
      globals: ['header', 'footer'],
    })
    const result = await plugin(baseConfig)
    const header = result.globals?.find((g) => g.slug === 'header')
    const footer = result.globals?.find((g) => g.slug === 'footer')
    const unmanaged = result.globals?.find((g) => g.slug === 'unmanaged')

    expect(typeof header?.access?.update).toBe('function')
    expect(typeof footer?.access?.update).toBe('function')
    expect(unmanaged?.access).toBeUndefined()

    const roles = result.collections?.find((c) => c.slug === 'roles')
    const collectionPermissions = roles?.fields.find(
      (field) => fieldAffectsData(field) && field.name === 'collectionPermissions',
    )
    if (collectionPermissions?.type !== 'array') throw new Error('Missing collection permissions')
    const collectionField = collectionPermissions.fields.find(
      (field) => fieldAffectsData(field) && field.name === 'collection',
    )
    if (collectionField?.type !== 'select') throw new Error('Missing collection options')
    const values = collectionField.options.map((option) =>
      typeof option === 'string' ? option : option.value,
    )

    expect(values).toContain('pages')
    expect(values).toContain('users')
    expect(values).toContain('header')
    expect(values).toContain('footer')
  })
})
