import { leaveEntitlement, RuleNotInForceError, workExperience } from '@mobil-office/core'

export interface PeriodRow {
  from: string
  /** Boşdursa — bu gün (hazırda işləyir) */
  to: string
}

export const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export const initialPeriods = (): PeriodRow[] => [{ from: '', to: '' }]

/** Sətir indeksi → xəta açarı */
export type PeriodErrors = Record<number, string>
export type SeniorityOutcome =
  | { kind: 'empty' }
  | { kind: 'fieldErrors'; errors: PeriodErrors }
  | { kind: 'ok'; result: ReturnType<typeof workExperience>; leaveExtra?: number }

export function computeSeniority(rows: PeriodRow[], now = today()): SeniorityOutcome {
  const filled = rows.map((r, i) => ({ ...r, i })).filter((r) => r.from !== '' || r.to !== '')
  if (filled.length === 0) return { kind: 'empty' }
  const errors: PeriodErrors = {}
  for (const r of filled) {
    const to = r.to || now
    if (r.from === '') errors[r.i] = 'errors.dateRequired'
    else if (to < r.from) errors[r.i] = 'errors.periodOrder'
  }
  if (Object.keys(errors).length) return { kind: 'fieldErrors', errors }
  const result = workExperience(filled.map((r) => ({ from: r.from, to: r.to || now })))
  let leaveExtra: number | undefined
  try {
    leaveExtra = leaveEntitlement({ date: now, seniorityYears: result.total.years }).extra
  } catch (e) {
    if (!(e instanceof RuleNotInForceError)) throw e
  }
  return { kind: 'ok', result, leaveExtra }
}
