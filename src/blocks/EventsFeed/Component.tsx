import { EventCard } from '@/components/EventCard'
import { ArrowRight, CalendarDays } from 'lucide-react'
import { getLocale, getTranslations } from 'next-intl/server'

import { Eyebrow, SectionShell, themeKickerText, themeRule } from '@/blocks/_shared'
import { Media } from '@/components/Media'
import { Link } from '@/i18n/navigation'
import { resolveLocale, type Locale } from '@/i18n/routing'
import type { EventsFeedBlock as Props } from '@/payload-types'
import { getEventsFeed } from '@/utilities/eventsFeed'
import { formatDateTime } from '@/utilities/formatDateTime'
import { formatEventLocation } from '@/utilities/formatEventLocation'
import { isPopulated } from '@/utilities/isPopulated'
import { cn } from '@/utilities/ui'

const labels = {
  en: { upcoming: 'Upcoming events', past: 'Past events', all: 'All events' },
  fr: { upcoming: 'Événements à venir', past: 'Événements passés', all: 'Tous les événements' },
}

export async function EventsFeedBlock({
  description,
  eyebrow,
  limit,
  period = 'upcoming',
  team,
  theme = 'default',
  title,
  variant,
}: Props) {
  const locale = resolveLocale(await getLocale())
  const { t, events, shown } = await feed(locale, team, period, limit)
  return (
    <SectionShell theme={theme}>
      <header className="mb-4 flex flex-wrap items-baseline justify-between gap-4">
        <div className="max-w-3xl space-y-3">
          {eyebrow && (
            <Eyebrow theme={theme}>
              <span data-edit-field="eyebrow">{eyebrow}</span>
            </Eyebrow>
          )}
          <h2
            data-edit-field="title"
            data-edit-fallback={!title?.trim() || undefined}
            className="section-title"
          >
            {title?.trim() ? title : labels[locale][shown]}
          </h2>
          {description && (
            <p data-edit-field="description" className="section-copy">
              {description}
            </p>
          )}
        </div>
        <Link
          href="/events"
          className="inline-flex min-h-11 items-center gap-2 font-medium underline underline-offset-4"
        >
          {labels[locale].all}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </header>
      <div className={cn('h-px', themeRule[theme])} />
      {events.length === 0 ? (
        <p className="flex items-center gap-3 pt-8">
          <CalendarDays aria-hidden="true" className="size-5 shrink-0" />
          {t(period === 'past' ? 'noPast' : 'noUpcoming')}
        </p>
      ) : variant === 'posters' ? (
        <div className={cn('listing-grid pt-6', events.length === 3 && 'md:grid-cols-3')}>
          {events.map((event) => (
            <EventCard key={event.id} event={event} locale={locale} portrait />
          ))}
        </div>
      ) : (
        <ul className="divide-y divide-current/20">
          {events.map((event, index) => {
            const featured = variant === 'feature' && index === 0
            const image = featured && isPopulated(event.heroImage) ? event.heroImage : null
            return (
              <li key={event.id}>
                <Link
                  href={`/events/${encodeURIComponent(event.slug)}`}
                  className={cn(
                    'group grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-2 py-5 focus-visible:outline-2 focus-visible:outline-offset-4',
                    featured && 'py-8',
                    image && 'md:grid-cols-[minmax(0,18rem)_1fr_auto] md:gap-x-8',
                  )}
                >
                  {image && (
                    <Media
                      alt={image.alt || ''}
                      resource={image}
                      className="col-span-2 mb-4 md:col-span-1 md:mb-0"
                      pictureClassName="block"
                      imgClassName="block h-auto max-h-96 w-full object-contain object-left"
                      sizesPreset="third"
                    />
                  )}
                  <div
                    className={cn(
                      'grid min-w-0 gap-2',
                      !featured && 'md:grid-cols-[12rem_1fr] md:items-center md:gap-5',
                    )}
                  >
                    <time
                      className={cn('font-mono text-sm', themeKickerText[theme])}
                      dateTime={event.date}
                    >
                      {formatDateTime(event.date, locale)}
                    </time>
                    <div className="min-w-0 space-y-2 break-words">
                      <h3
                        className={cn(
                          'font-semibold tracking-tight group-hover:underline group-focus-visible:underline',
                          featured ? 'text-3xl md:text-4xl' : 'text-xl',
                        )}
                      >
                        {event.title}
                      </h3>
                      {event.location && (
                        <p className="text-sm">{formatEventLocation(event.location)}</p>
                      )}
                    </div>
                  </div>
                  <ArrowRight aria-hidden="true" className="size-5" />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </SectionShell>
  )
}

async function feed(locale: Locale, team: Props['team'], period: Props['period'], limit: number) {
  const teamID = isPopulated(team) ? team.id : (team ?? null)
  const count = Number.isSafeInteger(limit) && limit > 0 ? Math.min(limit, 12) : 3
  const requested = period === 'past' ? 'past' : 'upcoming'
  const [t, first] = await Promise.all([
    getTranslations({ locale, namespace: 'events' }),
    getEventsFeed(locale, requested, count, teamID),
  ])

  const fallback =
    period === 'automatic' && first.length === 0
      ? await getEventsFeed(locale, 'past', count, teamID)
      : []
  // Some imported events use an English placeholder in both languages.
  const events = (fallback.length > 0 ? fallback : first).map((event) =>
    event.location?.trim() === 'Location not specified' ? { ...event, location: '' } : event,
  )
  const shown: 'past' | 'upcoming' = fallback.length > 0 ? 'past' : requested
  return { t, events, shown }
}
