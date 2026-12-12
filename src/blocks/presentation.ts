import type { Block, Field, SelectField } from 'payload'

export const palette: SelectField = {
  name: 'palette',
  type: 'select',
  label: 'Page palette',
  defaultValue: 'ieee',
  options: [
    { label: 'IEEE · Navy and garnet', value: 'ieee' },
    { label: 'Iris · Violet and plum', value: 'iris' },
    { label: 'Vintage · Grape and orchid', value: 'grape' },
    { label: 'Blueprint · Cobalt and paper', value: 'blueprint' },
    { label: 'Circuit · Red and graphite', value: 'circuit' },
    { label: 'Spectrum · Azure and aubergine', value: 'spectrum' },
    { label: 'Tide · Teal and ink', value: 'tide' },
    { label: 'Ember · Clay and wine', value: 'ember' },
  ],
  admin: {
    description:
      'Applies to the hero and sections in both languages. Site navigation stays in IEEE colours.',
  },
}

export const headlineStyle: SelectField = {
  name: 'headlineStyle',
  label: 'Headlines',
  type: 'select',
  defaultValue: 'standard',
  options: [
    { label: 'IEEE sans', value: 'standard' },
    { label: 'Editorial serif', value: 'editorial' },
    { label: 'Heavy poster', value: 'poster' },
    { label: 'Technical mono', value: 'mono' },
  ],
  admin: { description: 'Heading style for this page in both languages.' },
}

const headingLayout: SelectField = {
  name: 'headingLayout',
  label: 'Heading',
  type: 'select',
  defaultValue: 'left',
  options: [
    { label: 'Left', value: 'left' },
    { label: 'Centered', value: 'center' },
    { label: 'Split', value: 'split' },
  ],
}

export function withHeading(block: Block): Block {
  return withPresentation(block, true)
}

export function withPresentation(block: Block, heading = false): Block {
  return {
    ...block,
    fields: [
      ...block.fields,
      {
        type: 'collapsible',
        label: 'Section design',
        admin: { initCollapsed: true },
        fields: [
          ...(heading ? [headingLayout] : []),
          {
            type: 'row',
            fields: [
              {
                name: 'sectionWidth',
                label: 'Width',
                type: 'select',
                defaultValue: 'standard',
                options: [
                  { label: 'Reading', value: 'reading' },
                  { label: 'Standard', value: 'standard' },
                  { label: 'Wide', value: 'wide' },
                ],
              },
              {
                name: 'spacing',
                type: 'select',
                defaultValue: 'standard',
                options: [
                  { label: 'Compact', value: 'compact' },
                  { label: 'Standard', value: 'standard' },
                  { label: 'Generous', value: 'generous' },
                ],
              },
              {
                name: 'texture',
                type: 'select',
                defaultValue: 'none',
                options: [
                  { label: 'None', value: 'none' },
                  { label: 'Dot matrix', value: 'dots' },
                  { label: 'Drafting grid', value: 'grid' },
                ],
              },
            ],
          },
        ],
      },
    ],
  }
}

// Only pass serializable labels and choices to the canvas. Never ship server field config.
export type Choice = { name: string; label: string; options: { label: string; value: string }[] }
export type SectionSpec = {
  slug: string
  label: string
  choices: Choice[]
  preview?: string
  media: string[]
  text: string[]
  rich: string[]
}
function flatten(fields: Field[]): Field[] {
  return fields.flatMap((field) =>
    field.type === 'row' || field.type === 'collapsible' ? flatten(field.fields) : [field],
  )
}
function editable(fields: Field[], kind: 'text' | 'rich' | 'media', prefix = ''): string[] {
  return flatten(fields).flatMap((field) => {
    if (kind === 'text' && field.type === 'group' && 'name' in field && field.name === 'link')
      return [prefix + 'link.label']
    if (field.type === 'array') return editable(field.fields, kind, prefix + field.name + '.*.')
    if (kind === 'media')
      return field.type === 'upload' && field.relationTo === 'media' ? [prefix + field.name] : []
    if (
      kind === 'rich'
        ? field.type === 'richText'
        : field.type === 'text' || field.type === 'textarea'
    ) {
      return 'name' in field ? [prefix + field.name] : []
    }
    return []
  })
}
export function sectionSpec({
  slug,
  fields,
  labels,
  imageURL,
}: Pick<Block, 'slug' | 'fields' | 'labels' | 'imageURL'>): SectionSpec {
  const choices = flatten(fields).flatMap((field) => {
    if (field.type !== 'select' || field.hasMany) return []
    const options = field.options.map((o) =>
      typeof o === 'string'
        ? { label: o, value: o }
        : { label: typeof o.label === 'string' ? o.label : o.value, value: o.value },
    )
    return [
      {
        name: field.name,
        label: typeof field.label === 'string' ? field.label : field.name,
        options,
      },
    ]
  })
  return {
    slug,
    label:
      typeof labels?.singular === 'string'
        ? labels.singular
        : slug.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase()),
    choices,
    preview: typeof imageURL === 'string' ? imageURL : undefined,
    text: editable(fields, 'text'),
    rich: editable(fields, 'rich'),
    media: editable(fields, 'media'),
  }
}
