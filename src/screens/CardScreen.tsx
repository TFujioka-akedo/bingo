import { useEffect, useMemo, useState } from 'react'
import { CardGrid } from '../components/CardGrid'
import { Confetti } from '../components/Confetti'
import { Confirm } from '../components/Confirm'
import { generateCard, randomCardNo } from '../lib/card'
import { countLines } from '../lib/lines'
import { loadCard, loadCardTitle, saveCard, saveCardTitle, type SavedCard } from '../lib/storage'
import { normalizeTitle } from '../lib/title'
import { text } from '../text'

function newCard(except?: number): SavedCard {
  let cardNo = randomCardNo()
  // Make sure a "new" card really has a different number.
  for (let i = 0; cardNo === except && i < 10; i++) cardNo = randomCardNo()
  if (cardNo === except) cardNo = cardNo === 99999 ? 10000 : cardNo + 1
  return { cardNo, marked: [] }
}

/** Title from `#/card?t=...`, or null when the URL has none. */
function titleFromHash(hash: string): string | null {
  const query = hash.split('?')[1]
  if (query === undefined) return null
  const t = new URLSearchParams(query).get('t')
  return t === null ? null : normalizeTitle(t)
}

function initialTitle(): string {
  const fromUrl = titleFromHash(window.location.hash)
  if (fromUrl) {
    saveCardTitle(fromUrl)
    return fromUrl
  }
  return loadCardTitle()
}

export function CardScreen() {
  const [title, setTitle] = useState(initialTitle)
  // A new QR code opened in the same tab only changes the hash, so pick up its title too.
  useEffect(() => {
    const onHash = () => {
      const t = titleFromHash(window.location.hash)
      if (t) {
        saveCardTitle(t)
        setTitle(t)
      }
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  const [card, setCard] = useState<SavedCard>(() => loadCard() ?? newCard())
  const [asking, setAsking] = useState(false)
  const [celebrate, setCelebrate] = useState(false)

  useEffect(() => {
    saveCard(card)
  }, [card])

  const cells = useMemo(() => generateCard(card.cardNo), [card.cardNo])
  const open = useMemo(() => new Set(card.marked), [card.marked])
  const { reach, bingo } = countLines(open)

  const toggle = (i: number) => {
    const next = new Set(open)
    if (next.has(i)) next.delete(i)
    else next.add(i)
    if (countLines(next).bingo > bingo) setCelebrate(true)
    setCard({ ...card, marked: [...next].sort((a, b) => a - b) })
  }

  return (
    <main className="card-screen">
      <header className="card-top">
        <p className="card-title" data-testid="card-title">
          {title || text.titleDefault}
        </p>
        <span className="label">{text.cardNo}</span>
        <strong className="card-no" data-testid="card-no">
          {card.cardNo}
        </strong>
      </header>

      <div className="card-status" aria-live="polite">
        {bingo > 0 && (
          <p className="status-bingo">
            <span>{text.bingo}</span> <span data-testid="bingo-count">{bingo}</span> {text.lines}
          </p>
        )}
        {reach > 0 && (
          <p className="status-reach">
            <span>{text.reach}</span> <span data-testid="reach-count">{reach}</span> {text.lines}
          </p>
        )}
        {bingo === 0 && reach === 0 && <p className="status-hint">{text.cardHint}</p>}
      </div>

      <CardGrid cells={cells} open={open} onToggle={toggle} className="phone" />

      <button type="button" className="new-card" onClick={() => setAsking(true)}>
        {text.newCard}
      </button>

      {asking && (
        <Confirm
          message={text.newCardConfirm}
          onYes={() => {
            setCard(newCard(card.cardNo))
            setCelebrate(false)
            setAsking(false)
          }}
          onNo={() => setAsking(false)}
        />
      )}

      {celebrate && (
        <div className="overlay celebration" role="dialog" aria-modal="true" data-testid="bingo-celebration">
          <Confetti />
          <div className="celebration-box">
            <p className="celebration-title">{text.bingo}</p>
            <p className="celebration-no">
              {text.cardNo} {card.cardNo}
            </p>
            <button type="button" className="primary" onClick={() => setCelebrate(false)}>
              {text.close}
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
