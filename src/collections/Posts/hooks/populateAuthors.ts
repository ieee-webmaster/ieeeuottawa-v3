import type { CollectionAfterReadHook } from 'payload'
import type { Post } from '@/payload-types'

export const populateAuthors = (async ({ doc, req }) => {
  const ids = doc.authors?.map((author) => (typeof author === 'number' ? author : author.id))
  if (!ids || ids.length === 0) return doc

  // Users are private. Expose only the public byline, in the editor's order.
  const { docs } = await req.payload.find({
    collection: 'users',
    where: { id: { in: ids } },
    depth: 0,
    pagination: false,
    limit: 0,
    req,
    select: { name: true },
    overrideAccess: true,
  })
  const users = new Map(docs.map((user) => [user.id, user]))
  doc.populatedAuthors = ids.flatMap((id) => {
    const user = users.get(id)
    return user ? [{ id: String(id), name: user.name }] : []
  })
  return doc
}) satisfies CollectionAfterReadHook<Post>
