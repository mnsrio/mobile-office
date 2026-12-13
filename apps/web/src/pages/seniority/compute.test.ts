import { computeSeniority } from './compute'

it('is empty with no dates', () => {
  expect(computeSeniority([{ from: '', to: '' }])).toEqual({ kind: 'empty' })
})

it('flags a missing start and reversed dates per row', () => {
  const out = computeSeniority([{ from: '', to: '2020-01-01' }, { from: '2021-05-01', to: '2021-04-01' }], '2026-12-13')
  expect(out).toEqual({ kind: 'fieldErrors', errors: { 0: 'errors.dateRequired', 1: 'errors.periodOrder' } })
})

it('uses today for an open period and gives the leave extra days', () => {
  const out = computeSeniority([{ from: '2015-12-13', to: '' }, { from: '', to: '' }], '2026-12-12')
  expect(out.kind).toBe('ok')
  if (out.kind !== 'ok') return
  expect(out.result.total).toEqual({ years: 11, months: 0, days: 0 })
  expect(out.leaveExtra).toBe(4)
})
