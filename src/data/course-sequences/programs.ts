import type { Locale } from '@/i18n/routing'
import { COURSES, type CourseId } from './courses'
import type {
  CourseDef,
  CourseReadiness,
  CourseSlotDef,
  ElectiveKind,
  ElectiveSlotDef,
  ElgStreamDef,
  ElgStreamId,
  LocalizedText,
  MilestoneDef,
  PrereqAtom,
  PrereqItem,
  ProgramBase,
  ProgramBaseId,
  ProgramModifier,
  ProgramModifierId,
  ResolvedEdge,
  ResolvedProgram,
  ResolvedSlot,
  ResolvedTerm,
  SequenceSlot,
  TermDef,
} from './types'

const DEFAULT_SLOT_SUBSTITUTES: Partial<Record<CourseId, readonly CourseId[]>> = {
  PHY1124: ['PHY1331'],
  PHY1321: ['PHY1331'],
  CHM1311: ['CHM1301'],
}

const DEFAULT_ELECTIVE_NOTES: Partial<Record<ElectiveKind, LocalizedText>> = {
  COMPLEMENTARY: {
    en: 'Choose a complementary studies elective approved by the Faculty of Engineering.',
    fr: 'Choisir un cours au choix d’études complémentaires approuvé par la Faculté de génie.',
  },
  TECHNICAL: {
    en: 'Choose an approved upper-year technical elective for your program.',
    fr: 'Choisir un cours technique approuvé pour votre programme.',
  },
  SCIENCE: {
    en: 'Choose an approved natural or basic science elective (Faculty of Science list).',
    fr: 'Choisir un cours au choix en sciences approuvé (liste de la Faculté des sciences).',
  },
  ENGINEERING: {
    en: 'Choose an approved Faculty of Engineering elective.',
    fr: 'Choisir un cours au choix approuvé de la Faculté de génie.',
  },
  MATH_SCIENCE: {
    en: 'Choose an approved mathematics or natural science elective.',
    fr: 'Choisir un cours au choix approuvé en mathématiques ou sciences.',
  },
  MANAGEMENT: {
    en: 'Choose from the approved Engineering Management and Entrepreneurship option list (ADM / GNG).',
    fr: 'Choisir dans la liste approuvée de l’option gestion en ingénierie et entrepreneuriat (ADM / GNG).',
  },
  COMPUTING: {
    en: 'Choose an approved CSI, SEG, or CEG computing elective at the indicated level.',
    fr: 'Choisir un cours au choix approuvé en informatique (CSI, SEG ou CEG) au niveau indiqué.',
  },
  FREE: {
    en: 'Free elective chosen from any faculty (subject to course prerequisites).',
    fr: 'Cours au choix libre parmi n’importe quelle faculté (selon les préalables).',
  },
  UOTTAWA: {
    en: 'Elective chosen from uOttawa undergraduate course offerings.',
    fr: 'Cours au choix parmi l’offre de premier cycle de l’Université d’Ottawa.',
  },
}

const ELG_TECH_NOTE: LocalizedText = {
  en: 'Choose from approved 4th-year ELG/CEG technical electives not already required by your stream: CEG 3185, 4158, 4186, 4187, 4188, 4190, 4396; ELG 4115, 4117, 4118, 4121, 4122, 4125, 4126, 4137, 4139, 4156, 4157, 4159, 4176, 4177, 4178, 4179 (CEG 4186 cannot be combined with ELG 4179).',
  fr: 'Choisir parmi les cours techniques ELG/CEG approuvés non déjà obligatoires dans votre volet : CEG 3585, 4558, 4586, 4587, 4588, 4590, 4796 ; ELG 4515, 4517, 4518, 4521, 4522, 4525, 4526, 4537, 4539, 4556, 4557, 4559, 4576, 4577, 4578, 4579 (CEG 4586 ne peut être combiné avec ELG 4579).',
}

const c = (
  courseId: CourseId,
  note?: LocalizedText,
  substitutes?: readonly CourseId[],
): CourseSlotDef<CourseId> => {
  const subs = substitutes ?? DEFAULT_SLOT_SUBSTITUTES[courseId]
  return {
    kind: 'course',
    courseId,
    ...(note ? { note } : {}),
    ...(subs ? { substitutes: subs } : {}),
  }
}

const el = (
  slotId: string,
  electiveKind: ElectiveKind,
  label: LocalizedText,
  credits = 3,
  choiceCodes?: readonly LocalizedText[],
  note?: LocalizedText,
  choiceCourseIds?: readonly CourseId[],
): ElectiveSlotDef<CourseId> => {
  const resolvedNote = note ?? DEFAULT_ELECTIVE_NOTES[electiveKind]
  return {
    kind: 'elective',
    slotId,
    electiveKind,
    label,
    credits,
    ...(choiceCodes ? { choiceCodes } : {}),
    ...(resolvedNote ? { note: resolvedNote } : {}),
    ...(choiceCourseIds ? { choiceCourseIds } : {}),
  }
}

const COMP: LocalizedText = { en: 'Complementary Studies', fr: 'Études complémentaires' }
const TECH: LocalizedText = { en: 'Technical Elective', fr: 'Cours technique' }
const SCI: LocalizedText = { en: 'Science Elective', fr: 'Cours en sciences' }
const ENG: LocalizedText = { en: 'Engineering Elective', fr: 'Cours en génie' }
const MATH_SCI: LocalizedText = { en: 'Math / Science', fr: 'Math / sciences' }
const UOTTAWA: LocalizedText = { en: 'uOttawa Elective', fr: 'Cours au choix' }
const FREE: LocalizedText = { en: 'Free Elective', fr: 'Cours au choix libre' }
const MGMT_EL: LocalizedText = { en: 'Management Elective', fr: 'Cours gestion (ADM/GNG)' }
const CSI_3000: LocalizedText = { en: 'CSI/CEG/SEG 3000+', fr: 'CSI/CEG/SEG 3000+' }
const COMP_2000: LocalizedText = { en: 'Computing 2000+', fr: 'Informatique 2000+' }
const COMP_3000: LocalizedText = { en: 'Computing 3000+', fr: 'Informatique 3000+' }
const CVG_TECH_STRUCT: LocalizedText = {
  en: 'Tech. (Struct. / Geotech.)',
  fr: 'Tech. (struct. / géotech.)',
}
const CVG_TECH_STRUCT_NOTE: LocalizedText = {
  en: 'Choose 3 technical electives (9u total) in structural or geotechnical engineering',
  fr: 'Choisir 3 cours techniques (9 cr.) en génie des structures ou géotechnique',
}
const CVG_TECH_ENV: LocalizedText = {
  en: 'Tech. (Water / Env.)',
  fr: 'Tech. (eau / env.)',
}
const CVG_TECH_ENV_NOTE: LocalizedText = {
  en: 'Choose 3 technical electives (9u total) in water resources or environmental engineering',
  fr: 'Choisir 3 cours techniques (9 cr.) en ressources hydriques ou génie de l’environnement',
}
const CVG_COMP_EL: LocalizedText = {
  en: 'Computing (CSI/SEG/GEO 4301)',
  fr: 'Info. (CSI/SEG/GEO 4301)',
}
const CVG_COMP_NOTE: LocalizedText = {
  en: 'Choose from CSI, SEG, or GEO 4301',
  fr: 'Choisir parmi CSI, SEG ou GEO 4301',
}
const CVG_COMP_CHOICES: readonly LocalizedText[] = [{ en: 'GEO 4301', fr: 'GEO 4301' }]
const ECO_GNG_LABEL: LocalizedText = { en: 'ECO 1192 or GNG 2101', fr: 'ECO 1592 ou GNG 2501' }
const ECO_GNG_CHOICES: readonly LocalizedText[] = [
  { en: 'ECO 1192', fr: 'ECO 1592' },
  { en: 'GNG 2101', fr: 'GNG 2501' },
]
const ECO_GNG_COURSE_IDS: readonly CourseId[] = ['ECO1192', 'GNG2101']
const ECO_GNG_NOTE: LocalizedText = {
  en: 'Fall or Winter (ECO 1192 offered in Fall). Selecting the course taken also satisfies CHG 3112.',
  fr: 'Automne ou Hiver (ECO 1592 offert à l’automne). Le choix enregistré valide aussi le préalable de CHG 3512.',
}
const MCG_Y5_CHOICE_LABEL: LocalizedText = {
  en: 'GNG 4120/4930 or HIS/PHI',
  fr: 'GNG 4520/4930 ou HIS/PHI',
}
const MCG_Y5_CHOICES: readonly LocalizedText[] = [
  { en: 'GNG 4120', fr: 'GNG 4520' },
  { en: 'GNG 4930', fr: 'GNG 4930' },
  { en: 'HIS 2129', fr: 'HIS 2529' },
  { en: 'PHI 2394', fr: 'PHI 2794' },
]
const MCG_Y5_NOTE: LocalizedText = {
  en: '3 units from GNG 4120, GNG 4930, HIS 2129, or PHI 2394 (Fall or Winter)',
  fr: '3 crédits parmi GNG 4520, GNG 4930, HIS 2529 ou PHI 2794 (Automne ou Hiver)',
}
const HIS_PHI_LABEL: LocalizedText = { en: 'HIS 2129 or PHI 2394', fr: 'HIS 2529 ou PHI 2794' }
const HIS_PHI_CHOICES: readonly LocalizedText[] = [
  { en: 'HIS 2129', fr: 'HIS 2529' },
  { en: 'PHI 2394', fr: 'PHI 2794' },
]
const PHY_EVS_LABEL: LocalizedText = { en: 'PHY 2390 or EVS 1101', fr: 'PHY 2790 ou EVS 1501' }
const PHY_EVS_CHOICES: readonly LocalizedText[] = [
  { en: 'PHY 2390', fr: 'PHY 2790' },
  { en: 'EVS 1101', fr: 'EVS 1501' },
]
const PHY_EVS_NOTE: LocalizedText = {
  en: 'Fall (PHY 2390) or Winter (EVS 1101)',
  fr: 'Automne (PHY 2790) ou Hiver (EVS 1501)',
}

