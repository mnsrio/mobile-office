import { roundHalfUp } from '../money'
import { monthCalendar } from './calendar'
import { loadCalendarRule } from '../rules/calendar-data'
import { loadLeaveRule } from '../rules/leave-data'
import { selectVersion } from '../rules/select'
import type { Source } from '../rules/types'

const nonNegInt = (n: number, name: string) => {
  if (!Number.isInteger(n) || n < 0) throw new RangeError(`${name} mənfi olmayan tam ədəd olmalıdır`)
}

/** Əmək məzuniyyətinin müddəti: əsas (21 və ya 30 gün) + staja görə əlavə. */
export function leaveEntitlement(input: { date: string; seniorityYears: number; extendedBase?: boolean }, rule = loadLeaveRule()) {
  nonNegInt(input.seniorityYears, 'Staj')
  const { value, source } = selectVersion(rule, input.date)
  const base = input.extendedBase ? value.extendedBaseDays : value.baseDays
  const extra = value.seniority.filter((s) => input.seniorityYears >= s.minYears).reduce((m, s) => Math.max(m, s.days), 0)
  return { base, extra, days: base + extra, source }
}

export interface VacationPayInput {
  date: string
  /** Məzuniyyətdən əvvəlki tam ayların qazancının cəmi, qəpik (birdəfəlik ödənişlər daxil deyil) */
  earnings: number
  /** Həmin tam ayların sayı: 12, işçi az işləyibsə daha az (ƏM 140.2) */
  months: number
  /** Məzuniyyətin təqvim günləri */
  days: number
}

/** ƏM 140.3: cəm / ay sayı = orta aylıq; / 30,4 = günlük; × gün. Məbləğ bir dəfə yuvarlaqlaşdırılır. */
export function vacationPay(input: VacationPayInput, rule = loadLeaveRule()): {
  monthlyAverage: number
  daily: number
  amount: number
  source: Source
} {
  const { value, source } = selectVersion(rule, input.date)
  nonNegInt(input.earnings, 'Qazanc')
  nonNegInt(input.days, 'Gün')
  if (!Number.isInteger(input.months) || input.months < 1 || input.months > value.referenceMonths)
    throw new RangeError(`Ay sayı 1–${value.referenceMonths} olmalıdır`)
  const t = value.avgMonthDaysTenths
  return {
    monthlyAverage: roundHalfUp(input.earnings, input.months),
    daily: roundHalfUp(input.earnings * 10, input.months * t),
    amount: roundHalfUp(input.earnings * 10 * input.days, input.months * t),
    source,
  }
}

/** ƏM 114.6: məzuniyyətə düşən bayram və hüzn günləri sayılmır, məzuniyyət uzanır. Üst-üstə düşən bayramlar bir gündür. */
export function leaveEndDate(start: string, days: number, rule = loadCalendarRule()): { end: string; holidaysInside: number } {
  if (!Number.isInteger(days) || days < 1) throw new RangeError('Gün sayı müsbət tam ədəd olmalıdır')
  const d = new Date(`${start}T00:00:00Z`)
  let left = days
  let holidaysInside = 0
  for (;;) {
    const date = d.toISOString().slice(0, 10)
    if (selectVersion(rule, date).value.nonWorkingDays.some((h) => h.date === date)) holidaysInside++
    else if (--left === 0) return { end: date, holidaysInside }
    d.setUTCDate(d.getUTCDate() + 1)
  }
}

/** Məzuniyyətin son günündən sonrakı ilk iş günü (ƏM 138.1: işə başlama tarixi). */
export function leaveReturnDate(end: string): string {
  const d = new Date(`${end}T00:00:00Z`)
  for (let i = 0; i < 31; i++) {
    d.setUTCDate(d.getUTCDate() + 1)
    const day = monthCalendar(d.getUTCFullYear(), d.getUTCMonth() + 1).days[d.getUTCDate() - 1]!
    if (day.kind === 'work' || day.kind === 'short') return day.date
  }
  throw new RangeError('İş günü tapılmadı')
}
