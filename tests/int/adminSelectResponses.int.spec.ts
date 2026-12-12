import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createElement, type ComponentProps } from 'react'
import type { SelectInput } from '@payloadcms/ui'
import { AutoFieldSelect } from '@/plugins/payload-navigation/components/AutoFieldSelect'
import { CommitteePositionSelect } from '@/components/CommitteePositionSelect'

const setValue = vi.fn<(value: unknown) => void>()
const selectInputs = new Map<string, ComponentProps<typeof SelectInput>>()
const fieldState: { disabled: boolean; value: string | null } = { disabled: false, value: null }

const fields: Record<string, { value: unknown }> = {
  'navItems.0.collection': { value: 'teams' },
  'teams.0.team': { value: 1 },
}

vi.mock('@payloadcms/ui', () => ({
  useLocale: () => ({ code: 'en' }),
  useConfig: () => ({ config: { routes: { api: '/api' } } }),
  useField: () => ({ ...fieldState, setValue }),
  useFormFields: (selector: (state: [typeof fields]) => unknown) => selector([fields]),
  SelectInput: (props: ComponentProps<typeof SelectInput>) => {
    selectInputs.set(props.name, props)
    return createElement(
      'select',
      { 'aria-label': props.name, disabled: props.readOnly },
      props.options?.map(({ label, value }) =>
        createElement('option', { key: value, value }, typeof label === 'string' ? label : value),
      ),
    )
  },
}))

beforeEach(() => {
  fields['navItems.0.collection'] = { value: 'teams' }
  fields['teams.0.team'] = { value: 1 }
  setValue.mockClear()
  fieldState.disabled = false
  fieldState.value = null
  selectInputs.clear()
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const field = () =>
  createElement(AutoFieldSelect, {
    path: 'navItems.0.field',
    field: { name: 'field', type: 'text' },
  })
const nextBody = { fields: [{ name: 'new', type: 'text', label: 'New' }] }
const firstBody = { fields: [{ name: 'old', type: 'text', label: 'Old' }] }

it('omits untitled positions without losing selectable position IDs', async () => {
  const positions = [
    { id: 'empty', positionTitle: null },
    { id: 'chair', positionTitle: { en: 'Chair' } },
  ]
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof globalThis.fetch>().mockResolvedValue(Response.json({ positions })),
  )
  await act(async () => {
    render(
      createElement(CommitteePositionSelect, {
        path: 'teams.0.members.0.role',
        field: { name: 'role', type: 'text' },
      }),
    )
  })
  expect(screen.queryAllByRole('option').map((option) => option.textContent)).toEqual(['Chair'])

  const onChange = selectInputs.get('role')?.onChange
  if (!onChange) throw new Error('Missing select change handler')
  onChange({ value: screen.getByRole('option').getAttribute('value') })
  expect(setValue).toHaveBeenLastCalledWith('chair')
  onChange([])
  expect(setValue).toHaveBeenLastCalledWith(null)
})

it('keeps a disabled field read-only after options load', async () => {
  fieldState.disabled = true
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof globalThis.fetch>().mockResolvedValue(Response.json(nextBody)),
  )

  render(field())
  await screen.findByText('New (new)')
  expect(screen.getByRole('combobox').hasAttribute('disabled')).toBe(true)
})

it('offers retry when the server returns malformed field labels', async () => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        Response.json({ fields: [{ name: 'bad', type: 'text', label: { en: 'Bad' } }] }),
      )
      .mockResolvedValueOnce(Response.json(nextBody)),
  )
  await act(async () => {
    render(field())
  })
  expect(screen.getByRole('alert')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
  await screen.findByText('New (new)')
  expect(screen.queryByRole('alert')).toBeNull()
  expect(setValue).not.toHaveBeenCalled()
})

it('discards old responses after the sibling changes', async () => {
  let completeFirst: (response: Response) => void = () => {
    throw new Error('First request did not start')
  }
  const fetch = vi
    .fn<typeof globalThis.fetch>()
    .mockImplementationOnce(
      () =>
        new Promise<Response>((resolve) => {
          completeFirst = resolve
        }),
    )
    .mockResolvedValueOnce(Response.json(nextBody))
  vi.stubGlobal('fetch', fetch)
  const view = render(field())
  expect(fetch).toHaveBeenCalledTimes(1)
  fields['navItems.0.collection'] = { value: 'people' }
  await act(async () => {
    view.rerender(field())
  })
  expect(screen.getByRole('option').textContent).toBe('New (new)')
  expect(fetch.mock.calls[0]?.[1]?.signal?.aborted).toBe(true)
  await act(async () => {
    completeFirst(Response.json(firstBody))
  })
  expect(screen.getByRole('option').textContent).toBe('New (new)')
  expect(fetch).toHaveBeenCalledTimes(2)
})

it('discards options even when the same sibling is selected again', async () => {
  const original = fields['navItems.0.collection']?.value
  vi.stubGlobal(
    'fetch',
    vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(Response.json(nextBody))
      .mockResolvedValueOnce(Response.json(firstBody)),
  )
  const view = render(field())
  await screen.findByText('New (new)')
  expect(screen.getByRole('option').textContent).toBe('New (new)')
  fields['navItems.0.collection'] = { value: null }
  view.rerender(field())
  expect(screen.queryAllByRole('option')).toEqual([])
  expect(screen.getByRole('combobox').hasAttribute('disabled')).toBe(true)

  fields['navItems.0.collection'] = { value: original }
  view.rerender(field())
  expect(screen.queryByRole('option')).toBeNull()
  expect(screen.getByRole('combobox').hasAttribute('disabled')).toBe(true)
  expect((await screen.findByRole('option')).textContent).toMatch(/^Old/)
})

it('does not erase a saved navigation field when the editor loads different options', async () => {
  fieldState.value = 'legacy'
  vi.stubGlobal(
    'fetch',
    vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        Response.json({ fields: [{ name: 'year', label: 'Year', type: 'number' }] }),
      ),
  )
  render(field())
  await screen.findByText('Year (year)')
  expect(setValue).not.toHaveBeenCalled()
  expect(screen.getByRole('alert').textContent).toContain('legacy')
})
