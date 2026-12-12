import { beforeEach, describe, expect, it, vi } from 'vitest'

import { unstable_cache, revalidateTag } from 'next/cache'
vi.mock('next/cache', () => ({ unstable_cache: vi.fn(() => vi.fn()), revalidateTag: vi.fn() }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: vi.fn() }))

import { revalidatePublicCacheTags } from '@/hooks/revalidatePublicContent'
import { PUBLIC_CACHE_TAGS as tags } from '@/utilities/publicCache'
import { getCachedDocumentByID } from '@/utilities/getDocument'
import { getCachedRedirects } from '@/utilities/getRedirects'
import { getCachedPageBySlug } from '@/utilities/publicCms'

describe('public cache tags', () => {
  const registrations = () => vi.mocked(unstable_cache).mock.calls.map((call) => call[2])
  beforeEach(() => vi.clearAllMocks())
  it('tracks content types that can be embedded in cached pages', async () => {
    await getCachedPageBySlug('about', 'en')

    const { all, pages, committee, posts, events, media } = tags
    expect(registrations()).toEqual([
      { revalidate: 86400, tags: [all, pages, committee, posts, events, media] },
    ])
  })

  it('tracks redirect dependencies for populated and ID-only destinations', () => {
    getCachedRedirects()
    getCachedDocumentByID('posts', '42', 'fr')
    expect(registrations()[0]?.tags).toEqual(
      expect.arrayContaining(['redirects', tags.pages, tags.posts]),
    )
    expect(registrations()[1]?.tags).toContain(tags.posts)
  })

  it.each([
    { input: [tags.posts], expected: tags.posts },
    { input: [tags.all, tags.all], expected: tags.all },
  ])('expires only $expected once for $input', ({ input, expected }) => {
    revalidatePublicCacheTags(input)
    expect(revalidateTag).toHaveBeenCalledExactlyOnceWith(expected, { expire: 0 })
  })
})
