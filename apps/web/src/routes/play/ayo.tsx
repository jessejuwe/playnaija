import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { createGame, legalMoves, sow } from '@playnaija/rules-ayo'
import { Button } from '@playnaija/ui'
import { useI18n } from '#/lib/i18n'

export const Route = createFileRoute('/play/ayo')({
  component: AyoPage,
})

function AyoPage() {
  const { m } = useI18n()
  const [game, setGame] = useState(() => createGame())
  const legal = legalMoves(game)

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <h1 className="pn-title">{m.ayo.title}</h1>
      <p className="pn-muted">{m.ayo.yourMove}</p>
      <div className="pn-table pn-felt-ayo">
        <div className="pn-label">
          Stores · You {game.stores[0]} — Opp {game.stores[1]} · turn P{game.current}
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(6, 1fr)',
            gap: 8,
            marginTop: 12,
          }}
        >
          {game.pits
            .slice(6)
            .reverse()
            .map((n, idx) => {
              const pit = 11 - idx
              return (
                <button
                  key={pit}
                  type="button"
                  className="pn-card"
                  style={{ width: '100%', height: 64 }}
                  disabled={game.current !== 1 || !legal.includes(pit)}
                  onClick={() => setGame((g) => sow(g, pit))}
                >
                  {n}
                </button>
              )
            })}
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(6, 1fr)',
            gap: 8,
            marginTop: 8,
          }}
        >
          {game.pits.slice(0, 6).map((n, pit) => (
            <button
              key={pit}
              type="button"
              className="pn-card"
              style={{ width: '100%', height: 64 }}
              disabled={game.current !== 0 || !legal.includes(pit)}
              onClick={() => setGame((g) => sow(g, pit))}
            >
              {n}
            </button>
          ))}
        </div>
        <div style={{ marginTop: 12 }}>
          <Button type="button" variant="ghost" onClick={() => setGame(createGame())}>
            Reset
          </Button>
          {game.winner !== null && <strong style={{ marginLeft: 12 }}>Winner P{game.winner}</strong>}
        </div>
      </div>
    </div>
  )
}
