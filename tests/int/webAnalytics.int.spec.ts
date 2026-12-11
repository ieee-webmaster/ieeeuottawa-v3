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

it('passes public URLs through unchanged and follows draft changes across tabs', async () => {
  vi.spyOn(document, 'referrer', 'get').mockReturnValue('https://external.test/?token=secret')
  const analytics: ReactElement<{ beforeSend: BeforeSend }> = WebAnalytics()
  const { beforeSend } = analytics.props
  const view = { type: 'pageview', url: 'https://example.test/fr/search?q=term#private' } as const
  expect(beforeSend(view)).toEqual(view)

  await setDraftMode(true)
  expect(beforeSend(view)).toBeNull()
  await setDraftMode(false)
  expect(beforeSend(view)).toEqual(view)
})
