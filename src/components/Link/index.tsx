import { Button, type ButtonProps } from '@/components/ui/button'
import { cn } from '@/utilities/ui'
import { Link } from '@/i18n/navigation'
import { resolveContentPathFromReference } from '@/routing/resolveContentPath'
import React from 'react'
import type { Page } from '@/payload-types'

type CMSLinkType = {
  appearance?: 'inline' | ButtonProps['variant']
  children?: React.ReactNode
  className?: string
  editLabel?: { path: string; rowID?: string | null }
  label?: string | null
  newTab?: boolean | null
  onClick?: () => void
  reference?: NonNullable<Page['hero']['links']>[number]['link']['reference']
  size?: ButtonProps['size'] | null
  type?: 'custom' | 'reference' | null
  url?: string | null
}

export const CMSLink: React.FC<CMSLinkType> = (props) => {
  const {
    type,
    appearance = 'inline',
    children,
    className,
    label,
    editLabel,
    newTab,
    onClick,
    reference,
    size: sizeFromProps,
    url,
  } = props

  const href =
    type === 'reference' && reference
      ? (resolveContentPathFromReference(reference.relationTo, reference.value) ?? url)
      : url

  if (!href) return null

  const caption =
    editLabel && label ? (
      <span data-edit-field={editLabel.path} data-edit-row={editLabel.rowID}>
        {label}
      </span>
    ) : (
      label
    )
  const size = appearance === 'link' ? 'clear' : sizeFromProps
  const newTabProps = newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {}

  if (appearance === 'inline') {
    return (
      <Link className={cn(className)} href={href} onClick={onClick} {...newTabProps}>
        {caption}
        {children}
      </Link>
    )
  }

  return (
    <Button asChild className={className} size={size} variant={appearance}>
      <Link className={cn(className)} href={href} onClick={onClick} {...newTabProps}>
        {caption}
        {children}
      </Link>
    </Button>
  )
}
