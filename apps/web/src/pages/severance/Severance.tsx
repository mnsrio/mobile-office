import { formatManat } from '@mobil-office/core'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { type Lang, usePrefs } from '@/state/prefs'
import { computeSeverance, initialSeverance, reasons, type SeveranceForm } from './compute'

type TextKey = Exclude<keyof SeveranceForm, 'reason' | 'noticeInLieu'>

export function Severance() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const { mode } = usePrefs()
  const id = useId()
  const [form, setForm] = useState<SeveranceForm>(initialSeverance)
  const set = <K extends keyof SeveranceForm>(k: K, v: SeveranceForm[K]) => setForm((f) => ({ ...f, [k]: v }))
  const out = computeSeverance(form, mode)
  const errs = out.kind === 'fieldErrors' ? out.errors : {}
  const m = (q: number) => `${formatManat(q, lang)} ₼`
  const detailed = mode === 'detailed'

  const field = (k: TextKey, label: string, type = 'text', inputMode: 'decimal' | 'numeric' = 'decimal') => (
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
      <h2 className="text-lg font-semibold">{t('severance.title')}</h2>
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor={`${id}-reason`}>{t('severance.reason')}</Label>
          <NativeSelect id={`${id}-reason`} className="w-full" value={form.reason} onChange={(e) => set('reason', e.target.value as SeveranceForm['reason'])}>
            {reasons.map((r) => <NativeSelectOption key={r} value={r}>{t(`severance.reasons.${r}`)}</NativeSelectOption>)}
          </NativeSelect>
        </div>
        {field('avgMonthly', t('severance.avgMonthly'))}
        {field('seniority', t('severance.seniority'), 'text', 'numeric')}
        {field('unusedDays', t('severance.unusedDays'), 'text', 'numeric')}
        {field('date', t('severance.date'), 'date')}
        {detailed && (
          <>
            {field('leaveEarnings', t('severance.leaveEarnings'))}
            {field('leaveMonths', t('vacation.months'), 'text', 'numeric')}
          </>
        )}
        {form.reason === 'redundancy' && (
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <Checkbox checked={form.noticeInLieu} onCheckedChange={(v) => set('noticeInLieu', v)} />
            {t('severance.noticeInLieu')}
          </label>
        )}
      </form>
      <p className="text-sm text-muted-foreground">{t('severance.note')}</p>
      {out.kind === 'error' && <p role="alert" className="text-sm text-destructive">{t(out.key)}</p>}
      {out.kind === 'ok' && (
        <Card aria-live="polite">
          <CardContent className="flex flex-col gap-3">
            <div>
              <div className="text-sm text-muted-foreground">{t('severance.total')}</div>
              <div data-testid="severance-headline" className="text-3xl font-semibold tabular-nums">{m(out.result.total)}</div>
            </div>
            <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
              <dt>{t('severance.severance', { x: String(out.result.multiplierPermille / 1000).replace('.', ',') })}</dt>
              <dd className="tabular-nums">{m(out.result.severance)}</dd>
              {out.result.noticeInLieu > 0 && (
                <>
                  <dt>{t('severance.inLieu')}</dt>
                  <dd className="tabular-nums">{m(out.result.noticeInLieu)}</dd>
                </>
              )}
              {out.result.unusedLeave > 0 && (
                <>
                  <dt>{t('severance.unusedLeave')}</dt>
                  <dd className="tabular-nums">{m(out.result.unusedLeave)}</dd>
                </>
              )}
            </dl>
            {out.result.noticeWeeks !== undefined && !form.noticeInLieu && (
              <p className="text-sm text-muted-foreground">{t('severance.noticeWeeks', { count: out.result.noticeWeeks })}</p>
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
