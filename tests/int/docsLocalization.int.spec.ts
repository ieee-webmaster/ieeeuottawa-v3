import { describe, expect, it } from 'vitest'
import type { Field } from 'payload'
import { Docs } from '@/collections/Docs'

const getSectionFields = (
  sectionName: 'generalDocuments' | 'meetingMinutes' | 'otherDocuments',
) => {
  const section = Docs.fields.find((field) => field.type === 'array' && field.name === sectionName)
  if (section?.type !== 'array') throw new Error(`Missing ${sectionName} array field`)
  return section.fields
}

const getSubField = (fields: Field[], name: string) =>
  fields.find((field) => 'name' in field && field.name === name)

describe('Docs localization schema', () => {
  it('keeps meetingMinutes unlocalized so regular minutes never require translation', () => {
    const fields = getSectionFields('meetingMinutes')

    for (const fieldName of ['name', 'description', 'googleDocsUrl'] as const) {
      const field = getSubField(fields, fieldName)
      expect(field && 'localized' in field ? field.localized : undefined).toBeFalsy()
    }

    const nameField = getSubField(fields, 'name')
    const urlField = getSubField(fields, 'googleDocsUrl')
    expect(nameField && 'required' in nameField ? nameField.required : undefined).toBe(true)
    expect(urlField && 'required' in urlField ? urlField.required : undefined).toBe(true)
  })

  it('keeps generalDocuments and otherDocuments localized without forcing required translations', () => {
    for (const sectionName of ['generalDocuments', 'otherDocuments'] as const) {
      const fields = getSectionFields(sectionName)

      for (const fieldName of ['name', 'googleDocsUrl'] as const) {
        const field = getSubField(fields, fieldName)
        expect(field && 'localized' in field ? field.localized : undefined).toBe(true)
        expect(field && 'required' in field ? field.required : undefined).toBeFalsy()
      }
    }
  })
})
