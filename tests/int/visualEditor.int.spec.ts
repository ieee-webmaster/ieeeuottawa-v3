import { findSections } from '@/components/VisualEditor/catalog'
import { connectCanvas, mediaPath } from '@/components/VisualEditor/canvas'
import { expect, it, vi, afterEach } from 'vitest'
import type { FormState } from 'payload'
import { reduceFieldsToValues } from 'payload/shared'
import { sectionSpec, withHeading } from '@/blocks/presentation'
import { Mosaic } from '@/blocks/Mosaic/config'
import { editText, resolveEdit, textTarget } from '@/components/VisualEditor/inline'
import { replaceRun, textPaths } from '@/components/VisualEditor/richText'
import {
  actionURL,
  starterSections,
  starterHeading,
  starterState,
  type Starter,
} from '@/components/VisualEditor/starters'

afterEach(() => document.body.replaceChildren())

const spec = sectionSpec(withHeading(Mosaic))

it('derives choices and editable fields from the registered schema without exposing relationship fields', () => {
  expect(spec.text).toContain('items.*.title')
  expect(spec.media).toEqual(['items.*.media'])
  expect(spec.choices.map((choice) => choice.name)).toEqual([
    'layout',
    'theme',
    'headingLayout',
    'sectionWidth',
    'spacing',
    'texture',
  ])
  expect(spec.text).not.toContain('items.*.link.url')
  expect(spec.text).not.toContain('blockType')
})

it('edits only the targeted run inside a link and preserves marks and siblings', () => {
  const first = { type: 'text', format: 0, text: 'Open' }
  const second = { type: 'text', format: 2, text: 'Open', style: '', version: 1 }
  const link = { type: 'link', fields: { url: '/events' }, children: [second] }
  const root = { type: 'root', children: [{ type: 'paragraph', children: [first, link] }] }
  expect(textPaths(root).get(second)).toBe('0.1.0')
  const result = replaceRun({ root }, '0.1.0', 'Open', 'Open now', { flag: 1, start: 5, end: 8 })
  expect(result).toEqual({
    root: {
      ...root,
      children: [
        {
          type: 'paragraph',
          children: [
            first,
            {
              ...link,
              children: [
                { ...second, text: 'Open ' },
                { ...second, text: 'now', format: 3 },
              ],
            },
          ],
        },
      ],
    },
  })
  expect(link.children[0]).toBe(second)
  expect(replaceRun({ root }, '0.1.0', 'Outdated', 'Other')).toBeNull()
  expect(replaceRun({ root }, '0.1.fields.url', '/events', '/other')).toBeNull()
})

it('refuses stale nested text and fields outside the schema', () => {
  const row = document.createElement('div')
  row.dataset.editRow = 'original'
  const element = document.createElement('p')
  row.append(element)
  element.dataset.editField = 'items.0.title'
  const target = textTarget(element, spec)
  if (!target) throw Error('Missing editable text')
  const fields: FormState = {
    'layout.0.items': { rows: [{ id: 'original' }] },
    'layout.0.items.0.title': { value: 'Before' },
  }
  expect(resolveEdit(fields, 'layout.0', target, 'Before', 'After')).toEqual({
    path: 'layout.0.items.0.title',
    value: 'After',
  })
  row.dataset.editRow = 'other'
  expect(resolveEdit(fields, 'layout.0', target, 'Before', 'After')).toBeNull()
  element.dataset.editField = 'accessTags'
  expect(textTarget(element, spec)).toBeNull()
})

it('restores the original node on Escape and commits exactly once on Enter', () => {
  const element = document.createElement('h2')
  element.tabIndex = 0
  element.textContent = 'Before'
  document.body.append(element)
  const text = element.firstChild
  const commit = vi.fn(() => true)
  editText(element, commit)
  element.textContent = 'Cancel'
  element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
  expect(element.firstChild).toBe(text)
  expect(element.textContent).toBe('Before')
  expect(commit).not.toHaveBeenCalled()
  const finish = editText(element, commit)
  element.textContent = 'After'
  element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
  finish?.()
  expect(commit).toHaveBeenCalledTimes(1)
  expect(element.textContent).toBe('After')
  expect(element.hasAttribute('contenteditable')).toBe(false)
})

