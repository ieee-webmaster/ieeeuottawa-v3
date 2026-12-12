import { keyedRows } from '@/utilities/keyedRows'
import { isPopulated } from '@/utilities/isPopulated'
import React from 'react'

import type { Page } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { SectionShell } from '@/blocks/_shared'

export const MediumImpactHero: React.FC<Page['hero']> = ({ links, media, richText }) => {
  return (
    <SectionShell theme="default">
      {richText && (
        <RichText
          className="page-copy mx-0 space-y-4 [&_h1]:mb-4"
          editPath="richText"
          data={richText}
          enableGutter={false}
        />
      )}
      {Array.isArray(links) && links.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-3">
          {keyedRows(links).map(({ row: { link, id }, key }, index) => (
            <li key={key}>
              <CMSLink editLabel={{ path: `links.${index}.link.label`, rowID: id }} {...link} />
            </li>
          ))}
        </ul>
      )}
      {isPopulated(media) && (
        <figure className="mt-8">
          <Media
            editPath="media"
            resource={media}
            priority
            imgClassName="block h-auto w-full"
            pictureClassName="block"
          />
          {media.caption && (
            <figcaption>
              <RichText className="media-caption mx-0" data={media.caption} enableGutter={false} />
            </figcaption>
          )}
        </figure>
      )}
    </SectionShell>
  )
}
