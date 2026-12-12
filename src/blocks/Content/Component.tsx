import { keyedRows } from '@/utilities/keyedRows'
import { cn } from '@/utilities/ui'
import React from 'react'
import RichText from '@/components/RichText'

import type { ContentBlock as ContentBlockProps } from '@/payload-types'

import { CMSLink } from '@/components/Link'

const columnClasses = {
  full: 'lg:col-span-12',
  half: 'lg:col-span-6',
  oneThird: 'lg:col-span-4',
  twoThirds: 'lg:col-span-8',
}

export const ContentBlock: React.FC<ContentBlockProps> = ({ columns }) => {
  return (
    <div className="container my-16">
      <div className="grid grid-cols-4 lg:grid-cols-12 gap-y-8 gap-x-16">
        {keyedRows(columns).map(({ row: { enableLink, link, richText, size }, key }) => (
          <div
            className={cn('col-span-4', columnClasses[size ?? 'oneThird'], {
              'md:col-span-2': size !== 'full',
            })}
            key={key}
          >
            {richText && <RichText data={richText} enableGutter={false} />}

            {enableLink && <CMSLink {...link} />}
          </div>
        ))}
      </div>
    </div>
  )
}
