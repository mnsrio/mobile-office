import { roundHalfUp } from '../money'
import { applyBrackets } from '../rules/brackets'
import { loadSickRules } from '../rules/sick-data'
import { loadPayrollRules, type Sector } from '../rules/payroll-data'
import { selectVersion } from '../rules/select'

export interface SickInput {
  /** Xəstəliyin ilk günü */
  start: string
  /** Xəstəlik vərəqəsinin təqvim günləri */
  days: number
  sector: Sector
  /** Dövrün 12 ayının hər biri üçün DSMF-yə cəlb olunan aylıq qazanc, qəpik (ən köhnədən) */
  monthlyGross: number[]
  /** Aylıq vəzifə maaşı (tavan: 2 misli), qəpik */
  monthlySalary: number
  /** Dövrdə çıxılan günlər: əvvəlki xəstəlik, doğum, qismən ödənişli məzuniyyət (Qayda 2.13) */
  excludedDays?: number
}

const DAY = 86_400_000
const iso = (d: Date) => d.toISOString().slice(0, 10)
const utc = (y: number, m: number, d = 1) => new Date(Date.UTC(y, m, d))

/** Əmək qabiliyyətinin müvəqqəti itirilməsinə görə müavinət (Qayda 2.5–2.16). Tavan hər təqvim ayına ayrıca tətbiq olunur. */
export function sickBenefit(input: SickInput) {
  const rules = loadSickRules()
  const { value: r, source } = selectVersion(rules.sick, input.start)
  if (!Number.isInteger(input.days) || input.days < 1) throw new RangeError('Gün sayı müsbət tam ədəd olmalıdır')
  if (input.monthlyGross.length !== r.quarters * 3 || input.monthlyGross.some((g) => !Number.isInteger(g) || g < 0))
    throw new RangeError(`${r.quarters * 3} ayın qazancı mənfi olmayan tam qəpiklə verilməlidir`)
  if (!Number.isInteger(input.monthlySalary) || input.monthlySalary < 0) throw new RangeError('Maaş mənfi ola bilməz')

  // Xəstəlik ayından əvvəlki tam təqvim rübləri
  const s = new Date(`${input.start}T00:00:00Z`)
  const q = Math.floor(s.getUTCMonth() / 3)
  const from = utc(s.getUTCFullYear(), q * 3 - r.quarters * 3)
  const to = new Date(utc(s.getUTCFullYear(), q * 3).getTime() - DAY)
  const totalDays = Math.round((to.getTime() - from.getTime()) / DAY) + 1
  const excluded = input.excludedDays ?? 0
  if (!Number.isInteger(excluded) || excluded < 0 || excluded >= totalDays) throw new RangeError('Çıxılan günlər dövrdən az olmalıdır')
  const divisorDays = totalDays - excluded

  const dsmf = loadPayrollRules().dsmf
  const earnings =
    r.dsmfMultiple *
    input.monthlyGross.reduce((sum, gross, i) => {
      const v = selectVersion(dsmf, iso(utc(from.getUTCFullYear(), from.getUTCMonth() + i))).value[input.sector]
      return sum + applyBrackets(gross, v.employee).amount + applyBrackets(gross, v.employer).amount
    }, 0)

  const pay = (days: number) => roundHalfUp(earnings * days * r.ratePermille, divisorDays * 1000)
  const minPension = selectVersion(rules.minPension, input.start).value.amount
  const cap = Math.min(r.salaryCapMultiple * input.monthlySalary, r.pensionCapMultiple * minPension)

  // Günləri təqvim aylarına böl; ayın tavanı əvvəlcə işəgötürənin günlərinə düşür
  let amount = 0
  let employerAmount = 0
  let capped = false
  let dayNo = 0
  for (let d = s; dayNo < input.days; ) {
    const monthEnd = utc(d.getUTCFullYear(), d.getUTCMonth() + 1)
    const inMonth = Math.min(input.days - dayNo, Math.round((monthEnd.getTime() - d.getTime()) / DAY))
    const employerDays = Math.max(0, Math.min(r.employerDays - dayNo, inMonth))
    const monthPay = Math.min(pay(inMonth), cap)
    if (pay(inMonth) > cap) capped = true
    amount += monthPay
    employerAmount += Math.min(pay(employerDays), monthPay)
    dayNo += inMonth
    d = monthEnd
  }
  return {
    periodFrom: iso(from),
    periodTo: iso(to),
    divisorDays,
    earnings,
    daily: pay(1),
    amount,
    employerAmount,
    fundAmount: amount - employerAmount,
    capped,
    cap,
    source,
  }
}

export type SickResult = ReturnType<typeof sickBenefit>
