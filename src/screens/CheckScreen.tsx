import { useMemo, useState, type FormEvent } from 'react'
import { CardGrid } from '../components/CardGrid'
import { MAX_PHONE_CARD_NO, generateCard } from '../lib/card'
import { countLines } from '../lib/lines'
import { loadDrawn } from '../lib/storage'
import { text } from '../text'

/** Parse a card number typed by the host. Returns null unless it is a whole number 1..99999. */
export function parseCardNo(input: string): number | null {
  const s = input.trim().replace(/[０-９]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 0xfee0))
  if (!/^\d{1,5}$/.test(s)) return null
  const n = Number(s)
  return n >= 1 && n <= MAX_PHONE_CARD_NO ? n : null
}

export function CheckScreen() {
  const [input, setInput] = useState('')
  const [cardNo, setCardNo] = useState<number | null>(null)
  const [invalid, setInvalid] = useState(false)

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const n = parseCardNo(input)
    setCardNo(n)
    setInvalid(n === null)
  }

  const result = useMemo(() => {
    if (cardNo === null) return null
    const cells = generateCard(cardNo)
    const drawn = new Set(loadDrawn())
    const open = new Set(cells.map((n, i) => (drawn.has(n) ? i : -1)).filter((i) => i >= 0))
    return { cells, open, ...countLines(open) }
  }, [cardNo])

  return (
    <main className="check-screen">
      <h1>{text.checkTitle}</h1>
      <form className="check-form" onSubmit={onSubmit}>
        <label htmlFor="check-no">{text.checkLabel}</label>
        <input
          id="check-no"
          inputMode="numeric"
          autoComplete="off"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" className="primary">
          {text.checkButton}
        </button>
      </form>

      {invalid && <p className="error">{text.checkInvalid}</p>}

      {result && (
        <section className="check-result">
          <p className="check-verdict">{result.bingo > 0 ? text.checkBingo : text.checkNotYet}</p>
          <p className="check-counts">
            <span>
              {text.reachCount} <strong data-testid="reach-count">{result.reach}</strong>
            </span>
            <span>
              {text.bingoCount} <strong data-testid="bingo-count">{result.bingo}</strong>
            </span>
          </p>
          <p className="check-no">
            {text.cardNo} {cardNo}
          </p>
          <CardGrid cells={result.cells} open={result.open} className="check" />
        </section>
      )}

      <a className="nav" href="#/">
        {text.toDraw}
      </a>
    </main>
  )
}
