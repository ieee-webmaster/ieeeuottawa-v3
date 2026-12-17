import { describe, expect, it } from 'vitest'
import { BasePayload, buildConfig, createLocalReq, type TextField } from 'payload'
import { Docs } from '@/collections/Docs'
import { testConfig } from '../helpers/payload'

const configPromise = buildConfig({
  ...testConfig,
  collections: [{ slug: 'users', auth: true, fields: [] }],
  localization: {
    locales: ['en', 'fr'],
    defaultLocale: 'en',
    fallback: true,
  },
})

const makeReq = async (locale: 'en' | 'fr') => {
  const payload = new BasePayload()
  payload.config = await configPromise
  return createLocalReq({ locale }, payload)
}

describe('Docs optional French localization', () => {
  it('allows empty French values while requiring English values across all document sections', async () => {
    const enReq = await makeReq('en')
    const frReq = await makeReq('fr')

    for (const sectionName of ['generalDocuments', 'meetingMinutes', 'otherDocuments'] as const) {
      const section = Docs.fields.find(
        (field) => field.type === 'array' && field.name === sectionName,
      )
      expect(section?.type).toBe('array')
      if (section?.type !== 'array') continue

      for (const fieldName of ['name', 'googleDocsUrl'] as const) {
        const field = section.fields.find(
          (sub): sub is TextField => sub.type === 'text' && sub.name === fieldName,
        )
        expect(field?.localized).toBe(true)
        expect(field?.required).toBeFalsy()
        if (!field || field.hasMany || !field.validate) {
          throw new Error(`Missing single-text validator on ${sectionName}.${fieldName}`)
        }

        const opts = {
          ...field,
          blockData: {},
          data: {},
          operation: 'update' as const,
          path: [sectionName, 0, fieldName],
          preferences: { fields: {} },
          previousValue: undefined,
          siblingData: {},
        }

        expect(await field.validate('', { ...opts, req: frReq })).toBe(true)
        expect(await field.validate('AGA', { ...opts, req: frReq })).toBe(true)
        expect(await field.validate('AGM', { ...opts, req: enReq })).toBe(true)
        expect(await field.validate('', { ...opts, req: enReq })).toEqual(expect.any(String))
      }
    }
  })
})
