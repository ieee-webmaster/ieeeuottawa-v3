import { Schedule } from '@/blocks/Schedule/config'
import { Mosaic } from '@/blocks/Mosaic/config'
import { Statistics } from '@/blocks/Statistics/config'
import { Timeline } from '@/blocks/Timeline/config'
import { Testimonials } from '@/blocks/Testimonials/config'
import { EventsFeed } from '@/blocks/EventsFeed/config'
import {
  headlineStyle,
  palette,
  sectionSpec,
  withPresentation,
  withHeading,
} from '@/blocks/presentation'
import type { CollectionConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { authenticatedOrPublished } from '@/access/authenticatedOrPublished'
import { Accordion } from '@/blocks/Accordion/config'
import { Archive } from '@/blocks/ArchiveBlock/config'
import { Banner } from '@/blocks/Banner/config'
import { CardGrid } from '@/blocks/CardGrid/config'
import { CommitteeTeamMembers } from '@/blocks/CommitteeTeamMembers/config'
import { CTABand } from '@/blocks/CTABand/config'
import { CallToAction } from '@/blocks/CallToAction/config'
import { Content } from '@/blocks/Content/config'
import { FormBlock } from '@/blocks/Form/config'
import { Gallery } from '@/blocks/Gallery/config'
import { MediaBlock } from '@/blocks/MediaBlock/config'
import { LogoGrid } from '@/blocks/LogoGrid/config'
import { QuickLinks } from '@/blocks/QuickLinks/config'
import { SplitSection } from '@/blocks/SplitSection/config'
import { hero } from '@/heros/config'
import { slugField } from 'payload'
import { populatePublishedAt } from '@/hooks/populatePublishedAt'
import { generatePreviewPath } from '@/utilities/generatePreviewPath'
import { revalidateDelete, revalidatePage } from './hooks/revalidatePage'

import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'

const pageBlocks = [
  CallToAction,
  Content,
  MediaBlock,
  Archive,
  withPresentation(Accordion),
  FormBlock,
  Banner,
  withPresentation(SplitSection),
  withHeading(CardGrid),
  CommitteeTeamMembers,
  withHeading(QuickLinks),
  withPresentation(LogoGrid),
  withPresentation(CTABand),
  withHeading(Gallery),
  withPresentation(EventsFeed),
  withHeading(Statistics),
  withHeading(Timeline),
  withPresentation(Schedule),
  withHeading(Testimonials),
  withHeading(Mosaic),
]

export const Pages: CollectionConfig<'pages'> = {
  slug: 'pages',
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  // This config controls what's populated by default when a page is referenced
  // https://payloadcms.com/docs/queries/select#defaultpopulate-collection-config-property
  // Type safe if the collection slug generic is passed to `CollectionConfig` - `CollectionConfig<'pages'>
  defaultPopulate: {
    title: true,
    slug: true,
  },
  admin: {
    defaultColumns: ['title', 'slug', 'updatedAt'],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          doc: data,
          collection: 'pages',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        doc: data,
        collection: 'pages',
        req,
      }),
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'visualEditor',
      type: 'ui',
      admin: {
        components: {
          Field: {
            path: '@/components/VisualEditor#VisualEditor',
            clientProps: {
              sections: pageBlocks.map(sectionSpec),
              heroSpec: sectionSpec({
                slug: 'hero',
                fields: hero.fields,
                labels: { singular: 'Hero', plural: 'Heroes' },
              }),
              pageChoices: sectionSpec({ slug: 'page', fields: [palette, headlineStyle] }).choices,
            },
          },
        },
      },
    },
    {
      type: 'tabs',
      admin: { className: 'page-editor-tabs' },
      tabs: [
        {
          fields: [{ type: 'row', fields: [palette, headlineStyle] }, hero],
          label: 'Hero',
        },
        {
          fields: [
            {
              name: 'layout',
              type: 'blocks',
              blocks: pageBlocks,
              required: true,
              localized: true,
              admin: {
                initCollapsed: true,
              },
            },
          ],
          label: 'Content',
        },
        {
          name: 'meta',
          label: 'SEO',
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({
              hasGenerateFn: true,
            }),
            MetaImageField({
              relationTo: 'media',
            }),

            MetaDescriptionField({}),
            PreviewField({
              // if the `generateUrl` function is configured
              hasGenerateFn: true,

              // field paths to match the target field for data
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
      },
    },
    slugField(),
  ],
  hooks: {
    afterChange: [revalidatePage],
    beforeChange: [populatePublishedAt],
    afterDelete: [revalidateDelete],
  },
  versions: {
    drafts: {
      autosave: {
        interval: 100, // We set this interval for optimal live preview
      },
      schedulePublish: true,
    },
    maxPerDoc: 50,
  },
}
