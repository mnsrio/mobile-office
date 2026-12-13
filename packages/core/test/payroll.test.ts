import { describe, expect, it } from 'vitest'
import { calculatePayroll, type PayrollInput } from '../src/hr/payroll'
import { RuleNotInForceError } from '../src/rules/select'
import golden from './golden/payroll.json'

describe('calculatePayroll — rəsmi DVX kalkulyatoru nümunələri', () => {
  it.each(golden.map((g) => [g.input.sector, g.input.baseSalary, g] as const))('%s %i', (_s, _b, g) => {
    const r = calculatePayroll(g.input as PayrollInput)
    expect(r.net).toBe(g.expected.net)
    for (const [id, amount] of Object.entries(g.expected.employee)) {
      expect(r.lines.find((l) => l.id === id && l.party === 'employee')?.amount, id).toBe(amount)
    }
    for (const [id, amount] of Object.entries(g.expected.employer ?? {})) {
      expect(r.lines.find((l) => l.id === id && l.party === 'employer')?.amount, `employer ${id}`).toBe(amount)
    }
  })
})

const base: PayrollInput = { date: '2026-06-15', sector: 'private', baseSalary: 100000 }

describe('calculatePayroll — mexanizm', () => {
  it('prorates a partial month', () => {
    expect(calculatePayroll({ ...base, workedDays: 11, normDays: 22 }).grossParts.salary).toBe(50000)
  })
  it('adds bonus and overtime (2× hourly by default) to gross', () => {
    const r = calculatePayroll({ ...base, bonus: 20000, overtimeHours: 10, normHours: 160 })
    expect(r.grossParts.overtime).toBe(12500) // 1000 ₼ / 160 saat × 10 × 2
    expect(r.gross).toBe(100000 + 20000 + 12500)
  })
  it('income tax never goes negative with a large exemption', () => {
    const r = calculatePayroll({ ...base, baseSalary: 30000, exemptionCodes: ['102.1-1'] })
    expect(r.taxableIncome).toBe(0)
    expect(r.lines.find((l) => l.id === 'income_tax')!.amount).toBe(0)
  })
  it('applies only the largest non-combinable exemption plus 102.5', () => {
    const r = calculatePayroll({ ...base, exemptionCodes: ['102.4', '102.2', '102.5'] })
    expect(r.taxableIncome).toBe(100000 - 20000 - 40000 - 5000)
  })
  it('no 200 ₼ exemption above 2500 ₼ or at an additional workplace', () => {
    expect(calculatePayroll({ ...base, baseSalary: 250001 }).taxableIncome).toBe(250001)
    expect(calculatePayroll({ ...base, mainWorkplace: false }).taxableIncome).toBe(100000)
  })
  it('every line cites its source', () => {
    for (const l of calculatePayroll(base).lines) expect(l.source?.url).toMatch(/^https:\/\//)
  })
  it('employerCost = gross + employer lines', () => {
    const r = calculatePayroll(base)
    const er = r.lines.filter((l) => l.party === 'employer').reduce((s, l) => s + l.amount, 0)
    expect(r.employerCost).toBe(r.gross + er)
  })
  it.each([
    ['negative salary', { baseSalary: -1 }],
    ['fractional qəpik', { baseSalary: 1.5 }],
    ['workedDays > normDays', { workedDays: 23, normDays: 22 }],
    ['workedDays without normDays', { workedDays: 10 }],
    ['overtime without normHours', { overtimeHours: 5 }],
    ['non-numeric overtime hours', { overtimeHours: Number.NaN, normHours: 168 }],
    ['negative overtime hours', { overtimeHours: -2, normHours: 168 }],
    ['multiplier below legal minimum', { overtimeHours: 5, normHours: 160, overtimeMultiplierPermille: 1500 }],
    ['unknown exemption', { exemptionCodes: ['999'] }],
    ['exemption at additional workplace', { exemptionCodes: ['102.2'], mainWorkplace: false }],
    ['union fee above 5%', { unionFeePermille: 51 }],
  ])('rejects %s', (_n, patch) => {
    expect(() => calculatePayroll({ ...base, ...patch } as PayrollInput)).toThrow(RangeError)
  })
  it('throws before the earliest loaded rule', () => {
    expect(() => calculatePayroll({ ...base, date: '2025-12-31' })).toThrow(RuleNotInForceError)
  })
})
