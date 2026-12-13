import { describe, expect, it } from 'vitest'
import { RuleNotInForceError, vat, vatPayable } from '../src'

describe('vat', () => {
  it('adds 18% on top', () => {
    expect(vat({ date: '2026-06-01', amount: 100000, direction: 'add' })).toMatchObject({ net: 100000, vat: 18000, gross: 118000 })
  })
  it('extracts VAT from a gross amount', () => {
    expect(vat({ date: '2026-06-01', amount: 118000, direction: 'extract' })).toMatchObject({ net: 100000, vat: 18000, gross: 118000 })
    // 100 ₼ × 18/118 = 15,2542… → 15,25
    expect(vat({ date: '2026-06-01', amount: 10000, direction: 'extract' })).toMatchObject({ net: 8475, vat: 1525 })
  })
  it('rounds half up once', () => {
    // 0,25 ₼ × 18% = 0,045 → 0,05
    expect(vat({ date: '2026-06-01', amount: 25, direction: 'add' }).vat).toBe(5)
  })
  it('rejects dates before the rule', () => {
    expect(() => vat({ date: '2025-12-31', amount: 1, direction: 'add' })).toThrow(RuleNotInForceError)
  })
})

describe('vatPayable', () => {
  it('nets output VAT against input VAT', () => {
    expect(vatPayable({ date: '2026-06-01', turnover: 5000000, inputVat: 600000 })).toMatchObject({ outputVat: 900000, payable: 300000 })
    expect(vatPayable({ date: '2026-06-01', turnover: 1000000, inputVat: 200000 }).payable).toBe(-20000)
  })
  it('flags registration only above 200 000 ₼', () => {
    expect(vatPayable({ date: '2026-06-01', turnover: 0, inputVat: 0, last12Months: 20000000 }).mustRegister).toBe(false)
    expect(vatPayable({ date: '2026-06-01', turnover: 0, inputVat: 0, last12Months: 20000001 }).mustRegister).toBe(true)
  })
})
