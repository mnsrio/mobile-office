import { formatManat } from '@mobil-office/core'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import type { Lang } from '@/state/prefs'
import type { HistoryEntry } from './store'

export function HistoryList({ entries, onClear }: { entries: HistoryEntry[]; onClear: () => void }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  if (!entries.length) return null
  return (
    <section aria-label={t('history.title')} className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">{t('history.title')}</h3>
        <Button size="sm" variant="outline" onClick={() => window.confirm(t('history.confirmClear')) && onClear()}>
          {t('history.clear')}
        </Button>
      </div>
      <ul className="divide-y text-sm">
        {entries.map((e) => (
          <li key={e.at} className="flex justify-between gap-4 py-1">
            <span className="text-muted-foreground">{e.at.slice(0, 16).replace('T', ' ')}</span>
            <span className="tabular-nums">
              {formatManat(e.result.gross, lang)} ₼ → {formatManat(e.result.net, lang)} ₼
            </span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">{t('history.note')}</p>
    </section>
  )
}
