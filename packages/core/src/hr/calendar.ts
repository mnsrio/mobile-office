import { loadCalendarRule } from '../rules/calendar-data'
import { selectVersion } from '../rules/select'
import type { Source } from '../rules/types'

export type DayKind = 'work' | 'short' | 'weekend' | 'holiday' | 'mourning' | 'rest'
export interface CalendarDay {
  date: string
  /** 1 = bazar ertəsi … 7 = bazar */
  weekday: number
  kind: DayKind
  labels: { az: string; ru: string }[]
}
export interface MonthCalendar {
  year: number
  month: number
  days: CalendarDay[]
  workDays: number
  /** 40 saatlıq beşgünlük iş həftəsi üzrə aylıq iş vaxtı norması, saat */
  normHours: number
  source: Source
}

const iso = (d: Date) => d.toISOString().slice(0, 10)

/** Ayın istehsalat təqvimi. Dərc olunmamış il üçün RuleNotInForceError atır. */
export function monthCalendar(year: number, month: number, rule = loadCalendarRule()): MonthCalendar {
  const first = `${year}-${String(month).padStart(2, '0')}-01`
  const { value, source } = selectVersion(rule, first)
  const holidays = new Set(value.nonWorkingDays.map((d) => d.date))
  const days: CalendarDay[] = []
  for (let d = new Date(`${first}T00:00:00Z`); d.getUTCMonth() === month - 1; d.setUTCDate(d.getUTCDate() + 1)) {
    const date = iso(d)
    const weekday = d.getUTCDay() || 7
    const entries = value.nonWorkingDays.filter((h) => h.date === date)
    const next = iso(new Date(d.getTime() + 86_400_000))
    let kind: DayKind
    if (entries.length) kind = entries[0]!.kind
    else if (value.restDays.includes(date)) kind = 'rest'
    else if (weekday > value.weekLengthDays) kind = 'weekend'
    // ƏM 108.1: bayram və hüzn günündən bilavasitə əvvəlki iş günü 1 saat qısadır
    else kind = holidays.has(next) ? 'short' : 'work'
    days.push({ date, weekday, kind, labels: entries.map((e) => e.label) })
  }
  const work = days.filter((d) => d.kind === 'work' || d.kind === 'short')
  const short = work.filter((d) => d.kind === 'short').length
  return { year, month, days, workDays: work.length, normHours: work.length * value.dayHours - short * value.shortenedByHours, source }
}
