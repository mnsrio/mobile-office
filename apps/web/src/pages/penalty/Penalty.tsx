import { formatManat } from '@mobil-office/core'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { type Lang, usePrefs } from '@/state/prefs'
import { computePenalty, initialPenalty, type PenaltyForm } from './compute'

type TextKey = 'unpaid' | 'dueDate' | 'paidDate' | 'understated'
type FlagKey = 'auditDetected' | 'monitoring' | 'lateReturn'

export function Penalty() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const { mode } = usePrefs()
  const id = useId()
  const [form, setForm] = useState<PenaltyForm>(initialPenalty)
  const set = <K extends keyof PenaltyForm>(k: K, v: PenaltyForm[K]) => setForm((f) => ({ ...f, [k]: v }))
  const out = computePenalty(form, mode)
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
  const flag = (k: FlagKey) => (
    <label className="flex items-center gap-2 text-sm sm:col-span-2">
      <Checkbox checked={form[k]} onCheckedChange={(v) => set(k, v)} />
      {t(`penalty.${k}`)}
    </label>
  )

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-lg font-semibold">{t('penalty.title')}</h2>
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
        {field('unpaid', t('penalty.unpaid'))}
        <div className="hidden sm:block" />
        {field('dueDate', t('penalty.dueDate'), 'date')}
        {field('paidDate', t('penalty.paidDate'), 'date')}
        {detailed && (
          <>
            {flag('auditDetected')}
            {field('understated', t('penalty.understated'))}
            <div className="hidden sm:block" />
            {flag('monitoring')}
            {flag('lateReturn')}
          </>
        )}
      </form>
      <p className="text-sm text-muted-foreground">{t('penalty.note')}</p>
      {out.kind === 'error' && <p role="alert" className="text-sm text-destructive">{t(out.key)}</p>}
      {out.kind === 'ok' && (
        <Card aria-live="polite">
          <CardContent className="flex flex-col gap-3">
            <div>
              <div className="text-sm text-muted-foreground">{t('penalty.total')}</div>
              <div data-testid="penalty-headline" className="text-3xl font-semibold tabular-nums">{m(out.result.total)}</div>
            </div>
            <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
              <dt>{t('penalty.interest', { count: out.result.days })}</dt>
              <dd className="tabular-nums">{m(out.result.interest)}</dd>
              {out.result.sanction > 0 && (
                <>
                  <dt>{t('penalty.sanction', { rate: out.result.sanctionPermille / 10 })}</dt>
                  <dd className="tabular-nums">{m(out.result.sanction)}</dd>
                </>
              )}
              {out.result.lateReturnFine > 0 && (
                <>
                  <dt>{t('penalty.lateReturnFine')}</dt>
                  <dd className="tabular-nums">{m(out.result.lateReturnFine)}</dd>
                </>
              )}
            </dl>
            {out.result.capped && <p className="text-sm">{t('penalty.capped')}</p>}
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
