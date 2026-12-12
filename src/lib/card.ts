import { createRng } from './rng'

/** Value used for the FREE cell. */
export const FREE = 0
/** Index of the center cell (row 2, column 2). Cells are stored row by row. */
export const FREE_INDEX = 12

export const MIN_PHONE_CARD_NO = 10000
export const MAX_PHONE_CARD_NO = 99999

/**
 * Build the 25 cells for a card number. Column c holds numbers from c*15+1 to c*15+15.
 * The same card number always gives the same cells (phone and paper cards share this).
 */
export function generateCard(cardNo: number): number[] {
  // Mix the card number so that neighbouring numbers give unrelated cards.
  const rng = createRng(Math.imul(cardNo ^ 0x5bd1e995, 0x9e3779b1))
  const cells = new Array<number>(25).fill(FREE)
  for (let c = 0; c < 5; c++) {
    const pool = Array.from({ length: 15 }, (_, i) => c * 15 + i + 1)
    // Partial Fisher-Yates: take 5 distinct numbers from the pool.
    for (let r = 0; r < 5; r++) {
      const j = r + Math.floor(rng() * (pool.length - r))
      ;[pool[r], pool[j]] = [pool[j]!, pool[r]!]
      cells[r * 5 + c] = pool[r]!
    }
  }
  cells[FREE_INDEX] = FREE
  return cells
}

export function randomCardNo(random: () => number = Math.random): number {
  const span = MAX_PHONE_CARD_NO - MIN_PHONE_CARD_NO + 1
  return MIN_PHONE_CARD_NO + Math.floor(random() * span)
}
