import { isPopulated } from '@/utilities/isPopulated'
import { formatEventLocation, hasEventLocation } from '@/utilities/formatEventLocation'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { formatDateTime } from '@/utilities/formatDateTime'
import { Media } from '@/components/Media'
import type { EventListItem } from '@/utilities/publicCms'

type Props = {
  event: EventListItem
  portrait?: boolean
  locale: Locale
}

export const EventCard = ({ event, locale, portrait }: Props) => {
  const heroMedia = isPopulated(event.heroImage) ? event.heroImage : null
  const eventDate = new Date(event.date)
  const validDate = !Number.isNaN(eventDate.valueOf())

  return (
    <article className="min-w-0">
      <Link href={`/events/${encodeURIComponent(event.slug)}`} className="listing-card">
        {heroMedia && (
          <div
            className={
              portrait
                ? 'relative aspect-[4/5] overflow-hidden'
                : 'relative aspect-square overflow-hidden bg-muted'
            }
          >
            <Media
              fill
              htmlElement={null}
              resource={heroMedia}
              alt={heroMedia.alt || event.title}
              imgClassName="object-contain"
              pictureClassName="absolute inset-0"
              sizesPreset="third"
            />
          </div>
        )}
        <div className="space-y-2">
          {validDate && (
            <time dateTime={event.date} className="block font-mono text-xs text-muted-foreground">
              {formatDateTime(event.date, locale)}
            </time>
          )}
          <h3>{event.title}</h3>
          {hasEventLocation(event.location) && (
            <p className="break-words text-sm leading-relaxed text-muted-foreground">
              {formatEventLocation(event.location)}
            </p>
          )}
        </div>
      </Link>
    </article>
  )
}
