import React from 'react'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import enMessages from '../../messages/en.json'
import frMessages from '../../messages/fr.json'
import { CourseSequenceExplorer } from '@/components/CourseSequences/CourseSequenceExplorer'
import { computeRoutedEdges, type NodeBox } from '@/components/CourseSequences/routeEdges'
import { COURSES } from '@/data/course-sequences/courses'
import {
  analyzeFocus,
  areCourseCoreqsMet,
  areCoursePrereqsMet,
  ELG_STREAM_ORDER,
  evaluateCourseReadiness,
  isPrereqItemMet,
  resolveEffectiveEdges,
  resolveProgram,
} from '@/data/course-sequences/programs'
import type { ElgStreamId, ProgramBaseId, ProgramModifierId } from '@/data/course-sequences/types'

function segmentEntersRectInterior(
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  box: NodeBox,
  margin = 1,
): boolean {
  const minX = Math.min(p1.x, p2.x)
  const maxX = Math.max(p1.x, p2.x)
  const minY = Math.min(p1.y, p2.y)
  const maxY = Math.max(p1.y, p2.y)

  if (Math.abs(p1.y - p2.y) < 0.5) {
    const y = p1.y
    if (y <= box.top + margin || y >= box.bottom - margin) return false
    return maxX > box.left + margin && minX < box.right - margin
  }
  if (Math.abs(p1.x - p2.x) < 0.5) {
    const x = p1.x
    if (x <= box.left + margin || x >= box.right - margin) return false
    return maxY > box.top + margin && minY < box.bottom - margin
  }
  return false
}

const ALL_VARIANT_SCENARIOS: Array<{
  base: ProgramBaseId
  mods: ProgramModifierId[]
  stream: ElgStreamId
  expectedCredits: number
  expectedTerms: number
}> = [
  { base: 'seg', mods: [], stream: 'T', expectedCredits: 120, expectedTerms: 8 },
  { base: 'seg', mods: ['management'], stream: 'T', expectedCredits: 120, expectedTerms: 8 },
  { base: 'ceg', mods: [], stream: 'T', expectedCredits: 129, expectedTerms: 8 },
  { base: 'ceg', mods: ['management'], stream: 'T', expectedCredits: 132, expectedTerms: 8 },
  ...ELG_STREAM_ORDER.map((stream) => ({
    base: 'elg' as const,
    mods: [] as ProgramModifierId[],
    stream,
    expectedCredits: 123,
    expectedTerms: 8,
  })),
  ...ELG_STREAM_ORDER.map((stream) => ({
    base: 'elg' as const,
    mods: ['management'] as ProgramModifierId[],
    stream,
    expectedCredits: 135,
    expectedTerms: 8,
  })),
  ...ELG_STREAM_ORDER.map((stream) => ({
    base: 'elg' as const,
    mods: ['computing-tech'] as ProgramModifierId[],
    stream,
    expectedCredits: 153,
    expectedTerms: 10,
  })),
  ...ELG_STREAM_ORDER.map((stream) => ({
    base: 'elg' as const,
    mods: ['computing-tech', 'management'] as ProgramModifierId[],
    stream,
    expectedCredits: 162,
    expectedTerms: 10,
  })),
  { base: 'bmdes', mods: [], stream: 'T', expectedCredits: 120, expectedTerms: 8 },
  { base: 'bmdes', mods: ['cs-track'], stream: 'T', expectedCredits: 120, expectedTerms: 8 },
  { base: 'bmg-ct', mods: [], stream: 'T', expectedCredits: 162, expectedTerms: 10 },
  { base: 'chg-ct', mods: [], stream: 'T', expectedCredits: 162, expectedTerms: 10 },
  { base: 'cvg-ct', mods: [], stream: 'T', expectedCredits: 162, expectedTerms: 10 },
  { base: 'mcg-ct', mods: [], stream: 'T', expectedCredits: 162, expectedTerms: 10 },
  { base: 'mcg-ct', mods: ['management'], stream: 'T', expectedCredits: 162, expectedTerms: 10 },
]

