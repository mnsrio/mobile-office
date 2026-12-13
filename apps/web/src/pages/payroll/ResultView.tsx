import { formatManat, type PayrollLine, type PayrollResult } from '@mobil-office/core'
import { useTranslation } from 'react-i18next'
import { Card, CardContent } from '@/components/ui/card'
import type { Lang, Mode } from '@/state/prefs'

interface Props {
  result: PayrollResult
  mode: Mode
  direction: 'gross' | 'net'
  diff: number
  baseSalary: number
}

export function ResultView({ result, mode, direction, diff, baseSalary }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const m = (q: number) => `${formatManat(q, lang)} ₼`
  const employee = result.lines.filter((l) => l.party === 'employee')
  const employer = result.lines.filter((l) => l.party === 'employer')
  const headline = direction === 'gross' ? result.net : baseSalary

  const row = (l: PayrollLine) => (
    <li key={`${l.party}-${l.id}`} className="grid grid-cols-[1fr_auto] gap-x-4 py-1">
      <span>
        {t(`payroll.lines.${l.id}`)}
        {mode === 'detailed' && (
          <span className="block text-xs text-muted-foreground">
            {l.source ? (
              <a className="underline" href={l.source.url} target="_blank" rel="noreferrer">
                {l.source.law}, {l.source.article}
              </a>
            ) : (
              t('payroll.userEntered')
            )}
            {l.parts.length > 1 &&
              ` · ${l.parts.map((p) => `${formatManat(p.from, lang)}–${formatManat(p.to, lang)}: ${p.ratePermille / 10}%`).join('; ')}`}
          </span>
        )}
      </span>
      <span className="tabular-nums">{m(l.amount)}</span>
    </li>
  )

  return (
    <Card data-testid="payroll-result" aria-live="polite">
      <CardContent className="flex flex-col gap-4">
        <div>
          <div className="text-sm text-muted-foreground">{direction === 'gross' ? t('payroll.net') : t('payroll.gross')}</div>
          <div data-testid="headline" className="text-3xl font-semibold tabular-nums">{m(headline)}</div>
          {diff > 0 && <p className="text-sm text-muted-foreground">{t('payroll.diff', { diff: formatManat(diff, lang) })}</p>}
        </div>
        <section>
          <h3 className="font-medium">{t('payroll.deductions')}</h3>
          <ul className="divide-y">{employee.map(row)}</ul>
        </section>
        {mode === 'detailed' && (
          <>
            <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
              <dt>{t('payroll.grossTotal')}</dt>
              <dd className="tabular-nums">{m(result.gross)}</dd>
              <dt className="col-span-2 text-xs text-muted-foreground">
                {t('payroll.grossParts', {
                  salary: formatManat(result.grossParts.salary, lang),
                  overtime: formatManat(result.grossParts.overtime, lang),
                  bonus: formatManat(result.grossParts.bonus, lang),
                })}
              </dt>
              <dt>{t('payroll.taxable')}</dt>
              <dd className="tabular-nums">{m(result.taxableIncome)}</dd>
            </dl>
            <section>
              <h3 className="font-medium">{t('payroll.employerSide')}</h3>
              <ul className="divide-y">{employer.map(row)}</ul>
              <p className="flex justify-between pt-2 font-medium">
                <span>{t('payroll.employerCost')}</span>
                <span className="tabular-nums">{m(result.employerCost)}</span>
              </p>
            </section>
          </>
        )}
      </CardContent>
    </Card>
  )
}