// ─── Official 2025-2026 ELG 4th-Year Specialization Streams ─────────────────

export const ELG_STREAM_ORDER: readonly ElgStreamId[] = ['T', 'S', 'E', 'M', 'P']

export const ELG_STREAMS: Record<ElgStreamId, ElgStreamDef<CourseId>> = {
  T: {
    id: 'T',
    code: 'T',
    shortName: { en: 'Telecoms', fr: 'Télécoms' },
    name: { en: 'Telecommunications', fr: 'Télécommunications' },
    y4Fall: [c('ELG4156'), c('ELG4176'), c('ELG4179'), c('ELG4139'), c('ELG4912')],
    y4Winter: [
      c('ELG4177'),
      c('ELG4118'),
      c('ELG4913'),
      el('elg-t-tech-1', 'TECHNICAL', TECH, 3, undefined, ELG_TECH_NOTE),
      el('elg-t-tech-2', 'TECHNICAL', TECH, 3, undefined, ELG_TECH_NOTE),
    ],
    // Plain ELG + CompTech: 1 technical elective in Fall for all streams (27u)
    y4FallCompTech: [
      c('ELG4156'),
      c('ELG4176'),
      c('ELG4179'),
      c('ELG4139'),
      c('ELG4912'),
      el('elg-t-ct-tech-1', 'TECHNICAL', TECH, 3, undefined, ELG_TECH_NOTE),
    ],
    y4WinterCompTech: [c('ELG4177'), c('ELG4118'), c('ELG4913')],
    // ELG + CompTech + Mgmt: technical elective in Winter for [T] (27u)
    y4FallCompTechMgmt: [c('ELG4156'), c('ELG4176'), c('ELG4179'), c('ELG4139'), c('ELG4912')],
    y4WinterCompTechMgmt: [
      c('ELG4177'),
      c('ELG4118'),
      c('ELG4913'),
      el('elg-t-ct-tech-1', 'TECHNICAL', TECH, 3, undefined, ELG_TECH_NOTE),
    ],
  },
  S: {
    id: 'S',
    code: 'S',
    shortName: { en: 'Systems', fr: 'Systèmes' },
    name: { en: 'Systems Engineering', fr: 'Systèmes' },
    y4Fall: [
      c('ELG4156'),
      c('CEG4158'),
      c('ELG4912'),
      el('elg-s-tech-1', 'TECHNICAL', TECH, 3, undefined, ELG_TECH_NOTE),
      el('elg-s-tech-2', 'TECHNICAL', TECH, 3, undefined, ELG_TECH_NOTE),
    ],
    y4Winter: [c('ELG4177'), c('ELG4157'), c('ELG4159'), c('ELG4137'), c('ELG4913')],
    y4FallCompTech: [
      c('ELG4156'),
      c('CEG4158'),
      c('ELG4912'),
      el('elg-s-ct-tech-1', 'TECHNICAL', TECH, 3, undefined, ELG_TECH_NOTE),
    ],
    y4WinterCompTech: [c('ELG4177'), c('ELG4157'), c('ELG4159'), c('ELG4137'), c('ELG4913')],
    y4FallCompTechMgmt: [
      c('ELG4156'),
      c('CEG4158'),
      c('ELG4912'),
      el('elg-s-ct-tech-1', 'TECHNICAL', TECH, 3, undefined, ELG_TECH_NOTE),
    ],
    y4WinterCompTechMgmt: [c('ELG4177'), c('ELG4157'), c('ELG4159'), c('ELG4137'), c('ELG4913')],
  },
  E: {
    id: 'E',
    code: 'E',
    shortName: { en: 'Electronics', fr: 'Électronique' },
    name: { en: 'Electronics', fr: 'Électronique' },
    y4Fall: [
      c('ELG4176'),
      c('ELG4117'),
      c('ELG4139'),
      c('ELG4912'),
      el('elg-e-tech-1', 'TECHNICAL', TECH, 3, undefined, ELG_TECH_NOTE),
    ],
    y4Winter: [
      c('ELG4177'),
      c('ELG4115'),
      c('ELG4137'),
      c('ELG4913'),
      el('elg-e-tech-2', 'TECHNICAL', TECH, 3, undefined, ELG_TECH_NOTE),
    ],
    y4FallCompTech: [
      c('ELG4176'),
      c('ELG4117'),
      c('ELG4139'),
      c('ELG4912'),
      el('elg-e-ct-tech-1', 'TECHNICAL', TECH, 3, undefined, ELG_TECH_NOTE),
    ],
    y4WinterCompTech: [c('ELG4177'), c('ELG4115'), c('ELG4137'), c('ELG4913')],
    y4FallCompTechMgmt: [
      c('ELG4176'),
      c('ELG4117'),
      c('ELG4139'),
      c('ELG4912'),
      el('elg-e-ct-tech-1', 'TECHNICAL', TECH, 3, undefined, ELG_TECH_NOTE),
    ],
    y4WinterCompTechMgmt: [c('ELG4177'), c('ELG4115'), c('ELG4137'), c('ELG4913')],
  },
  M: {
    id: 'M',
    code: 'M',
    shortName: { en: 'Photonics', fr: 'Photonique' },
    name: { en: 'Microwave & Photonics', fr: 'Micro-ondes et photonique' },
    y4Fall: [
      c('ELG4117'),
      c('ELG4179'),
      c('ELG4139'),
      c('ELG4912'),
      el('elg-m-tech-1', 'TECHNICAL', TECH, 3, undefined, ELG_TECH_NOTE),
    ],
    y4Winter: [
      c('ELG4115'),
      c('ELG4118'),
      c('ELG4178'),
      c('ELG4913'),
      el('elg-m-tech-2', 'TECHNICAL', TECH, 3, undefined, ELG_TECH_NOTE),
    ],
    y4FallCompTech: [
      c('ELG4117'),
      c('ELG4179'),
      c('ELG4139'),
      c('ELG4912'),
      el('elg-m-ct-tech-1', 'TECHNICAL', TECH, 3, undefined, ELG_TECH_NOTE),
    ],
    y4WinterCompTech: [c('ELG4115'), c('ELG4118'), c('ELG4178'), c('ELG4913')],
    y4FallCompTechMgmt: [c('ELG4117'), c('ELG4179'), c('ELG4139'), c('ELG4912')],
    y4WinterCompTechMgmt: [
      c('ELG4115'),
      c('ELG4118'),
      c('ELG4178'),
      c('ELG4913'),
      el('elg-m-ct-tech-1', 'TECHNICAL', TECH, 3, undefined, ELG_TECH_NOTE),
    ],
  },
  P: {
    id: 'P',
    code: 'P',
    shortName: { en: 'Power', fr: 'Énergie' },
    name: { en: 'Power & Sustainable Energy', fr: 'Énergie et puissance' },
    y4Fall: [
      c('ELG4125'),
      c('ELG4179'),
      c('ELG4139'),
      c('ELG4912'),
      el('elg-p-tech-1', 'TECHNICAL', TECH, 3, undefined, ELG_TECH_NOTE),
    ],
    y4Winter: [
      c('ELG4126'),
      c('ELG4157'),
      c('ELG4159'),
      c('ELG4913'),
      el('elg-p-tech-2', 'TECHNICAL', TECH, 3, undefined, ELG_TECH_NOTE),
    ],
    y4FallCompTech: [
      c('ELG4125'),
      c('ELG4179'),
      c('ELG4139'),
      c('ELG4912'),
      el('elg-p-ct-tech-1', 'TECHNICAL', TECH, 3, undefined, ELG_TECH_NOTE),
    ],
    y4WinterCompTech: [c('ELG4126'), c('ELG4157'), c('ELG4159'), c('ELG4913')],
    y4FallCompTechMgmt: [
      c('ELG4125'),
      c('ELG4179'),
      c('ELG4139'),
      c('ELG4912'),
      el('elg-p-ct-tech-1', 'TECHNICAL', TECH, 3, undefined, ELG_TECH_NOTE),
    ],
    y4WinterCompTechMgmt: [c('ELG4126'), c('ELG4157'), c('ELG4159'), c('ELG4913')],
  },
}

// ─── Official 2025-2026 Base Programs ───────────────────────────────────────

