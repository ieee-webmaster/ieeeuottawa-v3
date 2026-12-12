import type { Block } from 'payload'

import { themeField } from '@/blocks/theme'

export const Timeline: Block = {
  slug: 'timeline',
  interfaceName: 'TimelineBlock',
  imageURL: '/admin/block-previews/timeline.svg',
  imageAltText: 'Timeline block preview',
  labels: { singular: 'Timeline', plural: 'Timelines' },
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
          defaultValue: 'vertical',
          options: [
            { label: 'Vertical timeline', value: 'vertical' },
            { label: 'Steps', value: 'steps' },
            { label: 'Printed schedule', value: 'schedule' },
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
          name: 'date',
          type: 'text',
          required: true,
          admin: { description: 'A date, time range, or stage label.' },
        },
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea' },
      ],
    },
  ],
}
