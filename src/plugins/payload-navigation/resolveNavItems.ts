import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'

import type { Header } from '@/payload-types'
import type { Locale } from '@/i18n/routing'
import { resolveContentPathFromReference } from '@/routing/resolveContentPath'

import { fillSpecificUrl, inferUrls } from './inferUrls'
import type { ResolvedLeafLink, ResolvedNavItem } from './types'
import {
  PUBLIC_CACHE_VERSION,
  publicCacheTags,
  STATIC_CONTENT_REVALIDATE_SECONDS,
} from '@/utilities/publicCache'

type RawNavItem = NonNullable<Header['navItems']>[number]
type LinkInput = NonNullable<RawNavItem['link']>
type NavigationCollection = NonNullable<RawNavItem['collection']>

const resolveLinkHref = (link: LinkInput): string | null =>
  link.type === 'reference' && link.reference
    ? (resolveContentPathFromReference(link.reference.relationTo, link.reference.value) ??
      link.url ??
      null)
    : (link.url ?? null)

const compareValues = (a: string, b: string): number => {
  const numA = Number(a)
  const numB = Number(b)
  if (!Number.isNaN(numA) && !Number.isNaN(numB)) return numA - numB
  return a.localeCompare(b)
}

async function collectionOptions(
  collection: NavigationCollection,
  fields: string[],
  locale: Locale,
) {
  const options = await unstable_cache(
    async () => {
      const payload = await getPayload({ config })
      const { docs } = await payload.find({
        collection,
        locale,
        depth: 0,
        limit: 0,
        pagination: false,
        overrideAccess: false,
        select: Object.fromEntries(fields.map((name) => [name, true])),
      })
      const values = new Map(fields.map((name) => [name, new Set<string>()]))
      for (const doc of docs) {
        const entries: [string, unknown][] = Object.entries(doc)
        for (const [name, raw] of entries) {
          const field = values.get(name)
          if (!field) continue
          if (raw instanceof Date) field.add(raw.toISOString().slice(0, 10))
          else if (
            (typeof raw === 'string' && raw !== '') ||
            typeof raw === 'number' ||
            typeof raw === 'boolean'
          )
            field.add(String(raw))
        }
      }
      return Array.from(values, ([field, set]) => [field, [...set].sort(compareValues)] as const)
    },
    [PUBLIC_CACHE_VERSION, 'payload-navigation', collection, locale, JSON.stringify(fields)],
    {
      revalidate: STATIC_CONTENT_REVALIDATE_SECONDS,
      tags: publicCacheTags(`nav_auto_${collection}`, `nav_auto_${collection}_${locale}`),
    },
  )()
  return [collection, new Map(options)] as const
}

async function loadOptions(rows: RawNavItem[], locale: Locale) {
  const groups = new Map<NavigationCollection, Set<string>>()
  for (const { kind, dropdownMode, collection, field } of rows) {
    if (kind !== 'dropdown' || dropdownMode !== 'automatic' || !collection || !field) continue
    const fields = groups.get(collection) ?? new Set<string>()
    groups.set(collection, fields.add(field))
  }
  const requests = Array.from(groups, ([collection, names]) =>
    collectionOptions(collection, [...names].sort(), locale),
  )
  return new Map(await Promise.all(requests))
}

const resolveAutomaticDropdown = (
  row: RawNavItem,
  options: Awaited<ReturnType<typeof loadOptions>>,
): ResolvedLeafLink[] => {
  if (!row.collection || !row.field) return []
  const values = options.get(row.collection)?.get(row.field) ?? []

  const { baseUrl, specificUrl } = inferUrls({
    collection: row.collection,
    base: row.baseUrl ?? null,
    specific: row.specificUrl ?? null,
  })
  const newTab = row.link?.newTab ?? undefined

  const items: ResolvedLeafLink[] = values.map((value) => ({
    id: `value:${value}`,
    label: value,
    href: fillSpecificUrl(specificUrl, value),
    newTab,
  }))

  if (row.order === 'desc') items.reverse()
  if (row.includeAll) {
    items.unshift({
      id: 'all',
      label: row.allLabel ?? 'All',
      href: baseUrl,
      newTab,
    })
  }

  return items
}

const resolveManualDropdown = (row: RawNavItem): ResolvedLeafLink[] => {
  const items: ResolvedLeafLink[] = []
  for (const entry of row.manualItems ?? []) {
    const link = entry?.link
    if (link == null) continue
    const href = resolveLinkHref(link)
    if (!href) continue
    const label = link.label
    if (!label) continue
    items.push({ id: entry.id, label, href, newTab: link.newTab ?? undefined })
  }
  return items
}

export const resolveNavItems = async (
  rawItems: RawNavItem[] | null | undefined,
  { locale }: { locale: Locale },
): Promise<ResolvedNavItem[]> => {
  if (!rawItems || rawItems.length === 0) return []

  const options = await loadOptions(rawItems, locale)
  const resolved: ResolvedNavItem[] = []
  for (const row of rawItems) {
    if (row.kind === 'dropdown') {
      const label = row.dropdownLabel ?? ''
      const items =
        row.dropdownMode === 'automatic'
          ? resolveAutomaticDropdown(row, options)
          : resolveManualDropdown(row)

      resolved.push({
        id: row.id ?? null,
        kind: 'dropdown',
        label,
        items,
      })
      continue
    }

    const link = row.link
    if (link == null) continue
    const href = resolveLinkHref(link)
    const label = link.label
    if (!href || !label) continue

    resolved.push({
      id: row.id ?? null,
      kind: 'link',
      href,
      label,
      newTab: link.newTab ?? undefined,
    })
  }

  return resolved
}
