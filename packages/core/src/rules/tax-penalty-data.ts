import { z } from 'zod'
import data from '../../data/finance/tax-penalty.json'
import { ruleSchema } from './schema'
import type { Rule } from './types'

export const taxPenaltyValueSchema = z.object({
  interestPermillePerDay: z.number().int().nonnegative(),
  understatementPermille: z.number().int().nonnegative(),
  monitoringPermille: z.number().int().nonnegative(),
  /** qəpik */
  lateReturnFine: z.number().int().nonnegative(),
})
export type TaxPenaltyValue = z.infer<typeof taxPenaltyValueSchema>

let cached: Rule<TaxPenaltyValue> | undefined
export function loadTaxPenaltyRule(): Rule<TaxPenaltyValue> {
  cached ??= ruleSchema(taxPenaltyValueSchema).parse(data)
  return cached
}
