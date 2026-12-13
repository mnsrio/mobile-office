import { leaveEndDate, leaveEntitlement, RuleNotInForceError, vacationPay } from '@mobil-office/core'
import { dec, money } from '@/lib/parse'
import type { Mode } from '@/state/prefs'

export interface VacationForm {
  /** Ay sayı boşdursa orta aylıq maaş, doludursa həmin ayların qazancının cəmi */
  salary: string
  days: string
  months: string
  start: string
  seniority: string
  extendedBase: boolean
}
export const initialVacation = (): VacationForm => ({ salary: '', days: '21', months: '', start: '', seniority: '', extendedBase: false })

export type VacationErrors = Partial<Record<keyof VacationForm, string>>
export type VacationOutcome =
  | { kind: 'empty' }
  | { kind: 'fieldErrors'; errors: VacationErrors }
  | { kind: 'error'; key: 'errors.ruleNotInForce' }
  | {
      kind: 'ok'
      pay: ReturnType<typeof vacationPay>
      end?: ReturnType<typeof leaveEndDate>
      /** Başlama tarixi verilib, amma həmin ilin təqvimi hələ dərc olunmayıb */
      endUnavailable?: boolean
      entitlement?: ReturnType<typeof leaveEntitlement>
    }

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function computeVacation(form: VacationForm, mode: Mode): VacationOutcome {
  if (form.salary.trim() === '') return { kind: 'empty' }
  const errors: VacationErrors = {}
  const salary = money(form.salary)
  if (Number.isNaN(salary)) errors.salary = 'errors.amount'
  const days = dec(form.days, 0)
  if (!(days! >= 1)) errors.days = 'errors.leaveDays'
  const detailed = mode === 'detailed'
  const months = detailed ? dec(form.months, 0) : undefined
  if (months !== undefined && !(months >= 1 && months <= 12)) errors.months = 'errors.months'
  const seniority = detailed ? dec(form.seniority, 0) : undefined
  if (Number.isNaN(seniority)) errors.seniority = 'errors.seniority'
  if (Object.keys(errors).length) return { kind: 'fieldErrors', errors }

  const start = detailed && form.start ? form.start : undefined
  const date = start ?? today()
  const notInForce = <T>(f: () => T): T | undefined => {
    try {
      return f()
    } catch (e) {
      if (e instanceof RuleNotInForceError) return undefined
      throw e
    }
  }
  const pay = notInForce(() => vacationPay({ date, earnings: months === undefined ? salary * 12 : salary, months: months ?? 12, days: days! }))
  if (!pay) return { kind: 'error', key: 'errors.ruleNotInForce' }
  const end = start ? notInForce(() => leaveEndDate(start, days!)) : undefined
  return {
    kind: 'ok',
    pay,
    end,
    endUnavailable: !!start && !end,
    entitlement: seniority === undefined ? undefined : leaveEntitlement({ date, seniorityYears: seniority, extendedBase: form.extendedBase }),
  }
}
