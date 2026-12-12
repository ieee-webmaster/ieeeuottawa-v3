import { hasLocale } from 'next-intl'
import { defineRouting } from 'next-intl/routing'

export const routing = defineRouting({
  locales: ['en', 'fr'],
  defaultLocale: 'en',
  // A shared URL selects the same language regardless of browser or prior visits.
  localePrefix: 'as-needed',
  localeDetection: false,
  localeCookie: false,
})

export type Locale = (typeof routing.locales)[number]

export const resolveLocale = (locale: string | null | undefined): Locale =>
  hasLocale(routing.locales, locale) ? locale : routing.defaultLocale
