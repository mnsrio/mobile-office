import { formatManat } from '@mobil-office/core'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { type Lang, usePrefs } from '@/state/prefs'
import { computeVat, initialVat, type VatForm } from './compute'

type TextKey = Exclude<keyof VatForm, 'direction'>

export function Vat() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const { mode } = usePrefs()
  const id = useId()
  const [form, setForm] = useState<VatForm>(initialVat)
  const set = <K extends keyof VatForm>(k: K, v: VatForm[K]) => setForm((f) => ({ ...f, [k]: v }))
  const out = computeVat(form, mode)
  const errs = out.kind === 'fieldErrors' ? out.errors : {}
  const m = (q: number) => `${formatManat(q, lang)} ₼`
  const detailed = mode === 'detailed'

  const field = (k: TextKey, label: string, type = 'text') => (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={`${id}-${k}`}>{label}</Label>
      <Input
        id={`${id}-${k}`}
        type={type}
        inputMode={type === 'text' ? 'decimal' : undefined}
        autoComplete="off"
        value={form[k]}
        aria-invalid={!!errs[k]}
        aria-describedby={errs[k] ? `${id}-${k}-err` : undefined}
        onChange={(e) => set(k, e.target.value)}
      />
      {errs[k] && <p id={`${id}-${k}-err`} className="text-sm text-destructive">{t(errs[k])}</p>}
    </div>
  )
  const row = (label: string, q: number, bold = false) => (
    <>
      <dt className={bold ? 'font-semibold' : undefined}>{label}</dt>
      <dd className={`tabular-nums ${bold ? 'font-semibold' : ''}`}>{m(q)}</dd>
    </>
  )
  const source = out.kind === 'ok' ? (out.result ?? out.payable)?.source : undefined

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-lg font-semibold">{t('vat.title')}</h2>
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-direction`}>{t('vat.direction')}</Label>
          <NativeSelect id={`${id}-direction`} className="w-full" value={form.direction} onChange={(e) => set('direction', e.target.value as VatForm['direction'])}>
            <NativeSelectOption value="add">{t('vat.add')}</NativeSelectOption>
            <NativeSelectOption value="extract">{t('vat.extract')}</NativeSelectOption>
          </NativeSelect>
        </div>
        {field('amount', t(form.direction === 'add' ? 'vat.amountNet' : 'vat.amountGross'))}
        {field('date', t('vat.date'), 'date')}
        {detailed && (
          <>
            <h3 className="font-medium sm:col-span-2">{t('vat.payableTitle')}</h3>
            {field('turnover', t('vat.turnover'))}
            {field('inputVat', t('vat.inputVat'))}
            {field('last12Months', t('vat.last12Months'))}
          </>
        )}
      </form>
      {out.kind === 'error' && <p role="alert" className="text-sm text-destructive">{t(out.key)}</p>}
      {out.kind === 'ok' && (
        <Card aria-live="polite">
          <CardContent className="flex flex-col gap-3">
            {out.result && (
              <>
                <div>
                  <div className="text-sm text-muted-foreground">{t('vat.vat', { rate: out.result.ratePermille / 10 })}</div>
                  <div data-testid="vat-headline" className="text-3xl font-semibold tabular-nums">{m(out.result.vat)}</div>
                </div>
                <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
                  {row(t('vat.net'), out.result.net)}
                  {row(t('vat.gross'), out.result.gross, true)}
                </dl>
              </>
            )}
            {out.payable && (
              <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
                {row(t('vat.outputVat'), out.payable.outputVat)}
                {row(t(out.payable.payable >= 0 ? 'vat.payable' : 'vat.excess'), Math.abs(out.payable.payable), true)}
              </dl>
            )}
            {out.payable?.mustRegister !== undefined && (
              <p data-testid="vat-register" className="text-sm">
                {t(out.payable.mustRegister ? 'vat.mustRegister' : 'vat.noRegister', { limit: m(out.payable.registrationThreshold) })}
              </p>
            )}
            {detailed && source && (
              <a className="text-xs text-muted-foreground underline" href={source.url} target="_blank" rel="noreferrer">
                {source.law}, {source.article}
              </a>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
