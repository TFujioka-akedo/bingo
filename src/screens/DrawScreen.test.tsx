import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { DrawScreen } from './DrawScreen'
import * as speech from '../lib/speech'
import { sound } from '../lib/sound'
import { advance, click, fixRandomTo, range, setDrawn } from '../test/helpers'

const count = () => screen.getByTestId('drawn-count').textContent
const letter = () => screen.getByTestId('current-letter').textContent
const number = () => screen.getByTestId('current-number').textContent
const recent = () => screen.getAllByTestId('recent-item').map((el) => el.textContent)
const coloured = () =>
  range(1, 75).filter((n) => screen.getByTestId(`board-${n}`).getAttribute('data-drawn') === 'true')

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

describe('DrawScreen: draw', () => {
  it('[001/AC1.1] shows B and 7 and 1 / 75 after drawing with random fixed to 7', () => {
    fixRandomTo(7)
    render(<DrawScreen />)
    click('ひく')
    advance(2000)
    expect(letter()).toBe('B')
    expect(number()).toBe('7')
    expect(count()).toBe('1 / 75')
  })

  it('[001/AC1.2] draws 75 when 1..74 are already drawn', () => {
    setDrawn(range(1, 74))
    render(<DrawScreen />)
    click('ひく')
    advance(2000)
    expect(letter()).toBe('O')
    expect(number()).toBe('75')
    expect(count()).toBe('75 / 75')
  })

  it('[001/AC2.1] pressing again during the animation shows the result at once without drawing twice', () => {
    fixRandomTo(7)
    render(<DrawScreen />)
    click('ひく')
    advance(1000)
    expect(count()).toBe('0 / 75')
    click('ひく')
    expect(count()).toBe('1 / 75')
    expect(number()).toBe('7')
    advance(3000)
    expect(count()).toBe('1 / 75')
  })

  it('[001/AC2.2] keeps 0 / 75 until 2 seconds have passed', () => {
    render(<DrawScreen />)
    click('ひく')
    advance(1999)
    expect(count()).toBe('0 / 75')
    advance(1)
    expect(count()).toBe('1 / 75')
  })

  it('[001/AC3.1] colours drawn numbers and lists the recent ones newest first', () => {
    setDrawn([7, 22, 41])
    render(<DrawScreen />)
    expect(coloured()).toEqual([7, 22, 41])
    expect(count()).toBe('3 / 75')
    expect(recent()).toEqual(['41', '22', '7'])
  })

  it('[001/AC3.2] shows only the last 5 numbers', () => {
    setDrawn([7, 22, 41, 60, 75, 3])
    render(<DrawScreen />)
    expect(recent()).toEqual(['3', '75', '60', '41', '22'])
  })

  it('[001/AC4.1] disables draw and says all are drawn', () => {
    setDrawn(range(1, 75))
    render(<DrawScreen />)
    expect(screen.getByRole('button', { name: 'ひく' })).toBeDisabled()
    expect(screen.getByText('ぜんぶ でました')).toBeInTheDocument()
  })

  it('[001/AC7.1] restores the drawn numbers and their order after reloading', () => {
    fixRandomTo(7)
    const first = render(<DrawScreen />)
    // Draw 7, 22, 41 in this order through the UI.
    click('ひく')
    advance(2000)
    vi.spyOn(Math, 'random').mockReturnValue((21 - 0.5) / 74) // 22 is index 20 of the remaining 74
    click('ひく')
    advance(2000)
    vi.spyOn(Math, 'random').mockReturnValue((39 - 0.5) / 73) // 41 is index 38 of the remaining 73
    click('ひく')
    advance(2000)
    expect(recent()).toEqual(['41', '22', '7'])
    first.unmount()

    render(<DrawScreen />)
    expect(count()).toBe('3 / 75')
    expect(recent()).toEqual(['41', '22', '7'])
    expect(letter()).toBe('N')
    expect(number()).toBe('41')
  })
})

