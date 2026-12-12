'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { MenuIcon, SearchIcon, XIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'

import type { ResolvedNavItem } from '@/plugins/payload-navigation'

import { Link, usePathname } from '@/i18n/navigation'
import { cn } from '@/utilities/ui'
import { Logo } from '@/components/Logo/Logo'
import { LocaleSwitcher } from '@/components/LocaleSwitcher'
import { SocialIcons } from '@/components/SocialIcons'
import { ThemeSelector } from '@/providers/Theme/ThemeSelector'
import { HeaderNav } from './Nav'
import styles from './index.module.css'

interface HeaderClientProps {
  socialLinks: React.ComponentProps<typeof SocialIcons>['links']
  showSocialLabels: boolean
  navItems: ResolvedNavItem[]
}

function subscribeScroll(update: () => void) {
  window.addEventListener('scroll', update, { passive: true })
  return () => window.removeEventListener('scroll', update)
}

export const HeaderClient = (props: HeaderClientProps) => (
  <HeaderContent key={usePathname()} {...props} />
)

function HeaderContent({ socialLinks, showSocialLabels, navItems }: HeaderClientProps) {
  const t = useTranslations('nav')
  const scrolled = useSyncExternalStore(
    subscribeScroll,
    () => window.scrollY > 24,
    () => false,
  )
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return
    const root = document.documentElement
    const desktop = window.matchMedia('(min-width: 80rem)')
    const close = () => setMenuOpen(false)
    desktop.addEventListener('change', close)
    const prev = root.style.overflow
    root.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      root.style.overflow = prev
      desktop.removeEventListener('change', close)
      window.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  return (
    <header
      data-scrolled={scrolled}
      data-menu-open={menuOpen}
      className={cn(
        'sticky top-0 z-40 w-full transition-colors duration-200',
        styles.header,
        menuOpen
          ? 'border-border bg-background'
          : scrolled
            ? 'border-border bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60'
            : 'border-transparent bg-background',
      )}
    >
      <div className="container flex h-full items-center justify-between gap-4 xl:grid xl:grid-cols-[1fr_auto_1fr] xl:gap-6">
        <Link
          href="/"
          className="flex shrink-0 items-center rounded-md py-3 xl:justify-self-start"
          aria-label={t('home')}
          onClick={() => setMenuOpen(false)}
        >
          <Logo className={cn(styles.logo, 'w-[7.5rem] sm:w-[8rem] md:w-[9.375rem]')} />
        </Link>

        <div className="hidden items-center gap-2 xl:flex xl:justify-self-center">
          <HeaderNav items={navItems} />
        </div>

        <div className="hidden items-center gap-2 xl:flex xl:justify-self-end">
          {socialLinks.length > 0 && (
            <>
              <SocialIcons
                links={socialLinks}
                showLabels={showSocialLabels}
                className={cn(styles.socialIcons, 'gap-1')}
              />
              <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
            </>
          )}
          <ThemeSelector className="h-10 px-2 text-sm font-medium text-foreground hover:bg-foreground/5 md:pl-2" />
          <LocaleSwitcher className="h-10 min-w-10 rounded-md transition-colors hover:bg-foreground/5 hover:opacity-100" />
          <Link
            href="/search"
            aria-label={t('search')}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-primary transition-colors hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <SearchIcon className="h-5 w-5" />
          </Link>
        </div>

        <div className="flex items-center gap-1 xl:hidden">
          <LocaleSwitcher className="inline-flex h-10 items-center justify-center rounded-md px-2.5 text-sm font-medium text-primary transition-colors hover:bg-foreground/5 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0" />
          <Link
            href="/search"
            onClick={() => setMenuOpen(false)}
            aria-label={t('search')}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-primary transition-colors hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0"
          >
            <SearchIcon className="h-[1.125rem] w-[1.125rem]" />
          </Link>
          <button
            type="button"
            aria-label={menuOpen ? t('closeMenu') : t('openMenu')}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-primary transition-colors hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0"
          >
            {menuOpen ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <div
        className={cn(
          'fixed inset-0 top-[var(--site-header-height)] z-30 xl:hidden',
          menuOpen ? 'pointer-events-auto' : 'pointer-events-none',
        )}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <div
          id="mobile-nav"
          className={cn(
            'absolute inset-0 h-[calc(100dvh-var(--site-header-height))] overflow-y-auto bg-background transition-opacity duration-200',
            menuOpen ? 'opacity-100' : 'opacity-0',
          )}
        >
          <div className="container flex min-h-full flex-col gap-6 py-4">
            <HeaderNav
              items={navItems}
              orientation="vertical"
              onNavigate={() => setMenuOpen(false)}
            />

            <div className="mt-auto flex flex-col gap-5 border-t border-border pt-5">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t('theme')}
                </span>
                <ThemeSelector className="min-w-[6.5rem] border border-border px-3 text-sm md:pl-3" />
              </div>

              {socialLinks.length > 0 && (
                <div className="flex flex-col gap-3">
                  <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {t('followUs')}
                  </span>
                  <SocialIcons links={socialLinks} className="-ml-2 gap-2" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
