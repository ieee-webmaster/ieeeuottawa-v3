import { hasLocale } from 'next-intl'
import { getPathname } from '@/i18n/navigation'
import { routing, type Locale } from '@/i18n/routing'
import { getServerSideURL } from '@/utilities/getURL'

// Keep custom CMS links to files, non-content routes and explicit languages intact.
export const isContentPath = (href: string): boolean => {
  if (!href.startsWith('/') || href.startsWith('//')) return false
  const segment = href.split(/[/?#]/, 2)[1] ?? ''
  return (
    !hasLocale(routing.locales, segment) &&
    !['api', 'admin', '_next', '_vercel', 'next'].includes(segment) &&
    !segment.includes('.')
  )
}

export const publicPath = (path: string, locale: Locale): string => {
  if (/^https?:\/\//i.test(path)) return path

  const href = path.startsWith('/') ? path : `/${path}`
  return hasLocale(routing.locales, href.split(/[/?#]/, 2)[1])
    ? href
    : getPathname({ href, locale })
}

export const getAbsoluteUrl = (path: string): string => new URL(path, getServerSideURL()).toString()
