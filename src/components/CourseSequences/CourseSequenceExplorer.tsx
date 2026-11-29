'use client'

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { Check, CheckCheck, ExternalLink, RotateCcw, Search, X } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { COURSES, type CourseId } from '@/data/course-sequences/courses'
import {
  analyzeFocus,
  ELG_STREAM_ORDER,
  ELG_STREAMS,
  evaluateCourseReadiness,
  MODIFIER_ORDER,
  PROGRAM_BASES,
  PROGRAM_MODIFIERS,
  PROGRAM_ORDER,
  resolveEffectiveEdges,
  resolveProgram,
  SLOT_SUBSTITUTE_GROUPS,
} from '@/data/course-sequences/programs'
import type {
  ElgStreamId,
  ProgramBaseId,
  ProgramModifierId,
  ResolvedEdge,
  ResolvedSlot,
  SubjectCode,
} from '@/data/course-sequences/types'
import type { Locale } from '@/i18n/routing'
import { cn } from '@/utilities/ui'
import { CourseInspector, ElectiveInspector } from './CourseInspector'
import { computeRoutedEdges, type NodeBox, type RoutedEdge } from './routeEdges'

const STORAGE_KEY = 'ieee-uottawa:completed-courses:v2'
const EMPTY_STORAGE_SNAPSHOT = '{}'

type PerProgramProgress = Partial<Record<ProgramBaseId, string[]>>

interface ProgramStorageDelta {
  reset: boolean
  added: Set<string>
  removed: Set<string>
}

interface ProgramProgressMutation {
  reset?: boolean
  add?: readonly string[]
  remove?: readonly string[]
}

const storageListeners = new Set<() => void>()
let memoryStorageFallback = EMPTY_STORAGE_SNAPSHOT
let storageWriteFailed = false
const pendingDeltas = new Map<ProgramBaseId, ProgramStorageDelta>()
let pendingVersion = 0
let cachedMergedPersisted = ''
let cachedMergedVersion = -1
let cachedMergedResult = EMPTY_STORAGE_SNAPSHOT

const EXCLUSIVE_SIBLINGS_BY_KEY = new Map<string, string[]>()
for (const group of SLOT_SUBSTITUTE_GROUPS) {
  for (const id of group) {
    const existing = EXCLUSIVE_SIBLINGS_BY_KEY.get(id) ?? []
    for (const other of group) {
      if (other !== id && !existing.includes(other)) existing.push(other)
    }
    EXCLUSIVE_SIBLINGS_BY_KEY.set(id, existing)
  }
}

/** Ensures no mutually exclusive substitute pair (e.g. PHY1124 & PHY1331) coexists in a completion list. */
function normalizeExclusiveList(list: readonly string[]): string[] {
  const result: string[] = []
  for (const key of list) {
    const siblings = EXCLUSIVE_SIBLINGS_BY_KEY.get(key)
    if (siblings) {
      for (const sib of siblings) {
        const idx = result.indexOf(sib)
        if (idx !== -1) result.splice(idx, 1)
      }
    }
    if (!result.includes(key)) result.push(key)
  }
  return result
}

function readPersistedStorageRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? EMPTY_STORAGE_SNAPSHOT
  } catch {
    return null
  }
}

function applyDeltaToList(
  baseList: readonly string[] | undefined,
  delta: ProgramStorageDelta,
): string[] {
  const next = delta.reset ? new Set<string>() : new Set<string>(baseList ?? [])
  for (const key of delta.removed) next.delete(key)
  for (const key of delta.added) {
    const siblings = EXCLUSIVE_SIBLINGS_BY_KEY.get(key)
    if (siblings) {
      for (const sib of siblings) next.delete(sib)
    }
    next.add(key)
  }
  return normalizeExclusiveList(Array.from(next))
}

function accumulateDelta(
  existing: ProgramStorageDelta | undefined,
  mutation: ProgramProgressMutation,
): ProgramStorageDelta {
  const next: ProgramStorageDelta =
    mutation.reset || !existing
      ? {
          reset: Boolean(mutation.reset),
          added: new Set<string>(),
          removed: new Set<string>(),
        }
      : {
          reset: existing.reset,
          added: new Set<string>(existing.added),
          removed: new Set<string>(existing.removed),
        }

  for (const key of mutation.remove ?? []) {
    next.added.delete(key)
    if (!next.reset) next.removed.add(key)
  }
  for (const key of mutation.add ?? []) {
    next.removed.delete(key)
    const siblings = EXCLUSIVE_SIBLINGS_BY_KEY.get(key)
    if (siblings) {
      for (const sib of siblings) {
        next.added.delete(sib)
        if (!next.reset) next.removed.add(sib)
      }
    }
    next.added.add(key)
  }
  return next
}

function mergeRecordWithDeltas(
  baseRaw: string,
  deltas: ReadonlyMap<ProgramBaseId, ProgramStorageDelta>,
): string {
  if (deltas.size === 0) return baseRaw
  const base = parseProgressRecord(baseRaw)
  const merged: PerProgramProgress = { ...base }
  for (const [progId, delta] of deltas.entries()) {
    merged[progId] = applyDeltaToList(base[progId], delta)
  }
  return JSON.stringify(merged)
}

function subscribeCompletedStorage(callback: () => void) {
  storageListeners.add(callback)
  const onStorage = (e: StorageEvent) => {
    // Ignore events from other storage areas (e.g. sessionStorage)
    if (e.storageArea && e.storageArea !== window.localStorage) return
    if (e.key !== null && e.key !== STORAGE_KEY) return
    callback()
  }
  const onFocus = () => {
    if (storageWriteFailed) retryStoredProgressSave()
  }
  window.addEventListener('storage', onStorage)
  window.addEventListener('focus', onFocus)
  return () => {
    storageListeners.delete(callback)
    window.removeEventListener('storage', onStorage)
    window.removeEventListener('focus', onFocus)
  }
}

function getCompletedStorageSnapshot(): string {
  const persistedRaw = readPersistedStorageRaw()
  if (persistedRaw === null) {
    return memoryStorageFallback
  }
  if (!storageWriteFailed || pendingDeltas.size === 0) {
    return persistedRaw
  }
  if (persistedRaw === cachedMergedPersisted && pendingVersion === cachedMergedVersion) {
    return cachedMergedResult
  }
  cachedMergedPersisted = persistedRaw
  cachedMergedVersion = pendingVersion
  cachedMergedResult = mergeRecordWithDeltas(persistedRaw, pendingDeltas)
  return cachedMergedResult
}

function getServerCompletedSnapshot(): string {
  return EMPTY_STORAGE_SNAPSHOT
}

function getStorageWriteFailedSnapshot(): boolean {
  return storageWriteFailed
}

function getServerStorageWriteFailedSnapshot(): boolean {
  return false
}

function parseProgressRecord(raw: string): PerProgramProgress {
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    const out: PerProgramProgress = {}
    const entries = new Map<string, unknown>(Object.entries(parsed))
    for (const progId of PROGRAM_ORDER) {
      const val = entries.get(progId)
      if (Array.isArray(val)) {
        out[progId] = normalizeExclusiveList(val.filter((v): v is string => typeof v === 'string'))
      }
    }
    return out
  } catch {
    return {}
  }
}

function mutateProgramCompleted(progId: ProgramBaseId, mutation: ProgramProgressMutation) {
  // Accumulate per-course deltas so same-program edits from other tabs merge losslessly on recovery
  const nextDeltas = new Map(pendingDeltas)
  const nextDelta = accumulateDelta(nextDeltas.get(progId), mutation)
  nextDeltas.set(progId, nextDelta)

  const persistedRaw = readPersistedStorageRaw()
  const serialized =
    persistedRaw !== null
      ? mergeRecordWithDeltas(persistedRaw, nextDeltas)
      : (() => {
          const fallback = parseProgressRecord(memoryStorageFallback)
          fallback[progId] = applyDeltaToList(
            fallback[progId],
            accumulateDelta(undefined, mutation),
          )
          return JSON.stringify(fallback)
        })()

  try {
    window.localStorage.setItem(STORAGE_KEY, serialized)
    storageWriteFailed = false
    pendingDeltas.clear()
    pendingVersion++
    memoryStorageFallback = serialized
  } catch {
    storageWriteFailed = true
    pendingDeltas.set(progId, nextDelta)
    pendingVersion++
    memoryStorageFallback = serialized
  }
  for (const listener of storageListeners) listener()
}

function retryStoredProgressSave(): boolean {
  if (!storageWriteFailed) return true
  const persistedRaw = readPersistedStorageRaw()
  const serialized =
    persistedRaw !== null
      ? mergeRecordWithDeltas(persistedRaw, pendingDeltas)
      : memoryStorageFallback
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized)
    storageWriteFailed = false
    pendingDeltas.clear()
    pendingVersion++
    memoryStorageFallback = serialized
    for (const listener of storageListeners) listener()
    return true
  } catch {
    // Storage is still unavailable; keep pending deltas and warning active
    return false
  }
}