describe('DrawScreen: undo and reset', () => {
  it('[001/AC5.1] undo then yes removes the last number', () => {
    setDrawn([7, 22])
    render(<DrawScreen />)
    click('ひとつ もどす')
    click('はい')
    expect(count()).toBe('1 / 75')
    expect(coloured()).toEqual([7])
    expect(letter()).toBe('B')
    expect(number()).toBe('7')
  })

  it('[001/AC5.2] undo then no keeps everything', () => {
    setDrawn([7, 22])
    render(<DrawScreen />)
    click('ひとつ もどす')
    click('いいえ')
    expect(count()).toBe('2 / 75')
    expect(screen.queryByRole('button', { name: 'はい' })).toBeNull()
  })

  it('[001/AC5.3] undo is disabled when nothing is drawn', () => {
    render(<DrawScreen />)
    expect(screen.getByRole('button', { name: 'ひとつ もどす' })).toBeDisabled()
  })

  it('[001/AC6.1] reset then yes clears all numbers', () => {
    setDrawn([7, 22, 41])
    render(<DrawScreen />)
    click('さいしょから')
    click('はい')
    expect(count()).toBe('0 / 75')
    expect(coloured()).toEqual([])
  })

  it('[001/AC6.2] reset then no keeps all numbers', () => {
    setDrawn([7, 22, 41])
    render(<DrawScreen />)
    click('さいしょから')
    click('いいえ')
    expect(count()).toBe('3 / 75')
    expect(coloured()).toEqual([7, 22, 41])
  })
})

describe('DrawScreen: share the card', () => {
  const qrModules = () => {
    const svg = screen.getByTestId('qr')
    const size = Number(svg.getAttribute('data-size'))
    const dark = new Set(
      [...svg.querySelectorAll('rect[data-module]')].map((r) => `${r.getAttribute('x')},${r.getAttribute('y')}`),
    )
    return { size, dark }
  }

  it('[001/AC9.1] shows a QR code and the card URL, and the QR code encodes that URL', async () => {
    const QRCode = await import('qrcode')
    setDrawn([7, 22])
    render(<DrawScreen />)
    click('カードを くばる')
    const url = screen.getByTestId('share-url').textContent ?? ''
    expect(url).toContain('#/card')
    expect(url.startsWith(`${window.location.origin}${window.location.pathname}#/card`)).toBe(true)

    const expected = QRCode.create(url, { errorCorrectionLevel: 'M' }).modules
    const { size, dark } = qrModules()
    expect(size).toBe(expected.size)
    for (let y = 0; y < expected.size; y++) {
      for (let x = 0; x < expected.size; x++) {
        expect(dark.has(`${x + 4},${y + 4}`)).toBe(Boolean(expected.get(y, x)))
      }
    }
  })

  it('[002/AC5.1] puts the title into the card URL and the QR code', async () => {
    const QRCode = await import('qrcode')
    localStorage.setItem('bingo.title', JSON.stringify({ title: 'アクシオ クリスマス ビンゴ' }))
    render(<DrawScreen />)
    click('カードを くばる')
    const url = screen.getByTestId('share-url').textContent ?? ''
    expect(url).toContain('#/card?t=')
    expect(new URLSearchParams(url.split('?')[1]).get('t')).toBe('アクシオ クリスマス ビンゴ')
    const expected = QRCode.create(url, { errorCorrectionLevel: 'M' }).modules
    const { size, dark } = qrModules()
    expect(size).toBe(expected.size)
    for (let y = 0; y < expected.size; y++) {
      for (let x = 0; x < expected.size; x++) {
        expect(dark.has(`${x + 4},${y + 4}`)).toBe(Boolean(expected.get(y, x)))
      }
    }
  })

  it('[001/AC9.2] closing returns to the draw screen with the same numbers', () => {
    setDrawn([7, 22])
    render(<DrawScreen />)
    click('カードを くばる')
    click('とじる')
    expect(screen.queryByTestId('qr')).toBeNull()
    expect(count()).toBe('2 / 75')
  })
})

