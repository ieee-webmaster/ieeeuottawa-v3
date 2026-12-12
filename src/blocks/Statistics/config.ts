import type { Block } from 'payload'

import { themeField } from '@/blocks/theme'

export const Statistics: Block = {
  slug: 'statistics',
  interfaceName: 'StatisticsBlock',
  imageURL: '/admin/block-previews/statistics.svg',
  imageAltText: 'Statistics block preview',
  labels: { singular: 'Statistics', plural: 'Statistics' },
  fields: [
    { name: 'eyebrow', type: 'text' },
    { name: 'title', type: 'text' },
    { name: 'description', type: 'textarea' },
    {
      type: 'row',
      fields: [
        {
          name: 'layout',
          type: 'select',
          defaultValue: 'grid',
          options: [
            { label: 'Grid', value: 'grid' },
            { label: 'Rows', value: 'rows' },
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
          name: 'value',
          type: 'text',
          required: true,
          admin: { description: 'Include any units or symbols, such as 250+ or 95%.' },
        },
        { name: 'label', type: 'text', required: true },
        { name: 'description', type: 'textarea' },
      ],
    },
  ],
}
