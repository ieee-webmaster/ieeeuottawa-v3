import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { createElement, type AnchorHTMLAttributes } from 'react'
import type { Committee, Person, Team } from '@/payload-types'
import type { CommitteePosition } from '@/utilities/committeePositions'

const { getCommittee, getTeam, getPositions } = vi.hoisted(() => ({
  getCommittee: vi.fn<() => Promise<Committee>>(),
  getTeam: vi.fn<() => Promise<Team>>(),
  getPositions: vi.fn<() => Promise<CommitteePosition[]>>(),
}))

vi.mock('@/utilities/publicCms', () => ({
  getCachedCommitteeByID: getCommittee,
  getCachedCommitteeByYear: getCommittee,
  getCachedTeamByID: getTeam,
  getCachedTeamPositions: getPositions,
  getCommitteeYears: async () => [{ year: '2025' }, { year: '2026' }],
}))
vi.mock('next-intl/server', () => ({
  setRequestLocale: vi.fn(),
  getLocale: async () => 'en',
  getTranslations: async () => (key: string) => key,
}))
vi.mock('@/i18n/navigation', () => ({
  Link: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => createElement('a', props),
}))
vi.mock('@/utilities/generateMeta', () => ({ generateStaticMeta: vi.fn() }))

import { CommitteeTeamMembersBlock } from '@/blocks/CommitteeTeamMembers/Component'
import CommitteePage from '@/app/(frontend)/[locale]/committee/[year]/page'

beforeEach(() => vi.clearAllMocks())
afterEach(cleanup)

describe('committee relationship rendering', () => {
  it.each([{}, { committee: 1 }, { team: 1 }, { committee: null, team: 1 }])(
    'omits a committee block with incomplete relationships: %j',
    async (relationships) => {
      expect(
        await CommitteeTeamMembersBlock({ blockType: 'committeeTeamMembers', ...relationships }),
      ).toBeNull()
      expect(getCommittee).not.toHaveBeenCalled()
      expect(getTeam).not.toHaveBeenCalled()
    },
  )

  const base = { id: 8, Year: '2026', createdAt: '', updatedAt: '' }
  const team: Team = { id: 12, name: 'Robotics', createdAt: '', updatedAt: '' }
  const person: Person = {
    id: 4,
    fullName: 'Surviving member',
    'Linkedin Profile': 'https://example.test/profile',
    createdAt: '',
    updatedAt: '',
  }
  const member = { id: 'surviving', role: 'Workshop Lead', person }
  const position: CommitteePosition = {
    id: 'lead',
    role: 'coord',
    positionEmail: 'team@example.test',
    positionTitle: { en: member.role, fr: 'Responsable' },
  }
  const page = (year: string) => CommitteePage({ params: Promise.resolve({ locale: 'en', year }) })

  it('translates position IDs and leaves ambiguous legacy titles without contacts', async () => {
    getPositions.mockResolvedValue([
      position,
      { ...position, id: 'other', positionEmail: 'other@example.test' },
    ])
    const byID = { ...member, id: 'current', role: 'lead' }
    const deleted = { ...member, id: 'deleted', role: '654321987654321987654321' }
    getCommittee.mockResolvedValue({ ...base, teams: [{ team, members: [byID, member, deleted] }] })
    render(await CommitteePage({ params: Promise.resolve({ locale: 'fr', year: base.Year }) }))

    const email = screen.getByRole('link', { name: 'emailMember' })
    expect(email.getAttribute('href')).toBe('mailto:team@example.test')
    expect(email.closest('article')).toBe(screen.getByText('Responsable').closest('article'))
    expect(screen.getByText(member.role)).toBeDefined()
  })

  it('keeps team links distinct when normalized names, repeated teams and suffixes collide', async () => {
    const names = ['Équipe A', 'Equipe-A', 'Equipe-A', 'Equipe A 2']
    const teams = names.map((name, i) => ({
      team: { ...team, id: names.indexOf(name) + 1, name },
      members: [{ ...member, role: 'Member ' + i }],
    }))
    getPositions.mockResolvedValue([])
    getCommittee.mockResolvedValue({ ...base, teams })
    render(await page(base.Year))

    const links = within(screen.getByRole('navigation')).getAllByRole('link')
    const hashes = links.map((link) => link.getAttribute('href'))
    expect(new Set(hashes).size).toBe(teams.length)
    expect(hashes[0]).toBe('#equipe-a')
    expect(hashes[3]).toBe('#equipe-a-2')
    hashes.forEach((hash, i) => {
      expect(hash).toBe(`#${screen.getByText('Member ' + i).closest('section')?.id}`)
    })
  })

  const spotlight = () =>
    CommitteeTeamMembersBlock({ committee: 8, team: 12, blockType: 'committeeTeamMembers' })

  it.each([
    ['spotlight block', spotlight, '2026', true],
    ['archived spotlight', spotlight, '2025', false],
    ['current committee', page, '2026', true],
    ['committee archive', page, '2025', false],
  ] as const)(
    'renders populated members in the %s alongside unpopulated relationships',
    async (_name, component, year, showEmail) => {
      const committee: Committee = {
        ...base,
        Year: year,
        teams: [
          { team: 99, members: [] },
          {
            team,
            members: [{ id: 'unpopulated', role: 'Unpopulated member role', person: 3 }, member],
          },
        ],
      }
      const storedRows = structuredClone(committee)
      getCommittee.mockResolvedValue(committee)
      getTeam.mockResolvedValue(team)
      getPositions.mockResolvedValue([position])

      render(await component(year))

      expect(screen.getByText('Surviving member')).toBeDefined()
      expect(screen.getByText('Workshop Lead')).toBeDefined()
      expect(screen.queryByText('coordinator')).toBeNull()
      expect(screen.queryByText('Unpopulated member role')).toBeNull()
      const email = screen.queryByRole('link', { name: 'emailMember' })
      if (showEmail) expect(email?.getAttribute('href')).toBe('mailto:team@example.test')
      else expect(email).toBeNull()
      expect(screen.getByRole('link', { name: 'linkedinProfile' }).getAttribute('href')).toBe(
        'https://example.test/profile',
      )
      expect(committee).toEqual(storedRows)
    },
  )
})
