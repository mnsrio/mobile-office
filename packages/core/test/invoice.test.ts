import { expect, it } from 'vitest'
import { invoiceTotals } from '../src'

it('sums rounded lines and adds 18% VAT once', () => {
  const r = invoiceTotals({ date: '2026-12-13', withVat: true, lines: [{ qtyMilli: 1500, price: 333 }, { qtyMilli: 2000, price: 10000 }] })
  // 1,5 × 3,33 = 4,995 → 5,00; 2 × 100 = 200
  expect(r).toMatchObject({ amounts: [500, 20000], subtotal: 20500, vat: 3690, total: 24190, ratePermille: 180 })
})

it('skips VAT for non-payers', () => {
  expect(invoiceTotals({ date: '2026-12-13', withVat: false, lines: [{ qtyMilli: 1000, price: 100 }] })).toMatchObject({ vat: 0, total: 100 })
})

it('rejects negative quantities', () => {
  expect(() => invoiceTotals({ date: '2026-12-13', withVat: false, lines: [{ qtyMilli: -1, price: 1 }] })).toThrow(RangeError)
})
