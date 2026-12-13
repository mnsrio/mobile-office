import { formatManat } from '@mobil-office/core'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { type Lang, usePrefs } from '@/state/prefs'
import { computeSick, initialSick, type SickForm } from './compute'

const dmy = (iso: string) => `${iso.slice(8)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`

export function Sick() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const { mode } = usePrefs()
  const id = useId()
  const [form, setForm] = useState<SickForm>(initialSick)
  const set = <K extends keyof SickForm>(k: K, v: SickForm[K]) => setForm((f) => ({ ...f, [k]: v }))
  const out = computeSick(form, mode)
  const errs = out.kind === 'fieldErrors' ? out.errors : {}
  const m = (q: number) => `${formatManat(q, lang)} ₼`
  const detailed = mode === 'detailed'

  const field = (k: Exclude<keyof SickForm, 'sector'>, label: string, type = 'text', inputMode: 'decimal' | 'numeric' = 'decimal') => (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={`${id}-${k}`}>{label}</Label>
      <Input
        id={`${id}-${k}`}
        type={type}
        inputMode={type === 'text' ? inputMode : undefined}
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
      <h2 className="text-lg font-semibold">{t('sick.title')}</h2>
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
        {field('gross', t('sick.gross'))}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-sector`}>{t('payroll.sector')}</Label>
          <NativeSelect id={`${id}-sector`} className="w-full" value={form.sector} onChange={(e) => set('sector', e.target.value as SickForm['sector'])}>
            <NativeSelectOption value="private">{t('payroll.sectorPrivate')}</NativeSelectOption>
            <NativeSelectOption value="public">{t('payroll.sectorPublic')}</NativeSelectOption>
          </NativeSelect>
        </div>
        {field('start', t('sick.start'), 'date')}
        {field('days', t('sick.days'), 'text', 'numeric')}
        {detailed && (
          <>
            {field('salary', t('sick.salary'))}
            {field('excludedDays', t('sick.excludedDays'), 'text', 'numeric')}
          </>
        )}
      </form>
      <p className="text-sm text-muted-foreground">{t('sick.note')}</p>
      {out.kind === 'error' && <p role="alert" className="text-sm text-destructive">{t(out.key)}</p>}
      {out.kind === 'ok' && (
        <Card aria-live="polite">
          <CardContent className="flex flex-col gap-3">
            <div>
              <div className="text-sm text-muted-foreground">{t('sick.amount')}</div>
              <div data-testid="sick-headline" className="text-3xl font-semibold tabular-nums">{m(out.result.amount)}</div>
              {out.result.capped && <p className="text-sm text-muted-foreground">{t('sick.capped', { cap: formatManat(out.result.cap, lang) })}</p>}
            </div>
            <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
              <dt>{t('sick.employer')}</dt>
              <dd className="tabular-nums">{m(out.result.employerAmount)}</dd>
              <dt>{t('sick.fund')}</dt>
              <dd className="tabular-nums">{m(out.result.fundAmount)}</dd>
              <dt>{t('sick.daily')}</dt>
              <dd className="tabular-nums">{m(out.result.daily)}</dd>
              {detailed && (
                <>
                  <dt>{t('sick.earnings', { from: dmy(out.result.periodFrom), to: dmy(out.result.periodTo) })}</dt>
                  <dd className="tabular-nums">{m(out.result.earnings)}</dd>
                  <dt>{t('sick.divisor')}</dt>
                  <dd className="tabular-nums">{out.result.divisorDays}</dd>
                </>
              )}
            </dl>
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
