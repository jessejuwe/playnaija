import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { Button } from '@playnaija/ui'

export function GameEntry({
  title,
  blurb,
  felt,
  children,
  backTo = '/hub',
}: {
  title: string
  blurb: string
  felt: string
  children: ReactNode
  backTo?: string
}) {
  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <div className={`pn-panel ${felt}`}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <div>
            <h1 className="pn-title" style={{ fontSize: '1.75rem', margin: 0 }}>
              {title}
            </h1>
            <p className="pn-muted" style={{ margin: '0.35rem 0 0' }}>
              {blurb}
            </p>
          </div>
          <Link to={backTo}>
            <Button variant="ghost">More games</Button>
          </Link>
        </div>
      </div>
      {children}
    </div>
  )
}
