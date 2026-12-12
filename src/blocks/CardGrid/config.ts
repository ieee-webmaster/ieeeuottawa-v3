import type { Block, Field } from 'payload'

import { themeField } from '@/blocks/theme'
import { link } from '@/fields/link'

const cardFields: Field[] = [
  {
    name: 'kicker',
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
    name: 'media',
    type: 'upload',
    relationTo: 'media',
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
]

export const CardGrid: Block = {
  slug: 'cardGrid',
  interfaceName: 'CardGridBlock',
  imageURL: '/admin/block-previews/card-grid.svg',
  imageAltText: 'Card Grid block preview',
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
      name: 'layout',
      type: 'select',
      defaultValue: 'grid',
      options: [
        { label: 'Grid', value: 'grid' },
        { label: 'Asymmetric lead', value: 'lead' },
      ],
      admin: {
        description: 'The first card takes the larger column. Remaining cards stack beside it.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'columns',
          admin: { condition: (_data, siblingData) => siblingData?.layout !== 'lead' },
          type: 'select',
          defaultValue: '3',
          options: [
            {
              label: 'Two',
              value: '2',
            },
            {
              label: 'Three',
              value: '3',
            },
            {
              label: 'Four',
              value: '4',
            },
          ],
          required: true,
        },
        themeField(),
      ],
    },
    {
      name: 'cards',
      type: 'array',
      fields: cardFields,
      minRows: 1,
      required: true,
    },
  ],
  labels: {
    plural: 'Card Grids',
    singular: 'Card Grid',
  },
}
