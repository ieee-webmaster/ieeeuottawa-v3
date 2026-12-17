import { CollectionConfig } from 'payload'
import { authenticated } from '@/access/authenticated'
import { anyone } from '@/access/anyone'
import {
  buildPublicCacheAfterChange,
  buildPublicCacheAfterDelete,
} from '@/hooks/revalidatePublicContent'
import { PUBLIC_CACHE_TAGS } from '@/utilities/publicCache'
import { requireInAtLeastOneLocale } from './Docs/localization'

export const Docs: CollectionConfig = {
  slug: 'docs',
  admin: {
    useAsTitle: 'year',
    defaultColumns: ['year', 'updatedAt'],
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  fields: [
    {
      name: 'year',
      label: 'Year',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        description: 'The academic year for these documents (e.g., 2024-2025)',
      },
    },
    {
      name: 'generalDocuments',
      type: 'array',
      label: 'General Documents',
      admin: {
        initCollapsed: true,
        description: 'General documents, bylaws, constitutions, etc.',
      },
      fields: [
        {
          name: 'name',
          type: 'text',
          label: 'Document Name',
          localized: true,
          validate: requireInAtLeastOneLocale('generalDocuments', 'name', 'Document name'),
          admin: {
            description: 'Name of the document (e.g., "IEEE Constitution")',
          },
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Description',
          localized: true,
          admin: {
            description: 'Optional description of the document',
          },
        },
        {
          name: 'googleDocsUrl',
          type: 'text',
          localized: true,
          validate: requireInAtLeastOneLocale(
            'generalDocuments',
            'googleDocsUrl',
            'Google Docs URL',
          ),
        },
      ],
    },
    {
      name: 'meetingMinutes',
      type: 'array',
      label: 'Meeting Minutes',
      admin: {
        initCollapsed: true,
        description: 'Meeting minutes and agendas',
      },
      fields: [
        {
          name: 'name',
          type: 'text',
          label: 'Meeting Name',
          localized: true,
          validate: requireInAtLeastOneLocale('meetingMinutes', 'name', 'Meeting name'),
          admin: {
            description: 'Name of the meeting (e.g., "General Meeting - October 2024")',
          },
        },
        {
          name: 'meetingDate',
          type: 'date',
          label: 'Meeting Date',
          admin: {
            description: 'Date the meeting took place',
          },
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Description',
          localized: true,
          admin: {
            description: 'Optional description or summary of the meeting',
          },
        },
        {
          name: 'googleDocsUrl',
          type: 'text',
          localized: true,
          validate: requireInAtLeastOneLocale('meetingMinutes', 'googleDocsUrl', 'Google Docs URL'),
        },
      ],
    },
    {
      name: 'otherDocuments',
      type: 'array',
      label: 'Other Documents',
      admin: {
        initCollapsed: true,
        description: "Any other documents that don't fit into the above categories",
      },
      fields: [
        {
          name: 'name',
          type: 'text',
          label: 'Document Name',
          localized: true,
          validate: requireInAtLeastOneLocale('otherDocuments', 'name', 'Document name'),
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Description',
          localized: true,
          admin: {
            description: 'Optional description of the document',
          },
        },
        {
          name: 'googleDocsUrl',
          type: 'text',
          localized: true,
          validate: requireInAtLeastOneLocale('otherDocuments', 'googleDocsUrl', 'Google Docs URL'),
        },
      ],
    },
  ],
  hooks: {
    afterChange: [buildPublicCacheAfterChange(PUBLIC_CACHE_TAGS.docs)],
    afterDelete: [buildPublicCacheAfterDelete(PUBLIC_CACHE_TAGS.docs)],
  },
}
