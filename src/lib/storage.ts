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

// ---- Keys added in spec 002. The keys above keep their shape. ----
const TITLE_KEY = 'bingo.title'
const CARD_TITLE_KEY = 'bingo.cardTitle'
const SOUND_KEY = 'bingo.sound'

function readTitle(key: string): string {
  const data = read(key) as { title?: unknown } | null
  return typeof data?.title === 'string' ? data.title : ''
}

/** Title set by the host. Empty string means "not set". */
export function loadTitle(): string {
  return readTitle(TITLE_KEY)
}

export function saveTitle(title: string) {
  write(TITLE_KEY, { title })
}

/** Title the phone received through the card URL. Empty string means "never received". */
export function loadCardTitle(): string {
  return readTitle(CARD_TITLE_KEY)
}

export function saveCardTitle(title: string) {
  write(CARD_TITLE_KEY, { title })
}

/** Sound starts on (spec 002 R9). */
export function loadSound(): boolean {
  const data = read(SOUND_KEY) as { on?: unknown } | null
  return typeof data?.on === 'boolean' ? data.on : true
}

export function saveSound(on: boolean) {
  write(SOUND_KEY, { on })
}

// ---- Key added in spec 003. ----
const WINNERS_KEY = 'bingo.winners'

/** How many bingo winners the host has announced. Missing or broken data means 0. */
export function loadWinners(): number {
  const data = read(WINNERS_KEY) as { count?: unknown } | null
  return isInt(data?.count, 0, 9999) ? data.count : 0
}

export function saveWinners(count: number) {
  write(WINNERS_KEY, { count })
}
