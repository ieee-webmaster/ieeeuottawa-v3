import React from 'react'

import type { StatisticsBlock as StatisticsBlockProps } from '@/payload-types'

import { SectionHeading, SectionShell, themeKickerText } from '@/blocks/_shared'
import { keyedRows } from '@/utilities/keyedRows'
import { cn } from '@/utilities/ui'

export const StatisticsBlock: React.FC<StatisticsBlockProps> = ({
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
      <dl
        className={cn(
          'grid gap-6',
          layout !== 'rows' && 'grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))]',
        )}
      >
        {rows.map(({ row: item, key }, index) => (
          <div
            key={key}
            data-edit-row={item.id}
            className={cn(
              'grid min-w-0 gap-2 border-t border-foreground/20 pt-5',
              layout === 'rows' && 'md:grid-cols-[1fr_2fr] md:gap-x-8',
            )}
          >
            <dt
              className={cn(
                'font-display text-xl font-medium',
                layout === 'rows' && 'md:col-start-2 md:self-end',
              )}
              data-edit-field={`items.${index}.label`}
            >
              {item.label}
            </dt>
            <dd
              className={cn(
                'col-start-1 row-start-1 font-display text-5xl font-medium tracking-tight tabular-nums lg:text-6xl',
                themeKickerText[t],
                layout === 'rows' && 'md:row-end-3 md:self-center',
              )}
              data-edit-field={`items.${index}.value`}
            >
              {item.value}
            </dd>
            {item.description ? (
              <dd
                className={cn(
                  'section-copy whitespace-pre-line',
                  layout === 'rows' && 'md:col-start-2',
                )}
                data-edit-field={`items.${index}.description`}
              >
                {item.description}
              </dd>
            ) : null}
          </div>
        ))}
      </dl>
    </SectionShell>
  )
}
