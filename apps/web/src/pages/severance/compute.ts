import { RuleNotInForceError, type SeveranceReason, severance } from '@mobil-office/core'
import { dec, money } from '@/lib/parse'
import type { Mode } from '@/state/prefs'

export const reasons: SeveranceReason[] = ['redundancy', 'liquidation', 'conditionsChanged', 'ownerChange', 'military', 'longIllness', 'death', 'other']

export interface SeveranceForm {
  reason: SeveranceReason
  date: string
  seniority: string
  avgMonthly: string
  unusedDays: string
  noticeInLieu: boolean
  /** Ətraflı: məzuniyyət kompensasiyası üçün son tam ayların qazancı və ay sayı */
  leaveEarnings: string
  leaveMonths: string
}

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export const initialSeverance = (): SeveranceForm => ({
  reason: 'redundancy',
  date: today(),
  seniority: '',
  avgMonthly: '',
  unusedDays: '',
  noticeInLieu: false,
  leaveEarnings: '',
  leaveMonths: '',
})

export type SeveranceErrors = Partial<Record<keyof SeveranceForm, string>>
export type SeveranceOutcome =
  | { kind: 'empty' }
  | { kind: 'fieldErrors'; errors: SeveranceErrors }
  | { kind: 'error'; key: 'errors.ruleNotInForce' }
  | { kind: 'ok'; result: ReturnType<typeof severance> }

export function computeSeverance(form: SeveranceForm, mode: Mode): SeveranceOutcome {
  if (form.avgMonthly.trim() === '' || form.seniority.trim() === '') return { kind: 'empty' }
  const errors: SeveranceErrors = {}
  const avg = money(form.avgMonthly)
  if (Number.isNaN(avg)) errors.avgMonthly = 'errors.amount'
  const years = dec(form.seniority, 0)
  if (Number.isNaN(years)) errors.seniority = 'errors.seniority'
  if (form.date === '') errors.date = 'errors.dateRequired'
  const unused = dec(form.unusedDays, 0)
  if (Number.isNaN(unused)) errors.unusedDays = 'errors.leaveDays'
  const detailed = mode === 'detailed'
  const leaveEarnings = detailed && form.leaveEarnings.trim() ? money(form.leaveEarnings) : undefined
  if (Number.isNaN(leaveEarnings)) errors.leaveEarnings = 'errors.amount'
  const leaveMonths = detailed ? dec(form.leaveMonths, 0) : undefined
  if (leaveMonths !== undefined && !(leaveMonths >= 1 && leaveMonths <= 12)) errors.leaveMonths = 'errors.months'
  if (Object.keys(errors).length) return { kind: 'fieldErrors', errors }
  try {
    return {
      kind: 'ok',
      result: severance({
        date: form.date,
        reason: form.reason,
        seniorityYears: years!,
        avgMonthly: avg,
        noticeInLieu: form.noticeInLieu,
        unusedLeaveDays: unused || undefined,
        // Qazanc verilməyibsə orta aylıq maaş 12 ay üçün götürülür
        leaveEarnings: leaveEarnings ?? avg * (leaveMonths ?? 12),
        leaveMonths: leaveMonths ?? 12,
      }),
    }
  } catch (e) {
    if (e instanceof RuleNotInForceError) return { kind: 'error', key: 'errors.ruleNotInForce' }
    throw e
  }
}
