import { type CalendarDay, loadCalendarRule, monthCalendar, RuleNotInForceError } from '@mobil-office/core'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { cn } from '@/lib/utils'
import type { Lang } from '@/state/prefs'

const now = new Date()
const years = [...new Set([...loadCalendarRule().versions.map((v) => Number(v.effectiveFrom.slice(0, 4))), now.getFullYear()])].sort()

const tone: Record<CalendarDay['kind'], string> = {
  work: '',
  short: 'underline decoration-dotted',
  weekend: 'text-muted-foreground',
  holiday: 'bg-destructive/15 text-destructive font-medium',
  mourning: 'bg-muted font-medium',
  rest: 'bg-primary/10 text-primary font-medium',
}

export function Calendar() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const id = useId()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)
  let cal: ReturnType<typeof monthCalendar> | null = null
  try {
    cal = monthCalendar(year, month)
  } catch (e) {
    if (!(e instanceof RuleNotInForceError)) throw e
  }
  const weekdays = t('calendar.weekdays').split(',')

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-lg font-semibold">{t('calendar.title')}</h2>
      <div className="flex flex-wrap gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-y`}>{t('calendar.year')}</Label>
          <NativeSelect id={`${id}-y`} value={year} onChange={(e) => setYear(Number(e.target.value))}>
            {years.map((y) => <NativeSelectOption key={y} value={y}>{y}</NativeSelectOption>)}
          </NativeSelect>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-m`}>{t('calendar.month')}</Label>
          <NativeSelect id={`${id}-m`} value={month} onChange={(e) => setMonth(Number(e.target.value))}>
            {Array.from({ length: 12 }, (_, i) => <NativeSelectOption key={i} value={i + 1}>{t('calendar.months').split(',')[i]}</NativeSelectOption>)}
          </NativeSelect>
        </div>
      </div>

      {!cal ? (
        <p role="alert" className="text-sm text-destructive">{t('calendar.notPublished', { year })}</p>
      ) : (
        <>
          <div data-testid="cal-summary" className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
            <span>{t('calendar.workDays')}: <b>{cal.workDays}</b></span>
            <span>{t('calendar.normHours')}: <b>{cal.normHours} {t('calendar.hours')}</b></span>
          </div>
          <table className="w-full table-fixed text-center text-sm">
            <thead>
              <tr>{weekdays.map((w) => <th key={w} scope="col" className="py-1 font-medium text-muted-foreground">{w}</th>)}</tr>
            </thead>
            <tbody>
              {weeks(cal.days).map((week, i) => (
                <tr key={i}>
                  {week.map((d, j) => (
                    <td key={j} className="p-0.5">
                      {d && (
                        <span className={cn('block rounded-md py-1.5', tone[d.kind])} title={t(`calendar.kind.${d.kind}`)}>
                          {Number(d.date.slice(8))}
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="flex flex-col gap-1 text-sm">
            {cal.days.filter((d) => d.labels.length || d.kind === 'rest' || d.kind === 'short').map((d) => (
              <li key={d.date} className="grid grid-cols-[4rem_1fr] gap-2">
                <span className="tabular-nums">{d.date.slice(8)}.{d.date.slice(5, 7)}</span>
                <span>{d.labels.length ? d.labels.map((l) => l[lang]).join(', ') : t(`calendar.kind.${d.kind}`)}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">
            <a className="underline" href={cal.source.url} target="_blank" rel="noreferrer">
              {t('calendar.source')}: {cal.source.law}
            </a>
          </p>
        </>
      )}
    </div>
  )
}

/** Günləri bazar ertəsindən başlayan həftələrə bölür. */
function weeks(days: CalendarDay[]) {
  const cells: (CalendarDay | null)[] = [...Array(days[0]!.weekday - 1).fill(null), ...days]
  return Array.from({ length: Math.ceil(cells.length / 7) }, (_, i) => cells.slice(i * 7, i * 7 + 7))
}
