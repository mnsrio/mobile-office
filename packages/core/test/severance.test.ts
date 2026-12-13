import { describe, expect, it } from 'vitest'
import { severance, toQepik } from '../src'

const avg = toQepik('1500')
describe('severance (ƏM 77)', () => {
  it.each([
    [0, 150000], [1, 210000], [4, 210000], [5, 255000], [9, 255000], [10, 300000], [25, 300000],
  ])('redundancy, %i years → %i', (years, amount) => {
    expect(severance({ date: '2026-06-01', reason: 'redundancy', seniorityYears: years, avgMonthly: avg }).severance).toBe(amount)
  })
  it('notice period and pay in lieu for redundancy (77.1, 77.4)', () => {
    const r = severance({ date: '2026-06-01', reason: 'redundancy', seniorityYears: 6, avgMonthly: avg, noticeInLieu: true })
    expect([r.noticeWeeks, r.noticeInLieu]).toEqual([6, 210000])
    expect(r.total).toBe(255000 + 210000)
  })
  it('fixed multiples (77.7), military call-up changed to 3× on 2026-01-16', () => {
    expect(severance({ date: '2026-06-01', reason: 'conditionsChanged', seniorityYears: 3, avgMonthly: avg }).severance).toBe(300000)
    expect(severance({ date: '2026-06-01', reason: 'death', seniorityYears: 3, avgMonthly: avg }).severance).toBe(450000)
    expect(severance({ date: '2026-01-15', reason: 'military', seniorityYears: 3, avgMonthly: avg }).severance).toBe(300000)
    expect(severance({ date: '2026-01-16', reason: 'military', seniorityYears: 3, avgMonthly: avg }).severance).toBe(450000)
  })
  it('own initiative: no severance, only unused base leave (144.2)', () => {
    const r = severance({ date: '2026-06-01', reason: 'other', seniorityYears: 3, avgMonthly: avg, unusedLeaveDays: 10, leaveEarnings: toQepik('18000'), leaveMonths: 12 })
    expect(r.severance).toBe(0)
    expect(r.unusedLeave).toBe(49342) // 1500 / 30,4 × 10
    expect(r.total).toBe(49342)
  })
  it('no notice data for other reasons', () => {
    const r = severance({ date: '2026-06-01', reason: 'liquidation', seniorityYears: 3, avgMonthly: avg, noticeInLieu: true })
    expect([r.noticeWeeks, r.noticeInLieu]).toEqual([undefined, 0])
  })
  it('validates input', () => {
    expect(() => severance({ date: '2026-06-01', reason: 'redundancy', seniorityYears: -1, avgMonthly: avg })).toThrow(RangeError)
    expect(() => severance({ date: '2026-06-01', reason: 'redundancy', seniorityYears: 1, avgMonthly: 1.5 })).toThrow(RangeError)
  })
})
