import { keyedRows } from '@/utilities/keyedRows'
import React from 'react'

import type { AccordionBlock as AccordionBlockProps } from '@/payload-types'

import RichText from '@/components/RichText'
import { cn } from '@/utilities/ui'
import { Eyebrow, SectionShell, themeRule, type BlockTheme } from '@/blocks/_shared'

export const AccordionBlockComponent: React.FC<AccordionBlockProps> = ({
  description,
  eyebrow,
  items,
  theme,
  title,
}) => {
  const t = theme ?? 'default'

  return (
    <SectionShell theme={t}>
      <div className="grid gap-6 lg:grid-cols-12 lg:gap-16">
        <header className="lg:col-span-5">
          <div className="space-y-3 lg:sticky lg:top-24">
            {eyebrow ? (
              <Eyebrow theme={t}>
                <span data-edit-field="eyebrow">{eyebrow}</span>
              </Eyebrow>
            ) : null}
            <h2 data-edit-field="title" className="section-title">
              {title}
            </h2>
            {description ? (
              <p data-edit-field="description" className="max-w-md section-copy">
                {description}
              </p>
            ) : null}
          </div>
        </header>

        {items?.length > 0 ? (
          <div className="lg:col-span-7">
            <div className={cn('h-px w-full', themeRule[t])} />
            <ul role="list">
              {keyedRows(items).map(({ row: item, key }, index) => (
                <li
                  key={key}
                  data-edit-row={item.id}
                  className={cn('border-b', themeBorderClass(t))}
                >
                  <details className="group">
                    <summary
                      className={cn(
                        'grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-5 gap-y-2 py-5 transition-colors [&::-webkit-details-marker]:hidden',
                        t === 'dark' ? 'hover:bg-white/[0.03]' : 'hover:bg-foreground/[0.02]',
                      )}
                    >
                      <span
                        data-edit-field={`items.${index}.question`}
                        className="font-display text-balance text-lg font-medium leading-snug tracking-tight md:text-xl"
                      >
                        {item.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          'mt-1 inline-flex h-7 w-7 items-center justify-center text-base leading-none transition-transform duration-300 group-open:rotate-45',
                          t === 'dark' ? 'text-white/80' : 'text-foreground/70',
                        )}
                      >
                        +
                      </span>
                    </summary>
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-5 pb-8">
                      <RichText
                        className="section-copy mx-0 max-w-prose"
                        editPath={`items.${index}.answer`}
                        data={item.answer}
                        enableGutter={false}
                      />
                      <span aria-hidden="true" />
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </SectionShell>
  )
}

const themeBorderClass = (t: BlockTheme) =>
  t === 'dark' ? 'border-white/10' : 'border-foreground/10'
