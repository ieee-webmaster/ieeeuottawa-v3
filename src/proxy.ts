import type { ProxyConfig } from 'next/server'
import createMiddleware from 'next-intl/middleware'
import { routing } from './i18n/routing'

export default createMiddleware(routing)

export const config: ProxyConfig = {
  matcher: [
    // Unprefixed URLs still need locale negotiation, even during prefetch.
    '/((?!(?:api|admin|_next|_vercel|next|en|fr)(?:/|$)|[^/]+\\.[^/]+).*)',
    // A localized prefetch already has its language and should not set a preference.
    // Keep next-intl for actual visits, including cookie sync and alternate links.
    {
      source: '/((?:en|fr)(?:/.*|$))',
      missing: [{ type: 'header', key: 'next-router-prefetch', value: '1' }],
    },
  ],
}
