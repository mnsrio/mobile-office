import { roundHalfUp } from '../money'
import { selectVersion } from '../rules/select'
import { loadVatRule } from '../rules/vat-data'

const nonNegInt = (n: number, name: string) => {
  if (!Number.isInteger(n) || n < 0) throw new RangeError(`${name} mənfi olmayan tam ədəd olmalıdır`)
}

/** ƏDV (VM 173.1): "add" — məbləğ ƏDV-siz, üstünə gəlinir; "extract" — məbləğ ƏDV daxil, içindən ayrılır. Qəpiklə, bir dəfə yuvarlaqlaşdırılır. */
export function vat(input: { date: string; amount: number; direction: 'add' | 'extract' }, rule = loadVatRule()) {
  nonNegInt(input.amount, 'Məbləğ')
  const { value, source } = selectVersion(rule, input.date)
  const r = value.ratePermille
  const tax = input.direction === 'add' ? roundHalfUp(input.amount * r, 1000) : roundHalfUp(input.amount * r, 1000 + r)
  const net = input.direction === 'add' ? input.amount : input.amount - tax
  return { net, vat: tax, gross: net + tax, ratePermille: r, source }
}

/** VM 174.1: dövriyyədən hesablanan ƏDV − əvəzləşdirilən ƏDV. Mənfi nəticə — artıq ödənilmiş (əvəzləşdiriləcək) məbləğdir. */
export function vatPayable(input: { date: string; turnover: number; inputVat: number; last12Months?: number }, rule = loadVatRule()) {
  nonNegInt(input.turnover, 'Dövriyyə')
  nonNegInt(input.inputVat, 'Əvəzləşdirilən ƏDV')
  const { value, source } = selectVersion(rule, input.date)
  const outputVat = roundHalfUp(input.turnover * value.ratePermille, 1000)
  return {
    outputVat,
    payable: outputVat - input.inputVat,
    registrationThreshold: value.registrationThreshold,
    mustRegister: input.last12Months === undefined ? undefined : input.last12Months > value.registrationThreshold,
    source,
  }
}
