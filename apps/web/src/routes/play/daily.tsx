import { createFileRoute } from '@tanstack/react-router'
import { useCallback, useMemo, useState } from 'react'
import {
  charmChoices,
  type Charm,
  type CharmId,
  type Move,
} from '@playnaija/rules-cards'
import { Button } from '@playnaija/ui'
import { CardsTable } from '#/components/CardsTable'
import { useI18n } from '#/lib/i18n'
import { whatsappShare } from '#/lib/share'
import { rankedShareText } from '#/lib/shareCard'
import { getDailyBoard, submitDailyRun } from '#/server/daily'

export const Route = createFileRoute('/play/daily')({
  loader: () => getDailyBoard(),
  component: DailyPage,
})

function DailyPage() {
  const { m } = useI18n()
  const data = Route.useLoaderData()
  const [board, setBoard] = useState(data)
  const [hand, setHand] = useState(1)
  const [charms, setCharms] = useState<CharmId[]>([])
  const [picking, setPicking] = useState(false)
  const [choices, setChoices] = useState<Charm[]>([])
  const [handScores, setHandScores] = useState<number[]>([])
  const [allMoves, setAllMoves] = useState<Move[]>([])
  const [msg, setMsg] = useState('')
  const [done, setDone] = useState(false)

  const handSeed = useMemo(() => `${board.seed}:h${hand}`, [board.seed, hand])

  const onFinished = useCallback(
    async (payload: { score: number; moves: Move[] }) => {
      if (done || picking) return
      const scores = [...handScores, payload.score]
      const moves = [...allMoves, ...payload.moves]
      setHandScores(scores)
      setAllMoves(moves)

      if (hand < 3) {
        setChoices(charmChoices(board.seed, hand))
        setPicking(true)
        return
      }

      const res = await submitDailyRun({
        data: {
          name: 'You',
          moves,
          playerIds: ['you', 'bot'],
          charms,
          handScores: scores,
        },
      })
      if (res.ok) {
        setDone(true)
        setMsg(`Verified · score ${res.score}`)
        setBoard(await getDailyBoard())
      } else setMsg(res.reason ?? 'Verify failed')
    },
    [allMoves, board.seed, charms, done, hand, handScores, picking],
  )

  function pickCharm(c: Charm) {
    const next = [...charms, c.id]
    setCharms(next)
    setPicking(false)
    setHand((h) => h + 1)
  }

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <h1 className="pn-title">{m.cards.daily}</h1>
      <div className="pn-panel">
        <div className="pn-label">{m.cards.bossToday}</div>
        <strong className="pn-title" style={{ fontSize: '1.2rem' }}>
          {board.boss.name}
        </strong>
        <p className="pn-muted">{board.boss.blurb}</p>
        <p className="pn-muted">
          {m.cards.handOf} {Math.min(hand, 3)} {m.cards.ofHands} 3 · seed <code>{board.seed}</code>
        </p>
        {charms.length > 0 && (
          <p className="pn-muted">Charms: {charms.join(', ')}</p>
        )}
      </div>

      {!done && !picking && (
        <CardsTable
          key={handSeed}
          seed={handSeed}
          mode="daily"
          opponentName={board.boss.name}
          handLabel={`${m.cards.daily} · ${m.cards.handOf} ${Math.min(hand, 3)}`}
          onFinished={onFinished}
        />
      )}

      {picking && (
        <div className="pn-panel">
          <div className="pn-label">{m.cards.pickCharm}</div>
          <div className="pn-grid" style={{ marginTop: 8 }}>
            {choices.map((c) => (
              <button key={c.id} type="button" className="pn-mode" onClick={() => pickCharm(c)}>
                <strong className="pn-title">{c.name}</strong>
                <span className="pn-muted">{c.blurb}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {msg && (
        <div className="pn-panel" role="status">
          {msg}
          {done && (
            <div style={{ marginTop: 8 }}>
              <Button
                type="button"
                onClick={() =>
                  whatsappShare(
                    rankedShareText({
                      mode: 'Daily Deal',
                      score: board.leaderboard[0]?.score ?? handScores.reduce((a, b) => a + b, 0),
                      seed: board.seed,
                      origin: typeof window !== 'undefined' ? window.location.origin : undefined,
                    }),
                  )
                }
              >
                {m.cards.share}
              </Button>
            </div>
          )}
        </div>
      )}

      <div className="pn-panel">
        <div className="pn-label">Leaderboard</div>
        {board.leaderboard.length === 0 && (
          <p className="pn-muted">No scores yet — open the market.</p>
        )}
        <ol>
          {board.leaderboard.map((e, i) => (
            <li key={`${e.name}-${i}`}>
              {e.name} — {e.score}
            </li>
          ))}
        </ol>
        <Button type="button" variant="ghost" onClick={() => getDailyBoard().then(setBoard)}>
          Refresh
        </Button>
      </div>
    </div>
  )
}
