import { computeInvoice, emptyRow, initialInvoice } from './compute'

const base = { ...initialInvoice(), date: '2026-12-13' }

it('is empty with blank rows', () => {
  expect(computeInvoice(base)).toEqual({ kind: 'empty' })
})

it('totals filled rows and skips blank ones', () => {
  const out = computeInvoice({ ...base, rows: [{ description: 'Konsultasiya', qty: '1,5', unit: 'saat', price: '3,33' }, emptyRow()] })
  expect(out.kind === 'ok' && out.result).toMatchObject({ subtotal: 500, vat: 90, total: 590 })
})

it('flags a bad quantity and price on their row', () => {
  const out = computeInvoice({ ...base, rows: [emptyRow(), { description: 'x', qty: '1,2345', unit: '', price: 'abc' }] })
  expect(out).toEqual({ kind: 'fieldErrors', errors: { 1: { qty: 'errors.invalid', price: 'errors.amount' } } })
})
