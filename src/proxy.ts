import type { ProxyConfig } from 'next/server'
import createMiddleware from 'next-intl/middleware'
import { routing } from './i18n/routing'

export default createMiddleware(routing)

export const config: ProxyConfig = {
  matcher: [
    // English requests need the internal /en rewrite even during prefetch.
    '/((?!(?:api|admin|_next|_vercel|next|en|fr)(?:/|$)|[^/]+\\.(?:ico|svg|webp|png|jpe?g|xml|json|txt|webmanifest)$).*)',
    // Prefixed routes already match [locale]. Keep alternate links on full requests.
    {
      source: '/((?:en|fr)(?:/.*|$))',
      missing: [{ type: 'header', key: 'next-router-prefetch', value: '1' }],
    },
  ],
}
