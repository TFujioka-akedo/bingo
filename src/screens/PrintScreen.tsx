import { useEffect, useState, type FormEvent } from 'react'
import { CardGrid } from '../components/CardGrid'
import { generateCard } from '../lib/card'
import { loadTitle } from '../lib/storage'
import { text } from '../text'

const MIN = 1
const MAX = 200
const DEFAULT = 30
const PER_PAGE = 4
const NONE: ReadonlySet<number> = new Set()

export function parseCount(input: string): number | null {
  const s = input.trim()
  if (!/^\d+$/.test(s)) return null
  const n = Number(s)
  return n >= MIN && n <= MAX ? n : null
}

export function PrintScreen() {
  const [input, setInput] = useState(String(DEFAULT))
  const [invalid, setInvalid] = useState(false)
  const [title] = useState(() => loadTitle() || text.titleDefault)
  // Each valid press creates a new request so print() runs once per press, after the cards are rendered.
  const [request, setRequest] = useState<{ count: number; id: number } | null>(null)

  useEffect(() => {
    if (request) window.print()
  }, [request])

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const n = parseCount(input)
    setInvalid(n === null)
    setRequest(n === null ? null : { count: n, id: Date.now() })
  }

  const pages: number[][] = []
  for (let no = 1; request && no <= request.count; no += PER_PAGE) {
    pages.push(Array.from({ length: Math.min(PER_PAGE, request.count - no + 1) }, (_, i) => no + i))
  }

  return (
    <main className="print-screen">
      <div className="no-print">
        <h1>{text.printTitle}</h1>
        <form className="print-form" onSubmit={onSubmit}>
          <label htmlFor="print-count">{text.printLabel}</label>
          <input
            id="print-count"
            inputMode="numeric"
            autoComplete="off"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" className="primary">
            {text.printButton}
          </button>
        </form>
        {invalid && <p className="error">{text.printInvalid}</p>}
        <a className="nav" href="#/">
          {text.toDraw}
        </a>
      </div>

      <div className="print-sheets">
        {pages.map((nos) => (
          <section className="print-page" data-testid="print-page" key={nos[0]}>
            {nos.map((no) => (
              <div className="print-card" data-testid="print-card" key={no}>
                <p className="print-card-title" data-testid="print-card-title">
                  {title}
                </p>
                <p className="print-card-meta">
                  <span className="print-card-label">{text.cardNo}</span> <strong data-testid="print-card-no">{no}</strong>
                </p>
                <CardGrid cells={generateCard(no)} open={NONE} className="paper" />
              </div>
            ))}
          </section>
        ))}
      </div>
    </main>
  )
}
