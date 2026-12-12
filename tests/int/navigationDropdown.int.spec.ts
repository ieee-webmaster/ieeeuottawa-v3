import { afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { createElement, type AnchorHTMLAttributes } from 'react'
import { DropdownItem } from '@/Header/Nav/DropdownItem'

let pathname = '/'
const router = { replace: vi.fn(), refresh: vi.fn() }
vi.mock('next/navigation', () => ({ useSelectedLayoutSegments: () => [] }))
vi.mock('@payloadcms/admin-bar', () => ({
  PayloadAdminBar: ({ onPreviewExit }: { onPreviewExit: () => void }) =>
    createElement('button', { onClick: onPreviewExit }, 'Exit preview'),
}))
vi.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }))
vi.mock('@/components/Logo/Logo', () => ({ Logo: () => null }))
vi.mock('@/components/LocaleSwitcher', () => ({ LocaleSwitcher: () => null }))
vi.mock('@/providers/Theme/ThemeSelector', () => ({ ThemeSelector: () => null }))
vi.mock('@/i18n/navigation', () => ({
  useRouter: () => router,
  usePathname: () => pathname,
  Link: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => createElement('a', props),
}))

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('closes the custom dropdown for a window mouse event', () => {
  render(
    createElement(DropdownItem, {
      orientation: 'horizontal',
      item: { kind: 'dropdown', label: 'Explore', items: [{ href: '/events', label: 'Events' }] },
    }),
  )
  const button = screen.getByRole('button', { name: 'Explore' })
  fireEvent.click(button)
  expect(button.getAttribute('aria-expanded')).toBe('true')
  fireEvent.mouseDown(window)
  expect(button.getAttribute('aria-expanded')).toBe('false')
})

it('releases the mobile scroll lock on navigation and desktop resize', async () => {
  const desktop = new EventTarget()
  vi.stubGlobal('matchMedia', () => desktop)
  const { HeaderClient } = await import('@/Header/Component.client')
  const header = () =>
    createElement(HeaderClient, { socialLinks: [], showSocialLabels: false, navItems: [] })
  const { rerender } = render(header())
  const root = document.documentElement
  const open = () => fireEvent.click(screen.getByRole('button', { name: 'openMenu' }))
  open()
  expect(root.style.overflow).toBe('hidden')
  pathname = '/search'
  rerender(header())
  expect(root.style.overflow).toBe('')
  open()
  const controls = screen.getByRole('button', { name: 'closeMenu' }).parentElement
  if (!controls) throw new Error('Missing mobile controls')
  const mobileSearch = within(controls).getByRole('link', { name: 'search' })
  mobileSearch.addEventListener('click', (event) => event.preventDefault())
  fireEvent.click(mobileSearch)
  expect(root.style.overflow).toBe('')
  open()
  act(() => {
    desktop.dispatchEvent(new Event('change'))
  })
  expect(root.style.overflow).toBe('')
  expect(screen.getByRole('button', { name: 'openMenu' }).getAttribute('aria-expanded')).toBe(
    'false',
  )
})

it('refreshes the current page when preview exit finishes after navigation', async () => {
  const { AdminBar } = await import('@/components/AdminBar')
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response()))
  pathname = '/events'
  const { rerender } = render(createElement(AdminBar))
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Exit preview' }))
    pathname = '/search'
    rerender(createElement(AdminBar))
  })
  expect(router.refresh).toHaveBeenCalledOnce()
  expect(router.replace).not.toHaveBeenCalled()
})
