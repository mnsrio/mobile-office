import { z } from 'zod'
import dismissal from '../../data/templates/dismissal-order.json'
import contract from '../../data/templates/employment-contract.json'
import hire from '../../data/templates/hire-order.json'
import leave from '../../data/templates/leave-order.json'
import { sourceSchema } from '../rules/schema'

const label = z.object({ az: z.string(), ru: z.string() })
export const templateSchema = z.object({
  id: z.string(),
  title: label,
  docTitle: z.string().optional(),
  source: sourceSchema,
  fields: z.array(
    z.object({
      key: z.string(),
      type: z.enum(['text', 'textarea', 'date', 'number']),
      label,
      default: z.string().optional(),
    }),
  ),
  presets: z.array(z.object({ id: z.string(), label, values: z.record(z.string(), z.string()) })).optional(),
  /** Elektron informasiya sistemi (ƏM 49) üçün kopyalanacaq məlumatlar, formadakı ardıcıllıqla */
  portal: z
    .object({ title: z.string(), url: z.string().url(), source: sourceSchema, items: z.array(z.object({ label: z.string(), value: z.string() })) })
    .optional(),
  /** s: h — başlıq, sh — alt başlıq, c — mərkəzdə, p — mətn, hint — boşluğun izahı */
  body: z.array(z.object({ s: z.enum(['h', 'sh', 'c', 'p', 'hint']), t: z.string() })),
})
export type DocTemplate = z.infer<typeof templateSchema>
export type DocBlock = DocTemplate['body'][number]

let cached: DocTemplate[] | undefined
export function loadTemplates(): DocTemplate[] {
  cached ??= [contract, hire, leave, dismissal].map((t) => templateSchema.parse(t))
  return cached
}

const BLANK = '____________'
const dmy = (iso: string) => (/^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso.split('-').reverse().join('.') : iso)

const fill = (text: string, tpl: DocTemplate, values: Record<string, string>, blank: string) => {
  const types = Object.fromEntries(tpl.fields.map((f) => [f.key, f.type]))
  return text.replace(/\{\{(\w+)\}\}/g, (_, k: string) => {
    const v = values[k]?.trim()
    if (!v) return blank
    return types[k] === 'date' ? dmy(v) : v
  })
}

/** Portal sətirləri: sahələrdən doldurulur; hər yer tutanı boş qalan sətrin dəyəri boşdur. */
export function portalItems(tpl: DocTemplate, values: Record<string, string>): { label: string; value: string }[] {
  return (tpl.portal?.items ?? []).map((i) => {
    const keys = [...i.value.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]!)
    const any = keys.some((k) => values[k]?.trim())
    return { label: i.label, value: any ? fill(i.value, tpl, values, '').trim() : '' }
  })
}

/** Yer tutanları dəyərlərlə əvəz edir; boş sahə çap üçün xətt kimi qalır. Tarixlər GG.AA.İİİİ formatında. */
export function fillTemplate(tpl: DocTemplate, values: Record<string, string>): DocBlock[] {
  return tpl.body.map((b) => ({ s: b.s, t: fill(b.t, tpl, values, BLANK) }))
}
