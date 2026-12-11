import { resolveSocialLinks } from '@/components/SocialIcons'
import { HeaderClient } from './Component.client'
import { resolveLocale } from '@/i18n/routing'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { getLocale } from 'next-intl/server'

import type { Header } from '@/payload-types'

import { resolveNavItems } from '@/plugins/payload-navigation/resolveNavItems'

export async function Header() {
  const locale = resolveLocale(await getLocale())
  const headerData: Header = await getCachedGlobal('header', 2, locale)()

  const navItems = await resolveNavItems(headerData?.navItems, {
    locale,
  })

  return (
    <HeaderClient
      socialLinks={resolveSocialLinks(headerData?.socialLinks)}
      showSocialLabels={headerData?.showSocialLinkLabels === true}
      navItems={navItems}
    />
  )
}
