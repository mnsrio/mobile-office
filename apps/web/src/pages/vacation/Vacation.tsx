import { formatManat } from '@mobil-office/core'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { type Lang, usePrefs } from '@/state/prefs'
import { computeVacation, initialVacation, type VacationForm } from './compute'

const dmy = (iso: string) => `${iso.slice(8)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`

export function Vacation() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const { mode } = usePrefs()
  const id = useId()
  const [form, setForm] = useState<VacationForm>(initialVacation)
  const set = <K extends keyof VacationForm>(k: K, v: VacationForm[K]) => setForm((f) => ({ ...f, [k]: v }))
  const out = computeVacation(form, mode)
  const errs = out.kind === 'fieldErrors' ? out.errors : {}
  const m = (q: number) => `${formatManat(q, lang)} ₼`
  const detailed = mode === 'detailed'

  const field = (k: keyof VacationForm, label: string, type = 'text', inputMode: 'decimal' | 'numeric' = 'decimal') => (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={`${id}-${k}`}>{label}</Label>
      <Input
        id={`${id}-${k}`}
        type={type}
        inputMode={type === 'text' ? inputMode : undefined}
        autoComplete="off"
        value={form[k] as string}
        aria-invalid={!!errs[k]}
        aria-describedby={errs[k] ? `${id}-${k}-err` : undefined}
        onChange={(e) => set(k, e.target.value as never)}
      />
      {errs[k] && <p id={`${id}-${k}-err`} className="text-sm text-destructive">{t(errs[k])}</p>}
    </div>
  )

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-lg font-semibold">{t('vacation.title')}</h2>
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
        {field('salary', t(detailed && form.months.trim() ? 'vacation.earningsTotal' : 'vacation.salary'))}
        {field('days', t('vacation.days'), 'text', 'numeric')}
        {detailed && (
          <>
            {field('months', t('vacation.months'), 'text', 'numeric')}
            {field('start', t('vacation.start'), 'date')}
            {field('seniority', t('vacation.seniority'), 'text', 'numeric')}
            <label className="flex items-center gap-2 self-end text-sm">
              <Checkbox checked={form.extendedBase} onCheckedChange={(v) => set('extendedBase', v)} />
              {t('vacation.extendedBase')}
            </label>
          </>
        )}
      </form>
      {mode === 'simple' && <p className="text-sm text-muted-foreground">{t('vacation.simpleNote')}</p>}
      {out.kind === 'error' && <p role="alert" className="text-sm text-destructive">{t(out.key)}</p>}
      {out.kind === 'ok' && (
        <Card aria-live="polite">
          <CardContent className="flex flex-col gap-3">
            <div>
              <div className="text-sm text-muted-foreground">{t('vacation.amount')}</div>
              <div data-testid="vacation-headline" className="text-3xl font-semibold tabular-nums">{m(out.pay.amount)}</div>
              <p className="text-sm text-muted-foreground">{t('vacation.taxNote')}</p>
            </div>
            <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
              <dt>{t('vacation.monthlyAverage')}</dt>
              <dd className="tabular-nums">{m(out.pay.monthlyAverage)}</dd>
              <dt>{t('vacation.daily')}</dt>
              <dd className="tabular-nums">{m(out.pay.daily)}</dd>
              {out.end && (
                <>
                  <dt>{t('vacation.lastDay')}</dt>
                  <dd className="tabular-nums">{dmy(out.end.end)}</dd>
                </>
              )}
            </dl>
            {out.end && out.end.holidaysInside > 0 && (
              <p className="text-sm text-muted-foreground">{t('vacation.extended', { count: out.end.holidaysInside })}</p>
            )}
            {out.endUnavailable && <p className="text-sm text-muted-foreground">{t('vacation.endUnavailable')}</p>}
            {out.entitlement && (
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span>
                  {t('vacation.entitlement')}: {out.entitlement.base} + {out.entitlement.extra} = {out.entitlement.days} {t('vacation.daysUnit')}
                </span>
                {String(out.entitlement.days) !== form.days && (
                  <Button size="sm" variant="outline" onClick={() => set('days', String(out.entitlement!.days))}>
                    {t('vacation.apply')}
                  </Button>
                )}
              </div>
            )}
            {detailed && (
              <a className="text-xs text-muted-foreground underline" href={out.pay.source.url} target="_blank" rel="noreferrer">
                {out.pay.source.law}, {out.pay.source.article}
              </a>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
