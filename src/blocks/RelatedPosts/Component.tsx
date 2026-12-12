import clsx from 'clsx'
import React from 'react'
import RichText from '@/components/RichText'

import type { Post } from '@/payload-types'

import { Card } from '@/components/Card'
import { DefaultTypedEditorState } from '@payloadcms/richtext-lexical'

export type RelatedPostsProps = {
  className?: string
  docs?: Post[]
  introContent?: DefaultTypedEditorState
}

export const RelatedPosts: React.FC<RelatedPostsProps> = (props) => {
  const { className, docs, introContent } = props

  return (
    <div className={clsx(className)}>
      {introContent && <RichText data={introContent} enableGutter={false} />}

      <div className="grid grid-cols-1 items-stretch gap-x-6 gap-y-10 md:grid-cols-2">
        {docs?.map((doc) => {
          return (
            <Card
              key={doc.id}
              doc={doc}
              href={`/posts/${encodeURIComponent(doc.slug)}`}
              showCategories
            />
          )
        })}
      </div>
    </div>
  )
}
