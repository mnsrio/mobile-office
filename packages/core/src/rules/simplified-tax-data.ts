import { z } from 'zod'
import data from '../../data/finance/simplified-tax.json'
import { ruleSchema } from './schema'
import type { Rule } from './types'

export const simplifiedTaxValueSchema = z.object({
  generalPermille: z.number().int().nonnegative(),
  tradeCateringPermille: z.number().int().nonnegative(),
  posServicesPermille: z.number().int().nonnegative(),
  /** VM 218.1.1: ardıcıl 12 ayda həcm həddi, qəpik */
  eligibilityThreshold: z.number().int().positive(),
})
export type SimplifiedTaxValue = z.infer<typeof simplifiedTaxValueSchema>

let cached: Rule<SimplifiedTaxValue> | undefined
export function loadSimplifiedTaxRule(): Rule<SimplifiedTaxValue> {
  cached ??= ruleSchema(simplifiedTaxValueSchema).parse(data)
  return cached
}
