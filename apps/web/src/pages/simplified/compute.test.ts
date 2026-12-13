import { computeSimplified, initialSimplified } from './compute'

const base = { ...initialSimplified(), date: '2026-06-30' }

it('is empty without revenue', () => {
  expect(computeSimplified(base, 'simple')).toEqual({ kind: 'empty' })
})

it('uses only revenue in simple mode', () => {
  const out = computeSimplified({ ...base, revenue: '10000', otherIncome: '5000' }, 'simple')
  expect(out.kind === 'ok' && out.result.total).toBe(20000)
})

it('adds POS services at 6% for trade and catering in detailed mode', () => {
  const out = computeSimplified({ ...base, category: 'tradeCatering', revenue: '300000', posServices: '10000' }, 'detailed')
  expect(out.kind === 'ok' && out.result).toMatchObject({ mainTax: 2400000, posTax: 60000 })
})

it('flags bad numbers and years without rules', () => {
  expect(computeSimplified({ ...base, revenue: 'abc' }, 'simple')).toEqual({ kind: 'fieldErrors', errors: { revenue: 'errors.amount' } })
  expect(computeSimplified({ ...base, revenue: '1', date: '2029-01-01' }, 'simple')).toEqual({ kind: 'error', key: 'errors.ruleNotInForce' })
})
