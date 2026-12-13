import { z } from 'zod'
import vat from '../../data/finance/vat.json'
import { ruleSchema } from './schema'
import type { Rule } from './types'

export const vatValueSchema = z.object({
  ratePermille: z.number().int().nonnegative(),
  /** VM 155.1: ardıcıl 12 ayda vergi tutulan əməliyyatların həddi, qəpik */
  registrationThreshold: z.number().int().positive(),
})
export type VatValue = z.infer<typeof vatValueSchema>

let cached: Rule<VatValue> | undefined
export function loadVatRule(): Rule<VatValue> {
  cached ??= ruleSchema(vatValueSchema).parse(vat)
  return cached
}
