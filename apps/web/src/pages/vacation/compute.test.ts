import { computeVacation, initialVacation } from './compute'

const base = { ...initialVacation(), salary: '1500', days: '21' }

it('simple mode: monthly salary × 12 months', () => {
  const out = computeVacation(base, 'simple')
  expect(out.kind === 'ok' && out.pay.amount).toBe(103618)
})

it('empty until salary is typed', () => {
  expect(computeVacation({ ...base, salary: '' }, 'simple').kind).toBe('empty')
})

it.each([
  [{ salary: 'abc' }, 'salary', 'errors.amount'],
  [{ days: '0' }, 'days', 'errors.leaveDays'],
  [{ days: '2.5' }, 'days', 'errors.leaveDays'],
  [{ months: '13' }, 'months', 'errors.months'],
  [{ seniority: '-1' }, 'seniority', 'errors.seniority'],
] as const)('detailed %j → %s error', (patch, field, key) => {
  const out = computeVacation({ ...base, ...patch }, 'detailed')
  expect(out.kind === 'fieldErrors' && out.errors[field]).toBe(key)
})

it('detailed: total over fewer months, end date and entitlement', () => {
  const out = computeVacation({ ...base, salary: '6000', months: '4', start: '2026-03-16', seniority: '6' }, 'detailed')
  expect(out.kind).toBe('ok')
  if (out.kind !== 'ok') return
  expect(out.pay.amount).toBe(103618)
  expect(out.end).toEqual({ end: '2026-04-10', holidaysInside: 5 })
  expect(out.entitlement?.days).toBe(23)
})

it('start date in an unpublished calendar year still gives the pay, without an end date', () => {
  const out = computeVacation({ ...base, start: '2027-06-01' }, 'detailed')
  expect(out.kind === 'ok' && [out.pay.amount, out.end, out.endUnavailable]).toEqual([103618, undefined, true])
})
