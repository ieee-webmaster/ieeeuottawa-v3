import { useForm, useFormFields, useListDrawer, useLocale } from '@payloadcms/ui'
import { useState } from 'react'
import { SessionPaste } from './SessionPaste'
import { showFields } from './Toolbar'
import { actionURL, starterHeading, starterSections, starterState, type Starter } from './starters'

const templates = {
  group: [
    'Student group',
    'Show the team’s events, members and contact link.',
    'Team email or contact link',
  ],
  program: ['Program', 'List sessions with times, rooms and registration.', 'Registration link'],
  recruitment: [
    'Recruitment',
    'Describe open roles and how to apply.',
    'Application link or email',
  ],
} as const

type Kind = Starter['kind']
type Option = { id: number; label: string }
function PickRecord({
  collection,
  record,
  choose,
}: {
  collection: 'teams' | 'committee'
  record?: Option
  choose: (value?: Option) => void
}) {
  const [Drawer, , { openDrawer, closeDrawer }] = useListDrawer({
    collectionSlugs: [collection],
    selectedCollection: collection,
  })
  const team = collection === 'teams'
  return (
    <div>
      <button type="button" onClick={() => openDrawer()}>
        {team ? 'Team' : 'Committee year (optional)'} · {record?.label ?? 'Choose'}
      </button>
      {!team && record && (
        <button type="button" onClick={() => choose()}>
          Remove roster
        </button>
      )}
      <Drawer
        allowCreate={false}
        onSelect={({ doc }) => {
          const label: unknown = team ? doc.name : doc.Year
          if (typeof doc.id === 'number' && typeof label === 'string') choose({ id: doc.id, label })
          closeDrawer()
        }}
      />
    </div>
  )
}

const blankEntry = () => ({
  id: crypto.randomUUID(),
  title: '',
  detail: '',
  note: '',
  day: '',
  speaker: '',
})
function Configure({
  kind,
  apply,
  back,
}: {
  kind: Kind
  apply: (starter: Starter) => void
  back: () => void
}) {
  const [team, setTeam] = useState<Option>()
  const [year, setYear] = useState<Option>()
  const [entries, setEntries] = useState(() => [blankEntry()])
  const [url, setURL] = useState('')
  const program = kind === 'program'
  const keys = program
    ? (['day', 'detail', 'title', 'note', 'speaker'] as const)
    : (['title', 'detail', 'note'] as const)
  const valid =
    (!url.trim() || actionURL(url) != null) &&
    (kind === 'group'
      ? team != null
      : entries.every(
          (row) =>
            row.title.trim() !== '' &&
            (!program || (row.detail.trim() !== '' && row.day.trim() !== '')),
        ))
  return (
    <div className="starter-settings">
      <strong>{templates[kind][0]}</strong>
      {kind === 'group' ? (
        <>
          <PickRecord collection="teams" record={team} choose={setTeam} />
          <PickRecord collection="committee" record={year} choose={setYear} />
        </>
      ) : (
        <>
          {program && (
            <SessionPaste
              append={(rows) =>
                setEntries([
                  ...entries.filter((entry) => keys.some((key) => entry[key].trim() !== '')),
                  ...rows.map((row) => ({ ...blankEntry(), ...row })),
                ])
              }
            />
          )}
          {entries.map((row, index) => (
            <fieldset key={row.id}>
              <legend>
                {program ? 'Session' : 'Role'} {index + 1}
              </legend>
              {keys.map((key) => (
                <label key={key}>
                  {
                    {
                      day: 'Day',
                      speaker: 'Host (optional)',
                      title: program ? 'Session title' : 'Role title',
                      detail: program ? 'Time' : 'Time commitment (optional)',
                      note: program ? 'Room (optional)' : 'Responsibilities (optional)',
                    }[key]
                  }
                  <input
                    value={row[key]}
                    onChange={(event) =>
                      setEntries(
                        entries.map((item) =>
                          item === row ? { ...item, [key]: event.target.value } : item,
                        ),
                      )
                    }
                  />
                </label>
              ))}
              {entries.length > 1 && (
                <button
                  type="button"
                  onClick={() => setEntries(entries.filter((item) => item !== row))}
                >
                  Remove
                </button>
              )}
            </fieldset>
          ))}
          <button type="button" onClick={() => setEntries([...entries, blankEntry()])}>
            {program ? 'Add session' : 'Add role'}
          </button>
        </>
      )}
      <label>
        {templates[kind][2]} (optional)
        <input
          value={url}
          onChange={(event) => setURL(event.target.value)}
          placeholder="https://…"
        />
      </label>
      {url.trim() && !actionURL(url) && (
        <p role="alert">Enter an HTTPS link, a site path starting with / or an email address.</p>
      )}
      <div className="starter-actions">
        <button type="button" onClick={back}>
          Back
        </button>
        <button
          type="button"
          disabled={!valid}
          onClick={() => {
            if (kind === 'group') {
              if (team) apply({ kind, url, team: team.id, ...(year ? { committee: year.id } : {}) })
            } else apply({ kind, url, entries })
          }}
        >
          Add to page
        </button>
      </div>
    </div>
  )
}

export function Starters() {
  const form = useForm()
  const { code } = useLocale()
  const [kind, setKind] = useState<Kind>()
  const empty = useFormFields(
    ([fields]) => fields.layout != null && (fields.layout.rows?.length ?? 0) === 0,
  )
  if (!empty) return null
  function apply(starter: Starter) {
    if (form.disabled || (form.getFields().layout?.rows?.length ?? 0) > 0) return
    const heading = starterHeading(form.getFields())
    if (heading)
      form.dispatchFields({
        type: 'UPDATE',
        path: 'hero.richText',
        value: heading,
        initialValue: heading,
      })
    starterSections(starter, code).forEach((block, rowIndex) =>
      form.addFieldRow({
        path: 'layout',
        schemaPath: 'layout',
        rowIndex,
        blockType: block.blockType,
        subFieldState: starterState(block),
      }),
    )
    setKind(undefined)
    showFields(0)
  }
  return (
    <details className="visual-starters">
      <summary>Start from a layout</summary>
      <p>Add editable sections to the empty {code === 'fr' ? 'French' : 'English'} layout.</p>
      {kind ? (
        <Configure key={code} kind={kind} apply={apply} back={() => setKind(undefined)} />
      ) : (
        (['group', 'program', 'recruitment'] as const).map((key) => (
          <button type="button" key={key} onClick={() => setKind(key)}>
            <strong>{templates[key][0]}</strong>
            <span>{templates[key][1]}</span>
          </button>
        ))
      )}
    </details>
  )
}
