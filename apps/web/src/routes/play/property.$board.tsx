import { Link, createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import {
  buyPlot,
  canBuy,
  createGame,
  endTurn,
  rollDice,
  type BoardId,
} from '@playnaija/rules-property'
import { Button } from '@playnaija/ui'
import { useI18n } from '#/lib/i18n'

export const Route = createFileRoute('/play/property/$board')({
  component: PropertyPage,
})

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
  const me = game.players[game.current]
  const tile = game.tiles[me.position]

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <h1 className="pn-title">
        {m.property.title} ·{' '}
        {boardId === 'lagos' ? m.property.lagos : boardId === 'abuja' ? m.property.abuja : m.property.ph}
      </h1>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {(['lagos', 'abuja', 'ph'] as BoardId[]).map((b) => (
          <Link key={b} to="/play/property/$board" params={{ board: b }}>
            <Button variant={b === boardId ? 'primary' : 'ghost'}>{b}</Button>
          </Link>
        ))}
      </div>
      <div className="pn-table pn-felt-property">
        <div className="pn-label">
          {me.name} · ₦{me.cash} · {tile.name}
          {me.inPanti ? ` · ${m.property.panti}` : ''}
        </div>
        <div className="pn-muted" style={{ margin: '8px 0' }}>
          Last roll: {game.lastRoll ? game.lastRoll.join(' + ') : '—'}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button type="button" onClick={() => setGame((g) => rollDice(g))} disabled={!!game.winnerId}>
            {m.property.roll}
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={!canBuy(game)}
            onClick={() => setGame((g) => buyPlot(g))}
          >
            {m.property.buy}
          </Button>
          <Button type="button" variant="ghost" onClick={() => setGame((g) => endTurn(g))}>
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
        {game.winnerId && <strong>Winner: {game.winnerId}</strong>}
      </div>
    </div>
  )
}