const SEG_COOP_MILESTONES: readonly MilestoneDef[] = [
  {
    id: 'seg-coop-1',
    code: { en: 'SEG 2901', fr: 'SEG 2901' },
    title: { en: 'CO-OP Work Term I', fr: 'Stage COOP I' },
    timing: { en: 'Flexible (typ. Y1S)', fr: 'Flexible (typ. An 1 Été)' },
    credits: 0,
  },
  {
    id: 'seg-coop-2',
    code: { en: 'SEG 3901', fr: 'SEG 3901' },
    title: { en: 'CO-OP Work Term II', fr: 'Stage COOP II' },
    timing: { en: 'Flexible (typ. Y2W)', fr: 'Flexible (typ. An 2 Hiver)' },
    credits: 0,
  },
  {
    id: 'seg-coop-3',
    code: { en: 'SEG 3902', fr: 'SEG 3902' },
    title: { en: 'CO-OP Work Term III', fr: 'Stage COOP III' },
    timing: { en: 'Flexible (typ. Y3F)', fr: 'Flexible (typ. An 3 Aut.)' },
    credits: 0,
  },
  {
    id: 'seg-coop-4',
    code: { en: 'SEG 4901', fr: 'SEG 4901' },
    title: { en: 'CO-OP Work Term IV', fr: 'Stage COOP IV' },
    timing: { en: 'Flexible (typ. Y3S)', fr: 'Flexible (typ. An 3 Été)' },
    credits: 0,
    optional: true,
    badge: { en: '5-term default', fr: 'Standard 5 stages' },
  },
  {
    id: 'seg-coop-5',
    code: { en: 'SEG 4902', fr: 'SEG 4902' },
    title: { en: 'CO-OP Work Term V', fr: 'Stage COOP V' },
    timing: { en: 'Flexible (typ. Y4S)', fr: 'Flexible (typ. An 4 Été)' },
    credits: 0,
    optional: true,
    badge: { en: '5-term default', fr: 'Standard 5 stages' },
  },
]

const BMDES_MILESTONES: readonly MilestoneDef[] = [
  {
    id: 'bmdes-intern-1',
    code: { en: 'SED 2917', fr: 'SED 2917' },
    title: { en: 'Internship I', fr: 'Stage I' },
    timing: { en: 'Y1 Summer', fr: 'An 1 Été' },
    credits: 3,
  },
  {
    id: 'bmdes-intern-2',
    code: { en: 'SED 3917', fr: 'SED 3917' },
    title: { en: 'Internship II', fr: 'Stage II' },
    timing: { en: 'Y2 Summer', fr: 'An 2 Été' },
    credits: 3,
  },
  {
    id: 'bmdes-intern-3',
    code: { en: 'SED 4917', fr: 'SED 4917' },
    title: { en: 'Internship III', fr: 'Stage III' },
    timing: { en: 'Y3 Summer', fr: 'An 3 Été' },
    credits: 3,
  },
  {
    id: 'bmdes-comm',
    code: { en: 'SED 3901', fr: 'SED 3901' },
    title: { en: 'Community Engagement (450h)', fr: 'Engagement communautaire (450 h)' },
    timing: { en: 'Y4 Winter (S/NS)', fr: 'An 4 Hiver (S/NS)' },
    credits: 0,
  },
]

