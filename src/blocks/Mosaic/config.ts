import type { Block } from 'payload'
import { link } from '@/fields/link'
import { themeField } from '@/blocks/theme'

export const Mosaic: Block = {
  slug: 'mosaic',
  interfaceName: 'MosaicBlock',
  labels: { singular: 'Mosaic', plural: 'Mosaics' },
  imageURL: '/admin/block-previews/mosaic.svg',
  imageAltText: 'A large feature with smaller panels alongside',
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
          defaultValue: 'feature',
          required: true,
          options: [
            { label: 'Feature and stack', value: 'feature' },
            { label: 'Alternating pairs', value: 'pairs' },
            { label: 'Equal panels', value: 'equal' },
          ],
        },
        themeField(),
      ],
    },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      required: true,
      labels: { singular: 'Panel', plural: 'Panels' },
      fields: [
        { name: 'kicker', type: 'text' },
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea' },
        {
          name: 'surface',
          type: 'select',
          required: true,
          defaultValue: 'ink',
          options: [
            { label: 'Ink', value: 'ink' },
            { label: 'Accent', value: 'accent' },
            { label: 'Paper', value: 'paper' },
          ],
        },
        {
          name: 'media',
          type: 'upload',
          relationTo: 'media',
          admin: { description: 'Optional full-panel image. Text appears over a dark gradient.' },
        },
        { name: 'enableLink', type: 'checkbox' },
        link({
          appearances: false,
          overrides: { admin: { condition: (_, data) => Boolean(data?.enableLink) } },
        }),
      ],
    },
  ],
}
