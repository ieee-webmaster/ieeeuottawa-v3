// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { loadCommittees } from '../../scripts/import-legacy-content/collections/committee'
import { readFile } from 'node:fs/promises'
import { extractDocs } from '../../scripts/import-legacy-content/extract-live-site-data'

function pageHtml(page: unknown) {
  return `<script id="__NEXT_DATA__" type="application/json">${JSON.stringify({ props: { pageProps: { page } } })}</script>`
}

it('preserves the nested committee roster during import', async () => {
  const directory = 'scripts/import-legacy-content/data'
  const roster: unknown = JSON.parse(await readFile(directory + '/committee.json', 'utf8'))
  expect(await loadCommittees(directory)).toEqual(roster)
})

describe('legacy page extraction', () => {
  it('preserves document grouping, translation fallback, relative links and dates', () => {
    const docs = extractDocs(
      pageHtml({
        sections: [
          null,
          'invalid section',
          42,
          { type: 42 },
          { type: 'HeroSection', items: 42 },
          {
            type: 'FeaturedItemsSection',
            title: 'General Documents',
            items: [
              {
                title: 'Constitution',
                text: '  [Policy](/policy)\r\n\n\nMore  ',
                actions: [{ url: '/constitution.pdf' }],
              },
              { title: 'No link', actions: null },
            ],
          },
          {
            type: 'FeaturedItemsSection',
            title: '2025-2026 Meeting Minutes',
            items: [
              {
                title: 'Meeting',
                titleFr: 'Réunion',
                subtitle: 'Meeting: 9/4/2025',
                actions: [{ url: 'https://example.com/minutes' }],
              },
            ],
          },
          {
            type: 'FeaturedItemsSection',
            title: 'Other Documents',
            items: [{ title: 'Budget', subtitle: '2025-09-04', actions: [{ url: '/budget' }] }],
          },
        ],
      }),
    )

    expect(docs).toEqual({
      generalDocuments: [
        {
          name: 'Constitution',
          nameFr: 'Constitution',
          url: 'https://ieeeuottawa.ca/constitution.pdf',
          description: 'Policy (/policy)\n\nMore',
        },
      ],
      years: [
        {
          year: '2025-2026',
          meetingMinutes: [
            {
              name: 'Meeting',
              nameFr: 'Réunion',
              meetingDate: '2025-09-04',
              url: 'https://example.com/minutes',
            },
          ],
          otherDocuments: [
            {
              name: 'Budget',
              nameFr: 'Budget',
              meetingDate: '2025-09-04',
              url: 'https://ieeeuottawa.ca/budget',
            },
          ],
        },
      ],
    })
  })
})
