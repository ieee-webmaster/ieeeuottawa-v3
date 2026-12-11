// @vitest-environment node
import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server'
import { describe, expect, it, vi } from 'vitest'

import { routing } from '@/i18n/routing'
import { config } from '@/proxy'

vi.mock('next-intl/middleware', () => ({ default: vi.fn() }))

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
  ])('still negotiates a locale on %s', (url) => {
    expect(matches(url)).toBe(true)
    expect(matches(url, prefetch)).toBe(true)
  })

  it.each([
    '/api/users/me',
    '/admin',
    '/_next/image',
    '/_vercel/insights/script.js',
    '/_vercel/insights/view',
    '/_vercel/insights/event',
    '/_vercel/insights/session',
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
