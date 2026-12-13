import { computeVat, initialVat } from './compute'

const base = { ...initialVat(), date: '2026-06-01' }

it('is empty until an amount is typed', () => {
  expect(computeVat(base, 'simple')).toEqual({ kind: 'empty' })
})

it('extracts VAT in simple mode', () => {
  const out = computeVat({ ...base, direction: 'extract', amount: '118' }, 'simple')
  expect(out.kind === 'ok' && out.result).toMatchObject({ net: 10000, vat: 1800 })
})

it('computes payable VAT and the registration check in detailed mode only', () => {
  const form = { ...base, turnover: '50 000', inputVat: '6000', last12Months: '250000' }
  const out = computeVat(form, 'detailed')
  expect(out.kind === 'ok' && out.payable).toMatchObject({ outputVat: 900000, payable: 300000, mustRegister: true })
  expect(computeVat(form, 'simple')).toEqual({ kind: 'empty' })
})

it('flags a bad amount', () => {
  expect(computeVat({ ...base, amount: '1,234' }, 'simple')).toEqual({ kind: 'fieldErrors', errors: { amount: 'errors.amount' } })
})
