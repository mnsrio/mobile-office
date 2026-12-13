// CBAR-ın rəsmi məzənnələr bülletenini (XML) yükləyib apps/web/public/rates.json yazır.
// İstifadə: node scripts/fetch-cbar.mjs [GG.AA.İİİİ]  (default: Bakı vaxtı ilə bu gün)
import { writeFileSync } from 'node:fs'

const baku = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Baku', day: '2-digit', month: '2-digit', year: 'numeric' })
const day = process.argv[2] ?? baku.format(new Date()).replaceAll('/', '.')
const url = `https://www.cbar.az/currencies/${day}.xml`
const res = await fetch(url)
if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`)
const xml = await res.text()

const date = /<ValCurs Date="(\d{2})\.(\d{2})\.(\d{4})"/.exec(xml)
const foreign = /<ValType Type="Xarici valyutalar">([\s\S]*?)<\/ValType>/.exec(xml)
if (!date || !foreign) throw new Error('Gözlənilməyən XML formatı')
const rates = [...foreign[1].matchAll(/<Valute Code="([A-Z]{3})">\s*<Nominal>(\d+)<\/Nominal>\s*<Name>([^<]+)<\/Name>\s*<Value>([\d.]+)<\/Value>/g)].map(
  ([, code, nominal, name, value]) => ({ code, nominal: Number(nominal), name: name.replace(/^\d+\s+/, ''), value }),
)
if (rates.length < 10 || !rates.some((r) => r.code === 'USD')) throw new Error(`Az məzənnə tapıldı: ${rates.length}`)

const iso = `${date[3]}-${date[2]}-${date[1]}`
const out = {
  date: iso,
  source: {
    law: 'Azərbaycan Respublikasının Mərkəzi Bankı — xarici valyutaların rəsmi məzənnələri bülleteni',
    article: `${date[1]}.${date[2]}.${date[3]} tarixdən etibarən`,
    url: `https://www.cbar.az/currencies/${date[1]}.${date[2]}.${date[3]}.xml`,
    addedOn: new Date().toISOString().slice(0, 10),
  },
  rates,
}
writeFileSync(new URL('../apps/web/public/rates.json', import.meta.url), `${JSON.stringify(out, null, 2)}\n`)
console.log(`rates.json: ${iso}, ${rates.length} valyuta`)
