// @vitest-environment node
import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server'
import { describe, expect, it } from 'vitest'

import { routing } from '@/i18n/routing'
import { NextRequest } from 'next/server'
import proxy, { config } from '@/proxy'

const request = (path: string) =>
  new NextRequest('https://example.test' + path, {
    headers: { 'accept-language': 'fr-CA', cookie: 'NEXT_LOCALE=fr' },
  })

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
    '/open.house',
    '/english',
    '/francais',
    '/de/events',
    '/next-steps',
    '/administration',
    '/apiary/path',
  ])('rewrites English paths including %s', (url) => {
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

it('rewrites English internally even with a previous French preference', () => {
  const response = proxy(request('/events?q=demo'))
  expect(response.headers.get('x-middleware-rewrite')).toBe('https://example.test/en/events?q=demo')
  expect(response.headers.get('location')).toBeNull()
  expect(proxy(request('/fr/events')).headers.get('location')).toBeNull()
})

it('redirects existing English bookmarks without losing the query', () => {
  expect(proxy(request('/en/search?q=demo')).headers.get('location')).toBe(
    'https://example.test/search?q=demo',
  )
})