describe('DrawScreen: voice', () => {
  it('[001/AC8.1] [002/AC1.1] reads only "なな" once when voice is on and 7 is drawn', () => {
    const speak = vi.spyOn(speech.speaker, 'speak').mockImplementation(() => {})
    fixRandomTo(7)
    render(<DrawScreen />)
    click('こえで よむ')
    expect(screen.getByRole('button', { name: 'こえで よむ' })).toHaveAttribute('aria-pressed', 'true')
    click('ひく')
    advance(2000)
    advance(800) // sound is on by default, so reading starts 0.8s after the result (spec 002 R10)
    expect(speak).toHaveBeenCalledTimes(1)
    expect(speak).toHaveBeenCalledWith('なな')
    expect(speak.mock.calls[0]![0]).not.toContain('ビー')
  })

  it('[001/AC8.2] does not read when the screen was just opened', () => {
    const speak = vi.spyOn(speech.speaker, 'speak').mockImplementation(() => {})
    render(<DrawScreen />)
    expect(screen.getByRole('button', { name: 'こえで よむ' })).toHaveAttribute('aria-pressed', 'false')
    click('ひく')
    advance(3000)
    expect(speak).not.toHaveBeenCalled()
  })
})

describe('DrawScreen: title', () => {
  const title = () => screen.getByTestId('title').textContent
  const setTitle = (t: string) => localStorage.setItem('bingo.title', JSON.stringify({ title: t }))
  const typeTitle = (value: string) => fireEvent.change(screen.getByLabelText('なまえ'), { target: { value } })

  it('[002/AC2.1] shows ビンゴたいかい at the top on first open', () => {
    render(<DrawScreen />)
    expect(title()).toBe('ビンゴたいかい')
  })

  it('[002/AC3.1] changes the title', () => {
    render(<DrawScreen />)
    click('なまえを かえる')
    typeTitle('アクシオ クリスマス ビンゴ')
    click('きめる')
    expect(title()).toBe('アクシオ クリスマス ビンゴ')
    expect(screen.queryByLabelText('なまえ')).toBeNull()
  })

  it('[002/AC3.2] an empty title goes back to ビンゴたいかい', () => {
    setTitle('アクシオ クリスマス ビンゴ')
    render(<DrawScreen />)
    click('なまえを かえる')
    typeTitle('')
    click('きめる')
    expect(title()).toBe('ビンゴたいかい')
  })

  it('[002/AC3.3] cancel keeps the title', () => {
    setTitle('アクシオ クリスマス ビンゴ')
    render(<DrawScreen />)
    click('なまえを かえる')
    typeTitle('べつの なまえ')
    click('やめる')
    expect(title()).toBe('アクシオ クリスマス ビンゴ')
  })

  it('[002/AC3.4] keeps only 30 characters', () => {
    render(<DrawScreen />)
    click('なまえを かえる')
    typeTitle('あ'.repeat(31))
    expect(screen.getByLabelText('なまえ')).toHaveValue('あ'.repeat(30))
    click('きめる')
    expect(title()).toBe('あ'.repeat(30))
  })

  it('[002/AC3.5] trims spaces and keeps kanji, numbers and emoji', () => {
    render(<DrawScreen />)
    click('なまえを かえる')
    typeTitle('　理事会 ビンゴ 2026🎄　')
    click('きめる')
    expect(title()).toBe('理事会 ビンゴ 2026🎄')
  })

  it('[002/AC4.1] keeps the title and the numbers after reloading', () => {
    setTitle('アクシオ クリスマス ビンゴ')
    setDrawn([7, 22])
    const first = render(<DrawScreen />)
    first.unmount()
    render(<DrawScreen />)
    expect(title()).toBe('アクシオ クリスマス ビンゴ')
    expect(count()).toBe('2 / 75')
  })

  it('[002/AC4.2] reset clears numbers but keeps the title', () => {
    setTitle('アクシオ クリスマス ビンゴ')
    setDrawn([7, 22])
    render(<DrawScreen />)
    click('さいしょから')
    click('はい')
    expect(count()).toBe('0 / 75')
    expect(title()).toBe('アクシオ クリスマス ビンゴ')
  })
})

