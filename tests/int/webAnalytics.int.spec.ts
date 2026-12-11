import type { BeforeSend } from '@vercel/analytics/next'
import type { ReactElement } from 'react'
import { expect, it, vi } from 'vitest'
import { setDraftMode } from '@/app/(frontend)/next/setDraftMode'
import { WebAnalytics } from '@/components/WebAnalytics'

vi.mock('next/headers', () => ({
  draftMode: () => ({ enable: vi.fn(), disable: vi.fn() }),
  cookies: () => ({
    set(name: string, value: string) {
      document.cookie = `${name}=${value}; path=/`
    },
    delete(name: string) {
      document.cookie = `${name}=; path=/; max-age=0`
    },
  }),
}))

it('filters the initial referrer and follows draft changes without remounting analytics', async () => {
  vi.spyOn(document, 'referrer', 'get').mockReturnValue('https://external.test/?token=secret')
  const analytics: ReactElement<{ beforeSend: BeforeSend }> = WebAnalytics()
  const { beforeSend } = analytics.props
  const view = { type: 'pageview', url: 'https://example.test/fr/search?q=term#private' } as const
  expect(beforeSend(view)).toBeNull()
  expect(beforeSend(view)?.url).toBe('https://example.test/fr/search')

  await setDraftMode(true)
  expect(beforeSend(view)).toBeNull()
  await setDraftMode(false)
  expect(beforeSend(view)?.url).toBe('https://example.test/fr/search')
})
