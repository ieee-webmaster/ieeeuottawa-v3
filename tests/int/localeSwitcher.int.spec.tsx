import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, expect, it, vi } from 'vitest'
import { LocaleSwitcher } from '@/components/LocaleSwitcher'

const replace = vi.fn()
vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/navigation')>()),
  usePathname: () => window.location.pathname,
  useRouter: () => ({ replace }),
}))

afterEach(() => {
  cleanup()
  window.history.replaceState(null, '', '/')
  replace.mockClear()
})

it.each([
  ['fr', '/fr/search', '/en/search'],
  ['en', '/en/search', '/fr/search'],
] as const)('switches from %s directly with search and fragment intact', (locale, path, target) => {
  const suffix = '?q=foo%20bar#results'
  window.history.replaceState(null, '', path + suffix)
  render(
    <NextIntlClientProvider locale={locale} messages={{}} timeZone="UTC">
      <LocaleSwitcher />
    </NextIntlClientProvider>,
  )
  fireEvent.click(screen.getByRole('button'))
  expect(replace).toHaveBeenCalledWith(target + suffix)
})