it.each(['group', 'program', 'recruitment'] as const)(
  'round trips the %s starter through Payload form values in both locales',
  (kind) => {
    const url = 'https://example.org/join'
    const starter: Starter =
      kind === 'group'
        ? { kind, team: 3, committee: 7, url }
        : {
            kind,
            entries: [
              { title: 'Workshop', day: 'Friday', speaker: '', detail: '17 h', note: 'SITE' },
            ],
            url,
          }
    const english = starterSections(starter, 'en')
    const french = starterSections(starter, 'fr')
    expect(english).not.toEqual(french)
    for (const block of [...english, ...french]) {
      const { blockType, ...data } = block
      expect(blockType).toBeTruthy()
      expect(reduceFieldsToValues(starterState(block), true)).toMatchObject(data)
    }
  },
)

it('allows changing a generated event heading only while its field is empty', () => {
  const element = document.createElement('h2')
  element.dataset.editFallback = 'true'
  const target = { element, relative: 'title' }
  const change = (value: string | null) =>
    resolveEdit({ 'layout.0.title': { value } }, 'layout.0', target, 'Upcoming events', 'Workshops')
  expect(change(null)?.value).toBe('Workshops')
  expect(change('Other')).toBeNull()
})

it('checks document identity, locale and nested media identity before applying an edit', () => {
  const fields: FormState = {
    layout: { rows: [{ id: 'a', blockType: 'mosaic' }] },
    'layout.0.items': { rows: [{ id: 'panel' }] },
    'layout.0.items.0.media': { value: 17 },
  }
  const form = {
    disabled: false,
    getFields: () => fields,
    dispatchFields: vi.fn(),
    setModified: vi.fn(),
  }
  const chooseMedia = vi.fn()
  const disconnect = connectCanvas(document, {
    page: '9',
    locale: 'fr',
    form,
    specs: [spec],
    select: vi.fn(),
    notify: vi.fn(),
    chooseMedia,
  })
  const page = document.createElement('article')
  page.dataset.pageId = '9'
  page.dataset.pageLocale = 'en'
  const panel = document.createElement('div')
  Object.assign(panel.dataset, {
    sectionId: 'a',
    sectionType: 'mosaic',
    editRow: 'panel',
    editMedia: 'items.0.media',
    mediaId: '17',
  })
  page.append(panel)
  document.body.append(page)
  panel.click()
  page.dataset.pageLocale = 'fr'
  page.dataset.pageId = '10'
  panel.click()
  expect(chooseMedia).not.toHaveBeenCalled()
  page.dataset.pageId = '9'
  panel.click()
  const target = {
    id: 'a',
    slug: 'mosaic',
    relative: 'items.0.media',
    rowID: 'panel',
    mediaID: '17',
  }
  expect(chooseMedia).toHaveBeenCalledWith(target)
  expect(mediaPath(form, target)).toBe('layout.0.items.0.media')
  expect(mediaPath(form, { ...target, mediaID: '18' })).toBeNull()
  expect(mediaPath(form, { ...target, rowID: 'moved' })).toBeNull()
  disconnect()
  panel.click()
  expect(chooseMedia).toHaveBeenCalledTimes(1)
})

it('uses one team for both events and the optional roster and omits empty calls to action', () => {
  expect(starterSections({ kind: 'group', team: 4, committee: 7, url: '' }, 'en')).toMatchObject([
    { blockType: 'eventsFeed', team: 4 },
    { blockType: 'committeeTeamMembers', team: 4, committee: 7 },
  ])
  expect(actionURL('team@example.org')).toBe('mailto:team@example.org')
  expect(actionURL('//external.example')).toBeNull()
  expect(actionURL('javascript:alert(1)')).toBeNull()
})

it('uses the page title once and leaves existing hero content alone', () => {
  const fields = { title: { value: 'Our group' }, 'hero.type': { value: 'lowImpact' } }
  const seed = (value: unknown) => starterHeading({ ...fields, 'hero.richText': { value } })
  const title = seed({ root: { children: [{ type: 'paragraph', children: [] }] } })
  expect(title?.root.children[0]?.children[0]?.text).toBe('Our group')
  expect(seed(title)).toBeNull()
  expect(seed({ root: { children: [{ type: 'upload' }] } })).toBeNull()
})

