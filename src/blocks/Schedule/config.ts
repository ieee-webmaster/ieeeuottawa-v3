import type { Block } from 'payload'
import { themeField } from '@/blocks/theme'

export const Schedule: Block = {
  slug: 'schedule',
  interfaceName: 'ScheduleBlock',
  labels: { singular: 'Schedule', plural: 'Schedules' },
  imageURL: '/admin/block-previews/schedule.svg',
  imageAltText: 'Searchable sessions grouped by day',
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'description', type: 'textarea' },
    {
      type: 'row',
      fields: [
        {
          name: 'location',
          label: 'Default room',
          type: 'text',
          admin: { description: 'Shown for sessions without their own room.' },
        },
        themeField(),
      ],
    },
    {
      name: 'pasteSessions',
      type: 'ui',
      admin: {
        components: { Field: '@/components/VisualEditor/ScheduleImport#ScheduleImport' },
      },
    },
    {
      name: 'sessions',
      type: 'array',
      minRows: 1,
      required: true,
      admin: {
        description:
          'Sessions appear in the order entered. Use the same day label to group sessions.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'day',
              type: 'text',
              required: true,
              admin: { placeholder: 'Wednesday, April 22' },
            },
            { name: 'time', type: 'text', required: true, admin: { placeholder: '10:00 am' } },
          ],
        },
        { name: 'title', type: 'text', label: 'Course or session', required: true },
        {
          type: 'row',
          fields: [
            { name: 'room', type: 'text' },
            { name: 'speaker', label: 'Host or facilitator', type: 'text' },
          ],
        },
      ],
    },
  ],
}
