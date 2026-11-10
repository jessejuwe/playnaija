import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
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
import { shapeLabel } from '#/components/whot/ShapeGlyph'
import { WhotCardBack, WhotCardFace } from '#/components/whot/WhotCard'
import { useCardDrag } from '#/components/whot/useCardDrag'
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
  const [rejectPulse, setRejectPulse] = useState(false)
  const [wildShape, setWildShape] = useState<Shape>('circle')
  const [logLines, setLogLines] = useState<string[]>([])
  const finishedRef = useRef(false)
  const dropZoneRef = useRef<HTMLDivElement>(null)
  const wildShapeRef = useRef(wildShape)
  const stateRef = useRef(state)
  wildShapeRef.current = wildShape
  stateRef.current = state

  useEffect(() => {
    finishedRef.current = false
    setLogLines([])
    setState(createGame(players, seed))
  }, [seed, players])

  const you = state.players[0]!
  const opp = state.players[1]!
  const legal = useMemo(() => legalMoves(state, 'you'), [state])
  const legalIds = useMemo(() => new Set(legal.map((c) => c.id)), [legal])
  const yourTurn = state.players[state.currentPlayer]?.id === 'you' && !state.winnerId
  const top = state.discard[state.discard.length - 1]!
  const callShape = state.requiredShape ?? (top.shape === 'wild' ? wildShape : top.shape)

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

  const burst = useCallback(
    (kind: string) => {
      setFlash(kind)
      playSpecial()
      haptic([10, 30, 10])
      onSpecial?.(kind)
      setTimeout(() => setFlash(null), 700)
    },
    [onSpecial],
  )

  const playYourCard = useCallback(
    (cardId: string) => {
      const s = stateRef.current
      const card = s.players[0]?.hand.find((c) => c.id === cardId)
      if (!card) return
      if (s.players[s.currentPlayer]?.id !== 'you' || s.winnerId) return
      if (!legalMoves(s, 'you').some((c) => c.id === cardId)) return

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

      const next = playCard(
        s,
        'you',
        cardId,
        card.special === 'wild20' ? wildShapeRef.current : undefined,
      )
      stateRef.current = next
      setState(next)
      setLogLines((lines) =>
        [`You played ${card.number} ${shapeLabel(card.shape)}`, ...lines].slice(0, 4),
      )
    },
    [
      burst,
      m.cards.shoutHold,
      m.cards.shoutMarket,
      m.cards.shoutPickTwo,
      m.cards.shoutSuspend,
      m.cards.shoutWild,
    ],
  )

  function goMarket() {
    if (!yourTurn) return
    haptic(6)
    setLogLines((lines) => [`You · ${m.cards.goToMarket}`, ...lines].slice(0, 4))
    setState((s) => drawCard(s, 'you'))
  }

  const onReject = useCallback(() => {
    haptic([8, 40, 8])
    setRejectPulse(true)
    setTimeout(() => setRejectPulse(false), 280)
  }, [])

  const { drag, overDrop, dragging, onPointerDown, onPointerMove, onPointerUp, onPointerCancel } =
    useCardDrag({
      enabled: yourTurn,
      dropZoneRef,
      onDropPlay: playYourCard,
      onReject,
      onTapPlay: playYourCard,
    })

  const dragCard = drag ? you.hand.find((c) => c.id === drag.cardId) : null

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
    <div
      className={[
        'pn-felt',
        shake ? 'pn-shake' : '',
        dragging ? 'is-dragging-card' : '',
        rejectPulse ? 'is-reject' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="pn-felt-top">
        <div className="pn-opp" title={`Opponent · ${opp.name}`}>
          <div className="pn-opp-avatar" aria-hidden>
            {opp.name.slice(0, 1)}
          </div>
          <div>
            <div className="pn-opp-name">{opp.name}</div>
            <div className="pn-opp-meta">{modeLabel}</div>
          </div>
        </div>
        <div
          className="pn-opp-hand"
          title={`${opp.name} has ${opp.hand.length} cards`}
          aria-label={`${opp.name} hand: ${opp.hand.length} cards`}
        >
          <div className="pn-mini-back" aria-hidden />
          <span className="pn-opp-count">×{opp.hand.length}</span>
        </div>
      </div>

      {flash && (
        <div className="pn-special-banner" role="status">
          {flash}
        </div>
      )}

      <div className="pn-felt-center">
        <button
          type="button"
          className="pn-pile pn-pile-market"
          disabled={!yourTurn}
          onClick={goMarket}
          aria-label={m.cards.goToMarket}
        >
          <WhotCardBack count={state.deck.length} />
          <span className="pn-pile-hint">{m.cards.goToMarket}</span>
        </button>

        <div
          ref={dropZoneRef}
          className={[
            'pn-drop-zone',
            dragging ? 'is-armed' : '',
            overDrop ? 'is-over' : '',
            rejectPulse ? 'is-reject' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-label={`Discard ${top.shape} ${top.number}. Drop a legal card here.`}
        >
          <div className="pn-pile pn-pile-discard">
            <WhotCardFace card={top} disabled compact={false} />
          </div>
          <span className="pn-drop-hint">{dragging ? (overDrop ? 'Drop to play' : 'Drop here') : 'Play here'}</span>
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

      <div
        className="pn-hand-fan"
        style={{ '--fan-n': you.hand.length } as React.CSSProperties}
        aria-label="Your hand — drag legal cards to discard, or tap"
      >
        {you.hand.map((c, i) => {
          const ok = yourTurn && legalIds.has(c.id)
          const isGhost = drag?.cardId === c.id && drag.active
          const mid = (you.hand.length - 1) / 2
          const fanI = i - mid
          return (
            <div
              key={c.id}
              className="pn-hand-slot"
              style={{ '--fan-i': fanI, zIndex: ok ? 40 + i : 10 + i } as React.CSSProperties}
            >
              <WhotCardFace
                card={c}
                legal={ok}
                raised={ok && !dragging}
                disabled={!ok}
                ghost={isGhost}
                onPointerDown={ok ? (e) => onPointerDown(c.id, e) : undefined}
                onPointerMove={ok ? onPointerMove : undefined}
                onPointerUp={ok ? onPointerUp : undefined}
                onPointerCancel={ok ? onPointerCancel : undefined}
                onClick={() => playYourCard(c.id)}
              />
            </div>
          )
        })}
      </div>

      {drag && dragCard && (
        <div
          className={`pn-drag-layer ${drag.active ? 'is-active' : 'is-snap'}`}
          style={{
            transform: `translate3d(${drag.x}px, ${drag.y}px, 0)`,
            width: drag.width,
            height: drag.height,
          }}
          aria-hidden
        >
          <WhotCardFace card={dragCard} legal raised dragging />
        </div>
      )}

      {!state.winnerId && (
        <div className="pn-market-cta">
          <Button
            type="button"
            className="pn-market-btn"
            disabled={!yourTurn}
            onClick={goMarket}
          >
            {m.cards.goToMarket}
          </Button>
          {yourTurn && legal.some((c) => c.special === 'wild20') && (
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
          {yourTurn && (
            <p className="pn-drag-tip">Drag a lit card onto the discard — or tap it.</p>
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
