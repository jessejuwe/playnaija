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
import { Mascot } from '#/components/Mascot'
import { useI18n } from '#/lib/i18n'
import { haptic } from '#/lib/haptics'
import { playLose, playSlap, playSpecial, playWin } from '#/lib/sound'
import { whatsappShare } from '#/lib/share'

export function CardsTable({
  seed,
  mode,
  onFinished,
  onSpecial,
}: {
  seed: string
  mode: 'free' | 'daily' | 'live' | 'quick'
  onFinished?: (payload: { score: number; moves: Move[]; state: GameState; won: boolean }) => void
  onSpecial?: (kind: string) => void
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
  const [flash, setFlash] = useState<string | null>(null)
  const [wildShape, setWildShape] = useState<Shape>('circle')
  const [dealt, setDealt] = useState(true)
  const finishedRef = useRef(false)

  useEffect(() => {
    finishedRef.current = false
    setDealt(false)
    setState(createGame(players, seed))
    const t = requestAnimationFrame(() => setDealt(true))
    return () => cancelAnimationFrame(t)
  }, [seed, players])

  const you = state.players[0]
  const legal = legalMoves(state, 'you')
  const yourTurn = state.players[state.currentPlayer]?.id === 'you' && !state.winnerId
  const lastCard = you.hand.length === 1 && !state.winnerId
  const mood = state.winnerId
    ? state.winnerId === 'you'
      ? 'win'
      : 'lose'
    : lastCard
      ? 'hype'
      : 'idle'

  useEffect(() => {
    if (state.winnerId) {
      if (!finishedRef.current) {
        finishedRef.current = true
        const won = state.winnerId === 'you'
        if (won) {
          playWin()
          haptic([20, 40, 20])
        } else {
          playLose()
          haptic(40)
        }
        onFinished?.({
          score: scoreRun(state, 'you'),
          moves: state.moveLog,
          state,
          won,
        })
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

  function burst(kind: string) {
    setFlash(kind)
    playSpecial()
    haptic([10, 30, 10])
    onSpecial?.(kind)
    setTimeout(() => setFlash(null), 700)
  }

  return (
    <div
      className={`pn-table pn-felt-cards ${shake ? 'pn-shake' : ''} ${dealt ? 'pn-dealt' : ''}`}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
        <div className="pn-label">
          {mode.toUpperCase()} · seed {seed}
        </div>
        <Mascot mood={mood} />
      </div>
      {flash && (
        <div className="pn-special-banner" role="status">
          {flash}
        </div>
      )}
      <div style={{ margin: '0.75rem 0' }} className="pn-muted">
        Top: {top.shape} {top.number}
        {state.pendingPick ? ` · Pick ${state.pendingPick}` : ''}
        {state.requiredShape ? ` · Shape ${state.requiredShape}` : ''}
        {yourTurn ? ` · ${m.cards.yourTurn}` : ''}
        {lastCard ? ` · ${m.cards.lastCard}` : ''}
      </div>
      <div className="pn-muted" style={{ marginBottom: 8 }}>
        Opponent hand: {state.players[1].hand.length} cards
      </div>
      <div className="pn-card-fan" style={{ marginBottom: 16 }}>
        {you.hand.map((c, i) => {
          const ok = yourTurn && legal.some((l) => l.id === c.id)
          return (
            <button
              key={c.id}
              type="button"
              className={`pn-card ${ok ? 'legal pn-glow' : 'disabled'} ${c.special ? 'pn-special-card' : ''}`}
              style={{ animationDelay: `${i * 40}ms` }}
              disabled={!ok}
              aria-label={`Play ${c.shape} ${c.number}`}
              onClick={() => {
                playSlap()
                haptic(8)
                if (c.special === 'pick2') {
                  setShake(true)
                  burst('PICK TWO!')
                  setTimeout(() => setShake(false), 320)
                } else if (c.special === 'hold') burst('HOLD ON!')
                else if (c.special === 'suspension') burst('SUSPEND!')
                else if (c.special === 'market') burst('GO TO MARKET!')
                else if (c.special === 'wild20') burst('WILD 20!')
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
          onClick={() => {
            haptic(6)
            setState((s) => drawCard(s, 'you'))
          }}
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
              {state.winnerId === 'you' ? m.cards.youWin : m.cards.youLose} ·{' '}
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
