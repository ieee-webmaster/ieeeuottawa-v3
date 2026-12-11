import { cleanup, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { createElement, type AnchorHTMLAttributes } from 'react'
import { afterEach, expect, it, vi } from 'vitest'

import NotFound from '@/app/(frontend)/[locale]/not-found'
import en from '../../messages/en.json'
import fr from '../../messages/fr.json'

vi.mock('@/i18n/navigation', () => ({
  Link: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => createElement('a', props),
}))

afterEach(cleanup)

it.each([
  ['en', en],
  ['fr', fr],
] as const)('renders 404 recovery actions in %s', (locale, messages) => {
  const props = { locale, messages, timeZone: 'America/Toronto', children: createElement(NotFound) }
  render(createElement(NextIntlClientProvider, props))

  expect(screen.getByRole('heading').textContent).toContain(messages.notFound.title)
  expect(screen.getByRole('link', { name: messages.notFound.action }).getAttribute('href')).toBe(
    '/',
  )
  expect(screen.getByRole('link', { name: messages.events.title }).getAttribute('href')).toBe(
    '/events',
  )
})
