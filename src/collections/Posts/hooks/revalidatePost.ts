import { postPath } from '@/routing/paths'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidateTag } from 'next/cache'

import type { Post } from '@/payload-types'
import { revalidateLocalizedPath } from '@/hooks/revalidateLocalizedPath'
import { PUBLIC_CACHE_TAGS } from '@/utilities/publicCache'
import { revalidatePublicCacheTags } from '@/hooks/revalidatePublicContent'

const revalidatePostPaths = (slug?: string | null) => {
  if (slug) revalidateLocalizedPath(postPath(slug))
  revalidateLocalizedPath('/posts')
}

export const revalidatePost: CollectionAfterChangeHook<Post> = ({
  doc,
  previousDoc,
  req: { payload, context },
}) => {
  if (context.disableRevalidate !== true) {
    if (doc._status === 'published') {
      payload.logger.info(`Revalidating post at slug: ${doc.slug}`)
      revalidatePostPaths(doc.slug)
      revalidatePublicCacheTags([PUBLIC_CACHE_TAGS.posts], payload.logger)
      revalidateTag('posts-sitemap', { expire: 0 })
    }

    // If the post was previously published, we need to revalidate the old path
    if (previousDoc._status === 'published' && doc._status !== 'published') {
      payload.logger.info(`Revalidating old post at slug: ${previousDoc.slug}`)
      revalidatePostPaths(previousDoc.slug)
      revalidatePublicCacheTags([PUBLIC_CACHE_TAGS.posts], payload.logger)
      revalidateTag('posts-sitemap', { expire: 0 })
    }
  }
  return doc
}

export const revalidateDelete: CollectionAfterDeleteHook<Post> = ({ doc, req: { context } }) => {
  if (context.disableRevalidate !== true) {
    revalidatePostPaths(doc?.slug)
    revalidatePublicCacheTags([PUBLIC_CACHE_TAGS.posts])
    revalidateTag('posts-sitemap', { expire: 0 })
  }

  return doc
}
