import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'

import { StatisticsBlock } from '@/blocks/Statistics/Component'
import { TimelineBlock } from '@/blocks/Timeline/Component'
import { TestimonialsBlock } from '@/blocks/Testimonials/Component'

afterEach(cleanup)

function checkFields(items: object[]) {
  items.forEach((item, index) => {
    for (const [field, value] of Object.entries(item)) {
      const leaf = document.querySelector(`[data-edit-field="items.${index}.${field}"]`)
      expect(leaf?.textContent).toBe(value)
      expect(leaf?.childElementCount).toBe(0)
    }
  })
}

it.each(['grid', 'rows'] as const)('pairs statistics with their labels in %s', (layout) => {
  const items = [
    { label: 'Members', value: '250+', description: 'Across campus' },
    { label: 'Chapters', value: '4' },
  ]
  const { container } = render(
    <StatisticsBlock blockType="statistics" theme="accent" layout={layout} items={items} />,
  )
  expect(container.querySelector('[data-block-theme="accent"] header')).toBeNull()
  expect(screen.getByText('Members').nextElementSibling?.textContent).toBe('250+')
  expect(container.querySelectorAll('dl > div')).toHaveLength(2)
  checkFields(items)
})

it.each(['vertical', 'steps', 'schedule'] as const)(
  'keeps authored order and heading levels in %s',
  (layout) => {
    const items = [
      { date: 'Fall', title: 'Apply' },
      { date: 'Winter', title: 'Build', description: 'Meet your team.' },
    ]
    const props = { blockType: 'timeline', theme: 'dark', layout, items } as const
    const { rerender } = render(
      <TimelineBlock {...props} title="Program" eyebrow="Join" description="Two terms" />,
    )
    expect(screen.getByRole('list').tagName).toBe('OL')
    expect(screen.getAllByRole('heading', { level: 3 }).map((node) => node.textContent)).toEqual([
      'Apply',
      'Build',
    ])
    expect(screen.getByText('Join')).toBeDefined()
    expect(screen.getByText('Two terms')).toBeDefined()
    checkFields(items)
    rerender(<TimelineBlock {...props} />)
    expect(screen.getByRole('heading', { level: 2, name: 'Apply' })).toBeDefined()
  },
)

it.each(['grid', 'spotlight'] as const)(
  'keeps quotes and attributions together in %s',
  (layout) => {
    const items = [
      { quote: 'I found my team.', author: 'Sam', role: 'Mentor' },
      { quote: 'I found my team.', author: 'Lee' },
    ]
    const { container } = render(
      <TestimonialsBlock blockType="testimonials" theme="muted" layout={layout} items={items} />,
    )
    expect(
      screen
        .getAllByRole('figure')
        .map((node) => node.querySelector('figcaption')?.firstElementChild?.textContent),
    ).toEqual(['Sam', 'Lee'])
    expect(container.querySelectorAll('figure > blockquote')).toHaveLength(2)
    expect(container.querySelectorAll('figure.col-span-full')).toHaveLength(
      layout === 'spotlight' ? 1 : 0,
    )
    checkFields(items)
  },
)
