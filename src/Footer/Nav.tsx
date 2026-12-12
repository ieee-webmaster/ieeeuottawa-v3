import { keyedRows } from '@/utilities/keyedRows'
import type {
  ResolvedDropdownRow,
  ResolvedLeafLink,
  ResolvedNavItem,
} from '@/plugins/payload-navigation'

import { Link } from '@/i18n/navigation'

type FooterNavProps = {
  items: ResolvedNavItem[]
  ariaLabel: string
}

const FooterLink = ({ item }: { item: ResolvedLeafLink }) => (
  <Link
    href={item.href}
    className="inline-flex min-h-9 items-center text-sm text-white/90 underline-offset-4 hover:text-white hover:underline focus-visible:underline"
    {...(item.newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
  >
    {item.label}
  </Link>
)

const FooterDropdown = ({ item }: { item: ResolvedDropdownRow }) => {
  if (item.items.length === 0) return null

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-semibold uppercase tracking-wide opacity-90">{item.label}</span>
      <ul className="flex flex-col gap-1">
        {keyedRows(item.items).map(({ row: entry, key }) => (
          <li key={key}>
            <FooterLink item={entry} />
          </li>
        ))}
      </ul>
    </div>
  )
}

export const FooterNav = ({ items, ariaLabel }: FooterNavProps) => (
  <nav className="flex flex-wrap gap-x-5 gap-y-1 md:justify-end md:gap-x-8" aria-label={ariaLabel}>
    {keyedRows(items).map(({ row: item, key }) => {
      return item.kind === 'dropdown' ? (
        <FooterDropdown key={key} item={item} />
      ) : (
        <FooterLink key={key} item={item} />
      )
    })}
  </nav>
)
