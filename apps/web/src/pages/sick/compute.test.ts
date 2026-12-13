import { computeSick, initialSick } from './compute'

const base = { ...initialSick(), start: '2026-06-10', days: '5', gross: '1500' }

it('computes the benefit from a uniform monthly gross', () => {
  const out = computeSick(base, 'simple')
  expect(out.kind === 'ok' && out.result.amount).toBe(24658)
})

it('empty until gross and days are typed', () => {
  expect(computeSick({ ...base, days: '' }, 'simple').kind).toBe('empty')
})

it.each([
  [{ gross: 'x' }, 'gross', 'errors.amount'],
  [{ days: '0' }, 'days', 'errors.leaveDays'],
  [{ start: '' }, 'start', 'errors.dateRequired'],
  [{ salary: '-1' }, 'salary', 'errors.amount'],
  [{ excludedDays: '1.5' }, 'excludedDays', 'errors.excludedDays'],
] as const)('detailed %j → %s error', (patch, field, key) => {
  const out = computeSick({ ...base, ...patch }, 'detailed')
  expect(out.kind === 'fieldErrors' && out.errors[field]).toBe(key)
})

it('detailed salary sets the cap', () => {
  const out = computeSick({ ...base, start: '2026-06-25', days: '10', sector: 'public', salary: '100' }, 'detailed')
  expect(out.kind === 'ok' && out.result.amount).toBe(39726)
})

it('sickness before 2026-05-01 reports that older rules are not loaded', () => {
  expect(computeSick({ ...base, start: '2026-04-01' }, 'simple')).toEqual({ kind: 'error', key: 'errors.sickRuleNotInForce' })
})
