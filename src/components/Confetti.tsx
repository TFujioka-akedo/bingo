const COLORS = ['#e63946', '#f4a261', '#2a9d8f', '#1d3557', '#e9c46a', '#8338ec']

/** Pure CSS confetti. Pieces are placed deterministically so rendering stays stable. */
export function Confetti({ pieces = 80 }: { pieces?: number }) {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: pieces }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            background: COLORS[i % COLORS.length],
            animationDelay: `${((i * 53) % 100) / 50}s`,
            animationDuration: `${2.5 + ((i * 29) % 100) / 50}s`,
          }}
        />
      ))}
    </div>
  )
}