describe('DrawScreen: sound', () => {
  const spySound = () => ({
    start: vi.spyOn(sound, 'startRoll').mockImplementation(() => {}),
    stop: vi.spyOn(sound, 'stopRoll').mockImplementation(() => {}),
    hit: vi.spyOn(sound, 'hit').mockImplementation(() => {}),
  })
  const soundButton = () => screen.getByRole('button', { name: 'おと' })

  it('[002/AC8.1] plays the roll for 2 seconds, then stops it and plays the hit, in this order', () => {
    const s = spySound()
    render(<DrawScreen />)
    click('ひく')
    expect(s.start).toHaveBeenCalledTimes(1)
    expect(s.stop).not.toHaveBeenCalled()
    advance(1999)
    expect(s.hit).not.toHaveBeenCalled()
    advance(1)
    expect(s.stop).toHaveBeenCalledTimes(1)
    expect(s.hit).toHaveBeenCalledTimes(1)
    const order = [s.start, s.stop, s.hit].map((m) => m.mock.invocationCallOrder[0]!)
    expect(order).toEqual([...order].sort((a, b) => a - b))
  })

  it('[002/AC8.2] pressing again stops the roll and plays the hit once at that moment', () => {
    const s = spySound()
    render(<DrawScreen />)
    click('ひく')
    advance(1000)
    click('ひく')
    expect(s.stop).toHaveBeenCalledTimes(1)
    expect(s.hit).toHaveBeenCalledTimes(1)
    advance(2000)
    expect(s.stop).toHaveBeenCalledTimes(1)
    expect(s.hit).toHaveBeenCalledTimes(1)
  })

  it('[002/AC9.1] sound is on when first opened', () => {
    render(<DrawScreen />)
    expect(soundButton()).toHaveAttribute('aria-pressed', 'true')
  })

  it('[002/AC9.2] plays nothing when sound is off', () => {
    const s = spySound()
    render(<DrawScreen />)
    click('おと')
    click('ひく')
    advance(2000)
    expect(s.start).not.toHaveBeenCalled()
    expect(s.stop).not.toHaveBeenCalled()
    expect(s.hit).not.toHaveBeenCalled()
    expect(count()).toBe('1 / 75')
  })

  it('[002/AC9.3] keeps sound off after reloading', () => {
    const first = render(<DrawScreen />)
    click('おと')
    first.unmount()
    render(<DrawScreen />)
    expect(soundButton()).toHaveAttribute('aria-pressed', 'false')
  })

  it('[002/AC10.1] starts reading 0.8 seconds after the hit when sound and voice are on', () => {
    const s = spySound()
    const speak = vi.spyOn(speech.speaker, 'speak').mockImplementation(() => {})
    fixRandomTo(7)
    render(<DrawScreen />)
    click('こえで よむ')
    click('ひく')
    advance(2000)
    expect(s.hit).toHaveBeenCalledTimes(1)
    expect(speak).not.toHaveBeenCalled()
    advance(799)
    expect(speak).not.toHaveBeenCalled()
    advance(1)
    expect(speak).toHaveBeenCalledTimes(1)
    expect(speak).toHaveBeenCalledWith('なな')
  })

  it('does not read the old number after undo within 0.8 seconds', () => {
    const speak = vi.spyOn(speech.speaker, 'speak').mockImplementation(() => {})
    render(<DrawScreen />)
    click('こえで よむ')
    click('ひく')
    advance(2000)
    click('ひとつ もどす')
    click('はい')
    advance(1000)
    expect(speak).not.toHaveBeenCalled()
  })

  it('[002/AC10.2] reads at once when sound is off', () => {
    const speak = vi.spyOn(speech.speaker, 'speak').mockImplementation(() => {})
    fixRandomTo(7)
    render(<DrawScreen />)
    click('おと')
    click('こえで よむ')
    click('ひく')
    advance(2000)
    expect(speak).toHaveBeenCalledTimes(1)
    expect(speak).toHaveBeenCalledWith('なな')
  })

  it('[002/AC11.1] draws without errors when AudioContext is missing', () => {
    vi.stubGlobal('AudioContext', undefined)
    vi.stubGlobal('webkitAudioContext', undefined)
    render(<DrawScreen />)
    expect(soundButton()).toHaveAttribute('aria-pressed', 'true')
    click('ひく')
    advance(2000)
    expect(count()).toBe('1 / 75')
    vi.unstubAllGlobals()
  })
})

