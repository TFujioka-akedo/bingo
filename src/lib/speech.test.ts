import { describe, expect, it } from 'vitest'
import { speechText } from './speech'

describe('speechText', () => {
  it('[002/AC1.2] reads only the number in hiragana', () => {
    expect([4, 9, 10, 14, 17, 19, 20, 40, 41, 47, 70, 75].map(speechText)).toEqual([
      'よん', 'きゅう', 'じゅう', 'じゅうよん', 'じゅうなな', 'じゅうきゅう',
      'にじゅう', 'よんじゅう', 'よんじゅういち', 'よんじゅうなな', 'ななじゅう', 'ななじゅうご',
    ])
  })

  it('[002/AC1.3] never uses しち / し / く readings for 1..75', () => {
    for (let n = 1; n <= 75; n++) {
      const s = speechText(n)
      expect(s).not.toContain('しち')
      expect(s).not.toMatch(/[ビアエジオ]/)
      if (n % 10 === 4) expect(s.endsWith('よん')).toBe(true)
      if (n % 10 === 7) expect(s.endsWith('なな')).toBe(true)
      if (n % 10 === 9) expect(s.endsWith('きゅう')).toBe(true)
      if (n >= 40 && n <= 49) expect(s.startsWith('よんじゅう')).toBe(true)
      if (n >= 70) expect(s.startsWith('ななじゅう')).toBe(true)
    }
  })
})
