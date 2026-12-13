import { describe, expect, it } from 'vitest'
import { monthCalendar, RuleNotInForceError } from '../src'
import { loadCalendarRule } from '../src/rules/calendar-data'
import golden from './golden/calendar-2026.json'

describe('work calendar', () => {
  it.each(golden.months)('2026-$month matches the official norm', ({ month, workDays, normHours }) => {
    const m = monthCalendar(2026, month)
    expect([m.workDays, m.normHours]).toEqual([workDays, normHours])
  })
  it('annual totals match the official calendar', () => {
    const all = golden.months.map((g) => monthCalendar(2026, g.month))
    expect(all.reduce((s, m) => s + m.workDays, 0)).toBe(golden.annualWorkDays)
    expect(all.reduce((s, m) => s + m.normHours, 0)).toBe(golden.annualHours)
  })
  it('classifies days and joins overlapping holiday labels', () => {
    const days = monthCalendar(2026, 3).days
    const d = (n: number) => days[n - 1]!
    expect(d(8).kind).toBe('holiday')
    expect(d(9).kind).toBe('rest')
    expect(d(19).kind).toBe('short')
    expect(d(20).labels.map((l) => l.az)).toEqual(['Novruz bayramı', 'Ramazan bayramı'])
    expect(d(28).kind).toBe('weekend')
    expect(d(31).kind).toBe('work')
    expect(monthCalendar(2026, 1).days[19]!.kind).toBe('mourning')
  })
  it('refuses a year whose calendar is not published', () => {
    expect(() => monthCalendar(2027, 1)).toThrow(RuleNotInForceError)
  })
  it('data cites the official calendar page', () => {
    for (const v of loadCalendarRule().versions) expect(v.source.url).toMatch(/^https:\/\/sosial\.gov\.az\//)
  })
})