export const PROGRAM_BASES: Record<ProgramBaseId, ProgramBase<CourseId>> = {
  seg: {
    id: 'seg',
    category: 'core',
    shortCode: 'SEG',
    credential: { en: 'BASc (CO-OP)', fr: 'B.Sc.A. (CO-OP)' },
    name: { en: 'Software Engineering', fr: 'Génie logiciel' },
    catalogYear: '2025-2026',
    sourceUrl: {
      en: 'https://www.uottawa.ca/faculty-engineering/undergraduate-studies/programs/software-engineering/course-sequence',
      fr: 'https://www.uottawa.ca/faculte-genie/etudes-premier-cycle/programmes/genie-logiciel/sequence-cours',
    },
    milestones: SEG_COOP_MILESTONES,
    terms: [
      {
        id: 'y1-f',
        year: 1,
        season: 'F',
        slots: [
          c('MAT1320'),
          c('PHY1321', { en: 'or PHY 1331 without 4U', fr: 'ou PHY 1731 sans 4U' }),
          c('ITI1120'),
          c('ENG1112'),
          c('SEG2900'),
        ],
      },
      {
        id: 'y1-w',
        year: 1,
        season: 'W',
        slots: [c('MAT1322'), c('PHY1322'), c('ITI1121'), c('MAT1348'), c('ITI1100')],
      },
      {
        id: 'y2-f',
        year: 2,
        season: 'F',
        slots: [
          c('CHM1311', { en: 'or CHM 1301 without 4U', fr: 'ou CHM 1701 sans 4U' }),
          c('GNG2101'),
          c('SEG2105'),
          c('CSI2110'),
          c('CEG2136'),
        ],
      },
      {
        id: 'y2-s',
        year: 2,
        season: 'S',
        slots: [c('MAT1341'), c('SEG3125'), c('SEG3103'), c('CSI3131'), c('GNG1105')],
      },
      {
        id: 'y3-w',
        year: 3,
        season: 'W',
        slots: [c('STA2391'), c('CSI2132'), c('SEG2106'), c('CSI2101'), c('SEG2911')],
      },
      {
        id: 'y4-f',
        year: 4,
        season: 'F',
        slots: [
          el('seg-comp-1', 'COMPLEMENTARY', COMP),
          c('SEG3101'),
          c('SEG3102'),
          c('CSI3105'),
          el('seg-tech-1', 'TECHNICAL', TECH),
        ],
      },
      {
        id: 'y4-w',
        year: 4,
        season: 'W',
        slots: [
          c('CEG3185'),
          el('seg-sci-choice', 'CHOICE', PHY_EVS_LABEL, 3, PHY_EVS_CHOICES, PHY_EVS_NOTE),
          c('SEG4910'),
          c('SEG4145'),
          el('seg-free-1', 'FREE', FREE),
        ],
      },
      {
        id: 'y5-f',
        year: 5,
        season: 'F',
        slots: [
          c('SEG4105'),
          el('seg-free-2', 'FREE', FREE),
          c('SEG4911'),
          el('seg-tech-2', 'TECHNICAL', TECH),
          el('seg-free-3', 'FREE', FREE),
        ],
      },
    ],
  },

  ceg: {
    id: 'ceg',
    category: 'core',
    shortCode: 'CEG',
    credential: { en: 'BASc', fr: 'B.Sc.A.' },
    name: { en: 'Computer Engineering', fr: 'Génie informatique' },
    catalogYear: '2025-2026',
    sourceUrl: {
      en: 'https://www.uottawa.ca/faculty-engineering/undergraduate-studies/programs/computer-engineering/course-sequence',
      fr: 'https://www.uottawa.ca/faculte-genie/etudes-premier-cycle/programmes/genie-informatique/sequence-cours',
    },
    terms: [
      {
        id: 'y1-f',
        year: 1,
        season: 'F',
        slots: [c('MAT1320'), c('MAT1341'), c('CHM1311'), c('GNG1106'), c('GNG1105')],
      },
      {
        id: 'y1-w',
        year: 1,
        season: 'W',
        slots: [c('MAT1322'), c('PHY1124'), c('ITI1100'), c('ITI1121'), c('MAT1348')],
      },
      {
        id: 'y2-f',
        year: 2,
        season: 'F',
        slots: [c('MAT2322'), c('ELG2138'), c('CEG2136'), c('SEG2105'), c('CSI2110'), c('ENG1112')],
      },
      {
        id: 'y2-w',
        year: 2,
        season: 'W',
        slots: [
          c('STA2391'),
          c('PHY2323'),
          c('ELG2136'),
          c('SEG2106'),
          c('ELG2911'),
          el('ceg-comp-1', 'COMPLEMENTARY', COMP),
        ],
      },
      {
        id: 'y3-f',
        year: 3,
        season: 'F',
        slots: [
          c('ELG3125'),
          c('CEG3155'),
          c('CEG3136'),
          c('GNG2101'),
          el('ceg-his-phi', 'CHOICE', HIS_PHI_LABEL, 3, HIS_PHI_CHOICES),
        ],
      },
      {
        id: 'y3-w',
        year: 3,
        season: 'W',
        slots: [
          c('MAT2384'),
          c('ELG3155'),
          c('CEG3156'),
          c('CEG3185'),
          c('CSI3131'),
          el('ceg-comp-2', 'COMPLEMENTARY', COMP),
        ],
      },
      {
        id: 'y4-f',
        year: 4,
        season: 'F',
        slots: [
          el('ceg-sci-1', 'SCIENCE', SCI),
          c('CEG4136'),
          c('CEG4912'),
          el('ceg-tech-1', 'TECHNICAL', TECH),
          el('ceg-tech-2', 'TECHNICAL', TECH),
        ],
      },
      {
        id: 'y4-w',
        year: 4,
        season: 'W',
        slots: [
          el('ceg-comp-3', 'COMPLEMENTARY', COMP),
          el('ceg-tech-3', 'TECHNICAL', TECH),
          c('CEG4913'),
          c('CEG4166'),
          el('ceg-tech-4', 'TECHNICAL', TECH),
        ],
      },
    ],
  },

  elg: {
    id: 'elg',
    category: 'core',
    shortCode: 'ELG',
    credential: { en: 'BASc', fr: 'B.Sc.A.' },
    name: { en: 'Electrical Engineering', fr: 'Génie électrique' },
    catalogYear: '2025-2026',
    sourceUrl: {
      en: 'https://www.uottawa.ca/faculty-engineering/undergraduate-studies/programs/electrical-engineering/course-sequence',
      fr: 'https://www.uottawa.ca/faculte-genie/etudes-premier-cycle/programmes/genie-electrique/sequence-cours',
    },
    terms: [
      {
        id: 'y1-f',
        year: 1,
        season: 'F',
        slots: [c('MAT1320'), c('CHM1311'), c('GNG1105'), c('GNG1106'), c('ENG1112')],
      },
      {
        id: 'y1-w',
        year: 1,
        season: 'W',
        slots: [c('MAT1322'), c('MAT1341'), c('PHY1124'), c('ITI1100'), c('GNG1103')],
      },
      {
        id: 'y2-f',
        year: 2,
        season: 'F',
        slots: [
          c('MAT2322'),
          c('MAT2384'),
          c('ELG2138'),
          c('CEG2136'),
          c('GNG2101'),
          el('elg-his-phi', 'CHOICE', HIS_PHI_LABEL, 3, HIS_PHI_CHOICES),
        ],
      },
      {
        id: 'y2-w',
        year: 2,
        season: 'W',
        slots: [
          c('PHY2323'),
          c('ELG2137'),
          c('ELG2136'),
          c('ELG2911'),
          el('elg-comp-1', 'COMPLEMENTARY', COMP),
        ],
      },
      {
        id: 'y3-f',
        year: 3,
        season: 'F',
        slots: [
          c('ELG3106'),
          c('ELG3125'),
          c('ELG3136'),
          c('CEG3136'),
          el('elg-comp-2', 'COMPLEMENTARY', COMP),
        ],
      },
      {
        id: 'y3-w',
        year: 3,
        season: 'W',
        slots: [c('ELG3126'), c('ELG3175'), c('ELG3155'), c('ELG3137'), c('ELG3316')],
      },
      { id: 'y4-f', year: 4, season: 'F', slots: [] },
      { id: 'y4-w', year: 4, season: 'W', slots: [] },
    ],
  },

  bmdes: {
    id: 'bmdes',
    category: 'core',
    shortCode: 'BMDes',
    credential: {
      en: 'Honours BMDes (Experiential Learning)',
      fr: 'B.C.M. spécialisé (Apprentissage expérientiel)',
    },
    name: { en: 'Multidisciplinary Design', fr: 'Conception multidisciplinaire' },
    catalogYear: '2025-2026',
    sourceUrl: {
      en: 'https://www.uottawa.ca/faculty-engineering/undergraduate-studies/programs/multidisciplinary-design/course-sequence',
      fr: 'https://www.uottawa.ca/faculte-genie/etudes-premier-cycle/programmes/conception-multidisciplinaire/sequence-cours',
    },
    milestones: BMDES_MILESTONES,
    terms: [
      {
        id: 'y1-f',
        year: 1,
        season: 'F',
        slots: [
          c('SED1111'),
          c('SED1113'),
          c('SED1115'),
          el('bmdes-ms-1', 'MATH_SCIENCE', MATH_SCI),
          el('bmdes-uo-1', 'UOTTAWA', UOTTAWA),
        ],
      },
      {
        id: 'y1-w',
        year: 1,
        season: 'W',
        slots: [
          c('SED1112'),
          c('SED1114'),
          c('SED1116'),
          c('GNG1103'),
          el('bmdes-ms-2', 'MATH_SCIENCE', MATH_SCI),
        ],
      },
      {
        id: 'y2-f',
        year: 2,
        season: 'F',
        slots: [
          c('SED2113'),
          el('bmdes-eng-1', 'ENGINEERING', ENG),
          c('SED2115'),
          el('bmdes-ms-3', 'MATH_SCIENCE', MATH_SCI),
          el('bmdes-uo-2', 'UOTTAWA', UOTTAWA),
        ],
      },
      {
        id: 'y2-w',
        year: 2,
        season: 'W',
        slots: [
          c('GNG2101'),
          c('SED2116'),
          el('bmdes-eng-2', 'ENGINEERING', ENG),
          el('bmdes-uo-3', 'UOTTAWA', UOTTAWA),
        ],
      },
      {
        id: 'y3-f',
        year: 3,
        season: 'F',
        slots: [
          c('SED3111'),
          el('bmdes-eng-3', 'ENGINEERING', ENG),
          c('SED3115'),
          el('bmdes-uo-4', 'UOTTAWA', UOTTAWA),
          el('bmdes-uo-5', 'UOTTAWA', UOTTAWA),
        ],
      },
      {
        id: 'y3-w',
        year: 3,
        season: 'W',
        slots: [
          c('SED3112'),
          el('bmdes-eng-4', 'ENGINEERING', ENG),
          el('bmdes-uo-6', 'UOTTAWA', UOTTAWA),
          el('bmdes-uo-7', 'UOTTAWA', UOTTAWA),
        ],
      },
      {
        id: 'y4-f',
        year: 4,
        season: 'F',
        slots: [
          c('SED4111'),
          el('bmdes-uo-8', 'UOTTAWA', UOTTAWA),
          el('bmdes-uo-9', 'UOTTAWA', UOTTAWA),
          el('bmdes-uo-10', 'UOTTAWA', UOTTAWA),
          el('bmdes-uo-11', 'UOTTAWA', UOTTAWA),
        ],
      },
      {
        id: 'y4-w',
        year: 4,
        season: 'W',
        slots: [
          c('SED4112'),
          el('bmdes-uo-12', 'UOTTAWA', UOTTAWA),
          el('bmdes-uo-13', 'UOTTAWA', UOTTAWA),
          el('bmdes-uo-14', 'UOTTAWA', UOTTAWA),
        ],
      },
    ],
  },

  'bmg-ct': {
    id: 'bmg-ct',
    category: 'comptech',
    shortCode: 'BMG+CT',
    credential: {
      en: 'BASc + BSc Computing Technology',
      fr: 'B.Sc.A. + B.Sc. technologie de l’informatique',
    },
    name: {
      en: 'Biomedical Mechanical Engineering & Computing Technology',
      fr: 'Génie mécanique biomédical et technologie de l’informatique',
    },
    catalogYear: '2025-2026',
    sourceUrl: {
      en: 'https://www.uottawa.ca/faculty-engineering/undergraduate-studies/programs/biomedical-mechanical/course-sequence',
      fr: 'https://www.uottawa.ca/faculte-genie/etudes-premier-cycle/programmes/mecanique-biomedical/sequence-cours',
    },
    terms: [
      {
        id: 'y1-f',
        year: 1,
        season: 'F',
        slots: [c('MAT1320'), c('GNG1105'), c('CHM1311'), c('ITI1120'), c('ENG1112')],
      },
      {
        id: 'y1-w',
        year: 1,
        season: 'W',
        slots: [
          c('MAT1322'),
          c('MAT1341'),
          c('PHY1122'),
          c('MCG1101'),
          c('MCG1102'),
          c('ANP1106'),
          c('ITI1121'),
        ],
      },
      {
        id: 'y2-f',
        year: 2,
        season: 'F',
        slots: [c('MAT2322'), c('MAT2384'), c('MCG2108'), c('MCG2130'), c('MCG2360'), c('GNG1103')],
      },
      {
        id: 'y2-w',
        year: 2,
        season: 'W',
        slots: [c('ELG2336'), c('CVG2140'), c('MCG2101'), c('MCG2131'), c('MCG2142'), c('MAT1348')],
      },
      {
        id: 'y3-f',
        year: 3,
        season: 'F',
        slots: [c('MAT3320'), c('ELG3336'), c('MCG3305'), c('MCG3340'), c('MCG3141'), c('CSI2110')],
      },
      {
        id: 'y3-w',
        year: 3,
        season: 'W',
        slots: [c('MCG3307'), c('MCG3110'), c('MCG3143'), c('MCG3130'), c('MCG3131'), c('ITI1100')],
      },
      {
        id: 'y4-f',
        year: 4,
        season: 'F',
        slots: [c('STA2391'), c('MCG4328'), c('MCG4151'), c('PHI2396'), c('CEG2136'), c('CSI2372')],
      },
      {
        id: 'y4-w',
        year: 4,
        season: 'W',
        slots: [c('MCG4308'), c('MCG4340'), c('MCG4152'), c('GNG2101'), c('CSI2120')],
      },
      {
        id: 'y5-f',
        year: 5,
        season: 'F',
        slots: [
          c('MCG43661'),
          el('bmg-ct-tech-1', 'TECHNICAL', TECH),
          el('bmg-ct-choice', 'CHOICE', MCG_Y5_CHOICE_LABEL, 3, MCG_Y5_CHOICES, MCG_Y5_NOTE),
          c('CEG3136'),
        ],
      },
      {
        id: 'y5-w',
        year: 5,
        season: 'W',
        slots: [
          c('MCG43662'),
          c('GNG4170'),
          el('bmg-ct-comp-2000', 'COMPUTING', COMP_2000, 3, undefined, {
            en: 'CEG, CSI, or SEG 2000-level or above',
            fr: 'CEG, CSI ou SEG de niveau 2000 ou plus',
          }),
          c('CSI3131'),
        ],
      },
    ],
  },

  'chg-ct': {
    id: 'chg-ct',
    category: 'comptech',
    shortCode: 'CHG+CT',
    credential: {
      en: 'BASc + BSc Computing Technology',
      fr: 'B.Sc.A. + B.Sc. technologie de l’informatique',
    },
    name: {
      en: 'Chemical Engineering & Computing Technology',
      fr: 'Génie chimique et technologie de l’informatique',
    },
    catalogYear: '2025-2026',
    sourceUrl: {
      en: 'https://www.uottawa.ca/faculty-engineering/undergraduate-studies/programs/chemical-engineering/course-sequence',
      fr: 'https://www.uottawa.ca/faculte-genie/etudes-premier-cycle/programmes/genie-chimique/sequence-cours',
    },
    terms: [
      {
        id: 'y1-f',
        year: 1,
        season: 'F',
        slots: [c('MAT1320'), c('CHM1311'), c('CHG1125'), c('GNG1105'), c('ITI1120')],
      },
      {
        id: 'y1-w',
        year: 1,
        season: 'W',
        slots: [c('MAT1322'), c('MAT1341'), c('CHM1321'), c('CHG1371'), c('PHY1122'), c('ITI1121')],
      },
      {
        id: 'y2-f',
        year: 2,
        season: 'F',
        slots: [c('MAT2322'), c('MAT2384'), c('CHM2120'), c('CHG2312'), c('CHG2317'), c('ENG1112')],
      },
      {
        id: 'y2-w',
        year: 2,
        season: 'W',
        slots: [c('CHM2330'), c('CHG2314'), c('CHG2324'), c('GNG1103'), c('ITI1100'), c('MAT1348')],
      },
      {
        id: 'y3-f',
        year: 3,
        season: 'F',
        slots: [
          c('CHG3316'),
          c('CHG3127'),
          c('CHG3305'),
          c('CHG3335'),
          el(
            'chg-ct-eco-gng',
            'CHOICE',
            ECO_GNG_LABEL,
            3,
            ECO_GNG_CHOICES,
            ECO_GNG_NOTE,
            ECO_GNG_COURSE_IDS,
          ),
          c('CEG2136'),
        ],
      },
      {
        id: 'y3-w',
        year: 3,
        season: 'W',
        slots: [
          c('CHG3111'),
          c('CHG3112'),
          c('CHG3122'),
          c('CHG3326'),
          el('chg-ct-comp-1', 'COMPLEMENTARY', COMP),
        ],
      },
      {
        id: 'y4-f',
        year: 4,
        season: 'F',
        slots: [
          c('CHG3337'),
          c('CHG4116'),
          el('chg-ct-his-phi', 'CHOICE', HIS_PHI_LABEL, 3, HIS_PHI_CHOICES, {
            en: 'Fall or Winter',
            fr: 'Automne ou Hiver',
          }),
          el('chg-ct-tech-1', 'TECHNICAL', TECH),
          c('CSI2110'),
        ],
      },
      {
        id: 'y4-w',
        year: 4,
        season: 'W',
        slots: [
          c('ELG2336'),
          c('CSI2120'),
          el('chg-ct-comp-2000', 'COMPUTING', COMP_2000, 3, undefined, {
            en: 'CEG, CSI, ELG, or SEG 2000-level or above',
            fr: 'CEG, CSI, ELG ou SEG de niveau 2000 ou plus',
          }),
          el('chg-ct-comp-3000-1', 'COMPUTING', COMP_3000, 3, undefined, {
            en: 'CSI, ELG, or SEG 3000-level or above',
            fr: 'CSI, ELG ou SEG de niveau 3000 ou plus',
          }),
          el('chg-ct-comp-3000-2', 'COMPUTING', COMP_3000, 3, undefined, {
            en: 'CSI, ELG, or SEG 3000-level or above',
            fr: 'CSI, ELG ou SEG de niveau 3000 ou plus',
          }),
        ],
      },
      {
        id: 'y5-f',
        year: 5,
        season: 'F',
        slots: [
          c('CHG4343'),
          c('CHG4381'),
          c('ADM1100'),
          el('chg-ct-tech-2', 'TECHNICAL', TECH),
          el('chg-ct-tech-3', 'TECHNICAL', TECH),
        ],
      },
      {
        id: 'y5-w',
        year: 5,
        season: 'W',
        slots: [c('CHG4250'), c('CHG4307'), c('GNG4170')],
      },
    ],
  },

  'cvg-ct': {
    id: 'cvg-ct',
    category: 'comptech',
    shortCode: 'CVG+CT',
    credential: {
      en: 'BASc + BSc Computing Technology',
      fr: 'B.Sc.A. + B.Sc. technologie de l’informatique',
    },
    name: {
      en: 'Civil Engineering & Computing Technology',
      fr: 'Génie civil et technologie de l’informatique',
    },
    catalogYear: '2025-2026',
    sourceUrl: {
      en: 'https://www.uottawa.ca/faculty-engineering/undergraduate-studies/programs/civil-engineering/course-sequence',
      fr: 'https://www.uottawa.ca/faculte-genie/etudes-premier-cycle/programmes/genie-civil/sequence-cours',
    },
    terms: [
      {
        id: 'y1-f',
        year: 1,
        season: 'F',
        slots: [c('MAT1320'), c('GNG1105'), c('CHM1311'), c('ENG1112'), c('ITI1120')],
      },
      {
        id: 'y1-w',
        year: 1,
        season: 'W',
        slots: [c('MAT1322'), c('MAT1341'), c('PHY1122'), c('CVG1107'), c('ITI1121')],
      },
      {
        id: 'y2-f',
        year: 2,
        season: 'F',
        slots: [c('MAT2322'), c('MAT2384'), c('CVG2149'), c('CVG2141'), c('CVG2132'), c('SEG2105')],
      },
      {
        id: 'y2-w',
        year: 2,
        season: 'W',
        slots: [c('CVG2181'), c('CVG2140'), c('CVG2107'), c('CVG2116'), c('CVG2171'), c('GNG1103')],
      },
      {
        id: 'y3-f',
        year: 3,
        season: 'F',
        slots: [
          c('STA2391'),
          c('CVG3140'),
          c('CVG3109'),
          c('CVG3116'),
          el('cvg-ct-his-phi', 'CHOICE', HIS_PHI_LABEL, 3, HIS_PHI_CHOICES),
        ],
      },
      {
        id: 'y3-w',
        year: 3,
        season: 'W',
        slots: [c('CVG3147'), c('CVG3148'), c('CVG3106'), c('CVG3132'), c('ITI1100'), c('MAT1348')],
      },
      {
        id: 'y4-f',
        year: 4,
        season: 'F',
        slots: [
          c('CVG3120'),
          c('CVG4150'),
          el(
            'cvg-ct-eco-gng',
            'CHOICE',
            ECO_GNG_LABEL,
            3,
            ECO_GNG_CHOICES,
            ECO_GNG_NOTE,
            ECO_GNG_COURSE_IDS,
          ),
          el('cvg-ct-tech-1', 'TECHNICAL', CVG_TECH_STRUCT, 3, undefined, CVG_TECH_STRUCT_NOTE),
          el('cvg-ct-comp-1', 'COMPLEMENTARY', COMP),
          c('CSI2110'),
        ],
      },
      {
        id: 'y4-w',
        year: 4,
        season: 'W',
        slots: [
          el('cvg-ct-tech-2', 'TECHNICAL', CVG_TECH_STRUCT, 3, undefined, CVG_TECH_STRUCT_NOTE),
          el('cvg-ct-tech-3', 'TECHNICAL', CVG_TECH_ENV, 3, undefined, CVG_TECH_ENV_NOTE),
          el('cvg-ct-sci-1', 'SCIENCE', SCI),
          el('cvg-ct-computing-1', 'COMPUTING', CVG_COMP_EL, 3, CVG_COMP_CHOICES, CVG_COMP_NOTE),
          c('CSI2120'),
        ],
      },
      {
        id: 'y5-f',
        year: 5,
        season: 'F',
        slots: [
          c('CVG4001'),
          c('CVG4175'),
          el('cvg-ct-tech-4', 'TECHNICAL', CVG_TECH_STRUCT, 3, undefined, CVG_TECH_STRUCT_NOTE),
          el('cvg-ct-computing-2', 'COMPUTING', CVG_COMP_EL, 3, CVG_COMP_CHOICES, CVG_COMP_NOTE),
          el('cvg-ct-computing-3', 'COMPUTING', CVG_COMP_EL, 3, CVG_COMP_CHOICES, CVG_COMP_NOTE),
        ],
      },
      {
        id: 'y5-w',
        year: 5,
        season: 'W',
        slots: [
          c('CVG4907'),
          c('GNG4170'),
          el('cvg-ct-tech-5', 'TECHNICAL', CVG_TECH_ENV, 3, undefined, CVG_TECH_ENV_NOTE),
          el('cvg-ct-tech-6', 'TECHNICAL', CVG_TECH_ENV, 3, undefined, CVG_TECH_ENV_NOTE),
          el('cvg-ct-computing-4', 'COMPUTING', CVG_COMP_EL, 3, CVG_COMP_CHOICES, CVG_COMP_NOTE),
        ],
      },
    ],
  },

  'mcg-ct': {
    id: 'mcg-ct',
    category: 'comptech',
    shortCode: 'MCG+CT',
    credential: {
      en: 'BASc + BSc Computing Technology',
      fr: 'B.Sc.A. + B.Sc. technologie de l’informatique',
    },
    name: {
      en: 'Mechanical Engineering & Computing Technology',
      fr: 'Génie mécanique et technologie de l’informatique',
    },
    catalogYear: '2025-2026',
    sourceUrl: {
      en: 'https://www.uottawa.ca/faculty-engineering/undergraduate-studies/programs/mechanical-engineering/course-sequence',
      fr: 'https://www.uottawa.ca/faculte-genie/etudes-premier-cycle/programmes/genie-mecanique/sequence-cours',
    },
    terms: [
      {
        id: 'y1-f',
        year: 1,
        season: 'F',
        slots: [c('MAT1320'), c('GNG1105'), c('CHM1311'), c('ENG1112'), c('ITI1120')],
      },
      {
        id: 'y1-w',
        year: 1,
        season: 'W',
        slots: [c('MAT1322'), c('MAT1341'), c('PHY1122'), c('MCG1101'), c('MCG1102'), c('ITI1121')],
      },
      {
        id: 'y2-f',
        year: 2,
        season: 'F',
        slots: [c('MAT2322'), c('MAT2384'), c('MCG2108'), c('MCG2130'), c('MCG2360'), c('GNG1103')],
      },
      {
        id: 'y2-w',
        year: 2,
        season: 'W',
        slots: [c('ELG2336'), c('CVG2140'), c('MCG2101'), c('MCG2131'), c('MCG2361'), c('MAT1348')],
      },
      {
        id: 'y3-f',
        year: 3,
        season: 'F',
        slots: [c('MAT3320'), c('ELG3336'), c('MCG3306'), c('MCG3340'), c('MCG3145'), c('CSI2110')],
      },
      {
        id: 'y3-w',
        year: 3,
        season: 'W',
        slots: [c('MCG3307'), c('MCG3110'), c('MCG3341'), c('MCG3130'), c('MCG3131'), c('ITI1100')],
      },
      {
        id: 'y4-f',
        year: 4,
        season: 'F',
        slots: [
          c('STA2391', {
            en: 'French sequence places STA 2791 in Year 4 Winter',
            fr: 'La séquence anglophone place STA 2391 en 4e année Automne',
          }),
          c('MCG4328'),
          el('mcg-ct-tech-1', 'TECHNICAL', TECH),
          el('mcg-ct-comp-1', 'COMPLEMENTARY', COMP),
          c('CEG2136'),
          c('CSI2372'),
        ],
      },
      {
        id: 'y4-w',
        year: 4,
        season: 'W',
        slots: [
          c('MCG4308'),
          c('MCG4340'),
          c('GNG2101'),
          el('mcg-ct-sci-1', 'SCIENCE', SCI),
          c('CSI2120'),
        ],
      },
      {
        id: 'y5-f',
        year: 5,
        season: 'F',
        slots: [
          c('MCG43221'),
          el('mcg-ct-tech-2', 'TECHNICAL', TECH),
          el('mcg-ct-choice', 'CHOICE', MCG_Y5_CHOICE_LABEL, 3, MCG_Y5_CHOICES, MCG_Y5_NOTE),
          c('CEG3136'),
        ],
      },
      {
        id: 'y5-w',
        year: 5,
        season: 'W',
        slots: [
          c('MCG43222'),
          c('GNG4170'),
          el('mcg-ct-tech-3', 'TECHNICAL', TECH),
          el('mcg-ct-comp-2000', 'COMPUTING', COMP_2000, 3, undefined, {
            en: 'CSI, SEG, or CEG 2000-level or above',
            fr: 'CSI, SEG ou CEG de niveau 2000 ou plus',
          }),
          c('CSI3131'),
        ],
      },
    ],
  },
}

