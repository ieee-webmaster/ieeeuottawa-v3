import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath } from 'next/cache'

import type { Event } from '@/payload-types'
import { routing } from '@/i18n/routing'
import { prefixLocale } from '@/utilities/routes'
import { PUBLIC_CACHE_TAGS } from '@/utilities/publicCache'
import { revalidatePublicCacheTags } from '@/hooks/revalidatePublicContent'

const revalidateEventPaths = (slug?: string | null) => {
  if (!slug) {
    return
  }

  for (const locale of routing.locales) {
    const path = prefixLocale(`/events/${encodeURIComponent(slug)}`, locale)
    revalidatePath(path)
  }
}

const revalidateEventIndexPaths = () => {
  for (const locale of routing.locales) {
    revalidatePath(prefixLocale('/events', locale))
  }
}

export const revalidateEvent: CollectionAfterChangeHook<Event> = ({
  doc,
  previousDoc,
  req: { payload, context },
}) => {
  if (context.disableRevalidate !== true) {
    if (doc._status === 'published') {
      revalidateEventPaths(doc.slug)
      revalidateEventIndexPaths()
      revalidatePublicCacheTags([PUBLIC_CACHE_TAGS.events], payload.logger)
    }

    if (previousDoc?._status === 'published' && doc._status !== 'published') {
      payload.logger.info(`Revalidating old event at slug: ${previousDoc.slug}`)
      revalidateEventPaths(previousDoc.slug)
      revalidateEventIndexPaths()
      revalidatePublicCacheTags([PUBLIC_CACHE_TAGS.events], payload.logger)
    }
  }

  return doc
}

export const revalidateDelete: CollectionAfterDeleteHook<Event> = ({ doc, req: { context } }) => {
  if (context.disableRevalidate !== true) {
    revalidateEventPaths(doc?.slug)
    revalidateEventIndexPaths()
    revalidatePublicCacheTags([PUBLIC_CACHE_TAGS.events])
  }

  return doc
}
