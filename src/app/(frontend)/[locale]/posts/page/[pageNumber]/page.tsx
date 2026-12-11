import type { Metadata } from 'next/types'
import { PostList } from '../../PostList'

import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import type { Config } from '@/payload-types'
import { generateStaticMeta } from '@/utilities/generateMeta'
import { getCachedPostTotalPages } from '@/utilities/publicCms'

export const dynamic = 'force-static'
export const revalidate = 86400

type Args = {
  params: Promise<{
    locale: Config['locale']
    pageNumber: string
  }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { locale, pageNumber } = await paramsPromise
  setRequestLocale(locale)

  const sanitizedPageNumber = Number(pageNumber)

  if (!Number.isSafeInteger(sanitizedPageNumber) || sanitizedPageNumber < 1) notFound()

  return <PostList locale={locale} page={sanitizedPageNumber} />
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale, pageNumber } = await paramsPromise
  const t = await getTranslations({ locale, namespace: 'posts' })

  return generateStaticMeta({
    description: t('description'),
    locale,
    path: `/posts/page/${pageNumber}`,
    title: t('pageTitle', { page: pageNumber }),
  })
}

export async function generateStaticParams() {
  const totalPages = await getCachedPostTotalPages()

  const pages: { pageNumber: string }[] = []

  for (let i = 1; i <= totalPages; i++) {
    pages.push({ pageNumber: String(i) })
  }

  return pages
}
