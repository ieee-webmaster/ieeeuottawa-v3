import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import type { Locale } from '@/i18n/routing'
import type { EventsFeedBlock } from '@/payload-types'
import {
  EVENTS_REVALIDATE_SECONDS,
  PUBLIC_CACHE_TAGS,
  PUBLIC_CACHE_VERSION,
  publicCacheTags,
} from '@/utilities/publicCache'

export const getEventsFeed = unstable_cache(
  async (
    locale: Locale,
    period: EventsFeedBlock['period'],
    limit: number,
    teamID: number | null,
  ) => {
    const payload = await getPayload({ config })
    const now = new Date().toISOString()
    const past = period === 'past'
    const { docs } = await payload.find({
      collection: 'events',
      locale,
      draft: false,
      overrideAccess: false,
      depth: 1,
      limit,
      sort: [past ? '-date' : 'date', 'id'],
      where: {
        date: past ? { less_than: now } : { greater_than_equal: now },
        ...(teamID == null ? {} : { 'hosted-by': { in: [teamID] } }),
      },
      select: { date: true, heroImage: true, location: true, slug: true, title: true },
    })
    return docs
  },
  [PUBLIC_CACHE_VERSION, 'events-feed'],
  {
    revalidate: EVENTS_REVALIDATE_SECONDS,
    tags: publicCacheTags(PUBLIC_CACHE_TAGS.events, PUBLIC_CACHE_TAGS.media),
  },
)
