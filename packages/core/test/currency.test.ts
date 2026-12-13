import { describe, expect, it } from 'vitest'
import { convert, ratesSchema } from '../src'
import live from '../../../apps/web/public/rates.json'

const data = ratesSchema.parse({
  date: '2026-12-11',
  source: { law: 'CBAR', article: '11.12.2026', url: 'https://www.cbar.az/currencies/11.12.2026.xml', addedOn: '2026-12-13' },
  rates: [
    { code: 'USD', nominal: 1, name: 'ABŞ dolları', value: '1.7' },
    { code: 'EUR', nominal: 1, name: 'Avro', value: '1.8315' },
    { code: 'RUB', nominal: 100, name: 'Rusiya rublu', value: '2.0635' },
  ],
})

describe('convert', () => {
  it('converts to and from manat', () => {
    expect(convert(10000, 'USD', 'AZN', data)).toBe(17000) // 100 $ → 170 ₼
    expect(convert(17000, 'AZN', 'USD', data)).toBe(10000)
    expect(convert(100000, 'RUB', 'AZN', data)).toBe(2064) // 1000 ₽ × 2,0635/100 = 20,635 → 20,64
  })
  it('converts across currencies via manat in one rounding', () => {
    // 100 € × 1,8315 / 1,7 = 107,7352… $
    expect(convert(10000, 'EUR', 'USD', data)).toBe(10774)
    expect(convert(10000, 'USD', 'RUB', data)).toBe(823843) // 100 × 1,7 / 0,020635 = 8238,43 ₽
  })
  it('stays exact for very large amounts', () => {
    expect(convert(9_000_000_000_000_00, 'USD', 'AZN', data)).toBe(15_300_000_000_000_00)
  })
  it('rejects unknown codes and bad values', () => {
    expect(() => convert(1, 'XYZ', 'AZN', data)).toThrow(RangeError)
    expect(() => ratesSchema.parse({ ...data, rates: [{ code: 'USD', nominal: 1, name: 'x', value: '1.70001' }] })).toThrow()
  })
  it('the committed snapshot passes the schema', () => {
    expect(ratesSchema.parse(live).rates.length).toBeGreaterThan(10)
  })
})
