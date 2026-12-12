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
    <div className="container my-12 md:my-16">
      <div className="grid grid-cols-4 gap-x-6 gap-y-8 lg:grid-cols-12 lg:gap-x-12">
        {keyedRows(columns).map(({ row: { id, enableLink, link, richText, size }, key }, index) => (
          <div
            className={cn('col-span-4 min-w-0 space-y-4', columnClasses[size ?? 'oneThird'], {
              'md:col-span-2': size !== 'full',
            })}
            key={key}
            data-edit-row={id}
          >
            {richText && (
              <RichText
                className="mx-0 max-w-prose"
                editPath={`columns.${index}.richText`}
                data={richText}
                enableGutter={false}
              />
            )}

            {enableLink && (
              <CMSLink editLabel={{ path: `columns.${index}.link.label` }} {...link} />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
