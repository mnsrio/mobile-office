import { describe, expect, it } from 'vitest'
import { formatManat, roundHalfUp, toQepik } from '../src/money'

describe('toQepik', () => {
  it('parses comma, dot, spaces', () => {
    expect(toQepik('1 500,50')).toBe(150050)
    expect(toQepik('1500.5')).toBe(150050)
    expect(toQepik('0')).toBe(0)
    expect(toQepik(' 12 ')).toBe(1200)
  })
  it.each(['', '-1', '1,234', 'abc', '1.555', '1.2.3', ' '])('rejects %j', (bad) => {
    expect(() => toQepik(bad)).toThrow(RangeError)
  })
})

describe('roundHalfUp', () => {
  it('rounds half up', () => {
    expect(roundHalfUp(5, 10)).toBe(1)
    expect(roundHalfUp(4, 10)).toBe(0)
    expect(roundHalfUp(15, 10)).toBe(2)
    expect(roundHalfUp(0, 7)).toBe(0)
  })
  it('rejects negative and non-integer', () => {
    expect(() => roundHalfUp(-5, 10)).toThrow(RangeError)
    expect(() => roundHalfUp(1.5, 10)).toThrow(RangeError)
  })
})

describe('formatManat', () => {
  it('formats with 2 decimals', () => {
    expect(formatManat(150050, 'az')).toMatch(/1\s?500,50/)
    expect(formatManat(5, 'ru')).toMatch(/0,05/)
  })
})

it('formatted output parses back', () => {
  for (const q of [0, 5, 150050, 123456789]) expect(toQepik(formatManat(q, 'az'))).toBe(q)
})
