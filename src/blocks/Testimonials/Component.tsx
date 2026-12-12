import React from 'react'
import type { TestimonialsBlock as TestimonialsBlockProps } from '@/payload-types'

import { SectionHeading, SectionShell } from '@/blocks/_shared'
import { keyedRows } from '@/utilities/keyedRows'
import { cn } from '@/utilities/ui'

export const TestimonialsBlock: React.FC<TestimonialsBlockProps> = ({
  description,
  eyebrow,
  headingLayout,
  items,
  layout,
  theme,
  title,
}) => {
  const t = theme ?? 'default'

  const rows = keyedRows(items)
  if (rows.length === 0) return null

  return (
    <SectionShell theme={t} innerClassName="[overflow-wrap:anywhere]">
      <SectionHeading theme={t} {...{ title, eyebrow, description, headingLayout }} />
      <div className="grid gap-5 md:grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))]">
        {rows.map(({ row: item, key }, index) => {
          const featured = layout === 'spotlight' && index === 0
          return (
            <figure
              key={key}
              data-edit-row={item.id}
              className={cn(
                'flex min-w-0 flex-col gap-5',
                featured
                  ? 'col-span-full mx-auto w-full max-w-4xl'
                  : 'border-t border-current/30 pt-6',
              )}
            >
              <blockquote
                className={cn(
                  'w-full max-w-prose whitespace-pre-line text-xl leading-relaxed before:content-[open-quote] after:content-[close-quote]',
                  featured &&
                    'max-w-4xl text-balance font-display text-2xl tracking-tight md:text-4xl md:leading-snug',
                )}
                data-edit-field={`items.${index}.quote`}
              >
                {item.quote}
              </blockquote>
              <figcaption className="mt-auto w-full space-y-1 pt-3">
                <p className="font-medium" data-edit-field={`items.${index}.author`}>
                  {item.author}
                </p>
                {item.role ? (
                  <p
                    className="text-sm text-muted-foreground"
                    data-edit-field={`items.${index}.role`}
                  >
                    {item.role}
                  </p>
                ) : null}
              </figcaption>
            </figure>
          )
        })}
      </div>
    </SectionShell>
  )
}
