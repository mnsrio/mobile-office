import { type Qepik, roundHalfUp } from '../money'
import { applyBrackets, type BracketPart } from '../rules/brackets'
import { loadPayrollRules, type PayrollRules, type Sector } from '../rules/payroll-data'
import { selectVersion } from '../rules/select'
import type { Rule, Source } from '../rules/types'
import type { DeductionValue } from '../rules/payroll-data'

export interface PayrollInput {
  /** Hesablama tarixi, YYYY-MM-DD */
  date: string
  sector: Sector
  /** Tam ay üçün aylıq vəzifə maaşı */
  baseSalary: Qepik
  /** Natamam ay: ikisi birlikdə verilir */
  workedDays?: number
  normDays?: number
  bonus?: Qepik
  /** İş vaxtından artıq iş: normHours = həmin ayın iş saatı norması */
  overtimeHours?: number
  normHours?: number
  overtimeMultiplierPermille?: number
  exemptionCodes?: string[]
  /** Əsas iş yeri (əmək kitabçasının olduğu yer); default true */
  mainWorkplace?: boolean
  /** Həmkarlar təşkilatına üzvlük haqqı, ‰ (0–50) */
  unionFeePermille?: number
}

export type PayrollLineId = 'income_tax' | 'dsmf' | 'unemployment' | 'health' | 'union_fee'

export interface PayrollLine {
  id: PayrollLineId
  party: 'employee' | 'employer'
  amount: Qepik
  /** union_fee üçün null: qanun qaydası deyil, istifadəçinin daxil etdiyi faizdir */
  ruleId: string | null
  source: Source | null
  parts: BracketPart[]
}

export interface PayrollResult {
  gross: Qepik
  grossParts: { salary: Qepik; overtime: Qepik; bonus: Qepik }
  taxableIncome: Qepik
  lines: PayrollLine[]
  net: Qepik
  employerCost: Qepik
}

const fail = (msg: string): never => {
  throw new RangeError(msg)
}
const isQepik = (n: unknown): n is number => Number.isSafeInteger(n) && (n as number) >= 0
/** Saatları yüzdə birlərə çevirir ki, hesab tam ədədlərlə getsin (1.5 saat → 150). */
const hundredths = (h: number) => Math.round(h * 100)

export function calculatePayroll(input: PayrollInput, rules: PayrollRules = loadPayrollRules()): PayrollResult {
  const { date, sector, baseSalary, bonus = 0, mainWorkplace = true, unionFeePermille = 0 } = input
  if (!isQepik(baseSalary)) fail('Maaş mənfi olmayan tam qəpik olmalıdır')
  if (!isQepik(bonus)) fail('Mükafat mənfi olmayan tam qəpik olmalıdır')
  if (!Number.isInteger(unionFeePermille) || unionFeePermille < 0 || unionFeePermille > 50) fail('Həmkarlar haqqı 0–5% olmalıdır')

  let salary = baseSalary
  if (input.workedDays !== undefined || input.normDays !== undefined) {
    const { workedDays: w, normDays: n } = input
    if (!Number.isInteger(w) || !Number.isInteger(n) || n! <= 0 || w! < 0 || w! > n!) fail('İşlənmiş günlər 0 ilə norma arasında tam ədəd olmalıdır')
    salary = roundHalfUp(baseSalary * w!, n!)
  }

  let overtime = 0
  if (input.overtimeHours) {
    const min = selectVersion(rules.overtime, date).value.minMultiplierPermille
    const mult = input.overtimeMultiplierPermille ?? min
    if (!(input.overtimeHours > 0) || !(input.normHours! > 0)) fail('İş vaxtından artıq iş üçün saat norması lazımdır')
    if (!Number.isInteger(mult) || mult < min) fail(`Əmsal qanuni minimumdan (${min / 1000}) az ola bilməz`)
    overtime = roundHalfUp(baseSalary * hundredths(input.overtimeHours) * mult, hundredths(input.normHours!) * 1000)
  }

  const gross = salary + overtime + bonus

  // Gəlir vergisi bazası: gross − 200 ₼ (VM 102.1.6) − güzəştlər (VM 102.7: ən böyüyü + 102.5)
  const codes = input.exemptionCodes ?? []
  if (codes.length && !mainWorkplace) fail('Güzəştlər yalnız əsas iş yerində tətbiq olunur (VM 102.8)')
  const known = selectVersion(rules.exemptions, date).value
  const chosen = codes.map((c) => known.find((e) => e.code === c) ?? fail(`Naməlum güzəşt: ${c}`))
  const exemption =
    Math.max(0, ...chosen.filter((e) => !e.combinable).map((e) => e.monthlyReduction)) +
    chosen.filter((e) => e.combinable).reduce((s, e) => s + e.monthlyReduction, 0)
  const basic = selectVersion(rules.basicExemption, date).value
  const basicAmount = (!basic.mainWorkplaceOnly || mainWorkplace) && gross <= basic.maxMonthlyIncome ? basic.amount : 0
  const taxableIncome = Math.max(0, gross - basicAmount - exemption)

  const lines: PayrollLine[] = []
  const add = (id: PayrollLineId, rule: Rule<DeductionValue>, base: Qepik) => {
    const v = selectVersion(rule, date)
    for (const party of ['employee', 'employer'] as const) {
      const brackets = v.value[sector][party]
      if (!brackets.length) continue
      const { amount, parts } = applyBrackets(base, brackets)
      lines.push({ id, party, amount, ruleId: rule.id, source: v.source, parts })
    }
  }
  add('income_tax', rules.incomeTax, taxableIncome)
  add('dsmf', rules.dsmf, gross)
  add('unemployment', rules.unemployment, gross)
  add('health', rules.health, gross)
  if (unionFeePermille) {
    lines.push({ id: 'union_fee', party: 'employee', amount: roundHalfUp(gross * unionFeePermille, 1000), ruleId: null, source: null, parts: [] })
  }

  const sum = (party: PayrollLine['party']) => lines.filter((l) => l.party === party).reduce((s, l) => s + l.amount, 0)
  return {
    gross,
    grossParts: { salary, overtime, bonus },
    taxableIncome,
    lines,
    net: gross - sum('employee'),
    employerCost: gross + sum('employer'),
  }
}
