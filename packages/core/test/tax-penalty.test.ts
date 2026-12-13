import { describe, expect, it } from 'vitest'
import { RuleNotInForceError, taxPenalty } from '../src'

describe('taxPenalty', () => {
  it('charges 0.1% per overdue day, payment day counted', () => {
    // 20 mart → 19 aprel = 30 gün; 1 000 ₼ × 0,1% × 30 = 30 ₼
    expect(taxPenalty({ dueDate: '2026-03-20', paidDate: '2026-04-19', unpaid: 100000 })).toMatchObject({ days: 30, interest: 3000, total: 3000 })
    expect(taxPenalty({ dueDate: '2026-03-20', paidDate: '2026-03-20', unpaid: 100000 }).days).toBe(0)
    expect(taxPenalty({ dueDate: '2026-03-20', paidDate: '2026-03-10', unpaid: 100000 }).interest).toBe(0)
  })
  it('caps audit-detected interest at one year', () => {
    const r = taxPenalty({ dueDate: '2024-03-20', paidDate: '2026-03-20', unpaid: 100000, auditDetected: true })
    expect(r).toMatchObject({ days: 365, capped: true, interest: 36500 })
    expect(taxPenalty({ dueDate: '2024-03-20', paidDate: '2026-03-20', unpaid: 100000 }).days).toBe(730)
  })
  it('adds 50% (25% under monitoring) of understated tax and the 40 ₼ late return fine', () => {
    const base = { dueDate: '2026-03-20', paidDate: '2026-03-20', unpaid: 0, understated: 200000 }
    expect(taxPenalty({ ...base, lateReturn: true })).toMatchObject({ sanction: 100000, lateReturnFine: 4000, total: 104000 })
    expect(taxPenalty({ ...base, monitoring: true }).sanction).toBe(50000)
  })
  it('rejects bad input and payment dates before the rule', () => {
    expect(() => taxPenalty({ dueDate: 'x', paidDate: '2026-03-20', unpaid: 1 })).toThrow(RangeError)
    expect(() => taxPenalty({ dueDate: '2025-03-20', paidDate: '2025-12-31', unpaid: 1 })).toThrow(RuleNotInForceError)
  })
})
