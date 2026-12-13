import { describe, expect, it } from 'vitest'
import { RuleNotInForceError, simplifiedTax } from '../src'

const d = '2026-06-30'
describe('simplifiedTax', () => {
  it('charges 2% on revenue plus other income', () => {
    expect(simplifiedTax({ date: d, category: 'general', revenue: 3000000, otherIncome: 50000 })).toMatchObject({ base: 3050000, mainTax: 61000, total: 61000 })
  })
  it('ignores POS input for the general category', () => {
    expect(simplifiedTax({ date: d, category: 'general', revenue: 100000, posServices: 100000 }).posTax).toBe(0)
  })
  it('charges 8% for large trade and catering, 6% on POS services', () => {
    expect(simplifiedTax({ date: d, category: 'tradeCatering', revenue: 30000000, posServices: 1000000 })).toMatchObject({ mainTax: 2400000, posTax: 60000, total: 2460000 })
  })
  it('checks the 200 000 ₼ eligibility limit inclusively', () => {
    expect(simplifiedTax({ date: d, category: 'general', revenue: 0, last12Months: 20000000 }).eligible).toBe(true)
    expect(simplifiedTax({ date: d, category: 'general', revenue: 0, last12Months: 20000001 }).eligible).toBe(false)
  })
  it('rounds half up and is out of force after 2028', () => {
    expect(simplifiedTax({ date: d, category: 'general', revenue: 25 }).mainTax).toBe(1)
    expect(() => simplifiedTax({ date: '2029-01-01', category: 'general', revenue: 1 })).toThrow(RuleNotInForceError)
  })
})
