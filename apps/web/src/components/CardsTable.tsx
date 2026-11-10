import { useEffect, useMemo, useRef, useState } from 'react'
import {
  botChoose,
  createGame,
  drawCard,
  legalMoves,
  playCard,
  scoreRun,
  type GameState,
  type Move,
  type Shape,
} from '@playnaija/rules-cards'
import { Button } from '@playnaija/ui'
import { useI18n } from '#/lib/i18n'
import { playSlap } from '#/lib/sound'
import { whatsappShare } from '#/lib/share'

export function CardsTable({
  seed,
  mode,
  onFinished,
}: {
  seed: string
  mode: 'free' | 'daily' | 'live' | 'quick'
  onFinished?: (payload: { score: number; moves: Move[]; state: GameState }) => void
}) {
  const { m } = useI18n()
  const players = useMemo(
    () => [
      { id: 'you', name: 'You' },
      { id: 'bot', name: 'Mama Put', isBot: true },
    ],
    [],
  )
  const [state, setState] = useState(() => createGame(players, seed))
  const [shake, setShake] = useState(false)
  const [wildShape, setWildShape] = useState<Shape>('circle')
  const finishedRef = useRef(false)

  useEffect(() => {
    finishedRef.current = false
    setState(createGame(players, seed))
  }, [seed, players])

  const you = state.players[0]
  const legal = legalMoves(state, 'you')
  const yourTurn = state.players[state.currentPlayer]?.id === 'you' && !state.winnerId

  useEffect(() => {
    if (state.winnerId) {
      if (!finishedRef.current) {
        finishedRef.current = true
        onFinished?.({ score: scoreRun(state, 'you'), moves: state.moveLog, state })
      }
      return
    }
    const cur = state.players[state.currentPlayer]
    if (!cur?.isBot) return
    const t = setTimeout(() => {
      const move = botChoose(state, cur.id)
      setState((s) => {
        if (move.type === 'play') {
          playSlap()
          return playCard(s, move.playerId, move.cardId, move.chosenShape)
        }
        return drawCard(s, move.playerId, move.count)
      })
    }, 450)
    return () => clearTimeout(t)
  }, [state, onFinished])

  const top = state.discard[state.discard.length - 1]

  return (
    <div className={`pn-table pn-felt-cards ${shake ? 'pn-shake' : ''}`}>
      <div className="pn-label">
        {mode.toUpperCase()} · seed {seed}
      </div>
      <div style={{ margin: '0.75rem 0' }} className="pn-muted">
        Top: {top.shape} {top.number}
        {state.pendingPick ? ` · Pick ${state.pendingPick}` : ''}
        {state.requiredShape ? ` · Shape ${state.requiredShape}` : ''}
        {yourTurn ? ` · ${m.cards.yourTurn}` : ''}
      </div>
      <div className="pn-muted" style={{ marginBottom: 8 }}>
        Opponent hand: {state.players[1].hand.length} cards
      </div>
      <div className="pn-card-fan" style={{ marginBottom: 16 }}>
        {you.hand.map((c) => {
          const ok = yourTurn && legal.some((l) => l.id === c.id)
          return (
            <button
              key={c.id}
              type="button"
              className={`pn-card ${ok ? 'legal' : 'disabled'}`}
              disabled={!ok}
              aria-label={`Play ${c.shape} ${c.number}`}
              onClick={() => {
                playSlap()
                if (c.special === 'pick2') {
                  setShake(true)
                  setTimeout(() => setShake(false), 320)
                }
                setState((s) =>
                  playCard(s, 'you', c.id, c.special === 'wild20' ? wildShape : undefined),
                )
              }}
            >
              <span>{c.shape === 'wild' ? 'W' : c.shape[0].toUpperCase()}</span>
              <strong>{c.number}</strong>
            </button>
          )
        })}
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <Button
          type="button"
          variant="secondary"
          disabled={!yourTurn}
          onClick={() => setState((s) => drawCard(s, 'you'))}
        >
          {m.cards.draw}
        </Button>
        <label className="pn-label">
          Wild shape{' '}
          <select
            value={wildShape}
            onChange={(e) => setWildShape(e.target.value as Shape)}
            style={{ marginLeft: 6 }}
          >
            {(['circle', 'triangle', 'cross', 'square', 'star'] as Shape[]).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        {state.winnerId && (
          <>
            <strong>
              {state.winnerId === 'you' ? 'You cleared!' : 'Mama Put cleared'} · score{' '}
              {scoreRun(state, 'you')}
            </strong>
            <Button
              type="button"
              onClick={() =>
                whatsappShare(
                  `PlayNaija ${mode} score: ${scoreRun(state, 'you')} (seed ${seed}) — beat that!`,
                )
              }
            >
              {m.cards.share}
            </Button>
          </>
        )}
      </div>
    </div>
  )
}
