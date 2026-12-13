import { z } from 'zod'
import leave from '../../data/hr/leave.json'
import { ruleSchema } from './schema'
import type { Rule } from './types'

const days = z.number().int().nonnegative()
export const leaveValueSchema = z.object({
  baseDays: days,
  extendedBaseDays: days,
  seniority: z.array(z.object({ minYears: days, days })),
  referenceMonths: z.number().int().positive(),
  /** Ayın orta illik təqvim günləri × 10 (ƏM 140.3: 30,4) */
  avgMonthDaysTenths: z.number().int().positive(),
})
export type LeaveValue = z.infer<typeof leaveValueSchema>

let cached: Rule<LeaveValue> | undefined
export function loadLeaveRule(): Rule<LeaveValue> {
  cached ??= ruleSchema(leaveValueSchema).parse(leave)
  return cached
}
