import { RuleNotInForceError, vat, vatPayable } from '@mobil-office/core'
import { money } from '@/lib/parse'
import type { Mode } from '@/state/prefs'

export interface VatForm {
  direction: 'add' | 'extract'
  amount: string
  date: string
  /** Ətraflı: hesabat dövrü */
  turnover: string
  inputVat: string
  last12Months: string
}

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export const initialVat = (): VatForm => ({ direction: 'add', amount: '', date: today(), turnover: '', inputVat: '', last12Months: '' })

export type VatErrors = Partial<Record<keyof VatForm, string>>
export type VatOutcome =
  | { kind: 'empty' }
  | { kind: 'fieldErrors'; errors: VatErrors }
  | { kind: 'error'; key: 'errors.ruleNotInForce' }
  | { kind: 'ok'; result?: ReturnType<typeof vat>; payable?: ReturnType<typeof vatPayable> }

const opt = (s: string) => (s.trim() === '' ? undefined : money(s))

export function computeVat(form: VatForm, mode: Mode): VatOutcome {
  const detailed = mode === 'detailed'
  const amount = opt(form.amount)
  const turnover = detailed ? opt(form.turnover) : undefined
  const inputVat = detailed ? opt(form.inputVat) : undefined
  const last12 = detailed ? opt(form.last12Months) : undefined
  if (amount === undefined && turnover === undefined && last12 === undefined) return { kind: 'empty' }
  const errors: VatErrors = {}
  if (Number.isNaN(amount)) errors.amount = 'errors.amount'
  if (Number.isNaN(turnover)) errors.turnover = 'errors.amount'
  if (Number.isNaN(inputVat)) errors.inputVat = 'errors.amount'
  if (Number.isNaN(last12)) errors.last12Months = 'errors.amount'
  if (form.date === '') errors.date = 'errors.dateRequired'
  if (Object.keys(errors).length) return { kind: 'fieldErrors', errors }
  try {
    return {
      kind: 'ok',
      result: amount === undefined ? undefined : vat({ date: form.date, amount, direction: form.direction }),
      payable:
        turnover === undefined && last12 === undefined
          ? undefined
          : vatPayable({ date: form.date, turnover: turnover ?? 0, inputVat: inputVat ?? 0, last12Months: last12 }),
    }
  } catch (e) {
    if (e instanceof RuleNotInForceError) return { kind: 'error', key: 'errors.ruleNotInForce' }
    throw e
  }
}
