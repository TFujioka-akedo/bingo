import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { DrawScreen } from '../screens/DrawScreen'
import { CardScreen } from '../screens/CardScreen'
import { generateCard } from './card'

// The exact values the released version (spec 001) saves. They must keep working after the update.
const RELEASED_DRAW = '{"drawn":[7,22,41]}'
const RELEASED_CARD = '{"cardNo":12345,"marked":[0,3]}'

describe('saved state from the released version', () => {
  it('keeps drawn numbers and their order', () => {
    localStorage.setItem('bingo.draw', RELEASED_DRAW)
    render(<DrawScreen />)
    expect(screen.getByTestId('drawn-count').textContent).toBe('3 / 75')
    expect(screen.getAllByTestId('recent-item').map((el) => el.textContent)).toEqual(['41', '22', '7'])
    expect(screen.getByTestId('current-number').textContent).toBe('41')
    // Voice was never saved and still starts off.
    expect(screen.getByRole('button', { name: 'こえで よむ' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('keeps the card number and the open cells', () => {
    localStorage.setItem('bingo.card', RELEASED_CARD)
    render(<CardScreen />)
    expect(screen.getByTestId('card-no').textContent).toBe('12345')
    const cells = Array.from({ length: 25 }, (_, i) => screen.getByTestId(`cell-${i}`))
    expect(cells.map((c) => c.textContent)).toEqual(generateCard(12345).map((n) => (n === 0 ? 'FREE' : String(n))))
    expect(cells.flatMap((c, i) => (c.getAttribute('data-open') === 'true' ? [i] : []))).toEqual([0, 3, 12])
  })

  it('writes the existing keys in the same shape as before', () => {
    localStorage.setItem('bingo.draw', RELEASED_DRAW)
    localStorage.setItem('bingo.card', RELEASED_CARD)
    const draw = render(<DrawScreen />)
    draw.unmount()
    render(<CardScreen />)
    fireEvent.click(screen.getByTestId('cell-24'))
    expect(JSON.parse(localStorage.getItem('bingo.draw')!)).toEqual({ drawn: [7, 22, 41] })
    expect(JSON.parse(localStorage.getItem('bingo.card')!)).toEqual({ cardNo: 12345, marked: [0, 3, 24] })
  })
})
