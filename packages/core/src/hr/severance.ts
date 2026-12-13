import { roundHalfUp } from '../money'
import { loadSeveranceRule, type SeveranceValue } from '../rules/severance-data'
import { selectVersion } from '../rules/select'
import { vacationPay } from './vacation'

/** Xitam əsası: liquidation = ƏM 70 "a", redundancy = 70 "b", conditionsChanged = 68.2 "c", ownerChange = 68.2 "ç",
 *  military = 74.1 "a", longIllness = 74.1 "c", death = 74.1 "e" (vərəsələrə), other = digər əsaslar (müavinət yoxdur). */
export type SeveranceReason = keyof SeveranceValue['bySeniority'] | keyof SeveranceValue['fixed'] | 'other'

export interface SeveranceInput {
  date: string
  reason: SeveranceReason
  /** Həmin işəgötürəndə əmək stajı, tam il */
  seniorityYears: number
  /** Orta aylıq əmək haqqı, qəpik (ƏM 177) */
  avgMonthly: number
  /** İşçinin razılığı ilə xəbərdarlıq müddəti əvəzinə ödəniş (yalnız ixtisar, ƏM 77.4) */
  noticeInLieu?: boolean
  /** İstifadə edilməmiş əsas məzuniyyət günləri (ƏM 144) */
  unusedLeaveDays?: number
  /** Kompensasiya üçün son tam ayların qazancı və ay sayı (ƏM 140) */
  leaveEarnings?: number
  leaveMonths?: number
}

const pick = <T extends { minYears: number }>(tiers: T[], years: number) => tiers.filter((t) => years >= t.minYears).at(-1)!

export function severance(input: SeveranceInput, rule = loadSeveranceRule()) {
  const { value, source } = selectVersion(rule, input.date)
  if (!Number.isInteger(input.seniorityYears) || input.seniorityYears < 0) throw new RangeError('Staj mənfi olmayan tam il olmalıdır')
  if (!Number.isInteger(input.avgMonthly) || input.avgMonthly < 0) throw new RangeError('Orta maaş mənfi olmayan tam qəpik olmalıdır')
  const r = input.reason
  const permille =
    r === 'liquidation' || r === 'redundancy'
      ? pick(value.bySeniority[r], input.seniorityYears).permille
      : r === 'other'
        ? 0
        : value.fixed[r]
  const isRedundancy = r === 'redundancy'
  const noticeWeeks = isRedundancy ? pick(value.noticeWeeks, input.seniorityYears).weeks : undefined
  const inLieuPermille = isRedundancy && input.noticeInLieu ? pick(value.noticeInLieu, input.seniorityYears).permille : 0
  const unusedLeave = input.unusedLeaveDays
    ? vacationPay({ date: input.date, earnings: input.leaveEarnings ?? 0, months: input.leaveMonths ?? 12, days: input.unusedLeaveDays }).amount
    : 0
  const sev = roundHalfUp(input.avgMonthly * permille, 1000)
  const inLieu = roundHalfUp(input.avgMonthly * inLieuPermille, 1000)
  return { multiplierPermille: permille, severance: sev, noticeWeeks, noticeInLieu: inLieu, unusedLeave, total: sev + inLieu + unusedLeave, source }
}
