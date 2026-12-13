import { formatManat } from '@mobil-office/core'
import pdfMake from 'pdfmake/build/pdfmake'
import pdfFonts from 'pdfmake/build/vfs_fonts'
import type { Content, TDocumentDefinitions } from 'pdfmake/interfaces'
import * as XLSX from 'xlsx'
import type { HistoryEntry } from '@/history/store'
import type { Lang } from '@/state/prefs'
import { exportRows } from './rows'

pdfMake.addVirtualFileSystem(pdfFonts)

const manat = (n: number, lang: Lang) => `${formatManat(Math.round(n * 100), lang)} ₼`

export function exportPayrollPdf(e: HistoryEntry, lang: Lang): Promise<Blob> {
  const r = exportRows(e, lang)
  const table = (rows: typeof r.employee): Content => ({
    table: {
      widths: ['*', 'auto'],
      body: rows.map((l) => [
        { stack: [l.label, l.url ? { text: l.source, link: l.url, fontSize: 8, color: '#555' } : { text: l.source, fontSize: 8, color: '#555' }] },
        { text: manat(l.amount, lang), alignment: 'right' },
      ]),
    },
    layout: 'lightHorizontalLines',
  })
  const doc: TDocumentDefinitions = {
    info: { title: r.title },
    content: [
      { text: r.title, fontSize: 16, bold: true, margin: [0, 0, 0, 8] },
      { table: { widths: ['*', 'auto'], body: r.head }, layout: 'noBorders', margin: [0, 0, 0, 8] },
      { text: r.t('payroll.deductions'), bold: true },
      table(r.employee),
      { text: `${r.t('payroll.net')}: ${manat(r.net, lang)}`, bold: true, fontSize: 13, margin: [0, 6, 0, 10] },
      { text: r.t('payroll.employerSide'), bold: true },
      table(r.employer),
      { text: `${r.t('payroll.employerCost')}: ${manat(r.employerCost, lang)}`, bold: true, margin: [0, 6, 0, 10] },
      { text: `${r.disclaimer} (${e.at.slice(0, 10)})`, fontSize: 8, color: '#555' },
    ],
    defaultStyle: { fontSize: 10 },
  }
  return pdfMake.createPdf(doc).getBlob()
}

export function exportPayrollXlsx(e: HistoryEntry, lang: Lang): Blob {
  const r = exportRows(e, lang)
  const rows: (string | number)[][] = [
    [r.title],
    ...r.head,
    [],
    [r.t('payroll.deductions'), '₼', '', ''],
    ...r.employee.map((l) => [l.label, l.amount, l.source, l.url]),
    [r.t('payroll.net'), r.net],
    [],
    [r.t('payroll.employerSide'), '₼', '', ''],
    ...r.employer.map((l) => [l.label, l.amount, l.source, l.url]),
    [r.t('payroll.employerCost'), r.employerCost],
    [],
    [r.disclaimer],
  ]
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), 'Payroll')
  const out = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer
  return new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
}

export function download(blob: Blob, name: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  URL.revokeObjectURL(a.href)
}
