import { describe, expect, it } from 'vitest'
import { letterOf, pickNext } from './draw'

describe('pickNext', () => {
  it('[001/AC1.3] draws 1..75 exactly once in 75 draws', () => {
    const drawn: number[] = []
    for (let i = 0; i < 75; i++) {
      const n = pickNext(drawn, Math.random)
      expect(n).not.toBeNull()
      drawn.push(n!)
    }
    expect([...drawn].sort((a, b) => a - b)).toEqual(Array.from({ length: 75 }, (_, i) => i + 1))
    expect(pickNext(drawn, Math.random)).toBeNull()
  })

  it('picks only from the remaining numbers', () => {
    const drawn = Array.from({ length: 74 }, (_, i) => i + 1)
    expect(pickNext(drawn, () => 0)).toBe(75)
    expect(pickNext(drawn, () => 0.99)).toBe(75)
  })
})

describe('letterOf', () => {
  it('maps numbers to B I N G O', () => {
    expect([1, 15, 16, 30, 31, 45, 46, 60, 61, 75].map(letterOf)).toEqual(['B', 'B', 'I', 'I', 'N', 'N', 'G', 'G', 'O', 'O'])
  })
})
