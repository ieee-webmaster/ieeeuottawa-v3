import { keyedRows } from '@/utilities/keyedRows'
import { isPopulated } from '@/utilities/isPopulated'
import React from 'react'
import { ArrowUpRight } from 'lucide-react'

import type { CardGridBlock as CardGridBlockProps } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'
import { SectionHeading, SectionShell, themeKickerText, themeRule } from '@/blocks/_shared'

const gridColumnClasses: Record<NonNullable<CardGridBlockProps['columns']>, string> = {
  '2': 'md:grid-cols-2',
  '3': 'md:grid-cols-3',
  '4': 'md:grid-cols-2 lg:grid-cols-4',
}

type CardData = NonNullable<CardGridBlockProps['cards']>[number]

const isSvgMedia = (media: CardData['media']) => {
  if (!isPopulated(media)) return false
  return media.mimeType === 'image/svg+xml' || (media.filename ?? '').toLowerCase().endsWith('.svg')
}

function cardPresentation(
  cards: CardGridBlockProps['cards'],
  columns: CardGridBlockProps['columns'],
) {
  // Keep icons compact; reserve the larger image area for photos.
  const hasAnyMedia = (cards ?? []).some((c) => isPopulated(c.media))
  const allSvgMedia = hasAnyMedia && (cards ?? []).every((c) => isSvgMedia(c.media))
  const variant: 'photo' | 'icon' | 'text' = !hasAnyMedia ? 'text' : allSvgMedia ? 'icon' : 'photo'

  const mediaSizesPreset = columns === '2' ? 'half' : columns === '4' ? 'quarter' : 'third'

  return { variant, mediaSizesPreset } as const
}

export const CardGridBlock: React.FC<CardGridBlockProps> = ({
  cards,
  columns = '3',
  description,
  eyebrow,
  headingLayout,
  layout,
  theme,
  title,
}) => {
  const t = theme ?? 'default'
  const { variant, mediaSizesPreset } = cardPresentation(cards, columns)
  const asymmetric = layout === 'lead'
  const leadSize = cards?.length === 1 ? 'full' : 'split'
  const articles = keyedRows(cards).map(({ row: card, key }, index) => {
    const lead = asymmetric && index === 0
    const supporting = asymmetric && index > 0

    return (
      <article
        key={key}
        data-edit-row={card.id}
        className={cn(
          'group flex min-w-0',
          supporting
            ? 'flex-row items-start gap-4 border-t border-foreground/15 pt-5 first:border-0 first:pt-0'
            : 'flex-col',
          !asymmetric && 'h-full',
          !supporting && variant === 'text'
            ? cn('gap-4 border-t pt-6', t === 'dark' ? 'border-white/15' : 'border-foreground/15')
            : !supporting && 'gap-3',
        )}
      >
        <CardMedia
          index={index}
          card={card}
          variant={variant}
          lead={lead}
          supporting={supporting}
          t={t}
          mediaSizesPreset={mediaSizesPreset}
          leadSize={leadSize}
        />
        <div className="flex min-w-0 flex-1 flex-col gap-2 break-words">
          {card.kicker ? (
            <p
              data-edit-field={`cards.${index}.kicker`}
              className={cn(
                'font-mono text-xs font-medium uppercase tracking-widest',
                themeKickerText[t],
              )}
            >
              {card.kicker}
            </p>
          ) : null}

          <h3
            data-edit-field={`cards.${index}.title`}
            className={cn('card-title', lead && 'font-display text-3xl md:text-4xl/tight')}
          >
            {card.title}
          </h3>

          {card.description ? (
            <p className="section-copy" data-edit-field={`cards.${index}.description`}>
              {card.description}
            </p>
          ) : null}

          {card.enableLink ? (
            <div className="mt-auto inline-flex items-center gap-2">
              <CMSLink
                editLabel={{ path: `cards.${index}.link.label` }}
                {...card.link}
                appearance="inline"
                className={cn(
                  'inline-flex min-h-11 items-center gap-2 font-mono text-sm underline-offset-4 hover:underline focus-visible:underline',
                  t === 'dark' ? 'text-white' : 'text-primary',
                )}
              >
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </CMSLink>
            </div>
          ) : null}
        </div>
      </article>
    )
  })

  return (
    <SectionShell theme={t}>
      <SectionHeading theme={t} {...{ title, eyebrow, description, headingLayout }} />

      {variant !== 'text' && <div className={cn('h-px w-full', themeRule[t])} />}

      {cards?.length > 0 ? (
        <div
          className={cn(
            'grid gap-x-6 gap-y-8 md:gap-y-10',
            variant !== 'text' && 'pt-8',
            asymmetric
              ? articles.length > 1 && 'items-start lg:grid-cols-[7fr_5fr] lg:gap-x-12'
              : gridColumnClasses[columns ?? '3'],
          )}
        >
          {asymmetric && articles.length > 1 ? (
            <>
              {articles[0]}
              <div className="flex min-w-0 flex-col gap-5">{articles.slice(1)}</div>
            </>
          ) : (
            articles
          )}
        </div>
      ) : null}
    </SectionShell>
  )
}

function CardMedia({
  index,
  card,
  variant,
  lead,
  supporting,
  t,
  mediaSizesPreset,
  leadSize,
}: ReturnType<typeof cardPresentation> & {
  index: number
  card: CardData
  lead: boolean
  supporting: boolean
  t: CardGridBlockProps['theme']
  leadSize: 'full' | 'split'
}) {
  return (
    <>
      {variant === 'photo' && isPopulated(card.media) ? (
        <Media
          fill
          className={cn(
            'relative overflow-hidden bg-foreground/5',
            supporting ? 'aspect-square w-1/4 shrink-0' : lead ? 'aspect-[16/10]' : 'aspect-[4/3]',
            t === 'dark' && 'bg-white/5',
          )}
          imgClassName="object-cover object-top"
          pictureClassName="relative block h-full w-full"
          editPath={`cards.${index}.media`}
          resource={card.media}
          sizesPreset={lead ? leadSize : supporting ? 'quarter' : mediaSizesPreset}
          videoClassName="h-full w-full object-cover"
        />
      ) : null}
      {variant === 'icon' && isPopulated(card.media) ? (
        <div className="flex h-12 w-12 items-center">
          <Media
            className="h-10 w-10"
            imgClassName="h-10 w-10 object-contain dark:invert"
            pictureClassName="block h-10 w-10"
            editPath={`cards.${index}.media`}
            resource={card.media}
            sizesPreset="icon"
          />
        </div>
      ) : null}
    </>
  )
}
