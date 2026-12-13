import { type Qepik, roundHalfUp } from '../money'

/** ratePermille: dərəcə ‰-lə tam ədəd (3% = 30). upTo: pillənin yuxarı həddi, null = limitsiz. */
export interface Bracket {
  upTo: Qepik | null
  ratePermille: number
}

export interface BracketPart {
  from: Qepik
  to: Qepik
  ratePermille: number
  amount: Qepik
}

/** Marjinal hesab: hər dərəcə yalnız öz pilləsinə düşən hissəyə tətbiq olunur.
 *  Cəm bir dəfə yuvarlaqlaşdırılır (DVX kalkulyatoru kimi); parts[].amount yalnız göstərmək üçündür. */
export function applyBrackets(base: Qepik, brackets: Bracket[]): { amount: Qepik; parts: BracketPart[] } {
  const parts: BracketPart[] = []
  let exact = 0
  let from = 0
  for (const b of brackets) {
    if (base <= from) break
    const to = b.upTo === null ? base : Math.min(base, b.upTo)
    exact += (to - from) * b.ratePermille
    parts.push({ from, to, ratePermille: b.ratePermille, amount: roundHalfUp((to - from) * b.ratePermille, 1000) })
    if (b.upTo === null) break
    from = b.upTo
  }
  return { amount: roundHalfUp(exact, 1000), parts }
}
