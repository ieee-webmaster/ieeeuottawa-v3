import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { CopyButton } from '@/blocks/Code/CopyButton'
vi.mock('@payloadcms/ui/icons/Copy', () => ({ CopyIcon: () => null }))

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

it('shows feedback for a full second after the latest copy', async () => {
  vi.useFakeTimers()
  const writeText = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  render(createElement(CopyButton, { code: 'hello' }))
  const button = screen.getByRole('button')
  const copy = async () =>
    act(async () => {
      fireEvent.click(button)
    })
  await copy()
  await act(() => vi.advanceTimersByTime(800))
  await copy()
  await act(() => vi.advanceTimersByTime(300))
  expect(button.textContent).toContain('Copied!')
  await act(() => vi.advanceTimersByTime(700))
  expect(button.textContent).toBe('Copy')
  expect(writeText).toHaveBeenCalledTimes(2)
})

it('ignores an older clipboard failure after a newer success', async () => {
  vi.useFakeTimers()
  let fail: () => void
  const pending = new Promise<void>((_, reject) => {
    fail = () => reject(new Error('Denied'))
  })
  const writeText = vi.fn().mockReturnValueOnce(pending).mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  render(createElement(CopyButton, { code: 'hello' }))
  const button = screen.getByRole('button')
  fireEvent.click(button)
  await act(async () => {
    fireEvent.click(button)
  })
  await act(() => vi.advanceTimersByTime(800))
  await act(async () => fail())
  expect(button.textContent).toBe('Copied!')
  await act(() => vi.advanceTimersByTime(200))
  expect(button.textContent).toBe('Copy')
})
