'use client'

import { useForm } from '@payloadcms/ui'
import type { UIFieldClientProps } from 'payload'
import { SessionPaste } from './SessionPaste'
import { sessionFields } from './starters'
import './editor.scss'

export function ScheduleImport({ path, schemaPath, readOnly }: UIFieldClientProps) {
  const form = useForm()
  if (readOnly || form.disabled) return null
  const sessions = path.replace(/\.pasteSessions$/, '.sessions')
  return (
    <div className="visual-editor">
      <div className="visual-starters starter-settings">
        <SessionPaste
          append={(entries) => {
            const field = form.getFields()[sessions]
            if (!field || form.disabled) return
            const start = field.rows?.length ?? 0
            entries.forEach((entry, index) => {
              const values = Object.entries(sessionFields(entry))
              form.addFieldRow({
                path: sessions,
                schemaPath: schemaPath?.replace(/\.pasteSessions$/, '.sessions') ?? sessions,
                rowIndex: start + index,
                subFieldState: Object.fromEntries(
                  values.map(([key, value]) => [key, { value, initialValue: value, valid: true }]),
                ),
              })
            })
          }}
        />
      </div>
    </div>
  )
}
