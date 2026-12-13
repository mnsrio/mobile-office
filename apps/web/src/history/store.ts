import type { PayrollInput, PayrollResult } from '@mobil-office/core'

export interface HistoryEntry {
  tool: 'payroll'
  input: PayrollInput
  result: PayrollResult
  /** ISO vaxt */
  at: string
}

const KEY = 'mo.history'
const MAX = 50

export function listEntries(): HistoryEntry[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(v) ? (v as HistoryEntry[]) : []
  } catch {
    return []
  }
}

export function addEntry(e: HistoryEntry): void {
  localStorage.setItem(KEY, JSON.stringify([e, ...listEntries()].slice(0, MAX)))
}

export function clearAll(): void {
  localStorage.removeItem(KEY)
}
