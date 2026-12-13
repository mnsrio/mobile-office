import { RuleNotInForceError, taxPenalty } from '@mobil-office/core'
import { money } from '@/lib/parse'
import type { Mode } from '@/state/prefs'

export interface PenaltyForm {
  unpaid: string
  dueDate: string
  paidDate: string
  auditDetected: boolean
  understated: string
  monitoring: boolean
  lateReturn: boolean
}

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export const initialPenalty = (): PenaltyForm => ({
  unpaid: '',
  dueDate: '',
  paidDate: today(),
  auditDetected: false,
  understated: '',
  monitoring: false,
  lateReturn: false,
})

export type PenaltyErrors = Partial<Record<keyof PenaltyForm, string>>
export type PenaltyOutcome =
  | { kind: 'empty' }
  | { kind: 'fieldErrors'; errors: PenaltyErrors }
  | { kind: 'error'; key: 'errors.ruleNotInForce' }
  | { kind: 'ok'; result: ReturnType<typeof taxPenalty> }

export function computePenalty(form: PenaltyForm, mode: Mode): PenaltyOutcome {
  const detailed = mode === 'detailed'
  if (form.unpaid.trim() === '' && !(detailed && (form.understated.trim() || form.lateReturn))) return { kind: 'empty' }
  const errors: PenaltyErrors = {}
  const unpaid = form.unpaid.trim() === '' ? 0 : money(form.unpaid)
  if (Number.isNaN(unpaid)) errors.unpaid = 'errors.amount'
  const understated = detailed && form.understated.trim() ? money(form.understated) : 0
  if (Number.isNaN(understated)) errors.understated = 'errors.amount'
  if (form.dueDate === '') errors.dueDate = 'errors.dateRequired'
  if (form.paidDate === '') errors.paidDate = 'errors.dateRequired'
  if (Object.keys(errors).length) return { kind: 'fieldErrors', errors }
  try {
    return {
      kind: 'ok',
      result: taxPenalty({
        dueDate: form.dueDate,
        paidDate: form.paidDate,
        unpaid,
        auditDetected: detailed && form.auditDetected,
        understated,
        monitoring: detailed && form.monitoring,
        lateReturn: detailed && form.lateReturn,
      }),
    }
  } catch (e) {
    if (e instanceof RuleNotInForceError) return { kind: 'error', key: 'errors.ruleNotInForce' }
    throw e
  }
}