// ─── Composable Modifiers / Official Options ────────────────────────────────

export const PROGRAM_MODIFIERS: Record<ProgramModifierId, ProgramModifier> = {
  management: {
    id: 'management',
    label: { en: '+ Management Option', fr: '+ Option gestion' },
    compatibleWith: ['seg', 'ceg', 'elg', 'mcg-ct'],
  },
  'computing-tech': {
    id: 'computing-tech',
    label: { en: '+ Computing Technology', fr: '+ Technologie de l’info' },
    compatibleWith: ['elg'],
  },
  'cs-track': {
    id: 'cs-track',
    label: { en: 'ITI 1120 / 1121 Track', fr: 'Voie ITI 1520 / 1521' },
    compatibleWith: ['bmdes'],
  },
}

export const PROGRAM_ORDER: readonly ProgramBaseId[] = [
  'seg',
  'ceg',
  'elg',
  'bmdes',
  'bmg-ct',
  'chg-ct',
  'cvg-ct',
  'mcg-ct',
]
export const MODIFIER_ORDER: readonly ProgramModifierId[] = [
  'management',
  'computing-tech',
  'cs-track',
]

// ─── Declarative Variant Builders (Fail-Fast, Zero Duplication) ─────────────

interface MutableSlot {
  slot: SequenceSlot<CourseId>
  addedByModifier?: ProgramModifierId
}

