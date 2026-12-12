import { keyedRows } from '@/utilities/keyedRows'
import React from 'react'

import type { CallToActionBlock as CTABlockProps } from '@/payload-types'

import RichText from '@/components/RichText'
import { CMSLink } from '@/components/Link'

export const CallToActionBlock: React.FC<CTABlockProps> = ({ links, richText }) => {
  return (
    <div className="flex flex-col gap-6 border border-border bg-card p-5 md:flex-row md:items-center md:justify-between md:p-8">
      <div className="min-w-0 max-w-prose">
        {richText && (
          <RichText className="mx-0" editPath="richText" data={richText} enableGutter={false} />
        )}
      </div>
      <div className="flex flex-wrap gap-3 md:justify-end">
        {keyedRows(links).map(({ row: { link, id }, key }, index) => (
          <CMSLink
            key={key}
            size="lg"
            editLabel={{ path: `links.${index}.link.label`, rowID: id }}
            {...link}
          />
        ))}
      </div>
    </div>
  )
}
