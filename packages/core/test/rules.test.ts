import { describe, expect, it } from 'vitest'
import { applyBrackets } from '../src/rules/brackets'
import { RuleNotInForceError, selectVersion } from '../src/rules/select'
import type { Rule, Source } from '../src/rules/types'

// Uydurma qaydalar: yalnız mexanizm testi, qanun rəqəmi deyil.
const S: Source = { law: 'test', article: '1', url: 'https://e-qanun.az/x', addedOn: '2026-12-12' }
const r: Rule<number> = { id: 'x', versions: [
  { effectiveFrom: '2025-01-01', value: 1, source: S },
  { effectiveFrom: '2026-01-01', value: 2, source: S },
] }

describe('selectVersion', () => {
  it('picks the version in force on the date', () => {
    expect(selectVersion(r, '2025-06-30').value).toBe(1)
    expect(selectVersion(r, '2026-01-01').value).toBe(2)
    expect(selectVersion(r, '2030-01-01').value).toBe(2)
  })
  it('throws before the earliest version', () => {
    expect(() => selectVersion(r, '2024-12-31')).toThrow(RuleNotInForceError)
  })
  it('respects effectiveTo', () => {
    const ended: Rule<number> = { id: 'y', versions: [{ effectiveFrom: '2025-01-01', effectiveTo: '2025-12-31', value: 1, source: S }] }
    expect(selectVersion(ended, '2025-12-31').value).toBe(1)
    expect(() => selectVersion(ended, '2026-01-01')).toThrow(RuleNotInForceError)
  })
})

describe('applyBrackets', () => {
  const b = [{ upTo: 20000, ratePermille: 30 }, { upTo: null, ratePermille: 100 }]
  it('applies each rate only to its portion', () => {
    expect(applyBrackets(20000, b).amount).toBe(600)
    expect(applyBrackets(30000, b).amount).toBe(1600)
    expect(applyBrackets(0, b).amount).toBe(0)
  })
  it('handles very large bases', () => {
    const res = applyBrackets(1_000_000_000, b)
    expect(res.parts).toHaveLength(2)
    expect(res.amount).toBe(600 + 99_998_000)
  })
  it('returns no parts for empty brackets', () => {
    expect(applyBrackets(5000, [])).toEqual({ amount: 0, parts: [] })
  })
})

describe('applyBrackets rounding', () => {
  it('rounds the total once, not each part', () => {
    // iki hissə: 150×3‰ = 0.45 qəpik hər biri → ayrıca yuvarlaqlaşdırılsa 0, cəmi 0.9 → 1
    const b = [{ upTo: 150, ratePermille: 3 }, { upTo: null, ratePermille: 3 }]
    expect(applyBrackets(300, b).amount).toBe(1)
  })
})
