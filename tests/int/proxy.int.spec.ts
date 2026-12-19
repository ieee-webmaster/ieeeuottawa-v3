// @vitest-environment node
import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server'
import { describe, expect, it } from 'vitest'

import { routing } from '@/i18n/routing'
import { NextRequest } from 'next/server'
import proxy, { config } from '@/proxy'

function matches(url: string, headers: Record<string, string> = {}) {
  return unstable_doesMiddlewareMatch({ config, url, headers, nextConfig: {} })
}

const prefetch = { rsc: '1', 'next-router-prefetch': '1' }

describe('locale proxy', () => {
  it.each(routing.locales)('only skips speculative requests for %s pages', (locale) => {
    for (const path of ['', '/about', '/events/demo', '/search?q=test']) {
      const url = `/${locale}${path}`
      expect(matches(url, prefetch)).toBe(false)
      expect(matches(url)).toBe(true)
      expect(matches(url, { rsc: '1' })).toBe(true)
    }
  })

  it.each([
    '/',
    '/about',
    '/english',
    '/francais',
    '/de/events',
    '/next-steps',
    '/administration',
    '/apiary/path',
  ])('negotiates a locale on %s', (url) => {
    expect(matches(url)).toBe(true)
    expect(matches(url, prefetch)).toBe(true)
  })

  it.each([
    '/api/users/me',
    '/admin',
    '/_next/image',
    '/_vercel/insights/script.js',
    '/_vercel/insights/view',
    '/next/preview',
    '/pages-sitemap.xml',
    '/favicon.ico',
    '/en.json',
    '/fr.xml',
  ])('keeps %s outside locale routing', (url) => {
    expect(matches(url)).toBe(false)
    expect(matches(url, prefetch)).toBe(false)
  })
})

it.each([
  ['fr-CA', '', 'fr'],
  ['en-CA', '', 'en'],
  ['en-CA', 'NEXT_LOCALE=fr', 'fr'],
  ['fr-CA', 'NEXT_LOCALE=en', 'en'],
])('negotiates %s with cookie "%s" as %s', (language, cookie, expected) => {
  const headers = { 'accept-language': language, cookie }
  const response = proxy(new NextRequest('https://example.test/events?q=demo', { headers }))
  expect(response.headers.get('location')).toBe(`https://example.test/${expected}/events?q=demo`)
})

it.each(routing.locales)('honours and remembers explicit /%s links', (locale) => {
  const other = locale === 'fr' ? 'en' : 'fr'
  const response = proxy(
    new NextRequest(`https://example.test/${locale}/events`, {
      headers: { 'accept-language': other, cookie: `NEXT_LOCALE=${other}` },
    }),
  )
  expect(response.headers.get('location')).toBeNull()
  expect(response.cookies.get('NEXT_LOCALE')?.value).toBe(locale)
})
