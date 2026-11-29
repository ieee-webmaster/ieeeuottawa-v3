'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ExternalLink, X } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { COURSES, type CourseId } from '@/data/course-sequences/courses'
import {
  evaluateCourseReadiness,
  isPrereqItemMet,
  type FocusAnalysis,
} from '@/data/course-sequences/programs'
import type {
  CourseDef,
  PrereqAtom,
  PrereqItem,
  ResolvedElectiveSlot,
  ResolvedProgram,
  TermSeason,
} from '@/data/course-sequences/types'
import type { Locale } from '@/i18n/routing'
import { cn } from '@/utilities/ui'

interface CourseInspectorProps {
  course: CourseDef<CourseId>
  slotNote?: string
  slotSubstitutes?: readonly CourseId[]
  locale: Locale
  program: ResolvedProgram<CourseId>
  focus: FocusAnalysis
  completed: ReadonlySet<string>
  completedUnits: number
  isModal: boolean
  storageWriteFailed?: boolean
  onRetrySave?: () => boolean
  onToggleComplete: (courseId: CourseId) => void
  onToggleSlotVariant?: (
    primaryId: CourseId,
    chosenId: CourseId,
    allIds: readonly CourseId[],
  ) => void
  onSelectCourse: (courseId: CourseId) => void
  onSelectElective?: (slotKey: string) => void
  onClose: () => void
}

function getCatalogueUrl(course: CourseDef<CourseId>, locale: Locale): string {
  const localizedCode = course.code[locale]
  const prefix = (localizedCode.split(' ')[0] ?? course.subject).toLowerCase()
  return locale === 'fr'
    ? `https://catalogue.uottawa.ca/fr/cours/${prefix}/`
    : `https://catalogue.uottawa.ca/en/courses/${prefix}/`
}

function trapModalTab(
  e: React.KeyboardEvent<HTMLElement>,
  isModal: boolean,
  root: HTMLElement | null,
) {
  if (!isModal || e.key !== 'Tab' || !root) return
  const focusables = Array.from(
    root.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  )
  if (focusables.length === 0) return
  const first = focusables[0]
  const last = focusables[focusables.length - 1]
  if (!first || !last) return

  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault()
    first.focus()
  }
}

