import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { CourseSequenceExplorer } from '@/components/CourseSequences/CourseSequenceExplorer'
import type { Locale } from '@/i18n/routing'
import { generateStaticMeta } from '@/utilities/generateMeta'

export const dynamic = 'force-static'
export const revalidate = 86400

type Args = {
  params: Promise<{ locale: Locale }>
}

export default async function SequencesPage({ params: paramsPromise }: Args) {
  const { locale } = await paramsPromise
  setRequestLocale(locale)

  return (
    <main className="flex-1">
      <CourseSequenceExplorer locale={locale} />
    </main>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale } = await paramsPromise
  const t = await getTranslations({
    locale: locale ?? 'en',
    namespace: 'sequences',
  })

  return generateStaticMeta({
    description: t('description'),
    locale,
    path: '/sequences',
    title: t('title'),
  })
}
