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

export type FieldErrors = Partial<Record<keyof PayrollForm, string>>

export type ComputeOutcome =
  | { kind: 'empty' }
  | { kind: 'fieldErrors'; errors: FieldErrors }
  | { kind: 'error'; key: 'errors.ruleNotInForce' | 'errors.invalid' }
  | { kind: 'ok'; input: PayrollInput; result: PayrollResult; diff: number }

/** Yerli təqvim tarixi (UTC deyil): Bakıda gecə yarısından sonra yeni günün qaydaları tətbiq olunsun. */
const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Mənfi olmayan onluq ədəd, ən çox `decimals` rəqəm vergüldən sonra; boşdursa undefined, səhvdirsə NaN (səssiz yuvarlaqlaşdırma yoxdur). */
const dec = (s: string, decimals: number) => {
  const v = s.replace(/[\s\u00a0]/g, '').replace(',', '.')
  if (v === '') return undefined
  return new RegExp(`^\\d+${decimals ? `(?:\\.\\d{1,${decimals}})?` : ''}$`).test(v) ? Number(v) : NaN
}
const money = (s: string) => {
  try {
    return toQepik(s)
  } catch {
    return NaN
  }
}

function detailedInput(form: PayrollForm, errors: FieldErrors): Omit<PayrollInput, 'baseSalary'> {
  if (form.date === '') errors.date = 'errors.dateRequired'
  const bonus = form.bonus.trim() ? money(form.bonus) : undefined
  if (Number.isNaN(bonus)) errors.bonus = 'errors.amount'

  const workedDays = dec(form.workedDays, 0)
  const normDays = dec(form.normDays, 0)
  if (workedDays !== undefined && normDays === undefined) errors.normDays = 'errors.normDays'
  else if (normDays !== undefined && !(normDays > 0)) errors.normDays = 'errors.normDays'
  if (workedDays === undefined ? normDays !== undefined : Number.isNaN(workedDays) || workedDays > (normDays ?? Infinity))
    errors.workedDays = 'errors.days'
  else if (workedDays === 0 && form.direction === 'net' && !errors.normDays) errors.workedDays = 'errors.unreachable'

  const overtimeHours = dec(form.overtimeHours, 2)
  const normHours = dec(form.normHours, 2)
  if (Number.isNaN(overtimeHours)) errors.overtimeHours = 'errors.hours'
  if (overtimeHours && !(normHours! > 0)) errors.normHours = 'errors.normHours'
  if (Number.isNaN(normHours)) errors.normHours = 'errors.normHours'

  const mult = dec(form.overtimeMultiplier, 3)
  const multPermille = mult === undefined || Number.isNaN(mult) ? mult : Math.round(mult * 1000)
  let minMult = 0
  try {
    minMult = selectVersion(loadPayrollRules().overtime, form.date).value.minMultiplierPermille
  } catch {
    // tarix qaydadan kənardırsa, core RuleNotInForceError atacaq
  }
  if (Number.isNaN(multPermille) || (multPermille !== undefined && multPermille < minMult)) errors.overtimeMultiplier = 'errors.multiplier'

  const fee = dec(form.unionFee, 1)
  const feePermille = fee === undefined || Number.isNaN(fee) ? fee : Math.round(fee * 10)
  if (Number.isNaN(feePermille) || feePermille! > 50) errors.unionFee = 'errors.unionFee'

  if (form.exemptionCodes.length > 0 && !form.mainWorkplace) errors.exemptionCodes = 'errors.exemptionMainOnly'

  return {
    date: form.date,
    sector: form.sector,
    workedDays,
    normDays,
    bonus,
    overtimeHours,
    normHours,
    overtimeMultiplierPermille: multPermille,
    exemptionCodes: form.exemptionCodes,
    mainWorkplace: form.mainWorkplace,
    unionFeePermille: feePermille,
  }
}

/** Sadə rejim yalnız görünən sahələri (istiqamət, məbləğ, sektor) istifadə edir; ətraflı sahələr yadda qalır, amma tətbiq olunmur. */
export function compute(form: PayrollForm, mode: Mode): ComputeOutcome {
  if (form.amount.trim() === '') return { kind: 'empty' }
  const errors: FieldErrors = {}
  const amount = money(form.amount)
  if (Number.isNaN(amount)) errors.amount = 'errors.amount'
  const input = mode === 'simple' ? { date: today(), sector: form.sector } : detailedInput(form, errors)
  if (Object.keys(errors).length > 0) return { kind: 'fieldErrors', errors }
  try {
    if (form.direction === 'gross') {
      const full = { ...input, baseSalary: amount }
      return { kind: 'ok', input: full, result: calculatePayroll(full), diff: 0 }
    }
    const r = grossFromNet(amount, input)
    return { kind: 'ok', input: { ...input, baseSalary: r.baseSalary }, result: r.result, diff: r.diff }
  } catch (e) {
    if (e instanceof RuleNotInForceError) return { kind: 'error', key: 'errors.ruleNotInForce' }
    if (e instanceof RangeError) return { kind: 'error', key: 'errors.invalid' }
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
