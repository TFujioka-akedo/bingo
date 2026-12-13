import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { LETTERS, TOTAL, letterOf, pickNext } from '../lib/draw'
import { createRng } from '../lib/rng'
import { loadDrawn, loadSound, loadTitle, loadWinners, saveDrawn, saveSound, saveTitle, saveWinners } from '../lib/storage'
import { Confetti } from '../components/Confetti'
import { sound } from '../lib/sound'
import { limitTitle, normalizeTitle } from '../lib/title'
import { Confirm } from '../components/Confirm'
import { QrCode } from '../components/QrCode'
import { speaker, speechText } from '../lib/speech'
import { text } from '../text'

const ROLL_MS = 2000
const ROLL_TICK_MS = 80
const RECENT = 5
/** Reading starts this long after the hit sound when sound is on (spec 002 R10). */
const VOICE_AFTER_HIT_MS = 800
/** Bingo celebration (spec 003). */
const MIN_DRAWN_FOR_BINGO = 4
const CELEBRATION_MS = 5000
/** Reading "ビンゴー" starts this long after the fanfare when sound is on (spec 003 R8). */
const VOICE_AFTER_FANFARE_MS = 1500

/** URL of the phone card screen, carrying the current title (spec 002 R5). */
export function cardUrl(title: string): string {
  return `${window.location.origin}${window.location.pathname}#/card?t=${encodeURIComponent(title)}`
}

