// Spoken text such as "ビーの なな" (R8). Uses the browser's built-in speech; nothing is sent anywhere.
import { letterOf, type Letter } from './draw'

const LETTER_READING: Record<Letter, string> = { B: 'ビー', I: 'アイ', N: 'エヌ', G: 'ジー', O: 'オー' }
const DIGITS = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう']

function numberReading(n: number): string {
  const tens = Math.floor(n / 10)
  const ones = n % 10
  if (tens === 0) return DIGITS[ones]!
  return `${tens === 1 ? '' : DIGITS[tens]}じゅう${DIGITS[ones]}`
}

export function speechText(n: number): string {
  return `${LETTER_READING[letterOf(n)]}の ${numberReading(n)}`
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
