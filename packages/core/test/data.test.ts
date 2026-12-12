import { describe, expect, it } from 'vitest'
import { loadPayrollRules } from '../src/rules/payroll-data'
import type { Rule } from '../src/rules/types'
import golden from './golden/payroll.json'

const OFFICIAL = /^https:\/\/(www\.)?(e-qanun\.az|taxes\.gov\.az|dsmf\.gov\.az|cbar\.az)\//
const ISO = /^\d{4}-\d{2}-\d{2}$/

function allRules(): Rule<unknown>[] {
  const r = loadPayrollRules()
  return [r.incomeTax, r.basicExemption, r.exemptions, r.dsmf, r.unemployment, r.health, r.overtime] as Rule<unknown>[]
}

describe('payroll data', () => {
  it('loads and passes the schema', () => {
    expect(() => loadPayrollRules()).not.toThrow()
  })
  it('every version has an official source and ISO dates', () => {
    for (const rule of allRules()) for (const v of rule.versions) {
      expect(v.source.url, rule.id).toMatch(OFFICIAL)
      expect(v.effectiveFrom).toMatch(ISO)
      if (v.effectiveTo) expect(v.effectiveTo).toMatch(ISO)
    }
  })
  it('versions of a rule do not overlap', () => {
    for (const rule of allRules()) {
      const vs = [...rule.versions].sort((a, b) => a.effectiveFrom.localeCompare(b.effectiveFrom))
      for (let i = 1; i < vs.length; i++) {
        expect(vs[i - 1]!.effectiveTo, rule.id).toBeDefined()
        expect(vs[i - 1]!.effectiveTo! < vs[i]!.effectiveFrom, rule.id).toBe(true)
      }
    }
  })
  it('golden examples cover both sectors and cite an official source', () => {
    expect(golden.length).toBeGreaterThanOrEqual(6)
    expect(new Set(golden.map((g) => g.input.sector))).toEqual(new Set(['public', 'private']))
    for (const g of golden) expect(g.source.url).toMatch(OFFICIAL)
  })
})
