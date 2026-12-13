import { formatManat } from '@mobil-office/core'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { type Lang, usePrefs } from '@/state/prefs'
import { computeSimplified, initialSimplified, type SimplifiedForm } from './compute'

type TextKey = Exclude<keyof SimplifiedForm, 'category'>

export function Simplified() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const { mode } = usePrefs()
  const id = useId()
  const [form, setForm] = useState<SimplifiedForm>(initialSimplified)
  const set = <K extends keyof SimplifiedForm>(k: K, v: SimplifiedForm[K]) => setForm((f) => ({ ...f, [k]: v }))
  const out = computeSimplified(form, mode)
  const errs = out.kind === 'fieldErrors' ? out.errors : {}
  const m = (q: number) => `${formatManat(q, lang)} ₼`
  const pct = (p: number) => String(p / 10).replace('.', ',')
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

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-lg font-semibold">{t('simplified.title')}</h2>
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor={`${id}-category`}>{t('simplified.category')}</Label>
          <NativeSelect id={`${id}-category`} className="w-full" value={form.category} onChange={(e) => set('category', e.target.value as SimplifiedForm['category'])}>
            <NativeSelectOption value="general">{t('simplified.general')}</NativeSelectOption>
            <NativeSelectOption value="tradeCatering">{t('simplified.tradeCatering')}</NativeSelectOption>
          </NativeSelect>
        </div>
        {field('revenue', t(form.category === 'general' ? 'simplified.revenue' : 'simplified.revenueTrade'))}
        {field('date', t('simplified.date'), 'date')}
        {detailed && field('otherIncome', t('simplified.otherIncome'))}
        {detailed && form.category === 'tradeCatering' && field('posServices', t('simplified.posServices'))}
        {detailed && form.category === 'general' && field('last12Months', t('simplified.last12Months'))}
      </form>
      <p className="text-sm text-muted-foreground">{t('simplified.note')}</p>
      {out.kind === 'error' && <p role="alert" className="text-sm text-destructive">{t(out.key)}</p>}
      {out.kind === 'ok' && (
        <Card aria-live="polite">
          <CardContent className="flex flex-col gap-3">
            <div>
              <div className="text-sm text-muted-foreground">{t('simplified.total')}</div>
              <div data-testid="simplified-headline" className="text-3xl font-semibold tabular-nums">{m(out.result.total)}</div>
            </div>
            <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
              <dt>{t('simplified.main', { rate: pct(out.result.ratePermille), base: m(out.result.base) })}</dt>
              <dd className="tabular-nums">{m(out.result.mainTax)}</dd>
              {out.result.posTax > 0 && (
                <>
                  <dt>{t('simplified.pos', { rate: pct(out.result.posPermille) })}</dt>
                  <dd className="tabular-nums">{m(out.result.posTax)}</dd>
                </>
              )}
            </dl>
            {out.result.eligible !== undefined && (
              <p data-testid="simplified-eligible" className="text-sm">
                {t(out.result.eligible ? 'simplified.eligible' : 'simplified.notEligible', { limit: m(out.result.eligibilityThreshold) })}
              </p>
            )}
            {detailed && (
              <a className="text-xs text-muted-foreground underline" href={out.result.source.url} target="_blank" rel="noreferrer">
                {out.result.source.law}, {out.result.source.article}
              </a>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
