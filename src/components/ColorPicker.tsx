import type { CSSProperties } from 'react'
import { Check } from 'lucide-react'
import { paints } from '../data/vehicle'
export function ColorPicker({
  selected,
  onChange,
}: {
  selected: number
  onChange: (n: number) => void
}) {
  return (
    <div className="paint-picker">
      <div className="paint-options" role="group" aria-label="Exterior paint color">
        {paints.map((paint, i) => (
          <button
            key={paint.name}
            type="button"
            className={`paint-swatch ${selected === i ? 'selected' : ''}`}
            style={{ '--paint': paint.color } as CSSProperties}
            onClick={() => onChange(i)}
            aria-label={paint.name}
            aria-pressed={selected === i}
          >
            {selected === i && <Check size={12} />}
          </button>
        ))}
      </div>
      <span className="paint-name">
        {paints[selected].name}
        <span> {paints[selected].label}</span>
      </span>
    </div>
  )
}
