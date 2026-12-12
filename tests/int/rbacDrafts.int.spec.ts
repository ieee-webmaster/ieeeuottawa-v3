// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from 'vitest'
import type { SanitizedConfig } from 'payload'
import { createRequest } from '../helpers/payload'

let config: SanitizedConfig

beforeAll(async () => {
  vi.stubEnv('BLOB_READ_WRITE_TOKEN', 'vercel_blob_rw_audit_placeholder')
  vi.stubEnv('PAYLOAD_SECRET', 'test-only')
  vi.stubEnv('POSTGRES_URL', 'postgres://test:test@127.0.0.1:9/test')
  try {
    config = await (await import('@/payload.config')).default
  } finally {
    vi.unstubAllEnvs()
  }
})

async function prepareRequest(accessTags: unknown) {
  const { req } = await createRequest({ roles: [10] }, [
    {
      collectionPermissions: [{ collection: 'pages', actions: ['create', 'update'] }],
      tagPermissions: [
        { tag: 1, effect: 'allow', actions: ['create', 'update'] },
        { tag: 2, effect: 'deny', actions: ['create', 'update'] },
      ],
    },
  ])
  const payload = req.payload
  payload.config = config
  for (const collection of config.collections) {
    payload.collections[collection.slug] = { config: collection }
  }
  const stopBeforeWrite = new Error('Stop before database writes')
  const create = vi.fn(async (_args: { data: unknown }) => {
    throw stopBeforeWrite
  })
  payload.db = {
    ...payload.db,
    defaultIDType: 'number',
    beginTransaction: vi.fn(async () => null),
    create,
  }
  req.routeParams = { collection: 'pages' }
  req.query = { draft: 'true' }
  req.data = {
    title: 'Draft boundary test',
    slug: 'draft-boundary-test',
    hero: { type: 'none' },
    layout: [],
    accessTags,
  }
  const pages = payload.collections.pages.config
  const endpoint =
    pages.endpoints && pages.endpoints.find(({ method, path }) => method === 'post' && path === '/')
  if (!endpoint) throw new Error('Missing native pages create endpoint')
  return { create, endpoint, pages, req, stopBeforeWrite }
}

describe('RBAC numeric tag IDs at the native draft boundary', () => {
  it.each([[1, '02'], [1, ' 2'], false, [1, { id: null }]].map((value) => ({ value })))(
    'rejects denied or malformed tags before draft writes: $value',
    async ({ value }) => {
      const { create, endpoint, pages, req } = await prepareRequest(value)

      await expect(endpoint.handler(req)).rejects.toMatchObject({ status: 403 })
      expect(create).not.toHaveBeenCalled()
      expect(await pages.access.update({ req, data: req.data })).toBe(false)
    },
  )

  it('preserves allowed wire IDs for native draft writes', async () => {
    const id = '01'
    const { create, endpoint, req, stopBeforeWrite } = await prepareRequest([id])

    await expect(endpoint.handler(req)).rejects.toBe(stopBeforeWrite)
    expect(create).toHaveBeenCalledOnce()
    expect(create.mock.calls[0]?.[0].data).toMatchObject({ accessTags: [id], _status: 'draft' })
  })

  it('preserves native scalar relationship input', async () => {
    const id = 1
    const { create, endpoint, req, stopBeforeWrite } = await prepareRequest(id)

    await expect(endpoint.handler(req)).rejects.toBe(stopBeforeWrite)
    expect(create.mock.calls[0]?.[0].data).toMatchObject({ accessTags: id })
  })

  it('clears tags when the native form sends none', async () => {
    const value = 'none'
    const { create, endpoint, req, stopBeforeWrite } = await prepareRequest(value)

    await expect(endpoint.handler(req)).rejects.toBe(stopBeforeWrite)
    expect(create.mock.calls[0]?.[0].data).toMatchObject({ accessTags: [] })
  })
})
