'use client'

import { useAdminData } from '@/hooks/useAdminData'
import { useConfig, useFormFields, useLocale, useRowLabel } from '@payloadcms/ui'
import type { RowLabelProps } from '@payloadcms/ui'
import { z } from 'zod'

export type AutoArrayRowLabelCandidate =
  | {
      kind: 'relationship'
      fallbackPrefix?: string
      labelField?: string
      path: string
      relationTo: string
    }
  | {
      kind: 'value'
      options?: Record<string, string>
      path: string
    }

export type AutoArrayRowLabelProps = RowLabelProps & {
  candidates?: AutoArrayRowLabelCandidate[]
  fallbackPrefix?: string
}

const recordSchema = z.record(z.string(), z.unknown())
const scalarLabelSchema = z.union([z.string(), z.number(), z.boolean()]).nullish()
const localizedLabelSchema = z.union([scalarLabelSchema, z.record(z.string(), scalarLabelSchema)])

const getLocalizedLabel = (value: unknown, locale?: string): string | null => {
  const result = localizedLabelSchema.safeParse(value)
  if (!result.success) return null

  const label =
    result.data !== null && typeof result.data === 'object'
      ? locale && result.data[locale] !== undefined
        ? result.data[locale]
        : Object.values(result.data).find((entry) => entry != null && entry !== '')
      : result.data

  return label == null || label === '' ? null : String(label)
}

const getValueLabel = (
  value: unknown,
  candidate: Extract<AutoArrayRowLabelCandidate, { kind: 'value' }>,
  locale?: string,
): string | null => {
  if (Array.isArray(value)) {
    const labels = value
      .map((entry) => getValueLabel(entry, candidate, locale))
      .filter((label): label is string => Boolean(label))

    return labels.length > 0 ? labels.join(', ') : null
  }

  const label = getLocalizedLabel(value, locale)
  if (!label) {
    return null
  }

  return candidate.options?.[label] ?? label
}

const getReferenceId = (value: unknown): string | null => {
  if (typeof value === 'number' || typeof value === 'string') {
    return String(value)
  }

  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return null
  }

  if ('id' in value && (typeof value.id === 'number' || typeof value.id === 'string')) {
    return String(value.id)
  }

  if ('value' in value && (typeof value.value === 'number' || typeof value.value === 'string')) {
    return String(value.value)
  }

  return null
}

const resolveRowLabel = (
  candidates: AutoArrayRowLabelCandidate[],
  fieldValues: Record<string, unknown>,
  locale?: string,
):
  | { label: string; lookup?: never }
  | {
      label?: never
      lookup: Extract<AutoArrayRowLabelCandidate, { kind: 'relationship' }> & { id: string }
    }
  | null => {
  for (const candidate of candidates) {
    const value = fieldValues[candidate.path]

    if (candidate.kind === 'value') {
      const label = getValueLabel(value, candidate, locale)
      if (label) {
        return { label }
      }

      continue
    }

    const id = getReferenceId(value)
    if (id) {
      return { lookup: { ...candidate, id } }
    }
  }

  return null
}

export const AutoArrayRowLabel: React.FC<AutoArrayRowLabelProps> = ({
  candidates = [],
  fallbackPrefix = 'Item',
}) => {
  const { config } = useConfig()
  const { path, rowNumber } = useRowLabel<Record<string, unknown>>()
  const locale = useLocale()?.code
  const fieldValues = useFormFields(([fields]) => {
    return candidates.reduce<Record<string, unknown>>((values, candidate) => {
      values[candidate.path] = fields[`${path}.${candidate.path}`]?.value
      return values
    }, {})
  })
  const resolvedLabel = resolveRowLabel(candidates, fieldValues, locale)
  const lookup = resolvedLabel && 'lookup' in resolvedLabel ? resolvedLabel.lookup : null
  const directLabel = resolvedLabel && 'label' in resolvedLabel ? resolvedLabel.label : null
  const apiRoute = config.routes.api.replace(/\/$/, '')
  const search = new URLSearchParams({ depth: '0' })
  if (locale) search.set('locale', locale)
  const url = lookup
    ? `${apiRoute}/${encodeURIComponent(lookup.relationTo)}/${encodeURIComponent(lookup.id)}?${search.toString()}`
    : null
  const { data, retry } = useAdminData(url, recordSchema)
  const remoteLabel = getLocalizedLabel(data?.[lookup?.labelField ?? 'id'], locale)

  const activePrefix = lookup?.fallbackPrefix ?? fallbackPrefix
  const fallback = `${activePrefix} ${String((rowNumber ?? 0) + 1).padStart(2, '0')}`

  return (
    <div title={retry ? 'Could not load the linked label' : undefined}>
      {directLabel ?? remoteLabel ?? fallback}
    </div>
  )
}
