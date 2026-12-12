import { getCachedGlobal } from '@/utilities/getGlobals'
import { resolveLocale } from '@/i18n/routing'
import { Link } from '@/i18n/navigation'
import { getLocale, getTranslations } from 'next-intl/server'
import type { Footer } from '@/payload-types'
import { ThemeSelector } from '@/providers/Theme/ThemeSelector'
import { Logo } from '@/components/Logo/Logo'
import { resolveSocialLinks, SocialIcons } from '@/components/SocialIcons'
import { resolveNavItems } from '@/plugins/payload-navigation/resolveNavItems'
import { FooterNav } from './Nav'

const currentYear = new Date().getFullYear()

export async function Footer() {
  const locale = resolveLocale(await getLocale())
  const t = await getTranslations({ locale, namespace: 'footer' })
  const footerData: Footer = await getCachedGlobal('footer', 2, locale)()

  const navItems = await resolveNavItems(footerData.navItems, {
    locale,
  })

  const socialLinks = resolveSocialLinks(footerData.socialLinks)
  const contactPhone = footerData.contactPhone
  const contactLocation = footerData.contactLocation

  return (
    <footer className="mt-auto border-t border-white/10 bg-[var(--ieee-blue)] text-white">
      <div className="container flex flex-col gap-6 pb-5 pt-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row">
          <Link className="shrink-0" href="/">
            <Logo tone="light" className="w-[7.5rem] sm:w-32 md:w-[9.375rem]" />
          </Link>

          <div className="flex flex-col gap-4 md:items-end">
            <FooterNav items={navItems} ariaLabel={t('navigation')} />

            {socialLinks.length > 0 && (
              <SocialIcons
                links={socialLinks}
                tone="light"
                className="-ml-2 flex-wrap gap-2 md:-mr-2 md:ml-0"
                linkClassName="hover:bg-white/10 focus-visible:ring-white focus-visible:ring-offset-0"
              />
            )}

            {(contactPhone || contactLocation) && (
              <div className="flex flex-col gap-1 text-sm leading-relaxed text-white/80 md:text-right">
                {contactPhone && <p>{contactPhone}</p>}
                {contactLocation && <p>{contactLocation}</p>}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-white/20 pt-4">
          <p className="text-xs leading-relaxed text-white/75">
            {t('copyright', { year: currentYear })}
          </p>

          <ThemeSelector className="px-0 text-sm text-white focus-visible:ring-white md:pl-0" />
        </div>
      </div>
    </footer>
  )
}
