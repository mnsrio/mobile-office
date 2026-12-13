import { describe, expect, it } from 'vitest'
import { calculatePayroll, grossFromNet, type PayrollInput } from '../src/hr/payroll'
import golden from './golden/payroll.json'

describe('grossFromNet', () => {
  it.each(golden.map((g) => [g.input.sector, g.input.baseSalary, g] as const))('golden %s %i', (_s, _b, g) => {
    const { baseSalary, ...rest } = g.input as PayrollInput
    const r = grossFromNet(g.expected.net, rest)
    expect(r.diff).toBe(0)
    expect(r.baseSalary).toBeLessThanOrEqual(baseSalary)
  })

  it('round-trips 200 random salaries in both sectors', () => {
    let seed = 42
    const rnd = () => (seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31
    for (let i = 0; i < 200; i++) {
      const input: PayrollInput = { date: '2026-06-15', sector: i % 2 ? 'public' : 'private', baseSalary: Math.floor(rnd() * 1_500_000) }
      const net = calculatePayroll(input).net
      const { baseSalary, ...rest } = input
      const r = grossFromNet(net, rest)
      expect(r.result.net, `gross ${baseSalary}`).toBe(net)
      expect(r.baseSalary).toBeLessThanOrEqual(baseSalary)
    }
  })

  it('picks the smaller gross below the 2500 ₼ cliff', () => {
    // 2132.50 ₼ net: 2500 ₼ gross verir; daha böyük gross-lar 200 ₼ azadolmanı itirir
    expect(grossFromNet(213250, { date: '2026-06-15', sector: 'private' }).baseSalary).toBe(250000)
  })

  it('never undershoots: diff >= 0', () => {
    for (const t of [1, 99, 12345, 212700, 213251, 500000]) {
      const r = grossFromNet(t, { date: '2026-06-15', sector: 'private' })
      expect(r.diff).toBeGreaterThanOrEqual(0)
      expect(r.result.net).toBe(t + r.diff)
    }
  })

  it('zero net → zero gross', () => {
    expect(grossFromNet(0, { date: '2026-06-15', sector: 'public' }).baseSalary).toBe(0)
  })

  it('rejects invalid target', () => {
    expect(() => grossFromNet(-1, { date: '2026-06-15', sector: 'public' })).toThrow(RangeError)
  })
})

describe('grossFromNet — natamam ay və əlçatmaz hədəf', () => {
  const part = { date: '2026-06-15', sector: 'private' as const, workedDays: 1, normDays: 31 }
  it('returns the minimal base salary even for a 1/31 month', () => {
    for (let t = 360000; t <= 380000; t += 500) {
      const r = grossFromNet(t, part)
      expect(r.diff).toBeGreaterThanOrEqual(0)
      expect(calculatePayroll({ ...part, baseSalary: r.baseSalary - 1 }).net, `target ${t}`).toBeLessThan(t)
    }
  })
  it('explains an unreachable target (0 worked days)', () => {
    expect(() => grossFromNet(100000, { ...part, workedDays: 0 })).toThrow(/çatmaq mümkün deyil/)
  })
})
