import { memo } from 'react'
import type { Card } from '@playnaija/rules-cards'
import { ShapeGlyph, specialLabel } from './ShapeGlyph'

function WhotCardFaceImpl({
  card,
  raised,
  legal,
  onClick,
  disabled,
  compact,
  dragging,
  ghost,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
}: {
  card: Card
  raised?: boolean
  legal?: boolean
  onClick?: () => void
  disabled?: boolean
  compact?: boolean
  dragging?: boolean
  ghost?: boolean
  onPointerDown?: (e: React.PointerEvent<HTMLButtonElement>) => void
  onPointerMove?: (e: React.PointerEvent<HTMLButtonElement>) => void
  onPointerUp?: (e: React.PointerEvent<HTMLButtonElement>) => void
  onPointerCancel?: (e: React.PointerEvent<HTMLButtonElement>) => void
}) {
  const label = specialLabel(card.special)
  const w = compact ? 60 : 74
  const h = compact ? 84 : 104
  const canDrag = Boolean(legal && !disabled && onPointerDown)

  return (
    <button
      type="button"
      className={[
        'pn-whot-card',
        legal ? 'is-legal' : '',
        raised ? 'is-raised' : '',
        disabled ? 'is-disabled' : '',
        dragging ? 'is-dragging' : '',
        ghost ? 'is-ghost' : '',
        canDrag ? 'is-draggable' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ width: w, height: h }}
      disabled={disabled && !canDrag}
      aria-disabled={disabled || undefined}
      aria-label={`${card.shape} ${card.number}${label ? ` ${label}` : ''}${
        canDrag ? ' — drag to discard or tap to play' : ''
      }`}
      onClick={(e) => {
        if (!onPointerDown) onClick?.()
        else e.preventDefault()
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
    >
      <span className="pn-whot-corner tl">
        {card.number}
        <ShapeGlyph shape={card.shape} size={12} />
      </span>
      <span className="pn-whot-center">
        <ShapeGlyph shape={card.shape} size={compact ? 28 : 38} />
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

export const WhotCardFace = memo(WhotCardFaceImpl)

export const WhotCardBack = memo(function WhotCardBack({ count }: { count?: number }) {
  return (
    <div className="pn-whot-back" aria-label={count != null ? `${count} left in market` : 'Draw pile'}>
      <div className="pn-whot-back-pattern" />
      <div className="pn-whot-back-seal">PN</div>
      {count != null && <span className="pn-whot-pile-count">{count} left</span>}
    </div>
  )
})
