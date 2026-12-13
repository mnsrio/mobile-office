import { amountInWords, formatManat } from '@mobil-office/core'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { money } from '@/lib/parse'
import { type Lang } from '@/state/prefs'
import { computeInvoice, emptyRow, type InvoiceForm, type InvoiceRow, initialInvoice, rememberSeller } from './compute'

const area = 'w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30'
const dmy = (d: string) => d.split('-').reverse().join('.')

export function Invoice() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const id = useId()
  const [form, setForm] = useState<InvoiceForm>(initialInvoice)
  const set = <K extends keyof InvoiceForm>(k: K, v: InvoiceForm[K]) => setForm((f) => ({ ...f, [k]: v }))
  const setRow = (i: number, k: keyof InvoiceRow, v: string) => setForm((f) => ({ ...f, rows: f.rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)) }))
  const out = computeInvoice(form)
  const errs = out.kind === 'fieldErrors' ? out.errors : {}
  const m = (q: number) => `${formatManat(q, lang)} ₼`

  const text = (k: 'number' | 'date' | 'dueDate', type = 'text') => (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={`${id}-${k}`}>{t(`invoice.${k}`)}</Label>
      <Input id={`${id}-${k}`} type={type} autoComplete="off" value={form[k]} onChange={(e) => set(k, e.target.value)} />
    </div>
  )
  const party = (k: 'seller' | 'buyer') => (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={`${id}-${k}`}>{t(`invoice.${k}`)}</Label>
      <textarea
        id={`${id}-${k}`}
        rows={4}
        className={area}
        placeholder={t('invoice.partyHint')}
        value={form[k]}
        onChange={(e) => {
          set(k, e.target.value)
          if (k === 'seller') rememberSeller(e.target.value)
        }}
      />
    </div>
  )

  const pdf = async () => {
    if (out.kind !== 'ok') return
    const r = out.result
    const x = await import('@/export')
    const title = `${t('invoice.docTitle')} № ${form.number || '____'}`
    const blob = await x.exportInvoicePdf({
      title,
      meta: [
        [t('invoice.date'), form.date ? dmy(form.date) : ''],
        ...(form.dueDate ? [[t('invoice.dueDate'), dmy(form.dueDate)] as [string, string]] : []),
      ],
      parties: [[t('invoice.seller'), form.seller], [t('invoice.buyer'), form.buyer]],
      head: ['№', t('invoice.description'), t('invoice.qty'), t('invoice.unit'), t('invoice.price'), t('invoice.amount')],
      rows: out.rows.map((row, i) => [String(i + 1), row.description, row.qty, row.unit, m(money(row.price)), m(r.amounts[i]!)]),
      totals: [
        [t('invoice.subtotal'), m(r.subtotal)],
        ...(form.withVat ? [[t('invoice.vat', { rate: r.ratePermille! / 10 }), m(r.vat)] as [string, string]] : []),
        [t('invoice.total'), m(r.total)],
      ],
      inWords: `${t('words.inWords')}: ${amountInWords(r.total, lang)}`,
      note: t('invoice.note'),
    })
    x.download(blob, `faktura-${form.number || form.date}.pdf`)
  }

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-lg font-semibold">{t('invoice.title')}</h2>
      <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
        <div className="grid gap-4 sm:grid-cols-3">
          {text('number')}
          {text('date', 'date')}
          {text('dueDate', 'date')}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {party('seller')}
          {party('buyer')}
        </div>
        {form.rows.map((r, i) => {
          const e = errs[i] ?? {}
          const cell = (k: keyof InvoiceRow, mode?: 'decimal') => (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-${i}-${k}`}>{t(`invoice.${k}`)} ({i + 1})</Label>
              <Input
                id={`${id}-${i}-${k}`}
                inputMode={mode}
                autoComplete="off"
                value={r[k]}
                aria-invalid={!!e[k as 'qty']}
                aria-describedby={e[k as 'qty'] ? `${id}-${i}-${k}-err` : undefined}
                onChange={(ev) => setRow(i, k, ev.target.value)}
              />
              {e[k as 'qty'] && <p id={`${id}-${i}-${k}-err`} className="text-sm text-destructive">{t(e[k as 'qty']!)}</p>}
            </div>
          )
          return (
            <fieldset key={i} className="grid items-start gap-3 border-b pb-3 sm:grid-cols-[2fr_1fr_1fr_1fr_auto]">
              <legend className="sr-only">{t('invoice.line', { n: i + 1 })}</legend>
              {cell('description')}
              {cell('qty', 'decimal')}
              {cell('unit')}
              {cell('price', 'decimal')}
              <Button type="button" variant="ghost" className="sm:mt-6" disabled={form.rows.length === 1} onClick={() => set('rows', form.rows.filter((_, j) => j !== i))}>
                {t('invoice.remove')}
              </Button>
            </fieldset>
          )
        })}
        <Button type="button" variant="outline" className="self-start" onClick={() => set('rows', [...form.rows, emptyRow()])}>{t('invoice.add')}</Button>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={form.withVat} onCheckedChange={(v) => set('withVat', v)} />
          {t('invoice.withVat')}
        </label>
      </form>
      <p className="text-sm text-muted-foreground">{t('invoice.note')}</p>
      {out.kind === 'error' && <p role="alert" className="text-sm text-destructive">{t(out.key)}</p>}
      {out.kind === 'ok' && (
        <Card aria-live="polite">
          <CardContent className="flex flex-col gap-3">
            <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
              <dt>{t('invoice.subtotal')}</dt>
              <dd className="tabular-nums">{m(out.result.subtotal)}</dd>
              {form.withVat && (
                <>
                  <dt>{t('invoice.vat', { rate: out.result.ratePermille! / 10 })}</dt>
                  <dd className="tabular-nums">{m(out.result.vat)}</dd>
                </>
              )}
              <dt className="font-semibold">{t('invoice.total')}</dt>
              <dd data-testid="invoice-total" className="text-xl font-semibold tabular-nums">{m(out.result.total)}</dd>
            </dl>
            <p className="text-sm">{t('words.inWords')}: {amountInWords(out.result.total, lang)}</p>
            <Button type="button" className="self-start" onClick={pdf}>{t('templates.pdf')}</Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
