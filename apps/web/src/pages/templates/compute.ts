import { type DocTemplate, leaveEndDate, leaveReturnDate, RuleNotInForceError } from '@mobil-office/core'
import { dec } from '@/lib/parse'

export const initialValues = (tpl: DocTemplate): Record<string, string> =>
  Object.fromEntries(tpl.fields.map((f) => [f.key, f.default ?? '']))

/** Məzuniyyət əmrində son gün və işə çıxma tarixi boşdursa təqvimə görə hesablanır (ƏM 114.6, 138.1). */
export function withComputed(tpl: DocTemplate, values: Record<string, string>): Record<string, string> {
  if (tpl.id !== 'leave-order' || !values.startDate) return values
  const days = dec(values.days ?? '', 0)
  if (!days) return values
  try {
    const endDate = values.endDate || leaveEndDate(values.startDate, days).end
    return { ...values, endDate, returnDate: values.returnDate || leaveReturnDate(endDate) }
  } catch (e) {
    if (e instanceof RuleNotInForceError || e instanceof RangeError) return values
    throw e
  }
}
