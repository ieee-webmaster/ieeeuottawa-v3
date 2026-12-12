'use client'

import {
  useDocumentInfo,
  useListDrawer,
  useForm,
  useLivePreviewContext,
  useLocale,
} from '@payloadcms/ui'
import { PencilLine } from 'lucide-react'
import { useEffect, useState, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { UIFieldClientProps } from 'payload'
import type { Choice, SectionSpec } from '@/blocks/presentation'
import { connectCanvas, mediaPath, type MediaTarget } from './canvas'
import { Starters } from './Starters'
import { Toolbar } from './Toolbar'
import { canvasStyles } from './styles'
import './editor.scss'

type Props = UIFieldClientProps & {
  sections: SectionSpec[]
  heroSpec: SectionSpec
  pageChoices: Choice[]
}

export function VisualEditor(props: Props) {
  const { id } = useDocumentInfo()
  const { code } = useLocale()
  // Selection and an open media drawer belong to one document and one language.
  return <EditorSession key={String(id) + ':' + code} {...props} />
}

function EditorSession({ sections, heroSpec, pageChoices, readOnly }: Props) {
  const form = useForm()
  const [media, setMedia] = useState<MediaTarget | null>(null)
  const [Library, , { openDrawer, closeDrawer }] = useListDrawer({
    collectionSlugs: ['media'],
    selectedCollection: 'media',
  })
  const { id, hasSavePermission } = useDocumentInfo()
  const { code } = useLocale()
  const { iframeRef, isLivePreviewing, setIsLivePreviewing, previewWindowType, url, loadedURL } =
    useLivePreviewContext()
  const cancelScroll = useRef<() => void>(() => {})
  const [enabled, setEnabled] = useState(false)
  const [canvas, setCanvas] = useState<Document | null>(null)
  const [selected, select] = useState('')
  const [message, notify] = useState('')
  const allowed =
    !readOnly && hasSavePermission === true && id != null && !!url && previewWindowType === 'iframe'
  const active = enabled && allowed && isLivePreviewing
  useEffect(() => {
    if (!active) return
    const frame = iframeRef.current
    if (!frame) return
    let disconnect: (() => void) | undefined
    function attach() {
      disconnect?.()
      const doc = frame?.contentDocument
      if (!doc?.body || doc.URL === 'about:blank') {
        setCanvas(null)
        return
      }
      setCanvas(doc)
      disconnect = connectCanvas(doc, {
        form,
        page: String(id),
        locale: code,
        specs: [heroSpec, ...sections],
        chooseMedia(target) {
          setMedia(target)
          openDrawer()
        },
        select,
        notify,
      })
    }
    const ticket = requestAnimationFrame(attach)
    frame.addEventListener('load', attach)
    return () => {
      cancelScroll.current()
      cancelAnimationFrame(ticket)
      frame.removeEventListener('load', attach)
      disconnect?.()
    }
  }, [active, code, form, heroSpec, id, iframeRef, loadedURL, sections, openDrawer])

  function toggle() {
    setEnabled(!active)
    select('')
    setCanvas(null)
    notify('')
    if (!active) setIsLivePreviewing(true)
  }
  if (readOnly || !hasSavePermission) return null
  return (
    <div className="visual-editor">
      <Starters />
      <button type="button" onClick={toggle} disabled={!allowed} aria-pressed={active}>
        <PencilLine size={16} />
        {active ? 'Exit visual editing' : 'Edit visually'}
      </button>
      <span>
        {id == null || !url
          ? 'Save a draft with a slug to start.'
          : previewWindowType !== 'iframe'
            ? 'Use the embedded preview to edit.'
            : active
              ? 'Click text or an image to edit. Enter applies, Esc cancels.'
              : 'Edit this page directly in Live Preview.'}
      </span>
      {active && (
        <Library
          allowCreate={false}
          onSelect={({ doc }) => {
            const path = media && mediaPath(form, media)
            if (path && typeof doc.id === 'number' && !form.disabled) {
              form.dispatchFields({ type: 'UPDATE', path, value: doc.id })
              form.setModified(true)
              notify('Image updated')
            } else notify('This image changed. Select it again.')
            closeDrawer()
            setMedia(null)
          }}
        />
      )}
      {active &&
        canvas?.body &&
        createPortal(
          <>
            <style>
              {canvasStyles +
                '\n[data-section-id="' +
                CSS.escape(selected) +
                '"] {outline: 2px solid #38a3ff; outline-offset:-2px;}'}
            </style>
            <Toolbar
              key={selected}
              selected={selected}
              select={(next, position) => {
                select(next)
                notify('')
                cancelScroll.current()
                if (next) cancelScroll.current = reveal(canvas, next, position)
              }}
              sections={sections}
              heroSpec={heroSpec}
              pageChoices={pageChoices}
              close={toggle}
              message={message}
            />
          </>,
          canvas.body,
        )}
    </div>
  )
}

// A move or insertion has to wait for the saved draft to reach the server-rendered preview.
function reveal(doc: Document, id: string, position?: number) {
  const selector = '[data-section-id="' + CSS.escape(id) + '"]'
  function scroll() {
    const element = doc.querySelector(selector)
    if (!element) return false
    if (
      position != null &&
      doc.querySelectorAll('[data-section-id]:not([data-section-type="hero"])')[position] !==
        element
    )
      return false
    element.scrollIntoView({ block: 'start' })
    return true
  }
  if (scroll()) return () => {}
  const observer = new MutationObserver(() => {
    if (scroll()) stop()
  })
  const timer = window.setTimeout(stop, 8000)
  function stop() {
    observer.disconnect()
    window.clearTimeout(timer)
  }
  observer.observe(doc.body, { childList: true, subtree: true })
  return stop
}
