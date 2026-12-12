import { cleanup, render, screen } from '@testing-library/react'
import type { AnchorHTMLAttributes } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { EventsFeedBlock } from '@/blocks/EventsFeed/Component'
import type { EventsFeedBlock as Props } from '@/payload-types'
import en from '../../messages/en.json'
import fr from '../../messages/fr.json'

const { find, locale } = vi.hoisted(() => ({ find: vi.fn(), locale: vi.fn() }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: () => ({ find }) }))
vi.mock('next/cache', () => ({ unstable_cache: (fn: unknown) => fn }))
vi.mock('next-intl/server', () => ({
  getLocale: locale,
  getTranslations:
    async ({ locale }: { locale: string }) =>
    (key: keyof typeof en.events) =>
      (locale === 'fr' ? fr : en).events[key],
}))
vi.mock('@/i18n/navigation', () => ({
  Link: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => <a {...props} />,
}))
vi.mock('@/components/Media', () => ({
  Media: ({ alt }: { alt: string }) => <span data-testid="poster">{alt}</span>,
}))

const props: Props = {
  blockType: 'eventsFeed',
  theme: 'default',
  period: 'upcoming',
  variant: 'list',
  limit: 3,
}
const event = {
  id: 1,
  title: 'Workshop',
  slug: 'lab/1',
  date: '2030-07-02T02:00:00Z',
  location: '[STE](https://example.org)',
  heroImage: { id: 5, alt: 'Poster' },
}

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.clearAllMocks()
})

it('filters by any host before limiting upcoming public events and shows the Ottawa date', async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(event.date))
  locale.mockResolvedValue('en')
  find.mockResolvedValue({ docs: [event] })
  render(await EventsFeedBlock({ ...props, team: 7 }))
  expect(find).toHaveBeenCalledWith(
    expect.objectContaining({
      collection: 'events',
      locale: 'en',
      draft: false,
      overrideAccess: false,
      limit: 3,
      sort: ['date', 'id'],
      where: { date: { greater_than_equal: '2030-07-02T02:00:00.000Z' }, 'hosted-by': { in: [7] } },
    }),
  )
  expect(screen.getByText('Jul 1, 2030').getAttribute('datetime')).toBe(event.date)
  expect(screen.getByText('STE')).toBeDefined()
  expect(screen.getByRole('link', { name: /Workshop/ }).getAttribute('href')).toBe(
    '/events/lab%2F1',
  )
  expect(screen.queryByTestId('poster')).toBeNull()
})

it('shows an archive link and localized empty state for past events across all teams', async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(event.date))
  locale.mockResolvedValue('fr')
  find.mockResolvedValue({ docs: [] })
  render(await EventsFeedBlock({ ...props, period: 'past', limit: 0 }))
  expect(find).toHaveBeenCalledWith(
    expect.objectContaining({
      locale: 'fr',
      limit: 3,
      sort: ['-date', 'id'],
      where: { date: { less_than: '2030-07-02T02:00:00.000Z' } },
    }),
  )
  expect(screen.getByText(fr.events.noPast)).toBeDefined()
  expect(screen.getByRole('link', { name: 'Tous les événements' }).getAttribute('href')).toBe(
    '/events',
  )
})

it('features only the first poster and preserves the heading when media is unresolved', async () => {
  locale.mockResolvedValue('en')
  const feature = { ...props, variant: 'feature' } as const
  find.mockResolvedValueOnce({ docs: [event, { ...event, id: 2, title: 'Talk', slug: 'talk' }] })
  const view = render(await EventsFeedBlock(feature))
  expect(screen.getAllByTestId('poster')).toHaveLength(1)
  expect(screen.getAllByRole('listitem')).toHaveLength(2)
  find.mockResolvedValueOnce({ docs: [{ ...event, heroImage: 5 }] })
  view.rerender(await EventsFeedBlock(feature))
  expect(screen.queryByTestId('poster')).toBeNull()
  expect(screen.getByRole('heading', { level: 3, name: 'Workshop' })).toBeDefined()
})
