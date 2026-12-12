import { keyedRows } from '@/utilities/keyedRows'
import React from 'react'

import type { CTABandBlock as CTABandBlockProps } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { cn } from '@/utilities/ui'
import { Eyebrow, SectionShell } from '@/blocks/_shared'

export const CTABandBlock: React.FC<CTABandBlockProps> = ({
  alignment = 'left',
  description,
  eyebrow,
  links,
  theme,
  title,
}) => {
  const t = theme ?? 'accent'
  const centered = alignment === 'center'

  return (
    <SectionShell theme={t} className="cta-band border-y border-border">
      <div
        className={cn(
          'relative grid gap-6',
          centered ? 'place-items-center text-center' : 'md:grid-cols-12 md:items-center md:gap-12',
        )}
      >
        <div className={cn('space-y-3', centered ? 'max-w-2xl' : 'md:col-span-7 lg:col-span-8')}>
          {eyebrow ? (
            <Eyebrow theme={t}>
              <span data-edit-field="eyebrow">{eyebrow}</span>
            </Eyebrow>
          ) : null}

          <h2 data-edit-field="title" className="section-title">
            {title}
          </h2>

          {description ? (
            <p
              data-edit-field="description"
              className={cn('section-copy max-w-xl', centered && 'mx-auto')}
            >
              {description}
            </p>
          ) : null}
        </div>

        {links && links.length > 0 ? (
          <div
            className={cn(
              'flex flex-wrap items-center gap-3',
              centered ? 'justify-center' : 'md:col-span-5 md:justify-end lg:col-span-4',
            )}
          >
            {keyedRows(links).map(({ row: { link, id }, key }, index) => (
              <CMSLink
                key={key}
                size="lg"
                editLabel={{ path: `links.${index}.link.label`, rowID: id }}
                {...link}
              />
            ))}
          </div>
        ) : null}
      </div>
    </SectionShell>
  )
}
