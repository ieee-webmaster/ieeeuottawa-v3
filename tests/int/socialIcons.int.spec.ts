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
  it('keeps both theme variants in the adaptive header without preloading hidden images', () => {
    const html = renderToStaticMarkup(
      createElement(SocialIcons, {
        links: resolveSocialLinks([1, { ...link, darkIcon: 3 }, link]),
      }),
    )
    expect(html).toContain('aria-label="Club"')
    expect(html).toContain('/black.svg')
    expect(html).toContain('/white.svg')
    expect(html.match(/loading="lazy"/g)).toHaveLength(2)
    expect(html).not.toContain('rel="preload"')
  })
})
