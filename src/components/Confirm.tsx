import { useEffect, useRef } from 'react'
import { text } from '../text'

type Props = {
  message: string
  onYes: () => void
  onNo: () => void
}

/** A simple yes / no dialog with large buttons. */
export function Confirm({ message, onYes, onNo }: Props) {
  const noRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    noRef.current?.focus()
  }, [])
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={message}>
      <div className="dialog">
        <p className="dialog-message">{message}</p>
        <div className="dialog-buttons">
          <button type="button" className="primary" onClick={onYes}>
            {text.yes}
          </button>
          <button type="button" ref={noRef} onClick={onNo}>
            {text.no}
          </button>
        </div>
      </div>
    </div>
  )
}