function getDisciplineTopRail(subject: SubjectCode): string {
  switch (subject) {
    case 'SEG':
    case 'CEG':
    case 'ELG':
    case 'SED':
    case 'CHG':
    case 'CVG':
    case 'MCG':
      return 'border-t-2 border-t-primary'
    case 'ITI':
    case 'CSI':
      return 'border-t-2 border-t-[hsl(var(--brand-blue))]'
    case 'MAT':
    case 'STA':
    case 'PHY':
    case 'CHM':
    case 'EVS':
    case 'ANP':
      return 'border-t-2 border-t-foreground/35'
    case 'ADM':
    case 'GNG':
    case 'ENG':
    case 'HIS':
    case 'PHI':
    case 'ECO':
      return 'border-t-2 border-t-[hsl(var(--brand-garnet))]'
  }
}

function parseProgramParam(raw: string | null): ProgramBaseId | null {
  return PROGRAM_ORDER.find((id) => id === raw) ?? null
}

function parseStreamParam(raw: string | null): ElgStreamId | null {
  return ELG_STREAM_ORDER.find((id) => id === raw) ?? null
}

function parseOptionsParam(raw: string | null, base: ProgramBaseId): ProgramModifierId[] {
  if (!raw) return []
  const parts = new Set(raw.split(','))
  return MODIFIER_ORDER.filter(
    (id) => parts.has(id) && PROGRAM_MODIFIERS[id].compatibleWith.includes(base),
  )
}

interface CourseSequenceExplorerProps {
  locale: Locale
}