export function DrawScreen() {
  const [drawn, setDrawn] = useState<number[]>(() => loadDrawn())
  const [rolling, setRolling] = useState<number | null>(null)
  const [asking, setAsking] = useState<'undo' | 'reset' | null>(null)
  const [sharing, setSharing] = useState(false)
  const [title, setTitle] = useState(() => loadTitle())
  const [titleDraft, setTitleDraft] = useState<string | null>(null)
  const [winners, setWinners] = useState(() => loadWinners())
  const [celebrating, setCelebrating] = useState(false)
  const celebrationTimers = useRef<{ close?: ReturnType<typeof setTimeout>; voice?: ReturnType<typeof setTimeout> }>({})
  const changeWinners = (next: number) => {
    setWinners(next)
    saveWinners(next)
  }
  const stopCelebrationTimers = () => {
    clearTimeout(celebrationTimers.current.close)
    clearTimeout(celebrationTimers.current.voice)
    celebrationTimers.current = {}
  }
  const closeCelebration = () => {
    stopCelebrationTimers()
    setCelebrating(false)
  }
  // R8: voice starts off every time the screen opens (not saved).
  const [voice, setVoice] = useState(false)
  const voiceRef = useRef(voice)
  useEffect(() => {
    voiceRef.current = voice
  }, [voice])
  const [soundOn, setSoundOn] = useState(() => loadSound())
  const soundRef = useRef(soundOn)
  useEffect(() => {
    soundRef.current = soundOn
    saveSound(soundOn)
  }, [soundOn])
  // True while a drum roll is playing, so it is always stopped exactly once.
  const rollPlaying = useRef(false)
  const voiceTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const pending = useRef<number | null>(null)
  const timers = useRef<{ tick?: ReturnType<typeof setInterval>; done?: ReturnType<typeof setTimeout> }>({})

  useEffect(() => {
    saveDrawn(drawn)
  }, [drawn])

  const stopTimers = () => {
    clearInterval(timers.current.tick)
    clearTimeout(timers.current.done)
    timers.current = {}
  }
  useEffect(
    () => () => {
      stopTimers()
      clearTimeout(voiceTimer.current)
      stopCelebrationTimers()
      if (rollPlaying.current) {
        rollPlaying.current = false
        sound.stopRoll()
      }
    },
    [],
  )

  const finish = useCallback(() => {
    stopTimers()
    const n = pending.current
    pending.current = null
    setRolling(null)
    if (n === null) return
    setDrawn((d) => (d.includes(n) ? d : [...d, n]))
    const withSound = soundRef.current
    if (rollPlaying.current) {
      rollPlaying.current = false
      sound.stopRoll()
    }
    if (withSound) sound.hit()
    if (voiceRef.current) {
      const say = () => speaker.speak(speechText(n))
      clearTimeout(voiceTimer.current)
      if (withSound) voiceTimer.current = setTimeout(say, VOICE_AFTER_HIT_MS)
      else say()
    }
  }, [])

  const onDraw = () => {
    if (pending.current !== null) {
      finish()
      return
    }
    const n = pickNext(drawn)
    if (n === null) return
    pending.current = n
    clearTimeout(voiceTimer.current)
    if (soundRef.current) {
      rollPlaying.current = true
      sound.startRoll()
    }
    // A separate generator for the visual effect so it does not affect the real draw.
    const visual = createRng(Date.now())
    const randomFace = () => 1 + Math.floor(visual() * TOTAL)
    setRolling(randomFace())
    timers.current.tick = setInterval(() => setRolling(randomFace()), ROLL_TICK_MS)
    timers.current.done = setTimeout(finish, ROLL_MS)
  }

  const isRolling = rolling !== null
  const shown = rolling ?? drawn[drawn.length - 1] ?? null
  const allDrawn = drawn.length >= TOTAL && !isRolling
  const drawnSet = new Set(drawn)
  const recent = drawn.slice(-RECENT).reverse()

  const shownTitle = title || text.titleDefault
  const canBingo = drawn.length >= MIN_DRAWN_FOR_BINGO && !isRolling && !celebrating

  const onBingo = () => {
    if (!canBingo) return
    clearTimeout(voiceTimer.current) // do not read the last number over the celebration
    changeWinners(winners + 1)
    setCelebrating(true)
    stopCelebrationTimers()
    celebrationTimers.current.close = setTimeout(closeCelebration, CELEBRATION_MS)
    if (soundOn) sound.fanfare()
    if (voice) {
      const say = () => speaker.speak(text.bingoSpeech)
      if (soundOn) celebrationTimers.current.voice = setTimeout(say, VOICE_AFTER_FANFARE_MS)
      else say()
    }
  }

  const decideTitle = (e: FormEvent) => {
    e.preventDefault()
    const next = normalizeTitle(titleDraft ?? '')
    setTitle(next)
    saveTitle(next)
    setTitleDraft(null)
  }

  return (
    <main className="draw">
      <header className="draw-title">
        {titleDraft === null ? (
          <>
            <h1 data-testid="title">{shownTitle}</h1>
            <button type="button" className="small" onClick={() => setTitleDraft(title)}>
              {text.editTitle}
            </button>
          </>
        ) : (
          <form className="title-form" onSubmit={decideTitle}>
            <label htmlFor="title-input">{text.titleLabel}</label>
            <input
              id="title-input"
              autoFocus
              autoComplete="off"
              value={titleDraft}
              onChange={(e) => setTitleDraft(limitTitle(e.target.value))}
            />
            <button type="submit" className="primary">
              {text.decide}
            </button>
            <button type="button" onClick={() => setTitleDraft(null)}>
              {text.cancel}
            </button>
          </form>
        )}
        {winners > 0 && (
          <p className="winners" data-testid="winners">
            {text.winners(winners)}
          </p>
        )}
        <span className="spacer" />
        <nav className="draw-links">
          <a className="nav" href="#/check">
            {text.toCheck}
          </a>
          <a className="nav" href="#/print">
            {text.toPrint}
          </a>
        </nav>
      </header>
      <section className="stage" aria-live="polite">
        {shown === null ? (
          <p className="waiting">{text.waiting}</p>
        ) : (
          <div className={`ball${isRolling ? ' rolling' : ''}`}>
            <span className="ball-letter" data-testid="current-letter">
              {letterOf(shown)}
            </span>
            <span className="ball-number" data-testid="current-number">
              {shown}
            </span>
          </div>
        )}
        {allDrawn && <p className="all-drawn">{text.allDrawn}</p>}
        <button type="button" className="primary draw-button" onClick={onDraw} disabled={allDrawn || celebrating}>
          {text.draw}
        </button>
      </section>

      <aside className="side">
        <div className="summary">
          <p className="count">
            <span className="label">{text.drawnCount}</span>
            <strong data-testid="drawn-count">
              {drawn.length} / {TOTAL}
            </strong>
          </p>
          <div className="recent">
            <span className="label">{text.recent}</span>
            <ol>
              {recent.map((n) => (
                <li key={n} data-testid="recent-item">
                  {n}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="board" aria-label={text.board}>
          {LETTERS.map((l, c) => (
            <div className="board-col" key={l}>
              <div className="board-head">{l}</div>
              {Array.from({ length: 15 }, (_, i) => c * 15 + i + 1).map((n) => (
                <div
                  key={n}
                  className="board-cell"
                  data-testid={`board-${n}`}
                  data-drawn={drawnSet.has(n) ? 'true' : 'false'}
                >
                  {n}
                </div>
              ))}
            </div>
          ))}
        </div>
      </aside>

      <nav className="tools">
        <button type="button" onClick={() => setAsking('undo')} disabled={isRolling || celebrating || drawn.length === 0}>
          {text.undo}
        </button>
        <button type="button" className="danger" onClick={() => setAsking('reset')} disabled={isRolling || celebrating || drawn.length === 0}>
          {text.reset}
        </button>
        <button
          type="button"
          aria-pressed={soundOn}
          className={soundOn ? 'toggle on' : 'toggle'}
          onClick={() => {
            if (soundOn && rollPlaying.current) {
              rollPlaying.current = false
              sound.stopRoll()
            }
            setSoundOn(!soundOn)
          }}
        >
          {text.sound} <span aria-hidden="true">{soundOn ? text.voiceOn : text.voiceOff}</span>
        </button>
        <button type="button" aria-pressed={voice} className={voice ? 'toggle on' : 'toggle'} onClick={() => setVoice((v) => !v)}>
          {text.voice} <span aria-hidden="true">{voice ? text.voiceOn : text.voiceOff}</span>
        </button>
        <span className="spacer" />
        <button type="button" className="bingo-button" onClick={onBingo} disabled={!canBingo}>
          {text.bingoButton}
        </button>
        <button type="button" className="primary" onClick={() => setSharing(true)}>
          {text.share}
        </button>
      </nav>

      {sharing && (
        <div className="overlay share" role="dialog" aria-modal="true" aria-label={text.share}>
          <div className="share-box">
            <QrCode value={cardUrl(shownTitle)} label={text.share} />
            <p className="share-hint">{text.shareHint}</p>
            <p className="share-url" data-testid="share-url">
              {cardUrl(shownTitle)}
            </p>
            <button type="button" className="primary" onClick={() => setSharing(false)}>
              {text.close}
            </button>
          </div>
        </div>
      )}

      {celebrating && (
        <div
          className="overlay celebration"
          role="dialog"
          aria-modal="true"
          aria-label={text.bingoCelebration}
          data-testid="draw-celebration"
        >
          <Confetti />
          <div className="celebration-box">
            <p className="celebration-title big">{text.bingoCelebration}</p>
            <p className="celebration-winner" data-testid="winner-no">
              {text.winnerNo(winners)}
            </p>
            <div className="dialog-buttons">
              <button type="button" className="primary" onClick={closeCelebration}>
                {text.close}
              </button>
              <button
                type="button"
                onClick={() => {
                  changeWinners(Math.max(0, winners - 1))
                  closeCelebration()
                }}
              >
                {text.mistake}
              </button>
            </div>
          </div>
        </div>
      )}

      {asking === 'undo' && (
        <Confirm
          message={text.undoConfirm}
          onYes={() => {
            clearTimeout(voiceTimer.current)
            setDrawn((d) => d.slice(0, -1))
            setAsking(null)
          }}
          onNo={() => setAsking(null)}
        />
      )}
      {asking === 'reset' && (
        <Confirm
          message={text.resetConfirm}
          onYes={() => {
            clearTimeout(voiceTimer.current)
            setDrawn([])
            changeWinners(0)
            setAsking(null)
          }}
          onNo={() => setAsking(null)}
        />
      )}
    </main>
  )
}
