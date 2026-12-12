import { FREE_INDEX } from './card'

const LINES: number[][] = [
  ...[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4].map((c) => r * 5 + c)),
  ...[0, 1, 2, 3, 4].map((c) => [0, 1, 2, 3, 4].map((r) => r * 5 + c)),
  [0, 6, 12, 18, 24],
  [4, 8, 12, 16, 20],
]

/** Count reach lines (4 of 5 open) and bingo lines (5 of 5 open). FREE always counts as open. */
export function countLines(open: ReadonlySet<number>): { reach: number; bingo: number } {
  let reach = 0
  let bingo = 0
  for (const line of LINES) {
    const n = line.filter((i) => i === FREE_INDEX || open.has(i)).length
    if (n === 5) bingo++
    else if (n === 4) reach++
  }
  return { reach, bingo }
}
