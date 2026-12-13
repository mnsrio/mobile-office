import { type CbarRates, convert } from '@mobil-office/core'
import { money } from '@/lib/parse'

export interface CurrencyForm {
  amount: string
  from: string
  to: string
}
export const initialCurrency = (): CurrencyForm => ({ amount: '', from: 'USD', to: 'AZN' })

export type CurrencyOutcome =
  | { kind: 'empty' }
  | { kind: 'fieldErrors'; errors: { amount: string } }
  | { kind: 'ok'; result: number; unit: number }

export function computeCurrency(form: CurrencyForm, data: CbarRates): CurrencyOutcome {
  if (form.amount.trim() === '') return { kind: 'empty' }
  const amount = money(form.amount)
  if (Number.isNaN(amount)) return { kind: 'fieldErrors', errors: { amount: 'errors.amount' } }
  // 1 vahidin qiyməti on mində bir dəqiqliklə: 10 000 vahidin çevrilməsi (yüzdə birlərlə) / 100
  const unit = Math.round(convert(1_000_000, form.from, form.to, data) / 100)
  return { kind: 'ok', result: convert(amount, form.from, form.to, data), unit }
}

/** Bülleten tarixindən bəri keçən günlər (həftəsonu bülleten olmur) */
export const ageDays = (date: string, now = new Date()) => Math.floor((now.getTime() - Date.parse(`${date}T00:00:00Z`)) / 86_400_000)

/** 17000 → "1,7000" */
export const formatUnit = (u: number) => `${Math.floor(u / 10000)},${String(u % 10000).padStart(4, '0')}`
