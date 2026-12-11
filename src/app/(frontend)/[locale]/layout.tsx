import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import type { Metadata } from 'next'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { getMessages, setRequestLocale } from 'next-intl/server'
import localFont from 'next/font/local'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import React from 'react'
import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { AdminBar } from '@/components/AdminBar'
import { HtmlLang } from '@/components/HtmlLang'
import { WebAnalytics } from '@/components/WebAnalytics'
import { routing } from '@/i18n/routing'
import { Providers } from '@/providers'
import { InitTheme } from '@/providers/Theme/InitTheme'
import { getServerSideURL } from '@/utilities/getURL'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getDefaultOpenGraphImage, SITE_DESCRIPTION, SITE_NAME } from '@/utilities/siteMetadata'
import { cn } from '@/utilities/ui'
import './globals.css'

const displayFont = localFont({
  src: '../../../fonts/SpaceGrotesk.ttf',
  weight: '300 700',
  variable: '--font-display',
  display: 'swap',
})

// Generate one static path per supported locale so Next.js pre-renders
// /en/... and /fr/... (and any future locale) at build time.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

type Props = {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params

  if (!hasLocale(routing.locales, locale)) notFound()

  setRequestLocale(locale)

  const { isEnabled } = await draftMode()
  const messages = await getMessages({ locale })

  return (
    <html
      className={cn(GeistSans.variable, GeistMono.variable, displayFont.variable)}
      lang={locale}
      suppressHydrationWarning
    >
      <head>
        <InitTheme />
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
      </head>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <HtmlLang />
          <Providers>
            <AdminBar
              adminBarProps={{
                preview: isEnabled,
              }}
            />

            <Header />
            {children}
            <Footer />
          </Providers>
        </NextIntlClientProvider>
        {!isEnabled && process.env.WEB_ANALYTICS_ENABLED === 'true' && <WebAnalytics />}
      </body>
    </html>
  )
}

export const metadata: Metadata = {
  applicationName: SITE_NAME,
  // Keep query strings out of same-origin analytics request headers too.
  referrer: 'strict-origin',
  description: SITE_DESCRIPTION,
  metadataBase: new URL(getServerSideURL()),
  openGraph: mergeOpenGraph(),
  title: SITE_NAME,
  twitter: {
    card: 'summary_large_image',
    description: SITE_DESCRIPTION,
    images: [
      {
        alt: getDefaultOpenGraphImage().alt,
        url: getDefaultOpenGraphImage().url,
      },
    ],
    title: SITE_NAME,
  },
}
