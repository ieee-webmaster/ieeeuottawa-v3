import { useLocale } from 'next-intl'
import { usePathname, useRouter } from '@/i18n/navigation'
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
    const search = typeof window !== 'undefined' ? window.location.search : ''
    router.replace(`${pathname}${search}`, { locale: otherLocale })
  }

  const ariaLabel =
    currentLocale === 'fr'
      ? 'Passer en anglais'
      : `Switch to ${otherLocale === 'fr' ? 'French' : 'English'}`

  return (
    <button
      type="button"
      onClick={handleSwitch}
      className={cn(
        'cursor-pointer text-sm font-medium text-primary transition-opacity hover:opacity-75',
        className,
      )}
      aria-label={ariaLabel}
    >
      {localeLabels[otherLocale]}
    </button>
  )
}