describe('course catalog & official 2025-2026 uOttawa sequences', () => {
  it('validates catalog key consistency, prerequisites, and bilingual EN/FR codes', () => {
    const allIds = new Set(Object.keys(COURSES))
    for (const [key, course] of Object.entries(COURSES)) {
      expect(course.id).toBe(key)
      expect(course.code.en).toMatch(/^[A-Z]{3} \d{4,5}$/)
      expect(course.code.fr).toMatch(/^[A-Z]{3} \d{4,5}$/)
      expect(course.title.en.length).toBeGreaterThan(2)
      expect(course.title.fr.length).toBeGreaterThan(2)

      for (const req of [...(course.prereqs ?? []), ...(course.coreqs ?? [])]) {
        const ids =
          typeof req === 'string'
            ? [req]
            : req.oneOf.flatMap((atom) => (typeof atom === 'string' ? [atom] : atom.allOf))
        for (const id of ids) {
          expect(allIds.has(id), `Invalid prereq "${id}" on ${key}`).toBe(true)
        }
      }
    }

    expect(COURSES.ENG1112.code).toEqual({ en: 'ENG 1112', fr: 'FRA 1528' })
    expect(COURSES.STA2391.code).toEqual({ en: 'STA 2391', fr: 'STA 2791' })
    expect(COURSES.CSI2372.code).toEqual({ en: 'CSI 2372', fr: 'CSI 2772' })
    expect(COURSES.PHY1124.code).toEqual({ en: 'PHY 1124', fr: 'PHY 1524' })
    expect(COURSES.PHY1331.code).toEqual({ en: 'PHY 1331', fr: 'PHY 1731' })
    expect(COURSES.SEG2900.code).toEqual({ en: 'SEG 2900', fr: 'SEG 2900' })
    expect(COURSES.SED3115.code).toEqual({ en: 'SED 3115', fr: 'SED 3515' })
    expect(COURSES.CHG4250.credits).toBe(9)
    expect(COURSES.MCG1101.credits).toBe(1)
    expect(COURSES.MCG1102.credits).toBe(2)
    expect(COURSES.CVG4907.credits).toBe(3)
    expect(COURSES.MCG43221.code).toEqual({ en: 'MCG 43221', fr: 'MCG 47221' })
    expect(COURSES.MCG43662.code).toEqual({ en: 'MCG 43662', fr: 'MCG 47662' })
    expect(COURSES.CVG3106.code).toEqual({ en: 'CVG 3106', fr: 'CVG 3506' })
    expect(COURSES.CVG3132.code).toEqual({ en: 'CVG 3132', fr: 'CVG 3532' })
    expect(COURSES.CVG3148.code).toEqual({ en: 'CVG 3148', fr: 'CVG 3548' })
    expect(COURSES.MCG43221.title.en).toMatch(/Capstone/i)
  })

  it('matches official 2025-2026 credit totals, term loads, and chronological DAG invariants across all 31 variants', () => {
    expect(ALL_VARIANT_SCENARIOS.length).toBe(31)

    for (const locale of ['en', 'fr'] as const) {
      for (const s of ALL_VARIANT_SCENARIOS) {
        const resolved = resolveProgram(s.base, s.mods, s.stream, locale)
        const tag = `${locale}:${s.base}+[${s.mods.join(',')}]+${s.stream}`

        expect(resolved.totalCredits, `${tag} credits`).toBe(s.expectedCredits)
        expect(resolved.terms.length, `${tag} terms`).toBe(s.expectedTerms)

        for (const term of resolved.terms) {
          expect(term.slots.length, `${tag} ${term.id} non-empty`).toBeGreaterThan(0)
          // BMG+CT Y1W and ELG+Management Y3W legitimately have 7 published courses
          const isPublishedSevenSlotTerm =
            (s.base === 'bmg-ct' && term.id === 'y1-w') ||
            (s.base === 'elg' &&
              s.mods.includes('management') &&
              !s.mods.includes('computing-tech') &&
              term.id === 'y3-w')
          const maxAllowed = isPublishedSevenSlotTerm ? 7 : 6
          expect(
            term.slots.length,
            `${tag} ${term.id} <= ${maxAllowed} courses`,
          ).toBeLessThanOrEqual(maxAllowed)
        }

        for (const edge of resolved.edges) {
          const fromIdx = resolved.termIndexByKey.get(edge.from)
          const toIdx = resolved.termIndexByKey.get(edge.to)
          expect(fromIdx, `${tag} ${edge.from}`).toBeDefined()
          expect(toIdx, `${tag} ${edge.to}`).toBeDefined()
          if (fromIdx === undefined || toIdx === undefined) continue
          if (edge.kind === 'prereq') {
            expect(fromIdx, `${tag} prereq ${edge.from} -> ${edge.to}`).toBeLessThan(toIdx)
          } else {
            expect(fromIdx, `${tag} coreq ${edge.from} -> ${edge.to}`).toBeLessThanOrEqual(toIdx)
          }
        }
      }
    }
  })

  it('verifies exact faculty term placements for ELG+CT, ELG+Management, and relocated base slots', () => {
    // Plain ELG + Computing Technology puts the Year 4 technical elective in Fall for all 5 streams
    for (const stream of ELG_STREAM_ORDER) {
      const elgCt = resolveProgram('elg', ['computing-tech'], stream)
      const y4f = elgCt.terms.find((t) => t.id === 'y4-f')
      const y4w = elgCt.terms.find((t) => t.id === 'y4-w')
      expect(
        y4f?.slots.some((s) => s.kind === 'elective' && s.elective.electiveKind === 'TECHNICAL'),
      ).toBe(true)
      expect(
        y4w?.slots.some((s) => s.kind === 'elective' && s.elective.electiveKind === 'TECHNICAL'),
      ).toBe(false)
    }

    // ELG + Management puts ADM 3313 in Y3F and ADM 2320 & GNG 4170 in Y3W while preserving elg-his-phi slotId
    const elgMgmt = resolveProgram('elg', ['management'], 'T')
    expect(elgMgmt.termIndexByCourse.get('ADM3313')).toBe(4) // y3-f
    expect(elgMgmt.termIndexByCourse.get('ADM2320')).toBe(5) // y3-w
    expect(elgMgmt.termIndexByCourse.get('GNG4170')).toBe(5) // y3-w
    expect(elgMgmt.trackableKeys.has('elg-his-phi')).toBe(true)

    // SEG + Management relocates GNG 1105 without tagging it as addedByModifier
    const segMgmt = resolveProgram('seg', ['management'])
    const y4f = segMgmt.terms.find((t) => t.id === 'y4-f')
    const gngSlot = y4f?.slots.find((s) => s.kind === 'course' && s.courseId === 'GNG1105')
    expect(gngSlot).toBeDefined()
    expect(gngSlot?.addedByModifier).toBeUndefined()

    // MCG+CT places STA 2391 in Year 4 Fall in EN and Year 4 Winter in FR
    const mcgEn = resolveProgram('mcg-ct', [], 'T', 'en')
    const mcgFr = resolveProgram('mcg-ct', [], 'T', 'fr')
    const enStaIdx = mcgEn.termIndexByCourse.get('STA2391')
    const frStaIdx = mcgFr.termIndexByCourse.get('STA2391')
    expect(enStaIdx).toBeDefined()
    expect(frStaIdx).toBeDefined()
    if (enStaIdx !== undefined) expect(mcgEn.terms[enStaIdx]?.id).toBe('y4-f')
    if (frStaIdx !== undefined) expect(mcgFr.terms[frStaIdx]?.id).toBe('y4-w')
  })

  it('evaluates official physics, SED, CO-OP milestone, MCG capstone, CHM/CHG/CVG/STA, and standing readiness rules accurately', () => {
    // GNG 1105 requires 4U Physics/Functions/Calculus standing check; MAT 1322 and STA 2391 accept MAT 1321 + MAT 1325/1332 coreqs
    expect(evaluateCourseReadiness('GNG1105', new Set())).toBe('check-standing')
    expect(evaluateCourseReadiness('MAT1322', new Set(['MAT1321']))).toBe('ready')
    expect(evaluateCourseReadiness('STA2391', new Set(['MAT1321', 'MAT1322']))).toBe('ready')
    expect(evaluateCourseReadiness('STA2391', new Set(['MAT1320', 'MAT1325']))).toBe('ready')
    expect(evaluateCourseReadiness('STA2391', new Set(['MAT1330', 'MAT1332']))).toBe('ready')
    expect(evaluateCourseReadiness('MAT2322', new Set(['MAT1322']))).toBe('check-standing')
    expect(evaluateCourseReadiness('MAT2322', new Set(['MAT1332', 'MAT1341']))).toBe('ready')
    expect(evaluateCourseReadiness('MAT2384', new Set(['MAT1325', 'MAT1341']))).toBe('ready')
    expect(evaluateCourseReadiness('CEG3185', new Set())).toBe('coreq-needed')
    expect(evaluateCourseReadiness('CEG3185', new Set(['MAT2371']))).toBe('coreq-needed')
    expect(evaluateCourseReadiness('CEG3185', new Set(['MAT2371', 'STA2100']))).toBe('ready')

    // Upstream prereqs of a corequisite (e.g. MAT 1320 -> STA 2391 when CEG 3185 is focused) stay upstream, never unlocks
    const ceg3185Focus = analyzeFocus('CEG3185', resolveProgram('ceg', []).edges)
    expect(ceg3185Focus.upstreamEdgeIds.has('MAT1320->STA2391:prereq')).toBe(true)
    expect(ceg3185Focus.directUnlocks.has('STA2391')).toBe(false)
    expect(ceg3185Focus.transitiveUnlocks.has('STA2391')).toBe(false)

    // PHY 1124: prereq MAT 1320 or MAT 1321, NO MAT 1322 coreq -> flags OAC/4U check-standing
    expect(areCoursePrereqsMet('PHY1124', new Set(['MAT1320']))).toBe(true)
    expect(areCoursePrereqsMet('PHY1124', new Set(['MAT1321']))).toBe(true)
    expect(areCourseCoreqsMet('PHY1124', new Set(['MAT1320']))).toBe(true)
    expect(evaluateCourseReadiness('PHY1124', new Set(['MAT1321']))).toBe('check-standing')
    expect(COURSES.PHY1124.standingNote?.en).toMatch(/OAC or 4U/i)

    // Effective edges update when PHY 1331 substitutes for PHY 1124 in CEG (MAT 1320 switches from prereq to coreq)
    const ceg = resolveProgram('ceg', [])
    expect(ceg.edges.find((e) => e.from === 'MAT1320' && e.to === 'PHY1124')?.kind).toBe('prereq')
    const cegWithPhy1331Edges = resolveEffectiveEdges(ceg, new Set(['PHY1331']))
    expect(cegWithPhy1331Edges.find((e) => e.from === 'MAT1320' && e.to === 'PHY1124')?.kind).toBe(
      'coreq',
    )
    expect(cegWithPhy1331Edges.find((e) => e.from === 'PHY1124' && e.to === 'PHY2323')?.kind).toBe(
      'prereq',
    )

    // PHY 1321 / PHY 1331 / PHY 1322: accept all 4 calculus corequisites (MAT 1320/1321/1327/1330); PHY 1321 notes OAC/4U
    expect(evaluateCourseReadiness('PHY1321', new Set(['MAT1321']))).toBe('check-standing')
    expect(evaluateCourseReadiness('PHY1331', new Set(['MAT1327']))).toBe('ready')
    expect(COURSES.PHY1321.standingNote?.en).toMatch(/OAC or 4U/i)
    expect(evaluateCourseReadiness('PHY1322', new Set(['PHY1331']))).toBe('coreq-needed')
    expect(evaluateCourseReadiness('PHY1322', new Set(['MAT1330']))).toBe('check-standing')
    expect(evaluateCourseReadiness('PHY1322', new Set(['PHY1331', 'MAT1321']))).toBe('ready')

    // PHY 2323: (MAT 2121 | 2122 | 2322) + (PHY 1124 | PHY 1121+1122 | PHY 1321+1322 | PHY 1331 | PHY 1322)
    expect(evaluateCourseReadiness('PHY2323', new Set(['MAT2322', 'PHY1124']))).toBe('ready')
    expect(evaluateCourseReadiness('PHY2323', new Set(['MAT2322', 'PHY1331']))).toBe('ready')
    expect(evaluateCourseReadiness('PHY2323', new Set(['MAT2122', 'PHY1322']))).toBe('ready')
    expect(evaluateCourseReadiness('PHY2323', new Set(['MAT2322', 'PHY1121']))).toBe(
      'prereqs-needed',
    )
    expect(evaluateCourseReadiness('PHY2323', new Set(['MAT2322', 'PHY1121', 'PHY1122']))).toBe(
      'ready',
    )

    // Substitute tracking: marking PHY 1331 marks PHY 1321 or PHY 1124 slot completed
    expect(evaluateCourseReadiness('PHY1321', new Set(['PHY1331']), 0, ['PHY1331'])).toBe(
      'completed',
    )
    expect(evaluateCourseReadiness('PHY1124', new Set(['PHY1331']), 0, ['PHY1331'])).toBe(
      'completed',
    )

    // CHM 2330: requires chemistry, MAT 1322, AND physics alternative
    expect(evaluateCourseReadiness('CHM2330', new Set(['CHM1311', 'MAT1322']))).toBe(
      'prereqs-needed',
    )
    expect(evaluateCourseReadiness('CHM2330', new Set(['CHM1311', 'MAT1322', 'PHY1122']))).toBe(
      'ready',
    )

    // CHG 3112: (CHG 2324 | CHG 3324) + (ECO 1192 | GNG 2101) + coreq CHG 3111
    expect(evaluateCourseReadiness('CHG3112', new Set(['CHG2324', 'CHG3111']))).toBe(
      'prereqs-needed',
    )
    expect(evaluateCourseReadiness('CHG3112', new Set(['CHG2324', 'CHG3111', 'ECO1192']))).toBe(
      'ready',
    )
    expect(evaluateCourseReadiness('CHG3112', new Set(['CHG3324', 'CHG3111', 'GNG2101']))).toBe(
      'ready',
    )

    // CVG 3120 requires STA 2391; STA 2391 requires MAT 1320 + coreq MAT 1322
    expect(evaluateCourseReadiness('CVG3120', new Set(['CVG2116']))).toBe('prereqs-needed')
    expect(evaluateCourseReadiness('CVG3120', new Set(['STA2391']))).toBe('ready')
    expect(evaluateCourseReadiness('STA2391', new Set(['MAT1322']))).toBe('prereqs-needed')
    expect(evaluateCourseReadiness('STA2391', new Set(['MAT1320']))).toBe('coreq-needed')
    expect(evaluateCourseReadiness('STA2391', new Set(['MAT1320', 'MAT1322']))).toBe('ready')

    // SED 3115: accepts SED 1115 or ITI 1120
    expect(isPrereqItemMet({ oneOf: ['SED1115', 'ITI1120'] }, new Set(['SED1115']))).toBe(true)
    expect(isPrereqItemMet({ oneOf: ['SED1115', 'ITI1120'] }, new Set(['ITI1120']))).toBe(true)
    expect(evaluateCourseReadiness('SED3115', new Set(['SED1116']))).toBe('prereqs-needed')

    // SEG 4910: requires its 4 SEG prereqs AND at least 2 of SEG 2901/3901/3902/4901 (NOT SEG 4902)
    const segPrereqsOnly = new Set(['SEG3101', 'SEG3102', 'SEG3103', 'SEG3125'])
    expect(evaluateCourseReadiness('SEG4910', segPrereqsOnly)).toBe('standing-needed')
    expect(
      evaluateCourseReadiness('SEG4910', new Set([...segPrereqsOnly, 'seg-coop-1', 'seg-coop-5'])),
    ).toBe('standing-needed')
    expect(
      evaluateCourseReadiness('SEG4910', new Set([...segPrereqsOnly, 'seg-coop-1', 'seg-coop-4'])),
    ).toBe('ready')

    // MCG 43661 (BMG+CT Capstone): requires MCG 3143|3341 and accepts MCG 3153 in place of MCG 3130
    const bmgPartial = new Set(['MCG2131', 'MCG3110', 'MCG3130', 'MCG3131', 'MCG3141', 'MCG3340'])
    expect(evaluateCourseReadiness('MCG43661', bmgPartial)).toBe('prereqs-needed')
    expect(evaluateCourseReadiness('MCG43661', new Set([...bmgPartial, 'MCG3143']))).toBe('ready')
    expect(
      evaluateCourseReadiness(
        'MCG43661',
        new Set(['MCG2131', 'MCG3110', 'MCG3153', 'MCG3131', 'MCG3145', 'MCG3341']),
      ),
    ).toBe('ready')

    // ADM 3313: requires 45 completed units
    expect(evaluateCourseReadiness('ADM3313', new Set(), 30)).toBe('standing-needed')
    expect(evaluateCourseReadiness('ADM3313', new Set(), 45)).toBe('ready')

    // Corequisite edges do not pollute directUnlocks; CHG 3112 connects to its ECO/GNG choice slot
    const seg = resolveProgram('seg', [])
    const mat1320Focus = analyzeFocus('MAT1320', seg.edges)
    expect(mat1320Focus.directUnlocks.has('PHY1321')).toBe(false)
    expect(mat1320Focus.coreqs.has('PHY1321')).toBe(true)

    const chgCt = resolveProgram('chg-ct', [])
    const chg3112Focus = analyzeFocus('CHG3112', chgCt.edges)
    expect(chg3112Focus.directPrereqs.has('chg-ct-eco-gng')).toBe(true)

    // Slot-specific & variant-specific elective rules:
    // - ELG Telecoms Y4W uses Winter list (2) without Fall CEG 4158
    // - ELG+CT+Mgmt Telecoms Y4W excludes CEG 4190; ELG+CT and ELG+Mgmt Fall lists exclude CEG 3185
    const elgT = resolveProgram('elg', [], 'T')
    const elgTWinterTech = elgT.terms
      .find((t) => t.id === 'y4-w')
      ?.slots.find((s) => s.kind === 'elective' && s.key === 'elg-t-tech-1')
    expect(elgTWinterTech?.kind === 'elective' && elgTWinterTech.elective.note?.en).toMatch(
      /Technical Elective \(2\), Winter list/i,
    )
    expect(elgTWinterTech?.kind === 'elective' && elgTWinterTech.elective.note?.en).toMatch(
      /CEG 4187 has never been offered/i,
    )
    expect(elgTWinterTech?.kind === 'elective' && elgTWinterTech.elective.note?.en).toMatch(
      /CEG 4396 has not been offered since 2020/i,
    )
    expect(elgTWinterTech?.kind === 'elective' && elgTWinterTech.elective.note?.en).not.toMatch(
      /CEG 4158/,
    )
    const elgTCtMgmt = resolveProgram('elg', ['computing-tech', 'management'], 'T')
    const elgTCtMgmtWinter = elgTCtMgmt.terms
      .find((t) => t.id === 'y4-w')
      ?.slots.find((s) => s.kind === 'elective' && s.key === 'elg-t-ct-tech-1')
    expect(
      elgTCtMgmtWinter?.kind === 'elective' ? elgTCtMgmtWinter.elective.note?.en : '',
    ).not.toMatch(/CEG 4190/)
    expect(
      elgTCtMgmtWinter?.kind === 'elective' ? elgTCtMgmtWinter.elective.note?.fr : '',
    ).not.toMatch(/CEG 4590/)
    const elgTCt = resolveProgram('elg', ['computing-tech'], 'T')
    const elgTCtFall = elgTCt.terms
      .find((t) => t.id === 'y4-f')
      ?.slots.find((s) => s.kind === 'elective' && s.key === 'elg-t-ct-tech-1')
    expect(elgTCtFall?.kind === 'elective' ? elgTCtFall.elective.note?.en : '').not.toMatch(
      /CEG 3185/,
    )
    const elgSMgmt = resolveProgram('elg', ['management'], 'S')
    const elgSMgmtFall = elgSMgmt.terms
      .find((t) => t.id === 'y4-f')
      ?.slots.find((s) => s.kind === 'elective' && s.key === 'elg-s-tech-1')
    expect(elgSMgmtFall?.kind === 'elective' ? elgSMgmtFall.elective.note?.en : '').not.toMatch(
      /CEG 3185/,
    )
    const segTech = seg.terms
      .find((t) => t.id === 'y4-f')
      ?.slots.find((s) => s.kind === 'elective' && s.key === 'seg-tech-1')
    expect(segTech?.kind === 'elective' && segTech.elective.note?.en).toMatch(/CSI 2120/)
    const cvgCt = resolveProgram('cvg-ct', [])
    const cvgEcoGng = cvgCt.terms
      .flatMap((t) => t.slots)
      .find((s) => s.kind === 'elective' && s.key === 'cvg-ct-eco-gng')
    expect(cvgEcoGng?.kind).toBe('elective')
    expect(cvgEcoGng?.kind === 'elective' ? cvgEcoGng.elective.note?.en : '').not.toMatch(
      /CHG 3112/,
    )
  })

  it('routes every SVG edge through gutters with ZERO card-interior intersections across all 31 variants', () => {
    for (const cfg of ALL_VARIANT_SCENARIOS) {
      const resolved = resolveProgram(cfg.base, cfg.mods, cfg.stream)
      const courseBoxes = new Map<string, NodeBox>()
      const allBoxes: NodeBox[] = []

      const areaLeft = 116
      const areaWidth = 1080
      const colGap = 20
      const cardHeight = 60
      const rowStep = 108

      resolved.terms.forEach((term, rowIdx) => {
        const count = term.slots.length
        const colW = (areaWidth - colGap * (count - 1)) / count
        const top = rowIdx * rowStep
        term.slots.forEach((slot, colIdx) => {
          const left = areaLeft + colIdx * (colW + colGap)
          const box: NodeBox = {
            id: slot.key,
            row: rowIdx,
            left,
            right: left + colW,
            top,
            bottom: top + cardHeight,
            centerX: left + colW / 2,
            centerY: top + cardHeight / 2,
          }
          allBoxes.push(box)
          courseBoxes.set(slot.key, box)
        })
      })

      const routed = computeRoutedEdges(resolved.edges, courseBoxes, allBoxes)
      expect(routed.length).toBe(resolved.edges.length)

      let intersections = 0
      for (const item of routed) {
        for (let i = 0; i < item.points.length - 1; i++) {
          const p1 = item.points[i]
          const p2 = item.points[i + 1]
          if (!p1 || !p2) continue
          for (const box of allBoxes) {
            if (box.id === item.edge.from || box.id === item.edge.to) continue
            if (segmentEntersRectInterior(p1, p2, box)) {
              intersections++
            }
          }
        }
      }

      expect(
        intersections,
        `Found ${intersections} crossings in ${cfg.base}+[${cfg.mods.join(',')}]+${cfg.stream}`,
      ).toBe(0)
    }
  })
})

