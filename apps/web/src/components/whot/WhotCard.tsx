import type { Card } from '@playnaija/rules-cards'
import { ShapeGlyph, specialLabel } from './ShapeGlyph'

export function WhotCardFace({
  card,
  raised,
  legal,
  onClick,
  disabled,
  compact,
}: {
  card: Card
  raised?: boolean
  legal?: boolean
  onClick?: () => void
  disabled?: boolean
  compact?: boolean
}) {
  const label = specialLabel(card.special)
  const w = compact ? 56 : 68
  const h = compact ? 78 : 96
  return (
    <button
      type="button"
      className={`pn-whot-card ${legal ? 'is-legal' : ''} ${raised ? 'is-raised' : ''} ${disabled ? 'is-disabled' : ''}`}
      style={{ width: w, height: h }}
      disabled={disabled}
      aria-label={`${card.shape} ${card.number}${label ? ` ${label}` : ''}`}
      onClick={onClick}
    >
      <span className="pn-whot-corner tl">
        {card.number}
        <ShapeGlyph shape={card.shape} size={12} />
      </span>
      <span className="pn-whot-center">
        <ShapeGlyph shape={card.shape} size={compact ? 28 : 36} />
        <strong>{card.number}</strong>
      </span>
      <span className="pn-whot-corner br">
        {card.number}
        <ShapeGlyph shape={card.shape} size={12} />
      </span>
      {label && <span className="pn-whot-special">{label}</span>}
    </button>
  )
}

export function WhotCardBack({ count }: { count?: number }) {
  return (
    <div className="pn-whot-back" aria-label={count != null ? `${count} left in market` : 'Draw pile'}>
      <div className="pn-whot-back-pattern" />
      <div className="pn-whot-back-seal">PN</div>
      {count != null && <span className="pn-whot-pile-count">{count} left</span>}
    </div>
  )
}
