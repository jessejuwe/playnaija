import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Button } from '@playnaija/ui'
import { CardsTable } from '#/components/CardsTable'
import { useI18n } from '#/lib/i18n'
import { whatsappShare } from '#/lib/share'
import { rankedShareText } from '#/lib/shareCard'
import { playSlap } from '#/lib/sound'

const LADDER = [
  { id: 'pikin', min: 0, labelKey: 'pikin' as const },
  { id: 'street', min: 1080, labelKey: 'street' as const },
  { id: 'oga', min: 1200, labelKey: 'oga' as const },
  { id: 'legend', min: 1400, labelKey: 'legend' as const },
]

function titleFor(rating: number, m: ReturnType<typeof useI18n>['m']) {
  let label = m.ladder.pikin
  for (const tier of LADDER) {
    if (rating >= tier.min) label = m.ladder[tier.labelKey]
  }
  return label
}

export const Route = createFileRoute('/play/quick')({
  component: QuickPage,
})

function QuickPage() {
  const { m } = useI18n()
  const [rating, setRating] = useState(1000)
  const [seed, setSeed] = useState(() => `qm-${Date.now().toString(36)}`)
  const [lastScore, setLastScore] = useState<number | null>(null)
  const [matching, setMatching] = useState(true)
  const title = titleFor(rating, m)

  useEffect(() => {
    const t = setTimeout(() => setMatching(false), 900)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="pn-play-page pn-market-home" style={{ display: 'grid', gap: '0.65rem' }}>
      <div className="pn-page-head">
        <h1 className="pn-title" style={{ margin: 0 }}>
          {m.cards.quick}
        </h1>
        <p className="pn-muted" style={{ margin: 0, fontSize: '0.82rem' }}>
          {title} · {rating}
          {matching ? ` · ${m.home.findOpponent}…` : ''}
        </p>
      </div>
      {!matching && (
        <CardsTable
          key={seed}
          seed={seed}
          mode="quick"
          opponentName="Suya King"
          handLabel={`${m.cards.quick} · ${title}`}
          onFinished={({ score }) => {
            playSlap()
            setLastScore(score)
            setRating((r) => r + Math.round(score / 5) - 4)
          }}
        />
      )}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            setMatching(true)
            setLastScore(null)
            setSeed(`qm-${Date.now().toString(36)}`)
            setTimeout(() => setMatching(false), 700)
          }}
        >
          {m.home.findOpponent}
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
