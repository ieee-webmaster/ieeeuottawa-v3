import { act, fireEvent, render, screen, waitFor, cleanup } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import messages from '../../messages/en.json'
import { FormBlock } from '@/blocks/Form/Component'

vi.mock('next-intl', () => ({
  useTranslations: () => (key: keyof typeof messages.form) => messages.form[key],
}))
vi.mock('@/components/RichText', () => ({ default: () => null }))
const push = vi.hoisted(() => vi.fn())
vi.mock('@/i18n/navigation', () => ({ useRouter: () => ({ push }) }))

const baseForm = { title: 'Registration', createdAt: '', updatedAt: '', submitButtonLabel: 'Send' }

function submittedData(body: RequestInit['body']): unknown {
  if (typeof body !== 'string') throw new Error('Expected a JSON form submission')
  return JSON.parse(body)
}

afterEach(() => {
  cleanup()
  push.mockClear()
  vi.unstubAllGlobals()
})

it('distinguishes missing and invalid email before submitting literal CMS field names', async () => {
  const post = vi.fn<typeof fetch>().mockResolvedValue(new Response())
  vi.stubGlobal('fetch', post)
  render(
    createElement(FormBlock, {
      blockType: 'formBlock',
      form: {
        id: 1,
        ...baseForm,
        fields: [
          { blockType: 'email', label: 'Email', name: 'contact.email', required: true },
          { blockType: 'message' },
          { blockType: 'number', name: 'count', defaultValue: 0 },
          { blockType: 'text', name: 'title', defaultValue: 'IEEE' },
          { blockType: 'textarea', name: 'notes', defaultValue: 'Hello' },
        ],
      },
    }),
  )

  const send = screen.getByRole('button', { name: 'Send' })
  const email = screen.getByLabelText(/Email/)
  fireEvent.click(send)
  await screen.findByText('This field is required')
  fireEvent.change(email, { target: { value: 'alex@example@org' } })
  await screen.findByText('Enter a valid email address')
  expect(post).not.toHaveBeenCalled()

  fireEvent.change(email, { target: { value: 'test@example.org' } })
  fireEvent.click(send)
  await waitFor(() => expect(post).toHaveBeenCalledOnce())
  expect(submittedData(post.mock.calls[0]?.[1]?.body)).toEqual({
    form: 1,
    submissionData: [
      { field: 'contact.email', value: 'test@example.org' },
      { field: 'count', value: '0' },
      { field: 'title', value: 'IEEE' },
      { field: 'notes', value: 'Hello' },
    ],
  })
})

it.each(['validation', 'request'])(
  'ignores stale submissions when switching forms during %s',
  async (phase) => {
    let finish: () => void
    const pending = new Promise<Response>((resolve) => {
      finish = () => resolve(new Response())
    })
    const post = vi.fn(() => pending)
    vi.stubGlobal('fetch', post)
    const form = (id: number) =>
      createElement(FormBlock, {
        blockType: 'formBlock',
        form: {
          id,
          ...baseForm,
          confirmationType: 'redirect',
          redirect: { url: '/thanks' },
        },
      })
    const { rerender } = render(form(1))
    fireEvent.click(screen.getByText('Send'))
    if (phase === 'request') await waitFor(() => expect(post).toHaveBeenCalledOnce())
    rerender(form(2))
    await act(async () => finish())
    if (phase === 'validation') expect(post).not.toHaveBeenCalled()
    expect(push).not.toHaveBeenCalled()
    fireEvent.click(screen.getByText('Send'))
    await waitFor(() => expect(push).toHaveBeenCalledWith('/thanks'))
  },
)

it.each([
  { id: true, first: 'Name', second: 'City' },
  { id: false, first: "o'neil", second: 'oneil' },
  { id: false, first: 'answer', second: 'answer' },
])('keeps answers across a reorder ($first, $second, IDs: $id)', async ({ id, first, second }) => {
  const post = vi.fn<typeof fetch>().mockResolvedValue(new Response())
  vi.stubGlobal('fetch', post)
  const form = (names: string[]) =>
    createElement(FormBlock, {
      blockType: 'formBlock',
      form: {
        ...baseForm,
        id: 1,
        fields: names.map((label) => ({
          id: id ? label : null,
          blockType: 'text' as const,
          name: label === 'Name' ? first : second,
          label,
        })),
      },
    })
  const { rerender } = render(form(['Name', 'City']))
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Alex' } })
  fireEvent.change(screen.getByLabelText('City'), { target: { value: 'Ottawa' } })
  rerender(form(['City', 'Name']))
  expect(screen.getByDisplayValue('Alex')).toBe(screen.getByLabelText('Name'))
  fireEvent.click(screen.getByText('Send'))
  await waitFor(() => expect(post).toHaveBeenCalledOnce())
  expect(submittedData(post.mock.calls[0]?.[1]?.body)).toEqual({
    form: 1,
    submissionData: [
      { field: second, value: 'Ottawa' },
      { field: first, value: 'Alex' },
    ],
  })
})

it.each([true, false])(
  'treats a removed select default as empty (required=%s)',
  async (required) => {
    const post = vi.fn<typeof fetch>().mockResolvedValue(new Response())
    vi.stubGlobal('fetch', post)
    render(
      createElement(FormBlock, {
        blockType: 'formBlock',
        form: {
          ...baseForm,
          id: 1,
          fields: [
            {
              blockType: 'select',
              name: 'track',
              required,
              defaultValue: 'removed',
              options: [],
            },
          ],
        },
      }),
    )
    await act(async () => {
      fireEvent.click(screen.getByText('Send'))
    })
    if (required) {
      expect(post).not.toHaveBeenCalled()
      expect(screen.getByRole('alert').textContent).toBe('This field is required')
    } else {
      expect(submittedData(post.mock.calls[0]?.[1]?.body)).toEqual({
        form: 1,
        submissionData: [{ field: 'track', value: '' }],
      })
    }
  },
)

it('places the required marker after both text and checkbox labels', () => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  render(
    createElement(FormBlock, {
      blockType: 'formBlock',
      form: {
        id: 1,
        ...baseForm,
        fields: [
          { blockType: 'text', name: 'name', label: 'Name', required: true },
          { blockType: 'checkbox', name: 'agree', label: 'I agree', required: true },
        ],
      },
    }),
  )
  expect(screen.getByRole('textbox', { name: /^Name\s*\*/ })).toBeDefined()
  expect(screen.getByRole('checkbox', { name: /^I agree\s*\*/ })).toBeDefined()
})
