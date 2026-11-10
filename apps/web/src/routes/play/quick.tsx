import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { CardsTable } from '#/components/CardsTable'
import { useI18n } from '#/lib/i18n'

const LADDER = ['Pikin', 'Street', 'Oga', 'Legend'] as const

export const Route = createFileRoute('/play/quick')({
  component: QuickPage,
})

function QuickPage() {
  const { m } = useI18n()
  const [title, setTitle] = useState<(typeof LADDER)[number]>('Pikin')
  const [rating, setRating] = useState(1000)

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <h1 className="pn-title">{m.cards.quick}</h1>
      <div className="pn-panel">
        Ladder: <strong>{title}</strong> · rating {rating}
        <div className="pn-muted" style={{ marginTop: 6 }}>
          {m.ladder.pikin} → {m.ladder.legend} · nothing staked
        </div>
      </div>
      <CardsTable
        seed={`qm-${rating}`}
        mode="quick"
        onFinished={({ score }) => {
          const next = rating + Math.round(score / 5)
          setRating(next)
          setTitle(LADDER[Math.min(LADDER.length - 1, Math.floor((next - 1000) / 80))] ?? 'Pikin')
        }}
      />
    </div>
  )
}
