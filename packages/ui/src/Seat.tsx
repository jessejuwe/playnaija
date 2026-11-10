import type { ReactNode } from 'react'

export function Seat({
  label,
  occupied,
  isBot,
  children,
}: {
  label: string
  occupied?: boolean
  isBot?: boolean
  children?: ReactNode
}) {
  return (
    <div
      className="pn-panel"
      style={{
        minHeight: 96,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        opacity: occupied ? 1 : 0.65,
      }}
    >
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 12,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: 'var(--pn-gold)',
        }}
      >
        {label}
        {isBot ? ' · stall-holder' : ''}
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 18 }}>
        {children ?? (occupied ? 'Seated' : 'Open seat')}
      </div>
    </div>
  )
}
