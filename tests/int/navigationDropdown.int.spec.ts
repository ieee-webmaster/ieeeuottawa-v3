import { afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createElement, type AnchorHTMLAttributes } from 'react'
import { DropdownItem } from '@/Header/Nav/DropdownItem'

let pathname = '/'
vi.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }))
vi.mock('@/components/Logo/Logo', () => ({ Logo: () => null }))
vi.mock('@/components/LocaleSwitcher', () => ({ LocaleSwitcher: () => null }))
vi.mock('@/providers/Theme/ThemeSelector', () => ({ ThemeSelector: () => null }))
vi.mock('@/i18n/navigation', () => ({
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
  pathname = '/events'
  rerender(header())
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
