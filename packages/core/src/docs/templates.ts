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

/** Yer tutanları dəyərlərlə əvəz edir; boş sahə çap üçün xətt kimi qalır. Tarixlər GG.AA.İİİİ formatında. */
export function fillTemplate(tpl: DocTemplate, values: Record<string, string>): DocBlock[] {
  const types = Object.fromEntries(tpl.fields.map((f) => [f.key, f.type]))
  return tpl.body.map((b) => ({
    s: b.s,
    t: b.t.replace(/\{\{(\w+)\}\}/g, (_, k: string) => {
      const v = values[k]?.trim()
      if (!v) return BLANK
      return types[k] === 'date' ? dmy(v) : v
    }),
  }))
}
