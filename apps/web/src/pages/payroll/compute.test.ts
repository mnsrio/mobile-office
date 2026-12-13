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
  expect(out).toEqual({ kind: 'fieldErrors', errors: { overtimeHours: 'errors.hours' } })
})

describe('field validation', () => {
  const base = { ...initialForm(), date: '2026-06-15', amount: '1500' }
  const errorsOf = (patch: Partial<typeof base>, dir: 'gross' | 'net' = 'gross') => {
    const out = compute({ ...base, ...patch, direction: dir }, 'detailed')
    return out.kind === 'fieldErrors' ? out.errors : {}
  }
  it.each([
    ['amount', { amount: '-5' }, 'errors.amount'],
    ['bonus', { bonus: 'abc' }, 'errors.amount'],
    ['date', { date: '' }, 'errors.dateRequired'],
    ['workedDays', { workedDays: '2.5', normDays: '22' }, 'errors.days'],
    ['workedDays', { workedDays: '23', normDays: '22' }, 'errors.days'],
    ['normDays', { workedDays: '10' }, 'errors.normDays'],
    ['overtimeHours', { overtimeHours: '1.234', normHours: '168' }, 'errors.hours'],
    ['normHours', { overtimeHours: '5' }, 'errors.normHours'],
    ['overtimeMultiplier', { overtimeHours: '5', normHours: '168', overtimeMultiplier: '1.5' }, 'errors.multiplier'],
    ['overtimeMultiplier', { overtimeHours: '5', normHours: '168', overtimeMultiplier: '2.0005' }, 'errors.multiplier'],
    ['unionFee', { unionFee: '2.55' }, 'errors.unionFee'],
    ['unionFee', { unionFee: '6' }, 'errors.unionFee'],
    ['exemptionCodes', { exemptionCodes: ['102.2'], mainWorkplace: false }, 'errors.exemptionMainOnly'],
  ] as const)('%s: %j → %s', (field, patch, key) => {
    expect(errorsOf(patch as Partial<typeof base>)[field]).toBe(key)
  })
  it('net → gross with 0 worked days is unreachable', () => {
    expect(errorsOf({ workedDays: '0', normDays: '22' }, 'net').workedDays).toBe('errors.unreachable')
  })
  it('accepts valid precise values', () => {
    const out = compute({ ...base, unionFee: '2.5', overtimeHours: '1.25', normHours: '168', overtimeMultiplier: '2.5' }, 'detailed')
    expect(out.kind).toBe('ok')
  })
})
