import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { CheckScreen } from './CheckScreen'
import { generateCard } from '../lib/card'
import { click, setDrawn } from '../test/helpers'

const enter = (value: string) => {
  fireEvent.change(screen.getByLabelText('カード ばんごう'), { target: { value } })
  click('たしかめる')
}
const cellTexts = () => Array.from({ length: 25 }, (_, i) => screen.getByTestId(`cell-${i}`).textContent)
const openCells = () =>
  Array.from({ length: 25 }, (_, i) => i).filter((i) => screen.getByTestId(`cell-${i}`).getAttribute('data-open') === 'true')
const asText = (cells: number[]) => cells.map((n) => (n === 0 ? 'FREE' : String(n)))

describe('CheckScreen', () => {
  it('[001/AC16.1] shows the card, colours drawn numbers and says bingo with 1 line', () => {
    const card = generateCard(12345)
    setDrawn(card.slice(0, 5))
    render(<CheckScreen />)
    enter('12345')
    expect(cellTexts()).toEqual(asText(card))
    expect(openCells()).toEqual([0, 1, 2, 3, 4, 12])
    expect(screen.getByText('ビンゴ です')).toBeInTheDocument()
    expect(screen.getByTestId('bingo-count')).toHaveTextContent(/^1$/)
  })

  it('[001/AC16.2] says not yet with 0 reach and 0 bingo when nothing is drawn', () => {
    render(<CheckScreen />)
    enter('12345')
    expect(screen.getByText('まだ ビンゴ では ありません')).toBeInTheDocument()
    expect(screen.getByTestId('reach-count')).toHaveTextContent(/^0$/)
    expect(screen.getByTestId('bingo-count')).toHaveTextContent(/^0$/)
  })

  it('[001/AC16.3] shows the same 25 cells as paper card number 3', () => {
    render(<CheckScreen />)
    enter('3')
    expect(cellTexts()).toEqual(asText(generateCard(3)))
  })

  it('[001/AC16.4] asks for digits and shows no card for "abc"', () => {
    render(<CheckScreen />)
    enter('abc')
    expect(screen.getByText('カードばんごうを すうじで いれてください')).toBeInTheDocument()
    expect(screen.queryByTestId('cell-0')).toBeNull()
  })
})
