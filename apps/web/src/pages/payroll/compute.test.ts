import { compute, initialForm } from './compute'

afterEach(() => {
  vi.useRealTimers()
  process.env.TZ = 'UTC'
})

it('default date is the local calendar date, not UTC', () => {
  process.env.TZ = 'Asia/Baku'
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-31T21:00:00Z')) // Bakıda 2027-01-01 01:00
  expect(initialForm().date).toBe('2027-01-01')
})

it('rejects non-numeric overtime hours instead of ignoring them', () => {
  const out = compute({ ...initialForm(), date: '2026-06-15', amount: '1500', overtimeHours: 'abc', normHours: '168' }, 'detailed')
  expect(out.kind).toBe('error')
})
