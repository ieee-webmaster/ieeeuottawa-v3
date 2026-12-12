import { getTranslations } from 'next-intl/server'
import type { Config } from '@/payload-types'
import { getCachedPostList } from '@/utilities/publicCms'
import { SectionShell } from '@/blocks/_shared'
import { CollectionArchive } from '@/components/CollectionArchive'
import { Pagination } from '@/components/Pagination'

export async function PostList({ locale, page }: { locale: Config['locale']; page?: number }) {
  const [t, posts] = await Promise.all([
    getTranslations({ locale, namespace: 'posts' }),
    getCachedPostList(locale, page),
  ])

  return (
    <SectionShell theme="default">
      <header className="mb-10 space-y-4">
        <h1 className="page-title">{t('title')}</h1>
        <p className="page-intro">{t('description')}</p>
      </header>
      {posts.totalDocs > 0 ? (
        <>
          <div className="listing-heading">
            <h2 className="listing-title">
              {page === undefined ? t('latest') : t('page', { page })}
            </h2>
            <span className="font-mono text-xs text-muted-foreground">
              {t('postCount', { count: posts.totalDocs })}
            </span>
          </div>
          <CollectionArchive bare posts={posts.docs} />
        </>
      ) : (
        <p className="border-t border-border py-8 text-base text-muted-foreground">{t('empty')}</p>
      )}
      {posts.totalPages > 1 && posts.page != null ? (
        <Pagination basePath="/posts" page={posts.page} totalPages={posts.totalPages} />
      ) : null}
    </SectionShell>
  )
}
