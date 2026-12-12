export const TOTAL = 75
export const LETTERS = ['B', 'I', 'N', 'G', 'O'] as const
export type Letter = (typeof LETTERS)[number]

export function letterOf(n: number): Letter {
  return LETTERS[Math.min(4, Math.floor((n - 1) / 15))]!
}

/** Pick one number from 1..75 that has not been drawn yet. Returns null when all are drawn. */
export function pickNext(drawn: readonly number[], random: () => number = Math.random): number | null {
  const used = new Set(drawn)
  const remaining: number[] = []
  for (let n = 1; n <= TOTAL; n++) if (!used.has(n)) remaining.push(n)
  if (remaining.length === 0) return null
  const i = Math.min(remaining.length - 1, Math.floor(random() * remaining.length))
  return remaining[i]!
}
