import type { BeforeSync } from '@payloadcms/plugin-search/types'
import type { Search } from '@/payload-types'
import { z } from 'zod'

const categorySchema = z.object({ id: z.number(), title: z.string().nullish() })
const sourcePostSchema = z.object({
  id: z.number(),
  // The search plugin also calls beforeSync for incomplete autosaved drafts.
  slug: z.string().nullish(),
  title: z.string().nullish(),
  categories: z.array(z.union([z.number(), categorySchema]).nullish()).nullish(),
  meta: z
    .object({
      title: z.string().nullish(),
      image: z.union([z.number(), z.object({ id: z.number() })]).nullish(),
      description: z.string().nullish(),
    })
    .nullish(),
})

export const beforeSyncWithSearch = (async ({ req, originalDoc, searchDoc }) => {
  const { slug, categories, title, meta } = sourcePostSchema.parse(originalDoc)
  const image = meta?.image
  const rows = categories ?? []
  const ids = rows.filter((category) => typeof category === 'number')
  const { docs } =
    ids.length === 0
      ? { docs: [] }
      : await req.payload.find({
          collection: 'categories',
          where: { id: { in: ids } },
          depth: 0,
          limit: 0,
          pagination: false,
          select: { title: true },
          req,
        })
  const byID = new Map(docs.map((doc) => [doc.id, doc]))

  return {
    ...searchDoc,
    slug,
    meta: {
      ...meta,
      title: meta?.title || title,
      image: typeof image === 'object' && image !== null ? image.id : image,
      description: meta?.description,
    },
    categories: rows.flatMap((category) => {
      const doc = typeof category === 'number' ? byID.get(category) : category
      return doc
        ? [{ relationTo: 'categories' as const, categoryID: String(doc.id), title: doc.title }]
        : []
    }),
  } satisfies Pick<Search, 'slug' | 'meta' | 'categories'>
}) satisfies BeforeSync
