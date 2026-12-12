import type { Block } from 'payload'

import { themeField } from '@/blocks/theme'

export const EventsFeed: Block = {
  slug: 'eventsFeed',
  interfaceName: 'EventsFeedBlock',
  imageURL: '/admin/block-previews/events-feed.svg',
  imageAltText: 'Events feed block preview',
  labels: { singular: 'Events Feed', plural: 'Events Feeds' },
  fields: [
    { name: 'eyebrow', type: 'text' },
    { name: 'title', type: 'text' },
    { name: 'description', type: 'textarea' },
    {
      name: 'team',
      type: 'relationship',
      relationTo: 'teams',
      admin: {
        description: 'Include events hosted or co-hosted by this team. Leave blank for all teams.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'period',
          type: 'select',
          defaultValue: 'upcoming',
          required: true,
          options: [
            { label: 'Upcoming', value: 'upcoming' },
            { label: 'Upcoming, otherwise recent events', value: 'automatic' },
            { label: 'Past', value: 'past' },
          ],
        },
        {
          name: 'limit',
          type: 'number',
          defaultValue: 3,
          min: 1,
          max: 12,
          required: true,
          admin: { step: 1 },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'variant',
          type: 'select',
          defaultValue: 'list',
          required: true,
          options: [
            { label: 'List', value: 'list' },
            { label: 'Feature first event', value: 'feature' },
            { label: 'Poster grid', value: 'posters' },
          ],
        },
        themeField(),
      ],
    },
  ],
}
