import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, buttonVariants } from '@/components/ui/button'
import { type Lang, type Mode, usePrefs } from '@/state/prefs'

export function Layout({ children, page = 'payroll' }: { children: ReactNode; page?: string }) {
  const { t } = useTranslation()
  const { lang, mode, setLang, setMode } = usePrefs()
  return (
    <div className="mx-auto flex min-h-svh max-w-3xl flex-col gap-6 p-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{t('app.title')}</h1>
        <div className="flex flex-wrap gap-4">
          <div role="group" aria-label={t('mode.label')} className="flex gap-1">
            {(['simple', 'detailed'] as Mode[]).map((m) => (
              <Button key={m} size="sm" variant={mode === m ? 'default' : 'outline'} aria-pressed={mode === m} onClick={() => setMode(m)}>
                {t(`mode.${m}`)}
              </Button>
            ))}
          </div>
          <div role="group" aria-label={t('lang.label')} className="flex gap-1">
            {(['az', 'ru'] as Lang[]).map((l) => (
              <Button key={l} size="sm" variant={lang === l ? 'default' : 'outline'} aria-pressed={lang === l} onClick={() => setLang(l)}>
                {l.toUpperCase()}
              </Button>
            ))}
          </div>
        </div>
      </header>
      <nav aria-label={t('nav.label')} className="flex flex-wrap gap-1 border-b pb-2">
        {(['payroll', 'vacation', 'sick', 'severance', 'seniority', 'templates', 'calendar', 'vat', 'simplified', 'penalty', 'currency', 'invoice', 'words'] as const).map((p) => (
          <a
            key={p}
            href={`#/${p}`}
            aria-current={page === p ? 'page' : undefined}
            className={buttonVariants({ size: 'sm', variant: page === p ? 'secondary' : 'ghost' })}
          >
            {t(`nav.${p}`)}
          </a>
        ))}
      </nav>
      <main className="flex-1">{children}</main>
      <footer className="border-t pt-3 text-sm text-muted-foreground">{t('disclaimer')}</footer>
    </div>
  )
}
