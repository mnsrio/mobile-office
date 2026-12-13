import { roundHalfUp } from '../money'
import { selectVersion } from '../rules/select'
import { loadTaxPenaltyRule } from '../rules/tax-penalty-data'

export interface TaxPenaltyInput {
  /** Verginin ödənilməli olduğu son gün, YYYY-MM-DD */
  dueDate: string
  /** Faktiki ödəmə (və ya hesablama) günü, YYYY-MM-DD */
  paidDate: string
  /** Vaxtında ödənilməmiş vergi, qəpik */
  unpaid: number
  /** Yoxlama zamanı aşkar edilib: faiz ən çox 1 il üçün (VM 59.2) */
  auditDetected?: boolean
  /** Hesabatda azaldılmış (yayındırılmış) vergi, qəpik (VM 58.1) */
  understated?: number
  /** Üfüqi monitorinq zamanı aşkar edilib (VM 58.1-1) */
  monitoring?: boolean
  /** Hesabat müddətində verilməyib (VM 57.1) */
  lateReturn?: boolean
}

const DAY = 86_400_000
const ms = (s: string) => {
  const t = Date.parse(`${s}T00:00:00Z`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(t)) throw new RangeError(`Yanlış tarix: ${s}`)
  return t
}

export function taxPenalty(input: TaxPenaltyInput, rule = loadTaxPenaltyRule()) {
  const understated = input.understated ?? 0
  for (const [n, v] of [['Ödənilməmiş vergi', input.unpaid], ['Azaldılmış vergi', understated]] as const)
    if (!Number.isInteger(v) || v < 0) throw new RangeError(`${n} mənfi olmayan tam ədəd olmalıdır`)
  const due = ms(input.dueDate)
  const paid = ms(input.paidDate)
  const { value, source } = selectVersion(rule, input.paidDate)
  // Ödəmə müddətindən sonrakı günlər: son gün sayılmır, ödəmə günü sayılır
  let days = Math.max(0, Math.round((paid - due) / DAY))
  let capped = false
  if (input.auditDetected) {
    const d = new Date(due)
    d.setUTCFullYear(d.getUTCFullYear() + 1)
    const cap = Math.round((d.getTime() - due) / DAY)
    if (days > cap) [days, capped] = [cap, true]
  }
  const interest = roundHalfUp(input.unpaid * value.interestPermillePerDay * days, 1000)
  const sanctionPermille = input.monitoring ? value.monitoringPermille : value.understatementPermille
  const sanction = roundHalfUp(understated * sanctionPermille, 1000)
  const lateReturnFine = input.lateReturn ? value.lateReturnFine : 0
  return { days, capped, interest, sanctionPermille, sanction, lateReturnFine, total: interest + sanction + lateReturnFine, source }
}
