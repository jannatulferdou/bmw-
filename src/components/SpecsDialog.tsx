import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { modelName, specifications } from '../data/vehicle'

export function SpecsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) element.showModal()
    if (!open && element.open) element.close()
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])
  return (
    <dialog
      ref={dialog}
      className="spec-dialog"
      aria-labelledby="spec-dialog-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          const box = event.currentTarget.getBoundingClientRect()
          if (
            event.clientX < box.left ||
            event.clientX > box.right ||
            event.clientY < box.top ||
            event.clientY > box.bottom
          )
            onClose()
        }
      }}
    >
      <div className="dialog-heading">
        <div>
          <span className="eyebrow">THE DETAILS</span>
          <h2 id="spec-dialog-title">{modelName}</h2>
        </div>
        <button
          className="icon-button"
          onClick={onClose}
          aria-label="Close specifications"
          autoFocus
        >
          <X size={21} />
        </button>
      </div>
      <dl className="spec-list">
        {specifications.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="fine-print">
        Figures describe the 530 hp Competition Coupé with M xDrive. Equipment and specifications
        vary by model year and market. Confirm details with your BMW dealer.
      </p>
    </dialog>
  )
}
