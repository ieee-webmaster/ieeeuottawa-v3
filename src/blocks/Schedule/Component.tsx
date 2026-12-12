'use client'

import { useState } from 'react'
import { useLocale } from 'next-intl'
import { Search } from 'lucide-react'
import type { ScheduleBlock as Props } from '@/payload-types'
import { SectionShell } from '@/blocks/_shared'
import { keyedRows } from '@/utilities/keyedRows'

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\p{M}\s-]/gu, '')
    .toLowerCase()

export function ScheduleBlock({ title, description, location, sessions, theme }: Props) {
  const fr = useLocale() === 'fr'
  const [search, setSearch] = useState('')
  const [day, setDay] = useState('')
  const { rows, groups, visible, count, activeDay } = filterSessions(
    sessions,
    location,
    search,
    day,
  )
  return (
    <SectionShell theme={theme ?? 'default'}>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-6">
        <div className="space-y-3">
          <h2 className="section-title" data-edit-field="title">
            {title}
          </h2>
          {description && (
            <p className="section-copy max-w-2xl" data-edit-field="description">
              {description}
            </p>
          )}
          {location && (
            <p className="text-sm">
              {fr ? 'Lieu par défaut' : 'Default location'} ·{' '}
              <span data-edit-field="location">{location}</span>
            </p>
          )}
        </div>
        {rows.length > 3 && (
          <div
            data-schedule-controls
            className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap"
          >
            <label className="flex min-h-11 min-w-0 flex-1 items-center gap-3 border border-current/40 px-3">
              <Search className="size-4 shrink-0" aria-hidden />
              <input
                type="search"
                aria-label={fr ? 'Rechercher une séance' : 'Find a session'}
                placeholder={fr ? 'Cours, salle, nom' : 'Course, room, name'}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="min-w-0 w-full bg-transparent py-2 placeholder:text-current/70 sm:w-44"
              />
            </label>
            {groups.size > 1 && (
              <select
                className="min-h-11 max-w-full border border-current/40 bg-background px-3"
                aria-label={fr ? 'Jour' : 'Day'}
                value={activeDay}
                onChange={(event) => setDay(event.target.value)}
              >
                <option value="">{fr ? 'Tous les jours' : 'All days'}</option>
                {Array.from(groups.keys())
                  .filter(Boolean)
                  .map((date) => (
                    <option key={date} value={date}>
                      {date}
                    </option>
                  ))}
              </select>
            )}
          </div>
        )}
      </header>
      <div aria-live="polite" className="sr-only">
        {count} {fr ? 'séance' : 'session'}
        {count === 1 ? '' : 's'}
      </div>
      {count === 0 && rows.length > 0 && (
        <div className="flex flex-wrap items-center gap-4 border-t border-current/20 py-6">
          <p>{fr ? 'Aucune séance trouvée.' : 'No matching sessions.'}</p>
          <button
            data-schedule-controls
            type="button"
            className="underline underline-offset-4"
            onClick={() => {
              setDay('')
              setSearch('')
            }}
          >
            {fr ? 'Effacer les filtres' : 'Clear filters'}
          </button>
        </div>
      )}
      <div className="divide-y divide-current/20 border-y border-current/20">
        {visible.map(({ date, items }) => (
          <div key={date} className="grid gap-x-6 py-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
            <h3 className="mb-3 font-display text-xl font-medium tracking-tight lg:mb-0">{date}</h3>
            <ul className="divide-y divide-current/15">
              {items.map(({ row, key, index }) => (
                <li
                  key={key}
                  data-edit-row={row.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-1 py-4 first:pt-0 last:pb-0 sm:grid-cols-[minmax(6rem,1fr)_minmax(0,2fr)_minmax(0,1fr)] [overflow-wrap:anywhere]"
                >
                  <div className="col-start-1 row-start-1 sm:col-start-2">
                    <p className="text-lg font-medium" data-edit-field={`sessions.${index}.title`}>
                      {row.title}
                    </p>
                    {row.speaker && (
                      <p
                        className="text-sm text-muted-foreground"
                        data-edit-field={`sessions.${index}.speaker`}
                      >
                        {row.speaker}
                      </p>
                    )}
                  </div>
                  <p
                    className="row-start-1 font-mono text-sm tabular-nums sm:col-start-1"
                    data-edit-field={`sessions.${index}.time`}
                  >
                    {row.time}
                  </p>
                  <p
                    data-edit-field={row.room ? `sessions.${index}.room` : undefined}
                    className="text-sm sm:text-right"
                  >
                    {row.room || location}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </SectionShell>
  )
}

function filterSessions(
  sessions: Props['sessions'],
  location: Props['location'],
  search: string,
  day: string,
) {
  const rows = keyedRows(sessions).map(({ row, key }, index) => ({ row, key, index }))
  const groups = new Map<string, typeof rows>()
  for (const item of rows) {
    const date = item.row.day?.trim() || ''
    const group = groups.get(date) ?? []
    group.push(item)
    groups.set(date, group)
  }
  const activeDay = rows.length > 3 && groups.has(day) ? day : ''
  const query = rows.length > 3 ? normalize(search) : ''
  const visible = Array.from(groups, ([date, items]) => ({
    date,
    items: items.filter(
      ({ row }) =>
        (!activeDay || date === activeDay) &&
        [row.title, row.speaker, row.room || location, row.time, date].some((text) =>
          normalize(text ?? '').includes(query),
        ),
    ),
  })).filter((group) => group.items.length > 0)
  const count = visible.reduce((sum, group) => sum + group.items.length, 0)
  return { rows, groups, visible, count, activeDay }
}
