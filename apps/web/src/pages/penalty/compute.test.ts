import { computePenalty, initialPenalty } from './compute'

const base = { ...initialPenalty(), dueDate: '2026-03-20', paidDate: '2026-04-19' }

it('is empty until the tax is typed', () => {
  expect(computePenalty(base, 'simple')).toEqual({ kind: 'empty' })
})

it('computes interest in simple mode and ignores detailed fields', () => {
  const out = computePenalty({ ...base, unpaid: '1000', understated: '2000', lateReturn: true }, 'simple')
  expect(out.kind === 'ok' && out.result).toMatchObject({ interest: 3000, sanction: 0, lateReturnFine: 0 })
})

it('adds sanctions in detailed mode', () => {
  const out = computePenalty({ ...base, unpaid: '1000', understated: '2000', lateReturn: true }, 'detailed')
  expect(out.kind === 'ok' && out.result.total).toBe(3000 + 100000 + 4000)
})

it('requires the due date', () => {
  expect(computePenalty({ ...base, dueDate: '', unpaid: '1' }, 'simple')).toEqual({ kind: 'fieldErrors', errors: { dueDate: 'errors.dateRequired' } })
})