export const CourseInspector: React.FC<CourseInspectorProps> = ({
  course,
  slotNote,
  slotSubstitutes,
  locale,
  program,
  focus,
  completed,
  completedUnits,
  isModal,
  storageWriteFailed = false,
  onRetrySave,
  onToggleComplete,
  onToggleSlotVariant,
  onSelectCourse,
  onSelectElective,
  onClose,
}) => {
  const t = useTranslations('sequences')
  const containerRef = useRef<HTMLElement | null>(null)
  const setContainerRef = (el: HTMLElement | null) => {
    containerRef.current = el
  }
  const closeBtnRef = useRef<HTMLButtonElement | null>(null)
  const prevStorageFailedRef = useRef(storageWriteFailed)
  const retryFocusedRef = useRef(false)

  useEffect(() => {
    const wasFailed = prevStorageFailedRef.current
    prevStorageFailedRef.current = storageWriteFailed
    if (wasFailed && !storageWriteFailed) {
      const shouldRestore =
        retryFocusedRef.current ||
        (isModal &&
          (!document.activeElement ||
            document.activeElement === document.body ||
            !containerRef.current?.contains(document.activeElement)))
      retryFocusedRef.current = false
      if (shouldRestore) {
        closeBtnRef.current?.focus()
      }
    }
  }, [storageWriteFailed, isModal])

  const activeSubstituteId = slotSubstitutes?.find((id) => completed.has(id))
  const readiness = evaluateCourseReadiness(course.id, completed, completedUnits, slotSubstitutes)
  const isCompleted = readiness === 'completed'
  const displayedCourse = activeSubstituteId ? COURSES[activeSubstituteId] : course
  const localizedCode = displayedCourse.code[locale]
  const allSlotVariantIds: readonly CourseId[] = slotSubstitutes?.length
    ? [course.id, ...slotSubstitutes]
    : [course.id]

  // Map active substitutes, choice slots, and substitute slots in this program
  const choiceSlotKeyByCourse = new Map<CourseId, string>()
  const activeCourseBySlot = new Map<CourseId, CourseId>()
  const substituteSlotByCourse = new Map<
    CourseId,
    { primaryId: CourseId; allIds: readonly CourseId[] }
  >()
  for (const term of program.terms) {
    for (const slot of term.slots) {
      if (slot.kind === 'course') {
        const activeSub = slot.substitutes?.find((id) => completed.has(id))
        activeCourseBySlot.set(slot.courseId, activeSub ?? slot.courseId)
        if (slot.substitutes?.length) {
          const allIds: readonly CourseId[] = [slot.courseId, ...slot.substitutes]
          for (const subId of slot.substitutes) {
            substituteSlotByCourse.set(subId, { primaryId: slot.courseId, allIds })
          }
        }
      } else if (slot.elective.choiceCourseIds) {
        for (const id of slot.elective.choiceCourseIds) {
          choiceSlotKeyByCourse.set(id, slot.key)
        }
      }
    }
  }

  const [liveStatusAnnouncement, setLiveStatusAnnouncement] = useState('')
  const prevAnnouncementStateRef = useRef<{ courseId: CourseId; digest: string } | null>(null)

  // Move focus into the inspector when opened/changed so keyboard users immediately reach its controls
  useEffect(() => {
    closeBtnRef.current?.focus()
  }, [course.id])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    trapModalTab(e, isModal, containerRef.current)
  }

  const formatSeasonShort = (s: TermSeason) =>
    s === 'F' ? t('seasonShortF') : s === 'W' ? t('seasonShortW') : t('seasonShortS')

  // Derive direct unlocks using each target slot's active displayed course while keeping slotId for navigation
  const directUnlockSlotIds = activeSubstituteId
    ? Array.from(program.courseIds).filter((targetSlotId) => {
        const activeTargetId = activeCourseBySlot.get(targetSlotId) ?? targetSlotId
        const target = COURSES[activeTargetId]
        return (target.prereqs ?? []).some((item) => {
          if (typeof item === 'string') return item === displayedCourse.id
          return item.oneOf.some((atom) =>
            typeof atom === 'string'
              ? atom === displayedCourse.id
              : atom.allOf.includes(displayedCourse.id),
          )
        })
      })
    : Array.from(focus.directUnlocks)

  const directUnlocks = directUnlockSlotIds.map((slotId) => ({
    slotId,
    displayed: COURSES[activeCourseBySlot.get(slotId) ?? slotId],
  }))

  // Separate declared corequisites on the displayed course from reverse corequisites
  const declaredCoreqs = useMemo(() => displayedCourse.coreqs ?? [], [displayedCourse.coreqs])
  const declaredCoreqIds = new Set<CourseId>()
  for (const item of declaredCoreqs) {
    if (typeof item === 'string') {
      declaredCoreqIds.add(item)
    } else {
      for (const atom of item.oneOf) {
        if (typeof atom === 'string') declaredCoreqIds.add(atom)
        else atom.allOf.forEach((id) => declaredCoreqIds.add(id))
      }
    }
  }
  const reverseCoreqs = Array.from(focus.coreqs)
    .filter((slotId) => {
      const activeId = activeCourseBySlot.get(slotId) ?? slotId
      return !declaredCoreqIds.has(slotId) && !declaredCoreqIds.has(activeId)
    })
    .map((slotId) => ({
      slotId,
      displayed: COURSES[activeCourseBySlot.get(slotId) ?? slotId],
    }))

  const readinessLabel =
    readiness === 'ready'
      ? t('statusReady')
      : readiness === 'check-standing'
        ? t('statusCheckStanding')
        : readiness === 'coreq-needed'
          ? t('statusCoreqNeeded')
          : readiness === 'standing-needed'
            ? t('statusStandingNeeded')
            : t('statusPrereqsNeeded')

  const prereqMetFlags = (displayedCourse.prereqs ?? [])
    .map((item) => (isPrereqItemMet(item, completed) ? '1' : '0'))
    .join('')
  const coreqMetFlags = declaredCoreqs
    .map((item) => (isPrereqItemMet(item, completed) ? '1' : '0'))
    .join('')
  const statusDigest = `${displayedCourse.id}|${readiness}|${prereqMetFlags}|${coreqMetFlags}`

  // Announce requirement / readiness status updates politely when the user toggles a prerequisite inside this inspector
  useEffect(() => {
    const prev = prevAnnouncementStateRef.current
    if (prev && prev.courseId !== course.id) {
      setLiveStatusAnnouncement('')
    } else if (prev && prev.courseId === course.id && prev.digest !== statusDigest) {
      const allReqs = [...(displayedCourse.prereqs ?? []), ...declaredCoreqs]
      const metCount = allReqs.filter((item) => isPrereqItemMet(item, completed)).length
      const hasUnverifiedRemaining = allReqs.some(
        (item) =>
          !isPrereqItemMet(item, completed) &&
          typeof item !== 'string' &&
          Boolean(item.orUnverified),
      )
      const reqPrefix =
        metCount === allReqs.length
          ? t('requirementMet')
          : hasUnverifiedRemaining && readiness === 'check-standing'
            ? t('requirementVerifyExternal')
            : t('requirementNotMet')
      const reqSummary = allReqs.length > 0 ? `${reqPrefix} ${metCount}/${allReqs.length}. ` : ''
      setLiveStatusAnnouncement(
        `${localizedCode}: ${reqSummary}${isCompleted ? t('completed') : readinessLabel}`,
      )
    }
    prevAnnouncementStateRef.current = { courseId: course.id, digest: statusDigest }
  }, [
    course.id,
    statusDigest,
    displayedCourse.prereqs,
    declaredCoreqs,
    completed,
    localizedCode,
    isCompleted,
    readiness,
    readinessLabel,
    t,
  ])

  const renderCourseToken = (id: CourseId) => {
    const target = COURSES[id]
    const inProgram = program.courseIds.has(id)
    const choiceSlotKey = !inProgram ? choiceSlotKeyByCourse.get(id) : undefined
    const substituteSlot = !inProgram ? substituteSlotByCourse.get(id) : undefined
    const done = completed.has(id)
    const label = target.code[locale]

    if (inProgram) {
      return (
        <button
          type="button"
          onClick={() => onSelectCourse(id)}
          title={target.title[locale]}
          className={cn(
            'rounded-lg font-mono text-[11px] font-medium text-[hsl(var(--brand-blue))] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            done && 'line-through decoration-current/70',
          )}
        >
          {label}
          {done && <span className="sr-only"> ({t('completed')})</span>}
        </button>
      )
    }

    if (choiceSlotKey && onSelectElective) {
      return (
        <button
          type="button"
          onClick={() => onSelectElective(choiceSlotKey)}
          title={target.title[locale]}
          className={cn(
            'rounded-lg font-mono text-[11px] font-medium text-[hsl(var(--brand-blue))] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            done && 'line-through decoration-current/70',
          )}
        >
          {label}
          {done && <span className="sr-only"> ({t('completed')})</span>}
        </button>
      )
    }

    return (
      <button
        type="button"
        aria-pressed={done}
        onClick={() => {
          if (substituteSlot && onToggleSlotVariant) {
            onToggleSlotVariant(substituteSlot.primaryId, id, substituteSlot.allIds)
          } else {
            onToggleComplete(id)
          }
        }}
        aria-label={
          done ? t('unmarkOffSequence', { code: label }) : t('markOffSequence', { code: label })
        }
        title={`${target.title[locale]} (${t('externalNote')})`}
        className={cn(
          'rounded-lg font-mono text-[11px] font-medium underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          done
            ? 'text-foreground line-through decoration-current/70'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        {label}
      </button>
    )
  }

  const renderAtom = (atom: PrereqAtom<CourseId>) => {
    if (typeof atom === 'string') {
      return renderCourseToken(atom)
    }
    return (
      <span className="inline-flex flex-wrap items-center gap-1">
        {atom.allOf.map((id, idx) => (
          <React.Fragment key={id}>
            {idx > 0 && <span className="font-mono text-[10px] text-muted-foreground">+</span>}
            {renderCourseToken(id)}
          </React.Fragment>
        ))}
      </span>
    )
  }

  const renderPrereqRow = (item: PrereqItem<CourseId>, idx: number) => {
    const met = isPrereqItemMet(item, completed)
    const atoms: readonly PrereqAtom<CourseId>[] = typeof item === 'string' ? [item] : item.oneOf
    const unverifiedAlt = typeof item === 'string' ? undefined : item.orUnverified

    return (
      <div
        key={idx}
        className="flex flex-wrap items-center gap-1.5 rounded-lg border border-border bg-card px-2 py-1 text-xs"
      >
        <span
          className={cn(
            'inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-lg border',
            met
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-foreground/50 bg-background',
          )}
          aria-hidden="true"
        >
          {met ? <Check className="h-2.5 w-2.5 stroke-[3]" /> : null}
        </span>
        <span className="sr-only">
          {met
            ? t('requirementMet')
            : unverifiedAlt
              ? t('requirementVerifyExternal')
              : t('requirementNotMet')}
        </span>

        {atoms.map((atom, i) => (
          <React.Fragment key={typeof atom === 'string' ? atom : atom.allOf.join('+')}>
            {i > 0 && (
              <span className="font-mono text-[10px] uppercase text-muted-foreground">
                {t('or')}
              </span>
            )}
            {renderAtom(atom)}
          </React.Fragment>
        ))}

        {unverifiedAlt && (
          <>
            <span className="font-mono text-[10px] uppercase text-muted-foreground">{t('or')}</span>
            <span className="font-mono text-[11px] text-muted-foreground">
              {unverifiedAlt[locale]}
            </span>
          </>
        )}
      </div>
    )
  }

  const content = (
    <>
      {/* Top Bar */}
      <div className="flex shrink-0 items-start justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">{localizedCode}</span>
            <span>{t('unitsLabel', { count: displayedCourse.credits })}</span>
            {displayedCourse.offered && (
              <span>
                <span>{displayedCourse.offered.map(formatSeasonShort).join('/')}</span> (
                {t('typicalTermsNote')})
              </span>
            )}
            {slotNote && !activeSubstituteId && <span>{slotNote}</span>}
          </div>
          <h2 className="mt-0.5 font-display text-base font-medium leading-snug text-foreground sm:text-lg">
            {displayedCourse.title[locale]}
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-pressed={isCompleted}
            onClick={() => {
              if (activeSubstituteId && onToggleSlotVariant) {
                onToggleSlotVariant(course.id, activeSubstituteId, allSlotVariantIds)
              } else {
                onToggleComplete(course.id)
              }
            }}
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-3',
              isCompleted
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card text-foreground hover:border-primary',
            )}
          >
            <Check aria-hidden="true" className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only">
              {isCompleted ? t('completed') : t('markCompleted')}
            </span>
          </button>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t('closeInspector')}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {storageWriteFailed && (
        <div
          role="alert"
          className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-foreground/25 bg-muted/70 px-4 py-1.5 font-mono text-[11px] text-foreground sm:px-5"
        >
          <span>{t('storageSaveFailed')}</span>
          {onRetrySave && (
            <button
              type="button"
              onClick={() => {
                if (onRetrySave()) retryFocusedRef.current = true
              }}
              className="shrink-0 rounded border border-border bg-background px-2 py-0.5 font-mono text-[11px] font-medium text-foreground transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {t('retrySave')}
            </button>
          )}
        </div>
      )}

      {/* Persistent polite live region announcing requirement & readiness changes */}
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveStatusAnnouncement}
      </div>

      {/* Scrollable Body (min-h-0 guarantees internal scroll on 320x568 screens; content-start prevents vertical stretch gaps on mobile/tablet) */}
      <div className="grid min-h-0 flex-1 content-start gap-4 overflow-y-auto px-4 py-3.5 sm:px-5 lg:grid-cols-[1.2fr_1fr_1fr] lg:content-stretch lg:gap-5">
        {/* Col 1: Description + Standing + Readiness + Catalogue */}
        <div className="flex flex-col gap-2.5 lg:justify-between">
          <div className="space-y-2">
            <p className="text-xs leading-relaxed text-muted-foreground">
              {displayedCourse.description[locale]}
            </p>
            {displayedCourse.standingNote && (
              <p className="font-mono text-[11px] text-foreground/85">
                {t('statusStanding')}: {displayedCourse.standingNote[locale]}
              </p>
            )}
            {slotSubstitutes && slotSubstitutes.length > 0 && onToggleSlotVariant && (
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  {t('equivalentTaken')}:
                </span>
                {allSlotVariantIds.map((variantId) => {
                  const variant = COURSES[variantId]
                  const active = completed.has(variantId)
                  return (
                    <button
                      key={variantId}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onToggleSlotVariant(course.id, variantId, allSlotVariantIds)}
                      className={cn(
                        'rounded-lg border px-2 py-0.5 font-mono text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        active
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-card text-foreground hover:border-primary',
                      )}
                    >
                      {variant.code[locale]}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1">
            {!isCompleted && (
              <span className="font-mono text-[11px] text-muted-foreground">{readinessLabel}</span>
            )}
            <a
              href={getCatalogueUrl(displayedCourse, locale)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg font-mono text-[11px] text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {t('catalogueLink')}
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Col 2: Prerequisites, Declared Corequisites & Reverse Corequisites */}
        <div className="space-y-3">
          <section className="space-y-1.5">
            <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[hsl(var(--brand-blue))]">
              {t('prerequisites')}
            </h3>
            {displayedCourse.prereqs && displayedCourse.prereqs.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {displayedCourse.prereqs.map((item, idx) => renderPrereqRow(item, idx))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">{t('noPrereqs')}</p>
            )}
          </section>

          {declaredCoreqs.length > 0 && (
            <section className="space-y-1.5">
              <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                {t('corequisites')}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {declaredCoreqs.map((item, idx) => renderPrereqRow(item, idx))}
              </div>
            </section>
          )}

          {reverseCoreqs.length > 0 && (
            <section className="space-y-1.5">
              <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                {t('requiredAsCoreqBy')}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {reverseCoreqs.map(({ slotId, displayed }) => (
                  <button
                    key={slotId}
                    type="button"
                    onClick={() => onSelectCourse(slotId)}
                    title={displayed.title[locale]}
                    className="rounded-lg border border-dashed border-border bg-card px-2 py-1 font-mono text-[11px] font-medium text-foreground transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {displayed.code[locale]}
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Col 3: Direct Unlocks */}
        <section className="space-y-1.5">
          <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[hsl(var(--brand-garnet))]">
            {t('unlocks')}
          </h3>
          {directUnlocks.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {directUnlocks.map(({ slotId, displayed }) => (
                <button
                  key={slotId}
                  type="button"
                  onClick={() => onSelectCourse(slotId)}
                  title={displayed.title[locale]}
                  className="rounded-lg border border-border bg-card px-2 py-1 font-mono text-[11px] font-medium text-foreground transition-colors hover:border-[hsl(var(--brand-garnet))] hover:text-[hsl(var(--brand-garnet))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {displayed.code[locale]}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">{t('noUnlocks')}</p>
          )}
        </section>
      </div>
    </>
  )

  if (isModal) {
    return (
      <div
        ref={setContainerRef}
        onKeyDown={handleKeyDown}
        className="flex h-full min-h-0 flex-col bg-background text-foreground"
      >
        {content}
      </div>
    )
  }

  return (
    <aside
      ref={setContainerRef}
      aria-label={t('inspectorLabel')}
      onKeyDown={handleKeyDown}
      className="flex h-full min-h-0 flex-col bg-background text-foreground"
    >
      {content}
    </aside>
  )
}

interface ElectiveInspectorProps {
  slot: ResolvedElectiveSlot<CourseId>
  locale: Locale
  sourceUrl: string
  completed: ReadonlySet<string>
  isModal: boolean
  storageWriteFailed?: boolean
  onRetrySave?: () => boolean
  onToggleElectiveComplete: (slot: ResolvedElectiveSlot<CourseId>) => void
  onSelectChoiceCourse: (slotKey: string, chosenId: CourseId, allIds: readonly CourseId[]) => void
  onClose: () => void
}

export const ElectiveInspector: React.FC<ElectiveInspectorProps> = ({
  slot,
  locale,
  sourceUrl,
  completed,
  isModal,
  storageWriteFailed = false,
  onRetrySave,
  onToggleElectiveComplete,
  onSelectChoiceCourse,
  onClose,
}) => {
  const t = useTranslations('sequences')
  const containerRef = useRef<HTMLElement | null>(null)
  const setContainerRef = (el: HTMLElement | null) => {
    containerRef.current = el
  }
  const closeBtnRef = useRef<HTMLButtonElement | null>(null)
  const prevStorageFailedRef = useRef(storageWriteFailed)
  const retryFocusedRef = useRef(false)

  useEffect(() => {
    const wasFailed = prevStorageFailedRef.current
    prevStorageFailedRef.current = storageWriteFailed
    if (wasFailed && !storageWriteFailed) {
      const shouldRestore =
        retryFocusedRef.current ||
        (isModal &&
          (!document.activeElement ||
            document.activeElement === document.body ||
            !containerRef.current?.contains(document.activeElement)))
      retryFocusedRef.current = false
      if (shouldRestore) {
        closeBtnRef.current?.focus()
      }
    }
  }, [storageWriteFailed, isModal])

  const { elective } = slot
  const choiceIds = elective.choiceCourseIds
  const activeChoiceId = choiceIds?.find((id) => completed.has(id))
  const isCompleted = completed.has(slot.key) || Boolean(activeChoiceId)

  useEffect(() => {
    closeBtnRef.current?.focus()
  }, [slot.key])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    trapModalTab(e, isModal, containerRef.current)
  }

  const content = (
    <>
      <div className="flex shrink-0 items-start justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">{t('electiveDetailsLabel')}</span>
            <span>{t('unitsLabel', { count: elective.credits })}</span>
            {activeChoiceId && (
              <span className="font-semibold text-[hsl(var(--brand-blue))]">
                {COURSES[activeChoiceId].code[locale]}
              </span>
            )}
          </div>
          <h2 className="mt-0.5 font-display text-base font-medium leading-snug text-foreground sm:text-lg">
            {elective.label[locale]}
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-pressed={isCompleted}
            onClick={() => onToggleElectiveComplete(slot)}
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-3',
              isCompleted
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card text-foreground hover:border-primary',
            )}
          >
            <Check aria-hidden="true" className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only">
              {isCompleted ? t('completed') : t('markCompleted')}
            </span>
          </button>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t('closeInspector')}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {storageWriteFailed && (
        <div
          role="alert"
          className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-foreground/25 bg-muted/70 px-4 py-1.5 font-mono text-[11px] text-foreground sm:px-5"
        >
          <span>{t('storageSaveFailed')}</span>
          {onRetrySave && (
            <button
              type="button"
              onClick={() => {
                if (onRetrySave()) retryFocusedRef.current = true
              }}
              className="shrink-0 rounded border border-border bg-background px-2 py-0.5 font-mono text-[11px] font-medium text-foreground transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {t('retrySave')}
            </button>
          )}
        </div>
      )}

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3.5 sm:px-5">
        {elective.note && (
          <p className="text-xs leading-relaxed text-muted-foreground">{elective.note[locale]}</p>
        )}

        {choiceIds && choiceIds.length > 0 && (
          <div className="space-y-2">
            {completed.has(slot.key) && !activeChoiceId && (
              <p className="font-mono text-[11px] text-foreground">{t('choiceRequiredHint')}</p>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                {t('choiceTaken')}:
              </span>
              {choiceIds.map((courseId) => {
                const choiceCourse = COURSES[courseId]
                const active = completed.has(courseId)
                return (
                  <button
                    key={courseId}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelectChoiceCourse(slot.key, courseId, choiceIds)}
                    title={choiceCourse.title[locale]}
                    className={cn(
                      'rounded-lg border px-2.5 py-1 font-mono text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      active
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-foreground hover:border-primary',
                    )}
                  >
                    {choiceCourse.code[locale]}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {!choiceIds && elective.choiceCodes && elective.choiceCodes.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              {t('electiveOptionsLabel')}:
            </span>
            {elective.choiceCodes.map((code) => (
              <span
                key={code.en}
                className="rounded-lg border border-border bg-card px-2 py-0.5 font-mono text-[11px] font-medium text-foreground"
              >
                {code[locale]}
              </span>
            ))}
          </div>
        )}

        <div className="pt-1">
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg font-mono text-[11px] text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t('officialSequenceLink')}
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </>
  )

  if (isModal) {
    return (
      <div
        ref={setContainerRef}
        onKeyDown={handleKeyDown}
        className="flex h-full min-h-0 flex-col bg-background text-foreground"
      >
        {content}
      </div>
    )
  }

  return (
    <aside
      ref={setContainerRef}
      aria-label={t('electiveDetailsLabel')}
      onKeyDown={handleKeyDown}
      className="flex h-full min-h-0 flex-col bg-background text-foreground"
    >
      {content}
    </aside>
  )
}
