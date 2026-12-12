import { GripVertical } from 'lucide-react'
import { useState } from 'react'
import { useForm, useFormFields } from '@payloadcms/ui'
import type { SectionSpec } from '@/blocks/presentation'

import type { Page } from '@/payload-types'

const purposes: Record<Page['layout'][number]['blockType'], string> = {
  eventsFeed: 'Show upcoming or past events by host',
  committeeTeamMembers: 'List a team’s members by year',
  timeline: 'Publish a schedule or explain steps',
  quickLinks: 'Collect links to resources',
  ctaBand: 'Point to registration or a contact',
  accordion: 'Answer frequently asked questions',
  gallery: 'Share photos from an event',
  archive: 'List news and posts',
  mosaic: 'Pair a feature photo with short stories',
  cardGrid: 'Compare programs or open roles',
  splitSection: 'Introduce a group beside an image',
  statistics: 'Show numbers with context',
  testimonials: 'Quote students and alumni',
  logoGrid: 'Recognize sponsors and partners',
  mediaBlock: 'Display an image or video',
  content: 'Write in columns with rich text',
  formBlock: 'Collect responses through a form',
  banner: 'Flag a change or announcement',
  cta: 'Add a message with action links',
}
function purpose(slug: string) {
  return Object.entries(purposes).find(([key]) => key === slug)?.[1]
}
type Props = { sections: SectionSpec[]; choose: (slug: string) => void }

export function SectionLibrary({ sections, choose }: Props) {
  const [query, setQuery] = useState('')
  const matches = sections.filter((section) =>
    [section.label, purpose(section.slug), section.slug === 'accordion' ? 'FAQ' : ''].some(
      (value) => value?.toLowerCase().includes(query.trim().toLowerCase()),
    ),
  )
  return (
    <>
      <input
        type="search"
        aria-label="Search sections"
        placeholder="Search by name or task, e.g. schedule"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.preventDefault()
        }}
      />
      <div className="builder-choices">
        {matches.map(({ slug, label, preview }) => (
          <button className="builder-preview" type="button" key={slug} onClick={() => choose(slug)}>
            {preview && <span style={{ backgroundImage: 'url(' + preview + ')' }} />}
            {label}
            <small aria-hidden="true">{purpose(slug)}</small>
          </button>
        ))}
      </div>
      {matches.length === 0 && <p>No matching sections</p>}
    </>
  )
}

export function Outline({ sections, choose }: Props) {
  const rows = useFormFields(([fields]) => fields.layout?.rows)
  const hero = useFormFields(([fields]) => fields['hero.type']?.value !== 'none')
  return (
    <div className="builder-outline">
      {hero && (
        <button type="button" onClick={() => choose('hero')}>
          Hero
        </button>
      )}
      {rows?.map((row, index) => (
        <OutlineRow
          key={row.id}
          id={row.id}
          label={sections.find((section) => section.slug === row.blockType)?.label ?? 'Section'}
          index={index}
          choose={choose}
        />
      ))}
    </div>
  )
}

function OutlineRow({
  id,
  index,
  label,
  choose,
}: {
  id: string
  index: number
  label: string
  choose: Props['choose']
}) {
  const title = useFormFields(([fields]) => {
    const prefix = 'layout.' + String(index)
    const name: unknown = fields[prefix + '.blockName']?.value
    const text: unknown = typeof name === 'string' && name ? name : fields[prefix + '.title']?.value
    return typeof text === 'string' ? text : ''
  })
  const form = useForm()
  const [over, setOver] = useState(false)
  const format = 'application/x-ieee-page-section'
  return (
    <button
      type="button"
      draggable
      data-drop={over}
      onDragStart={(event) => {
        event.dataTransfer.setData(format, id)
        event.dataTransfer.effectAllowed = 'move'
      }}
      onDragOver={(event) => {
        if (event.dataTransfer.types.includes(format)) {
          event.preventDefault()
          setOver(true)
        }
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault()
        setOver(false)
        const source = event.dataTransfer.getData(format)
        const rows = form.getFields().layout?.rows ?? []
        const from = rows.findIndex((row) => row.id === source)
        const to = rows.findIndex((row) => row.id === id)
        if (!form.disabled && from >= 0 && to >= 0 && from !== to)
          form.moveFieldRow({ path: 'layout', moveFromIndex: from, moveToIndex: to })
      }}
      onClick={() => choose(id)}
    >
      <GripVertical aria-hidden />
      <span>{String(index + 1).padStart(2, '0')}</span>
      {title || label}
      {title && <small>{label}</small>}
    </button>
  )
}
