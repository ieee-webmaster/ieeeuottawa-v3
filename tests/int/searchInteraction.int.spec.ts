import { createElement } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

const { router } = vi.hoisted(() => ({
  router: { replace: (href: string) => window.history.replaceState(null, '', `/fr${href}`) },
}))

vi.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }))
vi.mock('@/i18n/navigation', () => ({
  useRouter: () => router,
}))

import { onRouterTransitionStart } from '@/instrumentation-client'
import { Search } from '@/search/Component'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('search interactions', () => {
  it('only navigates after typing settles and cancels pending work on unmount', async () => {
    vi.useFakeTimers()
    window.history.replaceState(null, '', '/fr/search?q=existing')
    const { unmount } = render(createElement(Search))
    const input = screen.getByRole('searchbox')
    fireEvent.change(input, { target: { value: 'one' } })
    await act(() => vi.advanceTimersByTime(150))
    fireEvent.change(input, { target: { value: ' IEEE & uO ' } })
    await act(() => vi.advanceTimersByTime(150))
    expect(window.location.search).toBe('?q=existing')
    await act(() => vi.advanceTimersByTime(50))
    expect(window.location.search).toBe('?q=IEEE%20%26%20uO')
    fireEvent.change(input, { target: { value: 'cancel' } })
    unmount()
    await act(() => vi.advanceTimersByTime(250))
    expect(window.location.search).toBe('?q=IEEE%20%26%20uO')
  })

  it('clears a submitted query before its typing debounce has elapsed', async () => {
    vi.useFakeTimers()
    window.history.replaceState(null, '', '/fr/search')
    render(createElement(Search))

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'IEEE' } })
    fireEvent.submit(screen.getByRole('search'))
    expect(window.location.search).toBe('?q=IEEE')

    fireEvent.click(screen.getByRole('button', { name: 'clear' }))
    await act(() => vi.advanceTimersByTime(250))

    expect(window.location.pathname).toBe('/fr/search')
    expect(window.location.search).toBe('')
    expect(screen.queryByRole('button', { name: 'clear' })).toBeNull()
  })
})

it('yields to a navigation before its destination has mounted', async () => {
  vi.useFakeTimers()
  window.history.replaceState(null, '', '/fr/search?q=before')
  render(createElement(Search, { initialValue: 'before' }))
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'draft' } })
  onRouterTransitionStart()
  await act(() => vi.advanceTimersByTime(250))
  expect(window.location.search).toBe('?q=before')
})

it('respects a newer search navigation while a debounce is pending', async () => {
  vi.useFakeTimers()
  window.history.replaceState(null, '', '/fr/search?q=before')
  const { rerender } = render(createElement(Search, { initialValue: 'before' }))
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'draft' } })
  window.history.replaceState(null, '', '/fr/search?q=after')
  rerender(createElement(Search, { initialValue: 'after' }))
  await act(() => vi.advanceTimersByTime(250))
  expect(window.location.search).toBe('?q=after')
  expect(screen.getByDisplayValue('after')).toBe(screen.getByRole('searchbox'))
})

it.each([['IE'], ['IE', 'IEEE']].map((queries) => ({ queries })))(
  'preserves typing across $queries',
  async ({ queries }) => {
    vi.useFakeTimers()
    window.history.replaceState(null, '', '/fr/search')
    const { rerender } = render(createElement(Search))
    const input = screen.getByRole('searchbox')
    for (const value of queries) {
      fireEvent.change(input, { target: { value } })
      await act(() => vi.advanceTimersByTime(200))
    }
    fireEvent.change(input, { target: { value: 'IEEE Ottawa' } })
    for (const initialValue of queries) {
      rerender(createElement(Search, { initialValue }))
      expect(screen.getByDisplayValue('IEEE Ottawa')).toBe(input)
    }
    await act(() => vi.advanceTimersByTime(200))
    expect(window.location.search).toBe('?q=IEEE%20Ottawa')
  },
)
