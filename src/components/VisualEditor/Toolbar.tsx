import { Outline, SectionLibrary } from './SectionLibrary'
import { List, ArrowDown, ArrowUp, Copy, PanelLeft, Plus, Settings2, Trash2, X } from 'lucide-react'
import { useForm, useFormFields } from '@payloadcms/ui'
import { useState } from 'react'
import type { Choice, SectionSpec } from '@/blocks/presentation'
import { sectionPath } from './canvas'

function ChoiceField({ choice, prefix }: { choice: Choice; prefix: string }) {
  const form = useForm()
  const path = prefix + choice.name
  const field = useFormFields(([fields]) => fields[path])
  if (!field || field.passesCondition === false) return null
  return (
    <label>
      {choice.label.replace(/([a-z])([A-Z])/g, '$1 $2')}
      <select
        disabled={form.disabled}
        value={typeof field.value === 'string' ? field.value : ''}
        onChange={(event) => {
          form.dispatchFields({ type: 'UPDATE', path, value: event.target.value })
          form.setModified(true)
        }}
      >
        <option disabled value="">
          Default
        </option>
        {choice.options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export function showFields(index: number) {
  const tabs = document.querySelectorAll<HTMLButtonElement>(
    '.page-editor-tabs .tabs-field__tab-button',
  )
  tabs[index < 0 ? 0 : 1]?.click()
  requestAnimationFrame(() => {
    const target =
      index < 0
        ? document.querySelector('.page-editor-tabs')
        : document.getElementById('layout-row-' + String(index))
    target?.scrollIntoView({ block: 'start' })
  })
}

type Props = {
  select: (id: string, position?: number) => void
  selected: string
  sections: SectionSpec[]
  heroSpec: SectionSpec
  pageChoices: Choice[]
  close: () => void
  message: string
}

export function Toolbar({
  select,
  selected,
  sections,
  heroSpec,
  pageChoices,
  close,
  message,
}: Props) {
  const form = useForm()
  const rows = useFormFields(([fields]) => fields.layout?.rows) ?? []
  const [panel, setPanel] = useState<'outline' | 'design' | 'insert' | 'remove' | null>(null)
  const index = rows.findIndex((row) => row.id === selected)
  const spec =
    selected === 'hero' ? heroSpec : sections.find((item) => item.slug === rows[index]?.blockType)
  const path = spec && sectionPath(form, selected, spec.slug)
  const insertAt = selected === 'hero' ? 0 : index < 0 ? rows.length : index + 1
  function inspect() {
    if (index >= 0)
      form.dispatchFields({
        type: 'SET_ROW_COLLAPSED',
        path: 'layout',
        updatedRows: rows.map((row) => (row.id === selected ? { ...row, collapsed: false } : row)),
      })
    showFields(index)
    setPanel(null)
  }
  function canMove(to: number) {
    return !form.disabled && to >= 0 && to < rows.length
  }
  function move(to: number) {
    form.moveFieldRow({ path: 'layout', moveFromIndex: index, moveToIndex: to })
    select(selected, to)
  }
  function insert(slug: string) {
    if (form.disabled) return
    const id = crypto.randomUUID().replaceAll('-', '').slice(0, 24)
    form.addFieldRow({
      path: 'layout',
      schemaPath: 'layout',
      blockType: slug,
      rowIndex: insertAt,
      subFieldState: { id: { value: id } },
    })
    select(id, insertAt)
    showFields(insertAt)
    setPanel(null)
  }
  return (
    <div
      data-builder-toolbar=""
      role="region"
      aria-label="Visual editor"
      onKeyDown={(event) => {
        if (event.key === 'Escape') setPanel(null)
      }}
    >
      {panel === 'insert' && (
        <div className="builder-panel">
          <strong>{spec ? 'Insert after ' + spec.label : 'Add a section'}</strong>
          <SectionLibrary sections={sections} choose={insert} />
        </div>
      )}
      {panel === 'outline' && (
        <div className="builder-panel">
          <strong>Page outline · Drag to reorder</strong>
          <Outline
            sections={sections}
            choose={(id) => {
              select(id)
              setPanel(null)
            }}
          />
        </div>
      )}
      {panel === 'design' && (
        <div className="builder-panel">
          <strong>{spec?.label ?? 'Page'} design</strong>
          <div className="builder-choices">
            {pageChoices.map((choice) => (
              <ChoiceField key={choice.name} choice={choice} prefix="" />
            ))}
            {path &&
              spec?.choices.map((choice) => (
                <ChoiceField key={choice.name} choice={choice} prefix={path + '.'} />
              ))}
          </div>
        </div>
      )}
      {panel === 'remove' && index >= 0 && (
        <div className="builder-actions">
          Remove this section?
          <button type="button" onClick={() => setPanel(null)}>
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              if (form.disabled) return
              form.removeFieldRow({ path: 'layout', rowIndex: index })
              select('')
              setPanel(null)
            }}
          >
            Remove
          </button>
        </div>
      )}
      <div className="builder-actions">
        <button
          type="button"
          title="Page outline"
          aria-label="Page outline"
          aria-expanded={panel === 'outline'}
          onClick={() => setPanel(panel === 'outline' ? null : 'outline')}
        >
          <List />
          <strong>{spec ? spec.label : 'Page outline'}</strong>
        </button>
        {spec && (
          <button type="button" aria-label="Open fields" title="Open fields" onClick={inspect}>
            <PanelLeft />
          </button>
        )}
        <button
          type="button"
          aria-label="Design"
          title="Design"
          aria-expanded={panel === 'design'}
          onClick={() => setPanel(panel === 'design' ? null : 'design')}
        >
          <Settings2 />
        </button>
        {index >= 0 && (
          <>
            <button
              type="button"
              aria-label="Move up"
              title="Move up"
              disabled={!canMove(index - 1)}
              onClick={() => move(index - 1)}
            >
              <ArrowUp />
            </button>
            <button
              type="button"
              aria-label="Move down"
              title="Move down"
              disabled={!canMove(index + 1)}
              onClick={() => move(index + 1)}
            >
              <ArrowDown />
            </button>
            <button
              type="button"
              aria-label="Duplicate"
              disabled={form.disabled}
              title="Duplicate"
              onClick={() => {
                form.dispatchFields({ type: 'DUPLICATE_ROW', path: 'layout', rowIndex: index })
                form.setModified(true)
                setPanel(null)
              }}
            >
              <Copy />
            </button>
            <button
              type="button"
              aria-label="Remove section"
              title="Remove section"
              aria-expanded={panel === 'remove'}
              onClick={() => setPanel(panel === 'remove' ? null : 'remove')}
            >
              <Trash2 />
            </button>
          </>
        )}
        <button
          type="button"
          aria-label="Insert section"
          title="Insert section"
          aria-expanded={panel === 'insert'}
          onClick={() => setPanel(panel === 'insert' ? null : 'insert')}
        >
          <Plus />
        </button>
        <button
          type="button"
          aria-label="Close visual editor"
          title="Close visual editor"
          onClick={close}
        >
          <X />
        </button>
      </div>
      <div className="builder-marks">
        Select text
        <button type="button" aria-label="Bold" data-builder-mark="b" style={{ fontWeight: 800 }}>
          B
        </button>
        <button
          type="button"
          aria-label="Italic"
          data-builder-mark="i"
          style={{ fontStyle: 'italic' }}
        >
          I
        </button>
        <button
          type="button"
          aria-label="Underline"
          data-builder-mark="u"
          style={{ textDecoration: 'underline' }}
        >
          U
        </button>
      </div>
      <div role="status">{message}</div>
    </div>
  )
}
