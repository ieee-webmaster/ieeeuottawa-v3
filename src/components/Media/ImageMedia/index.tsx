import { isPopulated } from '@/utilities/isPopulated'
import type { StaticImageData } from 'next/image'

import { cn } from '@/utilities/ui'
import NextImage from 'next/image'
import React from 'react'

import type { Props as MediaProps } from '../types'

import { mediaSizes } from '../sizes'
import { getResponsiveImageData } from './responsive'

const StaticImage: React.FC<{
  alt: string
  fill?: boolean
  imgClassName?: string
  loading?: 'eager' | 'lazy'
  pictureClassName?: string
  priority?: boolean
  sizes: string
  src: StaticImageData
}> = ({ alt, fill, imgClassName, loading, pictureClassName, priority, sizes, src }) => {
  return (
    <picture className={cn(pictureClassName)}>
      <NextImage
        alt={alt}
        className={cn(imgClassName)}
        fill={fill}
        loading={priority ? undefined : (loading ?? 'lazy')}
        placeholder={src.blurDataURL ? 'blur' : 'empty'}
        preload={priority}
        sizes={sizes}
        src={src}
      />
    </picture>
  )
}

export const ImageMedia: React.FC<MediaProps> = (props) => {
  const {
    alt: altFromProps,
    fill,
    imgClassName,
    loading: loadingFromProps,
    pictureClassName,
    priority,
    resource,
    sizes: sizesFromProps,
    sizesPreset = 'full',
    src: srcFromProps,
  } = props

  const sizes = sizesFromProps ?? mediaSizes[sizesPreset]

  if (srcFromProps) {
    return (
      <StaticImage
        alt={altFromProps ?? ''}
        fill={fill}
        imgClassName={imgClassName}
        loading={loadingFromProps}
        pictureClassName={pictureClassName}
        priority={priority}
        sizes={sizes}
        src={srcFromProps}
      />
    )
  }

  if (!isPopulated(resource)) return null

  const alt = altFromProps ?? resource.alt ?? ''
  const image = getResponsiveImageData(resource, sizesPreset)
  if (!image) return null

  return (
    <picture className={cn(pictureClassName)}>
      <img
        alt={alt}
        className={cn(fill && 'absolute inset-0 h-full w-full', imgClassName)}
        decoding="async"
        fetchPriority={priority ? 'high' : undefined}
        height={fill ? undefined : image.height}
        loading={priority ? 'eager' : (loadingFromProps ?? 'lazy')}
        sizes={image.srcSet ? sizes : undefined}
        src={image.src}
        srcSet={image.srcSet}
        width={fill ? undefined : image.width}
      />
    </picture>
  )
}
