import { describe, expect, it } from 'vitest'
import { workExperience } from '../src'

describe('workExperience', () => {
  it('counts one period inclusively by calendar', () => {
    const r = workExperience([{ from: '2020-01-15', to: '2023-03-20' }])
    expect(r.total).toEqual({ years: 3, months: 2, days: 6 })
    expect(r.totalDays).toBe(1161)
  })
  it('a full calendar year is exactly one year', () => {
    expect(workExperience([{ from: '2024-01-01', to: '2024-12-31' }]).total).toEqual({ years: 1, months: 0, days: 0 })
    expect(workExperience([{ from: '2024-03-01', to: '2024-03-31' }]).total).toEqual({ years: 0, months: 1, days: 0 })
  })
  it('clamps month ends', () => {
    expect(workExperience([{ from: '2023-01-31', to: '2023-02-27' }]).total).toEqual({ years: 0, months: 0, days: 28 })
    expect(workExperience([{ from: '2023-01-31', to: '2023-02-28' }]).total).toEqual({ years: 0, months: 1, days: 0 })
    expect(workExperience([{ from: '2023-01-30', to: '2023-03-29' }]).total).toEqual({ years: 0, months: 2, days: 0 })
    expect(workExperience([{ from: '2024-02-29', to: '2025-02-28' }]).total).toEqual({ years: 1, months: 0, days: 0 })
  })
  it('merges overlapping and adjacent periods so days count once', () => {
    const r = workExperience([
      { from: '2021-01-01', to: '2021-12-31' },
      { from: '2021-06-01', to: '2022-06-30' },
      { from: '2022-07-01', to: '2022-12-31' },
      { from: '2024-01-10', to: '2024-01-19' },
    ])
    expect(r.overlapRemoved).toBe(true)
    expect(r.periods).toHaveLength(2)
    expect(r.total).toEqual({ years: 2, months: 0, days: 10 })
  })
  it('carries months into years but not days into months', () => {
    const r = workExperience([
      { from: '2010-01-01', to: '2010-07-20' },
      { from: '2011-01-01', to: '2011-07-20' },
    ])
    expect(r.total).toEqual({ years: 1, months: 0, days: 40 })
  })
  it('rejects bad input', () => {
    expect(() => workExperience([])).toThrow(RangeError)
    expect(() => workExperience([{ from: '2023-02-30', to: '2023-03-01' }])).toThrow(RangeError)
    expect(() => workExperience([{ from: '2023-03-02', to: '2023-03-01' }])).toThrow(RangeError)
  })
})
