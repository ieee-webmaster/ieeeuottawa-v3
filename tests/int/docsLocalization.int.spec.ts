import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { createElement, type AnchorHTMLAttributes } from 'react'
import { BasePayload, buildConfig, createLocalReq, type TextField } from 'payload'
import { Docs } from '@/collections/Docs'
import {
  requireInAtLeastOneLocale,
  resolveDocForLocale,
  resolveLocalizedDocText,
} from '@/collections/Docs/localization'
import { testConfig } from '../helpers/payload'

vi.mock('next-intl/server', () => ({
  getTranslations: async () => (key: string) => key,
}))
vi.mock('@/i18n/navigation', () => ({
  Link: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => createElement('a', props),
}))

import { YearlyDocument } from '@/app/(frontend)/[locale]/documents/_components/YearlyDocument'

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

const configPromise = buildConfig({
  ...testConfig,
  collections: [{ slug: 'users', auth: true, fields: [] }],
  localization: {
    locales: ['en', 'fr'],
    defaultLocale: 'en',
    fallback: true,
  },
})

const makeReq = async (locale: 'en' | 'fr' | 'all', storedDoc: Record<string, unknown>) => {
  const payload = new BasePayload()
  payload.config = await configPromise
  const findByID = vi.fn(async (args: Parameters<BasePayload['findByID']>[0]) => {
    await createLocalReq(
      {
        depth: args.depth,
        fallbackLocale: args.fallbackLocale === false ? false : undefined,
        locale:
          args.locale === 'all' || args.locale === 'en' || args.locale === 'fr'
            ? args.locale
            : undefined,
        req: args.req,
      },
      payload,
    )
    return storedDoc
  })
  Object.defineProperty(payload, 'findByID', { configurable: true, value: findByID })
  const req = await createLocalReq({ fallbackLocale: 'en', locale }, payload)
  return { findByID, req }
}

const dummyField: TextField = { name: 'name', type: 'text', localized: true }

