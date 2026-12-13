import { z } from 'zod'
import workCalendar from '../../data/calendar/work-calendar.json'
import { ruleSchema } from './schema'
import type { Rule } from './types'

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
export const calendarValueSchema = z.object({
  weekLengthDays: z.literal(5),
  dayHours: z.number().int().positive(),
  shortenedByHours: z.number().int().nonnegative(),
  nonWorkingDays: z.array(
    z.object({
      date: isoDate,
      kind: z.enum(['holiday', 'mourning']),
      label: z.object({ az: z.string().min(1), ru: z.string().min(1) }),
    }),
  ),
  /** Bayram həftə sonuna düşdüyü üçün keçirilmiş istirahət günləri (ƏM 105.5–105.6), rəsmi təqvimdən. */
  restDays: z.array(isoDate),
})
export type CalendarValue = z.infer<typeof calendarValueSchema>

let cached: Rule<CalendarValue> | undefined
export function loadCalendarRule(): Rule<CalendarValue> {
  cached ??= ruleSchema(calendarValueSchema).parse(workCalendar)
  return cached
}
