import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { PrintScreen } from './PrintScreen'
import { CheckScreen } from './CheckScreen'
import { click } from '../test/helpers'

const setCount = (value: string) => fireEvent.change(screen.getByLabelText('なんまい？'), { target: { value } })
const printedNos = () => screen.queryAllByTestId('print-card-no').map((el) => Number(el.textContent))
const cellsOf = (root: HTMLElement) =>
  Array.from({ length: 25 }, (_, i) => within(root).getByTestId(`cell-${i}`).textContent)

describe('PrintScreen', () => {
  it('starts with 30', () => {
    render(<PrintScreen />)
    expect(screen.getByLabelText('なんまい？')).toHaveValue('30')
  })

  it('[001/AC17.1] makes cards 1..30 four per page and calls print once', () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {})
    render(<PrintScreen />)
    click('いんさつ する')
    expect(printedNos()).toEqual(Array.from({ length: 30 }, (_, i) => i + 1))
    expect(print).toHaveBeenCalledTimes(1)
    const pages = screen.getAllByTestId('print-page')
    expect(pages).toHaveLength(8)
    expect(within(pages[0]!).getAllByTestId('print-card-no')).toHaveLength(4)
  })

  it.each(['0', '201'])('[001/AC17.2] does not print and asks for 1..200 when the count is %s', (value) => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {})
    render(<PrintScreen />)
    setCount(value)
    click('いんさつ する')
    expect(print).not.toHaveBeenCalled()
    expect(screen.getByText('1から 200の あいだで いれてください')).toBeInTheDocument()
    expect(printedNos()).toEqual([])
  })

  it('[001/AC16.3] paper card 3 has the same cells as card 3 on the check screen', () => {
    vi.spyOn(window, 'print').mockImplementation(() => {})
    const printView = render(<PrintScreen />)
    setCount('4')
    click('いんさつ する')
    const paper = screen.getAllByTestId('print-card')[2]!
    expect(within(paper).getByTestId('print-card-no')).toHaveTextContent('3')
    const paperCells = cellsOf(paper)
    printView.unmount()

    const check = render(<CheckScreen />)
    fireEvent.change(screen.getByLabelText('カード ばんごう'), { target: { value: '3' } })
    click('たしかめる')
    expect(cellsOf(check.container)).toEqual(paperCells)
  })

  it('[002/AC7.1] shows the title and the card number on each of 8 cards', () => {
    vi.spyOn(window, 'print').mockImplementation(() => {})
    localStorage.setItem('bingo.title', JSON.stringify({ title: 'アクシオ クリスマス ビンゴ' }))
    render(<PrintScreen />)
    setCount('8')
    click('いんさつ する')
    const cards = screen.getAllByTestId('print-card')
    expect(cards).toHaveLength(8)
    cards.forEach((card, i) => {
      expect(within(card).getByTestId('print-card-title')).toHaveTextContent(/^アクシオ クリスマス ビンゴ$/)
      expect(within(card).getByTestId('print-card-no')).toHaveTextContent(new RegExp(`^${i + 1}$`))
    })
  })
})
