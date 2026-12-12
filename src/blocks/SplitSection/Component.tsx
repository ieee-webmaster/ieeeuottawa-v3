import { keyedRows } from '@/utilities/keyedRows'
import { isPopulated } from '@/utilities/isPopulated'
import React from 'react'

import type { SplitSectionBlock as SplitSectionBlockProps } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { cn } from '@/utilities/ui'
import { Eyebrow, SectionShell } from '@/blocks/_shared'

const mediaAspectClasses: Record<NonNullable<SplitSectionBlockProps['mediaAspect']>, string> = {
  landscape: 'aspect-[16/9]',
  portrait: 'aspect-[4/5]',
  square: 'aspect-square',
  wide: 'aspect-[21/9]',
}

export const SplitSectionBlock: React.FC<SplitSectionBlockProps> = ({
  content,
  eyebrow,
  links,
  media,
  mediaAspect = 'landscape',
  mediaPosition = 'right',
  theme,
  title,
}) => {
  const t = theme ?? 'default'
  const mediaLeft = mediaPosition === 'left'
  const hasMedia = isPopulated(media)
  const caption = hasMedia ? media.caption : null

  const copy = (
    <div className="space-y-6">
      <div className="space-y-3">
        {eyebrow && <Eyebrow theme={t}>{eyebrow}</Eyebrow>}
        <h2 className="section-title">{title}</h2>
        <RichText className="section-copy mx-0 max-w-prose" data={content} enableGutter={false} />
      </div>
      {links && links.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {keyedRows(links).map(({ row: { link }, key }) => (
            <CMSLink key={key} size="lg" {...link} />
          ))}
        </div>
      )}
    </div>
  )

  if (!hasMedia)
    return (
      <SectionShell theme={t}>
        <div className="max-w-3xl">{copy}</div>
      </SectionShell>
    )

  return (
    <SectionShell theme={t}>
      <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-16">
        <div className={cn('min-w-0 lg:col-span-5', mediaLeft && 'lg:order-2')}>{copy}</div>
        <div className={cn('min-w-0 lg:col-span-7', mediaLeft ? 'lg:order-1' : 'lg:order-2')}>
          <figure className="relative">
            <Media
              fill
              className={cn(
                'relative overflow-hidden bg-foreground/5',
                mediaAspectClasses[mediaAspect],
                t === 'dark' && 'bg-white/5',
              )}
              imgClassName="object-cover"
              pictureClassName="relative block h-full w-full"
              resource={media}
              sizesPreset="split"
            />
            {caption ? (
              <figcaption>
                <RichText className="media-caption mx-0" data={caption} enableGutter={false} />
              </figcaption>
            ) : null}
          </figure>
        </div>
      </div>
    </SectionShell>
  )
}