interface MutableTerm {
  id: string
  year: number
  season: 'F' | 'W' | 'S'
  addedByModifier?: ProgramModifierId
  slots: MutableSlot[]
}

function slotKey(slot: SequenceSlot<CourseId>): string {
  return slot.kind === 'course' ? slot.courseId : slot.slotId
}

function replaceSlot(
  terms: MutableTerm[],
  termId: string,
  targetKey: string,
  replacement: SequenceSlot<CourseId>,
  modId?: ProgramModifierId,
) {
  const term = terms.find((t) => t.id === termId)
  if (!term) throw new Error(`Modifier references missing term "${termId}"`)
  const idx = term.slots.findIndex((s) => slotKey(s.slot) === targetKey)
  if (idx === -1) {
    throw new Error(`Modifier target "${targetKey}" not found in term "${termId}"`)
  }
  term.slots[idx] = { slot: replacement, ...(modId ? { addedByModifier: modId } : {}) }
}

function addSlot(
  terms: MutableTerm[],
  termId: string,
  slot: SequenceSlot<CourseId>,
  modId?: ProgramModifierId,
) {
  const term = terms.find((t) => t.id === termId)
  if (!term) throw new Error(`Modifier references missing term "${termId}"`)
  term.slots.push({ slot, ...(modId ? { addedByModifier: modId } : {}) })
}

function removeSlot(terms: MutableTerm[], termId: string, targetKey: string) {
  const term = terms.find((t) => t.id === termId)
  if (!term) throw new Error(`Remove references missing term "${termId}"`)
  const idx = term.slots.findIndex((s) => slotKey(s.slot) === targetKey)
  if (idx === -1) {
    throw new Error(`Remove target "${targetKey}" not found in term "${termId}"`)
  }
  term.slots.splice(idx, 1)
}

function moveSlot(terms: MutableTerm[], fromTermId: string, toTermId: string, targetKey: string) {
  const fromTerm = terms.find((t) => t.id === fromTermId)
  const toTerm = terms.find((t) => t.id === toTermId)
  if (!fromTerm || !toTerm) {
    throw new Error(`Move references missing term "${fromTermId}" -> "${toTermId}"`)
  }
  const idx = fromTerm.slots.findIndex((s) => slotKey(s.slot) === targetKey)
  if (idx === -1) {
    throw new Error(`Move target "${targetKey}" not found in term "${fromTermId}"`)
  }
  const [moved] = fromTerm.slots.splice(idx, 1)
  if (moved) toTerm.slots.push(moved)
}

