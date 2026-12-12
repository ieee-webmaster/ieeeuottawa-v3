import type { Block } from 'payload'

import { themeField } from '@/blocks/theme'
import { link } from '@/fields/link'

export const Gallery: Block = {
  slug: 'gallery',
  interfaceName: 'GalleryBlock',
  imageURL: '/admin/block-previews/gallery.svg',
  imageAltText: 'Gallery block preview',
  fields: [
    {
      name: 'eyebrow',
      type: 'text',
    },
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'description',
      type: 'textarea',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'layout',
          type: 'select',
          defaultValue: 'grid',
          options: [
            {
              label: 'Grid',
              value: 'grid',
            },
            {
              label: 'Feature Mix',
              value: 'featureMix',
            },
            {
              label: 'Cinematic overlay',
              value: 'cinematic',
            },
          ],
          required: true,
        },
        themeField(),
      ],
    },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      required: true,
      fields: [
        {
          name: 'media',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'caption',
          type: 'textarea',
        },
        {
          name: 'enableLink',
          type: 'checkbox',
        },
        link({
          appearances: false,
          overrides: {
            admin: {
              condition: (_data, siblingData) => Boolean(siblingData?.enableLink),
            },
          },
        }),
      ],
    },
  ],
  labels: {
    plural: 'Galleries',
    singular: 'Gallery',
  },
}
