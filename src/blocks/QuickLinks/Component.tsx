import { keyedRows } from '@/utilities/keyedRows'
import React from 'react'
import { ArrowUpRight } from 'lucide-react'

import type { QuickLinksBlock as QuickLinksBlockProps } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { cn } from '@/utilities/ui'
import { SectionHeading, SectionShell, themeKickerText, themeRule } from '@/blocks/_shared'

export const QuickLinksBlock: React.FC<QuickLinksBlockProps> = ({
  description,
  eyebrow,
  headingLayout,
  links,
  style = 'cards',
  theme,
  title,
}) => {
  const t = theme ?? 'default'

  return (
    <SectionShell theme={t}>
      <SectionHeading theme={t} {...{ title, eyebrow, description, headingLayout }} />

      <div className={cn('h-px w-full', themeRule[t])} />

      {links?.length > 0 ? (
        style === 'cards' ? (
          <div className="grid gap-px bg-foreground/10 pt-px md:grid-cols-2 lg:grid-cols-3">
            {keyedRows(links).map(({ row: item, key }, index) => (
              <article
                key={key}
                data-edit-row={item.id}
                className={cn(
                  'group relative flex min-w-0 flex-col gap-2 p-5 transition-colors duration-300 focus-within:ring-2 focus-within:ring-inset md:p-8',
                  // Use theme bg as tile bg so the gap-px reads as hairlines
                  t === 'dark' && 'bg-background hover:bg-card focus-within:ring-white/80',
                  t === 'accent' && 'bg-background hover:bg-primary/5 focus-within:ring-primary',
                  t === 'muted' &&
                    'bg-background hover:bg-foreground/[0.03] focus-within:ring-primary',
                  t === 'default' &&
                    'bg-background hover:bg-foreground/[0.03] focus-within:ring-primary',
                )}
              >
                <div className="flex items-start justify-between gap-4">
                  <h3
                    data-edit-field={`links.${index}.title`}
                    className="card-title transition-colors group-hover:text-primary"
                  >
                    {item.title}
                  </h3>
                  <ArrowUpRight
                    aria-hidden="true"
                    className={cn(
                      'h-5 w-5 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5',
                      themeKickerText[t],
                    )}
                  />
                </div>

                {item.description ? (
                  <p data-edit-field={`links.${index}.description`} className="section-copy">
                    {item.description}
                  </p>
                ) : null}

                <CMSLink
                  {...item.link}
                  label={undefined}
                  appearance="inline"
                  className="absolute inset-0 z-10 focus-visible:outline-none"
                >
                  <span className="sr-only">{item.link?.label ?? item.title}</span>
                </CMSLink>
              </article>
            ))}
          </div>
        ) : (
          <ul
            role="list"
            className={cn('divide-y', t === 'dark' ? 'divide-white/20' : 'divide-foreground/20')}
          >
            {keyedRows(links).map(({ row: item, key }, index) => (
              <li
                key={key}
                data-edit-row={item.id}
                className={cn(
                  'group relative transition-shadow focus-within:ring-2 focus-within:ring-inset',
                  t === 'dark' ? 'focus-within:ring-white/80' : 'focus-within:ring-primary',
                )}
              >
                <CMSLink
                  {...item.link}
                  label={undefined}
                  appearance="inline"
                  className="absolute inset-0 z-10 focus-visible:outline-none"
                >
                  <span className="sr-only">{item.link?.label ?? item.title}</span>
                </CMSLink>
                <div
                  className={cn(
                    'grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 gap-y-2 py-5 transition-colors',
                    t === 'dark'
                      ? 'group-hover:bg-white/[0.03]'
                      : 'group-hover:bg-foreground/[0.025]',
                  )}
                >
                  <div className="space-y-1.5">
                    <h3
                      data-edit-field={`links.${index}.title`}
                      className="break-words text-balance font-display text-lg font-medium leading-snug transition-colors group-hover:text-primary md:text-xl"
                    >
                      {item.title}
                    </h3>
                    {item.description ? (
                      <p data-edit-field={`links.${index}.description`} className="section-copy">
                        {item.description}
                      </p>
                    ) : null}
                  </div>
                  <ArrowUpRight
                    aria-hidden="true"
                    className={cn(
                      'h-5 w-5 self-center transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5',
                      themeKickerText[t],
                    )}
                  />
                </div>
              </li>
            ))}
          </ul>
        )
      ) : null}
    </SectionShell>
  )
}
