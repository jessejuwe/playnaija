import { Link, createFileRoute } from '@tanstack/react-router'
import { Button } from '@playnaija/ui'
import { useI18n } from '#/lib/i18n'

export const Route = createFileRoute('/hub')({
  component: HubPage,
})

function HubPage() {
  const { m } = useI18n()
  const games = [
    { to: '/play/free' as const, title: m.hub.cards, blurb: m.hub.cardsBlurb, felt: 'pn-felt-cards' },
    {
      to: '/play/property/$board' as const,
      params: { board: 'lagos' },
      title: m.hub.property,
      blurb: m.hub.propertyBlurb,
      felt: 'pn-felt-property',
    },
    { to: '/play/ayo' as const, title: m.hub.ayo, blurb: m.hub.ayoBlurb, felt: 'pn-felt-ayo' },
    {
      to: '/play/snooker' as const,
      title: m.hub.snooker,
      blurb: m.hub.snookerBlurb,
      felt: 'pn-felt-snooker',
    },
  ]

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <h1 className="pn-title" style={{ fontSize: '2rem' }}>
          {m.home.hub}
        </h1>
        <Link to="/lobby">
          <Button>{m.lobby.createRoom}</Button>
        </Link>
      </div>
      <p className="pn-muted">{m.hub.pick}</p>
      <div className="pn-grid">
        {games.map((g) =>
          'params' in g && g.params ? (
            <Link
              key={g.title}
              to={g.to}
              params={g.params}
              className={`pn-mode pn-table ${g.felt}`}
            >
              <strong className="pn-title">{g.title}</strong>
              <span className="pn-muted">{g.blurb}</span>
            </Link>
          ) : (
            <Link key={g.title} to={g.to} className={`pn-mode pn-table ${g.felt}`}>
              <strong className="pn-title">{g.title}</strong>
              <span className="pn-muted">{g.blurb}</span>
            </Link>
          ),
        )}
      </div>
      <div className="pn-grid">
        <Link className="pn-mode" to="/shop">
          {m.shop.title}
        </Link>
        <Link className="pn-mode" to="/creators">
          {m.creators.title}
        </Link>
        <Link className="pn-mode" to="/sponsors">
          {m.sponsors.title}
        </Link>
      </div>
    </div>
  )
}
