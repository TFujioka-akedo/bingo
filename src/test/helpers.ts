import { act, fireEvent, screen } from '@testing-library/react'
import { vi } from 'vitest'

export function setDrawn(drawn: number[]) {
  localStorage.setItem('bingo.draw', JSON.stringify({ drawn }))
}

export function click(name: string | RegExp) {
  fireEvent.click(screen.getByRole('button', { name }))
}

export function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

/** Make Math.random pick the given number when nothing has been drawn yet (75 remaining). */
export function fixRandomTo(n: number, remaining = 75) {
  vi.spyOn(Math, 'random').mockReturnValue((n - 0.5) / remaining)
}

export const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
