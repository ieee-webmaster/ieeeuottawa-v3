import { Logo } from '@/components/Logo/Logo'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { resolveSocialLinks, SocialIcons } from '@/components/SocialIcons'
import type { SocialLink } from '@/payload-types'

const timestamps = { createdAt: '2026-10-01', updatedAt: '2026-10-02' }
const link: SocialLink = {
  ...timestamps,
  id: 1,
  label: 'Club',
  url: 'https://example.org',
  lightIcon: { ...timestamps, id: 2, url: '/black.svg' },
  darkIcon: { ...timestamps, id: 3, url: '/white.svg' },
}

describe('social links', () => {
  it('sends only renderable links and the fields the client uses', () => {
    expect(resolveSocialLinks([1, { ...link, darkIcon: 3 }, link])).toEqual([
      {
        id: 1,
        label: 'Club',
        url: link.url,
        lightIconUrl: '/black.svg',
        darkIconUrl: '/white.svg',
      },
    ])
  })

  it('keeps both theme variants in the adaptive header without preloading hidden images', () => {
    const html = renderToStaticMarkup(
      createElement(SocialIcons, { links: resolveSocialLinks([link]) }),
    )
    expect(html).toContain('aria-label="Club"')
    expect(html).toContain('/black.svg')
    expect(html).toContain('/white.svg')
    expect(html.match(/loading="lazy"/g)).toHaveLength(2)
    expect(html).not.toContain('rel="preload"')
  })

  it('renders only the light artwork on the fixed dark footer', () => {
    const html = renderToStaticMarkup(
      createElement(SocialIcons, { links: resolveSocialLinks([link]), tone: 'light' }),
    )
    expect(html).toContain('/white.svg')
    expect(html).not.toContain('/black.svg')
  })
})

it('reserves the SVG aspect ratio and only includes adaptive logo variants when needed', () => {
  const header = renderToStaticMarkup(createElement(Logo))
  const footer = renderToStaticMarkup(createElement(Logo, { tone: 'light' }))
  expect(header.match(/width="1082" height="405"/g)).toHaveLength(2)
  expect(header).not.toMatch(/<link[^>]*ieeelogo_dark/)
  expect(footer).toContain('/ieeelogo_light.svg')
  expect(footer).not.toContain('/ieeelogo_dark.svg')
})
