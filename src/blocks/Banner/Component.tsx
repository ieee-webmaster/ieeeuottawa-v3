import type { BannerBlock as BannerBlockProps } from '@/payload-types'

import { cn } from '@/utilities/ui'
import React from 'react'
import RichText from '@/components/RichText'

type Props = {
  className?: string
} & BannerBlockProps

export const BannerBlock: React.FC<Props> = ({ className, content, style }) => {
  return (
    <div className={cn('my-8', className)}>
      <div
        className={cn('flex items-center border px-4 py-3 sm:px-6', {
          'border-border bg-card': style === 'info',
          'border-error bg-error/30': style === 'error',
          'border-success bg-success/30': style === 'success',
          'border-warning bg-warning/30': style === 'warning',
        })}
      >
        <RichText
          className="min-w-0 break-words"
          editPath="content"
          data={content}
          enableGutter={false}
          enableProse={false}
        />
      </div>
    </div>
  )
}
