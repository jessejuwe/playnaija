import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { createGame, legalMoves, sow, type AyoState } from '@playnaija/rules-ayo'
import { Button } from '@playnaija/ui'
import { GameEntry } from '#/components/GameEntry'
import { useI18n } from '#/lib/i18n'
import { playSlap } from '#/lib/sound'

export const Route = createFileRoute('/play/ayo')({
  component: AyoPage,
})

function botSow(state: AyoState): AyoState {
  const moves = legalMoves(state)
  if (!moves.length) return state
  const pit = moves[Math.floor(Math.random() * moves.length)]!
  return sow(state, pit)
}

function AyoPage() {
  const { m } = useI18n()
  const [game, setGame] = useState(() => createGame())
  const legal = legalMoves(game)

  useEffect(() => {
    if (game.current !== 1 || game.winner !== null) return
    const t = setTimeout(() => setGame((g) => botSow(g)), 500)
    return () => clearTimeout(t)
  }, [game])

  return (
    <GameEntry
      title={m.ayo.title}
      blurb={`${m.ayo.yourMove} · carved board vs stall-holder bot`}
      felt="pn-felt-ayo"
      backTo="/"
    >
      <div className="pn-table pn-felt-ayo">
        <div className="pn-label">
          Stores · You {game.stores[0]} — Opp {game.stores[1]} ·{' '}
          {game.current === 0 ? m.cards.yourTurn : 'Bot turn'}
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
                <div
                  key={pit}
                  className="pn-card"
                  style={{ width: '100%', height: 64, cursor: 'default', opacity: 0.85 }}
                  aria-label={`Opp pit ${pit}: ${n}`}
                >
                  {n}
                </div>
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
              disabled={game.current !== 0 || !legal.includes(pit) || game.winner !== null}
              aria-label={`${m.ayo.sow} pit ${pit}`}
              onClick={() => {
                playSlap()
                setGame((g) => sow(g, pit))
              }}
            >
              {n}
            </button>
          ))}
        </div>
        <div style={{ marginTop: 12, display: 'flex', gap: 8, alignItems: 'center' }}>
          <Button type="button" variant="ghost" onClick={() => setGame(createGame())}>
            Reset
          </Button>
          {game.winner !== null && (
            <strong>{game.winner === 0 ? 'You win!' : 'Bot wins'} — {m.ayo.sow} again?</strong>
          )}
        </div>
      </div>
    </GameEntry>
  )
}