describe('Docs optional localization', () => {
  it('configures name and googleDocsUrl as localized and not unconditionally required in all sections', () => {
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
        expect(typeof field?.validate).toBe('function')
      }
    }
  })

  it('allows translating only the AGM in French while leaving other meeting minutes untranslated', async () => {
    const storedDoc = {
      meetingMinutes: [
        {
          id: 'row-agm',
          name: { en: 'Annual General Meeting', fr: null },
          googleDocsUrl: { en: 'https://docs.google.com/agm-en', fr: null },
        },
        {
          id: 'row-oct',
          name: { en: 'General Meeting - October', fr: null },
          googleDocsUrl: { en: 'https://docs.google.com/oct-en', fr: null },
        },
      ],
    }

    const { req, findByID } = await makeReq('fr', storedDoc)
    const validateName = requireInAtLeastOneLocale('meetingMinutes', 'name', 'Meeting name')
    const validateUrl = requireInAtLeastOneLocale(
      'meetingMinutes',
      'googleDocsUrl',
      'Google Docs URL',
    )

    const baseOpts = {
      ...dummyField,
      blockData: {},
      data: {},
      id: 42,
      operation: 'update' as const,
      path: ['meetingMinutes', 0, 'name'],
      preferences: { fields: {} },
      previousValue: undefined,
      req,
    }

    // AGM translated in French (name + optional separate French link)
    expect(
      await validateName('Assemblée générale annuelle', {
        ...baseOpts,
        siblingData: { id: 'row-agm' },
      }),
    ).toBe(true)
    expect(
      await validateUrl('https://docs.google.com/agm-fr', {
        ...baseOpts,
        siblingData: { id: 'row-agm' },
      }),
    ).toBe(true)

    // Regular meeting minute left blank in French — falls back to existing English values
    expect(
      await validateName('', {
        ...baseOpts,
        siblingData: { id: 'row-oct' },
      }),
    ).toBe(true)
    expect(
      await validateUrl(null, {
        ...baseOpts,
        siblingData: { id: 'row-oct' },
      }),
    ).toBe(true)

    // Cached per request: only one DB read across all field validations, and caller req is not mutated
    expect(findByID).toHaveBeenCalledTimes(1)
    expect(req.locale).toBe('fr')
    expect(req.fallbackLocale).toBe('en')
  })

  it('allows saving in English when a row only has French values, and rejects rows empty in both locales', async () => {
    const storedDoc = {
      meetingMinutes: [
        {
          id: 'row-fr-only',
          name: { en: null, fr: 'Réunion spéciale' },
          googleDocsUrl: { en: null, fr: 'https://docs.google.com/fr-only' },
        },
        {
          id: 'row-en-only',
          name: { en: 'Exec Meeting', fr: null },
          googleDocsUrl: { en: 'https://docs.google.com/en-only', fr: null },
        },
      ],
    }

    const { req } = await makeReq('en', storedDoc)
    const validateName = requireInAtLeastOneLocale('meetingMinutes', 'name', 'Meeting name')
    const validateUrl = requireInAtLeastOneLocale(
      'meetingMinutes',
      'googleDocsUrl',
      'Google Docs URL',
    )

    const baseOpts = {
      ...dummyField,
      blockData: {},
      data: {},
      id: 42,
      operation: 'update' as const,
      path: ['meetingMinutes', 0, 'name'],
      preferences: { fields: {} },
      previousValue: undefined,
      req,
    }

    // French-only row does not force English translation
    expect(await validateName('', { ...baseOpts, siblingData: { id: 'row-fr-only' } })).toBe(true)
    expect(await validateUrl('', { ...baseOpts, siblingData: { id: 'row-fr-only' } })).toBe(true)

    // Clearing English on an English-only row (no French fallback) is rejected
    expect(await validateName('', { ...baseOpts, siblingData: { id: 'row-en-only' } })).toBe(
      'Meeting name is required in at least one language.',
    )
    expect(await validateUrl('', { ...baseOpts, siblingData: { id: 'row-en-only' } })).toBe(
      'Google Docs URL is required in at least one language.',
    )

    // Brand-new row without an id must provide values in the current locale
    expect(await validateName('', { ...baseOpts, siblingData: {} })).toBe(
      'Meeting name is required in at least one language.',
    )
    expect(
      await validateName('', { ...baseOpts, id: undefined, operation: 'create', siblingData: {} }),
    ).toBe('Meeting name is required in at least one language.')
  })

  it('resolves bidirectional EN/FR fallbacks and renders YearlyDocument cleanly', async () => {
    const rawDoc = {
      id: 1,
      year: '2025-2026',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      generalDocuments: [
        {
          id: 'const',
          name: { en: 'Constitution', fr: 'Constitution (FR)' },
          description: { en: 'Bylaws', fr: null },
          googleDocsUrl: { en: 'https://docs.google.com/constitution', fr: null },
        },
      ],
      meetingMinutes: [
        {
          id: 'agm',
          name: { en: 'AGM', fr: 'AGA' },
          meetingDate: '2026-03-01T00:00:00.000Z',
          description: null,
          googleDocsUrl: {
            en: 'https://docs.google.com/agm-en',
            fr: 'https://docs.google.com/agm-fr',
          },
        },
        {
          id: 'regular',
          name: { en: 'October Meeting', fr: null },
          meetingDate: null,
          description: null,
          googleDocsUrl: { en: 'https://docs.google.com/oct', fr: null },
        },
      ],
      otherDocuments: [
        {
          id: 'fr-only',
          name: { en: null, fr: 'Guide étudiant' },
          description: null,
          googleDocsUrl: { en: null, fr: 'https://docs.google.com/guide-fr' },
        },
      ],
    }

    expect(resolveLocalizedDocText({ en: '   ', fr: 'Texte' }, 'en')).toBe('Texte')

    const frDoc = resolveDocForLocale(rawDoc, 'fr')
    expect(frDoc).not.toBeNull()
    expect(frDoc?.generalDocuments?.[0]).toMatchObject({
      name: 'Constitution (FR)',
      description: 'Bylaws',
      googleDocsUrl: 'https://docs.google.com/constitution',
    })
    expect(frDoc?.meetingMinutes?.[0]).toMatchObject({
      name: 'AGA',
      googleDocsUrl: 'https://docs.google.com/agm-fr',
    })
    expect(frDoc?.meetingMinutes?.[1]).toMatchObject({
      name: 'October Meeting',
      googleDocsUrl: 'https://docs.google.com/oct',
    })

    const enDoc = resolveDocForLocale(rawDoc, 'en')
    expect(enDoc?.otherDocuments?.[0]).toMatchObject({
      name: 'Guide étudiant',
      googleDocsUrl: 'https://docs.google.com/guide-fr',
    })

    if (!frDoc) throw new Error('Expected resolved French doc')
    render(await YearlyDocument(frDoc, 'fr'))

    expect(screen.getByRole('link', { name: /AGA/ }).getAttribute('href')).toBe(
      'https://docs.google.com/agm-fr',
    )
    expect(screen.getByRole('link', { name: /October Meeting/ }).getAttribute('href')).toBe(
      'https://docs.google.com/oct',
    )
  })
})
