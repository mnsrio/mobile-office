import { toQepik } from '@mobil-office/core'

/** Mənfi olmayan onluq ədəd, ən çox `decimals` rəqəm vergüldən sonra; boşdursa undefined, səhvdirsə NaN (səssiz yuvarlaqlaşdırma yoxdur). */
export const dec = (s: string, decimals: number) => {
  const v = s.replace(/[\s\u00a0]/g, '').replace(',', '.')
  if (v === '') return undefined
  return new RegExp(`^\\d+${decimals ? `(?:\\.\\d{1,${decimals}})?` : ''}$`).test(v) ? Number(v) : NaN
}
export const money = (s: string) => {
  try {
    return toQepik(s)
  } catch {
    return NaN
  }
}
