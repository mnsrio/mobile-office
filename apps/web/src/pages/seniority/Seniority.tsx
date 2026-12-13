import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { usePrefs } from '@/state/prefs'
import { computeSeniority, initialPeriods, type PeriodRow } from './compute'

export function Seniority() {
  const { t } = useTranslation()
  const { mode } = usePrefs()
  const id = useId()
  const [rows, setRows] = useState<PeriodRow[]>(initialPeriods)
  const set = (i: number, k: keyof PeriodRow, v: string) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, [k]: v } : r)))
  const out = computeSeniority(rows)
  const errs = out.kind === 'fieldErrors' ? out.errors : {}
  const span = (s: { years: number; months: number; days: number }) =>
    [t('seniority.years', { count: s.years }), t('seniority.months', { count: s.months }), t('seniority.days', { count: s.days })].join(' ')

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-lg font-semibold">{t('seniority.title')}</h2>
      <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
        {rows.map((r, i) => (
          <fieldset key={i} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <legend className="sr-only">{t('seniority.period', { n: i + 1 })}</legend>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-${i}-from`}>{t('seniority.from', { n: i + 1 })}</Label>
              <Input
                id={`${id}-${i}-from`}
                type="date"
                value={r.from}
                aria-invalid={!!errs[i]}
                aria-describedby={errs[i] ? `${id}-${i}-err` : undefined}
                onChange={(e) => set(i, 'from', e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-${i}-to`}>{t('seniority.to', { n: i + 1 })}</Label>
              <Input
                id={`${id}-${i}-to`}
                type="date"
                value={r.to}
                aria-invalid={!!errs[i]}
                aria-describedby={errs[i] ? `${id}-${i}-err` : undefined}
                onChange={(e) => set(i, 'to', e.target.value)}
              />
            </div>
            <Button type="button" variant="ghost" disabled={rows.length === 1} onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))}>
              {t('seniority.remove')}
            </Button>
            {errs[i] && <p id={`${id}-${i}-err`} className="text-sm text-destructive sm:col-span-3">{t(errs[i])}</p>}
          </fieldset>
        ))}
        <Button type="button" variant="outline" className="self-start" onClick={() => setRows((rs) => [...rs, { from: '', to: '' }])}>
          {t('seniority.add')}
        </Button>
      </form>
      <p className="text-sm text-muted-foreground">{t('seniority.note')}</p>
      {out.kind === 'ok' && (
        <Card aria-live="polite">
          <CardContent className="flex flex-col gap-3">
            <div>
              <div className="text-sm text-muted-foreground">{t('seniority.total')}</div>
              <div data-testid="seniority-headline" className="text-3xl font-semibold tabular-nums">{span(out.result.total)}</div>
              <div className="text-sm text-muted-foreground">{t('seniority.totalDays', { count: out.result.totalDays })}</div>
            </div>
            {out.result.overlapRemoved && <p className="text-sm">{t('seniority.overlap')}</p>}
            {out.leaveExtra !== undefined && <p className="text-sm">{t('seniority.leaveExtra', { count: out.leaveExtra })}</p>}
            {mode === 'detailed' && (
              <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
                {out.result.periods.map((p) => (
                  <div key={p.from} className="contents">
                    <dt className="tabular-nums">{p.from} – {p.to}</dt>
                    <dd className="tabular-nums">{span(p)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
