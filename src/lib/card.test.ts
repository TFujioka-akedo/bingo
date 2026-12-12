import { describe, expect, it } from 'vitest'
import { FREE, FREE_INDEX, generateCard, randomCardNo } from './card'

const column = (card: number[], c: number) => [0, 1, 2, 3, 4].map((r) => card[r * 5 + c]!)

describe('generateCard', () => {
  it('[001/AC10.1] puts 5 numbers per column from each range, FREE in the center, no duplicates', () => {
    const card = generateCard(12345)
    expect(card).toHaveLength(25)
    expect(card[FREE_INDEX]).toBe(FREE)
    for (let c = 0; c < 5; c++) {
      const values = column(card, c).filter((v) => v !== FREE)
      expect(values).toHaveLength(c === 2 ? 4 : 5)
      for (const v of values) {
        expect(v).toBeGreaterThanOrEqual(c * 15 + 1)
        expect(v).toBeLessThanOrEqual(c * 15 + 15)
      }
    }
    const numbers = card.filter((v) => v !== FREE)
    expect(new Set(numbers).size).toBe(24)
  })

  it('[001/AC10.2] returns the same 25 cells for the same card number', () => {
    expect(generateCard(12345)).toEqual(generateCard(12345))
  })

  it('[001/AC10.3] returns different cells for different card numbers', () => {
    expect(generateCard(12345)).not.toEqual(generateCard(12346))
  })

  it('keeps every paper card number 1..200 valid', () => {
    for (let n = 1; n <= 200; n++) {
      const card = generateCard(n)
      expect(new Set(card).size).toBe(25)
    }
  })
})

describe('randomCardNo', () => {
  it('returns a 5-digit number', () => {
    expect(randomCardNo(() => 0)).toBe(10000)
    expect(randomCardNo(() => 0.999999)).toBe(99999)
  })
})
