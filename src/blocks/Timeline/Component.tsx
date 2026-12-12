import React from 'react'

import type { TimelineBlock as TimelineBlockProps } from '@/payload-types'

import { SectionHeading, SectionShell, themeKickerText, themeRule } from '@/blocks/_shared'
import { keyedRows } from '@/utilities/keyedRows'
import { cn } from '@/utilities/ui'

export const TimelineBlock: React.FC<TimelineBlockProps> = ({
  description,
  eyebrow,
  headingLayout,
  items,
  layout,
  theme,
  title,
}) => {
  const t = theme ?? 'default'
  const Heading = title ? 'h3' : 'h2'
  const rows = keyedRows(items)
  if (rows.length === 0) return null

  return (
    <SectionShell theme={t} innerClassName="[overflow-wrap:anywhere]">
      <SectionHeading theme={t} {...{ title, eyebrow, description, headingLayout }} />
      <ol
        className={cn(
          layout === 'schedule' && 'printed-schedule',
          layout === 'steps' &&
            'grid gap-x-6 gap-y-8 md:grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))]',
        )}
      >
        {rows.map(({ row: item, key }, index) => (
          <li
            key={key}
            data-edit-row={item.id}
            className={cn(
              'relative min-w-0',
              layout === 'schedule'
                ? 'grid items-baseline gap-x-6 gap-y-1 sm:grid-cols-[minmax(8rem,1fr)_3fr]'
                : layout === 'steps'
                  ? 'border-t border-foreground/25 pt-5'
                  : 'pl-8 pb-9 last:pb-0 md:grid md:grid-cols-[1fr_3fr] md:gap-x-8',
            )}
          >
            {layout !== 'steps' && index < items.length - 1 ? (
              <span
                aria-hidden="true"
                className={cn('absolute left-1.5 top-3 h-full w-px', themeRule[t])}
              />
            ) : null}
            <span
              aria-hidden="true"
              className={cn(
                'absolute left-0 size-3 rounded-full bg-current',
                themeKickerText[t],
                layout === 'steps' ? '-top-1.5' : 'top-1.5',
              )}
            />
            <p
              className={cn('mb-2 font-mono text-sm font-medium leading-6', themeKickerText[t])}
              data-edit-field={`items.${index}.date`}
            >
              {item.date}
            </p>
            <div className="space-y-2">
              <Heading
                className="font-display text-2xl font-medium leading-tight tracking-tight"
                data-edit-field={`items.${index}.title`}
              >
                {item.title}
              </Heading>
              {item.description ? (
                <p
                  className="section-copy whitespace-pre-line"
                  data-edit-field={`items.${index}.description`}
                >
                  {item.description}
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </SectionShell>
  )
}
