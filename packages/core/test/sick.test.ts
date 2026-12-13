import { describe, expect, it } from 'vitest'
import { RuleNotInForceError, sickBenefit, toQepik } from '../src'

const months = (manat: string) => Array(12).fill(toQepik(manat))

describe('sick benefit (NK 189 Qaydası, 2026-05-01 redaksiyası)', () => {
  it('base is 4 × DSMF over the 4 full quarters before the month', () => {
    const r = sickBenefit({ start: '2026-06-10', days: 5, sector: 'private', monthlyGross: months('1500'), monthlySalary: toQepik('1500') })
    expect([r.periodFrom, r.periodTo, r.divisorDays]).toEqual(['2025-04-01', '2026-03-31', 365])
    expect(r.earnings).toBe(toQepik('18000')) // 1500 ₼-da DSMF cəmi 25% → 4 misli = gross
    expect(r.amount).toBe(24658) // 18000 / 365 × 5
    expect([r.employerAmount, r.fundAmount]).toEqual([24658, 0])
  })
  it('above 8000 ₼ the 2026 private DSMF tier lowers the base; monthly cap 25 × min pension', () => {
    const r = sickBenefit({ start: '2026-06-01', days: 30, sector: 'private', monthlyGross: months('10000'), monthlySalary: toQepik('10000') })
    expect(r.earnings).toBe(toQepik('119040')) // 9 ay × 10000 (2025) + 3 ay × 9680 (2026)
    expect(r.amount).toBe(toQepik('8000'))
    expect(r.capped).toBe(true)
    expect(r.employerAmount).toBe(456592) // ilk 14 gün: 119040 / 365 × 14
    expect(r.fundAmount).toBe(toQepik('8000') - 456592)
  })
  it('cap of twice the monthly salary applies per calendar month', () => {
    const r = sickBenefit({ start: '2026-06-25', days: 10, sector: 'public', monthlyGross: months('1500'), monthlySalary: toQepik('100') })
    // iyun 6 gün → 295,89 ₼, tavan 200 ₼; iyul 4 gün → 197,26 ₼
    expect(r.amount).toBe(20000 + 19726)
    expect(r.employerAmount).toBe(20000 + 19726)
  })
  it('excluded days shorten the divisor', () => {
    const r = sickBenefit({ start: '2026-06-10', days: 5, sector: 'public', monthlyGross: months('1500'), monthlySalary: toQepik('1500'), excludedDays: 5 })
    expect(r.divisorDays).toBe(360)
  })
  it('sickness that began before 2026-05-01 is refused (old rules not loaded)', () => {
    expect(() => sickBenefit({ start: '2026-04-30', days: 3, sector: 'public', monthlyGross: months('1000'), monthlySalary: 100000 })).toThrow(RuleNotInForceError)
  })
  it('validates input', () => {
    const ok = { start: '2026-06-10', days: 5, sector: 'public' as const, monthlyGross: months('1000'), monthlySalary: 100000 }
    expect(() => sickBenefit({ ...ok, days: 0 })).toThrow(RangeError)
    expect(() => sickBenefit({ ...ok, monthlyGross: [1] })).toThrow(RangeError)
    expect(() => sickBenefit({ ...ok, excludedDays: 400 })).toThrow(RangeError)
  })
})
