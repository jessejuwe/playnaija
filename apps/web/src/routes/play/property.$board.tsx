import { Link, createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import {
  buyPlot,
  canBuy,
  createGame,
  endTurn,
  rollDice,
  type BoardId,
  type PropertyGame,
} from '@playnaija/rules-property'
import { Button } from '@playnaija/ui'
import { GameEntry } from '#/components/GameEntry'
import { useI18n } from '#/lib/i18n'
import { playSlap } from '#/lib/sound'

export const Route = createFileRoute('/play/property/$board')({
  component: PropertyPage,
})

function botAct(game: PropertyGame): PropertyGame {
  let g = rollDice(game)
  if (canBuy(g) && Math.random() > 0.4) {
    try {
      g = buyPlot(g)
    } catch {
      /* broke */
    }
  }
  return endTurn(g)
}

function PropertyPage() {
  const { m } = useI18n()
  const { board: boardParam } = Route.useParams()
  const boardId = (['lagos', 'abuja', 'ph'].includes(boardParam)
    ? boardParam
    : 'lagos') as BoardId
  const [game, setGame] = useState(() =>
    createGame(boardId, [
      { id: 'you', name: 'You' },
      { id: 'bot', name: 'Landlord', isBot: true },
    ]),
  )

  useEffect(() => {
    setGame(
      createGame(boardId, [
        { id: 'you', name: 'You' },
        { id: 'bot', name: 'Landlord', isBot: true },
      ]),
    )
  }, [boardId])

  useEffect(() => {
    const cur = game.players[game.current]
    if (!cur?.isBot || game.winnerId) return
    const t = setTimeout(() => setGame((g) => botAct(g)), 600)
    return () => clearTimeout(t)
  }, [game])

  const me = game.players.find((p) => p.id === 'you')!
  const turn = game.players[game.current]
  const tile = game.tiles[turn.position]
  const owned = Object.entries(game.ownership).filter(([, o]) => o.ownerId === 'you')

  const boardTitle =
    boardId === 'lagos' ? m.property.lagos : boardId === 'abuja' ? m.property.abuja : m.property.ph

  return (
    <GameEntry
      title={`${m.property.title} · ${boardTitle}`}
      blurb="Original property run — ₦ plots, Panti, slang Chance. Not Monopoly™."
      felt="pn-felt-property"
      backTo="/"
    >
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {(['lagos', 'abuja', 'ph'] as BoardId[]).map((b) => (
          <Link key={b} to="/play/property/$board" params={{ board: b }}>
            <Button variant={b === boardId ? 'primary' : 'ghost'}>{b}</Button>
          </Link>
        ))}
      </div>
      <div className="pn-table pn-felt-property">
        <div className="pn-label">
          You ₦{me.cash} · Landlord ₦{game.players[1].cash} · turn {turn.name}
          {turn.inPanti ? ` · ${m.property.panti}` : ''}
        </div>
        <div className="pn-title" style={{ fontSize: '1.25rem', margin: '8px 0' }}>
          {tile.name}
        </div>
        <div className="pn-muted" style={{ marginBottom: 8 }}>
          Last roll: {game.lastRoll ? game.lastRoll.join(' + ') : '—'} · plots owned: {owned.length}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button
            type="button"
            disabled={!!game.winnerId || turn.id !== 'you'}
            onClick={() => {
              playSlap()
              setGame((g) => rollDice(g))
            }}
          >
            {m.property.roll}
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={!canBuy(game) || turn.id !== 'you'}
            onClick={() => setGame((g) => buyPlot(g))}
          >
            {m.property.buy}
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={turn.id !== 'you' || !!game.winnerId}
            onClick={() => setGame((g) => endTurn(g))}
          >
            {m.property.endTurn}
          </Button>
        </div>
        <ul style={{ marginTop: 12, maxHeight: 160, overflow: 'auto' }}>
          {game.log.slice(-8).map((l, i) => (
            <li key={i} className="pn-muted">
              {l}
            </li>
          ))}
        </ul>
        {game.winnerId && <strong>Winner: {game.winnerId === 'you' ? 'You' : 'Landlord'}</strong>}
      </div>
    </GameEntry>
  )
}
