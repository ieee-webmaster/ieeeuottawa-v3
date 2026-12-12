import { expect, it, vi } from 'vitest'
import { generatePreviewPath } from '@/utilities/generatePreviewPath'
import { revalidatePath } from 'next/cache'
import { revalidateLocalizedPath } from '@/hooks/revalidateLocalizedPath'
import { publicPath } from '@/utilities/routes'

vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

it('uses unprefixed English public paths', () => {
  expect(publicPath('/', 'en')).toBe('/')
  expect(publicPath('/events/demo', 'en')).toBe('/events/demo')
})

it('prefixes locales without double-prefixing or changing absolute URLs', () => {
  expect(publicPath('/', 'fr')).toBe('/fr')
  expect(publicPath('/posts/hello-world', 'fr')).toBe('/fr/posts/hello-world')
  expect(publicPath('/fr/posts/hello-world', 'fr')).toBe('/fr/posts/hello-world')
  expect(publicPath('https://example.com/posts/hello-world', 'fr')).toBe(
    'https://example.com/posts/hello-world',
  )
})

it('invalidates internal paths in both languages even for the homepage', () => {
  revalidateLocalizedPath('/')
  revalidateLocalizedPath('/events/demo')
  expect(vi.mocked(revalidatePath).mock.calls).toEqual([
    ['/en'],
    ['/fr'],
    ['/en/events/demo'],
    ['/fr/events/demo'],
  ])
})

it.each(['en', 'fr'] as const)(
  'previews the public %s URL with the slug encoded once',
  (locale) => {
    const preview = generatePreviewPath({
      collection: 'events',
      doc: { slug: 'hello/world' },
      req: { locale },
    })
    if (!preview) throw new Error('Expected a preview URL')
    const url = new URL(preview, 'https://example.test')
    expect(url.pathname).toBe('/next/preview')
    expect(url.searchParams.get('path')).toBe(
      locale === 'fr' ? '/fr/events/hello%2Fworld' : '/events/hello%2Fworld',
    )
  },
)
