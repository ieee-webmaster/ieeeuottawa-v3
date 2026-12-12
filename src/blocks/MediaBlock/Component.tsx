import { isPopulated } from '@/utilities/isPopulated'
import type { StaticImageData } from 'next/image'

import { cn } from '@/utilities/ui'
import React from 'react'
import RichText from '@/components/RichText'

import type { MediaBlock as MediaBlockProps } from '@/payload-types'

import { Media } from '@/components/Media'

type Props = MediaBlockProps & {
  captionClassName?: string
  className?: string
  enableGutter?: boolean
  imgClassName?: string
  staticImage?: StaticImageData
}

export const MediaBlock: React.FC<Props> = (props) => {
  const {
    captionClassName,
    className,
    enableGutter = true,
    imgClassName,
    media,
    staticImage,
  } = props

  const resource = isPopulated(media) ? media : null
  const caption = resource?.caption

  return (
    <div className={cn(enableGutter && 'container', className)}>
      {(resource || staticImage) && (
        <Media
          imgClassName={cn('block h-auto max-w-full', imgClassName)}
          editPath="media"
          resource={resource}
          src={staticImage}
        />
      )}
      {caption && (
        <RichText
          className={cn('media-caption mx-0', captionClassName)}
          data={caption}
          enableGutter={false}
        />
      )}
    </div>
  )
}
