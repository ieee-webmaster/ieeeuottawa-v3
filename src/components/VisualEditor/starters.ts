import { emptyEditor } from './richText'
import type { FormState } from 'payload'
import type { Page } from '@/payload-types'

// A new low-impact hero starts with either no value or one empty Lexical paragraph.
// Only seed that pristine state. A pre-existing heading, embed or second paragraph is intentional.
export function starterHeading(fields: FormState) {
  const title: unknown = fields.title?.value
  const value: unknown = fields['hero.richText']?.value
  if (
    fields['hero.type']?.value !== 'lowImpact' ||
    !fields['hero.richText'] ||
    typeof title !== 'string' ||
    !title.trim()
  )
    return null
  if (!emptyEditor(value)) return null
  const common = { version: 1, direction: null, format: '', indent: 0 } as const
  return {
    root: {
      ...common,
      type: 'root',
      children: [
        {
          ...common,
          type: 'heading',
          tag: 'h1',
          children: [
            {
              type: 'text',
              text: title,
              version: 1,
              detail: 0,
              format: 0,
              mode: 'normal',
              style: '',
            },
          ],
        },
      ],
    },
  }
}

export type Entry = { title: string; detail: string; note: string; day: string; speaker: string }
export type Starter =
  | { kind: 'group'; team: number; committee?: number; url: string }
  | { kind: 'program' | 'recruitment'; entries: Entry[]; url: string }

export function actionURL(input: string) {
  const value = input.trim()
  if (/^\/[^/\\]/.test(value) && !/\s/.test(value)) return value
  if (/^[^@\s:/]+@[^@\s]+\.[^@\s]+$/.test(value)) return 'mailto:' + value
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null
  } catch {
    return null
  }
}

export function sessionFields({ title, detail, note, day, speaker }: Entry) {
  return { day, time: detail, title, room: note, speaker }
}

export function starterSections(starter: Starter, locale: string): Page['layout'] {
  const t = (en: string, fr: string) => (locale === 'fr' ? fr : en)
  const sections: Page['layout'] = []
  const url = actionURL(starter.url)
  if (starter.kind === 'group') {
    sections.push({
      blockType: 'eventsFeed',
      theme: 'default',
      team: starter.team,
      period: 'automatic',
      variant: 'posters',
      limit: 3,
    })
    if (starter.committee != null)
      sections.push({
        blockType: 'committeeTeamMembers',
        committee: starter.committee,
        team: starter.team,
      })
  } else if (starter.kind === 'program') {
    sections.push({
      blockType: 'schedule',
      theme: 'default',
      title: t('Schedule', 'Horaire'),
      sessions: starter.entries.map(sessionFields),
    })
  } else {
    sections.push({
      blockType: 'cardGrid',
      theme: 'default',
      columns: starter.entries.length === 3 ? '3' : '2',
      layout: 'grid',
      title: t('Open roles', 'Postes à pourvoir'),
      cards: starter.entries.map(({ title, detail, note }) => ({
        kicker: detail,
        title,
        description: note,
      })),
    })
  }
  if (url) {
    const [title, label] = (
      {
        group: [
          t('Questions for the team?', 'Des questions pour l’équipe ?'),
          t('Contact us', 'Nous joindre'),
        ],
        recruitment: [t('Join the team', 'Rejoindre l’équipe'), t('Apply', 'Postuler')],
        program: [t('Registration', 'Inscription'), t('Register', 'S’inscrire')],
      } as const
    )[starter.kind]
    sections.push({
      blockType: 'ctaBand',
      theme: 'muted',
      spacing: 'compact',
      alignment: 'left',
      title,
      links: [{ link: { type: 'custom', url, label, appearance: 'default' } }],
    })
  }
  return sections
}
// Payload's addFieldRow expects the local, flattened form state of one block.
// Give nested rows stable IDs before the first autosave so the canvas can track them.
export function starterState(block: Page['layout'][number]): FormState {
  const state: FormState = {}
  for (const [name, value] of Object.entries(block)) {
    if (name === 'blockType') continue
    if (!Array.isArray(value)) {
      state[name] = { value, initialValue: value, valid: true }
      continue
    }
    const rows = value.map(() => ({ id: crypto.randomUUID().replaceAll('-', '').slice(0, 24) }))
    state[name] = { value: rows.length, disableFormData: true, rows, valid: true }
    value.forEach((item: unknown, index) => {
      if (item == null || typeof item !== 'object') return
      for (const [key, child] of Object.entries({ ...item, id: rows[index]?.id })) {
        const path = [name, index, key].join('.')
        if (key === 'link' && child && typeof child === 'object') {
          for (const [prop, part] of Object.entries(child)) {
            state[path + '.' + prop] = { value: part, initialValue: part, valid: true }
          }
        } else state[path] = { value: child, initialValue: child, valid: true }
      }
    })
  }
  return state
}
