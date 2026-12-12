import { isPopulated } from '@/utilities/isPopulated'
import { formatEventLocation, hasEventLocation } from '@/utilities/formatEventLocation'
import type { Metadata } from 'next'
import { Link } from '@/i18n/navigation'
import { LinkButton } from '../_components/LinkButton'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import { SectionShell } from '@/blocks/_shared'
import { connection } from 'next/server'
import { draftMode } from 'next/headers'
import { cache } from 'react'
import { getTranslations } from 'next-intl/server'
import { convertLexicalToPlaintext } from '@payloadcms/richtext-lexical/plaintext'
import { generateMeta } from '@/utilities/generateMeta'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import type { Config } from '@/payload-types'
import RichText from '@/components/RichText'
import { Media as PayloadMedia } from '@/components/Media'
import { formatDateTime } from '@/utilities/formatDateTime'
import { ArrowLeft } from 'lucide-react'
import { getCachedEventBySlug, getEventBySlug, getPublishedEventSlugs } from '@/utilities/publicCms'

export const revalidate = 3600

export async function generateStaticParams() {
  return getPublishedEventSlugs()
}

type Args = {
  params: Promise<{
    locale: Config['locale']
    slug?: string
  }>
}

export default async function EventPage({ params: paramsPromise }: Args) {
  // Signup and media links depend on the event time, even without a CMS edit.
  await connection()
  const { isEnabled: draft } = await draftMode()
  const { locale, slug = '' } = await paramsPromise
  const url = `/events/${encodeURIComponent(slug)}`
  const event = await queryEventBySlug(slug, locale)
  const t = await getTranslations({ locale, namespace: 'events' })

  if (!event) {
    return <PayloadRedirects url={url} />
  }

  const isPastEvent = event.date ? new Date(event.date) < new Date() : false
  const actionUrl = isPastEvent ? event.MediaLink : event.SignupLink
  const hostedByLabel =
    event['hosted-by']
      ?.filter(isPopulated)
      .map((team) => team.name)
      .join(', ') || 'IEEE uOttawa'

  return (
    <article>
      <PayloadRedirects disableNotFound url={url} />

      {draft && <LivePreviewListener />}

      <SectionShell theme="default">
        <Link href="/events" className="back-link mb-4">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          {t('backToEvents')}
        </Link>
        <header className="mb-8 space-y-3">
          {isPastEvent && <p className="font-mono text-xs text-muted-foreground">{t('past')}</p>}
          <h1 className="page-title max-w-4xl">{event.title}</h1>
        </header>
        <div className="grid items-start gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-12">
          <div className="min-w-0">
            <dl className="grid gap-x-8 gap-y-5 break-words border-y border-border py-6 leading-relaxed sm:grid-cols-2">
              {event.date && (
                <div className="space-y-1">
                  <dt className="font-mono text-xs text-muted-foreground">{t('date')}</dt>
                  <dd>
                    <time dateTime={event.date}>{formatDateTime(event.date, locale)}</time>
                  </dd>
                </div>
              )}
              {hasEventLocation(event.location) && (
                <div className="space-y-1">
                  <dt className="font-mono text-xs text-muted-foreground">{t('location')}</dt>
                  <dd>{formatEventLocation(event.location)}</dd>
                </div>
              )}
              <div className="space-y-1">
                <dt className="font-mono text-xs text-muted-foreground">{t('hostedBy')}</dt>
                <dd>{hostedByLabel}</dd>
              </div>
            </dl>
            {actionUrl && (
              <div className="mt-6">
                <LinkButton
                  href={actionUrl}
                  innerText={isPastEvent ? t('viewMedia') : t('signUp')}
                />
              </div>
            )}
            {event.content && (
              <RichText
                className="mx-0 mt-8 max-w-prose"
                data={event.content}
                enableGutter={false}
              />
            )}
            {!isPastEvent &&
              actionUrl &&
              event.content &&
              convertLexicalToPlaintext({ data: event.content }).length > 1000 && (
                <div className="mt-8">
                  <LinkButton href={actionUrl} innerText={t('signUp')} />
                </div>
              )}
          </div>
          {isPopulated(event.heroImage) && (
            <PayloadMedia
              priority
              resource={event.heroImage}
              alt={event.heroImage.alt || event.title}
              imgClassName="block h-auto max-h-[75svh] w-full object-contain object-top"
              pictureClassName="block"
              sizesPreset="half"
            />
          )}
        </div>
      </SectionShell>
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale, slug = '' } = await paramsPromise
  const event = await queryEventBySlug(slug, locale)

  return generateMeta({ collection: 'events', doc: event, locale })
}

const queryEventBySlug = cache(async (slug: string, locale: Config['locale']) => {
  const { isEnabled: draft } = await draftMode()

  if (draft) {
    return getEventBySlug({ draft, locale, slug })
  }

  return getCachedEventBySlug(slug, locale)
})
