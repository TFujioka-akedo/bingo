import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { CardScreen } from './CardScreen'
import { generateCard } from '../lib/card'
import { click } from '../test/helpers'

const cardNo = () => Number(screen.getByTestId('card-no').textContent)
const cell = (i: number) => screen.getByTestId(`cell-${i}`)
const cellNumbers = () => Array.from({ length: 25 }, (_, i) => cell(i).textContent)
const openCells = () => Array.from({ length: 25 }, (_, i) => i).filter((i) => cell(i).getAttribute('data-open') === 'true')
const press = (i: number) => fireEvent.click(cell(i))
const setCard = (no: number, marked: number[]) =>
  localStorage.setItem('bingo.card', JSON.stringify({ cardNo: no, marked }))

describe('CardScreen', () => {
  it('[001/AC10.4] shows a 5-digit card number and an open FREE cell on first open', () => {
    render(<CardScreen />)
    expect(cardNo()).toBeGreaterThanOrEqual(10000)
    expect(cardNo()).toBeLessThanOrEqual(99999)
    expect(cell(12)).toHaveTextContent('FREE')
    expect(openCells()).toEqual([12])
    // The cells come from the card number.
    const expected = generateCard(cardNo()).map((n) => (n === 0 ? 'FREE' : String(n)))
    expect(cellNumbers()).toEqual(expected)
  })

  it('[001/AC11.1] keeps the card number, cells and open cells after reloading', () => {
    const first = render(<CardScreen />)
    press(0)
    press(7)
    press(24)
    const before = { no: cardNo(), cells: cellNumbers(), open: openCells() }
    expect(before.open).toEqual([0, 7, 12, 24])
    first.unmount()

    render(<CardScreen />)
    expect({ no: cardNo(), cells: cellNumbers(), open: openCells() }).toEqual(before)
  })

  it('[001/AC12.1] opens a cell when pressed', () => {
    render(<CardScreen />)
    press(0)
    expect(cell(0)).toHaveAttribute('data-open', 'true')
  })

  it('[001/AC12.2] closes an open cell when pressed again', () => {
    setCard(12345, [0])
    render(<CardScreen />)
    expect(cell(0)).toHaveAttribute('data-open', 'true')
    press(0)
    expect(cell(0)).toHaveAttribute('data-open', 'false')
  })

  it('[001/AC12.3] keeps FREE open when pressed', () => {
    render(<CardScreen />)
    press(12)
    expect(cell(12)).toHaveAttribute('data-open', 'true')
  })

  it('[001/AC13.1] shows reach and 1 when 4 cells of the top row are open', () => {
    setCard(12345, [0, 1, 2, 3])
    render(<CardScreen />)
    expect(screen.getByText('リーチ！')).toBeInTheDocument()
    expect(screen.getByTestId('reach-count')).toHaveTextContent(/^1$/)
  })

  it('[001/AC13.2] shows bingo and 1 after opening the last cell of the row', () => {
    setCard(12345, [0, 1, 2, 3])
    render(<CardScreen />)
    press(4)
    expect(screen.getByTestId('bingo-celebration')).toHaveTextContent('ビンゴ！')
    expect(screen.getByTestId('bingo-count')).toHaveTextContent(/^1$/)
    // After closing the celebration the count and the card number stay on screen.
    click('とじる')
    expect(screen.queryByTestId('bingo-celebration')).toBeNull()
    expect(screen.getByTestId('bingo-count')).toHaveTextContent(/^1$/)
    expect(cardNo()).toBe(12345)
  })

  it('[001/AC13.3] counts FREE as open for the middle row', () => {
    setCard(12345, [10, 11, 13])
    render(<CardScreen />)
    expect(screen.getByText('リーチ！')).toBeInTheDocument()
    expect(screen.getByTestId('reach-count')).toHaveTextContent(/^1$/)
  })

  it('[001/AC13.4] shows bingo for the diagonal from top left to bottom right', () => {
    setCard(12345, [])
    render(<CardScreen />)
    ;[0, 6, 18, 24].forEach(press)
    expect(screen.getByTestId('bingo-celebration')).toHaveTextContent('ビンゴ！')
  })

  it('[001/AC13.5] shows neither reach nor bingo when nothing is open', () => {
    setCard(12345, [])
    render(<CardScreen />)
    expect(screen.queryByText('リーチ！')).toBeNull()
    expect(screen.queryByText('ビンゴ！')).toBeNull()
  })

  it('[001/AC14.1] new card then yes gives a new card number with only FREE open', () => {
    setCard(12345, [0, 1, 2])
    render(<CardScreen />)
    vi.spyOn(Math, 'random').mockReturnValue(0.5)
    click('あたらしい カードに する')
    click('はい')
    expect(cardNo()).not.toBe(12345)
    expect(openCells()).toEqual([12])
    expect(JSON.parse(localStorage.getItem('bingo.card')!).cardNo).toBe(cardNo())
  })

  it('[001/AC14.1] gives a different number even when the random number repeats the old one', () => {
    setCard(12345, [0])
    render(<CardScreen />)
    vi.spyOn(Math, 'random').mockReturnValue((2345 + 0.5) / 90000) // would give 12345 again
    click('あたらしい カードに する')
    click('はい')
    expect(cardNo()).not.toBe(12345)
    expect(openCells()).toEqual([12])
  })

  it('[001/AC14.2] new card then no keeps the card and the open cells', () => {
    setCard(12345, [0, 1, 2])
    render(<CardScreen />)
    click('あたらしい カードに する')
    click('いいえ')
    expect(cardNo()).toBe(12345)
    expect(openCells()).toEqual([0, 1, 2, 12])
  })
})
