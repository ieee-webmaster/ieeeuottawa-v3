import type { FormState } from 'payload'
import type { SectionSpec } from '@/blocks/presentation'

import { replaceRun, type Mark } from './richText'
import { IS_BOLD, IS_ITALIC, IS_UNDERLINE } from '@payloadcms/richtext-lexical/lexical'

type Target = {
  element: HTMLElement
  relative: string
  run?: string
}

export function textTarget(element: Element, spec: SectionSpec): Target | null {
  const plain = element.closest<HTMLElement>('[data-edit-field]')
  const field = plain?.dataset.editField
  if (plain && field && spec.text.includes(field.replace(/\.\d+\./g, '.*.'))) {
    return { element: plain, relative: field }
  }
  const rich = element.closest<HTMLElement>('[data-edit-rich]')
  const path = rich?.dataset.editRich
  if (!rich || !path || !spec.rich.includes(path.replace(/\.\d+\./g, '.*.'))) return null
  const wrapper = element.closest<HTMLElement>('[data-edit-run]')
  const run = wrapper?.dataset.editRun
  if (!wrapper || !run) return null
  let leaf = wrapper
  while (leaf.childNodes.length === 1 && leaf.firstElementChild) {
    const child = leaf.querySelector<HTMLElement>(':scope > :is(strong,em,u,span,b,i,code,sub,sup)')
    if (!child) return null
    leaf = child
  }
  return { element: leaf, relative: path, run }
}

export function resolveEdit(
  fields: FormState,
  prefix: string,
  target: Target,
  before: string,
  after: string,
  mark?: Mark,
) {
  const { relative, run, element } = target
  const path = prefix + '.' + relative
  const field = fields[path]
  if (!field || field.passesCondition === false) return null
  const row = element.closest<HTMLElement>('[data-edit-row]')
  const [array = '', index] = relative.split('.')
  if (
    index &&
    (!row?.dataset.editRow ||
      fields[prefix + '.' + array]?.rows?.[Number(index)]?.id !== row.dataset.editRow)
  )
    return null
  const current: unknown = field.value
  if (run === undefined) {
    const fallback =
      element.dataset.editFallback === 'true' &&
      (current == null || (typeof current === 'string' && !current.trim()))
    return current === before || fallback ? { path, value: after } : null
  }
  const value = replaceRun(current, run, before, after, mark)
  return value ? { path, value, initialValue: value } : null
}

function selectionMark(element: HTMLElement, flag: number): Mark | undefined {
  const selection = element.ownerDocument.getSelection()
  if (!selection || selection.rangeCount === 0) return
  const range = selection.getRangeAt(0)
  if (!element.contains(range.commonAncestorContainer)) return
  const prefix = range.cloneRange()
  prefix.selectNodeContents(element)
  prefix.setEnd(range.startContainer, range.startOffset)
  const start = prefix.toString().length
  return { start, end: start + range.toString().length, flag }
}

// Restore React's original Text node after the browser finishes a plaintext edit.
export function editText(element: HTMLElement, commit: (text: string, mark?: Mark) => boolean) {
  const original = element.firstChild
  if (!original || original.nodeType !== 3 || element.childNodes.length !== 1) return
  const before = element.textContent ?? ''
  const controller = new AbortController()
  const options = { signal: controller.signal }
  let cancelled = false
  let mark: Mark | undefined
  const rich = element.closest('[data-edit-run]')
  function format(key: string) {
    const flag = key === 'b' ? IS_BOLD : key === 'i' ? IS_ITALIC : IS_UNDERLINE
    mark = selectionMark(element, flag)
    if (mark && mark.end > mark.start) element.blur()
  }
  if (rich) {
    element.ownerDocument.addEventListener(
      'mousedown',
      (event) => {
        const target = event.target
        if (!target || !('nodeType' in target) || target.nodeType !== 1) return
        const button = element.ownerDocument.querySelectorAll<HTMLElement>('[data-builder-mark]')
        for (const item of button) {
          if (item === target) {
            event.preventDefault()
            format(item.dataset.builderMark ?? '')
          }
        }
      },
      options,
    )
  }
  function finish() {
    if (controller.signal.aborted) return
    controller.abort()
    const text = (
      element.childElementCount === 0 ? (element.textContent ?? '') : element.innerText
    ).replace(/\r\n?/g, '\n')
    element.removeAttribute('contenteditable')
    if (element.hasAttribute('data-builder-target')) element.setAttribute('role', 'button')
    else element.removeAttribute('role')
    const changed = !cancelled && (text !== before || !!mark) && commit(text, mark)
    if (original) {
      original.textContent = changed ? text : before
      element.replaceChildren(original)
    }
  }
  element.contentEditable = 'plaintext-only'
  element.setAttribute('role', 'textbox')
  element.addEventListener('blur', finish, options)
  element.addEventListener(
    'keydown',
    (event) => {
      if (event.isComposing) return
      const key = event.key.toLowerCase()
      if (rich && (event.ctrlKey || event.metaKey) && ['b', 'i', 'u'].includes(key)) {
        event.preventDefault()
        format(key)
        return
      }
      if (event.key === 'Escape' || (event.key === 'Enter' && !event.shiftKey)) {
        event.preventDefault()
        cancelled = event.key === 'Escape'
        element.blur()
        element.closest<HTMLElement>('[data-builder-target]')?.focus({ preventScroll: true })
      }
    },
    options,
  )
  element.focus({ preventScroll: true })
  const selection = element.ownerDocument.getSelection()
  selection?.selectAllChildren(element)
  return finish
}
