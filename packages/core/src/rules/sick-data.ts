import { z } from 'zod'
import minPension from '../../data/hr/min-pension.json'
import sick from '../../data/hr/sick-benefit.json'
import { ruleSchema } from './schema'
import type { Rule } from './types'

const n = z.number().int().nonnegative()
export const sickValueSchema = z.object({
  employerDays: n,
  ratePermille: n,
  dsmfMultiple: n,
  quarters: z.number().int().positive(),
  salaryCapMultiple: n,
  pensionCapMultiple: n,
  minInsuredMonths: n,
})
export type SickValue = z.infer<typeof sickValueSchema>

let cached: { sick: Rule<SickValue>; minPension: Rule<{ amount: number }> } | undefined
export function loadSickRules() {
  cached ??= {
    sick: ruleSchema(sickValueSchema).parse(sick),
    minPension: ruleSchema(z.object({ amount: n })).parse(minPension),
  }
  return cached
}
