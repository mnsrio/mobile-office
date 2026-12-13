import { describe, expect, it } from 'vitest'
import { fillTemplate, leaveEndDate, leaveReturnDate, loadTemplates, portalItems } from '../src'

describe('templates', () => {
  const all = loadTemplates()
  it('loads four templates whose placeholders match their fields', () => {
    expect(all.map((t) => t.id)).toEqual(['employment-contract', 'hire-order', 'leave-order', 'dismissal-order'])
    for (const t of all) {
      const used = new Set([...JSON.stringify([t.body, t.portal]).matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]))
      expect([...used].sort()).toEqual(t.fields.map((f) => f.key).sort())
      for (const p of t.presets ?? []) for (const k of Object.keys(p.values)) expect(used.has(k)).toBe(true)
    }
  })
  it('fills values, formats dates and leaves blanks for print', () => {
    const t = all.find((x) => x.id === 'hire-order')!
    const text = fillTemplate(t, { employee: 'Məmmədov Əli Vəli oğlu', startDate: '2026-03-02', salary: ' ' })
      .map((b) => b.t)
      .join('\n')
    expect(text).toContain('Məmmədov Əli Vəli oğlu 02.03.2026 tarixindən')
    expect(text).toContain('aylıq ____________ manat')
    expect(text).not.toContain('{{')
  })
  it('builds the e-system lines for a dismissal, empty when the fields are', () => {
    const t = all.find((x) => x.id === 'dismissal-order')!
    const items = portalItems(t, { orderNo: '12', orderDate: '2026-12-01', basis: 'işçinin təşəbbüsü', basisArticle: '68.2 «a»' })
    expect(items[0]).toEqual({ label: 'Xitam barədə əmrin nömrəsi və tarixi', value: '№ 12, 01.12.2026' })
    expect(items[1]!.value).toBe('işçinin təşəbbüsü')
    expect(items[4]!.value).toBe('')
  })
  it('keeps the official contract text', () => {
    const t = all.find((x) => x.id === 'employment-contract')!
    expect(t.body.filter((b) => b.s === 'h').map((b) => b.t.slice(0, 3))).toEqual(
      ['§1.', '§2.', '§3.', '§4.', '§5.', '§6.', '§7.', '§8.', '§9.', '§10', '§11'],
    )
  })
})

describe('leaveReturnDate', () => {
  it('skips weekends and holidays after the last leave day', () => {
    // 2026: 21 gün 2026-03-02-dən; Novruz (20–24 mart) sayılmır, son gün uzanır
    const { end } = leaveEndDate('2026-03-02', 21)
    expect(end).toBe('2026-03-28')
    // 29 mart bazar, 30 mart köçürülmüş istirahət günü
    expect(leaveReturnDate(end)).toBe('2026-03-31')
    expect(leaveReturnDate('2026-12-25')).toBe('2026-12-28')
  })
})
