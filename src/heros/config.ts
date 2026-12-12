import type { GroupField } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { linkGroup } from '@/fields/linkGroup'

const imageFraming = (name: 'desktop' | 'mobile', label: string): GroupField => ({
  name,
  type: 'group',
  label,
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'x',
          type: 'number',
          label: 'Horizontal position (%)',
          defaultValue: 50,
          min: 0,
          max: 100,
          admin: { width: '33%', step: 1, description: '0 = left, 50 = centre, 100 = right.' },
        },
        {
          name: 'y',
          type: 'number',
          label: 'Vertical position (%)',
          defaultValue: 50,
          min: 0,
          max: 100,
          admin: { width: '33%', step: 1, description: '0 = top, 50 = centre, 100 = bottom.' },
        },
        {
          name: 'zoom',
          type: 'number',
          label: 'Zoom (%)',
          defaultValue: 100,
          min: 100,
          max: 200,
          admin: {
            width: '33%',
            step: 1,
            description: '100 = fill the frame. Zoom in to give positioning more room.',
          },
        },
      ],
    },
  ],
})

export const hero: GroupField = {
  name: 'hero',
  type: 'group',
  fields: [
    {
      name: 'type',
      type: 'select',
      defaultValue: 'lowImpact',
      label: 'Type',
      options: [
        {
          label: 'None',
          value: 'none',
        },
        {
          label: 'High Impact',
          value: 'highImpact',
        },
        {
          label: 'Medium Impact',
          value: 'mediumImpact',
        },
        {
          label: 'Low Impact',
          value: 'lowImpact',
        },
        {
          label: 'Affinity Group',
          value: 'affinityGroup',
        },
      ],
      required: true,
    },
    {
      name: 'richText',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [
            ...rootFeatures,
            HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
            FixedToolbarFeature(),
            InlineToolbarFeature(),
          ]
        },
      }),
      label: false,
      localized: true,
    },
    linkGroup({
      overrides: {
        maxRows: 4,
      },
    }),
    {
      name: 'introLayout',
      type: 'select',
      label: 'Introduction',
      defaultValue: 'classic',
      options: [
        { label: 'Classic', value: 'classic' },
        { label: 'Side by side', value: 'split' },
        { label: 'Side by side on dark', value: 'band' },
      ],
      admin: {
        condition: (_, { type } = {}) => type === 'lowImpact',
        description: 'Use a heading followed by a short paragraph. Columns stack on phones.',
      },
    },
    {
      name: 'composition',
      type: 'select',
      defaultValue: 'classic',
      options: [
        { label: 'Classic', value: 'classic' },
        { label: 'Poster', value: 'poster' },
        { label: 'Magazine cover', value: 'cover' },
      ],
      admin: { condition: (_, { type } = {}) => type === 'affinityGroup' },
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      label: 'Logo (Affinity Group Only)',
      admin: {
        condition: (_, { type } = {}) => type === 'affinityGroup',
      },
    },
    {
      name: 'media',
      type: 'upload',
      admin: {
        condition: (_, { type } = {}) =>
          type === 'highImpact' || type === 'mediumImpact' || type === 'affinityGroup',
      },
      relationTo: 'media',
      required: true,
    },
    {
      name: 'showCircuits',
      type: 'checkbox',
      label: 'Show circuit decoration',
      defaultValue: true,
      admin: {
        condition: (_, siblingData) => siblingData?.type === 'highImpact',
        description: 'Show the circuit pattern and its brief animation on this hero.',
      },
    },
    {
      name: 'imagePosition',
      type: 'group',
      label: 'Image framing',
      admin: {
        condition: (_, siblingData) => siblingData?.type === 'highImpact',
        description:
          'Adjust this hero without changing the original media. Check both Desktop and Mobile in Live Preview; positioning moves the part of the image that is cropped.',
      },
      fields: [imageFraming('desktop', 'Desktop'), imageFraming('mobile', 'Mobile')],
    },
  ],
  label: false,
}
