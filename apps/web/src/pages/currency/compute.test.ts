import { ratesSchema } from '@mobil-office/core'
import { ageDays, computeCurrency, formatUnit, initialCurrency } from './compute'

const data = ratesSchema.parse({
  date: '2026-12-11',
  source: { law: 'CBAR', article: '11.12.2026', url: 'https://www.cbar.az/currencies/11.12.2026.xml', addedOn: '2026-12-13' },
  rates: [{ code: 'USD', nominal: 1, name: 'ABŞ dolları', value: '1.7' }],
})

it('converts and gives the unit rate', () => {
  expect(computeCurrency({ ...initialCurrency(), amount: '100' }, data)).toEqual({ kind: 'ok', result: 17000, unit: 17000 })
  expect(formatUnit(17000)).toBe('1,7000')
  expect(formatUnit(5)).toBe('0,0005')
  expect(computeCurrency({ ...initialCurrency(), amount: '' }, data)).toEqual({ kind: 'empty' })
  expect(computeCurrency({ ...initialCurrency(), amount: '1,234' }, data).kind).toBe('fieldErrors')
})

it('counts days since the bulletin', () => {
  expect(ageDays('2026-12-11', new Date('2026-12-13T10:00:00Z'))).toBe(2)
})
