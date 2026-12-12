import React from 'react'

import { cn } from '@/utilities/ui'
import type { BlockTheme } from '@/blocks/theme'

export type { BlockTheme } from '@/blocks/theme'

const sectionShellClasses: Record<BlockTheme, string> = {
  default: 'bg-transparent text-foreground',
  muted: 'bg-muted/50 text-foreground',
  accent: 'bg-background text-foreground',
  dark: 'bg-background text-white',
}

export const themeRule: Record<BlockTheme, string> = {
  default: 'bg-foreground/25',
  muted: 'bg-foreground/25',
  accent: 'bg-white/25',
  dark: 'bg-white/25',
}

export const themeKickerText: Record<BlockTheme, string> = {
  default: 'text-primary',
  muted: 'text-primary',
  accent: 'text-white/80',
  dark: 'text-[hsl(208,80%,72%)]',
}

type SectionShellProps = {
  theme: BlockTheme
  children: React.ReactNode
  className?: string
  innerClassName?: string
  /** Disable the inner `container` wrapper (block handles its own width). */
  bare?: boolean
  /** Override default vertical padding on the outer band. */
  padding?: string
  as?: 'section' | 'div' | 'article'
}

export const SectionShell: React.FC<SectionShellProps> = ({
  theme,
  children,
  className,
  innerClassName,
  bare = false,
  padding = 'py-12 md:py-16',
  as: As = 'section',
}) => {
  return (
    <As
      data-block-theme={theme}
      data-theme={theme === 'dark' || theme === 'accent' ? 'dark' : undefined}
      className={cn('relative w-full', sectionShellClasses[theme], padding, className)}
    >
      {bare ? children : <div className={cn('container', innerClassName)}>{children}</div>}
    </As>
  )
}

type EyebrowProps = {
  theme: BlockTheme
  children: React.ReactNode
  className?: string
  withRule?: boolean
}

export const Eyebrow: React.FC<EyebrowProps> = ({
  theme,
  children,
  className,
  withRule = true,
}) => {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-3 font-mono text-xs font-medium uppercase tracking-widest',
        themeKickerText[theme],
        className,
      )}
    >
      {withRule ? <span aria-hidden="true" className={cn('h-px w-8', themeRule[theme])} /> : null}
      {children}
    </span>
  )
}

type SectionHeadingProps = {
  theme: BlockTheme
  title?: string | null
  description?: string | null
  eyebrow?: string | null
  headingLayout?: 'left' | 'center' | 'split' | null
}

export function SectionHeading({
  theme,
  title,
  description,
  eyebrow,
  headingLayout,
}: SectionHeadingProps) {
  if (!title && !description && !eyebrow) return null
  const split = headingLayout === 'split' && !!description && !!(eyebrow || title)
  return (
    <header
      className={cn(
        'mb-8',
        split ? 'grid items-end gap-4 lg:grid-cols-2 lg:gap-12' : 'max-w-3xl space-y-3',
        headingLayout === 'center' && 'mx-auto text-center',
      )}
    >
      {(eyebrow || title) && (
        <div className="space-y-3">
          {eyebrow && (
            <Eyebrow theme={theme} withRule={headingLayout !== 'center'}>
              <span data-edit-field="eyebrow">{eyebrow}</span>
            </Eyebrow>
          )}
          {title && (
            <h2 className="section-title" data-edit-field="title">
              {title}
            </h2>
          )}
        </div>
      )}
      {description && (
        <p
          className={cn(
            'section-copy whitespace-pre-line',
            headingLayout === 'center' && 'mx-auto',
          )}
          data-edit-field="description"
        >
          {description}
        </p>
      )}
    </header>
  )
}
