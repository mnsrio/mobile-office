import { invoiceTotals, RuleNotInForceError } from '@mobil-office/core'
import { dec, money } from '@/lib/parse'

export interface InvoiceRow {
  description: string
  qty: string
  unit: string
  price: string
}
export interface InvoiceForm {
  number: string
  date: string
  dueDate: string
  seller: string
  buyer: string
  withVat: boolean
  rows: InvoiceRow[]
}

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export const emptyRow = (): InvoiceRow => ({ description: '', qty: '1', unit: 'ədəd', price: '' })
const SELLER = 'mobil-office:invoice-seller'
export const initialInvoice = (): InvoiceForm => ({
  number: '',
  date: today(),
  dueDate: '',
  seller: localStorage.getItem(SELLER) ?? '',
  buyer: '',
  withVat: true,
  rows: [emptyRow()],
})
/** Satıcı rekvizitləri hər fakturada eynidir — yalnız bu brauzerdə saxlanılır */
export const rememberSeller = (s: string) => localStorage.setItem(SELLER, s)

/** Sətir indeksi → sahə → xəta açarı */
export type InvoiceErrors = Record<number, Partial<Record<'qty' | 'price', string>>>
export type InvoiceOutcome =
  | { kind: 'empty' }
  | { kind: 'fieldErrors'; errors: InvoiceErrors }
  | { kind: 'error'; key: 'errors.ruleNotInForce' | 'errors.dateRequired' }
  | { kind: 'ok'; rows: InvoiceRow[]; result: ReturnType<typeof invoiceTotals> }

export function computeInvoice(form: InvoiceForm): InvoiceOutcome {
  const rows = form.rows.filter((r) => r.description.trim() || r.price.trim())
  if (rows.length === 0) return { kind: 'empty' }
  const errors: InvoiceErrors = {}
  const lines = rows.map((r) => {
    const qty = dec(r.qty, 3)
    const price = money(r.price)
    const i = form.rows.indexOf(r)
    if (qty === undefined || Number.isNaN(qty)) (errors[i] ??= {}).qty = 'errors.invalid'
    if (Number.isNaN(price)) (errors[i] ??= {}).price = 'errors.amount'
    return { qtyMilli: Math.round((qty ?? 0) * 1000), price }
  })
  if (Object.keys(errors).length) return { kind: 'fieldErrors', errors }
  if (!form.date) return { kind: 'error', key: 'errors.dateRequired' }
  try {
    return { kind: 'ok', rows, result: invoiceTotals({ date: form.date, lines, withVat: form.withVat }) }
  } catch (e) {
    if (e instanceof RuleNotInForceError) return { kind: 'error', key: 'errors.ruleNotInForce' }
    throw e
  }
}
