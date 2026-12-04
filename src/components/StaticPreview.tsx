import { paints } from '../data/vehicle'

export function StaticPreview({ color, onRetry }: { color: string; onRetry?: () => void }) {
  const paint = paints.find((paint) => paint.color === color) ?? paints[0]
  return (
    <div className="static-preview" data-mode={onRetry ? 'fallback' : 'loading'}>
      <img
        src={`/m4-${paint.id}.webp`}
        alt={`BMW M4 in ${paint.name}, exterior studio preview`}
        width={900}
        height={550}
      />
      <div className="static-preview-note">
        <span role="status">
          {onRetry
            ? 'Studio preview · Your build is still available'
            : 'Studio preview · Loading interactive view'}
        </span>
        {onRetry && (
          <button className="quiet-button" onClick={onRetry}>
            Try interactive view
          </button>
        )}
      </div>
    </div>
  )
}