export const CourseSequenceExplorer: React.FC<CourseSequenceExplorerProps> = ({ locale }) => {
  const t = useTranslations('sequences')

  const [baseId, setBaseId] = useState<ProgramBaseId>('seg')
  const [activeModifiers, setActiveModifiers] = useState<ProgramModifierId[]>([])
  const [elgStream, setElgStream] = useState<ElgStreamId>('T')
  const [mobileYear, setMobileYear] = useState<number>(1)
  const [isNarrowViewport, setIsNarrowViewport] = useState(false)
  const [hoveredCourseId, setHoveredCourseId] = useState<CourseId | null>(null)
  const [selectedCourseId, setSelectedCourseId] = useState<CourseId | null>(null)
  const [selectedElectiveKey, setSelectedElectiveKey] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [svgSize, setSvgSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 })
  const [routedEdges, setRoutedEdges] = useState<RoutedEdge[]>([])
  const [urlHydrated, setUrlHydrated] = useState(false)

  const progressRaw = useSyncExternalStore(
    subscribeCompletedStorage,
    getCompletedStorageSnapshot,
    getServerCompletedSnapshot,
  )
  const isStorageWriteFailed = useSyncExternalStore(
    subscribeCompletedStorage,
    getStorageWriteFailedSnapshot,
    getServerStorageWriteFailedSnapshot,
  )

  const completed = useMemo(() => {
    const record = parseProgressRecord(progressRaw)
    return new Set<string>(record[baseId] ?? [])
  }, [progressRaw, baseId])

  const graphRef = useRef<HTMLDivElement | null>(null)
  const graphContentRef = useRef<HTMLDivElement | null>(null)
  const backgroundWrapperRef = useRef<HTMLDivElement | null>(null)
  const desktopInspectorRef = useRef<HTMLDivElement | null>(null)
  const mobileDialogRef = useRef<HTMLDialogElement | null>(null)
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const clearSearchBtnRef = useRef<HTMLButtonElement | null>(null)
  const pointerDownInGraphRef = useRef(false)
  const headerRetryFocusedRef = useRef(false)

  useEffect(() => {
    const clearPointerFlag = () => {
      pointerDownInGraphRef.current = false
    }
    window.addEventListener('pointerup', clearPointerFlag, true)
    window.addEventListener('pointercancel', clearPointerFlag, true)
    window.addEventListener('keydown', clearPointerFlag, true)
    return () => {
      window.removeEventListener('pointerup', clearPointerFlag, true)
      window.removeEventListener('pointercancel', clearPointerFlag, true)
      window.removeEventListener('keydown', clearPointerFlag, true)
    }
  }, [])

  useEffect(() => {
    if (!isStorageWriteFailed && headerRetryFocusedRef.current) {
      headerRetryFocusedRef.current = false
      searchInputRef.current?.focus()
    }
  }, [isStorageWriteFailed])
  const desktopSlotRefs = useRef<
    Map<string, { el: HTMLDivElement; row: number; isCourse: boolean }>
  >(new Map())
  const mobileSlotRefs = useRef<Map<string, HTMLDivElement>>(new Map())
  const openerButtonRef = useRef<HTMLButtonElement | null>(null)

  // Track narrow (< 1024px) viewport for modal inspector semantics
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const mq = window.matchMedia('(max-width: 1023px)')
    const sync = () => setIsNarrowViewport(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  // Hydrate program/options/stream from URL query once on mount (filtered by compatibility)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const p = parseProgramParam(params.get('program')) ?? 'seg'
    const opts = parseOptionsParam(params.get('options'), p)
    const st = parseStreamParam(params.get('stream'))
    queueMicrotask(() => {
      setBaseId(p)
      setActiveModifiers(opts)
      if (st) setElgStream(st)
      setUrlHydrated(true)
    })
  }, [])

  const program = useMemo(
    () => resolveProgram(baseId, activeModifiers, elgStream, locale),
    [baseId, activeModifiers, elgStream, locale],
  )

  // Sync active program/options/stream to URL
  useEffect(() => {
    if (!urlHydrated) return
    const params = new URLSearchParams(window.location.search)
    params.set('program', baseId)
    const compatActive = activeModifiers.filter((id) =>
      PROGRAM_MODIFIERS[id].compatibleWith.includes(baseId),
    )
    if (compatActive.length > 0) params.set('options', compatActive.join(','))
    else params.delete('options')
    if (baseId === 'elg') params.set('stream', elgStream)
    else params.delete('stream')

    const query = params.toString()
    const nextUrl = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`
    window.history.replaceState(null, '', nextUrl)
  }, [urlHydrated, baseId, activeModifiers, elgStream])

  const compatibleModifiers = useMemo(
    () =>
      MODIFIER_ORDER.map((id) => PROGRAM_MODIFIERS[id]).filter((mod) =>
        mod.compatibleWith.includes(baseId),
      ),
    [baseId],
  )

  const availableYears = useMemo(() => {
    const years: number[] = []
    for (const term of program.terms) {
      if (!years.includes(term.year)) years.push(term.year)
    }
    return years
  }, [program.terms])

  const activeMobileYear = availableYears.includes(mobileYear)
    ? mobileYear
    : (availableYears[0] ?? 1)

  const closeInspector = useCallback(() => {
    setSelectedCourseId(null)
    setSelectedElectiveKey(null)
    setHoveredCourseId(null)
    const opener = openerButtonRef.current
    if (opener && opener.isConnected) {
      queueMicrotask(() => opener.focus())
    }
  }, [])

  const isInspectorOpen = Boolean(selectedCourseId || selectedElectiveKey)
  const isModalOpen = Boolean(isInspectorOpen && isNarrowViewport)

  // Isolate the entire page (including site header/footer) and lock scroll while the mobile/tablet dialog is open
  useEffect(() => {
    const el = backgroundWrapperRef.current
    const dialog = mobileDialogRef.current
    if (isModalOpen) {
      el?.setAttribute('inert', '')
      el?.setAttribute('aria-hidden', 'true')
      const savedScrollY = window.scrollY
      const prevBodyStyle = {
        overflow: document.body.style.overflow,
        position: document.body.style.position,
        top: document.body.style.top,
        left: document.body.style.left,
        right: document.body.style.right,
      }
      const prevHtmlOverflow = document.documentElement.style.overflow
      document.documentElement.style.overflow = 'hidden'
      document.body.style.overflow = 'hidden'
      document.body.style.position = 'fixed'
      document.body.style.top = `-${savedScrollY}px`
      document.body.style.left = '0'
      document.body.style.right = '0'
      if (dialog && typeof dialog.showModal === 'function' && !dialog.open) {
        try {
          dialog.showModal()
        } catch {
          // Ignore if already open in synthetic DOM environments
        }
      }
      return () => {
        el?.removeAttribute('inert')
        el?.removeAttribute('aria-hidden')
        document.documentElement.style.overflow = prevHtmlOverflow
        document.body.style.overflow = prevBodyStyle.overflow
        document.body.style.position = prevBodyStyle.position
        document.body.style.top = prevBodyStyle.top
        document.body.style.left = prevBodyStyle.left
        document.body.style.right = prevBodyStyle.right
        if (typeof window.scrollTo === 'function') {
          window.scrollTo(0, savedScrollY)
        }
        if (dialog && dialog.open && typeof dialog.close === 'function') {
          dialog.close()
        }
      }
    }
    el?.removeAttribute('inert')
    el?.removeAttribute('aria-hidden')
    if (dialog && dialog.open && typeof dialog.close === 'function') {
      dialog.close()
    }
  }, [isModalOpen])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const active = document.activeElement
        const inSearch = active === searchInputRef.current || active === clearSearchBtnRef.current
        if (searchQuery && inSearch) {
          const wasClearFocused = active === clearSearchBtnRef.current
          setSearchQuery('')
          if (wasClearFocused) searchInputRef.current?.focus()
        } else if (isInspectorOpen) {
          closeInspector()
        } else if (searchQuery) {
          setSearchQuery('')
        }
      } else if (e.key === '/') {
        if (isModalOpen) return
        const active = document.activeElement
        const tag = active?.tagName
        const isEditable =
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          (active instanceof HTMLElement && active.isContentEditable)
        if (!isEditable) {
          e.preventDefault()
          searchInputRef.current?.focus()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isInspectorOpen, searchQuery, closeInspector, isModalOpen])

  const handleSelectProgram = (nextBase: ProgramBaseId) => {
    setBaseId(nextBase)
    setMobileYear(1)
    setHoveredCourseId(null)
    setSelectedCourseId(null)
    setSelectedElectiveKey(null)
    setActiveModifiers((prev) =>
      prev.filter((modId) => PROGRAM_MODIFIERS[modId].compatibleWith.includes(nextBase)),
    )
  }

  const toggleModifier = (modId: ProgramModifierId) => {
    const nextMods = activeModifiers.includes(modId)
      ? activeModifiers.filter((id) => id !== modId)
      : [...activeModifiers, modId]
    const nextResolved = resolveProgram(baseId, nextMods, elgStream, locale)
    setActiveModifiers(nextMods)
    setHoveredCourseId(null)
    if (selectedCourseId && !nextResolved.courseIds.has(selectedCourseId)) {
      setSelectedCourseId(null)
    }
    if (selectedElectiveKey && !nextResolved.trackableKeys.has(selectedElectiveKey)) {
      setSelectedElectiveKey(null)
    }
  }

  const handleSelectStream = (nextStream: ElgStreamId) => {
    const nextResolved = resolveProgram(baseId, activeModifiers, nextStream, locale)
    setElgStream(nextStream)
    setHoveredCourseId(null)
    if (selectedCourseId && !nextResolved.courseIds.has(selectedCourseId)) {
      setSelectedCourseId(null)
    }
    if (selectedElectiveKey && !nextResolved.trackableKeys.has(selectedElectiveKey)) {
      setSelectedElectiveKey(null)
    }
  }

  const toggleComplete = useCallback(
    (key: string) => {
      if (completed.has(key)) mutateProgramCompleted(baseId, { remove: [key] })
      else mutateProgramCompleted(baseId, { add: [key] })
    },
    [completed, baseId],
  )

  const toggleSlotVariant = useCallback(
    (_primaryId: CourseId, chosenId: CourseId, allIds: readonly CourseId[]) => {
      const wasActive = completed.has(chosenId)
      mutateProgramCompleted(baseId, {
        remove: allIds,
        ...(wasActive ? {} : { add: [chosenId] }),
      })
    },
    [completed, baseId],
  )

  const selectChoiceCourse = useCallback(
    (slotKey: string, chosenId: CourseId, allIds: readonly CourseId[]) => {
      const wasActive = completed.has(chosenId)
      mutateProgramCompleted(baseId, {
        remove: [slotKey, ...allIds],
        ...(wasActive ? {} : { add: [chosenId] }),
      })
    },
    [completed, baseId],
  )

  const isSlotCompleted = useCallback(
    (slot: ResolvedSlot<CourseId>): boolean => {
      if (completed.has(slot.key)) return true
      if (slot.kind === 'course' && slot.substitutes) {
        return slot.substitutes.some((subId) => completed.has(subId))
      }
      if (slot.kind === 'elective' && slot.elective.choiceCourseIds) {
        return slot.elective.choiceCourseIds.some((id) => completed.has(id))
      }
      return false
    },
    [completed],
  )

  const toggleElectiveComplete = useCallback(
    (slot: Extract<ResolvedSlot<CourseId>, { kind: 'elective' }>) => {
      const choiceIds = slot.elective.choiceCourseIds
      if (choiceIds && choiceIds.length > 0) {
        const wasDone = completed.has(slot.key) || choiceIds.some((id) => completed.has(id))
        mutateProgramCompleted(baseId, {
          remove: [slot.key, ...choiceIds],
          // Record generic slot completion without fabricating a specific course choice
          ...(wasDone ? {} : { add: [slot.key] }),
        })
        return
      }
      toggleComplete(slot.key)
    },
    [completed, baseId, toggleComplete],
  )

  const toggleTermComplete = useCallback(
    (termSlots: readonly ResolvedSlot<CourseId>[]) => {
      if (termSlots.length === 0) return
      const allDone = termSlots.every((slot) => isSlotCompleted(slot))
      const toAdd: string[] = []
      const toRemove: string[] = []
      for (const slot of termSlots) {
        if (allDone) {
          toRemove.push(slot.key)
          if (slot.kind === 'course' && slot.substitutes) {
            toRemove.push(...slot.substitutes)
          }
          if (slot.kind === 'elective' && slot.elective.choiceCourseIds) {
            toRemove.push(...slot.elective.choiceCourseIds)
          }
        } else if (!isSlotCompleted(slot)) {
          if (slot.kind === 'course' && slot.substitutes) {
            toRemove.push(...slot.substitutes)
          }
          toAdd.push(slot.key)
        }
      }
      mutateProgramCompleted(baseId, { add: toAdd, remove: toRemove })
    },
    [baseId, isSlotCompleted],
  )

  // Strictly scoped to this base program's isolated storage bucket
  const resetCurrentProgramProgress = () => {
    mutateProgramCompleted(baseId, { reset: true })
  }

  const effectiveEdges = useMemo(
    () => resolveEffectiveEdges(program, completed),
    [program, completed],
  )

  const focusedCourseId = hoveredCourseId ?? selectedCourseId
  const focus = useMemo(
    () => (focusedCourseId ? analyzeFocus(focusedCourseId, effectiveEdges) : null),
    [focusedCourseId, effectiveEdges],
  )

  const selectedFocus = useMemo(() => {
    if (!selectedCourseId) return null
    if (selectedCourseId === focusedCourseId) return focus
    return analyzeFocus(selectedCourseId, effectiveEdges)
  }, [selectedCourseId, focusedCourseId, focus, effectiveEdges])

  const completedCreditsInProgram = useMemo(() => {
    let credits = 0
    for (const term of program.terms) {
      for (const slot of term.slots) {
        if (isSlotCompleted(slot)) {
          credits += slot.kind === 'course' ? slot.course.credits : slot.elective.credits
        }
      }
    }
    for (const m of program.milestones) {
      if (!m.optional && m.credits > 0 && completed.has(m.id)) {
        credits += m.credits
      }
    }
    return credits
  }, [completed, program, isSlotCompleted])

  const hasAnyProgress = completed.size > 0

  // Bilingual search across EN/FR codes, compact codes (EVS1101, HIS2129), titles, substitutes, choice codes, and slot notes
  const normalizedQuery = searchQuery.trim().toLowerCase()
  const matchingKeys = useMemo(() => {
    if (!normalizedQuery) return null
    const compactQuery = normalizedQuery.replace(/\s+/g, '')
    const matched = new Set<string>()
    for (const term of program.terms) {
      for (const slot of term.slots) {
        if (slot.kind === 'course') {
          const course = slot.course
          const noteTokens = slot.note
            ? [
                slot.note.en,
                slot.note.fr,
                slot.note.en.replace(/\s+/g, ''),
                slot.note.fr.replace(/\s+/g, ''),
              ]
            : []
          const subTokens = slot.substitutes
            ? slot.substitutes.flatMap((subId) => {
                const sub = COURSES[subId]
                return [
                  sub.code.en,
                  sub.code.fr,
                  sub.code.en.replace(/\s+/g, ''),
                  sub.code.fr.replace(/\s+/g, ''),
                  sub.title.en,
                  sub.title.fr,
                ]
              })
            : []
          const haystack = [
            course.code.en,
            course.code.fr,
            course.code.en.replace(/\s+/g, ''),
            course.code.fr.replace(/\s+/g, ''),
            course.title.en,
            course.title.fr,
            ...noteTokens,
            ...subTokens,
          ]
            .join(' ')
            .toLowerCase()
          if (haystack.includes(normalizedQuery) || haystack.includes(compactQuery)) {
            matched.add(slot.key)
          }
        } else {
          const choices = slot.elective.choiceCodes
            ? slot.elective.choiceCodes.flatMap((ch) => [
                ch.en,
                ch.fr,
                ch.en.replace(/\s+/g, ''),
                ch.fr.replace(/\s+/g, ''),
              ])
            : []
          const eligibleTokens = slot.elective.eligibleCodes
            ? slot.elective.eligibleCodes.flatMap((code) => [
                code.en,
                code.fr,
                code.en.replace(/\s+/g, ''),
                code.fr.replace(/\s+/g, ''),
              ])
            : []
          // When structured eligibleCodes are defined, index them directly rather than exclusion prose in notes
          const noteTokens =
            !slot.elective.eligibleCodes && slot.elective.note
              ? [
                  slot.elective.note.en,
                  slot.elective.note.fr,
                  slot.elective.note.en.replace(/\s+/g, ''),
                  slot.elective.note.fr.replace(/\s+/g, ''),
                ]
              : []
          const haystack = [
            slot.elective.label.en,
            slot.elective.label.fr,
            slot.elective.label.en.replace(/\s+/g, ''),
            slot.elective.label.fr.replace(/\s+/g, ''),
            ...choices,
            ...eligibleTokens,
            ...noteTokens,
          ]
            .join(' ')
            .toLowerCase()
          if (haystack.includes(normalizedQuery) || haystack.includes(compactQuery)) {
            matched.add(slot.key)
          }
        }
      }
    }
    return matched
  }, [normalizedQuery, program.terms])

  const recomputeEdges = useCallback(() => {
    const graph = graphRef.current
    const content = graphContentRef.current
    if (!graph || !content) return

    const graphRect = graph.getBoundingClientRect()
    if (graphRect.width === 0) return

    const courseBoxes = new Map<string, NodeBox>()
    const allObstacleBoxes: NodeBox[] = []

    for (const [key, entry] of desktopSlotRefs.current.entries()) {
      if (!entry.el.isConnected) continue
      const r = entry.el.getBoundingClientRect()
      if (r.width === 0 || r.height === 0) continue
      const left = r.left - graphRect.left
      const top = r.top - graphRect.top
      const box: NodeBox = {
        id: key,
        row: entry.row,
        left,
        right: left + r.width,
        top,
        bottom: top + r.height,
        centerX: left + r.width / 2,
        centerY: top + r.height / 2,
      }
      allObstacleBoxes.push(box)
      courseBoxes.set(key, box)
    }

    const routed = computeRoutedEdges(effectiveEdges, courseBoxes, allObstacleBoxes)
    // Measure content container independently of SVG overlays so width never sticks on program switches
    setSvgSize({ width: content.offsetWidth, height: content.offsetHeight })
    setRoutedEdges(routed)
  }, [effectiveEdges])

  useLayoutEffect(() => {
    recomputeEdges()
    const content = graphContentRef.current
    if (!content || typeof ResizeObserver === 'undefined') return
    let rafId = 0
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(() => recomputeEdges())
    })
    ro.observe(content)
    return () => {
      cancelAnimationFrame(rafId)
      ro.disconnect()
    }
  }, [recomputeEdges])

  const registerDesktopSlotRef = useCallback(
    (key: string, row: number, isCourse: boolean, el: HTMLDivElement | null) => {
      if (el) desktopSlotRefs.current.set(key, { el, row, isCourse })
      else desktopSlotRefs.current.delete(key)
    },
    [],
  )

  const registerMobileSlotRef = useCallback(
    (key: string, _row: number, _isCourse: boolean, el: HTMLDivElement | null) => {
      if (el) mobileSlotRefs.current.set(key, el)
      else mobileSlotRefs.current.delete(key)
    },
    [],
  )

  const handleSelectCourse = useCallback(
    (courseId: CourseId, triggerEl?: HTMLButtonElement | null) => {
      if (triggerEl) openerButtonRef.current = triggerEl
      setSelectedElectiveKey(null)
      setSelectedCourseId((prev) => (prev === courseId ? null : courseId))
      setHoveredCourseId(null)
    },
    [],
  )

  const handleSelectElective = useCallback(
    (slotKey: string, triggerEl?: HTMLButtonElement | null) => {
      if (triggerEl) openerButtonRef.current = triggerEl
      setSelectedCourseId(null)
      setHoveredCourseId(null)
      setSelectedElectiveKey((prev) => (prev === slotKey ? null : slotKey))
    },
    [],
  )

  const jumpToCourse = useCallback(
    (courseId: CourseId) => {
      setSelectedElectiveKey(null)
      setSelectedCourseId(courseId)
      setHoveredCourseId(null)

      // On narrow screens, switch mobile year tab to the target course's year and scroll its visible card
      if (isNarrowViewport) {
        const termIdx = program.termIndexByCourse.get(courseId)
        const targetTerm = termIdx !== undefined ? program.terms[termIdx] : undefined
        if (targetTerm) {
          setMobileYear(targetTerm.year)
        }
        requestAnimationFrame(() => {
          const mobileEl = mobileSlotRefs.current.get(courseId)
          if (mobileEl) {
            mobileEl.scrollIntoView?.({ behavior: 'smooth', block: 'center', inline: 'nearest' })
            const btn = mobileEl.querySelector<HTMLButtonElement>('button[aria-expanded]')
            if (btn) openerButtonRef.current = btn
          }
        })
        return
      }

      const entry = desktopSlotRefs.current.get(courseId)
      if (entry) {
        entry.el.scrollIntoView?.({ behavior: 'smooth', block: 'center', inline: 'nearest' })
        const btn = entry.el.querySelector<HTMLButtonElement>('button[aria-expanded]')
        if (btn) openerButtonRef.current = btn
      }
    },
    [isNarrowViewport, program],
  )

  const jumpToElective = useCallback(
    (slotKey: string) => {
      setSelectedCourseId(null)
      setSelectedElectiveKey(slotKey)
      setHoveredCourseId(null)

      if (isNarrowViewport) {
        const targetTerm = program.terms.find((term) => term.slots.some((s) => s.key === slotKey))
        if (targetTerm) setMobileYear(targetTerm.year)
        requestAnimationFrame(() => {
          const mobileEl = mobileSlotRefs.current.get(slotKey)
          if (mobileEl) {
            mobileEl.scrollIntoView?.({ behavior: 'smooth', block: 'center', inline: 'nearest' })
            const btn = mobileEl.querySelector<HTMLButtonElement>('button[aria-expanded]')
            if (btn) openerButtonRef.current = btn
          }
        })
        return
      }

      const entry = desktopSlotRefs.current.get(slotKey)
      if (entry) {
        entry.el.scrollIntoView?.({ behavior: 'smooth', block: 'center', inline: 'nearest' })
        const btn = entry.el.querySelector<HTMLButtonElement>('button[aria-expanded]')
        if (btn) openerButtonRef.current = btn
      }
    },
    [isNarrowViewport, program],
  )

  const selectedCourse = selectedCourseId ? COURSES[selectedCourseId] : undefined
  let selectedSlotNote: string | undefined
  let selectedSlotSubstitutes: readonly CourseId[] | undefined
  if (selectedCourseId) {
    for (const term of program.terms) {
      for (const slot of term.slots) {
        if (slot.kind === 'course' && slot.courseId === selectedCourseId) {
          selectedSlotNote = slot.note?.[locale]
          selectedSlotSubstitutes = slot.substitutes
          break
        }
      }
      if (selectedSlotNote !== undefined || selectedSlotSubstitutes !== undefined) break
    }
  }

  let selectedElectiveSlot: Extract<ResolvedSlot<CourseId>, { kind: 'elective' }> | undefined
  if (selectedElectiveKey) {
    for (const term of program.terms) {
      for (const slot of term.slots) {
        if (slot.kind === 'elective' && slot.key === selectedElectiveKey) {
          selectedElectiveSlot = slot
          break
        }
      }
      if (selectedElectiveSlot) break
    }
  }

  const { backgroundEdges, foregroundEdges } = useMemo(() => {
    const bg: RoutedEdge[] = []
    const fg: RoutedEdge[] = []
    for (const item of routedEdges) {
      if (focus && focus.activeEdgeIds.has(item.edge.id)) {
        fg.push(item)
      } else {
        bg.push(item)
      }
    }
    return { backgroundEdges: bg, foregroundEdges: fg }
  }, [routedEdges, focus])

  const getEdgeVisualState = (edge: ResolvedEdge<CourseId>) => {
    if (!focusedCourseId || !focus) {
      return { tier: 'idle' as const, opacity: 0.44, strokeWidth: 1.15 }
    }
    if (!focus.activeEdgeIds.has(edge.id)) {
      return { tier: 'dim' as const, opacity: 0.04, strokeWidth: 1 }
    }
    if (edge.kind === 'coreq') {
      return { tier: 'coreq' as const, opacity: 0.9, strokeWidth: 1.75 }
    }
    if (edge.to === focusedCourseId && focus.directPrereqs.has(edge.from)) {
      return { tier: 'prereq-direct' as const, opacity: 1, strokeWidth: 2.25 }
    }
    if (focus.directPrereqs.has(edge.to) || focus.transitivePrereqs.has(edge.to)) {
      return { tier: 'prereq-transitive' as const, opacity: 0.68, strokeWidth: 1.5 }
    }
    if (edge.from === focusedCourseId && focus.directUnlocks.has(edge.to)) {
      return { tier: 'unlock-direct' as const, opacity: 1, strokeWidth: 2.25 }
    }
    return { tier: 'unlock-transitive' as const, opacity: 0.68, strokeWidth: 1.5 }
  }

  const seasonLabel = (season: 'F' | 'W' | 'S') =>
    season === 'F' ? t('seasonF') : season === 'W' ? t('seasonW') : t('seasonS')

  const activeProgramFullTitle = useMemo(() => {
    const parts = [program.base.name[locale]]
    for (const mod of program.activeModifiers) {
      parts.push(mod.label[locale])
    }
    if (program.activeStream) {
      parts.push(`[${program.activeStream.code}] ${program.activeStream.name[locale]}`)
    }
    return parts.join(', ')
  }, [program, locale])

  const maxSlotsInRow = useMemo(
    () => program.terms.reduce((max, term) => Math.max(max, term.slots.length), 0),
    [program.terms],
  )

  const coreProgramIds = useMemo(
    () => PROGRAM_ORDER.filter((id) => PROGRAM_BASES[id].category === 'core'),
    [],
  )
  const compTechProgramIds = useMemo(
    () => PROGRAM_ORDER.filter((id) => PROGRAM_BASES[id].category === 'comptech'),
    [],
  )

  // On mobile/tablet (< 1024px), show all terms when searching, otherwise show selected year's terms
  const mobileTerms = useMemo(() => {
    if (matchingKeys !== null) return program.terms
    return program.terms.filter((term) => term.year === activeMobileYear)
  }, [program.terms, activeMobileYear, matchingKeys])

  return (
    <div className="seq-explorer container isolate py-8 md:py-10">
      <div ref={backgroundWrapperRef}>
        {/* ─── Stable Control Header (Zero Wrapping Shift Across All Majors) ── */}
        <header className="border-b border-border pb-5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 lg:flex-nowrap">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h1 className="font-display text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
                  {t('title')}
                </h1>
                <span className="font-mono text-xs text-muted-foreground">
                  {program.base.catalogYear}
                </span>
              </div>
              <p
                title={`${activeProgramFullTitle} (${program.base.credential[locale]})`}
                className="mt-1 truncate text-sm text-muted-foreground"
              >
                {activeProgramFullTitle} ({program.base.credential[locale]})
              </p>
            </div>

            <div className="hidden shrink-0 flex-nowrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-muted-foreground lg:flex">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-[2px] w-3.5 bg-[hsl(var(--brand-blue))]" />
                {t('legendPrereq')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-[2px] w-3.5 border-t-2 border-dashed border-[hsl(var(--brand-blue))]" />
                {t('legendAltPrereq')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-[2px] w-3.5 bg-[hsl(var(--brand-garnet))]" />
                {t('legendUnlocks')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-[2px] w-3.5 border-t-2 border-dotted border-foreground/60" />
                {t('legendCoreq')}
              </span>
            </div>
          </div>

          {/* Row 1: Program selector (own scroller on narrow) + always-visible Search & Credits */}
          <div className="mt-5 flex flex-col gap-2.5 lg:h-10 lg:flex-row lg:items-center lg:justify-between lg:gap-3">
            <div className="w-full overflow-x-auto lg:w-auto">
              <div
                role="group"
                aria-label={t('programsLabel')}
                className="inline-flex shrink-0 items-center rounded-lg border border-border bg-muted/40 p-0.5"
              >
                {coreProgramIds.map((id) => {
                  const prog = PROGRAM_BASES[id]
                  const isActive = id === baseId
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleSelectProgram(id)}
                      title={prog.name[locale]}
                      className={cn(
                        'rounded-lg px-2 py-1.5 font-mono text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring xl:px-2.5',
                        isActive
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:text-foreground',
                      )}
                    >
                      {prog.shortCode}
                    </button>
                  )
                })}
                <span aria-hidden="true" className="mx-1 h-4 w-px bg-border" />
                {compTechProgramIds.map((id) => {
                  const prog = PROGRAM_BASES[id]
                  const isActive = id === baseId
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleSelectProgram(id)}
                      title={prog.name[locale]}
                      className={cn(
                        'rounded-lg px-2 py-1.5 font-mono text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring xl:px-2.5',
                        isActive
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:text-foreground',
                      )}
                    >
                      {prog.shortCode}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex w-full shrink-0 items-center justify-between gap-2.5 lg:w-auto lg:justify-end">
              <div className="relative flex-1 sm:w-44 sm:flex-none lg:w-48 xl:w-52">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label={t('searchAriaLabel')}
                  placeholder={t('searchPlaceholder')}
                  className={cn(
                    'h-8 w-full rounded-lg border border-border bg-background pl-8 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none',
                    searchQuery ? 'pr-8' : 'pr-2.5',
                  )}
                />
                {searchQuery && (
                  <button
                    ref={clearSearchBtnRef}
                    type="button"
                    onClick={() => {
                      setSearchQuery('')
                      searchInputRef.current?.focus()
                    }}
                    aria-label={t('clearSearch')}
                    className="absolute right-1 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {matchingKeys !== null && (
                <span
                  role="status"
                  aria-live="polite"
                  className="shrink-0 font-mono text-[11px] text-muted-foreground"
                >
                  {t('matchCount', { count: matchingKeys.size })}
                </span>
              )}

              <div className="flex shrink-0 items-center gap-1.5 font-mono text-xs text-muted-foreground">
                <span>
                  <strong className="font-semibold text-foreground">
                    {completedCreditsInProgram}
                  </strong>
                  /{program.totalCredits} {t('unitsShort')}
                </span>
                {hasAnyProgress && (
                  <button
                    type="button"
                    onClick={() => {
                      resetCurrentProgramProgress()
                      searchInputRef.current?.focus()
                    }}
                    title={t('resetProgress')}
                    aria-label={t('resetAriaLabel', { program: program.base.shortCode })}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Row 2: Wraps cleanly when options + streams exceed width (never clips official link); fixed h-9 on xl+ */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 lg:min-h-9 xl:h-9 xl:flex-nowrap">
            <div
              role="group"
              aria-label={t('optionsLabel')}
              className="flex flex-wrap items-center gap-1.5 xl:shrink-0 xl:flex-nowrap xl:gap-2"
            >
              {compatibleModifiers.map((mod) => {
                const enabled = activeModifiers.includes(mod.id)
                return (
                  <button
                    key={mod.id}
                    type="button"
                    aria-pressed={enabled}
                    onClick={() => toggleModifier(mod.id)}
                    className={cn(
                      'inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border px-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring xl:gap-1.5 xl:px-2.5',
                      enabled
                        ? 'border-[hsl(var(--brand-blue))] bg-[hsl(var(--brand-blue)/0.12)] text-[hsl(var(--brand-blue))]'
                        : 'border-border bg-background text-muted-foreground hover:border-foreground/40 hover:text-foreground',
                    )}
                  >
                    <span>{mod.label[locale]}</span>
                    {enabled && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                  </button>
                )
              })}

              {baseId === 'elg' && (
                <div
                  role="group"
                  aria-label={t('streamLabel')}
                  className="flex w-full flex-wrap items-center gap-1 pt-0.5 lg:ml-0.5 lg:w-auto lg:shrink-0 lg:flex-nowrap lg:border-l lg:border-border lg:pl-2 lg:pt-0 xl:ml-1 xl:pl-3"
                >
                  <span className="mr-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground xl:mr-1">
                    {t('streamLabel')}
                  </span>
                  {ELG_STREAM_ORDER.map((streamId) => {
                    const st = ELG_STREAMS[streamId]
                    const active = elgStream === streamId
                    return (
                      <button
                        key={streamId}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleSelectStream(streamId)}
                        title={st.name[locale]}
                        className={cn(
                          'h-7 shrink-0 rounded-lg border px-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring xl:px-2',
                          active
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-background text-muted-foreground hover:text-foreground',
                        )}
                      >
                        {st.shortName[locale]}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            <a
              href={program.base.sourceUrl[locale]}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 rounded-lg font-mono text-[11px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {t('officialSequenceLink')}
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {isStorageWriteFailed && !isInspectorOpen && (
            <div
              role="alert"
              className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-foreground/30 bg-muted/60 px-3 py-1.5 font-mono text-[11px] text-foreground"
            >
              <span>{t('storageSaveFailed')}</span>
              <button
                type="button"
                onClick={() => {
                  if (retryStoredProgressSave()) headerRetryFocusedRef.current = true
                }}
                className="shrink-0 rounded border border-border bg-background px-2 py-0.5 font-mono text-[11px] font-medium text-foreground transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {t('retrySave')}
              </button>
            </div>
          )}
        </header>

        {/* ─── Desktop Top-to-Bottom SVG Dependency Graph (>= 1024px, Isolated z-0 Below Inspector) ─ */}
        <div
          onPointerDownCapture={() => {
            pointerDownInGraphRef.current = true
          }}
          onMouseDownCapture={() => {
            pointerDownInGraphRef.current = true
          }}
          onFocusCapture={(e) => {
            if (isNarrowViewport || !isInspectorOpen || pointerDownInGraphRef.current) return
            const target = e.target
            const inspectorEl = desktopInspectorRef.current
            if (!(target instanceof HTMLElement) || !inspectorEl) return
            const targetRect = target.getBoundingClientRect()
            const inspectorRect = inspectorEl.getBoundingClientRect()
            if (targetRect.bottom > inspectorRect.top - 16) {
              window.scrollBy?.({
                top: targetRect.bottom - (inspectorRect.top - 24),
                behavior: 'instant',
              })
            } else if (targetRect.top < 92) {
              window.scrollBy?.({
                top: targetRect.top - 96,
                behavior: 'instant',
              })
            }
          }}
          onClick={(e) => {
            if (e.target instanceof Element && !e.target.closest('button, [data-course-card]')) {
              if (isInspectorOpen) closeInspector()
            }
          }}
          className={cn(
            'relative z-0 isolate hidden min-h-[1440px] pt-8 pb-56 lg:block',
            maxSlotsInRow >= 7 && 'overflow-x-auto',
          )}
        >
          {maxSlotsInRow >= 7 && (
            <p className="mb-3 font-mono text-[11px] text-muted-foreground xl:hidden">
              {t('scrollRowHint')}
            </p>
          )}
          <div
            ref={graphRef}
            className={cn('relative w-full', maxSlotsInRow >= 7 && 'min-w-[1100px]')}
          >
            {/* Layer 1 (z-10): Background / idle edges */}
            <svg
              width={svgSize.width}
              height={svgSize.height}
              className="pointer-events-none absolute inset-0 z-10 overflow-visible"
              aria-hidden="true"
            >
              {backgroundEdges.map(({ edge, path }) => {
                const visual = getEdgeVisualState(edge)
                const dashArray =
                  edge.kind === 'coreq' ? '2.5 3' : edge.isAlternative ? '7 3.5' : undefined
                return (
                  <path
                    key={edge.id}
                    d={path}
                    fill="none"
                    opacity={visual.opacity}
                    strokeWidth={visual.strokeWidth}
                    strokeDasharray={dashArray}
                    className="stroke-foreground transition-opacity duration-150"
                  />
                )
              })}
            </svg>

            {/* Layer 2 (z-30 inside isolated root): Active focused dependency chains above dimmed cards */}
            <svg
              width={svgSize.width}
              height={svgSize.height}
              className="pointer-events-none absolute inset-0 z-30 overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <marker
                  id="seq-arrow-prereq"
                  viewBox="0 0 8 8"
                  refX="7"
                  refY="4"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 7 4 L 0 7 z" className="fill-[hsl(var(--brand-blue))]" />
                </marker>
                <marker
                  id="seq-arrow-unlock"
                  viewBox="0 0 8 8"
                  refX="7"
                  refY="4"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 7 4 L 0 7 z" className="fill-[hsl(var(--brand-garnet))]" />
                </marker>
                <marker
                  id="seq-arrow-coreq"
                  viewBox="0 0 8 8"
                  refX="7"
                  refY="4"
                  markerWidth="5"
                  markerHeight="5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 7 4 L 0 7 z" className="fill-foreground/80" />
                </marker>
                <marker
                  id="seq-alt-dot"
                  viewBox="0 0 8 8"
                  refX="4"
                  refY="4"
                  markerWidth="5"
                  markerHeight="5"
                >
                  <circle
                    cx="4"
                    cy="4"
                    r="2.5"
                    className="fill-background stroke-[hsl(var(--brand-blue))]"
                    strokeWidth="1.5"
                  />
                </marker>
              </defs>

              {foregroundEdges.map(({ edge, path }) => {
                const visual = getEdgeVisualState(edge)
                const strokeClass =
                  visual.tier === 'prereq-direct' || visual.tier === 'prereq-transitive'
                    ? 'stroke-[hsl(var(--brand-blue))]'
                    : visual.tier === 'unlock-direct' || visual.tier === 'unlock-transitive'
                      ? 'stroke-[hsl(var(--brand-garnet))]'
                      : 'stroke-foreground'

                const dashArray =
                  visual.tier === 'coreq'
                    ? '2.5 3'
                    : edge.isAlternative
                      ? '7 3.5'
                      : visual.tier === 'prereq-transitive' || visual.tier === 'unlock-transitive'
                        ? '5 4'
                        : undefined

                const markerEnd =
                  visual.tier === 'prereq-direct' || visual.tier === 'prereq-transitive'
                    ? 'url(#seq-arrow-prereq)'
                    : visual.tier === 'unlock-direct' || visual.tier === 'unlock-transitive'
                      ? 'url(#seq-arrow-unlock)'
                      : 'url(#seq-arrow-coreq)'

                return (
                  <path
                    key={edge.id}
                    d={path}
                    fill="none"
                    opacity={visual.opacity}
                    strokeWidth={visual.strokeWidth}
                    strokeDasharray={dashArray}
                    markerStart={edge.isAlternative ? 'url(#seq-alt-dot)' : undefined}
                    markerEnd={markerEnd}
                    className={cn(strokeClass, 'transition-opacity duration-150')}
                  />
                )
              })}
            </svg>

            {/* Term Rows Stack (48px obstacle-free routing channels between rows; measured independently of SVG) */}
            <div ref={graphContentRef} className="w-full">
              <div className="flex flex-col gap-12">
                {program.terms.map((term, termIndex) => {
                  const prevTerm = termIndex > 0 ? program.terms[termIndex - 1] : null
                  const isNewYear = Boolean(prevTerm && prevTerm.year !== term.year)
                  const allTermDone =
                    term.slots.length > 0 && term.slots.every((slot) => isSlotCompleted(slot))
                  const termText = `${t('yearShort', { year: term.year })} ${seasonLabel(term.season)}`

                  return (
                    <div
                      key={term.id}
                      className={cn(
                        'grid grid-cols-[100px_1fr] items-center gap-4',
                        isNewYear && 'border-t border-border pt-5',
                      )}
                    >
                      <div className="flex items-center justify-between pr-2">
                        <div>
                          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                            {t('yearShort', { year: term.year })}
                          </div>
                          <div className="font-display text-sm font-medium text-foreground">
                            {seasonLabel(term.season)}
                          </div>
                        </div>

                        <button
                          type="button"
                          aria-pressed={allTermDone}
                          aria-label={
                            allTermDone
                              ? t('unmarkTerm', { term: termText })
                              : t('markTerm', { term: termText })
                          }
                          title={
                            allTermDone
                              ? t('unmarkTerm', { term: termText })
                              : t('markTerm', { term: termText })
                          }
                          onClick={() => toggleTermComplete(term.slots)}
                          className={cn(
                            'inline-flex h-7 w-7 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                            allTermDone
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border bg-background text-muted-foreground hover:border-foreground/50 hover:text-foreground',
                          )}
                        >
                          <CheckCheck className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div
                        className={cn('grid', term.slots.length >= 7 ? 'gap-3 pr-3' : 'gap-5 pr-5')}
                        style={{
                          gridTemplateColumns: `repeat(${term.slots.length}, minmax(0, 1fr))`,
                        }}
                      >
                        {term.slots.map((slot) => (
                          <SequenceSlotCard
                            key={slot.key}
                            slot={slot}
                            rowIndex={termIndex}
                            locale={locale}
                            focusedCourseId={focusedCourseId}
                            selectedCourseId={selectedCourseId}
                            selectedElectiveKey={selectedElectiveKey}
                            focus={focus}
                            completed={completed}
                            completedUnits={completedCreditsInProgram}
                            hasAnyProgress={hasAnyProgress}
                            matchingKeys={matchingKeys}
                            onHover={setHoveredCourseId}
                            onSelect={handleSelectCourse}
                            onSelectElective={handleSelectElective}
                            onToggleComplete={toggleComplete}
                            onToggleElectiveComplete={toggleElectiveComplete}
                            onToggleSlotVariant={toggleSlotVariant}
                            registerRef={registerDesktopSlotRef}
                          />
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* CO-OP / Experiential Milestones Strip (All checkable for readiness & credits) */}
              {program.milestones.length > 0 && (
                <div className="mt-10 border-t border-border pt-5">
                  <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                      {baseId === 'seg' ? t('coopWorkTerms') : t('milestones')}
                    </span>
                    {baseId === 'seg' && (
                      <span className="text-xs text-muted-foreground">{t('coopFlexibleHint')}</span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {program.milestones.map((m) => {
                      const isDone = completed.has(m.id)
                      return (
                        <div
                          key={m.id}
                          className={cn(
                            'inline-flex items-center gap-2.5 rounded-lg border px-3 py-1.5 text-xs',
                            isDone
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border bg-card text-foreground',
                          )}
                        >
                          <span className="font-mono font-semibold">{m.code[locale]}</span>
                          <span
                            className={
                              isDone ? 'text-primary-foreground/85' : 'text-muted-foreground'
                            }
                          >
                            {m.title[locale]}
                          </span>
                          <span
                            className={cn(
                              'flex items-center gap-2 font-mono text-[10px]',
                              isDone ? 'text-primary-foreground/75' : 'text-muted-foreground',
                            )}
                          >
                            <span>{m.timing[locale]}</span>
                            {m.credits > 0 && (
                              <span>
                                {m.credits}
                                {t('unitsShort')}
                              </span>
                            )}
                            {(m.badge || m.optional) && (
                              <span>{m.badge ? m.badge[locale] : t('optionalTag')}</span>
                            )}
                          </span>
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={isDone}
                            aria-label={
                              isDone
                                ? t('unmarkCourse', { code: m.code[locale] })
                                : t('markCourse', { code: m.code[locale] })
                            }
                            onClick={() => toggleComplete(m.id)}
                            className={cn(
                              'inline-flex h-6 w-6 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                              isDone
                                ? 'border-primary-foreground/40 bg-primary-foreground/15 text-primary-foreground'
                                : 'border-foreground/50 bg-background text-transparent hover:border-foreground',
                            )}
                          >
                            <Check className="h-3 w-3 stroke-[3]" />
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ─── Dedicated Mobile & Tablet View (< 1024px): Isolated z-0, Compact Grid & Minimal Tail ─ */}
        <div className="relative z-0 isolate min-h-[540px] py-5 sm:min-h-[460px] lg:hidden">
          {matchingKeys === null && (
            <div
              role="group"
              aria-label={t('yearTabsLabel')}
              className="mb-5 flex items-center gap-1.5 overflow-x-auto pb-1"
            >
              {availableYears.map((yr) => {
                const active = yr === activeMobileYear
                return (
                  <button
                    key={yr}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMobileYear(yr)}
                    className={cn(
                      'h-8 shrink-0 rounded-lg border px-3 font-mono text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      active
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-background text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {t('yearFull', { year: yr })}
                  </button>
                )
              })}
            </div>
          )}

          <div className="space-y-5">
            {mobileTerms.map((term, termIndex) => {
              const allTermDone =
                term.slots.length > 0 && term.slots.every((slot) => isSlotCompleted(slot))
              const termText = `${t('yearFull', { year: term.year })} ${seasonLabel(term.season)}`

              return (
                <section key={term.id} className="space-y-2.5">
                  <div className="flex items-center justify-between border-b border-border pb-2">
                    <h2 className="font-display text-base font-medium text-foreground">
                      {termText}
                    </h2>
                    <button
                      type="button"
                      aria-pressed={allTermDone}
                      aria-label={
                        allTermDone
                          ? t('unmarkTerm', { term: termText })
                          : t('markTerm', { term: termText })
                      }
                      onClick={() => toggleTermComplete(term.slots)}
                      className={cn(
                        'inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        allTermDone
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-background text-muted-foreground hover:text-foreground',
                      )}
                    >
                      <CheckCheck className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {term.slots.map((slot) => (
                      <SequenceSlotCard
                        key={slot.key}
                        slot={slot}
                        rowIndex={termIndex}
                        locale={locale}
                        focusedCourseId={focusedCourseId}
                        selectedCourseId={selectedCourseId}
                        selectedElectiveKey={selectedElectiveKey}
                        focus={focus}
                        completed={completed}
                        completedUnits={completedCreditsInProgram}
                        hasAnyProgress={hasAnyProgress}
                        matchingKeys={matchingKeys}
                        onHover={setHoveredCourseId}
                        onSelect={handleSelectCourse}
                        onSelectElective={handleSelectElective}
                        onToggleComplete={toggleComplete}
                        onToggleElectiveComplete={toggleElectiveComplete}
                        onToggleSlotVariant={toggleSlotVariant}
                        registerRef={registerMobileSlotRef}
                      />
                    ))}
                  </div>
                </section>
              )
            })}

            {program.milestones.length > 0 && (
              <section className="space-y-2.5 border-t border-border pt-5">
                <div className="space-y-1">
                  <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
                    {baseId === 'seg' ? t('coopWorkTerms') : t('milestones')}
                  </h2>
                  {baseId === 'seg' && (
                    <p className="text-xs text-muted-foreground">{t('coopFlexibleHint')}</p>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {program.milestones.map((m) => {
                    const isDone = completed.has(m.id)
                    return (
                      <div
                        key={m.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-xs text-foreground">
                            <span className="font-semibold">{m.code[locale]}</span>
                            <span className="text-muted-foreground">{m.timing[locale]}</span>
                            {(m.badge || m.optional) && (
                              <span className="text-[10px] text-muted-foreground">
                                {m.badge ? m.badge[locale] : t('optionalTag')}
                              </span>
                            )}
                          </div>
                          <div className="truncate text-muted-foreground">{m.title[locale]}</div>
                        </div>
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={isDone}
                          aria-label={
                            isDone
                              ? t('unmarkCourse', { code: m.code[locale] })
                              : t('markCourse', { code: m.code[locale] })
                          }
                          onClick={() => toggleComplete(m.id)}
                          className={cn(
                            'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                            isDone
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-foreground/50 bg-background text-transparent hover:border-foreground',
                          )}
                        >
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        </button>
                      </div>
                    )
                  })}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>

      {/* ─── Desktop Non-Occluding Bottom Inspector (z-20, Above z-0 Graph & Below Header z-40) ─ */}
      {!isNarrowViewport && ((selectedCourse && selectedFocus) || selectedElectiveSlot) && (
        <div
          ref={desktopInspectorRef}
          className="fixed inset-x-6 bottom-4 z-20 mx-auto max-h-[250px] max-w-5xl"
        >
          <div className="flex max-h-[250px] flex-col overflow-hidden rounded-lg border border-border bg-background shadow-2xl">
            {selectedCourse && selectedFocus ? (
              <CourseInspector
                course={selectedCourse}
                slotNote={selectedSlotNote}
                slotSubstitutes={selectedSlotSubstitutes}
                locale={locale}
                program={program}
                focus={selectedFocus}
                completed={completed}
                completedUnits={completedCreditsInProgram}
                isModal={false}
                storageWriteFailed={isStorageWriteFailed}
                onRetrySave={retryStoredProgressSave}
                onToggleComplete={toggleComplete}
                onToggleSlotVariant={toggleSlotVariant}
                onSelectCourse={jumpToCourse}
                onSelectElective={jumpToElective}
                onClose={closeInspector}
              />
            ) : selectedElectiveSlot ? (
              <ElectiveInspector
                slot={selectedElectiveSlot}
                locale={locale}
                sourceUrl={program.base.sourceUrl[locale]}
                completed={completed}
                isModal={false}
                storageWriteFailed={isStorageWriteFailed}
                onRetrySave={retryStoredProgressSave}
                onToggleElectiveComplete={toggleElectiveComplete}
                onSelectChoiceCourse={selectChoiceCourse}
                onClose={closeInspector}
              />
            ) : null}
          </div>
        </div>
      )}

      {/* ─── Mobile & Tablet Native Top-Layer Modal Dialog (Isolates Header, Footer & Background Scroll) ─ */}
      {isNarrowViewport && ((selectedCourse && selectedFocus) || selectedElectiveSlot) && (
        <dialog
          ref={mobileDialogRef}
          aria-label={selectedCourse ? t('inspectorLabel') : t('electiveDetailsLabel')}
          onCancel={(e) => {
            e.preventDefault()
            closeInspector()
          }}
          onClick={(e) => {
            if (e.target === mobileDialogRef.current) closeInspector()
          }}
          className="fixed inset-0 m-0 flex h-[100dvh] max-h-none w-screen max-w-none flex-col justify-end bg-transparent p-0 backdrop:bg-foreground/35 backdrop:backdrop-blur-[1px] lg:hidden"
        >
          <div className="flex h-[65svh] w-full flex-col overflow-hidden overscroll-contain rounded-t-xl border-t border-border bg-background shadow-2xl">
            {selectedCourse && selectedFocus ? (
              <CourseInspector
                course={selectedCourse}
                slotNote={selectedSlotNote}
                slotSubstitutes={selectedSlotSubstitutes}
                locale={locale}
                program={program}
                focus={selectedFocus}
                completed={completed}
                completedUnits={completedCreditsInProgram}
                isModal
                storageWriteFailed={isStorageWriteFailed}
                onRetrySave={retryStoredProgressSave}
                onToggleComplete={toggleComplete}
                onToggleSlotVariant={toggleSlotVariant}
                onSelectCourse={jumpToCourse}
                onSelectElective={jumpToElective}
                onClose={closeInspector}
              />
            ) : selectedElectiveSlot ? (
              <ElectiveInspector
                slot={selectedElectiveSlot}
                locale={locale}
                sourceUrl={program.base.sourceUrl[locale]}
                completed={completed}
                isModal
                storageWriteFailed={isStorageWriteFailed}
                onRetrySave={retryStoredProgressSave}
                onToggleElectiveComplete={toggleElectiveComplete}
                onSelectChoiceCourse={selectChoiceCourse}
                onClose={closeInspector}
              />
            ) : null}
          </div>
        </dialog>
      )}
    </div>
  )
}

// ─── Accessible Sibling-Button Course / Elective Card ───────────────────────

interface SequenceSlotCardProps {
  slot: ResolvedSlot<CourseId>
  rowIndex: number
  locale: Locale
  focusedCourseId: CourseId | null
  selectedCourseId: CourseId | null
  selectedElectiveKey: string | null
  focus: ReturnType<typeof analyzeFocus> | null
  completed: ReadonlySet<string>
  completedUnits: number
  hasAnyProgress: boolean
  matchingKeys: ReadonlySet<string> | null
  onHover: (courseId: CourseId | null) => void
  onSelect: (courseId: CourseId, triggerEl?: HTMLButtonElement | null) => void
  onSelectElective: (slotKey: string, triggerEl?: HTMLButtonElement | null) => void
  onToggleComplete: (key: string) => void
  onToggleElectiveComplete: (slot: Extract<ResolvedSlot<CourseId>, { kind: 'elective' }>) => void
  onToggleSlotVariant: (
    primaryId: CourseId,
    chosenId: CourseId,
    allIds: readonly CourseId[],
  ) => void
  registerRef?: (key: string, row: number, isCourse: boolean, el: HTMLDivElement | null) => void
}

const SequenceSlotCard: React.FC<SequenceSlotCardProps> = ({
  slot,
  rowIndex,
  locale,
  focusedCourseId,
  selectedCourseId,
  selectedElectiveKey,
  focus,
  completed,
  completedUnits,
  hasAnyProgress,
  matchingKeys,
  onHover,
  onSelect,
  onSelectElective,
  onToggleComplete,
  onToggleElectiveComplete,
  onToggleSlotVariant,
  registerRef,
}) => {
  const t = useTranslations('sequences')
  const passesSearch = matchingKeys === null || matchingKeys.has(slot.key)

  if (slot.kind === 'elective') {
    const choiceIds = slot.elective.choiceCourseIds
    const activeChoiceId = choiceIds?.find((id) => completed.has(id))
    const isCompleted = completed.has(slot.key) || Boolean(activeChoiceId)
    const isSelected = selectedElectiveKey === slot.key
    const isDirectPrereq = focus?.directPrereqs.has(slot.key) ?? false
    const isTransitivePrereq = focus?.transitivePrereqs.has(slot.key) ?? false
    const isInFocusChain = isSelected || isDirectPrereq || isTransitivePrereq
    const label = activeChoiceId
      ? COURSES[activeChoiceId].code[locale]
      : slot.elective.label[locale]
    const subLabel = activeChoiceId ? COURSES[activeChoiceId].title[locale] : undefined
    const note = slot.elective.note?.[locale]
    const dimmed =
      matchingKeys !== null ? !passesSearch : focusedCourseId !== null && !isInFocusChain

    return (
      <div
        ref={(el) => registerRef?.(slot.key, rowIndex, false, el)}
        data-course-card="true"
        title={note ? `${slot.elective.label[locale]}: ${note}` : slot.elective.label[locale]}
        className={cn(
          'relative z-20 flex h-[60px] items-stretch overflow-hidden rounded-lg border border-dashed transition-colors duration-150',
          isCompleted
            ? isDirectPrereq
              ? 'border-[hsl(var(--brand-blue))] bg-primary/10 text-foreground shadow-sm'
              : 'border-primary bg-primary/10 text-foreground'
            : isSelected
              ? 'border-primary bg-card text-foreground shadow-sm ring-2 ring-primary/20'
              : isDirectPrereq
                ? 'border-[hsl(var(--brand-blue))] bg-[hsl(var(--brand-blue)/0.08)] text-foreground shadow-sm'
                : isTransitivePrereq
                  ? 'border-[hsl(var(--brand-blue)/0.55)] bg-card text-foreground'
                  : dimmed
                    ? 'border-foreground/15 bg-background text-foreground/85'
                    : 'border-border bg-background text-foreground hover:border-foreground/50',
        )}
      >
        <button
          type="button"
          aria-expanded={isSelected}
          onClick={(e) => onSelectElective(slot.key, e.currentTarget)}
          className="flex min-w-0 flex-1 flex-col justify-center px-2.5 py-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        >
          <div
            className={cn(
              'line-clamp-2 text-[11px] font-medium leading-snug',
              activeChoiceId && 'font-mono text-xs font-semibold tracking-tight',
              dimmed && !isCompleted && 'text-foreground/85',
            )}
          >
            {label}
          </div>
          {subLabel && (
            <div
              className={cn(
                'mt-0.5 truncate text-[11px] leading-tight',
                dimmed ? 'text-foreground/80' : 'text-muted-foreground',
              )}
            >
              {subLabel}
            </div>
          )}
        </button>

        <div className="flex shrink-0 items-center pr-1.5">
          <button
            type="button"
            role="checkbox"
            aria-checked={isCompleted}
            aria-label={
              isCompleted
                ? t('unmarkElective', { label: slot.elective.label[locale] })
                : t('markElective', { label: slot.elective.label[locale] })
            }
            onClick={() => onToggleElectiveComplete(slot)}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span
              className={cn(
                'inline-flex h-4 w-4 items-center justify-center rounded-lg border transition-colors',
                isCompleted
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-foreground/50 bg-background text-transparent hover:border-foreground',
              )}
            >
              <Check className="h-2.5 w-2.5 stroke-[3]" />
            </span>
          </button>
        </div>
      </div>
    )
  }

  const course = slot.course
  const courseId = slot.courseId
  const activeSubstituteId = slot.substitutes?.find((id) => completed.has(id))
  const displayedCourse = activeSubstituteId ? COURSES[activeSubstituteId] : course
  const localizedCode = displayedCourse.code[locale]
  const readiness = evaluateCourseReadiness(courseId, completed, completedUnits, slot.substitutes)
  const isCompleted = readiness === 'completed'

  const isFocused = focusedCourseId === courseId
  const isSelected = selectedCourseId === courseId
  const isDirectPrereq = focus?.directPrereqs.has(courseId) ?? false
  const isTransitivePrereq = focus?.transitivePrereqs.has(courseId) ?? false
  const isDirectUnlock = focus?.directUnlocks.has(courseId) ?? false
  const isTransitiveUnlock = focus?.transitiveUnlocks.has(courseId) ?? false
  const isCoreq = focus?.coreqs.has(courseId) ?? false

  const isInFocusChain =
    isFocused ||
    isDirectPrereq ||
    isTransitivePrereq ||
    isDirectUnlock ||
    isTransitiveUnlock ||
    isCoreq

  const dimmed = matchingKeys !== null ? !passesSearch : focusedCourseId !== null && !isInFocusChain

  const lockedMuted =
    hasAnyProgress &&
    readiness !== 'completed' &&
    readiness !== 'ready' &&
    readiness !== 'check-standing' &&
    focusedCourseId === null &&
    matchingKeys === null

  const modifierName = slot.addedByModifier
    ? PROGRAM_MODIFIERS[slot.addedByModifier].label[locale]
    : undefined

  return (
    <div
      ref={(el) => registerRef?.(courseId, rowIndex, true, el)}
      data-course-card="true"
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') onHover(courseId)
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') onHover(null)
      }}
      className={cn(
        'relative z-20 flex h-[60px] items-stretch overflow-hidden rounded-lg border transition-colors duration-150',
        !isCompleted &&
          !isFocused &&
          !isSelected &&
          !dimmed &&
          getDisciplineTopRail(course.subject),
        isCompleted
          ? dimmed
            ? 'border-primary/70 bg-primary/90 text-primary-foreground'
            : 'border-primary bg-primary text-primary-foreground shadow-sm'
          : isSelected || isFocused
            ? 'border-primary bg-card shadow-md ring-2 ring-primary/20'
            : isDirectPrereq
              ? 'border-[hsl(var(--brand-blue))] bg-[hsl(var(--brand-blue)/0.08)] shadow-sm'
              : isTransitivePrereq
                ? 'border-[hsl(var(--brand-blue)/0.55)] bg-card'
                : isDirectUnlock
                  ? 'border-[hsl(var(--brand-garnet))] bg-[hsl(var(--brand-garnet)/0.08)] shadow-sm'
                  : isTransitiveUnlock
                    ? 'border-[hsl(var(--brand-garnet)/0.55)] bg-card'
                    : isCoreq
                      ? 'border-dashed border-foreground/70 bg-card'
                      : dimmed || lockedMuted
                        ? 'border-foreground/15 bg-background hover:border-foreground/45'
                        : 'border-border bg-card hover:border-foreground/45',
      )}
    >
      <button
        type="button"
        aria-expanded={isSelected}
        onClick={(e) => onSelect(courseId, e.currentTarget)}
        onFocus={() => onHover(courseId)}
        onBlur={() => onHover(null)}
        className="flex min-w-0 flex-1 flex-col justify-center px-2.5 py-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              'truncate font-mono text-xs font-semibold tracking-tight',
              isCompleted
                ? 'text-primary-foreground'
                : dimmed || lockedMuted
                  ? 'text-foreground/90'
                  : 'text-foreground',
            )}
          >
            {localizedCode}
          </span>
          {modifierName && (
            <>
              <span
                aria-hidden="true"
                className={cn(
                  'h-1.5 w-1.5 shrink-0 rounded-full',
                  isCompleted ? 'bg-primary-foreground/80' : 'bg-[hsl(var(--brand-blue))]',
                )}
                title={t('addedByOption', { option: modifierName })}
              />
              <span className="sr-only">{t('addedByOption', { option: modifierName })}</span>
            </>
          )}
        </div>
        <div
          className={cn(
            'mt-0.5 truncate text-[11px] leading-tight',
            isCompleted
              ? 'text-primary-foreground/90'
              : isFocused || isSelected || isDirectPrereq || isDirectUnlock
                ? 'text-foreground'
                : dimmed || lockedMuted
                  ? 'text-foreground/80'
                  : 'text-muted-foreground',
          )}
        >
          {displayedCourse.title[locale]}
        </div>
      </button>

      <div className="flex shrink-0 items-center pr-1.5">
        <button
          type="button"
          role="checkbox"
          aria-checked={isCompleted}
          aria-label={
            isCompleted
              ? t('unmarkCourse', { code: localizedCode })
              : t('markCourse', { code: localizedCode })
          }
          onClick={() => {
            if (slot.substitutes?.length) {
              onToggleSlotVariant(courseId, activeSubstituteId ?? courseId, [
                courseId,
                ...slot.substitutes,
              ])
            } else {
              onToggleComplete(courseId)
            }
          }}
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span
            className={cn(
              'inline-flex h-4 w-4 items-center justify-center rounded-lg border transition-colors',
              isCompleted
                ? 'border-primary-foreground/45 bg-primary-foreground/20 text-primary-foreground'
                : 'border-foreground/50 bg-background text-transparent hover:border-foreground',
            )}
          >
            <Check className="h-2.5 w-2.5 stroke-[3]" />
          </span>
        </button>
      </div>
    </div>
  )
}
