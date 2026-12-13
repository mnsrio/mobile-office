import { calculatePayroll, type PayrollInput } from '@mobil-office/core'
import * as XLSX from 'xlsx'
import { exportPayrollPdf, exportPayrollXlsx } from './index'

const input: PayrollInput = { date: '2026-06-15', sector: 'private', baseSalary: 150000 }
const entry = { tool: 'payroll' as const, input, result: calculatePayroll(input), at: '2026-06-15T10:00:00Z' }

it('pdf is a non-empty application/pdf blob', async () => {
  const blob = await exportPayrollPdf(entry, 'az')
  expect(blob.type).toBe('application/pdf')
  expect(blob.size).toBeGreaterThan(1000)
})

it('xlsx contains the net amount and official source urls', async () => {
  const blob = exportPayrollXlsx(entry, 'az')
  const wb = XLSX.read(new Uint8Array(await blob.arrayBuffer()), { type: 'array' })
  const rows = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[wb.SheetNames[0]!]!, { header: 1 })
  const flat = rows.flat()
  expect(flat).toContain(entry.result.net / 100)
  expect(flat.some((c) => typeof c === 'string' && c.startsWith('https://www.taxes.gov.az/'))).toBe(true)
  expect(flat.some((c) => typeof c === 'string' && c.startsWith('https://e-qanun.az/'))).toBe(true)
})
