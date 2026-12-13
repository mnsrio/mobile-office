import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { HistoryList } from '@/history/HistoryList'
import { addEntry, clearAll, type HistoryEntry, listEntries } from '@/history/store'
import { type Lang, usePrefs } from '@/state/prefs'
import { compute, exemptionsFor, initialForm, type PayrollForm } from './compute'
import { ResultView } from './ResultView'

export function Payroll() {
  const { t, i18n } = useTranslation()
  const { mode } = usePrefs()
  const [form, setForm] = useState<PayrollForm>(initialForm)
  const set = <K extends keyof PayrollForm>(k: K, v: PayrollForm[K]) => setForm((f) => ({ ...f, [k]: v }))
  const id = useId()
  const outcome = compute(form, mode)
  const lang = i18n.language as Lang
  const errs = outcome.kind === 'fieldErrors' ? outcome.errors : {}
  /** Sahə xətası: aria atributları + mətn, sahənin altında. */
  const err = (k: keyof PayrollForm) => ({
    attrs: { 'aria-invalid': !!errs[k], 'aria-describedby': errs[k] ? `${id}-${k}-err` : undefined },
    msg: errs[k] && <p id={`${id}-${k}-err`} className="text-sm text-destructive">{t(errs[k])}</p>,
  })
  const [history, setHistory] = useState(listEntries)

  const current = (): HistoryEntry | null =>
    outcome.kind === 'ok' ? { tool: 'payroll', input: outcome.input, result: outcome.result, at: new Date().toISOString() } : null
  const save = () => {
    const e = current()
    if (!e) return
    addEntry(e)
    setHistory(listEntries())
  }
  // pdfmake/xlsx böyükdür: yalnız ixrac zamanı yüklənir
  const exportAs = async (kind: 'pdf' | 'xlsx') => {
    const e = current()
    if (!e) return
    const x = await import('@/export')
    const blob = kind === 'pdf' ? await x.exportPayrollPdf(e, lang) : x.exportPayrollXlsx(e, lang)
    x.download(blob, `mobil-office-${e.input.date}.${kind}`)
  }

  const text = (k: keyof PayrollForm, label: string, inputMode: 'decimal' | 'numeric' = 'decimal') => (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={`${id}-${k}`}>{label}</Label>
      <Input id={`${id}-${k}`} inputMode={inputMode} value={form[k] as string} {...err(k).attrs} onChange={(e) => set(k, e.target.value as never)} />
      {err(k).msg}
    </div>
  )

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-lg font-semibold">{t('payroll.title')}</h2>
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
        <fieldset className="flex gap-4 sm:col-span-2">
          <legend className="mb-1.5 text-sm font-medium">{t('payroll.direction')}</legend>
          {(['gross', 'net'] as const).map((d) => (
            <label key={d} className="flex items-center gap-2 text-sm">
              <input type="radio" name={`${id}-dir`} checked={form.direction === d} onChange={() => set('direction', d)} />
              {t(d === 'gross' ? 'payroll.grossToNet' : 'payroll.netToGross')}
            </label>
          ))}
        </fieldset>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-amount`}>{t(form.direction === 'gross' ? 'payroll.amountGross' : 'payroll.amountNet')}</Label>
          <Input
            id={`${id}-amount`}
            inputMode="decimal"
            autoComplete="off"
            value={form.amount}
            {...err('amount').attrs}
            onChange={(e) => set('amount', e.target.value)}
          />
          {err('amount').msg}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-sector`}>{t('payroll.sector')}</Label>
          <NativeSelect id={`${id}-sector`} className="w-full" value={form.sector} onChange={(e) => set('sector', e.target.value as PayrollForm['sector'])}>
            <NativeSelectOption value="private">{t('payroll.sectorPrivate')}</NativeSelectOption>
            <NativeSelectOption value="public">{t('payroll.sectorPublic')}</NativeSelectOption>
          </NativeSelect>
        </div>

        {mode === 'detailed' && (
          <>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-date`}>{t('payroll.date')}</Label>
              <Input id={`${id}-date`} type="date" value={form.date} {...err('date').attrs} onChange={(e) => set('date', e.target.value)} />
              {err('date').msg}
            </div>
            {text('bonus', t('payroll.bonus'))}
            {text('workedDays', t('payroll.workedDays'), 'numeric')}
            {text('normDays', t('payroll.normDays'), 'numeric')}
            {text('overtimeHours', t('payroll.overtimeHours'))}
            {text('normHours', t('payroll.normHours'))}
            {text('overtimeMultiplier', t('payroll.overtimeMultiplier'))}
            {text('unionFee', t('payroll.unionFee'))}
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <Checkbox checked={form.mainWorkplace} onCheckedChange={(v) => set('mainWorkplace', v)} />
              {t('payroll.mainWorkplace')}
            </label>
            <fieldset className="flex flex-col gap-2 sm:col-span-2" {...err('exemptionCodes').attrs}>
              <legend className="mb-1.5 text-sm font-medium">{t('payroll.exemptions')}</legend>
              {err('exemptionCodes').msg}
              {exemptionsFor(form.date).map((e) => (
                <label key={e.code} className="flex items-start gap-2 text-sm">
                  <Checkbox
                    className="mt-0.5"
                    checked={form.exemptionCodes.includes(e.code)}
                    onCheckedChange={(on) =>
                      set('exemptionCodes', on ? [...form.exemptionCodes, e.code] : form.exemptionCodes.filter((c) => c !== e.code))
                    }
                  />
                  <span>
                    {e.label[lang]} — {e.monthlyReduction / 100} ₼ <span className="text-muted-foreground">(VM {e.code})</span>
                  </span>
                </label>
              ))}
            </fieldset>
          </>
        )}
      </form>

      {mode === 'simple' && <p className="text-sm text-muted-foreground">{t('payroll.simpleNote')}</p>}
      {outcome.kind === 'error' && (
        <p role="alert" className="text-sm text-destructive">
          {t(outcome.key)}
        </p>
      )}
      {outcome.kind === 'ok' && (
        <>
          <ResultView result={outcome.result} mode={mode} direction={form.direction} diff={outcome.diff} baseSalary={outcome.input.baseSalary} />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={save}>{t('history.save')}</Button>
            <Button variant="outline" onClick={() => void exportAs('pdf')}>PDF</Button>
            {mode === 'detailed' && <Button variant="outline" onClick={() => void exportAs('xlsx')}>Excel</Button>}
          </div>
        </>
      )}
      <HistoryList entries={history} onClear={() => { clearAll(); setHistory([]) }} />
    </div>
  )
}
