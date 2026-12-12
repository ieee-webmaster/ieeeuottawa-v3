import type { CollectionConfig } from 'payload'

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import {
  buildPublicCacheAfterChange,
  buildPublicCacheAfterDelete,
} from '@/hooks/revalidatePublicContent'
import { PUBLIC_CACHE_TAGS } from '@/utilities/publicCache'

// Blob storage needs the filename to resolve every selected URL.
const imageFields = { filename: true, height: true, url: true, width: true } as const

export const Media: CollectionConfig<'media'> = {
  slug: 'media',
  folders: true,
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  defaultPopulate: {
    alt: true,
    mimeType: true,
    ...imageFields,
    sizes: {
      large: { ...imageFields },
      medium: { ...imageFields },
      og: { ...imageFields },
      small: { ...imageFields },
      thumbnail: { ...imageFields },
      xlarge: { ...imageFields },
    },
    updatedAt: true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      localized: true,
    },
    {
      name: 'caption',
      type: 'richText',
      localized: true,
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [...rootFeatures, FixedToolbarFeature(), InlineToolbarFeature()]
        },
      }),
    },
  ],
  hooks: {
    afterChange: [buildPublicCacheAfterChange(PUBLIC_CACHE_TAGS.media)],
    afterDelete: [buildPublicCacheAfterDelete(PUBLIC_CACHE_TAGS.media)],
  },
  upload: {
    disableLocalStorage: true,
    adminThumbnail: 'thumbnail',
    focalPoint: true,
    imageSizes: [
      {
        name: 'thumbnail',
        width: 300,
        withoutEnlargement: true,
      },
      {
        name: 'square',
        width: 500,
        height: 500,
        withoutEnlargement: true,
      },
      {
        name: 'small',
        width: 600,
        withoutEnlargement: true,
      },
      {
        name: 'medium',
        width: 900,
        withoutEnlargement: true,
      },
      {
        name: 'large',
        width: 1400,
        withoutEnlargement: true,
      },
      {
        name: 'xlarge',
        width: 1920,
        withoutEnlargement: true,
      },
      {
        name: 'og',
        width: 1200,
        height: 630,
        crop: 'center',
        withoutEnlargement: true,
      },
    ],
  },
}
