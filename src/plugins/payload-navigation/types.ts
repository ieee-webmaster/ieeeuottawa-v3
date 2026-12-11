export type AutoOrder = 'asc' | 'desc'

export type ResolvedLeafLink = {
  id?: string | null
  href: string
  label: string
  newTab?: boolean
}

export type ResolvedLinkRow = ResolvedLeafLink & {
  kind: 'link'
}

export type ResolvedDropdownRow = {
  id?: string | null
  kind: 'dropdown'
  label: string
  items: ResolvedLeafLink[]
}

export type ResolvedNavItem = ResolvedLinkRow | ResolvedDropdownRow

export type NavigationPluginOptions = {
  collections: string[]
  globals: string[]
}
