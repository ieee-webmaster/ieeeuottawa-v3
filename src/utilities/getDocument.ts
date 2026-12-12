import type { Config, Redirect } from '@/payload-types'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { unstable_cache } from 'next/cache'
import {
  PUBLIC_CACHE_TAGS,
  PUBLIC_CACHE_VERSION,
  publicCacheTags,
  STATIC_CONTENT_REVALIDATE_SECONDS,
} from '@/utilities/publicCache'

type Collection = NonNullable<NonNullable<Redirect['to']>['reference']>['relationTo']

async function getDocumentByID<T extends Collection>(
  collection: T,
  id: string,
  depth = 0,
  locale?: Config['locale'],
) {
  const payload = await getPayload({ config: configPromise })

  return payload.findByID({
    collection,
    depth,
    disableErrors: true,
    id,
    locale,
    overrideAccess: false,
  })
}

export const getCachedDocumentByID = <T extends Collection>(
  collection: T,
  id: string,
  locale?: Config['locale'],
) =>
  unstable_cache(
    async () => getDocumentByID(collection, id, 0, locale),
    [PUBLIC_CACHE_VERSION, collection, 'id', id, locale ?? ''],
    {
      revalidate: STATIC_CONTENT_REVALIDATE_SECONDS,
      tags: publicCacheTags(PUBLIC_CACHE_TAGS[collection]),
    },
  )
