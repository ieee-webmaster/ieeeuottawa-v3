'use client'

import React, { useEffect, useRef } from 'react'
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
  PrereqItem,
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
  onToggleComplete: (courseId: CourseId) => void
  onToggleSlotVariant?: (
    primaryId: CourseId,
    chosenId: CourseId,
    allIds: readonly CourseId[],
  ) => void
  onSelectCourse: (courseId: CourseId) => void
  onClose: () => void
}

function getCatalogueUrl(course: CourseDef<CourseId>, locale: Locale): string {
  const localizedCode = course.code[locale]
  const prefix = (localizedCode.split(' ')[0] ?? course.subject).toLowerCase()
  return locale === 'fr'
    ? `https://catalogue.uottawa.ca/fr/cours/${prefix}/`
    : `https://catalogue.uottawa.ca/en/courses/${prefix}/`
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
  onToggleComplete,
  onToggleSlotVariant,
  onSelectCourse,
  onClose,
}) => {
  const t = useTranslations('sequences')
  const containerRef = useRef<HTMLElement | null>(null)
  const closeBtnRef = useRef<HTMLButtonElement | null>(null)

  const activeSubstituteId = slotSubstitutes?.find((id) => completed.has(id))
  const readiness = evaluateCourseReadiness(course.id, completed, completedUnits, slotSubstitutes)
  const isCompleted = readiness === 'completed'
  const displayedCourse = activeSubstituteId ? COURSES[activeSubstituteId] : course
  const localizedCode = displayedCourse.code[locale]
  const allSlotVariantIds: readonly CourseId[] = slotSubstitutes?.length
    ? [course.id, ...slotSubstitutes]
    : [course.id]

  // Move focus into the inspector when opened/changed so keyboard users immediately reach its controls
  useEffect(() => {
    closeBtnRef.current?.focus()
  }, [course.id])

  // Trap Tab focus inside the modal sheet while the mobile/tablet backdrop is active
  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (!isModal || e.key !== 'Tab') return
    const root = containerRef.current
    if (!root) return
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

  const formatSeasonShort = (s: TermSeason) =>
    s === 'F' ? t('seasonShortF') : s === 'W' ? t('seasonShortW') : t('seasonShortS')

  const directUnlocks = Array.from(focus.directUnlocks).map((id) => COURSES[id])

  // Include both declared coreqs AND reverse coreqs highlighted in the graph
  const declaredCoreqIds = new Set<CourseId>()
  for (const item of course.coreqs ?? []) {
    if (typeof item === 'string') declaredCoreqIds.add(item)
    else item.oneOf.forEach((id) => declaredCoreqIds.add(id))
  }
  const reverseCoreqs = Array.from(focus.coreqs)
    .filter((id) => !declaredCoreqIds.has(id))
    .map((id) => COURSES[id])

  const hasCoreqSection = Boolean(course.coreqs?.length || reverseCoreqs.length)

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

  const renderPrereqRow = (item: PrereqItem<CourseId>, idx: number) => {
    const met = isPrereqItemMet(item, completed)
    const ids = typeof item === 'string' ? [item] : item.oneOf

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
              : 'border-border bg-background',
          )}
          aria-hidden="true"
        >
          {met ? <Check className="h-2.5 w-2.5 stroke-[3]" /> : null}
        </span>

        {ids.map((id, i) => {
          const target = COURSES[id]
          const inProgram = program.courseIds.has(id)
          const done = completed.has(id)
          const label = target.code[locale]
          return (
            <React.Fragment key={id}>
              {i > 0 && (
                <span className="font-mono text-[10px] uppercase text-muted-foreground">
                  {t('or')}
                </span>
              )}
              {inProgram ? (
                <button
                  type="button"
                  onClick={() => onSelectCourse(id)}
                  title={target.title[locale]}
                  className={cn(
                    'rounded-lg font-mono text-[11px] font-medium text-[hsl(var(--brand-blue))] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    done && 'line-through opacity-70',
                  )}
                >
                  {label}
                </button>
              ) : (
                <span
                  title={`${target.title[locale]}: ${t('externalNote')}`}
                  className={cn(
                    'font-mono text-[11px] text-muted-foreground',
                    done && 'line-through opacity-70',
                  )}
                >
                  {label}
                </span>
              )}
            </React.Fragment>
          )
        })}
      </div>
    )
  }

  return (
    <aside
      ref={containerRef}
      role={isModal ? 'dialog' : 'complementary'}
      aria-modal={isModal ? 'true' : undefined}
      aria-label={t('inspectorLabel')}
      onKeyDown={handleKeyDown}
      className="flex h-full min-h-0 flex-col bg-background text-foreground"
    >
      {/* Top Bar */}
      <div className="flex shrink-0 items-start justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">{localizedCode}</span>
            <span>{t('unitsLabel', { count: course.credits })}</span>
            {course.offered && <span>{course.offered.map(formatSeasonShort).join('/')}</span>}
            {slotNote && <span>{slotNote}</span>}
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

      {/* Scrollable Body (min-h-0 guarantees internal scroll on 320x568 screens) */}
      <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto px-4 py-3.5 sm:px-5 lg:grid-cols-[1.2fr_1fr_1fr] lg:gap-5">
        {/* Col 1: Description + Standing + Readiness + Catalogue */}
        <div className="flex flex-col justify-between gap-2.5">
          <div className="space-y-2">
            <p className="text-xs leading-relaxed text-muted-foreground">
              {displayedCourse.description[locale]}
            </p>
            {course.standingNote && (
              <p className="font-mono text-[11px] text-foreground/85">
                {t('statusStanding')}: {course.standingNote[locale]}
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
              href={getCatalogueUrl(course, locale)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg font-mono text-[11px] text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {t('catalogueLink')}
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Col 2: Prerequisites & Corequisites */}
        <div className="space-y-3">
          <section className="space-y-1.5">
            <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[hsl(var(--brand-blue))]">
              {t('prerequisites')}
            </h3>
            {course.prereqs && course.prereqs.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {course.prereqs.map((item, idx) => renderPrereqRow(item, idx))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">{t('noPrereqs')}</p>
            )}
          </section>

          {hasCoreqSection && (
            <section className="space-y-1.5">
              <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                {t('corequisites')}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(course.coreqs ?? []).map((item, idx) => renderPrereqRow(item, idx))}
                {reverseCoreqs.map((rev) => (
                  <button
                    key={rev.id}
                    type="button"
                    onClick={() => onSelectCourse(rev.id)}
                    title={rev.title[locale]}
                    className="rounded-lg border border-dashed border-border bg-card px-2 py-1 font-mono text-[11px] font-medium text-foreground transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {rev.code[locale]}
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
              {directUnlocks.map((dep) => (
                <button
                  key={dep.id}
                  type="button"
                  onClick={() => onSelectCourse(dep.id)}
                  title={dep.title[locale]}
                  className="rounded-lg border border-border bg-card px-2 py-1 font-mono text-[11px] font-medium text-foreground transition-colors hover:border-[hsl(var(--brand-garnet))] hover:text-[hsl(var(--brand-garnet))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {dep.code[locale]}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">{t('noUnlocks')}</p>
          )}
        </section>
      </div>
    </aside>
  )
}
