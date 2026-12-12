import { keyedRows } from '@/utilities/keyedRows'
import { isPopulated } from '@/utilities/isPopulated'
import React from 'react'
import { ArrowUpRight } from 'lucide-react'

import type { LogoGridBlock as LogoGridBlockProps } from '@/payload-types'
import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'
import { Eyebrow, SectionShell } from '@/blocks/_shared'

type LogoItem = LogoGridBlockProps['items'][number]

function getLinkLabel(item: LogoItem) {
  const label = item.link?.label?.trim()
  return label && label.toLocaleLowerCase() !== item.name.trim().toLocaleLowerCase() ? label : null
}

function hasSingleLogo({ items, description, eyebrow }: LogoGridBlockProps) {
  const item = items?.[0]
  return (
    items?.length === 1 &&
    !!item &&
    isPopulated(item.logo) &&
    !description &&
    !eyebrow &&
    !item.description &&
    !getLinkLabel(item)
  )
}

export const LogoGridBlock: React.FC<LogoGridBlockProps> = (props) => {
  const { description, eyebrow, items, style, theme, title } = props
  const t = theme ?? 'default'
  const featured = style === 'featured'
  const singleLogo = featured && hasSingleLogo(props)

  return (
    <SectionShell
      theme={t}
      padding={featured ? 'py-5 md:py-6' : undefined}
      className={cn(
        'border-y border-border',
        singleLogo && t === 'default' && 'bg-white text-[var(--ieee-blue)]',
      )}
    >
      <div
        className={cn(
          singleLogo
            ? 'flex items-center justify-center gap-4 sm:gap-10'
            : featured && 'flex flex-col gap-6 md:flex-row md:items-center md:gap-12',
        )}
      >
        <header className={cn('space-y-3', featured ? 'md:shrink-0 md:max-w-xs' : 'mb-10')}>
          {eyebrow && (
            <Eyebrow theme={t}>
              <span data-edit-field="eyebrow">{eyebrow}</span>
            </Eyebrow>
          )}
          <h2
            data-edit-field="title"
            className={
              singleLogo
                ? 'text-balance font-mono text-xs font-medium md:text-sm'
                : featured
                  ? 'font-mono text-xs font-medium uppercase tracking-wider'
                  : 'section-title'
            }
          >
            {title}
          </h2>
          {description && (
            <p
              data-edit-field="description"
              className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground"
            >
              {description}
            </p>
          )}
        </header>
        <ul
          className={cn(
            singleLogo
              ? 'min-w-0 w-[54vw] max-w-sm'
              : featured
                ? 'flex min-w-0 flex-1 flex-wrap items-center gap-8'
                : 'grid gap-6 sm:grid-cols-2 lg:grid-cols-4',
          )}
        >
          {keyedRows(items).map(({ row: item, key }, index) => {
            const hasLogo = isPopulated(item.logo)
            const linkLabel = getLinkLabel(item)
            const content = (
              <>
                {hasLogo ? (
                  <Media
                    editPath={`items.${index}.logo`}
                    resource={item.logo}
                    alt={item.name}
                    sizesPreset={singleLogo ? 'half' : 'quarter'}
                    className={cn('w-full bg-white', !singleLogo && 'px-4 py-3')}
                    pictureClassName="block"
                    imgClassName="h-12 w-full object-contain"
                  />
                ) : (
                  <span data-edit-field={`items.${index}.name`} className="font-display text-xl">
                    {item.name}
                  </span>
                )}
                {hasLogo && (!featured || item.description || linkLabel) && (
                  <span
                    data-edit-field={`items.${index}.name`}
                    className="mt-3 block font-display text-xl"
                  >
                    {item.name}
                  </span>
                )}
                {item.description && (
                  <p
                    data-edit-field={`items.${index}.description`}
                    className="mt-3 text-sm leading-relaxed text-muted-foreground"
                  >
                    {item.description}
                  </p>
                )}
                {item.enableLink && linkLabel && (
                  <span className="mt-3 inline-flex min-h-11 items-center gap-2 font-mono text-sm text-primary">
                    {linkLabel}
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                  </span>
                )}
              </>
            )
            return (
              <li
                key={key}
                data-edit-row={item.id}
                className={cn(featured && !singleLogo && 'w-64 max-w-full')}
              >
                {item.enableLink ? (
                  <CMSLink
                    {...item.link}
                    label={undefined}
                    appearance="inline"
                    className="block transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
                  >
                    {content}
                  </CMSLink>
                ) : (
                  content
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </SectionShell>
  )
}
