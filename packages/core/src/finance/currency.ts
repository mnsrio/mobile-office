import { z } from 'zod'
import { sourceSchema } from '../rules/schema'

export const ratesSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  source: sourceSchema,
  rates: z.array(
    z.object({
      code: z.string().regex(/^[A-Z]{3}$/),
      nominal: z.number().int().positive(),
      name: z.string(),
      /** Nominal vahidin manatla dəyəri, ən çox 4 onluq rəqəm */
      value: z.string().regex(/^\d+(\.\d{1,4})?$/),
    }),
  ),
})
export type CbarRates = z.infer<typeof ratesSchema>

/** "1.8315" → 18315 (manatın on mində biri) */
const tenThousandths = (v: string) => {
  const [i, f = ''] = v.split('.')
  return BigInt(i!) * 10000n + BigInt(f.padEnd(4, '0'))
}

/**
 * Məbləği (valyutanın yüzdə biri ilə, məs. sent/qəpik) bir valyutadan digərinə CBAR rəsmi məzənnəsi ilə çevirir.
 * AZN məzənnə siyahısında yoxdur, 1 sayılır. Nəticə bir dəfə yarımda yuxarı yuvarlaqlaşdırılır.
 */
export function convert(amount: number, from: string, to: string, data: CbarRates): number {
  if (!Number.isSafeInteger(amount) || amount < 0) throw new RangeError('Məbləğ mənfi olmayan tam ədəd olmalıdır')
  const rate = (code: string) => {
    if (code === 'AZN') return { v: 10000n, n: 1n }
    const r = data.rates.find((x) => x.code === code)
    if (!r) throw new RangeError(`Məzənnə yoxdur: ${code}`)
    return { v: tenThousandths(r.value), n: BigInt(r.nominal) }
  }
  const f = rate(from)
  const t = rate(to)
  const num = BigInt(amount) * f.v * t.n
  const den = f.n * t.v
  if (den === 0n) throw new RangeError(`Sıfır məzənnə: ${to}`)
  return Number((2n * num + den) / (2n * den))
}