function buildElgCompTechTerms(
  stream: ElgStreamDef<CourseId>,
  withManagement: boolean,
): MutableTerm[] {
  const ctMod: ProgramModifierId = 'computing-tech'
  const mgmtMod: ProgramModifierId = 'management'
  const baseCourse = (slot: SequenceSlot<CourseId>): MutableSlot => ({ slot })
  const ctCourse = (slot: SequenceSlot<CourseId>): MutableSlot => ({
    slot,
    addedByModifier: ctMod,
  })
  const mgmtCourse = (slot: SequenceSlot<CourseId>): MutableSlot => ({
    slot,
    addedByModifier: mgmtMod,
  })

  const y4Fall = withManagement ? stream.y4FallCompTechMgmt : stream.y4FallCompTech
  const y4Winter = withManagement ? stream.y4WinterCompTechMgmt : stream.y4WinterCompTech

  const terms: MutableTerm[] = [
    {
      id: 'y1-f',
      year: 1,
      season: 'F',
      slots: [
        baseCourse(c('MAT1320')),
        baseCourse(c('MAT1341')),
        baseCourse(c('CHM1311')),
        baseCourse(c('GNG1105')),
        ctCourse(c('ITI1120')),
      ],
    },
    {
      id: 'y1-w',
      year: 1,
      season: 'W',
      slots: [
        baseCourse(c('MAT1322')),
        baseCourse(c('PHY1124')),
        baseCourse(c('ITI1100')),
        baseCourse(c('GNG1103')),
        ctCourse(c('ITI1121')),
        ctCourse(c('MAT1348')),
      ],
    },
    {
      id: 'y2-f',
      year: 2,
      season: 'F',
      slots: [
        baseCourse(c('MAT2322')),
        baseCourse(c('MAT2384')),
        baseCourse(c('ELG2138')),
        baseCourse(c('CEG2136')),
        ctCourse(c('CSI2110')),
        baseCourse(c('ENG1112')),
      ],
    },
    {
      id: 'y2-w',
      year: 2,
      season: 'W',
      slots: [
        baseCourse(c('PHY2323')),
        baseCourse(c('ELG2137')),
        baseCourse(c('ELG2136')),
        baseCourse(c('ELG2911')),
        ctCourse(c('CSI2101')),
        ctCourse(c('CSI2120')),
      ],
    },
    {
      id: 'y3-f',
      year: 3,
      season: 'F',
      slots: [
        baseCourse(c('ELG3106')),
        baseCourse(c('ELG3125')),
        baseCourse(c('ELG3136')),
        baseCourse(c('CEG3136')),
        ctCourse(c('SEG2105')),
        ...(withManagement ? [mgmtCourse(c('ADM1100'))] : []),
      ],
    },
    {
      id: 'y3-w',
      year: 3,
      season: 'W',
      slots: [
        baseCourse(c('ELG3126')),
        baseCourse(c('ELG3175')),
        baseCourse(c('ELG3155')),
        baseCourse(c('ELG3137')),
        baseCourse(c('ELG3316')),
        ...(withManagement ? [mgmtCourse(c('ADM2320'))] : []),
      ],
    },
    {
      id: 'y4-f',
      year: 4,
      season: 'F',
      slots: y4Fall.map((s) => baseCourse(s)),
    },
    {
      id: 'y4-w',
      year: 4,
      season: 'W',
      slots: y4Winter.map((s) => baseCourse(s)),
    },
    {
      id: 'y5-f',
      year: 5,
      season: 'F',
      addedByModifier: ctMod,
      slots: [
        ctCourse(c('CSI2372')),
        ctCourse(c('CSI3120')),
        ctCourse(el('elg-ct-csi-3000', 'COMPUTING', CSI_3000)),
        baseCourse(el('elg-his-phi', 'CHOICE', HIS_PHI_LABEL, 3, HIS_PHI_CHOICES)),
        ...(withManagement
          ? [mgmtCourse(c('ADM1340'))]
          : [ctCourse(el('elg-ct-comp-1', 'COMPLEMENTARY', COMP))]),
      ],
    },
    {
      id: 'y5-w',
      year: 5,
      season: 'W',
      addedByModifier: ctMod,
      slots: [
        ctCourse(c('CSI3131')),
        ctCourse(c('SEG2106')),
        baseCourse(c('GNG2101')),
        ...(withManagement
          ? [mgmtCourse(c('ADM3313')), mgmtCourse(c('GNG4170'))]
          : [ctCourse(el('elg-ct-comp-2', 'COMPLEMENTARY', COMP))]),
      ],
    },
  ]

  return terms
}

// ─── Graph Resolution Engine ────────────────────────────────────────────────

export function resolveProgram(
  baseId: ProgramBaseId,
  modifierIds: readonly ProgramModifierId[] = [],
  elgStreamId: ElgStreamId = 'T',
  locale: Locale = 'en',
): ResolvedProgram<CourseId> {
  const base = PROGRAM_BASES[baseId]
  const uniqueModIds = Array.from(new Set(modifierIds)).filter((id) =>
    PROGRAM_MODIFIERS[id].compatibleWith.includes(baseId),
  )
  const activeModifiers = uniqueModIds.map((id) => PROGRAM_MODIFIERS[id])
  const hasMod = (id: ProgramModifierId) => uniqueModIds.includes(id)
  const activeStream = baseId === 'elg' ? ELG_STREAMS[elgStreamId] : undefined

  let workingTerms: MutableTerm[]

  if (baseId === 'elg' && hasMod('computing-tech')) {
    workingTerms = buildElgCompTechTerms(ELG_STREAMS[elgStreamId], hasMod('management'))
  } else {
    workingTerms = base.terms.map((t: TermDef<CourseId>) => {
      if (baseId === 'elg' && t.id === 'y4-f' && activeStream) {
        return {
          ...t,
          slots: activeStream.y4Fall.map((slot) => ({ slot })),
        }
      }
      if (baseId === 'elg' && t.id === 'y4-w' && activeStream) {
        return {
          ...t,
          slots: activeStream.y4Winter.map((slot) => ({ slot })),
        }
      }
      return {
        ...t,
        slots: t.slots.map((slot) => ({ slot })),
      }
    })

    // SEG + Management Option (120u, <= 5 courses/term; GNG 1105 relocated cleanly as base course)
    if (baseId === 'seg' && hasMod('management')) {
      replaceSlot(workingTerms, 'y2-s', 'GNG1105', c('ADM1100'), 'management')
      replaceSlot(workingTerms, 'y4-f', 'seg-comp-1', c('GNG1105'))
      replaceSlot(workingTerms, 'y4-w', 'seg-free-1', c('ADM1340'), 'management')
      replaceSlot(workingTerms, 'y5-f', 'seg-tech-2', c('ADM2320'), 'management')
      replaceSlot(
        workingTerms,
        'y5-f',
        'seg-free-2',
        el('seg-mgmt-1', 'MANAGEMENT', MGMT_EL),
        'management',
      )
      replaceSlot(
        workingTerms,
        'y5-f',
        'seg-free-3',
        el('seg-mgmt-2', 'MANAGEMENT', MGMT_EL),
        'management',
      )
    }

    // CEG + Management Option (132u, balanced <= 6 courses/term; MAT 2384 & ceg-his-phi preserved)
    if (baseId === 'ceg' && hasMod('management')) {
      replaceSlot(workingTerms, 'y2-w', 'ceg-comp-1', c('ADM1100'), 'management')
      moveSlot(workingTerms, 'y3-f', 'y3-w', 'ceg-his-phi')
      moveSlot(workingTerms, 'y3-w', 'y3-f', 'MAT2384')
      addSlot(workingTerms, 'y3-f', c('ADM1340'), 'management')
      replaceSlot(workingTerms, 'y3-w', 'ceg-comp-2', c('ADM2320'), 'management')
      replaceSlot(workingTerms, 'y4-f', 'ceg-tech-2', c('ADM3313'), 'management')
      replaceSlot(workingTerms, 'y4-w', 'ceg-comp-3', c('GNG4170'), 'management')
      replaceSlot(
        workingTerms,
        'y4-w',
        'ceg-tech-4',
        el('ceg-mgmt-1', 'MANAGEMENT', MGMT_EL),
        'management',
      )
    }

    // ELG + Management Option (135u, balanced <= 6 courses/term; ADM 3313 in Y3F, ADM 2320 in Y3W, GNG 4170 in Y4W)
    if (baseId === 'elg' && hasMod('management')) {
      moveSlot(workingTerms, 'y2-f', 'y2-w', 'elg-his-phi')
      addSlot(workingTerms, 'y2-f', c('ADM1100'), 'management')
      replaceSlot(workingTerms, 'y2-w', 'elg-comp-1', c('ADM1340'), 'management')
      replaceSlot(workingTerms, 'y3-f', 'elg-comp-2', c('ADM3313'), 'management')
      addSlot(workingTerms, 'y3-f', el('elg-mgmt-1', 'MANAGEMENT', MGMT_EL), 'management')
      addSlot(workingTerms, 'y3-w', c('ADM2320'), 'management')
      addSlot(
        workingTerms,
        'y4-w',
        c('GNG4170', {
          en: 'Suggested Year 4 Winter placement to keep <= 6 courses/term (English faculty table lists Year 3 Winter)',
          fr: 'Placé en An 4 Hiver pour limiter à 6 cours/trimestre (la séquence anglophone le place en An 3 Hiver)',
        }),
        'management',
      )
    }

    // BMDes + ITI 1120 / ITI 1121 Computing Substitution Track (120u)
    if (baseId === 'bmdes' && hasMod('cs-track')) {
      replaceSlot(workingTerms, 'y1-f', 'SED1115', c('ITI1120'), 'cs-track')
      replaceSlot(workingTerms, 'y2-f', 'SED2115', c('ITI1121'), 'cs-track')
    }

    // MCG + Computing Technology French sequence places STA 2791 in Year 4 Winter
    if (baseId === 'mcg-ct' && locale === 'fr') {
      moveSlot(workingTerms, 'y4-f', 'y4-w', 'STA2391')
    }

    // MCG + Computing Technology + Management Option (162u, <= 6 courses/term)
    if (baseId === 'mcg-ct' && hasMod('management')) {
      moveSlot(workingTerms, 'y2-f', 'y1-f', 'GNG1103')
      replaceSlot(workingTerms, 'y4-f', 'mcg-ct-comp-1', c('ADM1100'), 'management')
      removeSlot(workingTerms, 'y4-f', 'mcg-ct-tech-1')
      replaceSlot(workingTerms, 'y5-f', 'mcg-ct-tech-2', c('ADM2320'), 'management')
      replaceSlot(workingTerms, 'y5-w', 'mcg-ct-tech-3', c('ADM1340'), 'management')
      addSlot(workingTerms, 'y5-w', c('ADM3313'), 'management')
    }
  }

  const courseIds = new Set<CourseId>()
  const trackableKeys = new Set<string>()
  const termIndexByCourse = new Map<CourseId, number>()
  let totalCredits = 0

  const resolvedTerms: ResolvedTerm<CourseId>[] = workingTerms.map((term, termIndex) => {
    const resolvedSlots: ResolvedSlot<CourseId>[] = term.slots.map(({ slot, addedByModifier }) => {
      if (slot.kind === 'course') {
        if (courseIds.has(slot.courseId)) {
          throw new Error(`Duplicate course "${slot.courseId}" in resolved program "${baseId}"`)
        }
        const course: CourseDef<CourseId> = COURSES[slot.courseId]
        courseIds.add(slot.courseId)
        trackableKeys.add(slot.courseId)
        termIndexByCourse.set(slot.courseId, termIndex)
        totalCredits += course.credits
        return {
          kind: 'course',
          key: slot.courseId,
          termId: term.id,
          termIndex,
          courseId: slot.courseId,
          course,
          note: slot.note,
          substitutes: slot.substitutes,
          addedByModifier,
        }
      }

      if (trackableKeys.has(slot.slotId)) {
        throw new Error(`Duplicate elective slot "${slot.slotId}" in resolved program "${baseId}"`)
      }
      trackableKeys.add(slot.slotId)
      totalCredits += slot.credits
      return {
        kind: 'elective',
        key: slot.slotId,
        termId: term.id,
        termIndex,
        elective: slot,
        addedByModifier,
      }
    })

    return {
      id: term.id,
      year: term.year,
      season: term.season,
      slots: resolvedSlots,
      addedByModifier: term.addedByModifier,
    }
  })

  const milestones = base.milestones ?? []
  for (const m of milestones) {
    trackableKeys.add(m.id)
    if (!m.optional) {
      totalCredits += m.credits
    }
  }

  const edges: ResolvedEdge<CourseId>[] = []
  const seenEdgeIds = new Set<string>()

  const addEdgesFromList = (
    targetId: CourseId,
    items: readonly PrereqItem<CourseId>[] | undefined,
    kind: 'prereq' | 'coreq',
  ) => {
    if (!items) return
    for (const item of items) {
      if (typeof item === 'string') {
        if (!courseIds.has(item)) continue
        const id = `${item}->${targetId}:${kind}`
        if (!seenEdgeIds.has(id)) {
          seenEdgeIds.add(id)
          edges.push({ id, from: item, to: targetId, kind, isAlternative: false })
        }
      } else {
        for (const atom of item.oneOf) {
          const candidates = typeof atom === 'string' ? [atom] : atom.allOf
          for (const candidate of candidates) {
            if (!courseIds.has(candidate)) continue
            const id = `${candidate}->${targetId}:${kind}`
            if (!seenEdgeIds.has(id)) {
              seenEdgeIds.add(id)
              edges.push({ id, from: candidate, to: targetId, kind, isAlternative: true })
            }
          }
        }
      }
    }
  }

  for (const courseId of courseIds) {
    const course = COURSES[courseId]
    addEdgesFromList(courseId, course.prereqs, 'prereq')
    addEdgesFromList(courseId, course.coreqs, 'coreq')
  }

  return {
    base,
    activeModifiers,
    activeStream,
    terms: resolvedTerms,
    milestones,
    courseIds,
    trackableKeys,
    termIndexByCourse,
    edges,
    totalCredits,
  }
}

