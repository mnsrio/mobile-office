import { RuleNotInForceError, type SimplifiedTaxInput, simplifiedTax } from '@mobil-office/core'
import { money } from '@/lib/parse'
import type { Mode } from '@/state/prefs'

export interface SimplifiedForm {
  category: SimplifiedTaxInput['category']
  revenue: string
  date: string
  otherIncome: string
  posServices: string
  last12Months: string
}

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export const initialSimplified = (): SimplifiedForm => ({ category: 'general', revenue: '', date: today(), otherIncome: '', posServices: '', last12Months: '' })

export type SimplifiedErrors = Partial<Record<keyof SimplifiedForm, string>>
export type SimplifiedOutcome =
  | { kind: 'empty' }
  | { kind: 'fieldErrors'; errors: SimplifiedErrors }
  | { kind: 'error'; key: 'errors.ruleNotInForce' }
  | { kind: 'ok'; result: ReturnType<typeof simplifiedTax> }

const opt = (s: string) => (s.trim() === '' ? undefined : money(s))

export function computeSimplified(form: SimplifiedForm, mode: Mode): SimplifiedOutcome {
  if (form.revenue.trim() === '') return { kind: 'empty' }
  const detailed = mode === 'detailed'
  const revenue = money(form.revenue)
  const otherIncome = detailed ? opt(form.otherIncome) : undefined
  const posServices = detailed && form.category === 'tradeCatering' ? opt(form.posServices) : undefined
  const last12Months = detailed && form.category === 'general' ? opt(form.last12Months) : undefined
  const errors: SimplifiedErrors = {}
  if (Number.isNaN(revenue)) errors.revenue = 'errors.amount'
  if (Number.isNaN(otherIncome)) errors.otherIncome = 'errors.amount'
  if (Number.isNaN(posServices)) errors.posServices = 'errors.amount'
  if (Number.isNaN(last12Months)) errors.last12Months = 'errors.amount'
  if (form.date === '') errors.date = 'errors.dateRequired'
  if (Object.keys(errors).length) return { kind: 'fieldErrors', errors }
  try {
    return { kind: 'ok', result: simplifiedTax({ date: form.date, category: form.category, revenue, otherIncome, posServices, last12Months }) }
  } catch (e) {
    if (e instanceof RuleNotInForceError) return { kind: 'error', key: 'errors.ruleNotInForce' }
    throw e
  }
}
