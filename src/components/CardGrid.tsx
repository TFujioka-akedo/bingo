import { FREE, FREE_INDEX } from '../lib/card'
import { LETTERS } from '../lib/draw'
import { text } from '../text'

type Props = {
  cells: readonly number[]
  open: ReadonlySet<number>
  /** When given, cells are buttons that can be pressed. */
  onToggle?: (index: number) => void
  className?: string
}

/** 5x5 bingo card used by the phone card, the check screen and the paper cards. */
export function CardGrid({ cells, open, onToggle, className }: Props) {
  return (
    <div className={`card-grid${className ? ` ${className}` : ''}`}>
      {LETTERS.map((l) => (
        <div key={l} className="card-head" aria-hidden="true">
          {l}
        </div>
      ))}
      {cells.map((n, i) => {
        const isFree = i === FREE_INDEX
        const isOpen = isFree || open.has(i)
        const label = n === FREE ? text.free : String(n)
        const common = {
          className: `card-cell${isOpen ? ' open' : ''}${isFree ? ' free' : ''}`,
          'data-testid': `cell-${i}`,
          'data-open': isOpen ? 'true' : 'false',
        }
        return onToggle ? (
          <button
            key={i}
            type="button"
            {...common}
            aria-pressed={isOpen}
            onClick={() => {
              if (!isFree) onToggle(i)
            }}
          >
            {label}
          </button>
        ) : (
          <div key={i} {...common}>
            {label}
          </div>
        )
      })}
    </div>
  )
}
