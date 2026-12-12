import type { Block } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { themeField } from '@/blocks/theme'
import { linkGroup } from '@/fields/linkGroup'

export const SplitSection: Block = {
  slug: 'splitSection',
  interfaceName: 'SplitSectionBlock',
  imageURL: '/admin/block-previews/split-section.svg',
  imageAltText: 'Split Section block preview',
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
      name: 'content',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [
            ...rootFeatures,
            HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
            FixedToolbarFeature(),
            InlineToolbarFeature(),
          ]
        },
      }),
      label: false,
      required: true,
    },
    linkGroup({
      appearances: ['default', 'outline'],
      overrides: {
        maxRows: 2,
      },
    }),
    {
      name: 'media',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'layout',
      type: 'select',
      defaultValue: 'split',
      options: [
        { label: 'Side by side', value: 'split' },
        { label: 'Overlapping panel', value: 'overlap' },
      ],
      admin: {
        description: 'The text panel overlaps the edge of the media on large screens.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'mediaPosition',
          type: 'select',
          defaultValue: 'right',
          options: [
            {
              label: 'Left',
              value: 'left',
            },
            {
              label: 'Right',
              value: 'right',
            },
          ],
          required: true,
        },
        {
          name: 'mediaAspect',
          type: 'select',
          defaultValue: 'landscape',
          options: [
            {
              label: 'Portrait',
              value: 'portrait',
            },
            {
              label: 'Square',
              value: 'square',
            },
            {
              label: 'Landscape',
              value: 'landscape',
            },
            {
              label: 'Wide',
              value: 'wide',
            },
          ],
          required: true,
        },
        themeField(),
      ],
    },
  ],
  labels: {
    plural: 'Split Sections',
    singular: 'Split Section',
  },
}