// ─── Graph Traversal & Readiness Evaluation ─────────────────────────────────

export interface FocusAnalysis {
  readonly directPrereqs: ReadonlySet<CourseId>
  readonly transitivePrereqs: ReadonlySet<CourseId>
  readonly directUnlocks: ReadonlySet<CourseId>
  readonly transitiveUnlocks: ReadonlySet<CourseId>
  readonly coreqs: ReadonlySet<CourseId>
  readonly activeEdgeIds: ReadonlySet<string>
}

export function analyzeFocus(
  courseId: CourseId,
  edges: readonly ResolvedEdge<CourseId>[],
): FocusAnalysis {
  const directPrereqs = new Set<CourseId>()
  const transitivePrereqs = new Set<CourseId>()
  const directUnlocks = new Set<CourseId>()
  const transitiveUnlocks = new Set<CourseId>()
  const coreqs = new Set<CourseId>()
  const activeEdgeIds = new Set<string>()

  const incoming = new Map<CourseId, ResolvedEdge<CourseId>[]>()
  const outgoing = new Map<CourseId, ResolvedEdge<CourseId>[]>()

  for (const edge of edges) {
    const inList = incoming.get(edge.to) ?? []
    inList.push(edge)
    incoming.set(edge.to, inList)

    const outList = outgoing.get(edge.from) ?? []
    outList.push(edge)
    outgoing.set(edge.from, outList)
  }

  const upVisited = new Set<CourseId>([courseId])
  const upQueue: Array<{ id: CourseId; depth: number }> = [{ id: courseId, depth: 0 }]

  while (upQueue.length > 0) {
    const current = upQueue.shift()
    if (!current) continue
    for (const edge of incoming.get(current.id) ?? []) {
      activeEdgeIds.add(edge.id)
      if (current.depth === 0) {
        if (edge.kind === 'coreq') coreqs.add(edge.from)
        else directPrereqs.add(edge.from)
      } else {
        transitivePrereqs.add(edge.from)
      }
      if (!upVisited.has(edge.from)) {
        upVisited.add(edge.from)
        upQueue.push({ id: edge.from, depth: current.depth + 1 })
      }
    }
  }

  const downVisited = new Set<CourseId>([courseId])
  const downQueue: Array<{ id: CourseId; depth: number }> = [{ id: courseId, depth: 0 }]

  while (downQueue.length > 0) {
    const current = downQueue.shift()
    if (!current) continue
    for (const edge of outgoing.get(current.id) ?? []) {
      if (edge.kind === 'coreq') {
        if (current.depth === 0) {
          activeEdgeIds.add(edge.id)
          coreqs.add(edge.to)
        }
        continue
      }
      activeEdgeIds.add(edge.id)
      if (current.depth === 0) {
        directUnlocks.add(edge.to)
      } else {
        transitiveUnlocks.add(edge.to)
      }
      if (!downVisited.has(edge.to)) {
        downVisited.add(edge.to)
        downQueue.push({ id: edge.to, depth: current.depth + 1 })
      }
    }
  }

  return {
    directPrereqs,
    transitivePrereqs,
    directUnlocks,
    transitiveUnlocks,
    coreqs,
    activeEdgeIds,
  }
}

export function isPrereqAtomMet(
  atom: PrereqAtom<CourseId>,
  completed: ReadonlySet<string>,
): boolean {
  if (typeof atom === 'string') {
    return completed.has(atom)
  }
  return atom.allOf.every((id) => completed.has(id))
}

export function isPrereqItemMet(
  item: PrereqItem<CourseId>,
  completed: ReadonlySet<string>,
): boolean {
  if (typeof item === 'string') {
    return completed.has(item)
  }
  return item.oneOf.some((atom) => isPrereqAtomMet(atom, completed))
}

function hasUnverifiedAlternative(item: PrereqItem<CourseId>): boolean {
  return typeof item !== 'string' && Boolean(item.orUnverified)
}

export function areCoursePrereqsMet(courseId: CourseId, completed: ReadonlySet<string>): boolean {
  const course = COURSES[courseId]
  if (!course.prereqs?.length) return true
  return course.prereqs.every((item) => isPrereqItemMet(item, completed))
}

export function areCourseCoreqsMet(courseId: CourseId, completed: ReadonlySet<string>): boolean {
  const course = COURSES[courseId]
  if (!course.coreqs?.length) return true
  return course.coreqs.every((item) => isPrereqItemMet(item, completed))
}

export function areCourseStandingRequirementsMet(
  courseId: CourseId,
  completed: ReadonlySet<string>,
  completedUnits = 0,
): boolean {
  const course = COURSES[courseId]
  if (course.requiredMilestones) {
    const count = course.requiredMilestones.ids.filter((id) => completed.has(id)).length
    if (count < course.requiredMilestones.minCount) return false
  }
  if (
    course.requiredCompletedUnits !== undefined &&
    completedUnits < course.requiredCompletedUnits
  ) {
    return false
  }
  return true
}

export function evaluateCourseReadiness(
  courseId: CourseId,
  completed: ReadonlySet<string>,
  completedUnits = 0,
  substitutes?: readonly CourseId[],
): CourseReadiness {
  if (completed.has(courseId) || Boolean(substitutes?.some((subId) => completed.has(subId)))) {
    return 'completed'
  }
  const course = COURSES[courseId]
  const prereqs = course.prereqs ?? []
  const coreqs = course.coreqs ?? []

  if (
    prereqs.some((item) => !isPrereqItemMet(item, completed) && !hasUnverifiedAlternative(item))
  ) {
    return 'prereqs-needed'
  }
  if (coreqs.some((item) => !isPrereqItemMet(item, completed) && !hasUnverifiedAlternative(item))) {
    return 'coreq-needed'
  }
  if (!areCourseStandingRequirementsMet(courseId, completed, completedUnits)) {
    return 'standing-needed'
  }
  const hasUnmetUnverifiedAlt =
    prereqs.some((item) => !isPrereqItemMet(item, completed) && hasUnverifiedAlternative(item)) ||
    coreqs.some((item) => !isPrereqItemMet(item, completed) && hasUnverifiedAlternative(item))

  if (course.hasUnverifiedStanding || hasUnmetUnverifiedAlt) {
    return 'check-standing'
  }
  return 'ready'
}
