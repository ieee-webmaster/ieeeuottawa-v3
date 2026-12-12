import { keyedRows } from '@/utilities/keyedRows'
import { getLocale, getTranslations } from 'next-intl/server'
import React from 'react'

import type { CommitteeTeamMembersBlock as CommitteeTeamMembersBlockProps } from '@/payload-types'
import { resolveLocale } from '@/i18n/routing'
import { SectionShell } from '@/blocks/_shared'
import { PersonCard } from '@/components/PersonCard'
import {
  getCachedCommitteeByID,
  getCommitteeYears,
  getCachedTeamByID,
  getCachedTeamPositions,
} from '@/utilities/publicCms'
import { resolveCommitteeMembers } from '@/utilities/committeePositions'

type Props = Omit<CommitteeTeamMembersBlockProps, 'committee' | 'team'> & {
  committee?: CommitteeTeamMembersBlockProps['committee'] | null
  team?: CommitteeTeamMembersBlockProps['team'] | null
}

export const CommitteeTeamMembersBlock: React.FC<Props> = async ({ committee, id, team }) => {
  if (committee == null || team == null) return null

  const locale = resolveLocale(await getLocale())
  const t = await getTranslations({ locale, namespace: 'committee' })

  const committeeId = typeof committee === 'number' ? committee : committee.id
  const teamId = typeof team === 'number' ? team : team.id

  const [committeeDoc, teamDoc, positions, years] = await Promise.all([
    getCachedCommitteeByID(committeeId, locale),
    getCachedTeamByID(teamId, locale),
    getCachedTeamPositions(teamId),
    getCommitteeYears(),
  ])

  const committeeTeamEntry = committeeDoc.teams?.find((entry) => {
    const entryTeamId = typeof entry.team === 'number' ? entry.team : entry.team.id
    return entryTeamId === teamDoc.id
  })

  const members = resolveCommitteeMembers(
    committeeTeamEntry?.members,
    positions,
    locale,
    committeeDoc.Year,
    years,
  )

  const executives = members.filter((member) => member.level === 'exec')
  const commissioners = members.filter((member) => member.level === 'commish')
  const coordinators = members.filter((member) => !member.level || member.level === 'coord')

  const orderedMembers = [...executives, ...commissioners, ...coordinators]

  return (
    <div id={id ? `block-${id}` : undefined}>
      <SectionShell theme="default">
        <header className="mb-8 space-y-3">
          <p className="font-mono text-xs text-muted-foreground">{committeeDoc.Year}</p>
          <h2 className="section-title">{teamDoc.name}</h2>
        </header>
        {orderedMembers.length === 0 ? (
          <div className="border-t border-border py-8">
            <h3 className="card-title">{t('teamDataPending')}</h3>
            <p className="mt-2 max-w-lg text-base leading-relaxed text-muted-foreground">
              {t('teamNotFinalized', { year: committeeDoc.Year })}
            </p>
          </div>
        ) : (
          <div
            className={
              orderedMembers.length === 6
                ? 'grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 xl:grid-cols-6'
                : 'member-grid'
            }
          >
            {keyedRows(orderedMembers).map(({ row: member, key }) => (
              <PersonCard
                key={key}
                person={member.person}
                role={member.role}
                positionEmail={member.positionEmail}
                emailLabel={t('emailMember', { name: member.person.fullName })}
                linkedinLabel={t('linkedinProfile', { name: member.person.fullName })}
              />
            ))}
          </div>
        )}
      </SectionShell>
    </div>
  )
}
