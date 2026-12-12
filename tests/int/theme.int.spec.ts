import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { ThemeProvider, useTheme } from '@/providers/Theme'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  localStorage.clear()
  delete document.documentElement.dataset.theme
})

it('follows the system until an explicit preference is set and responds to other tabs', () => {
  const media = Object.assign(new EventTarget(), { matches: false })
  vi.stubGlobal('matchMedia', () => media)
  const { result } = renderHook(useTheme, { wrapper: ThemeProvider })
  const root = document.documentElement
  expect(result.current.preference).toBe('auto')
  expect(root.dataset.theme).toBe('light')
  act(() => {
    media.matches = true
    media.dispatchEvent(new Event('change'))
  })
  expect(root.dataset.theme).toBe('dark')
  act(() => result.current.setTheme('light'))
  expect(root.dataset.theme).toBe('light')
  expect(localStorage.getItem('payload-theme')).toBe('light')
  act(() => {
    localStorage.removeItem('payload-theme')
    window.dispatchEvent(new StorageEvent('storage'))
  })
  expect(result.current.preference).toBe('auto')
  expect(root.dataset.theme).toBe('dark')
})

it('uses the system and accepts an in-memory override when storage is blocked', () => {
  vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: true }))
  for (const method of ['getItem', 'setItem', 'removeItem'] as const) {
    vi.spyOn(Storage.prototype, method).mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError')
    })
  }
  const { result } = renderHook(useTheme, { wrapper: ThemeProvider })
  expect(result.current.theme).toBe('dark')
  act(() => result.current.setTheme('light'))
  expect(result.current.theme).toBe('light')
  act(() => result.current.setTheme(null))
  expect(result.current.theme).toBe('dark')
})
