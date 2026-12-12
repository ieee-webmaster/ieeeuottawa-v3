import { keyedRows } from '@/utilities/keyedRows'
import React from 'react'

import type { Page } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import RichText from '@/components/RichText'
import { SectionShell } from '@/blocks/_shared'

type LowImpactHeroType =
  | {
      children?: React.ReactNode
      introLayout?: never
      links?: never
      richText?: never
    }
  | (Omit<Page['hero'], 'richText'> & {
      children?: never
      richText?: Page['hero']['richText']
    })

export const LowImpactHero: React.FC<LowImpactHeroType> = ({
  children,
  links,
  richText,
  introLayout,
}) => {
  const split = introLayout === 'split' || introLayout === 'band'
  return (
    <SectionShell
      theme={introLayout === 'band' ? 'dark' : 'default'}
      innerClassName={split ? 'page-introduction' : undefined}
    >
      <div className="page-copy space-y-4 [&_h1]:mb-4">
        {children ??
          (richText && (
            <RichText className="mx-0" editPath="richText" data={richText} enableGutter={false} />
          ))}
      </div>
      {Array.isArray(links) && links.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-3">
          {keyedRows(links).map(({ row: { link, id }, key }, index) => (
            <CMSLink
              key={key}
              editLabel={{ path: `links.${index}.link.label`, rowID: id }}
              {...link}
            />
          ))}
        </div>
      )}
    </SectionShell>
  )
}