describe('DrawScreen: bingo celebration', () => {
  const setWinners = (count: number) => localStorage.setItem('bingo.winners', JSON.stringify({ count }))
  const bingoButton = () => screen.getByRole('button', { name: 'ビンゴ！' })
  const celebration = () => screen.queryByTestId('draw-celebration')
  const winnersBadge = () => screen.queryByTestId('winners')

  it('[003/AC1.1] shows ビンゴー！ and 1にんめ！ with confetti', () => {
    setDrawn([7, 22, 41, 60])
    render(<DrawScreen />)
    click('ビンゴ！')
    expect(celebration()).toHaveTextContent('ビンゴー！')
    expect(screen.getByTestId('winner-no').textContent).toBe('1にんめ！')
    expect(celebration()!.querySelector('.confetti')).not.toBeNull()
  })

  it('[003/AC1.2] the next press shows 2にんめ！', () => {
    setDrawn([7, 22, 41, 60])
    render(<DrawScreen />)
    click('ビンゴ！')
    click('とじる')
    click('ビンゴ！')
    expect(celebration()).toHaveTextContent('ビンゴー！')
    expect(screen.getByTestId('winner-no').textContent).toBe('2にんめ！')
  })

  it('[003/AC2.1] cannot press with only 3 numbers drawn', () => {
    setDrawn([7, 22, 41])
    render(<DrawScreen />)
    expect(bingoButton()).toBeDisabled()
  })

  it('[003/AC2.2] can press with 4 numbers drawn', () => {
    setDrawn([7, 22, 41, 60])
    render(<DrawScreen />)
    expect(bingoButton()).toBeEnabled()
  })

  it('[003/AC2.3] cannot press during the draw animation', () => {
    setDrawn([7, 22, 41, 60])
    render(<DrawScreen />)
    click('ひく')
    advance(1000)
    expect(bingoButton()).toBeDisabled()
    advance(1000)
    expect(bingoButton()).toBeEnabled()
  })

  it('[003/AC3.1] closes by itself after 5 seconds and keeps the counts', () => {
    setDrawn([7, 22, 41, 60])
    render(<DrawScreen />)
    click('ビンゴ！')
    advance(4900)
    expect(celebration()).not.toBeNull()
    advance(100)
    expect(celebration()).toBeNull()
    expect(winnersBadge()?.textContent).toBe('ビンゴ 1にん')
    expect(count()).toBe('4 / 75')
  })

  it('[003/AC3.2] closes at once with とじる', () => {
    setDrawn([7, 22, 41, 60])
    render(<DrawScreen />)
    click('ビンゴ！')
    click('とじる')
    expect(celebration()).toBeNull()
    expect(winnersBadge()?.textContent).toBe('ビンゴ 1にん')
  })

  it('[003/AC4.1] まちがえた takes one back (2 -> 1)', () => {
    setDrawn([7, 22, 41, 60])
    setWinners(1)
    render(<DrawScreen />)
    click('ビンゴ！')
    expect(screen.getByTestId('winner-no').textContent).toBe('2にんめ！')
    click('まちがえた')
    expect(celebration()).toBeNull()
    expect(winnersBadge()?.textContent).toBe('ビンゴ 1にん')
  })

  it('[003/AC4.2] まちがえた on the first one hides the count', () => {
    setDrawn([7, 22, 41, 60])
    render(<DrawScreen />)
    click('ビンゴ！')
    click('まちがえた')
    expect(celebration()).toBeNull()
    expect(winnersBadge()).toBeNull()
  })

  it('[003/AC5.1] shows no count when nobody has bingo', () => {
    render(<DrawScreen />)
    expect(winnersBadge()).toBeNull()
  })

  it('[003/AC5.2] shows ビンゴ 3にん', () => {
    setWinners(3)
    render(<DrawScreen />)
    expect(winnersBadge()?.textContent).toBe('ビンゴ 3にん')
  })

  it('[003/AC6.1] keeps the count after reloading', () => {
    setDrawn([7, 22, 41, 60, 75])
    setWinners(2)
    render(<DrawScreen />).unmount()
    render(<DrawScreen />)
    expect(winnersBadge()?.textContent).toBe('ビンゴ 2にん')
    expect(count()).toBe('5 / 75')
  })

  it('[003/AC6.2] reset sets the count to 0 and the next bingo is 1にんめ', () => {
    setDrawn([7, 22, 41, 60, 75])
    setWinners(2)
    render(<DrawScreen />)
    click('さいしょから')
    click('はい')
    expect(count()).toBe('0 / 75')
    expect(winnersBadge()).toBeNull()
    for (let i = 0; i < 4; i++) {
      click('ひく')
      advance(2000)
    }
    click('ビンゴ！')
    expect(screen.getByTestId('winner-no').textContent).toBe('1にんめ！')
  })

  it('[003/AC6.3] undo keeps the count', () => {
    setDrawn([7, 22, 41, 60, 75])
    setWinners(2)
    render(<DrawScreen />)
    click('ひとつ もどす')
    click('はい')
    expect(winnersBadge()?.textContent).toBe('ビンゴ 2にん')
    expect(count()).toBe('4 / 75')
  })

  it('[003/AC9.1] draw, undo and reset are disabled during the celebration', () => {
    setDrawn([7, 22, 41, 60])
    render(<DrawScreen />)
    click('ビンゴ！')
    for (const name of ['ひく', 'ひとつ もどす', 'さいしょから']) {
      expect(screen.getByRole('button', { name, hidden: true })).toBeDisabled()
    }
  })

  it('[003/AC9.2] drawing works again after the celebration closes', () => {
    setDrawn([7, 22, 41, 60])
    render(<DrawScreen />)
    click('ビンゴ！')
    click('とじる')
    click('ひく')
    advance(2000)
    expect(count()).toBe('5 / 75')
  })
})

