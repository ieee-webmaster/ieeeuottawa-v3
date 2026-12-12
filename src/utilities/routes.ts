import { getPathname } from '@/i18n/navigation'
import { routing, type Locale } from '@/i18n/routing'
import { getServerSideURL } from '@/utilities/getURL'

// Keep custom CMS links to files, non-content routes and explicit languages intact.
export const isContentPath = (href: string): boolean => {
  if (!href.startsWith('/') || href.startsWith('//')) return false
  const segment = href.split(/[/?#]/, 2)[1] ?? ''
  return (
    !routing.locales.some((candidate) => candidate === segment) &&
    !['api', 'admin', '_next', '_vercel', 'next'].includes(segment) &&
    !/\.(?:ico|svg|webp|png|jpe?g|xml|json|txt|webmanifest)$/.test(segment)
  )
}

export const publicPath = (path: string, locale: Locale): string => {
  if (/^https?:\/\//i.test(path)) return path

  const href = path.startsWith('/') ? path : `/${path}`
  return isContentPath(href) ? getPathname({ href, locale }) : href
}

export const getAbsoluteUrl = (path: string): string => new URL(path, getServerSideURL()).toString()
