import {
  calculatePayroll,
  grossFromNet,
  loadPayrollRules,
  type PayrollInput,
  type PayrollResult,
  RuleNotInForceError,
  type Sector,
  selectVersion,
  toQepik,
} from '@mobil-office/core'
import type { Mode } from '@/state/prefs'

export interface PayrollForm {
  direction: 'gross' | 'net'
  amount: string
  sector: Sector
  date: string
  workedDays: string
  normDays: string
  bonus: string
  overtimeHours: string
  normHours: string
  overtimeMultiplier: string
  exemptionCodes: string[]
  mainWorkplace: boolean
  unionFee: string
}

export const initialForm = (): PayrollForm => ({
  direction: 'gross',
  amount: '',
  sector: 'private',
  date: today(),
  workedDays: '',
  normDays: '',
  bonus: '',
  overtimeHours: '',
  normHours: '',
  overtimeMultiplier: '',
  exemptionCodes: [],
  mainWorkplace: true,
  unionFee: '',
})

export type ComputeOutcome =
  | { kind: 'empty' }
  | { kind: 'amountError' }
  | { kind: 'error'; key: 'errors.ruleNotInForce' | 'errors.invalid'; detail?: string }
  | { kind: 'ok'; input: PayrollInput; result: PayrollResult; diff: number }

/** Yerli təqvim tarixi (UTC deyil): Bakıda gecə yarısından sonra yeni günün qaydaları tətbiq olunsun. */
const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const num = (s: string) => (s.trim() === '' ? undefined : Number(s.replace(',', '.').replace(/\s/g, '')))

/** Sadə rejim yalnız görünən sahələri (istiqamət, məbləğ, sektor) istifadə edir; ətraflı sahələr yadda qalır, amma tətbiq olunmur. */
export function compute(form: PayrollForm, mode: Mode): ComputeOutcome {
  if (form.amount.trim() === '') return { kind: 'empty' }
  let amount: number
  try {
    amount = toQepik(form.amount)
  } catch {
    return { kind: 'amountError' }
  }
  try {
    const input: Omit<PayrollInput, 'baseSalary'> =
      mode === 'simple'
        ? { date: today(), sector: form.sector }
        : {
            date: form.date,
            sector: form.sector,
            workedDays: num(form.workedDays),
            normDays: num(form.normDays),
            bonus: form.bonus.trim() ? toQepik(form.bonus) : undefined,
            overtimeHours: num(form.overtimeHours),
            normHours: num(form.normHours),
            overtimeMultiplierPermille: form.overtimeMultiplier.trim() ? Math.round(num(form.overtimeMultiplier)! * 1000) : undefined,
            exemptionCodes: form.exemptionCodes,
            mainWorkplace: form.mainWorkplace,
            unionFeePermille: form.unionFee.trim() ? Math.round(num(form.unionFee)! * 10) : undefined,
          }
    if (form.direction === 'gross') {
      const full = { ...input, baseSalary: amount }
      return { kind: 'ok', input: full, result: calculatePayroll(full), diff: 0 }
    }
    const r = grossFromNet(amount, input)
    return { kind: 'ok', input: { ...input, baseSalary: r.baseSalary }, result: r.result, diff: r.diff }
  } catch (e) {
    if (e instanceof RuleNotInForceError) return { kind: 'error', key: 'errors.ruleNotInForce' }
    if (e instanceof RangeError) return { kind: 'error', key: 'errors.invalid', detail: e.message }
    throw e
  }
}

/** Seçilmiş tarixdə qüvvədə olan güzəştlər; tarix qaydadan əvvəldirsə boş. */
export function exemptionsFor(date: string) {
  try {
    return selectVersion(loadPayrollRules().exemptions, date).value
  } catch {
    return []
  }
}
