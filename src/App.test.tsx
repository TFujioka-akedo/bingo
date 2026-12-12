import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { App, routeFromHash } from './App'
import { advance, click } from './test/helpers'

const go = (hash: string) =>
  act(() => {
    window.location.hash = hash
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  })

describe('routeFromHash', () => {
  it('maps hashes to screens', () => {
    expect(routeFromHash('')).toBe('draw')
    expect(routeFromHash('#/')).toBe('draw')
    expect(routeFromHash('#/card')).toBe('card')
    expect(routeFromHash('#/print')).toBe('print')
    expect(routeFromHash('#/check')).toBe('check')
    expect(routeFromHash('#/unknown')).toBe('draw')
    expect(routeFromHash('#/card?t=%E3%81%82')).toBe('card')
  })
})

describe('App without network', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('[001/AC18.1] runs every screen without calling fetch or XMLHttpRequest', () => {
    const fetchSpy = vi.fn(() => Promise.reject(new Error('network is not allowed')))
    vi.stubGlobal('fetch', fetchSpy)
    const xhrOpen = vi.spyOn(XMLHttpRequest.prototype, 'open')
    vi.spyOn(window, 'print').mockImplementation(() => {})
    vi.spyOn(Math, 'random').mockReturnValue(0.1)

    render(<App />)
    // Draw screen
    click('こえで よむ')
    for (let i = 0; i < 5; i++) {
      click('ひく')
      advance(2000)
    }
    click('ひく')
    advance(500)
    click('ひく')
    click('ひとつ もどす')
    click('はい')
    click('カードを くばる')
    expect(screen.getByTestId('qr')).toBeInTheDocument()
    click('とじる')
    click('さいしょから')
    click('いいえ')

    // Card screen
    go('#/card')
    ;[0, 1, 2, 3, 4].forEach((i) => fireEvent.click(screen.getByTestId(`cell-${i}`)))
    expect(screen.getByTestId('bingo-celebration')).toBeInTheDocument()
    click('とじる')
    click('あたらしい カードに する')
    click('はい')

    // Check screen
    go('#/check')
    fireEvent.change(screen.getByLabelText('カード ばんごう'), { target: { value: '12345' } })
    click('たしかめる')
    expect(screen.getByTestId('cell-0')).toBeInTheDocument()

    // Print screen
    go('#/print')
    click('いんさつ する')
    expect(screen.getAllByTestId('print-card')).toHaveLength(30)

    expect(fetchSpy).toHaveBeenCalledTimes(0)
    expect(xhrOpen).toHaveBeenCalledTimes(0)
    vi.unstubAllGlobals()
  })
})
