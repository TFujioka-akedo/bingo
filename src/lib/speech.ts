// Spoken text for a drawn number, number only (spec 002 R1). Uses the browser's built-in speech.
const DIGITS = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう']

function numberReading(n: number): string {
  const tens = Math.floor(n / 10)
  const ones = n % 10
  if (tens === 0) return DIGITS[ones]!
  return `${tens === 1 ? '' : DIGITS[tens]}じゅう${DIGITS[ones]}`
}

/** Number only, always よん / なな / きゅう (never し / しち / く). */
export function speechText(n: number): string {
  return numberReading(n)
}

export const speaker = {
  speak(sentence: string) {
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return
    synth.cancel()
    const u = new SpeechSynthesisUtterance(sentence)
    u.lang = 'ja-JP'
    u.rate = 0.9
    const ja = synth.getVoices().find((v) => v.lang.startsWith('ja'))
    if (ja) u.voice = ja
    synth.speak(u)
  },
}
