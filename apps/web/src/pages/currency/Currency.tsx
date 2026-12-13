import { type CbarRates, formatManat, ratesSchema } from '@mobil-office/core'
import { useEffect, useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { type Lang } from '@/state/prefs'
import { ageDays, computeCurrency, type CurrencyForm, formatUnit, initialCurrency } from './compute'

export function Currency() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const id = useId()
  const [data, setData] = useState<CbarRates | 'error'>()
  const [form, setForm] = useState<CurrencyForm>(initialCurrency)
  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}rates.json`, { cache: 'no-cache' })
      .then((r) => r.json())
      .then((j) => setData(ratesSchema.parse(j)))
      .catch(() => setData('error'))
  }, [])

  if (data === undefined) return <p>{t('currency.loading')}</p>
  if (data === 'error') return <p role="alert" className="text-sm text-destructive">{t('currency.loadError')}</p>

  const out = computeCurrency(form, data)
  const err = out.kind === 'fieldErrors' ? out.errors.amount : undefined
  const fmt = (n: number) => formatManat(n, lang)
  const codes = ['AZN', ...data.rates.map((r) => r.code)]
  const name = (c: string) => (c === 'AZN' ? t('currency.azn') : data.rates.find((r) => r.code === c)!.name)
  const select = (k: 'from' | 'to') => (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={`${id}-${k}`}>{t(`currency.${k}`)}</Label>
      <NativeSelect id={`${id}-${k}`} className="w-full" value={form[k]} onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))}>
        {codes.map((c) => <NativeSelectOption key={c} value={c}>{c} — {name(c)}</NativeSelectOption>)}
      </NativeSelect>
    </div>
  )
  const old = ageDays(data.date) > 4

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-lg font-semibold">{t('currency.title')}</h2>
      <form className="grid gap-4 sm:grid-cols-[1fr_1fr_auto_1fr] sm:items-end" onSubmit={(e) => e.preventDefault()}>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-amount`}>{t('currency.amount')}</Label>
          <Input
            id={`${id}-amount`}
            inputMode="decimal"
            autoComplete="off"
            value={form.amount}
            aria-invalid={!!err}
            aria-describedby={err ? `${id}-amount-err` : undefined}
            onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
          />
          {err && <p id={`${id}-amount-err`} className="text-sm text-destructive">{t(err)}</p>}
        </div>
        {select('from')}
        <Button type="button" variant="outline" aria-label={t('currency.swap')} onClick={() => setForm((f) => ({ ...f, from: f.to, to: f.from }))}>⇄</Button>
        {select('to')}
      </form>
      <p className={old ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'}>
        {t(old ? 'currency.old' : 'currency.asOf', { date: data.date.split('-').reverse().join('.') })}
      </p>
      {out.kind === 'ok' && (
        <Card aria-live="polite">
          <CardContent className="flex flex-col gap-2">
            <div data-testid="currency-headline" className="text-3xl font-semibold tabular-nums">{fmt(out.result)} {form.to}</div>
            <div className="text-sm text-muted-foreground tabular-nums">1 {form.from} = {formatUnit(out.unit)} {form.to}</div>
            <a className="text-xs text-muted-foreground underline" href={data.source.url} target="_blank" rel="noreferrer">
              {data.source.law}, {data.source.article}
            </a>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
