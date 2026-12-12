import { expect, it, vi } from 'vitest'
import { getCachedEventList } from '@/utilities/publicCms'

vi.mock('next/cache', () => ({ unstable_cache: (callback: unknown) => callback }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: () => ({ find }) }))

const find = vi.fn<(options: { limit?: number; pagination?: boolean }) => unknown>()

it('keeps upcoming events after 100 past events', async () => {
  const upcoming = { id: 101, date: '2100-01-01' }
  const events = Array.from({ length: 100 }, (_, i) => ({ id: i + 1, date: '2000-01-01' }))
  events.push(upcoming)
  find.mockImplementation(({ limit, pagination }) => ({
    docs: events.slice(0, limit || (pagination === false ? undefined : 10)),
  }))

  expect(await getCachedEventList('en')).toContainEqual(upcoming)
})
