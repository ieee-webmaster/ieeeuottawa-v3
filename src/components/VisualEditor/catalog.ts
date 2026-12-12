import type { SectionSpec } from '@/blocks/presentation'
import type { Page } from '@/payload-types'

// Keep the tasks most often needed for a group page at the top of the picker.
const catalog: Record<Page['layout'][number]['blockType'], [string, string]> = {
  eventsFeed: ['Show events by host or co-host', 'posters affiches événements à venir passés'],
  committeeTeamMembers: [
    'List a team’s members by year',
    'roster exec committee équipe membres comité',
  ],
  schedule: [
    'Find a course, room or session by day',
    'workshop classes horaire cours salle séance atelier',
  ],
  cardGrid: [
    'Compare programs or open roles',
    'hiring recruitment projets postes recrutement programmes',
  ],
  quickLinks: ['Collect links to resources', 'liens ressources'],
  ctaBand: ['Point to registration or a contact', 'button email inscription courriel bouton'],
  splitSection: ['Introduce a group beside an image', 'about introduction présentation groupe'],
  gallery: ['Share photos from an event', 'galerie images album'],
  logoGrid: ['Recognize sponsors and partners', 'commanditaires partenaires logos'],
  accordion: ['Answer frequently asked questions', 'FAQ réponses questions fréquentes'],
  timeline: ['Explain stages or milestones', 'steps agenda history étapes historique'],
  formBlock: ['Collect responses through a form', 'signup formulaire inscription'],
  banner: ['Flag a change or announcement', 'notice alert annonce avis'],
  archive: ['List news and posts', 'articles nouvelles actualités'],
  content: ['Write in columns with rich text', 'texte contenu colonnes'],
  mediaBlock: ['Display an image or video', 'photo vidéo média'],
  cta: ['Add a message with action links', 'appel action'],
  mosaic: ['Pair a feature photo with short stories', 'mosaïque histoires'],
  statistics: ['Show numbers with context', 'stats impact statistiques chiffres'],
  testimonials: ['Quote students and alumni', 'témoignages citations'],
}

const normalize = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export function findSections(sections: SectionSpec[], query: string) {
  const words = normalize(query.trim()).split(/\s+/)
  return Object.entries(catalog).flatMap(([slug, [purpose, keywords]]) => {
    const section = sections.find((item) => item.slug === slug)
    if (!section) return []
    const text = normalize([section.label, purpose, keywords].join(' '))
    return words.every((word) => text.includes(word)) ? [{ ...section, purpose }] : []
  })
}
