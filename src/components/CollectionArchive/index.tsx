import { postPath } from '@/routing/paths'
import { cn } from '@/utilities/ui'
import React from 'react'

import { Card, CardPostData } from '@/components/Card'

export type Props = {
  bare?: boolean
  className?: string
  posts: CardPostData[]
}

export const CollectionArchive: React.FC<Props> = (props) => {
  const { bare = false, className, posts } = props

  return (
    <div className={cn(!bare && 'container', className)}>
      <div className="listing-grid">
        {posts.map((result) => {
          const href = postPath(result.slug)

          return <Card key={href} doc={result} href={href} showCategories />
        })}
      </div>
    </div>
  )
}
