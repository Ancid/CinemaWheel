import { useLayoutEffect, useRef, type ReactNode } from 'react'
import './curtain-reveal.css'

type CurtainRevealProps = {
  status: 'idle' | 'playing' | 'completed'
  onComplete: () => void
  onClose: () => void
  children: ReactNode
}

export default function CurtainRevealAnimation({ status, onComplete, onClose, children }: CurtainRevealProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const visible = status !== 'idle'
  const revealing = status === 'playing'

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!visible || !dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [visible])

  useLayoutEffect(() => {
    if (status === 'completed') dialogRef.current?.querySelector<HTMLButtonElement>('.close-result')?.focus()
  }, [status])

  return <dialog
    ref={dialogRef}
    className="cinema-result-dialog"
    aria-label="Выпавший фильм"
    data-revealing={revealing || undefined}
    onAnimationEnd={event => {
      if (revealing && event.target === event.currentTarget &&
        (event.animationName === 'cinema-reveal' || event.animationName === 'cinema-reveal-reduced')) {
        onComplete()
      }
    }}
    onCancel={event => {
      event.preventDefault()
      onClose()
    }}
    onClick={event => {
      if (event.target === event.currentTarget) onClose()
    }}
  >
    <div className="cinema-result-panel">
      <div inert={status !== 'completed'}>{children}</div>
      {status !== 'completed' && <div className="velvet-curtain" aria-hidden="true">
        <div className="velvet-leaf velvet-leaf-left">
          <img src="/cinema/velvet-curtain.webp" alt="" draggable={false} />
        </div>
        <div className="velvet-leaf velvet-leaf-right">
          <img src="/cinema/velvet-curtain.webp" alt="" draggable={false} />
        </div>
      </div>}
    </div>
  </dialog>
}
