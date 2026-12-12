import { useMemo } from 'react'
import QRCode from 'qrcode'

const QUIET = 4

/** QR code drawn as SVG on the page. Nothing is sent to any service. */
export function QrCode({ value, label }: { value: string; label: string }) {
  const modules = useMemo(() => QRCode.create(value, { errorCorrectionLevel: 'M' }).modules, [value])
  const total = modules.size + QUIET * 2
  const cells: { x: number; y: number }[] = []
  for (let y = 0; y < modules.size; y++) {
    for (let x = 0; x < modules.size; x++) {
      if (modules.get(y, x)) cells.push({ x: x + QUIET, y: y + QUIET })
    }
  }
  return (
    <svg
      className="qr"
      data-testid="qr"
      data-size={modules.size}
      viewBox={`0 0 ${total} ${total}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
    >
      <rect width={total} height={total} fill="#fff" />
      {cells.map(({ x, y }) => (
        <rect key={`${x},${y}`} data-module="" x={x} y={y} width={1} height={1} fill="#000" />
      ))}
    </svg>
  )
}
