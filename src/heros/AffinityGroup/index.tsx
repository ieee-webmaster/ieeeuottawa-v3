import { cn } from '@/utilities/ui'
import { keyedRows } from '@/utilities/keyedRows'
import { isPopulated } from '@/utilities/isPopulated'
import React from 'react'

import type { Page } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { SectionShell } from '@/blocks/_shared'

export const AffinityGroupHero: React.FC<Page['hero']> = ({
  links,
  media,
  richText,
  logo,
  composition,
}) => {
  const dark = composition === 'poster' || composition === 'cover'
  const poster = composition === 'poster'
  const cover = composition === 'cover'
  return (
    <SectionShell
      theme={dark ? 'dark' : 'muted'}
      className={cn(
        poster && 'affinity-poster overflow-hidden',
        cover && 'isolate overflow-hidden',
      )}
      padding={poster ? 'py-12 lg:py-24' : undefined}
    >
      <div
        className={
          !cover && isPopulated(media)
            ? 'grid items-center gap-8 md:grid-cols-2 md:gap-12'
            : 'max-w-3xl'
        }
      >
        <div
          className={cn(
            'flex min-w-0 flex-col items-start gap-6',
            cover && 'min-h-[clamp(24rem,48vw,44rem)] justify-end',
          )}
        >
          {isPopulated(logo) && (
            <div className={cn('mb-2', dark && 'bg-white p-2', cover && 'mb-auto')}>
              <Media
                editPath="logo"
                resource={logo}
                imgClassName="w-16 h-16 md:w-20 md:h-20 object-contain"
                sizesPreset="icon"
              />
            </div>
          )}

          {richText && (
            <RichText
              editPath="richText"
              data={richText}
              enableGutter={false}
              className={cn(
                'page-copy mx-0 space-y-4 [&_h1]:mb-4',
                cover &&
                  '[&_h1]:text-[clamp(3.25rem,8vw,9rem)] [&_h1]:leading-[0.95] [&_p]:max-w-xl',
                poster && '[&_h1]:text-[clamp(2.25rem,5vw,5.5rem)] [&_h1]:leading-none',
              )}
            />
          )}

          {links && links.length > 0 && (
            <ul className="flex flex-wrap gap-3">
              {keyedRows(links).map(({ row: { link, id }, key }, index) => (
                <li key={key}>
                  <CMSLink editLabel={{ path: `links.${index}.link.label`, rowID: id }} {...link} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <AffinityImage media={media} composition={composition} />
      </div>
    </SectionShell>
  )
}

function AffinityImage({ media, composition }: Pick<Page['hero'], 'media' | 'composition'>) {
  if (!isPopulated(media)) return null
  const poster = composition === 'poster'
  const cover = composition === 'cover'
  const fill = poster || cover
  return (
    <div
      className={cn(
        cover
          ? 'absolute inset-0 -z-10 after:absolute after:inset-0 after:pointer-events-none after:bg-gradient-to-t after:from-black/90 after:via-black/55 after:to-black/10'
          : 'relative flex justify-center md:justify-end',
        poster && 'affinity-print',
      )}
    >
      <Media
        priority
        editPath="media"
        resource={media}
        className={cn(
          cover ? 'absolute inset-0' : 'w-full max-w-2xl',
          poster && 'relative aspect-[5/4] overflow-hidden',
        )}
        fill={fill}
        videoClassName={fill ? 'h-full w-full object-cover' : undefined}
        imgClassName={fill ? 'object-cover' : 'block h-auto w-full max-h-[28rem] object-contain'}
        sizesPreset={cover ? 'full' : 'affinity'}
      />
    </div>
  )
}
