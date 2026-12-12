import { ArrowUpRight } from 'lucide-react'
import type { MosaicBlock as Props } from '@/payload-types'
import { SectionHeading, SectionShell } from '@/blocks/_shared'
import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import { isPopulated } from '@/utilities/isPopulated'
import { keyedRows } from '@/utilities/keyedRows'
import { cn } from '@/utilities/ui'

function panelSpan(layout: Props['layout'], index: number, count: number) {
  if (layout === 'feature' && count >= 3) {
    if (index === 0) return 'lg:col-span-7 lg:row-span-2 lg:min-h-[30rem]'
    if (index <= 2) return 'lg:col-span-5'
    index -= 3
    count -= 3
  }
  if (index === count - 1 && count % 2 === 1) return 'lg:col-span-12'
  if (layout === 'pairs')
    return index % 4 === 0 || index % 4 === 3 ? 'lg:col-span-7' : 'lg:col-span-5'
  return 'lg:col-span-6'
}

const surfaces = {
  ink: 'bg-[hsl(var(--ieee-navy))] text-white',
  accent: 'bg-[hsl(var(--brand-blue))] text-white',
  paper: 'bg-white text-[hsl(var(--ieee-navy))] ring-1 ring-inset ring-black/15',
}

export function MosaicBlock({
  items,
  layout,
  theme,
  title,
  eyebrow,
  description,
  headingLayout,
}: Props) {
  const rows = keyedRows(items)
  if (rows.length === 0) return null
  const Heading = title ? 'h3' : 'h2'
  return (
    <SectionShell theme={theme ?? 'default'}>
      <SectionHeading {...{ theme, title, eyebrow, description, headingLayout }} />
      <div className="grid gap-3 lg:grid-cols-12">
        {rows.map(({ row: item, key }, index) => {
          const image = isPopulated(item.media)
          const lead = index === 0 && layout === 'feature'
          return (
            <article
              key={key}
              data-edit-row={item.id}
              className={cn(
                'relative isolate flex min-h-64 min-w-0 flex-col justify-end gap-4 overflow-hidden p-6 [overflow-wrap:anywhere] sm:p-9',
                panelSpan(layout, index, rows.length),
                image ? 'bg-black text-white' : surfaces[item.surface ?? 'ink'],
              )}
            >
              {image && (
                <Media
                  editPath={`items.${index}.media`}
                  resource={item.media}
                  fill
                  sizesPreset="split"
                  imgClassName="object-cover"
                  videoClassName="h-full w-full object-cover"
                  className="absolute inset-0 -z-10 after:pointer-events-none after:absolute after:inset-0 after:bg-gradient-to-t after:from-black/95 after:via-black/65 after:to-black/40"
                />
              )}
              {item.kicker && (
                <span
                  data-edit-field={`items.${index}.kicker`}
                  className="mb-auto pb-8 font-mono text-xs uppercase tracking-widest"
                >
                  {item.kicker}
                </span>
              )}
              <Heading
                data-edit-field={`items.${index}.title`}
                className={cn(
                  'text-balance font-display font-medium tracking-tight',
                  lead ? 'text-4xl leading-none md:text-6xl' : 'text-3xl leading-tight md:text-4xl',
                )}
              >
                {item.title}
              </Heading>
              {item.description && (
                <p
                  data-edit-field={`items.${index}.description`}
                  className="max-w-prose whitespace-pre-line leading-relaxed"
                >
                  {item.description}
                </p>
              )}
              {item.enableLink && (
                <CMSLink
                  editLabel={{ path: `items.${index}.link.label` }}
                  {...item.link}
                  className="inline-flex min-h-11 items-center gap-2 self-start font-medium underline underline-offset-4"
                >
                  <ArrowUpRight aria-hidden className="size-4" />
                </CMSLink>
              )}
            </article>
          )
        })}
      </div>
    </SectionShell>
  )
}