describe('DrawScreen: bingo fanfare and voice', () => {
  const spyFanfare = () => vi.spyOn(sound, 'fanfare').mockImplementation(() => {})
  const spySpeak = () => vi.spyOn(speech.speaker, 'speak').mockImplementation(() => {})

  it('[003/AC7.1] plays the fanfare once when sound is on', () => {
    const fanfare = spyFanfare()
    setDrawn([7, 22, 41, 60])
    render(<DrawScreen />)
    click('ビンゴ！')
    expect(fanfare).toHaveBeenCalledTimes(1)
  })

  it('[003/AC7.2] plays no fanfare when sound is off, but still celebrates', () => {
    const fanfare = spyFanfare()
    setDrawn([7, 22, 41, 60])
    render(<DrawScreen />)
    click('おと')
    click('ビンゴ！')
    expect(fanfare).not.toHaveBeenCalled()
    expect(screen.getByTestId('draw-celebration')).toBeInTheDocument()
  })

  it('[003/AC8.1] reads ビンゴー 1.5 seconds after the fanfare when sound and voice are on', () => {
    spyFanfare()
    const speak = spySpeak()
    setDrawn([7, 22, 41, 60])
    render(<DrawScreen />)
    click('こえで よむ')
    click('ビンゴ！')
    expect(speak).not.toHaveBeenCalled()
    advance(1499)
    expect(speak).not.toHaveBeenCalled()
    advance(1)
    expect(speak).toHaveBeenCalledTimes(1)
    expect(speak).toHaveBeenCalledWith('ビンゴー')
  })

  it('[003/AC8.2] reads ビンゴー at once when sound is off', () => {
    const speak = spySpeak()
    setDrawn([7, 22, 41, 60])
    render(<DrawScreen />)
    click('おと')
    click('こえで よむ')
    click('ビンゴ！')
    expect(speak).toHaveBeenCalledTimes(1)
    expect(speak).toHaveBeenCalledWith('ビンゴー')
  })

  it('[003/AC8.3] does not read when まちがえた is pressed before the reading', () => {
    spyFanfare()
    const speak = spySpeak()
    setDrawn([7, 22, 41, 60])
    render(<DrawScreen />)
    click('こえで よむ')
    click('ビンゴ！')
    advance(1000)
    click('まちがえた')
    advance(2000)
    expect(speak).not.toHaveBeenCalled()
  })

  it('stops a pending number reading when ビンゴ！ is pressed', () => {
    const speak = spySpeak()
    spyFanfare()
    vi.spyOn(sound, 'hit').mockImplementation(() => {})
    setDrawn([7, 22, 41])
    render(<DrawScreen />)
    click('こえで よむ')
    click('ひく')
    advance(2000) // number is shown; its reading would start 0.8s later
    click('ビンゴ！')
    advance(800)
    expect(speak).not.toHaveBeenCalled()
    advance(700)
    expect(speak.mock.calls).toEqual([['ビンゴー']])
  })

  it('[003/AC8.4] does not read when voice is off', () => {
    spyFanfare()
    const speak = spySpeak()
    setDrawn([7, 22, 41, 60])
    render(<DrawScreen />)
    click('ビンゴ！')
    advance(5000)
    expect(speak).not.toHaveBeenCalled()
  })
})
