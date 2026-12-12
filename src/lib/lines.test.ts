import { describe, expect, it } from 'vitest'
import { countLines } from './lines'

describe('countLines', () => {
  it('counts nothing when only FREE is open', () => {
    expect(countLines(new Set([12]))).toEqual({ reach: 0, bingo: 0 })
  })
  it('counts a reach when 4 of a row are open', () => {
    expect(countLines(new Set([12, 0, 1, 2, 3]))).toEqual({ reach: 1, bingo: 0 })
  })
  it('counts a bingo for a full row', () => {
    expect(countLines(new Set([12, 0, 1, 2, 3, 4])).bingo).toBe(1)
  })
  it('counts the diagonal through FREE', () => {
    expect(countLines(new Set([0, 6, 12, 18, 24])).bingo).toBe(1)
  })
  it('counts several lines at once', () => {
    // Top row (bingo) and left column (reach: 0,5,10,15)
    expect(countLines(new Set([0, 1, 2, 3, 4, 5, 10, 15, 12]))).toEqual({ reach: 1, bingo: 1 })
  })
})
