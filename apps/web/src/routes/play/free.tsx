import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { charmChoices, type Charm, type CharmId } from '@playnaija/rules-cards'
import { Button } from '@playnaija/ui'
import { CardsTable } from '#/components/CardsTable'
import { useI18n } from '#/lib/i18n'

export const Route = createFileRoute('/play/free')({
  component: FreePlayPage,
})

function FreePlayPage() {
  const { m } = useI18n()
  const [seed, setSeed] = useState(() => `free-${Date.now().toString(36)}`)
  const [wins, setWins] = useState(0)
  const [charms, setCharms] = useState<CharmId[]>([])
  const [choices, setChoices] = useState<Charm[] | null>(null)
  const [alive, setAlive] = useState(true)

  function newRun() {
    setSeed(`free-${Date.now().toString(36)}`)
    setWins(0)
    setCharms([])
    setChoices(null)
    setAlive(true)
  }

  return (
    <div className="pn-play-page" style={{ display: 'grid', gap: '0.65rem' }}>
      <div className="pn-page-head" style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <h1 className="pn-title">{m.cards.freePlay}</h1>
        <Button type="button" variant="ghost" onClick={newRun}>
          New run
        </Button>
      </div>
      <p className="pn-muted" style={{ margin: 0, fontSize: '0.82rem' }}>
        streak {wins}
        {charms.length ? ` · charms ${charms.join(', ')}` : ''}
      </p>

      {!alive && (
        <div className="pn-panel">
          <strong>{m.cards.runOver}</strong>
          <div style={{ marginTop: 8 }}>
            <Button type="button" onClick={newRun}>
              Try again
            </Button>
          </div>
        </div>
      )}

      {choices && (
        <div className="pn-panel">
          <div className="pn-label">{m.cards.pickCharm}</div>
          <div className="pn-grid" style={{ marginTop: 8 }}>
            {choices.map((c) => (
              <button
                key={c.id}
                type="button"
                className="pn-mode"
                onClick={() => {
                  setCharms((x) => [...x, c.id])
                  setChoices(null)
                  setSeed(`free-${Date.now().toString(36)}`)
                }}
              >
                <strong className="pn-title">{c.name}</strong>
                <span className="pn-muted">{c.blurb}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {alive && !choices && (
        <CardsTable
          key={seed}
          seed={seed}
          mode="free"
          opponentName="Mama Put"
          handLabel={`${m.cards.freePlay} · hand ${wins + 1}`}
          onFinished={({ won }) => {
            if (!won) {
              setAlive(false)
              return
            }
            setWins((w) => w + 1)
            setChoices(charmChoices(seed, wins))
          }}
        />
      )}
    </div>
  )
}
