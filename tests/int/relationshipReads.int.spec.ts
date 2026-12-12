// @vitest-environment node
import { expect, it, vi } from 'vitest'
import { getPayload } from 'payload'
import { populateAuthors } from '@/collections/Posts/hooks/populateAuthors'
import { beforeSyncWithSearch } from '@/search/beforeSync'
import { resolveNavItems } from '@/plugins/payload-navigation/resolveNavItems'
import {
  getPageBySlug,
  getPostBySlug,
  getEventBySlug,
  getPublishedPageSlugs,
  getPublishedPostSlugs,
  getPublishedEventSlugs,
} from '@/utilities/publicCms'
import { createRequest } from '../helpers/payload'

vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('next/cache', () => ({ unstable_cache: (fn: unknown) => fn }))
vi.mock('payload', async (original) => ({
  ...(await original<typeof import('payload')>()),
  getPayload: vi.fn(),
}))

async function fixture() {
  const { req, find } = await createRequest()
  const docs = [2, 10].map((id) => ({
    id,
    name: String(id),
    title: String(id),
    slug: 'home',
    createdAt: '',
    updatedAt: '',
    email: 'private@example.org',
  }))
  find.mockResolvedValue({
    docs,
    limit: 0,
    totalDocs: 2,
    totalPages: 1,
    pagingCounter: 1,
    hasNextPage: false,
    hasPrevPage: false,
  })
  return { req, find }
}

it('loads public bylines once, dropping missing users and private fields', async () => {
  const { req, find } = await fixture()
  const collection = req.payload.config.collections[0]
  if (!collection) throw new Error('Missing collection')
  const result = await populateAuthors({
    req,
    collection,
    context: {},
    doc: {
      id: 1,
      title: 'Post',
      slug: 'post',
      createdAt: '',
      updatedAt: '',
      authors: [10, 4, 2],
      content: {
        root: { type: 'root', children: [], direction: null, format: '', indent: 0, version: 1 },
      },
    },
  })
  expect(result.populatedAuthors).toEqual([
    { id: '10', name: '10' },
    { id: '2', name: '2' },
  ])
  expect(find).toHaveBeenCalledTimes(1)
  expect(find.mock.calls[0]?.[0].req).toBe(req)
  expect(find.mock.calls[0]?.[0]).toMatchObject({
    collection: 'users',
    select: { name: true },
    where: { id: { in: [10, 4, 2] } },
  })
})

it('batches only unresolved category IDs and preserves mixed search order', async () => {
  const { req, find } = await fixture()
  const result = await beforeSyncWithSearch({
    req,
    payload: req.payload,
    collectionSlug: 'posts',
    originalDoc: { id: 1, categories: [10, null, { id: 7, title: 'Seven' }, 4, 2] },
    searchDoc: { title: 'Post', doc: { relationTo: 'posts', value: '1' } },
  })
  expect(result.categories.map((row) => row.title)).toEqual(['10', 'Seven', '2'])
  expect(find).toHaveBeenCalledTimes(1)
  expect(find.mock.calls[0]?.[0]).toMatchObject({
    collection: 'categories',
    where: { id: { in: [10, 4, 2] } },
  })
})

it('reads each public navigation collection once across fields and sort directions', async () => {
  const { req, find } = await fixture()
  vi.mocked(getPayload).mockResolvedValue(req.payload)
  const row = {
    kind: 'dropdown',
    dropdownMode: 'automatic',
    collection: 'posts',
    field: 'title',
  } as const
  const result = await resolveNavItems(
    [{ ...row, order: 'desc', includeAll: true }, row, { ...row, field: 'slug' }],
    { locale: 'fr' },
  )
  expect(
    result.map((item) => item.kind === 'dropdown' && item.items.map((link) => link.label)),
  ).toEqual([['All', '10', '2'], ['2', '10'], ['home']])
  expect(find).toHaveBeenCalledTimes(1)
  expect(find.mock.calls[0]?.[0]).toMatchObject({
    collection: 'posts',
    overrideAccess: false,
    locale: 'fr',
    select: { title: true, slug: true },
  })
})

it.each([
  ['pages', getPageBySlug, getPublishedPageSlugs],
  ['posts', getPostBySlug, getPublishedPostSlugs],
  ['events', getEventBySlug, getPublishedEventSlugs],
] as const)('separates public and draft %s lookups', async (collection, read, slugs) => {
  const { req, find } = await fixture()
  vi.mocked(getPayload).mockResolvedValue(req.payload)
  const query = { locale: 'fr', slug: 'home' } as const
  await read(query)
  await read({ ...query, draft: true })
  expect(await slugs()).toEqual(collection === 'pages' ? [] : [{ slug: 'home' }, { slug: 'home' }])
  expect(find.mock.calls.map(([args]) => args)).toMatchObject([
    { collection, locale: 'fr', overrideAccess: false, where: { slug: { equals: 'home' } } },
    { collection, draft: true, overrideAccess: true },
    { collection, draft: false, overrideAccess: false, select: { slug: true } },
  ])
})
