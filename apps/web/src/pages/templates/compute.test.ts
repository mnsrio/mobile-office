import { loadTemplates } from '@mobil-office/core'
import { initialValues, withComputed } from './compute'

const leave = loadTemplates().find((t) => t.id === 'leave-order')!

it('prefills defaults', () => {
  expect(initialValues(leave).leaveType).toBe('əmək məzuniyyəti')
})

it('computes end and return dates for the leave order', () => {
  const v = withComputed(leave, { ...initialValues(leave), startDate: '2026-03-02', days: '21' })
  expect(v.endDate).toBe('2026-03-28')
  expect(v.returnDate).toBe('2026-03-31')
})

it('keeps dates the user typed and skips years without calendar data', () => {
  expect(withComputed(leave, { startDate: '2026-03-02', days: '21', endDate: '2026-03-25' }).endDate).toBe('2026-03-25')
  expect(withComputed(leave, { startDate: '2031-03-02', days: '21' }).endDate).toBeUndefined()
})
