import type { Metadata } from 'next/types'
import { PostList } from './PostList'

import { getTranslations, setRequestLocale } from 'next-intl/server'
import type { Config } from '@/payload-types'
import { generateStaticMeta } from '@/utilities/generateMeta'

export const dynamic = 'force-static'
export const revalidate = 86400

type Args = {
  params: Promise<{ locale: Config['locale'] }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { locale } = await paramsPromise
  setRequestLocale(locale)
  return <PostList locale={locale} />
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale } = await paramsPromise
  const t = await getTranslations({ locale, namespace: 'posts' })
  return generateStaticMeta({
    description: t('description'),
    locale,
    path: '/posts',
    title: t('title'),
  })
}
