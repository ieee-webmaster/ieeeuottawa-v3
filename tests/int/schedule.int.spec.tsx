import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { ScheduleBlock } from '@/blocks/Schedule/Component'
import { parseSessions } from '@/components/VisualEditor/SessionPaste'

vi.mock('next-intl', () => ({ useLocale: () => 'fr' }))
afterEach(cleanup)
const sessions = [
  { id: '1', day: 'Lundi', time: '9 h', title: 'CSI 2110', speaker: 'Émilie' },
  { id: '2', day: 'Lundi', time: '11 h', title: 'ELG 2136', room: 'STM 117' },
  { id: '3', day: 'Mardi', time: '9 h', title: 'CSI 2110' },
  { id: '4', day: 'Jeudi', time: '17 h', title: 'CEG 3156' },
]
function show() {
  render(
    <ScheduleBlock
      blockType="schedule"
      theme="default"
      title="Horaire"
      location="SITE 4026"
      sessions={sessions}
    />,
  )
  const input = screen.getByRole('searchbox')
  return (value: string) => fireEvent.change(input, { target: { value } })
}
it('keeps the authored row IDs and field paths after filtering by course and day', () => {
  const search = show()
  expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(3)
  search('CSI-2110')
  expect(screen.getAllByRole('listitem')).toHaveLength(2)
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'Mardi' } })
  expect(screen.getByRole('listitem').dataset.editRow).toBe('3')
  expect(screen.getByText('CSI 2110').dataset.editField).toBe('sessions.2.title')
  search('x')
  fireEvent.click(screen.getByRole('button', { name: 'Effacer les filtres' }))
  expect(screen.getAllByRole('listitem')).toHaveLength(4)
})
it('matches accents and searches the correct room when a session overrides it', () => {
  const search = show()
  search('emilie')
  expect(screen.getByRole('listitem').dataset.editRow).toBe('1')
  search('site4026')
  expect(screen.getAllByRole('listitem')).toHaveLength(3)
  search('stm117')
  expect(screen.getByRole('listitem').dataset.editRow).toBe('2')
})
it('parses spreadsheet cells without splitting room numbers or losing row diagnostics', () => {
  const result = parseSessions(
    'Lundi\t10 h\tCSI 2110\tSITE 4026\tÉmilie\r\n\r\nLundi\t\tELG 2136\nMar\t9 h\tMAT 1322\tA\tB\tC',
  )
  expect(result.entries).toEqual([
    { day: 'Lundi', detail: '10 h', title: 'CSI 2110', note: 'SITE 4026', speaker: 'Émilie' },
  ])
  expect(result.invalid).toEqual([3, 4])
})
