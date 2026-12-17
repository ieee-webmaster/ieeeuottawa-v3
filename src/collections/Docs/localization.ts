import type { PayloadRequest, TextFieldSingleValidation } from 'payload'
import { z } from 'zod'

import type { Config, Doc } from '@/payload-types'

export type DocSectionKey = 'generalDocuments' | 'meetingMinutes' | 'otherDocuments'
export type RequiredDocFieldKey = 'name' | 'googleDocsUrl'

const existingDocSectionsCache = new WeakMap<
  PayloadRequest,
  Map<string, Promise<LocalizedDocsSections | null>>
>()

const localizedTextSchema = z
  .union([z.string(), z.record(z.string(), z.string().nullish())])
  .nullish()

const localizedDocRowSchema = z.object({
  id: z.string().nullish(),
  name: localizedTextSchema,
  description: localizedTextSchema,
  googleDocsUrl: localizedTextSchema,
  meetingDate: z.string().nullish(),
})

const localizedDocsSectionsSchema = z.object({
  generalDocuments: z.array(localizedDocRowSchema).nullish(),
  meetingMinutes: z.array(localizedDocRowSchema).nullish(),
  otherDocuments: z.array(localizedDocRowSchema).nullish(),
})

const localizedDocRecordSchema = localizedDocsSectionsSchema.extend({
  id: z.number(),
  year: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

type LocalizedText = z.infer<typeof localizedTextSchema>
type LocalizedDocsSections = z.infer<typeof localizedDocsSectionsSchema>

const nonEmptyString = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

const hasLocalizedValue = (value: unknown): boolean => {
  if (nonEmptyString(value)) return true
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    return Object.values(value).some((entry) => Boolean(nonEmptyString(entry)))
  }
  return false
}

const hasValueInOtherLocale = (value: LocalizedText, currentLocale: string): boolean => {
  if (value === null || value === undefined || typeof value !== 'object') return false
  return Object.entries(value).some(
    ([locale, entry]) => locale !== currentLocale && Boolean(nonEmptyString(entry)),
  )
}

const getRowId = (siblingData: unknown): string | undefined => {
  if (siblingData === null || typeof siblingData !== 'object' || !('id' in siblingData)) {
    return undefined
  }
  return nonEmptyString(siblingData.id)
}

const getCacheMap = (
  req: PayloadRequest,
): Map<string, Promise<LocalizedDocsSections | null>> => {
  const existing = existingDocSectionsCache.get(req)
  if (existing) {
    return existing
  }
  const cache = new Map<string, Promise<LocalizedDocsSections | null>>()
  existingDocSectionsCache.set(req, cache)
  return cache
}

const loadExistingDocSections = (
  req: PayloadRequest,
  id: number | string,
): Promise<LocalizedDocsSections | null> => {
  const cache = getCacheMap(req)
  const key = String(id)
  const cached = cache.get(key)
  if (cached) return cached

  // Shallow-clone req so createLocalReq does not mutate caller's locale, fallbackLocale, or query.
  const lookupReq: PayloadRequest = {
    ...req,
    query: { ...req.query },
  }

  const promise = req.payload
    .findByID({
      collection: 'docs',
      depth: 0,
      fallbackLocale: false,
      id,
      locale: 'all',
      req: lookupReq,
      select: {
        generalDocuments: true,
        meetingMinutes: true,
        otherDocuments: true,
      },
    })
    .then((doc) => {
      const parsed = localizedDocsSectionsSchema.safeParse(doc)
      return parsed.success ? parsed.data : null
    })
    .catch(() => null)

  cache.set(key, promise)
  return promise
}

export const requireInAtLeastOneLocale = (
  section: DocSectionKey,
  field: RequiredDocFieldKey,
  label: string,
): TextFieldSingleValidation => {
  return async (value, { id, operation, req, siblingData }) => {
    if (hasLocalizedValue(value)) return true

    const errorMessage = `${label} is required in at least one language.`
    const currentLocale = req.locale ?? 'en'

    if (operation !== 'update' || id == null || currentLocale === 'all') {
      return errorMessage
    }

    const rowId = getRowId(siblingData)
    if (!rowId) return errorMessage

    const existingSections = await loadExistingDocSections(req, id)
    const existingRow = existingSections?.[section]?.find((row) => row.id === rowId)
    if (!existingRow) return errorMessage

    if (hasValueInOtherLocale(existingRow[field], currentLocale)) {
      return true
    }

    return errorMessage
  }
}

export const resolveLocalizedDocText = (
  value: LocalizedText,
  locale: Config['locale'],
): string | undefined => {
  if (typeof value === 'string') return nonEmptyString(value)
  if (!value) return undefined

  const fallbackLocale: Config['locale'] = locale === 'fr' ? 'en' : 'fr'
  return (
    nonEmptyString(value[locale]) ??
    nonEmptyString(value[fallbackLocale]) ??
    Object.values(value)
      .map(nonEmptyString)
      .find((entry): entry is string => Boolean(entry))
  )
}

export const resolveDocForLocale = (rawDoc: unknown, locale: Config['locale']): Doc | null => {
  const parsed = localizedDocRecordSchema.safeParse(rawDoc)
  if (!parsed.success) return null

  const { createdAt, generalDocuments, id, meetingMinutes, otherDocuments, updatedAt, year } =
    parsed.data

  const resolveRows = (rows: typeof generalDocuments) =>
    rows?.map((row) => ({
      description: resolveLocalizedDocText(row.description, locale) ?? null,
      googleDocsUrl: resolveLocalizedDocText(row.googleDocsUrl, locale) ?? null,
      id: row.id ?? null,
      name: resolveLocalizedDocText(row.name, locale) ?? null,
    })) ?? null

  return {
    createdAt,
    generalDocuments: resolveRows(generalDocuments),
    id,
    meetingMinutes:
      meetingMinutes?.map((row) => ({
        description: resolveLocalizedDocText(row.description, locale) ?? null,
        googleDocsUrl: resolveLocalizedDocText(row.googleDocsUrl, locale) ?? null,
        id: row.id ?? null,
        meetingDate: row.meetingDate ?? null,
        name: resolveLocalizedDocText(row.name, locale) ?? null,
      })) ?? null,
    otherDocuments: resolveRows(otherDocuments),
    updatedAt,
    year,
  }
}
