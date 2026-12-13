import { fillTemplate, loadTemplates } from '@mobil-office/core'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { cn } from '@/lib/utils'
import { type Lang } from '@/state/prefs'
import { initialValues, withComputed } from './compute'

const templates = loadTemplates()
const blockClass = { h: 'text-center font-semibold mt-3', sh: 'font-semibold mt-2', c: 'text-center', p: '', hint: 'text-xs italic text-muted-foreground' }

export function Templates() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const id = useId()
  const [tplId, setTplId] = useState(templates[0]!.id)
  const tpl = templates.find((x) => x.id === tplId)!
  const [values, setValues] = useState(() => initialValues(tpl))
  const choose = (next: string) => {
    setTplId(next)
    setValues(initialValues(templates.find((x) => x.id === next)!))
  }
  const blocks = fillTemplate(tpl, withComputed(tpl, values))
  const title = tpl.docTitle ?? tpl.title.az.toUpperCase()
  const source = `${tpl.source.law}, ${tpl.source.article}`
  const pdf = async () => {
    const x = await import('@/export')
    x.download(await x.exportDocPdf(title, blocks, source), `${tpl.id}.pdf`)
  }

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-lg font-semibold">{t('templates.title')}</h2>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-tpl`}>{t('templates.document')}</Label>
        <NativeSelect id={`${id}-tpl`} className="w-full" value={tplId} onChange={(e) => choose(e.target.value)}>
          {templates.map((x) => <NativeSelectOption key={x.id} value={x.id}>{x.title[lang]}</NativeSelectOption>)}
        </NativeSelect>
      </div>
      {tpl.presets && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-preset`}>{t('templates.preset')}</Label>
          <NativeSelect
            id={`${id}-preset`}
            className="w-full"
            defaultValue=""
            onChange={(e) => setValues((v) => ({ ...v, ...tpl.presets!.find((p) => p.id === e.target.value)?.values }))}
          >
            <NativeSelectOption value="">—</NativeSelectOption>
            {tpl.presets.map((p) => <NativeSelectOption key={p.id} value={p.id}>{p.label[lang]}</NativeSelectOption>)}
          </NativeSelect>
        </div>
      )}
      <form key={tplId} className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
        {tpl.fields.map((f) => {
          const props = {
            id: `${id}-${f.key}`,
            value: values[f.key] ?? '',
            onChange: (e: { target: { value: string } }) => setValues((v) => ({ ...v, [f.key]: e.target.value })),
          }
          return (
            <div key={f.key} className={cn('flex flex-col gap-1.5', f.type === 'textarea' && 'sm:col-span-2')}>
              <Label htmlFor={props.id}>{f.label[lang]}</Label>
              {f.type === 'textarea' ? (
                <textarea {...props} rows={3} className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30" />
              ) : (
                <Input {...props} type={f.type === 'date' ? 'date' : 'text'} inputMode={f.type === 'number' ? 'numeric' : undefined} autoComplete="off" />
              )}
            </div>
          )
        })}
      </form>
      <p className="text-sm text-muted-foreground">{t('templates.note')}</p>
      <Button type="button" className="self-start" onClick={pdf}>{t('templates.pdf')}</Button>
      <Card>
        <CardContent data-testid="doc-preview" lang="az" className="flex flex-col gap-1 text-sm">
          <div className="text-center font-semibold">{title}</div>
          {blocks.map((b, i) => <p key={i} className={cn('whitespace-pre-line', blockClass[b.s])}>{b.t}</p>)}
          <a className="mt-3 text-xs text-muted-foreground underline" href={tpl.source.url} target="_blank" rel="noreferrer">{source}</a>
        </CardContent>
      </Card>
    </div>
  )
}
