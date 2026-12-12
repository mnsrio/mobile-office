import type { z } from 'zod'
import basicExemption from '../../data/payroll/basic-exemption.json'
import dsmf from '../../data/payroll/dsmf.json'
import exemptions from '../../data/payroll/exemptions.json'
import health from '../../data/payroll/health.json'
import incomeTax from '../../data/payroll/income-tax.json'
import overtime from '../../data/payroll/overtime.json'
import unemployment from '../../data/payroll/unemployment.json'
import {
  basicExemptionSchema,
  deductionValueSchema,
  exemptionsSchema,
  overtimeSchema,
  ruleSchema,
} from './schema'
import type { Rule } from './types'

/** 'public' = dövlət və neft-qaz sektoru; 'private' = qeyri-dövlət və qeyri-neft-qaz sektoru (VM 101.1-1). */
export type Sector = 'public' | 'private'
export type DeductionValue = z.infer<typeof deductionValueSchema>
export type BasicExemption = z.infer<typeof basicExemptionSchema>
export type Exemption = z.infer<typeof exemptionsSchema>[number]

export interface PayrollRules {
  incomeTax: Rule<DeductionValue>
  basicExemption: Rule<BasicExemption>
  exemptions: Rule<Exemption[]>
  dsmf: Rule<DeductionValue>
  unemployment: Rule<DeductionValue>
  health: Rule<DeductionValue>
  overtime: Rule<z.infer<typeof overtimeSchema>>
}

let cached: PayrollRules | undefined

export function loadPayrollRules(): PayrollRules {
  cached ??= {
    incomeTax: ruleSchema(deductionValueSchema).parse(incomeTax),
    basicExemption: ruleSchema(basicExemptionSchema).parse(basicExemption),
    exemptions: ruleSchema(exemptionsSchema).parse(exemptions),
    dsmf: ruleSchema(deductionValueSchema).parse(dsmf),
    unemployment: ruleSchema(deductionValueSchema).parse(unemployment),
    health: ruleSchema(deductionValueSchema).parse(health),
    overtime: ruleSchema(overtimeSchema).parse(overtime),
  }
  return cached
}
