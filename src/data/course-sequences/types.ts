import type { Locale } from '@/i18n/routing'

export type LocalizedText = Record<Locale, string>

export type SubjectCode =
  | 'SEG'
  | 'CEG'
  | 'ELG'
  | 'CSI'
  | 'ITI'
  | 'MAT'
  | 'STA'
  | 'PHY'
  | 'CHM'
  | 'GNG'
  | 'SED'
  | 'ADM'
  | 'ENG'
  | 'HIS'
  | 'PHI'
  | 'EVS'
  | 'ANP'
  | 'CHG'
  | 'CVG'
  | 'ECO'
  | 'MCG'

export type TermSeason = 'F' | 'W' | 'S'

/**
 * A single option inside a `oneOf` prerequisite group.
 * - A string means that single course ID satisfies the alternative.
 * - `{ allOf: readonly string[] }` means all listed course IDs together satisfy the alternative.
 */
export type PrereqAtom<TId extends string = string> = TId | { readonly allOf: readonly TId[] }

/**
 * A prerequisite requirement entry.
 * - A string means that exact course ID is required (AND).
 * - `{ oneOf: readonly PrereqAtom<TId>[] }` means any one atom satisfies this slot (OR).
 * - Optional `orUnverified` marks a high-school or external standing alternative (e.g. OAC / 4U Physics)
 *   the planner cannot verify directly, yielding `check-standing` instead of `prereqs-needed`.
 */
export type PrereqItem<TId extends string = string> =
  | TId
  | {
      readonly oneOf: readonly PrereqAtom<TId>[]
      readonly orUnverified?: LocalizedText
    }

export interface MilestoneRequirement {
  readonly ids: readonly string[]
  readonly minCount: number
}

export interface CourseDef<TId extends string = string> {
  readonly id: TId
  /** Official uOttawa course code per language (e.g. ENG 1112 / FRA 1528, SEG 2105 / SEG 2505). */
  readonly code: LocalizedText
  readonly subject: SubjectCode
  readonly title: LocalizedText
  readonly credits: number
  readonly description: LocalizedText
  readonly prereqs?: readonly PrereqItem<TId>[]
  readonly coreqs?: readonly PrereqItem<TId>[]
  readonly requiredMilestones?: MilestoneRequirement
  readonly requiredCompletedUnits?: number
  /** True when the course has a high-school (4U) or non-graph standing condition the planner cannot verify. */
  readonly hasUnverifiedStanding?: boolean
  readonly standingNote?: LocalizedText
  readonly offered?: readonly TermSeason[]
}

export type ElectiveKind =
  | 'TECHNICAL'
  | 'COMPLEMENTARY'
  | 'SCIENCE'
  | 'ENGINEERING'
  | 'MATH_SCIENCE'
  | 'UOTTAWA'
  | 'COMPUTING'
  | 'MANAGEMENT'
  | 'FREE'
  | 'CHOICE'

export interface ElectiveSlotDef<TId extends string = string> {
  readonly kind: 'elective'
  readonly slotId: string
  readonly electiveKind: ElectiveKind
  readonly label: LocalizedText
  readonly credits: number
  readonly note?: LocalizedText
  /** Optional choice options shown in detail (e.g. PHY 2390 / EVS 1101 or HIS 2129 / PHI 2394). */
  readonly choiceCodes?: readonly LocalizedText[]
  /** Structured eligible course codes indexed for search without matching exclusion prose in notes. */
  readonly eligibleCodes?: readonly LocalizedText[]
  /** Trackable course IDs for choice slots referenced as prerequisites elsewhere (e.g. ECO1192 / GNG2101). */
  readonly choiceCourseIds?: readonly TId[]
}

export interface CourseSlotDef<TId extends string = string> {
  readonly kind: 'course'
  readonly courseId: TId
  readonly note?: LocalizedText
  /** Official substitute course IDs students may take in this slot (e.g. PHY 1331 for PHY 1321, CHM 1301 for CHM 1311). */
  readonly substitutes?: readonly TId[]
}

export type SequenceSlot<TId extends string = string> = CourseSlotDef<TId> | ElectiveSlotDef<TId>

export interface TermDef<TId extends string = string> {
  readonly id: string
  readonly year: number
  readonly season: TermSeason
  readonly slots: readonly SequenceSlot<TId>[]
}

