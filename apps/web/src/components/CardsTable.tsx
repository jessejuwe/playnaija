import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import {
  botChoose,
  createGame,
  drawCard,
  legalMoves,
  playCard,
  scoreRun,
  type Card,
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
import {
  playCardSfx,
  playDeal,
  playDraw,
  playIllegal,
  playLose,
  playSpecialKind,
  playWin,
} from '#/lib/sound'
import { whatsappShare } from '#/lib/share'

const TURN_MS = 30_000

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
  const [rejectPulse, setRejectPulse] = useState(false)
  const [wildShape, setWildShape] = useState<Shape>('circle')
  const [eventText, setEventText] = useState<string | null>(null)
  const [eventAccent, setEventAccent] = useState<'you' | 'opp' | 'special' | null>(null)
  const [turnLeft, setTurnLeft] = useState(1)
  const [peekCluster, setPeekCluster] = useState<number | null>(null)
  const finishedRef = useRef(false)
  const dropZoneRef = useRef<HTMLDivElement>(null)
  const wildShapeRef = useRef(wildShape)
  const stateRef = useRef(state)
  const turnStarted = useRef(0)
  wildShapeRef.current = wildShape
  stateRef.current = state

  useEffect(() => {
    finishedRef.current = false
    setEventText(null)
    setEventAccent(null)
    setPeekCluster(null)
    setState(createGame(players, seed))
    playDeal()
  }, [seed, players])

  const you = state.players[0]!
  const opp = state.players[1]!
  const legal = useMemo(() => legalMoves(state, 'you'), [state])
  const legalIds = useMemo(() => new Set(legal.map((c) => c.id)), [legal])
  const yourTurn = state.players[state.currentPlayer]?.id === 'you' && !state.winnerId
  const top = state.discard[state.discard.length - 1]!
  const callShape = state.requiredShape ?? (top.shape === 'wild' ? wildShape : top.shape)

  // Compress fan like a real hand — overlap grows with count; peek one cluster at a time.
  const handN = you.hand.length
  const handFanStyle = useMemo(() => {
    const cardW = 74
    const target = 300
    const overlap =
      handN <= 1
        ? 0
        : Math.max(14, Math.min(cardW - 18, Math.ceil((handN * cardW - target) / (handN - 1))))
    const rot = handN <= 6 ? 2.6 : Math.max(0.8, 2.6 - (handN - 6) * 0.18)
    return {
      '--fan-n': handN,
      '--fan-overlap': `${overlap}px`,
      '--fan-peek-overlap': `${Math.max(6, Math.round(overlap * 0.35))}px`,
      '--fan-rot': `${rot}deg`,
    } as CSSProperties
  }, [handN])

  const handClusters = useMemo(() => {
    const size = handN > 10 ? 4 : handN > 7 ? 5 : handN
    const groups: { start: number; cards: typeof you.hand }[] = []
    for (let i = 0; i < handN; i += size || 1) {
      groups.push({ start: i, cards: you.hand.slice(i, i + (size || 1)) })
    }
    return groups
  }, [you.hand, handN])

  useEffect(() => {
    setPeekCluster(null)
  }, [handN])

  // Soft turn timer bar — resets each time it becomes your turn.
  useEffect(() => {
    if (!yourTurn || state.winnerId) {
      setTurnLeft(1)
      return
    }
    turnStarted.current = performance.now()
    setTurnLeft(1)
    const id = window.setInterval(() => {
      const elapsed = performance.now() - turnStarted.current
      setTurnLeft(Math.max(0, 1 - elapsed / TURN_MS))
    }, 100)
    return () => window.clearInterval(id)
  }, [yourTurn, state.currentPlayer, state.winnerId, state.moveLog.length])

  function pushEvent(text: string, accent: 'you' | 'opp' | 'special' = 'you') {
    setEventText(text)
    setEventAccent(accent)
  }

  useEffect(() => {
    if (state.winnerId) {
      if (!finishedRef.current) {
        finishedRef.current = true
        const won = state.winnerId === 'you'
        if (won) {
          playWin()
          haptic([20, 40, 20])
          pushEvent(m.cards.youWin, 'you')
        } else {
          playLose()
          haptic(40)
          pushEvent(m.cards.youLose, 'opp')
        }
        onFinished?.({ score: scoreRun(state, 'you'), moves: state.moveLog, state, won })
      }
      return
    }
    const cur = state.players[state.currentPlayer]
    if (!cur?.isBot) return
    const t = setTimeout(() => {
      const move = botChoose(state, cur.id)
      if (move.type === 'play') {
        const next = playCard(state, move.playerId, move.cardId, move.chosenShape)
        const played = next.discard[next.discard.length - 1]!
        if (played.special) playSpecialKind(played.special)
        else playCardSfx()
        const special = played.special ? specialLabel(played.special) : null
        pushEvent(
          special
            ? `${cur.name} played ${special}`
            : `${cur.name} played ${played.number} ${shapeLabel(played.shape)}`,
          special ? 'special' : 'opp',
        )
        setState(next)
        return
      }
      playDraw()
      pushEvent(`${cur.name} · ${m.cards.goToMarket}`, 'opp')
      setState(drawCard(state, move.playerId, move.count))
    }, 280)
    return () => clearTimeout(t)
  }, [state, onFinished, m])

  const burst = useCallback(
    (
      shout: string,
      bubble: string,
      kind: 'pick2' | 'hold' | 'suspension' | 'market' | 'wild20',
    ) => {
      pushEvent(bubble, 'special')
      playSpecialKind(kind)
      haptic([10, 30, 10])
      onSpecial?.(shout)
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

      haptic(8)
      if (card.special === 'pick2') {
        setShake(true)
        burst(m.cards.shoutPickTwo, 'You played Pick Two', 'pick2')
        setTimeout(() => setShake(false), 280)
      } else if (card.special === 'hold') {
        burst(m.cards.shoutHold, 'You played Hold On', 'hold')
      } else if (card.special === 'suspension') {
        burst(m.cards.shoutSuspend, 'You played Suspension', 'suspension')
      } else if (card.special === 'market') {
        burst(m.cards.shoutMarket, 'You played General Market', 'market')
      } else if (card.special === 'wild20') {
        burst(
          m.cards.shoutWild,
          `You played Whot 20 · ${shapeLabel(wildShapeRef.current)}`,
          'wild20',
        )
      } else {
        playCardSfx()
        pushEvent(`You played ${card.number} ${shapeLabel(card.shape)}`, 'you')
      }

      const next = playCard(
        s,
        'you',
        cardId,
        card.special === 'wild20' ? wildShapeRef.current : undefined,
      )
      stateRef.current = next
      setState(next)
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
    playDraw()
    pushEvent(`You · ${m.cards.goToMarket}`, 'you')
    setState((s) => drawCard(s, 'you'))
  }

  const onReject = useCallback(() => {
    playIllegal()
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

  const turnLabel = state.winnerId
    ? state.winnerId === 'you'
      ? m.cards.youWin
      : m.cards.youLose
    : yourTurn
      ? m.cards.yourTurn
      : `${opp.name}…`

  return (
    <div
      className={[
        'pn-felt',
        shake ? 'pn-shake' : '',
        dragging ? 'is-dragging-card' : '',
        rejectPulse ? 'is-reject' : '',
        yourTurn ? 'is-your-turn' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Sparse top chrome */}
      <div className="pn-felt-chrome">
        <div className="pn-felt-chrome-left" title={`Opponent · ${opp.name}`}>
          <div className="pn-opp-avatar" aria-hidden>
            {opp.name.slice(0, 1)}
          </div>
          <div className="pn-opp-name">{opp.name}</div>
        </div>
        <div className="pn-felt-chrome-goal">{modeLabel}</div>
        <div
          className="pn-opp-hand"
          title={`${opp.name} has ${opp.hand.length} cards`}
          aria-label={`${opp.name} hand: ${opp.hand.length} cards`}
        >
          <div className="pn-mini-back" aria-hidden />
          <span className="pn-opp-count">×{opp.hand.length}</span>
        </div>
      </div>

      {/* Board: piles + event bubble */}
      <div className="pn-felt-board">
        <div className="pn-felt-center">
          <button
            type="button"
            className="pn-pile pn-pile-market"
            disabled={!yourTurn}
            onClick={goMarket}
            aria-label={m.cards.goToMarket}
          >
            <WhotCardBack count={state.deck.length} />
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
          </div>
        </div>

        <div
          className={`pn-event-bubble ${eventText ? 'is-live' : ''} ${eventAccent ? `is-${eventAccent}` : ''}`}
          role="status"
          aria-live="polite"
        >
          {eventText ?? `Call · ${shapeLabel(callShape)}`}
        </div>
      </div>

      {/* Thumb zone */}
      <div className="pn-felt-thumb">
        <div className="pn-turn-dock">
          <div className="pn-turn-timer" aria-hidden>
            <span
              className={`pn-turn-timer-fill ${yourTurn ? 'is-active' : ''}`}
              style={{ transform: `scaleX(${yourTurn ? turnLeft : 0})` }}
            />
          </div>
          <div className="pn-turn-dock-row">
            <span className="pn-call-chip">● {shapeLabel(callShape)}</span>
            <span
              className={[
                'pn-turn-badge',
                yourTurn ? 'is-you' : '',
                state.winnerId ? 'is-done' : '',
                !yourTurn && !state.winnerId ? 'is-wait' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {turnLabel}
            </span>
          </div>
        </div>

        <div className="pn-hand-tray">
          <div
            className={`pn-hand-fan ${handN > 7 ? 'is-dense' : ''}`}
            style={handFanStyle}
            aria-label="Your hand — drag legal cards to discard, or tap. Peek a stack to fan it open."
          >
          {handClusters.map((cluster, ci) => {
            const peeked = peekCluster === ci
            const showPeek = handN > 7
            const mid = (handN - 1) / 2
            return (
              <div
                key={`cluster-${ci}-${cluster.cards[0]?.id ?? ci}`}
                className={`pn-hand-cluster ${peeked ? 'is-peek' : ''}`}
              >
                {showPeek && (
                  <button
                    type="button"
                    className="pn-hand-peek"
                    aria-pressed={peeked}
                    aria-label={
                      peeked
                        ? `Collapse cards ${cluster.start + 1}–${cluster.start + cluster.cards.length}`
                        : `Peek cards ${cluster.start + 1}–${cluster.start + cluster.cards.length}`
                    }
                    onClick={() => setPeekCluster((p) => (p === ci ? null : ci))}
                  >
                    {peeked ? 'close' : `${cluster.start + 1}–${cluster.start + cluster.cards.length}`}
                  </button>
                )}
                {cluster.cards.map((c, localI) => {
                  const i = cluster.start + localI
                  const ok = yourTurn && legalIds.has(c.id)
                  const isGhost = drag?.cardId === c.id && drag.active
                  const fanI = i - mid
                  return (
                    <div
                      key={c.id}
                      className={`pn-hand-slot ${peeked ? 'is-peeked' : ''}`}
                      style={
                        {
                          '--fan-i': fanI,
                          zIndex: peeked ? 50 + localI : ok ? 40 + i : 10 + i,
                        } as CSSProperties
                      }
                    >
                      <WhotCardFace
                        card={c}
                        legal={ok}
                        raised={(ok && !dragging) || peeked}
                        /* Keep non-legal tappable when dense so a stack tap can peek */
                        disabled={!ok && !showPeek}
                        ghost={isGhost}
                        onPointerDown={ok ? (e) => onPointerDown(c.id, e) : undefined}
                        onPointerMove={ok ? onPointerMove : undefined}
                        onPointerUp={ok ? onPointerUp : undefined}
                        onPointerCancel={ok ? onPointerCancel : undefined}
                        onClick={() => {
                          if (ok) {
                            playYourCard(c.id)
                            return
                          }
                          if (showPeek) setPeekCluster((p) => (p === ci ? null : ci))
                        }}
                      />
                    </div>
                  )
                })}
              </div>
            )
          })}
          </div>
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

        {!state.winnerId ? (
          <div className="pn-thumb-cta">
            <Button
              type="button"
              className="pn-market-btn"
              disabled={!yourTurn}
              onClick={goMarket}
            >
              {m.cards.goToMarket}
            </Button>
            {yourTurn && legal.some((c) => c.special === 'wild20') && (
              <label className="pn-label pn-wild-pick">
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
        ) : (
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
    </div>
  )
}

function specialLabel(special: NonNullable<Card['special']>) {
  switch (special) {
    case 'pick2':
      return 'Pick Two'
    case 'hold':
      return 'Hold On'
    case 'suspension':
      return 'Suspension'
    case 'market':
      return 'General Market'
    case 'wild20':
      return 'Whot 20'
    default:
      return null
  }
}
