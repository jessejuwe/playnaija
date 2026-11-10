import { createFileRoute } from '@tanstack/react-router'
import { useCallback, useState } from 'react'
import type { Move } from '@playnaija/rules-cards'
import { Button } from '@playnaija/ui'
import { CardsTable } from '#/components/CardsTable'
import { useI18n } from '#/lib/i18n'
import { getDailyBoard, submitDailyRun } from '#/server/daily'

export const Route = createFileRoute('/play/daily')({
  loader: () => getDailyBoard(),
  component: DailyPage,
})

function DailyPage() {
  const { m } = useI18n()
  const data = Route.useLoaderData()
  const [msg, setMsg] = useState('')
  const [board, setBoard] = useState(data)
  const [submitted, setSubmitted] = useState(false)

  const onFinished = useCallback(
    async (payload: { score: number; moves: Move[] }) => {
      if (submitted) return
      const res = await submitDailyRun({
        data: { name: 'You', moves: payload.moves, playerIds: ['you', 'bot'] },
      })
      if (res.ok) {
        setSubmitted(true)
        setMsg(`Verified · score ${res.score}${res.updated ? ' (best kept)' : ''}`)
        const fresh = await getDailyBoard()
        setBoard(fresh)
      } else setMsg(res.reason ?? 'Verify failed')
    },
    [submitted],
  )

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <h1 className="pn-title">{m.cards.daily}</h1>
      <p className="pn-muted">
        Shared Lagos seed <code>{board.seed}</code> — server replays your moves to verify.
      </p>
      <CardsTable seed={board.seed} mode="daily" onFinished={onFinished} />
      {msg && (
        <div className="pn-panel" role="status">
          {msg}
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
