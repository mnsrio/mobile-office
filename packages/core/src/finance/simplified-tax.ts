import { roundHalfUp } from '../money'
import { selectVersion } from '../rules/select'
import { loadSimplifiedTaxRule } from '../rules/simplified-tax-data'

export interface SimplifiedTaxInput {
  date: string
  /** general — VM 218.1.1 (2%); tradeCatering — 218.1.2, 200 000 ₼-dan çox ticarət/ictimai iaşə (8%) */
  category: 'general' | 'tradeCatering'
  /** Dövr üzrə ümumi hasilat, qəpik (tradeCatering üçün qiyməti tənzimlənən mallar və POS xidmətləri çıxılmaqla) */
  revenue: number
  /** Satışdankənar gəlirlər, qəpik (ödəmə mənbəyində vergi tutulmuşlar istisna) */
  otherIncome?: number
  /** Yalnız tradeCatering: əhaliyə xidmətlər üzrə POS-terminalla nağdsız ödəmələr, qəpik (6%) */
  posServices?: number
  /** Ardıcıl 12 ayın vergi tutulan əməliyyatları, qəpik — general üçün hüququn yoxlanması */
  last12Months?: number
}

const nonNegInt = (n: number, name: string) => {
  if (!Number.isInteger(n) || n < 0) throw new RangeError(`${name} mənfi olmayan tam ədəd olmalıdır`)
}

/** Sadələşdirilmiş vergi (VM 219.1, 220.1, 220.1-1). Hər dərəcə üzrə hissə ayrıca yuvarlaqlaşdırılır. */
export function simplifiedTax(input: SimplifiedTaxInput, rule = loadSimplifiedTaxRule()) {
  const other = input.otherIncome ?? 0
  const pos = input.category === 'tradeCatering' ? (input.posServices ?? 0) : 0
  nonNegInt(input.revenue, 'Hasilat')
  nonNegInt(other, 'Satışdankənar gəlir')
  nonNegInt(pos, 'POS dövriyyəsi')
  const { value, source } = selectVersion(rule, input.date)
  const ratePermille = input.category === 'general' ? value.generalPermille : value.tradeCateringPermille
  const base = input.revenue + other
  const mainTax = roundHalfUp(base * ratePermille, 1000)
  const posTax = roundHalfUp(pos * value.posServicesPermille, 1000)
  return {
    ratePermille,
    base,
    mainTax,
    posPermille: value.posServicesPermille,
    posTax,
    total: mainTax + posTax,
    eligibilityThreshold: value.eligibilityThreshold,
    /** general: 12 ayın həcmi həddi keçirsə, 218.1.1 üzrə hüquq yoxdur */
    eligible: input.category !== 'general' || input.last12Months === undefined ? undefined : input.last12Months <= value.eligibilityThreshold,
    source,
  }
}
