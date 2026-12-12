import { keyedRows } from '@/utilities/keyedRows'
import { isPopulated } from '@/utilities/isPopulated'
import React from 'react'
import { ArrowUpRight } from 'lucide-react'

import type { GalleryBlock as GalleryBlockProps } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'
import { SectionHeading, SectionShell, themeRule } from '@/blocks/_shared'

export const GalleryBlockComponent: React.FC<GalleryBlockProps> = ({
  description,
  eyebrow,
  headingLayout,
  items,
  layout = 'grid',
  theme,
  title,
}) => {
  const t = theme ?? 'default'
  const cinematic = layout === 'cinematic'

  return (
    <SectionShell theme={t}>
      <SectionHeading theme={t} {...{ title, eyebrow, description, headingLayout }} />

      <div className={cn('h-px w-full', themeRule[t])} />

      {items?.length > 0 ? (
        <div
          className={cn(
            'grid gap-3 pt-8 md:gap-4',
            cinematic && 'grid-cols-1 md:grid-cols-2',
            layout === 'grid' && 'grid-cols-2 md:grid-cols-3',
            layout === 'featureMix' && 'grid-cols-2 md:grid-cols-4 md:grid-rows-2',
          )}
        >
          {keyedRows(items).map(({ row: item, key }, index) => {
            const { panorama, featureSpan, mediaSizesPreset } = galleryPosition(
              layout,
              index,
              items.length,
            )
            return (
              <figure
                key={key}
                data-edit-row={item.id}
                className={cn(
                  'relative min-w-0 overflow-hidden',
                  cinematic ? 'grid bg-black text-white' : 'flex flex-col bg-foreground/5',
                  panorama && 'md:col-span-2',
                  featureSpan,
                )}
              >
                {isPopulated(item.media) ? (
                  <Media
                    fill
                    className={cn(
                      'relative overflow-hidden',
                      cinematic &&
                        'col-start-1 row-start-1 w-full self-stretch before:block before:aspect-[4/3]',
                      panorama && 'md:before:aspect-[21/9]',
                      layout === 'grid' && 'aspect-[4/3]',
                      layout === 'featureMix' && 'aspect-square',
                      featureSpan && 'md:aspect-[5/4]',
                    )}
                    imgClassName="object-cover"
                    pictureClassName={
                      cinematic ? 'absolute inset-0' : 'relative block h-full w-full'
                    }
                    videoClassName="absolute inset-0 h-full w-full object-cover"
                    editPath={`items.${index}.media`}
                    resource={item.media}
                    sizesPreset={mediaSizesPreset}
                  />
                ) : null}

                {(item.caption || item.enableLink) && (
                  <figcaption
                    className={cn(
                      'flex min-w-0 flex-col gap-1 break-words',
                      cinematic
                        ? 'relative col-start-1 row-start-1 self-end bg-black/75 px-5 py-3 before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-16 before:bg-gradient-to-t before:from-black/75 before:to-transparent md:px-8 md:pb-6'
                        : 'flex-1 p-3 text-foreground sm:p-4',
                    )}
                  >
                    {item.caption ? (
                      <p
                        data-edit-field={`items.${index}.caption`}
                        className={cn(
                          cinematic
                            ? 'max-w-2xl font-display text-xl leading-tight tracking-tight'
                            : 'text-sm leading-relaxed',
                          panorama && 'md:text-3xl',
                        )}
                      >
                        {item.caption}
                      </p>
                    ) : null}
                    {item.enableLink ? (
                      <CMSLink
                        editLabel={{ path: `items.${index}.link.label` }}
                        {...item.link}
                        appearance="inline"
                        className={cn(
                          'mt-auto inline-flex min-h-11 items-center gap-2 font-mono text-sm underline-offset-4 hover:underline focus-visible:underline',
                          cinematic ? 'text-white' : 'text-primary',
                        )}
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

function galleryPosition(layout: GalleryBlockProps['layout'], index: number, count: number) {
  const cinematic = layout === 'cinematic'
  // A panorama followed by pairs. Let the final unpaired image fill the row.
  const panorama = cinematic && (index === 0 || (index === count - 1 && index % 2 === 1))
  const featureSpan =
    layout === 'featureMix' && index === 0 ? 'md:col-span-2 md:row-span-2' : undefined
  const mediaSizesPreset = cinematic
    ? panorama
      ? 'full'
      : 'half'
    : layout === 'grid'
      ? 'galleryThird'
      : featureSpan
        ? 'galleryHalf'
        : 'galleryQuarter'

  return { panorama, featureSpan, mediaSizesPreset } as const
}
