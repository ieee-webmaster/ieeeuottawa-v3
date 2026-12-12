import type { Mark } from './richText'
import type { SectionSpec } from '@/blocks/presentation'
import type { useForm } from '@payloadcms/ui'
import { editText, resolveEdit, textTarget } from './inline'

type Form = Pick<
  ReturnType<typeof useForm>,
  'getFields' | 'dispatchFields' | 'disabled' | 'setModified'
>
export type MediaTarget = {
  id: string
  slug: string
  relative: string
  rowID?: string
  mediaID: string
}
type Session = {
  chooseMedia: (target: MediaTarget) => void
  form: Form
  page: string
  locale: string
  specs: SectionSpec[]
  select: (id: string) => void
  notify: (message: string) => void
}

export function sectionPath(form: Form, id: string, slug: string) {
  if (id === 'hero' && slug === 'hero') return 'hero'
  const index = form
    .getFields()
    .layout?.rows?.findIndex((row) => row.id === id && row.blockType === slug)
  return index != null && index >= 0 ? 'layout.' + String(index) : null
}

function matchesPage(element: Element, session: Session) {
  const data = element.closest<HTMLElement>('[data-page-id]')?.dataset
  return data?.pageId === session.page && data.pageLocale === session.locale
}

function beginEdit(
  session: Session,
  target: Element,
  id: string,
  spec: SectionSpec,
  signal: AbortSignal,
) {
  const { form, notify } = session
  const field = textTarget(target, spec)
  if (!field) return
  const before = field.element.textContent ?? ''
  function change(after: string, mark?: Mark) {
    const path = sectionPath(form, id, spec.slug)
    return path && field ? resolveEdit(form.getFields(), path, field, before, after, mark) : null
  }
  if (!change(before)) {
    notify('Preview out of sync. Use the fields or wait for the draft to refresh.')
    return
  }
  return editText(field.element, (text, mark) => {
    // A preview refresh, page change or language switch can tear down an active edit.
    if (signal.aborted || !field.element.isConnected || !matchesPage(field.element, session))
      return false
    const update = change(text, mark)
    if (!update || form.disabled) {
      notify('The field changed during editing. Check the current draft.')
      return false
    }
    form.dispatchFields({ type: 'UPDATE', ...update })
    form.setModified(true)
    notify('Updated in Payload')
    return true
  })
}

// Payload replaces sections after autosave. Only the active editor owns these tab stops.
function keyboardTargets(doc: Document, session: Session) {
  const selector = '[data-edit-field],[data-edit-run],[data-edit-media][data-media-id]'
  function refresh() {
    for (const element of doc.querySelectorAll<HTMLElement>(selector)) {
      if (element.matches('[tabindex],[role],[aria-label]') || !matchesPage(element, session))
        continue
      const block = element.closest<HTMLElement>('[data-section-id]')
      const spec = session.specs.find((item) => item.slug === block?.dataset.sectionType)
      if (!spec || !block?.dataset.sectionId) continue
      const media = mediaTarget(element, block.dataset.sectionId, spec)
      if (!media && !textTarget(element, spec)) continue
      element.dataset.builderTarget = ''
      element.tabIndex = 0
      element.setAttribute('role', 'button')
      if (media)
        element.setAttribute(
          'aria-label',
          'Replace image ' + (element.querySelector('img')?.alt || media.relative),
        )
    }
  }
  refresh()
  const observer = new MutationObserver(refresh)
  observer.observe(doc.body, { childList: true, subtree: true })
  function activate(event: KeyboardEvent) {
    if (event.key !== 'Enter' && event.key !== ' ') return
    const element = event.target
    if (!isElement(element) || !element.matches('[data-builder-target]:not([contenteditable])'))
      return
    event.preventDefault()
    event.stopPropagation()
    if (!event.repeat) element.closest<HTMLElement>('[data-builder-target]')?.click()
  }
  doc.addEventListener('keydown', activate, true)
  return () => {
    observer.disconnect()
    doc.removeEventListener('keydown', activate, true)
    for (const element of doc.querySelectorAll('[data-builder-target]')) {
      for (const attr of ['tabindex', 'role', 'aria-label', 'data-builder-target'])
        element.removeAttribute(attr)
    }
  }
}

