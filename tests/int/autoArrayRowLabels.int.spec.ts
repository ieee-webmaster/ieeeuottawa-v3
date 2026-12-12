import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { createElement } from 'react'
import type { Field } from 'payload'
import { Committees } from '@/collections/Committees'
import { People } from '@/collections/People'
import { autoArrayRowLabelsPlugin } from '@/plugins/payload-row-labels'
import { AutoArrayRowLabel } from '@/plugins/payload-row-labels/AutoArrayRowLabel'
import { testConfig } from '../helpers/payload'

const path = 'committees.0.teams.0.members.0'
const fields = { [`${path}.person`]: { value: 42 } }
const person = {
  kind: 'relationship',
  path: 'person',
  relationTo: 'people',
  labelField: 'fullName',
  fallbackPrefix: 'Person',
} as const

vi.mock('@payloadcms/ui', () => ({
  useConfig: () => ({ config: { routes: { api: '/api' } } }),
  useFormFields: (selector: (state: [typeof fields]) => unknown) => selector([fields]),
  useLocale: () => ({ code: 'en' }),
  useRowLabel: () => ({ path, rowNumber: 0, data: {} }),
}))

function arrayField(fields: Field[], name: string) {
  const field = fields.find((f) => f.type === 'array' && f.name === name)
  if (field?.type !== 'array') throw new Error(`Missing array ${name}`)
  return field
}

it('uses relationship labels before scalar fields for nested array rows', async () => {
  const result = await autoArrayRowLabelsPlugin()({
    ...testConfig,
    collections: [Committees, { ...People, labels: { singular: 'Person' } }],
  })
  const teams = arrayField(result.collections?.[0]?.fields ?? [], 'teams')
  const members = arrayField(teams.fields, 'members')
  expect(members.admin?.components?.RowLabel).toMatchObject({
    clientProps: { candidates: [person, { kind: 'value', path: 'role' }] },
  })
})

it('preserves manually configured row labels by default', async () => {
  const RowLabel = '@/custom/RowLabel#RowLabel'
  const positions: Field = {
    name: 'positions',
    type: 'array',
    admin: { components: { RowLabel } },
    fields: [{ name: 'positionTitle', type: 'text' }],
  }
  const result = await autoArrayRowLabelsPlugin()({
    ...testConfig,
    collections: [{ slug: 'teams', fields: [positions] }],
  })
  const array = arrayField(result.collections?.[0]?.fields ?? [], 'positions')
  expect(array.admin?.components?.RowLabel).toBe(RowLabel)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it.each([
  ['a localized label', { fr: 'Adèle', en: 'Ada' }, 'Ada'],
  ['a fallback locale', { fr: 'Adèle' }, 'Adèle'],
] as const)('handles %s from the relationship endpoint', async (_name, fullName, label) => {
  vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(Response.json({ fullName })))
  render(createElement(AutoArrayRowLabel, { candidates: [person], path }))
  expect(await screen.findByText(label)).toBeDefined()
})
