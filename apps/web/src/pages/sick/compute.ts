import { RuleNotInForceError, type Sector, sickBenefit } from '@mobil-office/core'
import { dec, money } from '@/lib/parse'
import type { Mode } from '@/state/prefs'

export interface SickForm {
  start: string
  days: string
  sector: Sector
  /** Son 12 ayda DSMF-yə cəlb olunan aylıq qazanc (eyni olduğu fərz edilir) */
  gross: string
  /** Vəzifə maaşı (tavan üçün); boşdursa qazanc götürülür */
  salary: string
  excludedDays: string
}

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export const initialSick = (): SickForm => ({ start: today(), days: '', sector: 'private', gross: '', salary: '', excludedDays: '' })

export type SickErrors = Partial<Record<keyof SickForm, string>>
export type SickOutcome =
  | { kind: 'empty' }
  | { kind: 'fieldErrors'; errors: SickErrors }
  | { kind: 'error'; key: 'errors.sickRuleNotInForce' }
  | { kind: 'ok'; result: ReturnType<typeof sickBenefit> }

export function computeSick(form: SickForm, mode: Mode): SickOutcome {
  if (form.gross.trim() === '' || form.days.trim() === '') return { kind: 'empty' }
  const errors: SickErrors = {}
  const gross = money(form.gross)
  if (Number.isNaN(gross)) errors.gross = 'errors.amount'
  const days = dec(form.days, 0)
  if (!(days! >= 1)) errors.days = 'errors.leaveDays'
  if (form.start === '') errors.start = 'errors.dateRequired'
  const detailed = mode === 'detailed'
  const salary = detailed && form.salary.trim() ? money(form.salary) : gross
  if (Number.isNaN(salary)) errors.salary = 'errors.amount'
  const excluded = detailed ? dec(form.excludedDays, 0) : undefined
  if (Number.isNaN(excluded) || excluded! > 300) errors.excludedDays = 'errors.excludedDays'
  if (Object.keys(errors).length) return { kind: 'fieldErrors', errors }
  try {
    return {
      kind: 'ok',
      result: sickBenefit({
        start: form.start,
        days: days!,
        sector: form.sector,
        monthlyGross: Array(12).fill(gross),
        monthlySalary: salary,
        excludedDays: excluded,
      }),
    }
  } catch (e) {
    if (e instanceof RuleNotInForceError) return { kind: 'error', key: 'errors.sickRuleNotInForce' }
    throw e
  }
}
