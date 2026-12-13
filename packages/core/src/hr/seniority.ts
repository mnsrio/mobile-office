export interface Period {
  /** Başlanğıc, YYYY-MM-DD (daxil) */
  from: string
  /** Son gün, YYYY-MM-DD (daxil) */
  to: string
}

export interface Span {
  years: number
  months: number
  days: number
}

const ISO = /^\d{4}-\d{2}-\d{2}$/
const DAY = 86_400_000
const ms = (s: string) => {
  const t = Date.parse(`${s}T00:00:00Z`)
  if (!ISO.test(s) || Number.isNaN(t) || new Date(t).toISOString().slice(0, 10) !== s) throw new RangeError(`Yanlış tarix: ${s}`)
  return t
}
const iso = (t: number) => new Date(t).toISOString().slice(0, 10)
const dim = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate()

/** Təqvim fərqi: start-dan end-ə (end daxil deyil) tam il, ay və qalan gün. Ayda o gün yoxdursa, ay növbəti ayın 1-də tamamlanır (31 yan → 1 mart). */
export function calendarSpan(start: number, endExclusive: number): Span {
  const s = new Date(start)
  const e = new Date(endExclusive)
  const sy = s.getUTCFullYear(), sm = s.getUTCMonth(), sd = s.getUTCDate()
  const anchor = (k: number) => {
    const y = sy + Math.floor((sm + k) / 12), m = (sm + k) % 12
    return sd <= dim(y, m) ? Date.UTC(y, m, sd) : Date.UTC(y, m + 1, 1)
  }
  let k = (e.getUTCFullYear() - sy) * 12 + (e.getUTCMonth() - sm)
  while (k > 0 && anchor(k) > endExclusive) k--
  return { years: Math.floor(k / 12), months: k % 12, days: Math.round((endExclusive - anchor(k)) / DAY) }
}

/**
 * İş stajı: dövrlər birləşdirilir (üst-üstə düşən və ardıcıl günlər bir dəfə sayılır),
 * hər birləşmiş dövr təqvim üzrə il/ay/gün kimi hesablanır və toplanır.
 * Aylar 12-dən çox olduqda ilə keçir; günlər aya çevrilmir, çünki qanunvericilikdə ayın gün sayı üçün norma tapılmadı.
 */
export function workExperience(periods: Period[]) {
  if (periods.length === 0) throw new RangeError('Ən azı bir dövr lazımdır')
  const ranges = periods
    .map((p) => {
      const a = ms(p.from), b = ms(p.to)
      if (b < a) throw new RangeError(`Son tarix başlanğıcdan əvvəldir: ${p.from} – ${p.to}`)
      return [a, b + DAY] as [number, number]
    })
    .sort((x, y) => x[0] - y[0])
  const merged: [number, number][] = []
  for (const r of ranges) {
    const last = merged.at(-1)
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1])
    else merged.push([...r])
  }
  const parts = merged.map(([a, b]) => ({ from: iso(a), to: iso(b - DAY), ...calendarSpan(a, b), totalDays: Math.round((b - a) / DAY) }))
  const months = parts.reduce((n, p) => n + p.years * 12 + p.months, 0)
  return {
    periods: parts,
    overlapRemoved: periods.length !== merged.length,
    total: { years: Math.floor(months / 12), months: months % 12, days: parts.reduce((n, p) => n + p.days, 0) },
    totalDays: parts.reduce((n, p) => n + p.totalDays, 0),
  }
}
