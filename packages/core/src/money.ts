/** Pul hər yerdə tam ədəd qəpikdir. */
export type Qepik = number

const AMOUNT = /^(\d+)(?:[.,](\d{1,2}))?$/

/** "1 500,50", "1500.5", "1500" → qəpik. Boş, mənfi, 2-dən çox onluq, qeyri-rəqəm → RangeError. */
export function toQepik(manat: string): Qepik {
  const m = AMOUNT.exec(manat.replace(/[\s ]/g, ''))
  if (!m) throw new RangeError(`Yanlış məbləğ: "${manat}"`)
  const q = Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0'))
  if (!Number.isSafeInteger(q)) throw new RangeError(`Məbləğ çox böyükdür: "${manat}"`)
  return q
}

/** Hər iki dildə "1 500,50": boşluqlu minliklər toQepik ilə geri oxunur (az lokalının "1.500,50" forması oxunmazdı). */
export function formatManat(q: Qepik, _locale: 'az' | 'ru'): string {
  const int = Math.floor(q / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')
  return `${int},${String(q % 100).padStart(2, '0')}`
}

/** numerator / denominator, yarımda yuxarı yuvarlaqlaşdırma; mənfi olmayan tam ədədlər. */
export function roundHalfUp(numerator: number, denominator: number): Qepik {
  if (!Number.isInteger(numerator) || !Number.isInteger(denominator) || numerator < 0 || denominator <= 0) {
    throw new RangeError(`roundHalfUp: ${numerator}/${denominator}`)
  }
  return Math.floor((2 * numerator + denominator) / (2 * denominator))
}
