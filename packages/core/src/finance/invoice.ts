import { roundHalfUp } from '../money'
import { vat } from './vat'

export interface InvoiceLine {
  /** Miqdar, mində bir dəqiqliklə (1,5 ədəd = 1500) */
  qtyMilli: number
  /** Vahidin qiyməti, qəpik (ƏDV-siz) */
  price: number
}

/** Faktura cəmləri: hər sətir ayrıca yuvarlaqlaşdırılır, ƏDV ƏDV-siz cəmə bir dəfə hesablanır (VM 161.1, 173.1). */
export function invoiceTotals(input: { date: string; lines: InvoiceLine[]; withVat: boolean }) {
  const amounts = input.lines.map((l) => {
    if (!Number.isInteger(l.qtyMilli) || l.qtyMilli < 0 || !Number.isInteger(l.price) || l.price < 0)
      throw new RangeError('Miqdar və qiymət mənfi olmayan olmalıdır')
    return roundHalfUp(l.qtyMilli * l.price, 1000)
  })
  const subtotal = amounts.reduce((a, b) => a + b, 0)
  const v = input.withVat ? vat({ date: input.date, amount: subtotal, direction: 'add' }) : undefined
  return { amounts, subtotal, vat: v?.vat ?? 0, ratePermille: v?.ratePermille, total: subtotal + (v?.vat ?? 0), source: v?.source }
}
