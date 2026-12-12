import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { createElement, type AnchorHTMLAttributes, type ComponentProps } from 'react'
import type { getEventBySlug } from '@/utilities/publicCms'
import type { Media } from '@/components/Media'

type DraftEvent = NonNullable<Awaited<ReturnType<typeof getEventBySlug<true>>>>
const { getEvent, media } = vi.hoisted(() => ({
  getEvent: vi.fn<() => Promise<DraftEvent>>(),
  media: vi.fn<(props: ComponentProps<typeof Media>) => void>(),
}))

vi.mock('@/utilities/publicCms', () => ({
  getEventBySlug: getEvent,
  getCachedEventBySlug: getEvent,
  getPublishedEventSlugs: async () => [],
}))
vi.mock('next/server', () => ({ connection: vi.fn() }))
vi.mock('next/headers', () => ({ draftMode: async () => ({ isEnabled: true }) }))
vi.mock('next-intl/server', () => ({
  setRequestLocale: vi.fn(),
  getTranslations: async () => (key: string) => key,
}))
vi.mock('@/i18n/navigation', () => ({
  Link: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => createElement('a', props),
}))
vi.mock('@/components/RichText', () => ({ default: () => null }))
vi.mock('@/utilities/generateMeta', () => ({ generateMeta: vi.fn() }))
vi.mock('@/components/PayloadRedirects', () => ({ PayloadRedirects: () => null }))
vi.mock('@/components/LivePreviewListener', () => ({ LivePreviewListener: () => null }))
vi.mock('@/components/Media', () => ({
  Media: (props: ComponentProps<typeof Media>) => {
    media(props)
    return createElement('div', { 'data-testid': 'event-media' })
  },
}))

import { connection } from 'next/server'
import { formatEventLocation } from '@/utilities/formatEventLocation'
import EventPage from '@/app/(frontend)/[locale]/events/[slug]/page'

const draft: DraftEvent = { id: 1, title: 'Draft event', slug: 'draft-event', _status: 'draft' }
const params = Promise.resolve({ locale: 'en' as const, slug: 'draft-event' })

beforeEach(() => vi.clearAllMocks())
afterEach(cleanup)

describe('event rendering', () => {
  it('switches from signup to media on the next request after the event starts', async () => {
    getEvent.mockResolvedValue({
      ...draft,
      date: '2030-01-01T12:00:00Z',
      SignupLink: 'https://example.test/signup',
      MediaLink: 'https://example.test/media',
    })
    vi.useFakeTimers({ toFake: ['Date'] })
    try {
      vi.setSystemTime(new Date('2030-01-01T11:59:59Z'))
      const view = render(await EventPage({ params }))
      expect(screen.getByRole('link', { name: 'signUp' }).getAttribute('href')).toBe(
        'https://example.test/signup',
      )
      expect(screen.queryByRole('link', { name: 'viewMedia' })).toBeNull()

      vi.setSystemTime(new Date('2030-01-01T12:00:01Z'))
      view.rerender(await EventPage({ params }))
      expect(connection).toHaveBeenCalledTimes(2)
      expect(screen.queryByRole('link', { name: 'signUp' })).toBeNull()
      expect(screen.getByRole('link', { name: 'viewMedia' }).getAttribute('href')).toBe(
        'https://example.test/media',
      )
    } finally {
      vi.useRealTimers()
    }
  })

  it('uses the IEEE host fallback when an event has no hosting team', async () => {
    getEvent.mockResolvedValue(draft)
    render(await EventPage({ params }))
    expect(screen.getByRole('heading', { name: 'Draft event' })).toBeDefined()
    expect(screen.getByText('IEEE uOttawa')).toBeDefined()
  })

  it('removes only complete links and preserves surrounding text at every tested depth', () => {
    for (let depth = 0; depth <= 32; depth++) {
      const link = '[Map](https://maps.example/' + '('.repeat(depth) + 'room' + ')'.repeat(depth)
      expect(formatEventLocation(`A ${link}) B`)).toBe('A Map B')
      expect(formatEventLocation(`A ${link} B`)).toBe(`A ${link} B`)
    }
  })

  it.each([
    ['[Zoom](https://example.test/meeting) or STE 4026', 'Zoom or STE 4026'],
    ['([Map](https://maps.example/?q=(45,-75)))', '(Map)'],
    ['[Map](https://maps.example/?q=(45,-75))[Zoom](http://example.test/meeting)', 'MapZoom'],
    ['[Map](https://maps.example/?q=45\\),-75)', 'Map'],
    ['STE 4026 (fourth floor)', 'STE 4026 (fourth floor)'],
  ])('shows the readable location for %s', async (location, expected) => {
    getEvent.mockResolvedValue({ ...draft, location })
    render(await EventPage({ params }))
    expect(screen.getByText(expected)).toBeDefined()
  })

  it('omits an unpopulated hero image', async () => {
    getEvent.mockResolvedValue({ ...draft, heroImage: 7 })
    render(await EventPage({ params }))
    expect(media).not.toHaveBeenCalled()
  })

  it('renders populated hosts and media alongside unresolved team IDs', async () => {
    const event: DraftEvent = {
      ...draft,
      'hosted-by': [3, { id: 4, name: 'Robotics team', createdAt: '', updatedAt: '' }],
      heroImage: { id: 7, alt: 'Workshop', url: '/workshop.jpg', createdAt: '', updatedAt: '' },
    }
    getEvent.mockResolvedValue(event)
    render(await EventPage({ params }))
    expect(screen.getByText('Robotics team')).toBeDefined()
    expect(media.mock.calls[0]?.[0].resource).toEqual(event.heroImage)
    expect(media.mock.calls[0]?.[0].alt).toBe('Workshop')
  })

  it.each([1000, 1001])(
    'shows the repeated signup link only for a long event (%i characters)',
    async (length) => {
      getEvent.mockResolvedValue({
        ...draft,
        SignupLink: 'https://example.test/signup',
        content: {
          root: {
            type: 'root',
            version: 1,
            direction: null,
            format: '',
            indent: 0,
            children: [
              {
                type: 'paragraph',
                version: 1,
                children: [{ type: 'text', version: 1, text: 'x'.repeat(length), format: 1 }],
              },
            ],
          },
        },
      })
      render(await EventPage({ params }))
      expect(screen.getAllByRole('link', { name: 'signUp' })).toHaveLength(length > 1000 ? 2 : 1)
    },
  )
})
