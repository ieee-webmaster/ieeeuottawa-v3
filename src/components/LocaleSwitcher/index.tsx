import { useLocale } from 'next-intl'
import { useRouter } from 'next/navigation'
import { getPathname, usePathname } from '@/i18n/navigation'
import { routing, type Locale } from '@/i18n/routing'
import { cn } from '@/utilities/ui'

type Props = {
  className?: string
}

const localeLabels: Record<Locale, string> = {
  en: 'EN',
  fr: 'FR',
}

export const LocaleSwitcher: React.FC<Props> = ({ className }) => {
  const currentLocale = useLocale()
  const router = useRouter()
  const pathname = usePathname()

  const otherLocale = routing.locales.find((l) => l !== currentLocale) ?? routing.defaultLocale

  const handleSwitch = () => {
    // Explicit locale overrides in next-intl's router force an /en redirect that drops hashes.
    const target = getPathname({ href: pathname, locale: otherLocale })
    router.replace(target + window.location.search + window.location.hash)
  }

  return (
    <button
      type="button"
      onClick={handleSwitch}
      className={cn(
        'cursor-pointer text-sm font-medium text-primary transition-opacity hover:opacity-75',
        className,
      )}
      aria-label={`Switch to ${otherLocale === 'fr' ? 'Français' : 'English'}`}
    >
      {localeLabels[otherLocale]}
    </button>
  )
}
