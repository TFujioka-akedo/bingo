import { FREE_INDEX, MAX_PHONE_CARD_NO, MIN_PHONE_CARD_NO } from './card'
import { TOTAL } from './draw'

const DRAW_KEY = 'bingo.draw'
const CARD_KEY = 'bingo.card'

function read(key: string): unknown {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as unknown) : null
  } catch {
    return null
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage may be unavailable (private mode). The app keeps working without saving.
  }
}

const isInt = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max

/** Drawn numbers in the order they were drawn. Broken data falls back to an empty list. */
export function loadDrawn(): number[] {
  const data = read(DRAW_KEY) as { drawn?: unknown } | null
  const drawn = data?.drawn
  if (!Array.isArray(drawn) || !drawn.every((n) => isInt(n, 1, TOTAL)) || new Set(drawn).size !== drawn.length) {
    return []
  }
  return drawn as number[]
}

export function saveDrawn(drawn: readonly number[]) {
  write(DRAW_KEY, { drawn })
}

export type SavedCard = { cardNo: number; marked: number[] }

export function loadCard(): SavedCard | null {
  const data = read(CARD_KEY) as { cardNo?: unknown; marked?: unknown } | null
  if (!data || !isInt(data.cardNo, MIN_PHONE_CARD_NO, MAX_PHONE_CARD_NO)) return null
  const marked = Array.isArray(data.marked)
    ? [...new Set(data.marked.filter((i): i is number => isInt(i, 0, 24) && i !== FREE_INDEX))]
    : []
  return { cardNo: data.cardNo, marked }
}

export function saveCard(card: SavedCard) {
  write(CARD_KEY, card)
}
