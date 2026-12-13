import { z } from 'zod'
import severance from '../../data/hr/severance.json'
import { ruleSchema } from './schema'
import type { Rule } from './types'

const tier = z.array(z.object({ minYears: z.number().int().nonnegative(), permille: z.number().int().nonnegative() }))
export const severanceValueSchema = z.object({
  bySeniority: z.object({ liquidation: tier, redundancy: tier }),
  fixed: z.object({
    conditionsChanged: z.number().int(),
    longIllness: z.number().int(),
    military: z.number().int(),
    ownerChange: z.number().int(),
    death: z.number().int(),
  }),
  noticeWeeks: z.array(z.object({ minYears: z.number().int().nonnegative(), weeks: z.number().int().positive() })),
  noticeInLieu: tier,
})
export type SeveranceValue = z.infer<typeof severanceValueSchema>

let cached: Rule<SeveranceValue> | undefined
export function loadSeveranceRule(): Rule<SeveranceValue> {
  cached ??= ruleSchema(severanceValueSchema).parse(severance)
  return cached
}
