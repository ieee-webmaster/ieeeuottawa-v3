import { render } from '@testing-library/react'
import { createElement, type AnchorHTMLAttributes } from 'react'
import { expect, it, vi } from 'vitest'
import { PostList } from '@/app/(frontend)/[locale]/posts/PostList'

vi.mock('next-intl/server', () => ({
  getTranslations: async () => (key: string) => key,
}))
vi.mock('@/utilities/publicCms', () => ({
  getCachedPostList: async () => ({
    docs: [{ title: 'Branch news', slug: 'branch-news' }],
    totalDocs: 1,
    totalPages: 1,
  }),
}))
vi.mock('@/i18n/navigation', () => ({
  Link: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => createElement('a', props),
}))

it('groups post titles under the archive heading without skipping a level', async () => {
  const { getAllByRole } = render(await PostList({ locale: 'en' }))
  expect(getAllByRole('heading').map((heading) => [heading.tagName, heading.textContent])).toEqual([
    ['H1', 'title'],
    ['H2', 'latest'],
    ['H3', 'Branch news'],
  ])
})
