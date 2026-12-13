import { amountInWords } from '@mobil-office/core'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { money } from '@/lib/parse'

export function Words() {
  const { t } = useTranslation()
  const id = useId()
  const [amount, setAmount] = useState('')
  const [copied, setCopied] = useState<string>()
  const q = amount.trim() ? money(amount) : undefined
  const bad = q !== undefined && (Number.isNaN(q) || q >= 1e14)
  const copy = async (lang: string, text: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(lang)
  }

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-lg font-semibold">{t('words.title')}</h2>
      <div className="flex max-w-xs flex-col gap-1.5">
        <Label htmlFor={`${id}-a`}>{t('words.amount')}</Label>
        <Input
          id={`${id}-a`}
          inputMode="decimal"
          autoComplete="off"
          value={amount}
          aria-invalid={bad}
          aria-describedby={bad ? `${id}-err` : undefined}
          onChange={(e) => {
            setAmount(e.target.value)
            setCopied(undefined)
          }}
        />
        {bad && <p id={`${id}-err`} className="text-sm text-destructive">{t('errors.amount')}</p>}
      </div>
      {q !== undefined && !bad && (
        <Card aria-live="polite">
          <CardContent className="flex flex-col gap-4">
            {(['az', 'ru'] as const).map((lang) => {
              const text = amountInWords(q, lang)
              return (
                <div key={lang} className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">{t(`words.${lang}`)}</p>
                    <p data-testid={`words-${lang}`} className="text-base">{text}</p>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={() => copy(lang, text)}>
                    {copied === lang ? t('templates.copied') : t('templates.copy')}
                  </Button>
                </div>
              )
            })}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