describe('CourseSequenceExplorer UI, storage isolation & accessibility', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.history.replaceState(null, '', '/en/sequences')
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  const readStoredProgress = (): Record<string, string[]> => {
    const raw: unknown = JSON.parse(
      window.localStorage.getItem('ieee-uottawa:completed-courses:v2') ?? '{}',
    )
    const out: Record<string, string[]> = {}
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      for (const [k, v] of Object.entries(raw)) {
        if (Array.isArray(v)) {
          out[k] = v.filter((item): item is string => typeof item === 'string')
        }
      }
    }
    return out
  }

  const renderExplorer = (locale: 'en' | 'fr' = 'en') => {
    const providerProps: React.ComponentProps<typeof NextIntlClientProvider> = {
      locale,
      messages: locale === 'fr' ? frMessages : enMessages,
      children: React.createElement(CourseSequenceExplorer, { locale }),
    }
    return render(React.createElement(NextIntlClientProvider, providerProps))
  }

  it(
    'hides inapplicable options per major and filters incompatible URL options on load',
    { timeout: 15_000 },
    async () => {
      window.history.replaceState(null, '', '/en/sequences?program=seg&options=computing-tech')
      renderExplorer('en')

      expect(screen.getByRole('button', { name: /\+ Management Option/i })).toBeTruthy()
      expect(screen.queryByRole('button', { name: /\+ Computing Technology/i })).toBeNull()

      // Switching to ELG exposes readable specialization stream labels (not single letters)
      fireEvent.click(screen.getByRole('button', { name: 'ELG' }))
      const ctBtn = screen.getByRole('button', { name: /\+ Computing Technology/i })
      expect(ctBtn.getAttribute('aria-pressed')).toBe('false')
      const streamGroup = screen.getByRole('group', { name: /4th-Year Stream/i })
      expect(within(streamGroup).getByRole('button', { name: 'Telecoms' })).toBeTruthy()
      expect(within(streamGroup).getByRole('button', { name: 'Systems' })).toBeTruthy()
      expect(within(streamGroup).getByRole('button', { name: 'Power' })).toBeTruthy()

      // All remaining Computing Technology dual-degree majors are selectable, and MCG+CT exposes Management Option
      fireEvent.click(screen.getByRole('button', { name: 'BMG+CT' }))
      expect(screen.getAllByText('ANP 1106').length).toBeGreaterThan(0)
      expect(screen.queryByRole('button', { name: /\+ Management Option/i })).toBeNull()

      fireEvent.click(screen.getByRole('button', { name: 'CHG+CT' }))
      expect(screen.getAllByText('CHG 4250').length).toBeGreaterThan(0)

      fireEvent.click(screen.getByRole('button', { name: 'CVG+CT' }))
      expect(screen.getAllByText('CVG 4907').length).toBeGreaterThan(0)

      fireEvent.click(screen.getByRole('button', { name: 'MCG+CT' }))
      expect(screen.getAllByText('MCG 43221').length).toBeGreaterThan(0)
      const mcgMgmtBtn = screen.getByRole('button', { name: /\+ Management Option/i })
      fireEvent.click(mcgMgmtBtn)
      expect(mcgMgmtBtn.getAttribute('aria-pressed')).toBe('true')
      expect(screen.getAllByText('ADM 3313').length).toBeGreaterThan(0)
    },
  )

  it(
    'isolates per-program progress on reset and falls back cleanly if localStorage throws',
    { timeout: 15_000 },
    () => {
      renderExplorer('en')

      // Mark MAT 1320 in SEG
      const segMat = screen.getAllByRole('checkbox', { name: /Mark MAT 1320 completed/i })[0]
      expect(segMat).toBeDefined()
      if (!segMat) return
      fireEvent.click(segMat)
      expect(segMat.getAttribute('aria-checked')).toBe('true')
      expect(screen.queryByRole('complementary', { name: /Course details/i })).toBeNull()

      // Switch to CEG, mark MAT 1320 in CEG, then reset CEG
      fireEvent.click(screen.getByRole('button', { name: 'CEG' }))
      const cegMat = screen.getAllByRole('checkbox', { name: /Mark MAT 1320 completed/i })[0]
      expect(cegMat).toBeDefined()
      if (!cegMat) return
      fireEvent.click(cegMat)
      expect(cegMat.getAttribute('aria-checked')).toBe('true')

      fireEvent.click(screen.getByRole('button', { name: /Reset completed courses for CEG/i }))
      expect(
        screen
          .getAllByRole('checkbox', { name: /Mark MAT 1320 completed/i })[0]
          ?.getAttribute('aria-checked'),
      ).toBe('false')

      // Switch back to SEG -> SEG's MAT 1320 must still be completed!
      fireEvent.click(screen.getByRole('button', { name: 'SEG' }))
      expect(
        screen
          .getAllByRole('checkbox', { name: /Mark MAT 1320 incomplete/i })[0]
          ?.getAttribute('aria-checked'),
      ).toBe('true')

      // Verify write-only localStorage throw (getItem works, setItem throws QuotaExceededError) still persists in memory
      const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('QuotaExceededError')
      })
      const itiCheck = screen.getAllByRole('checkbox', { name: /Mark ITI 1120 completed/i })[0]
      expect(itiCheck).toBeDefined()
      if (!itiCheck) return
      fireEvent.click(itiCheck)
      expect(itiCheck.getAttribute('aria-checked')).toBe('true')
      // Visible warning notice explains failed save is temporary
      expect(screen.getByText(/Progress could not be saved/i)).toBeTruthy()

      // Dispatching an unrelated storage event (sessionStorage or null key) must NOT discard in-memory fallback progress
      window.dispatchEvent(
        new StorageEvent('storage', { key: null, storageArea: window.sessionStorage }),
      )
      window.dispatchEvent(
        new StorageEvent('storage', { key: null, storageArea: window.localStorage }),
      )
      expect(
        screen
          .getAllByRole('checkbox', { name: /Mark ITI 1120 incomplete/i })[0]
          ?.getAttribute('aria-checked'),
      ).toBe('true')

      // Simulate Tab B saving BOTH CEG and SAME-PROGRAM (SEG PHY1321) progress while Tab A writes are failing, then restore writes in Tab A
      setItemSpy.mockRestore()
      const rawFromTabB = readStoredProgress()
      rawFromTabB.ceg = ['CEG2136']
      rawFromTabB.seg = [...(rawFromTabB.seg ?? []), 'PHY1321']
      window.localStorage.setItem('ieee-uottawa:completed-courses:v2', JSON.stringify(rawFromTabB))

      // Next write in Tab A (SEG) recovers storage, clears save-failure notice, and preserves Tab B + Tab A edits
      const engCheck = screen.getAllByRole('checkbox', { name: /Mark ENG 1112 completed/i })[0]
      expect(engCheck).toBeDefined()
      if (!engCheck) return
      fireEvent.click(engCheck)
      expect(screen.queryByText(/Progress could not be saved/i)).toBeNull()
      const recovered = readStoredProgress()
      expect(recovered.seg).toContain('ITI1120')
      expect(recovered.seg).toContain('ENG1112')
      expect(recovered.seg).toContain('PHY1321')
      expect(recovered.ceg).toContain('CEG2136')

      // Cross-tab substitute exclusivity: Tab A fails write on CEG PHY 1124 card checkbox while Tab B saves PHY 1331
      fireEvent.click(screen.getByRole('button', { name: 'CEG' }))
      const cegFailSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('QuotaExceededError')
      })
      const cegPhy1124 = screen.getAllByRole('checkbox', { name: /Mark PHY 1124 completed/i })[0]
      expect(cegPhy1124).toBeDefined()
      if (!cegPhy1124) return
      fireEvent.click(cegPhy1124)
      cegFailSpy.mockRestore()
      const tabBCeg = readStoredProgress()
      tabBCeg.ceg = [...(tabBCeg.ceg ?? []), 'PHY1331']
      window.localStorage.setItem('ieee-uottawa:completed-courses:v2', JSON.stringify(tabBCeg))
      const cegMat1320 = screen.getAllByRole('checkbox', { name: /Mark MAT 1320 completed/i })[0]
      expect(cegMat1320).toBeDefined()
      if (!cegMat1320) return
      fireEvent.click(cegMat1320)
      const recoveredCeg = readStoredProgress().ceg ?? []
      expect(recoveredCeg).toContain('PHY1124')
      expect(recoveredCeg).not.toContain('PHY1331')
      expect(recoveredCeg).toContain('MAT1320')

      // Verify read+write throw also continues working cleanly, then recover storage before ending test
      const failSet = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('QuotaExceededError')
      })
      const failGet = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('SecurityError')
      })
      const gngCheck = screen.getAllByRole('checkbox', { name: /Mark GNG 1105 completed/i })[0]
      expect(gngCheck).toBeDefined()
      if (!gngCheck) return
      fireEvent.click(gngCheck)
      expect(gngCheck.getAttribute('aria-checked')).toBe('true')
      failSet.mockRestore()
      failGet.mockRestore()
      // Clicking Retry save recovers pending progress, clears the alert, and preserves keyboard focus
      const retryBtn = screen.getByRole('button', { name: /Retry save/i })
      retryBtn.focus()
      fireEvent.click(retryBtn)
      expect(screen.queryByRole('alert')).toBeNull()
      expect(document.activeElement).not.toBe(document.body)
      expect(readStoredProgress().ceg).toContain('GNG1105')
      const resetBtn = screen.getByRole('button', { name: /Reset completed courses/i })
      resetBtn.focus()
      fireEvent.click(resetBtn)
      expect(document.activeElement).toBe(screen.getByRole('textbox', { name: /Search courses/i }))
      expect(screen.queryByText(/Progress could not be saved/i)).toBeNull()
    },
  )

  it(
    'supports compact choice search (EVS1101), reverse corequisites, substitute details, elective inspector, and French A/H/É codes',
    { timeout: 15_000 },
    () => {
      renderExplorer('en')

      // Compact search for choice code EVS1101 finds the PHY 2390 / EVS 1101 slot
      const enSearch = screen.getByRole('textbox', { name: /Search courses/i })
      fireEvent.change(enSearch, { target: { value: 'EVS1101' } })
      expect(screen.getByText(/1 match/i)).toBeTruthy()

      // Activating Clear search (and pressing Escape while focused on it) clears the query and returns focus to search
      const clearSearchBtn = screen.getByRole('button', { name: /Clear search/i })
      clearSearchBtn.focus()
      fireEvent.keyDown(window, { key: 'Escape' })
      expect(document.activeElement).toBe(enSearch)
      fireEvent.change(enSearch, { target: { value: 'EVS1101' } })
      const clearSearchBtn2 = screen.getByRole('button', { name: /Clear search/i })
      clearSearchBtn2.focus()
      fireEvent.click(clearSearchBtn2)
      expect(document.activeElement).toBe(enSearch)

      // Clicking MAT 1320 in SEG shows reverse corequisite PHY 1321 under "Required as corequisite by"
      const matBtn = screen.getAllByRole('button').find((b) => b.textContent?.includes('MAT 1320'))
      expect(matBtn).toBeDefined()
      if (!matBtn) return
      fireEvent.click(matBtn)
      const inspector = screen.getByRole('complementary', { name: /Course details/i })
      expect(within(inspector).getByText(/Required as corequisite by/i)).toBeTruthy()
      expect(within(inspector).getByRole('button', { name: 'PHY 1321' })).toBeTruthy()

      // Pressing Escape while focused on Clear search with desktop inspector open clears search first and keeps inspector open
      fireEvent.change(enSearch, { target: { value: 'MAT1320' } })
      const clearWhileOpen = screen.getByRole('button', { name: /Clear search/i })
      clearWhileOpen.focus()
      fireEvent.keyDown(window, { key: 'Escape' })
      expect(document.activeElement).toBe(enSearch)
      expect(screen.getByRole('complementary', { name: /Course details/i })).toBeTruthy()

      // Selecting PHY 1331 equivalent hides PHY 1321's 4U standing warning
      fireEvent.click(within(inspector).getByRole('button', { name: 'PHY 1321' }))
      expect(within(inspector).getByText(/Requires OAC or 4U Physics/i)).toBeTruthy()
      fireEvent.click(within(inspector).getByRole('button', { name: 'PHY 1331' }))
      expect(within(inspector).queryByText(/Requires OAC or 4U Physics/i)).toBeNull()

      // Recording PHY 1331 through PHY 2323's prerequisite token enforces substitute exclusivity against PHY 1124
      fireEvent.click(screen.getByRole('button', { name: 'CEG' }))
      const phy1124Check = screen.getAllByRole('checkbox', { name: /Mark PHY 1124 completed/i })[0]
      expect(phy1124Check).toBeDefined()
      if (!phy1124Check) return
      fireEvent.click(phy1124Check)
      const mat2322Check = screen.getAllByRole('checkbox', { name: /Mark MAT 2322 completed/i })[0]
      expect(mat2322Check).toBeDefined()
      if (!mat2322Check) return
      fireEvent.click(mat2322Check)
      const phy2323Btn = screen
        .getAllByRole('button')
        .find((b) => b.textContent?.includes('PHY 2323'))
      expect(phy2323Btn).toBeDefined()
      if (!phy2323Btn) return
      fireEvent.click(phy2323Btn)
      const cegInspector = screen.getByRole('complementary', { name: /Course details/i })
      // Accessible completion text on completed in-sequence prereq token & requirement row
      expect(
        within(cegInspector).getByRole('button', { name: /MAT 2322 \(Completed\)/i }),
      ).toBeTruthy()
      expect(within(cegInspector).getAllByText(/Requirement met:/i).length).toBeGreaterThan(0)
      fireEvent.click(within(cegInspector).getByRole('button', { name: /Record PHY 1331/i }))
      const cegStored = readStoredProgress()
      expect(cegStored.ceg).toContain('PHY1331')
      expect(cegStored.ceg).not.toContain('PHY1124')

      // Opening MAT 1320 in CEG now displays active substitute PHY 1331 under "Required as corequisite by"
      const cegMat1320Btn = screen
        .getAllByRole('button')
        .find((b) => b.textContent?.includes('MAT 1320'))
      expect(cegMat1320Btn).toBeDefined()
      if (!cegMat1320Btn) return
      fireEvent.click(cegMat1320Btn)
      const cegMatInspector = screen.getByRole('complementary', { name: /Course details/i })
      expect(within(cegMatInspector).getByRole('button', { name: 'PHY 1331' })).toBeTruthy()
      expect(within(cegMatInspector).queryByRole('button', { name: 'PHY 1124' })).toBeNull()

      // Recording MAT 1321 in PHY 1124 inspector updates the polite live region
      fireEvent.click(screen.getByRole('button', { name: /Reset completed courses for CEG/i }))
      const phy1124Btn = screen
        .getAllByRole('button')
        .find((b) => b.textContent?.includes('PHY 1124'))
      expect(phy1124Btn).toBeDefined()
      if (!phy1124Btn) return
      fireEvent.click(phy1124Btn)
      const phy1124Inspector = screen.getByRole('complementary', { name: /Course details/i })
      fireEvent.click(within(phy1124Inspector).getByRole('button', { name: /Record MAT 1321/i }))
      expect(within(phy1124Inspector).getByRole('status').textContent).toMatch(/Requirement met:/i)
      // Switching to another course clears the previous course's stale status from the live region
      fireEvent.click(within(phy1124Inspector).getByRole('button', { name: 'MAT 1320' }))
      expect(within(phy1124Inspector).getByRole('status').textContent).toBe('')

      // Completing MAT 1322 without MAT 1341 shows consistent external-verification copy on MAT 2322
      const mat1322Check = screen.getAllByRole('checkbox', { name: /Mark MAT 1322 completed/i })[0]
      expect(mat1322Check).toBeDefined()
      if (!mat1322Check) return
      fireEvent.click(mat1322Check)
      const mat2322Btn = screen
        .getAllByRole('button')
        .find((b) => b.textContent?.includes('MAT 2322'))
      expect(mat2322Btn).toBeDefined()
      if (!mat2322Btn) return
      fireEvent.click(mat2322Btn)
      const mat2322Inspector = screen.getByRole('complementary', { name: /Course details/i })
      expect(
        within(mat2322Inspector).getByText(/Verify external prerequisite \/ standing/i),
      ).toBeTruthy()
      expect(within(mat2322Inspector).getByText(/Verify external alternative:/i)).toBeTruthy()
      expect(within(mat2322Inspector).queryByText(/Requirement not met:/i)).toBeNull()
      // Marking MAT 2322 complete keeps the live region aligned on external verification instead of reverting to Requirement not met
      fireEvent.click(within(mat2322Inspector).getByRole('button', { name: /Mark completed/i }))
      expect(within(mat2322Inspector).getByRole('status').textContent).toMatch(
        /Verify external alternative: 1\/2\. Completed/i,
      )

      // Compact search matches eligible courses in elective notes (CEG4158) but NOT excluded courses (CEG4186 in Telecoms)
      fireEvent.click(screen.getByRole('button', { name: 'ELG' }))
      fireEvent.change(enSearch, { target: { value: 'CEG4186' } })
      expect(screen.getByText(/No matches/i)).toBeTruthy()
      fireEvent.click(screen.getByRole('button', { name: /\+ Computing Technology/i }))
      fireEvent.change(enSearch, { target: { value: 'CEG4158' } })
      expect(screen.getByText(/1 match/i)).toBeTruthy()
      fireEvent.change(enSearch, { target: { value: '' } })

      // Ticking ECO/GNG checkbox in CHG+CT does NOT invent ECO 1192; explicit selection in inspector records ECO 1192
      fireEvent.click(screen.getByRole('button', { name: 'CHG+CT' }))
      const ecoCheck = screen.getAllByRole('checkbox', {
        name: /Mark ECO 1192 or GNG 2101 completed/i,
      })[0]
      expect(ecoCheck).toBeDefined()
      if (!ecoCheck) return
      fireEvent.click(ecoCheck)
      const storedAfterTick = readStoredProgress()
      expect(storedAfterTick['chg-ct']).toContain('chg-ct-eco-gng')
      expect(storedAfterTick['chg-ct']).not.toContain('ECO1192')

      const ecoGngBtn = screen
        .getAllByRole('button')
        .find((b) => b.textContent?.includes('ECO 1192 or GNG 2101'))
      expect(ecoGngBtn).toBeDefined()
      if (!ecoGngBtn) return
      fireEvent.click(ecoGngBtn)
      const electiveInspector = screen.getByRole('complementary', { name: /Elective details/i })
      expect(within(electiveInspector).getByText(/grant prerequisite credit/i)).toBeTruthy()
      fireEvent.click(within(electiveInspector).getByRole('button', { name: 'ECO 1192' }))
      expect(screen.getAllByText('ECO 1192').length).toBeGreaterThan(0)

      cleanup()

      // French mode verification
      renderExplorer('fr')
      expect(screen.getAllByText('FRA 1528').length).toBeGreaterThan(0)
      expect(screen.getAllByText('SEG 2505').length).toBeGreaterThan(0)
      expect(screen.queryByText('ENG 1112')).toBeNull()

      const fraBtn = screen.getAllByRole('button').find((b) => b.textContent?.includes('FRA 1528'))
      expect(fraBtn).toBeDefined()
      if (!fraBtn) return
      fireEvent.click(fraBtn)
      const frInspector = screen.getByRole('complementary', { name: /Détails du cours/i })
      expect(within(frInspector).getByText('A/H/É')).toBeTruthy()
      expect(frInspector.textContent).toContain('habituel, vérifier dans uoZone')

      // French PHY 1524 displays full official French catalogue title
      fireEvent.click(screen.getByRole('button', { name: 'CEG' }))
      const frPhy1524Btn = screen
        .getAllByRole('button')
        .find((b) => b.textContent?.includes('PHY 1524'))
      expect(frPhy1524Btn).toBeDefined()
      if (!frPhy1524Btn) return
      fireEvent.click(frPhy1524Btn)
      expect(
        screen.getByRole('complementary', { name: /Détails du cours/i }).textContent,
      ).toContain('Principes fondamentaux de physique pour ingénieurs')

      // French ELG technical electives use official French sequence codes and published offering notes
      fireEvent.click(screen.getByRole('button', { name: 'ELG' }))
      const frTech2Btn = screen
        .getAllByRole('button')
        .find((b) => b.textContent?.includes('Cours technique (2)'))
      expect(frTech2Btn).toBeDefined()
      if (!frTech2Btn) return
      fireEvent.click(frTech2Btn)
      const frElInspector = screen.getByRole('complementary', {
        name: /Détails du cours au choix/i,
      })
      expect(frElInspector.textContent).toContain('ELG 4157')
      expect(frElInspector.textContent).toContain('CEG 4396')
      expect(frElInspector.textContent).not.toContain('ELG 4557')
      expect(frElInspector.textContent).not.toContain('CEG 4796')

      // ELG [S] Technical Elective (1) lists CEG 4316 last offered in Fall 2019
      fireEvent.click(screen.getByRole('button', { name: 'Systèmes' }))
      const frTech1Btn = screen
        .getAllByRole('button')
        .find((b) => b.textContent?.includes('Cours technique (1)'))
      expect(frTech1Btn).toBeDefined()
      if (!frTech1Btn) return
      fireEvent.click(frTech1Btn)
      expect(
        screen.getByRole('complementary', { name: /Détails du cours au choix/i }).textContent,
      ).toContain('CEG 4316 a été offert pour la dernière fois à l’automne 2019')
    },
  )
})
