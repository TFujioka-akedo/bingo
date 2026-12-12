import { describe, expect, it } from 'vitest'
import { speechText } from './speech'

describe('speechText', () => {
  it('reads letter and number in Japanese', () => {
    expect(speechText(7)).toBe('ビーの なな')
    expect(speechText(10)).toBe('ビーの じゅう')
    expect(speechText(16)).toBe('アイの じゅうろく')
    expect(speechText(31)).toBe('エヌの さんじゅういち')
    expect(speechText(49)).toBe('ジーの よんじゅうきゅう')
    expect(speechText(70)).toBe('オーの ななじゅう')
    expect(speechText(75)).toBe('オーの ななじゅうご')
  })
})
