import { render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { expect, it, vi } from 'vitest'
import RichText from '@/components/RichText'

vi.mock('@/blocks/MediaBlock/Component', () => ({ MediaBlock: () => null }))
vi.mock('@/blocks/Code/Component', () => ({ CodeBlock: () => null }))
vi.mock('@/blocks/Banner/Component', () => ({ BannerBlock: () => null }))
vi.mock('@/blocks/CallToAction/Component', () => ({ CallToActionBlock: () => null }))

it('localizes only unprefixed content links in French rich text', () => {
  const urls = [
    '/events?q=demo#info',
    '/fr/events',
    '/en/events',
    '#info',
    'https://example.org',
    '/api/media/file/demo.pdf',
  ]
  render(
    <NextIntlClientProvider locale="fr" messages={{}} timeZone="UTC">
      <RichText
        data={{
          root: {
            type: 'root',
            version: 1,
            direction: 'ltr',
            format: '',
            indent: 0,
            children: urls.map((url) => ({
              type: 'link',
              version: 3,
              direction: 'ltr',
              format: '',
              indent: 0,
              fields: { linkType: 'custom', newTab: false, url },
              children: [
                {
                  type: 'text',
                  version: 1,
                  text: url,
                  detail: 0,
                  format: 0,
                  mode: 'normal',
                  style: '',
                },
              ],
            })),
          },
        }}
      />
    </NextIntlClientProvider>,
  )
  expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
    '/fr/events?q=demo#info',
    ...urls.slice(1),
  ])
})
