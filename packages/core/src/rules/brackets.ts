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

/** Marjinal hesab: hər dərəcə yalnız öz pilləsinə düşən hissəyə tətbiq olunur. */
export function applyBrackets(base: Qepik, brackets: Bracket[]): { amount: Qepik; parts: BracketPart[] } {
  const parts: BracketPart[] = []
  let from = 0
  for (const b of brackets) {
    if (base <= from) break
    const to = b.upTo === null ? base : Math.min(base, b.upTo)
    parts.push({ from, to, ratePermille: b.ratePermille, amount: roundHalfUp((to - from) * b.ratePermille, 1000) })
    if (b.upTo === null) break
    from = b.upTo
  }
  return { amount: parts.reduce((s, p) => s + p.amount, 0), parts }
}
