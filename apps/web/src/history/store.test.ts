import { calculatePayroll, type PayrollInput } from '@mobil-office/core'
import { addEntry, clearAll, listEntries } from './store'

const input: PayrollInput = { date: '2026-06-15', sector: 'private', baseSalary: 100000 }
const entry = (i: number) => ({ tool: 'payroll' as const, input: { ...input, baseSalary: i }, result: calculatePayroll({ ...input, baseSalary: i }), at: `2026-06-15T10:00:${String(i % 60).padStart(2, '0')}Z` })

beforeEach(() => localStorage.clear())

it('keeps the newest 50 entries, newest first', () => {
  for (let i = 1; i <= 51; i++) addEntry(entry(i))
  const list = listEntries()
  expect(list).toHaveLength(50)
  expect(list[0]!.input.baseSalary).toBe(51)
  expect(list.some((e) => e.input.baseSalary === 1)).toBe(false)
})

it('clearAll empties the history', () => {
  addEntry(entry(1))
  clearAll()
  expect(listEntries()).toEqual([])
})

it('treats corrupted storage as empty', () => {
  localStorage.setItem('mo.history', '{bad')
  expect(listEntries()).toEqual([])
  localStorage.setItem('mo.history', '{"not":"an array"}')
  expect(listEntries()).toEqual([])
})
