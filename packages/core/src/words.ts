import type { Qepik } from './money'

const AZ = {
  ones: ['', 'bir', 'iki', 'üç', 'dörd', 'beş', 'altı', 'yeddi', 'səkkiz', 'doqquz'],
  tens: ['', 'on', 'iyirmi', 'otuz', 'qırx', 'əlli', 'altmış', 'yetmiş', 'səksən', 'doxsan'],
}

function az3(n: number): string[] {
  const h = Math.floor(n / 100), t = Math.floor((n % 100) / 10), o = n % 10
  return [h > 1 ? AZ.ones[h]! : '', h ? 'yüz' : '', AZ.tens[t]!, AZ.ones[o]!].filter(Boolean)
}

/** 1076 → "min yetmiş altı" ("yüz", "min" önündə "bir" yazılmır; "bir milyon" yazılır) */
export function azWords(n: number): string {
  if (n === 0) return 'sıfır'
  const out: string[] = []
  for (const [div, name] of [[1e9, 'milyard'], [1e6, 'milyon'], [1e3, 'min'], [1, '']] as const) {
    const g = Math.floor(n / div) % 1000
    if (!g) continue
    if (div === 1e3 && g === 1) out.push('min')
    else out.push(...az3(g), ...(name ? [name] : []))
  }
  return out.join(' ')
}

const RU = {
  onesM: ['', 'один', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять'],
  onesF: ['', 'одна', 'две'],
  teens: ['десять', 'одиннадцать', 'двенадцать', 'тринадцать', 'четырнадцать', 'пятнадцать', 'шестнадцать', 'семнадцать', 'восемнадцать', 'девятнадцать'],
  tens: ['', '', 'двадцать', 'тридцать', 'сорок', 'пятьдесят', 'шестьдесят', 'семьдесят', 'восемьдесят', 'девяносто'],
  hundreds: ['', 'сто', 'двести', 'триста', 'четыреста', 'пятьсот', 'шестьсот', 'семьсот', 'восемьсот', 'девятьсот'],
}

/** Rus cəm forması: [1, 2-4, 5+] */
export function ruPlural(n: number, forms: readonly [string, string, string]): string {
  const m10 = n % 10, m100 = n % 100
  if (m10 === 1 && m100 !== 11) return forms[0]
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return forms[1]
  return forms[2]
}

function ru3(n: number, feminine: boolean): string[] {
  const h = Math.floor(n / 100), t = Math.floor((n % 100) / 10), o = n % 10
  const ones = feminine && o <= 2 ? RU.onesF[o]! : RU.onesM[o]!
  return [RU.hundreds[h]!, ...(t === 1 ? [RU.teens[o]!] : [RU.tens[t]!, ones])].filter(Boolean)
}

/** 1076 → "одна тысяча семьдесят шесть" (minliklər qadın cinsində: "одна тысяча") */
export function ruWords(n: number): string {
  if (n === 0) return 'ноль'
  const out: string[] = []
  const groups = [
    [1e9, ['миллиард', 'миллиарда', 'миллиардов'], false],
    [1e6, ['миллион', 'миллиона', 'миллионов'], false],
    [1e3, ['тысяча', 'тысячи', 'тысяч'], true],
    [1, null, false],
  ] as const
  for (const [div, forms, fem] of groups) {
    const g = Math.floor(n / div) % 1000
    if (!g) continue
    out.push(...ru3(g, fem), ...(forms ? [ruPlural(g, forms)] : []))
  }
  return out.join(' ')
}

const cap = (s: string, lang: 'az' | 'ru') => s.charAt(0).toLocaleUpperCase(lang) + s.slice(1)

/** 107646 → "Min yetmiş altı manat 46 qəpik" / "Одна тысяча семьдесят шесть манатов 46 гяпиков" */
export function amountInWords(q: Qepik, lang: 'az' | 'ru'): string {
  if (!Number.isSafeInteger(q) || q < 0 || q >= 1e14) throw new RangeError(`amountInWords: ${q}`)
  const m = Math.floor(q / 100), k = q % 100
  const kk = String(k).padStart(2, '0')
  return lang === 'az'
    ? cap(`${azWords(m)} manat ${kk} qəpik`, 'az')
    : cap(`${ruWords(m)} ${ruPlural(m, ['манат', 'маната', 'манатов'])} ${kk} ${ruPlural(k, ['гяпик', 'гяпика', 'гяпиков'])}`, 'ru')
}
