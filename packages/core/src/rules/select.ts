import type { Rule, RuleVersion } from './types'

export class RuleNotInForceError extends Error {
  readonly ruleId: string
  readonly date: string
  constructor(ruleId: string, date: string) {
    super(`"${ruleId}" qaydası ${date} tarixində qüvvədə deyil (və ya yüklənməyib)`)
    this.name = 'RuleNotInForceError'
    this.ruleId = ruleId
    this.date = date
  }
}

/** Tarixdə qüvvədə olan versiya. ISO tarixlər sətir kimi müqayisə olunur. */
export function selectVersion<T>(rule: Rule<T>, date: string): RuleVersion<T> {
  let best: RuleVersion<T> | undefined
  for (const v of rule.versions) {
    if (v.effectiveFrom <= date && (!v.effectiveTo || date <= v.effectiveTo)) {
      if (!best || v.effectiveFrom > best.effectiveFrom) best = v
    }
  }
  if (!best) throw new RuleNotInForceError(rule.id, date)
  return best
}
