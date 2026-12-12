import { eventPath } from '@/routing/paths'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import type { Event } from '@/payload-types'
import { revalidateLocalizedPath } from '@/hooks/revalidateLocalizedPath'
import { PUBLIC_CACHE_TAGS } from '@/utilities/publicCache'
import { revalidatePublicCacheTags } from '@/hooks/revalidatePublicContent'

const revalidateEventPaths = (slug?: string | null) => {
  if (slug) revalidateLocalizedPath(eventPath(slug))
  revalidateLocalizedPath('/events')
}

export const revalidateEvent: CollectionAfterChangeHook<Event> = ({
  doc,
  previousDoc,
  req: { payload, context },
}) => {
  if (context.disableRevalidate !== true) {
    if (doc._status === 'published') {
      revalidateEventPaths(doc.slug)
      revalidatePublicCacheTags([PUBLIC_CACHE_TAGS.events], payload.logger)
    }

    if (previousDoc?._status === 'published' && doc._status !== 'published') {
      payload.logger.info(`Revalidating old event at slug: ${previousDoc.slug}`)
      revalidateEventPaths(previousDoc.slug)
      revalidatePublicCacheTags([PUBLIC_CACHE_TAGS.events], payload.logger)
    }
  }

  return doc
}

export const revalidateDelete: CollectionAfterDeleteHook<Event> = ({ doc, req: { context } }) => {
  if (context.disableRevalidate !== true) {
    revalidateEventPaths(doc?.slug)
    revalidatePublicCacheTags([PUBLIC_CACHE_TAGS.events])
  }

  return doc
}