it('searches the enabled sections by task in both languages, ignoring accents and word order', () => {
  const schedule = { ...spec, slug: 'schedule', label: 'Schedule' }
  const feed = { ...spec, slug: 'eventsFeed', label: 'Events Feed' }
  const blocks = [schedule, spec, feed]
  expect(findSections(blocks, '  cours   horaire ').map((item) => item.slug)).toEqual(['schedule'])
  expect(findSections(blocks, 'evenements affiches').map((item) => item.slug)).toEqual([
    'eventsFeed',
  ])
  expect(findSections(blocks, 'poster').map((item) => item.slug)).toEqual(['eventsFeed'])
  expect(findSections(blocks, 'FAQ')).toHaveLength(0)
})

it('discards unfinished edits when the preview switches language or disconnects', () => {
  const fields: FormState = {
    layout: { rows: [{ id: 'a', blockType: 'mosaic' }] },
    'layout.0.title': { value: 'Before' },
  }
  const form = {
    disabled: false,
    getFields: () => fields,
    dispatchFields: vi.fn(),
    setModified: vi.fn(),
  }
  const page = document.createElement('article')
  page.dataset.pageId = '9'
  page.dataset.pageLocale = 'fr'
  const heading = document.createElement('h2')
  heading.tabIndex = 0
  Object.assign(heading.dataset, { sectionId: 'a', sectionType: 'mosaic', editField: 'title' })
  heading.textContent = 'Before'
  page.append(heading)
  document.body.append(page)
  const disconnect = connectCanvas(document, {
    page: '9',
    locale: 'fr',
    form,
    specs: [spec],
    select: vi.fn(),
    notify: vi.fn(),
    chooseMedia: vi.fn(),
  })
  heading.click()
  expect(document.activeElement).toBe(heading)
  heading.textContent = 'Wrong language'
  page.dataset.pageLocale = 'en'
  heading.blur()
  expect(heading.textContent).toBe('Before')
  page.dataset.pageLocale = 'fr'
  heading.click()
  heading.textContent = 'Old document'
  disconnect()
  expect(heading.textContent).toBe('Before')
  expect(form.dispatchFields).not.toHaveBeenCalled()
})

it('supports keyboard editing and refreshed media targets only while connected', async () => {
  const fields: FormState = {
    layout: { rows: [{ id: 'a', blockType: 'mosaic' }] },
    'layout.0.title': { value: 'Before' },
  }
  const form = {
    disabled: false,
    getFields: () => fields,
    dispatchFields: vi.fn(),
    setModified: vi.fn(),
  }
  const chooseMedia = vi.fn()
  const page = document.createElement('article')
  page.dataset.pageId = '9'
  page.dataset.pageLocale = 'en'
  page.innerHTML =
    '<section data-section-id="a" data-section-type="mosaic"><h2 data-edit-field="title">Before</h2></section>'
  document.body.append(page)
  const section = page.querySelector('section')
  const title = page.querySelector('h2')
  if (!section || !title) throw Error('Missing test section')
  const disconnect = connectCanvas(document, {
    page: '9',
    locale: 'en',
    form,
    specs: [spec],
    select: vi.fn(),
    notify: vi.fn(),
    chooseMedia,
  })
  expect(title.tabIndex).toBe(0)
  title.focus()
  title.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
  expect(title.getAttribute('role')).toBe('textbox')
  title.textContent = 'After'
  title.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
  expect(form.dispatchFields).toHaveBeenCalledWith({
    type: 'UPDATE',
    path: 'layout.0.title',
    value: 'After',
  })
  const media = document.createElement('div')
  Object.assign(media.dataset, { editMedia: 'items.0.media', mediaId: '17', editRow: 'panel' })
  section.append(media)
  await Promise.resolve()
  expect(media.tabIndex).toBe(0)
  media.focus()
  media.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }))
  expect(chooseMedia).toHaveBeenCalledOnce()
  disconnect()
  expect(title.hasAttribute('tabindex')).toBe(false)
  expect(media.hasAttribute('tabindex')).toBe(false)
})
