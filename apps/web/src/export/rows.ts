import { formatManat } from '@mobil-office/core'
import i18n from '@/i18n'
import type { HistoryEntry } from '@/history/store'
import type { Lang } from '@/state/prefs'

/** PDF və xlsx üçün eyni məzmun: [etiket, məbləğ (₼, ədəd), mənbə] sətirləri. */
export function exportRows(e: HistoryEntry, lang: Lang) {
  const t = i18n.getFixedT(lang)
  const { result, input } = e
  const head: [string, string][] = [
    [t('payroll.date'), input.date],
    [t('payroll.sector'), t(input.sector === 'public' ? 'payroll.sectorPublic' : 'payroll.sectorPrivate')],
    [t('payroll.grossTotal'), `${formatManat(result.gross, lang)} ₼`],
    [t('payroll.taxable'), `${formatManat(result.taxableIncome, lang)} ₼`],
  ]
  const line = (party: 'employee' | 'employer') =>
    result.lines
      .filter((l) => l.party === party)
      .map((l) => ({
        label: t(`payroll.lines.${l.id}`),
        amount: l.amount / 100,
        source: l.source ? `${l.source.law}, ${l.source.article}` : t('payroll.userEntered'),
        url: l.source?.url ?? '',
      }))
  return {
    t,
    title: t('payroll.title'),
    head,
    employee: line('employee'),
    employer: line('employer'),
    net: result.net / 100,
    employerCost: result.employerCost / 100,
    disclaimer: t('disclaimer'),
  }
}
