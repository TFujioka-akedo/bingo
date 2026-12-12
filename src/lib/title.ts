export const TITLE_MAX = 30

/** Cut to at most 30 characters, counting emoji as one character. */
export function limitTitle(input: string): string {
  return Array.from(input).slice(0, TITLE_MAX).join('')
}

/** Trim spaces (including full-width) and cut to 30 characters. Empty means "use the default". */
export function normalizeTitle(input: string): string {
  return limitTitle(input.trim()).trim()
}