export function connectCanvas(doc: Document, session: Session) {
  const { form, specs, select, notify } = session
  const removeTargets = keyboardTargets(doc, session)
  const controller = new AbortController()
  const options = { capture: true, signal: controller.signal }
  let finish: (() => void) | undefined
  function click(event: MouseEvent) {
    const target = event.target
    if (!isElement(target)) return
    const element = target
    if (element.closest('[data-builder-toolbar],[contenteditable],[data-schedule-controls]')) return
    const block = element.closest<HTMLElement>('[data-section-id]')
    if (element.closest('a,button,form,summary') || block) {
      event.preventDefault()
      event.stopPropagation()
    }
    if (!block || !matchesPage(block, session)) return
    const id = block.dataset.sectionId
    const spec = specs.find((item) => item.slug === block.dataset.sectionType)
    if (!id || !spec || form.disabled) return
    if (!sectionPath(form, id, spec.slug)) {
      notify('This section is missing in the current language or draft.')
      return
    }
    notify('')
    select(id)
    if (element.closest('summary') && !element.closest('[data-edit-field]')) {
      const details = element.closest('details')
      if (details) details.open = !details.open
    }
    finish?.()
    const media = mediaTarget(element, id, spec)
    if (media) session.chooseMedia(media)
    else finish = beginEdit(session, element, id, spec, controller.signal)
  }
  // Payload's sticky preview can extend below the admin viewport before scrolling.
  const frame = doc.defaultView?.frameElement
  function placeToolbar() {
    if (!frame) return
    const bounds = frame.getBoundingClientRect()
    const scale = bounds.height / (doc.defaultView?.innerHeight ?? 1)
    const clipped = Math.max(0, bounds.bottom - window.innerHeight)
    doc.documentElement.style.setProperty(
      '--builder-inset',
      String(clipped / Math.max(0.1, scale)) + 'px',
    )
  }
  placeToolbar()
  window.addEventListener('scroll', placeToolbar, options)
  window.addEventListener('resize', placeToolbar, options)
  doc.defaultView?.addEventListener('resize', placeToolbar, options)
  doc.addEventListener('click', click, options)
  doc.addEventListener(
    'submit',
    (event) => {
      event.preventDefault()
      event.stopPropagation()
    },
    options,
  )
  return () => {
    doc.documentElement.style.removeProperty('--builder-inset')
    controller.abort()
    finish?.()
    removeTargets()
  }
}
// Elements in the preview belong to a different window and have different constructors.
function isElement(value: EventTarget | null): value is Element {
  return value !== null && 'nodeType' in value && value.nodeType === 1
}

function mediaTarget(element: Element, id: string, spec: SectionSpec): MediaTarget | null {
  const media = element.closest<HTMLElement>('[data-edit-media]')
  const relative = media?.dataset.editMedia
  const mediaID = media?.dataset.mediaId
  if (!relative || !mediaID || !spec.media.includes(relative.replace(/\.\d+\./g, '.*.')))
    return null
  const rowID = media?.closest<HTMLElement>('[data-edit-row]')?.dataset.editRow
  return { id, slug: spec.slug, relative, rowID, mediaID }
}

export function mediaPath(form: Form, target: MediaTarget) {
  const prefix = sectionPath(form, target.id, target.slug)
  if (!prefix) return null
  const fields = form.getFields()
  const [array = '', index] = target.relative.split('.')
  if (
    index &&
    (!target.rowID || fields[prefix + '.' + array]?.rows?.[Number(index)]?.id !== target.rowID)
  )
    return null
  const path = prefix + '.' + target.relative
  const field = fields[path]
  const value: unknown = field?.value
  return field &&
    field.passesCondition !== false &&
    typeof value === 'number' &&
    String(value) === target.mediaID
    ? path
    : null
}
