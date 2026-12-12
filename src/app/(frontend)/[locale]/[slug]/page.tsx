import type { Metadata } from 'next'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import { draftMode } from 'next/headers'
import { cache } from 'react'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { RenderHero } from '@/heros/RenderHero'
import { generateMeta } from '@/utilities/generateMeta'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import type { Config } from '@/payload-types'
import { getCachedPageBySlug, getPageBySlug, getPublishedPageSlugs } from '@/utilities/publicCms'

export const revalidate = 86400

export async function generateStaticParams() {
  return getPublishedPageSlugs()
}

type Args = {
  params: Promise<{
    locale: Config['locale']
    slug?: string
  }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { locale, slug = 'home' } = await paramsPromise
  const url = slug === 'home' ? '/' : `/${encodeURIComponent(slug)}`
  const page = await queryPageBySlug(slug, locale)

  if (!page) {
    return <PayloadRedirects url={url} />
  }

  const { hero, layout } = page

  return (
    <article
      data-palette={page.palette}
      data-headlines={page.headlineStyle}
      data-page-id={page.id}
      data-page-locale={locale}
    >
      {/* Allows redirects for valid pages too */}
      <PayloadRedirects disableNotFound url={url} />

      {draft && <LivePreviewListener />}

      {hero && hero.type !== 'none' && (
        <div data-section-id="hero" data-section-type="hero">
          <RenderHero {...hero} isHomePage={slug === 'home'} />
        </div>
      )}
      {layout && <RenderBlocks blocks={layout} />}
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale, slug = 'home' } = await paramsPromise
  const page = await queryPageBySlug(slug, locale)

  return generateMeta({ collection: 'pages', doc: page, locale })
}

const queryPageBySlug = cache(async (slug: string, locale: Config['locale']) => {
  const { isEnabled: draft } = await draftMode()

  if (draft) {
    return getPageBySlug({ draft, locale, slug })
  }

  return getCachedPageBySlug(slug, locale)
})
