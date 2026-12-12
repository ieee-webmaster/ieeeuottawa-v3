import type { ArchiveBlock as ArchiveBlockProps } from '@/payload-types'

import React from 'react'
import RichText from '@/components/RichText'
import { resolveLocale } from '@/i18n/routing'
import { getLocale } from 'next-intl/server'

import { CollectionArchive } from '@/components/CollectionArchive'
import { getCachedArchivePosts, type PostCardData } from '@/utilities/publicCms'

export const ArchiveBlock: React.FC<ArchiveBlockProps> = async (props) => {
  const { id, categories, introContent, limit: limitFromProps, populateBy, selectedDocs } = props

  const requestedLimit = limitFromProps ?? 3
  const limit = Number.isSafeInteger(requestedLimit) && requestedLimit > 0 ? requestedLimit : 3

  let posts: PostCardData[] = []

  if (populateBy === 'collection') {
    const locale = resolveLocale(await getLocale())

    const flattenedCategories =
      categories?.map((category) => (typeof category === 'number' ? category : category.id)) ?? []

    posts = await getCachedArchivePosts({
      categoryIDs: flattenedCategories,
      limit,
      locale,
    })
  } else {
    if (selectedDocs) {
      posts = selectedDocs.flatMap(({ value }) => {
        if (typeof value === 'number') {
          return []
        }

        return [value]
      })
    }
  }

  return (
    <div className="my-12 md:my-16" id={id ? `block-${id}` : undefined}>
      {introContent && (
        <div className="container mb-8">
          <RichText
            className="ms-0 max-w-[48rem]"
            editPath="introContent"
            data={introContent}
            enableGutter={false}
          />
        </div>
      )}
      <CollectionArchive posts={posts} />
    </div>
  )
}
