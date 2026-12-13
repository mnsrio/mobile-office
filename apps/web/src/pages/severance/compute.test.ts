import { computeSeverance, initialSeverance } from './compute'

const base = { ...initialSeverance(), date: '2026-06-01', seniority: '6', avgMonthly: '1500' }

it('redundancy with notice paid in lieu and unused leave', () => {
  const out = computeSeverance({ ...base, noticeInLieu: true, unusedDays: '10' }, 'simple')
  expect(out.kind === 'ok' && [out.result.severance, out.result.noticeInLieu, out.result.unusedLeave, out.result.total]).toEqual([
    255000, 210000, 49342, 514342,
  ])
})

it('empty until salary and seniority are typed', () => {
  expect(computeSeverance({ ...base, seniority: '' }, 'simple').kind).toBe('empty')
})

it.each([
  [{ avgMonthly: 'x' }, 'avgMonthly', 'errors.amount'],
  [{ seniority: '1.5' }, 'seniority', 'errors.seniority'],
  [{ unusedDays: '-2' }, 'unusedDays', 'errors.leaveDays'],
  [{ date: '' }, 'date', 'errors.dateRequired'],
  [{ leaveMonths: '0' }, 'leaveMonths', 'errors.months'],
] as const)('detailed %j → %s error', (patch, field, key) => {
  const out = computeSeverance({ ...base, ...patch }, 'detailed')
  expect(out.kind === 'fieldErrors' && out.errors[field]).toBe(key)
})

it('detailed leave earnings override the monthly average', () => {
  const out = computeSeverance({ ...base, reason: 'other', unusedDays: '10', leaveEarnings: '6000', leaveMonths: '4' }, 'detailed')
  expect(out.kind === 'ok' && out.result.unusedLeave).toBe(49342)
})
