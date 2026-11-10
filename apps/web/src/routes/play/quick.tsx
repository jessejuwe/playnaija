import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '@playnaija/ui'
import { CardsTable } from '#/components/CardsTable'
import { useI18n } from '#/lib/i18n'
import { whatsappShare } from '#/lib/share'
import { rankedShareText } from '#/lib/shareCard'
import { playSlap } from '#/lib/sound'

const LADDER = ['Pikin', 'Street', 'Oga', 'Legend'] as const

export const Route = createFileRoute('/play/quick')({
  component: QuickPage,
})

function QuickPage() {
  const { m } = useI18n()
  const [title, setTitle] = useState<(typeof LADDER)[number]>('Pikin')
  const [rating, setRating] = useState(1000)
  const [seed, setSeed] = useState(() => `qm-${Date.now().toString(36)}`)
  const [lastScore, setLastScore] = useState<number | null>(null)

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
        key={seed}
        seed={seed}
        mode="quick"
        onFinished={({ score }) => {
          playSlap()
          setLastScore(score)
          const next = rating + Math.round(score / 5)
          setRating(next)
          setTitle(LADDER[Math.min(LADDER.length - 1, Math.max(0, Math.floor((next - 1000) / 80)))]!)
        }}
      />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            setSeed(`qm-${Date.now().toString(36)}`)
            setLastScore(null)
          }}
        >
          Rematch
        </Button>
        {lastScore !== null && (
          <Button
            type="button"
            onClick={() =>
              whatsappShare(
                rankedShareText({
                  mode: 'Quick Match',
                  score: lastScore,
                  title,
                  seed,
                  origin: typeof window !== 'undefined' ? window.location.origin : undefined,
                }),
              )
            }
          >
            {m.cards.share}
          </Button>
        )}
      </div>
    </div>
  )
}
