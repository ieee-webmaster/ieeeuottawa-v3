import { useState } from 'react'
import type { Entry } from './starters'

export function parseSessions(text: string) {
  const entries: Entry[] = []
  const invalid: number[] = []
  text.split(/\r?\n/).forEach((line, index) => {
    if (!line.trim()) return
    const [day, detail, title, note = '', speaker = '', ...extra] = line
      .split('\t')
      .map((cell) => cell.trim())
    if (!day || !detail || !title || extra.length > 0) invalid.push(index + 1)
    else entries.push({ day, detail, title, note, speaker })
  })
  return { entries, invalid }
}

export function SessionPaste({ append }: { append: (entries: Entry[]) => void }) {
  const [value, setValue] = useState('')
  const { entries, invalid } = parseSessions(value)
  return (
    <details>
      <summary>Paste sessions from a spreadsheet</summary>
      <label>
        Copy rows without column headings. Use day, time, course or session, then optional room and
        host.
        <textarea
          rows={5}
          value={value}
          placeholder={'April 22\t10 am\tCSI 2120\tSITE 4026'}
          onChange={(event) => setValue(event.target.value)}
        />
      </label>
      {invalid.length > 0 && (
        <p role="alert">
          Check rows {invalid.join(', ')}. Each needs 3 to 5 tab-separated columns.
        </p>
      )}
      <button
        type="button"
        disabled={entries.length === 0 || invalid.length > 0}
        onClick={() => {
          append(entries)
          setValue('')
        }}
      >
        Add {entries.length} {entries.length === 1 ? 'session' : 'sessions'}
      </button>
    </details>
  )
}
