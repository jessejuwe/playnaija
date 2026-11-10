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
import { shapeLabel } from '#/components/whot/ShapeGlyph'
import { WhotCardBack, WhotCardFace } from '#/components/whot/WhotCard'
import { useI18n } from '#/lib/i18n'
import { haptic } from '#/lib/haptics'
import { playLose, playSlap, playSpecial, playWin } from '#/lib/sound'
import { whatsappShare } from '#/lib/share'

export function CardsTable({
  seed,
  mode,
  opponentName = 'Mama Put',
  handLabel,
  onFinished,
  onSpecial,
}: {
  seed: string
  mode: 'free' | 'daily' | 'live' | 'quick'
  opponentName?: string
  handLabel?: string
  onFinished?: (payload: { score: number; moves: Move[]; state: GameState; won: boolean }) => void
  onSpecial?: (kind: string) => void
}) {
  const { m } = useI18n()
  const players = useMemo(
    () => [
      { id: 'you', name: 'You' },
      { id: 'bot', name: opponentName, isBot: true },
    ],
    [opponentName],
  )
  const [state, setState] = useState(() => createGame(players, seed))
  const [shake, setShake] = useState(false)
  const [flash, setFlash] = useState<string | null>(null)
  const [wildShape, setWildShape] = useState<Shape>('circle')
  const [logLines, setLogLines] = useState<string[]>([])
  const finishedRef = useRef(false)

  useEffect(() => {
    finishedRef.current = false
    setLogLines([])
    setState(createGame(players, seed))
  }, [seed, players])

  const you = state.players[0]!
  const opp = state.players[1]!
  const legal = legalMoves(state, 'you')
  const yourTurn = state.players[state.currentPlayer]?.id === 'you' && !state.winnerId
  const lastCard = you.hand.length === 1 && !state.winnerId
  const top = state.discard[state.discard.length - 1]!
  const callShape = state.requiredShape ?? (top.shape === 'wild' ? wildShape : top.shape)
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
        onFinished?.({ score: scoreRun(state, 'you'), moves: state.moveLog, state, won })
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
          const next = playCard(s, move.playerId, move.cardId, move.chosenShape)
          const played = next.discard[next.discard.length - 1]!
          setLogLines((lines) =>
            [`${cur.name} played ${played.number} ${shapeLabel(played.shape)}`, ...lines].slice(0, 4),
          )
          return next
        }
        setLogLines((lines) => [`${cur.name} · ${m.cards.goToMarket}`, ...lines].slice(0, 4))
        return drawCard(s, move.playerId, move.count)
      })
    }, 500)
    return () => clearTimeout(t)
  }, [state, onFinished, m.cards.goToMarket])

  function burst(kind: string) {
    setFlash(kind)
    playSpecial()
    haptic([10, 30, 10])
    onSpecial?.(kind)
    setTimeout(() => setFlash(null), 700)
  }

  function playYourCard(cardId: string) {
    const card = you.hand.find((c) => c.id === cardId)
    if (!card) return
    playSlap()
    haptic(8)
    if (card.special === 'pick2') {
      setShake(true)
      burst(m.cards.shoutPickTwo)
      setTimeout(() => setShake(false), 320)
    } else if (card.special === 'hold') burst(m.cards.shoutHold)
    else if (card.special === 'suspension') burst(m.cards.shoutSuspend)
    else if (card.special === 'market') burst(m.cards.shoutMarket)
    else if (card.special === 'wild20') burst(m.cards.shoutWild)
    setState((s) => {
      const next = playCard(s, 'you', cardId, card.special === 'wild20' ? wildShape : undefined)
      setLogLines((lines) =>
        [`You played ${card.number} ${shapeLabel(card.shape)}`, ...lines].slice(0, 4),
      )
      return next
    })
  }

  function goMarket() {
    if (!yourTurn) return
    haptic(6)
    setLogLines((lines) => [`You · ${m.cards.goToMarket}`, ...lines].slice(0, 4))
    setState((s) => drawCard(s, 'you'))
  }

  const modeLabel =
    handLabel ??
    (mode === 'free'
      ? m.cards.freePlay
      : mode === 'daily'
        ? m.cards.daily
        : mode === 'live'
          ? m.cards.live
          : m.cards.quick)

  return (
    <div className={`pn-felt ${shake ? 'pn-shake' : ''}`}>
      <div className="pn-felt-top">
        <div className="pn-opp">
          <div className="pn-opp-avatar" aria-hidden>
            {opp.name.slice(0, 1)}
          </div>
          <div>
            <div className="pn-opp-name">{opp.name}</div>
            <div className="pn-opp-meta">{modeLabel}</div>
          </div>
        </div>
        <div className="pn-opp-hand" title={`${opp.hand.length} cards`}>
          <div className="pn-mini-back" />
          <span>×{opp.hand.length}</span>
        </div>
        <Mascot mood={mood} />
      </div>

      {flash && (
        <div className="pn-special-banner" role="status">
          {flash}
        </div>
      )}

      <div className="pn-felt-center">
        <button
          type="button"
          className="pn-pile"
          disabled={!yourTurn}
          onClick={goMarket}
          aria-label={m.cards.goToMarket}
        >
          <WhotCardBack count={state.deck.length} />
        </button>
        <div className="pn-pile" aria-label={`Discard ${top.shape} ${top.number}`}>
          <WhotCardFace card={top} disabled />
        </div>
      </div>

      <div className="pn-turn-row">
        {yourTurn ? (
          <span className="pn-turn-pill">{m.cards.yourTurn}</span>
        ) : state.winnerId ? (
          <span className="pn-turn-pill is-done">
            {state.winnerId === 'you' ? m.cards.youWin : m.cards.youLose}
          </span>
        ) : (
          <span className="pn-turn-pill is-wait">{opp.name}…</span>
        )}
        <span className="pn-call-pill">● {shapeLabel(callShape)}</span>
      </div>

      <ul className="pn-move-log" aria-live="polite">
        {logLines.map((line, i) => (
          <li key={`${line}-${i}`}>{line}</li>
        ))}
      </ul>

      <div className="pn-hand-fan">
        {you.hand.map((c) => {
          const ok = yourTurn && legal.some((l) => l.id === c.id)
          return (
            <WhotCardFace
              key={c.id}
              card={c}
              legal={ok}
              raised={ok}
              disabled={!ok}
              onClick={() => playYourCard(c.id)}
            />
          )
        })}
      </div>

      {yourTurn && (
        <div className="pn-market-cta">
          <Button type="button" className="pn-market-btn" onClick={goMarket}>
            {m.cards.goToMarket}
          </Button>
          {legal.some((c) => c.special === 'wild20') && (
            <label className="pn-label" style={{ marginTop: 8 }}>
              {m.cards.wildShape}{' '}
              <select
                value={wildShape}
                onChange={(e) => setWildShape(e.target.value as Shape)}
              >
                {(['circle', 'triangle', 'cross', 'square', 'star'] as Shape[]).map((s) => (
                  <option key={s} value={s}>
                    {shapeLabel(s)}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      )}

      {state.winnerId && (
        <div className="pn-felt-footer">
          <strong>{scoreRun(state, 'you')} pts</strong>
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              whatsappShare(
                `PlayNaija ${mode} score: ${scoreRun(state, 'you')} (seed ${seed}) — beat that!`,
              )
            }
          >
            {m.cards.share}
          </Button>
        </div>
      )}
    </div>
  )
}
