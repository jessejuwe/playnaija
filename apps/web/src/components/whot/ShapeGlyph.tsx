import type { Shape } from '@playnaija/rules-cards'

const COLORS: Record<Shape | 'wild', string> = {
  circle: '#E5322D',
  triangle: '#FF6B1A',
  cross: '#2B2A8F',
  square: '#0A8F4E',
  star: '#F5B700',
  wild: '#E91E8C',
}

export function shapeLabel(shape: Shape | 'wild') {
  if (shape === 'wild') return 'Wild'
  return shape[0]!.toUpperCase() + shape.slice(1)
}

export function ShapeGlyph({
  shape,
  size = 36,
}: {
  shape: Shape | 'wild'
  size?: number
}) {
  const c = COLORS[shape]
  const s = size
  if (shape === 'circle') {
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" aria-hidden>
        <circle cx="20" cy="20" r="14" fill="none" stroke={c} strokeWidth="5" />
      </svg>
    )
  }
  if (shape === 'triangle') {
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" aria-hidden>
        <path d="M20 6 L34 32 H6 Z" fill="none" stroke={c} strokeWidth="5" strokeLinejoin="round" />
      </svg>
    )
  }
  if (shape === 'cross') {
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" aria-hidden>
        <path d="M12 12 L28 28 M28 12 L12 28" fill="none" stroke={c} strokeWidth="5" strokeLinecap="round" />
      </svg>
    )
  }
  if (shape === 'square') {
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" aria-hidden>
        <rect x="8" y="8" width="24" height="24" fill="none" stroke={c} strokeWidth="5" rx="2" />
      </svg>
    )
  }
  if (shape === 'star') {
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" aria-hidden>
        <path
          d="M20 4 L24 16 H36 L26 24 L30 36 L20 28 L10 36 L14 24 L4 16 H16 Z"
          fill={c}
          stroke="#0D0B24"
          strokeWidth="1.5"
        />
      </svg>
    )
  }
  return (
    <svg width={s} height={s} viewBox="0 0 40 40" aria-hidden>
      <text x="20" y="26" textAnchor="middle" fontSize="18" fontWeight="800" fill={c}>
        20
      </text>
    </svg>
  )
}

export function specialLabel(special?: string) {
  switch (special) {
    case 'pick2':
      return 'PICK TWO'
    case 'hold':
      return 'HOLD ON'
    case 'suspension':
      return 'SUSPEND'
    case 'market':
      return 'MARKET'
    case 'wild20':
      return 'WILD 20'
    default:
      return null
  }
}