export interface MilestoneDef {
  readonly id: string
  readonly code: LocalizedText
  readonly title: LocalizedText
  readonly timing: LocalizedText
  readonly credits: number
  readonly optional?: boolean
  /** Optional clarifying pill label (e.g. "5-term default" for SEG CO-OP work terms IV and V). */
  readonly badge?: LocalizedText
}

export type ProgramBaseId =
  | 'seg'
  | 'ceg'
  | 'elg'
  | 'bmdes'
  | 'bmg-ct'
  | 'chg-ct'
  | 'cvg-ct'
  | 'mcg-ct'
export type ProgramModifierId = 'management' | 'computing-tech' | 'cs-track'
export type ElgStreamId = 'T' | 'S' | 'E' | 'M' | 'P'
export type ProgramCategory = 'core' | 'comptech'

export interface ProgramBase<TId extends string = string> {
  readonly id: ProgramBaseId
  readonly category: ProgramCategory
  readonly shortCode: string
  readonly credential: LocalizedText
  readonly name: LocalizedText
  readonly catalogYear: string
  readonly sourceUrl: LocalizedText
  readonly terms: readonly TermDef<TId>[]
  readonly milestones?: readonly MilestoneDef[]
}

export interface ProgramModifier {
  readonly id: ProgramModifierId
  readonly label: LocalizedText
  readonly compatibleWith: readonly ProgramBaseId[]
}

export interface ElgStreamDef<TId extends string = string> {
  readonly id: ElgStreamId
  readonly code: string
  readonly shortName: LocalizedText
  readonly name: LocalizedText
  readonly y4Fall: readonly SequenceSlot<TId>[]
  readonly y4Winter: readonly SequenceSlot<TId>[]
  /** Plain ELG + Computing Technology puts the 1 Year 4 technical elective in Fall for all streams (27u). */
  readonly y4FallCompTech: readonly SequenceSlot<TId>[]
  readonly y4WinterCompTech: readonly SequenceSlot<TId>[]
  /** ELG + CT + Management places the Year 4 technical elective in Fall for [S,E,P] and Winter for [T,M] (27u). */
  readonly y4FallCompTechMgmt: readonly SequenceSlot<TId>[]
  readonly y4WinterCompTechMgmt: readonly SequenceSlot<TId>[]
}

export interface ResolvedCourseSlot<TId extends string = string> {
  readonly kind: 'course'
  readonly key: string
  readonly termId: string
  readonly termIndex: number
  readonly courseId: TId
  readonly course: CourseDef<TId>
  readonly note?: LocalizedText
  readonly substitutes?: readonly TId[]
  readonly addedByModifier?: ProgramModifierId
}

export interface ResolvedElectiveSlot<TId extends string = string> {
  readonly kind: 'elective'
  readonly key: string
  readonly termId: string
  readonly termIndex: number
  readonly elective: ElectiveSlotDef<TId>
  readonly addedByModifier?: ProgramModifierId
}

export type ResolvedSlot<TId extends string = string> =
  | ResolvedCourseSlot<TId>
  | ResolvedElectiveSlot<TId>

export interface ResolvedTerm<TId extends string = string> {
  readonly id: string
  readonly year: number
  readonly season: TermSeason
  readonly slots: readonly ResolvedSlot<TId>[]
  readonly addedByModifier?: ProgramModifierId
}

export type EdgeKind = 'prereq' | 'coreq'

export interface ResolvedEdge<TId extends string = string> {
  readonly id: string
  /** Course ID or choice-elective slot key (e.g. chg-ct-eco-gng) */
  readonly from: string
  readonly to: TId
  readonly kind: EdgeKind
  readonly isAlternative: boolean
}

export type CourseReadiness =
  | 'completed'
  | 'ready'
  | 'check-standing'
  | 'coreq-needed'
  | 'prereqs-needed'
  | 'standing-needed'

export interface ResolvedProgram<TId extends string = string> {
  readonly base: ProgramBase<TId>
  readonly activeModifiers: readonly ProgramModifier[]
  readonly activeStream?: ElgStreamDef<TId>
  readonly terms: readonly ResolvedTerm<TId>[]
  readonly milestones: readonly MilestoneDef[]
  readonly courseIds: ReadonlySet<TId>
  readonly trackableKeys: ReadonlySet<string>
  readonly termIndexByCourse: ReadonlyMap<TId, number>
  readonly termIndexByKey: ReadonlyMap<string, number>
  readonly edges: readonly ResolvedEdge<TId>[]
  readonly totalCredits: number
}
