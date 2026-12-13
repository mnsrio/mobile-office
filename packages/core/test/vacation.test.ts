import { describe, expect, it } from 'vitest'
import { leaveEndDate, leaveEntitlement, toQepik, vacationPay } from '../src'

describe('leave entitlement (ƏM 114, 116)', () => {
  it.each([
    [0, false, 21], [4, false, 21], [5, false, 23], [9, false, 23], [10, false, 25], [15, false, 27], [20, true, 36],
  ])('%i years, extended=%s → %i days', (years, extended, days) => {
    expect(leaveEntitlement({ date: '2026-06-01', seniorityYears: years, extendedBase: extended }).days).toBe(days)
  })
})

describe('vacation pay (ƏM 140.3)', () => {
  it('12 months: sum / 12 / 30.4 × days, rounded once', () => {
    // 12 × 1500 ₼ → 1500 / 30.4 = 49.3421… ₼/gün; × 21 = 1036.18 ₼
    const r = vacationPay({ date: '2026-06-01', earnings: toQepik('18000'), months: 12, days: 21 })
    expect(r.monthlyAverage).toBe(150000)
    expect(r.daily).toBe(4934)
    expect(r.amount).toBe(103618)
  })
  it('fewer than 12 full months uses the months actually worked (140.2)', () => {
    const r = vacationPay({ date: '2026-06-01', earnings: toQepik('6000'), months: 4, days: 21 })
    expect(r.monthlyAverage).toBe(150000)
    expect(r.amount).toBe(103618)
  })
  it('rejects invalid input', () => {
    expect(() => vacationPay({ date: '2026-06-01', earnings: 100, months: 0, days: 21 })).toThrow(RangeError)
    expect(() => vacationPay({ date: '2026-06-01', earnings: 100, months: 13, days: 21 })).toThrow(RangeError)
    expect(() => vacationPay({ date: '2026-06-01', earnings: -1, months: 12, days: 21 })).toThrow(RangeError)
    expect(() => vacationPay({ date: '2026-06-01', earnings: 100, months: 12, days: 1.5 })).toThrow(RangeError)
  })
})

describe('leave end date (ƏM 114.6)', () => {
  it('holidays inside the leave extend it; overlapping Novruz+Ramazan count once', () => {
    // 16.03–(21 gün): 20–24 mart bayramları (5 tarix) uzadır → 10.04
    expect(leaveEndDate('2026-03-16', 21)).toEqual({ end: '2026-04-10', holidaysInside: 5 })
  })
  it('transferred rest days and weekends are counted as leave days', () => {
    expect(leaveEndDate('2026-07-01', 21)).toEqual({ end: '2026-07-21', holidaysInside: 0 })
  })
})
