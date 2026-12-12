import assert from 'node:assert/strict'
import { getPageBySlug } from '../src/utilities/publicCms'
import { getPayload } from 'payload'
import config from '../src/payload.config'

// Query the migrated database with the real app config, without dev schema push.
assert.match(
  process.env.POSTGRES_URL ?? '',
  /^postgres:\/\/postgres:localtest@127\.0\.0\.1:\d+\/ieee_quality$/,
  'Use the disposable CI database',
)
const payload = await getPayload({ config })
try {
  const media = payload.collections.media.config.defaultPopulate
  assert.ok(payload.config.serverURL)
  assert.ok(media?.filename && media.url && media.mimeType)
  assert.ok(media.sizes && typeof media.sizes === 'object' && media.sizes.thumbnail)
  for (const size of Object.values(media.sizes)) {
    assert.partialDeepStrictEqual(size, { filename: true, url: true })
  }

  for (const { slug } of payload.config.collections) {
    await payload.find({ collection: slug, depth: 0, limit: 1, overrideAccess: true })
  }
  for (const { slug } of payload.config.globals) {
    await payload.findGlobal({ slug, depth: 0, overrideAccess: true })
  }

  // Exercise both sides of the actual public read policy against a migrated database.
  const slug = 'quality-' + crypto.randomUUID()
  const context = { disableRevalidate: true }
  const page = await payload.create({
    collection: 'pages',
    draft: true,
    context,
    data: {
      slug,
      title: 'Private draft',
      hero: { type: 'none' },
      layout: [{ blockType: 'content' }],
    },
  })
  const query = { slug, locale: 'en', draft: false } as const
  assert.equal(await getPageBySlug(query), null)
  assert.equal((await getPageBySlug({ ...query, draft: true }))?.id, page.id)
  await payload.update({
    collection: 'pages',
    id: page.id,
    context,
    data: { _status: 'published', title: 'Public page' },
  })
  assert.equal((await getPageBySlug(query))?.title, 'Public page')
} finally {
  await payload.destroy()
}
