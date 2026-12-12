import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { createElement, type AnchorHTMLAttributes } from 'react'

import type { LogoGridBlock as LogoGridData } from '@/payload-types'

vi.mock('@/i18n/navigation', () => ({
  Link: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => createElement('a', props),
}))
vi.mock('@payloadcms/ui/icons/Copy', () => ({ CopyIcon: () => null }))

import { LogoGridBlock } from '@/blocks/LogoGrid/Component'

afterEach(cleanup)

describe('CMS content retained by the design pass', () => {
  it('retains authored sponsor content in featured mode', () => {
    const block: LogoGridData = {
      blockType: 'logoGrid',
      title: 'Our partners',
      eyebrow: 'Student support',
      style: 'featured',
      theme: 'default',
      items: [
        {
          name: 'Example Foundation',
          logo: {
            id: 7,
            alt: 'Example Foundation',
            url: '/foundation.svg',
            mimeType: 'image/svg+xml',
            width: 512,
            height: 512,
            createdAt: '',
            updatedAt: '',
          },
          description: 'Funds student projects.',
          enableLink: true,
          link: {
            type: 'custom',
            url: 'https://example.test/grants',
            label: 'Explore grants',
            newTab: true,
          },
        },
      ],
    }
    render(createElement(LogoGridBlock, block))
    expect(screen.getByText('Student support')).toBeDefined()
    expect(screen.getByText('Example Foundation')).toBeDefined()
    expect(screen.getByText('Funds student projects.')).toBeDefined()
    expect(screen.getByText('Explore grants')).toBeDefined()
    const link = screen.getByRole('link', { name: /Explore grants/ })
    expect(link.getAttribute('href')).toBe('https://example.test/grants')
    expect(link.getAttribute('target')).toBe('_blank')
  })
})
