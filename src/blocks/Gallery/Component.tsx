import { keyedRows } from '@/utilities/keyedRows'
import { isPopulated } from '@/utilities/isPopulated'
import React from 'react'
import { ArrowUpRight } from 'lucide-react'

import type { GalleryBlock as GalleryBlockProps } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'
import { Eyebrow, SectionShell, themeRule } from '@/blocks/_shared'

export const GalleryBlockComponent: React.FC<GalleryBlockProps> = ({
  description,
  eyebrow,
  items,
  layout = 'grid',
  theme,
  title,
}) => {
  const t = theme ?? 'default'

  return (
    <SectionShell theme={t}>
      <header className="mb-8">
        <div className="max-w-3xl space-y-3">
          {eyebrow ? <Eyebrow theme={t}>{eyebrow}</Eyebrow> : null}
          <h2 className="section-title">{title}</h2>
          {description ? <p className="section-copy">{description}</p> : null}
        </div>
      </header>

      <div className={cn('h-px w-full', themeRule[t])} />

      {items?.length > 0 ? (
        <div
          className={cn(
            'grid gap-3 pt-8 md:gap-4',
            layout === 'grid' && 'grid-cols-2 md:grid-cols-3',
            layout === 'featureMix' && 'grid-cols-2 md:grid-cols-4 md:grid-rows-2',
          )}
        >
          {keyedRows(items).map(({ row: item, key }, index) => {
            const featureSpan =
              layout === 'featureMix' && index === 0 ? 'md:col-span-2 md:row-span-2' : undefined
            const mediaSizesPreset =
              layout === 'grid' ? 'galleryThird' : featureSpan ? 'galleryHalf' : 'galleryQuarter'

            return (
              <figure
                key={key}
                className={cn(
                  'relative flex flex-col overflow-hidden bg-foreground/5',
                  featureSpan,
                )}
              >
                {isPopulated(item.media) ? (
                  <Media
                    fill
                    className={cn(
                      'relative overflow-hidden',
                      layout === 'grid' && 'aspect-[4/3]',
                      layout === 'featureMix' && 'aspect-square',
                      featureSpan && 'md:aspect-[5/4]',
                    )}
                    imgClassName="object-cover"
                    pictureClassName="relative block h-full w-full"
                    resource={item.media}
                    sizesPreset={mediaSizesPreset}
                  />
                ) : null}

                {(item.caption || item.enableLink) && (
                  <figcaption className="flex flex-1 flex-col gap-1 break-words p-3 text-foreground sm:p-4">
                    {item.caption ? (
                      <p className="text-sm leading-relaxed">{item.caption}</p>
                    ) : null}
                    {item.enableLink ? (
                      <CMSLink
                        {...item.link}
                        appearance="inline"
                        className="mt-auto inline-flex min-h-11 items-center gap-2 font-mono text-sm text-primary underline-offset-4 hover:underline focus-visible:underline"
                      >
                        <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                      </CMSLink>
                    ) : null}
                  </figcaption>
                )}
              </figure>
            )
          })}
        </div>
      ) : null}
    </SectionShell>
  )
}
