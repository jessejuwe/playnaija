import { Link, createFileRoute } from '@tanstack/react-router'
import { useI18n } from '#/lib/i18n'

export const Route = createFileRoute('/hub')({
  component: HubPage,
})

const GAMES = [
  { to: '/play/free', title: 'Cards', blurb: 'Whot-style shedding · indigo felt', felt: 'pn-felt-cards' },
  { to: '/play/property/lagos', title: 'Estate Run', blurb: 'Lagos · Abuja · PH boards', felt: 'pn-felt-property' },
  { to: '/play/ayo', title: 'Ayo', blurb: 'Seed sow + capture', felt: 'pn-felt-ayo' },
  { to: '/play/snooker', title: 'Snooker', blurb: 'Aim, pot, chalk night', felt: 'pn-felt-snooker' },
] as const

function HubPage() {
  const { m } = useI18n()
  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <h1 className="pn-title" style={{ fontSize: '2rem' }}>
        {m.home.hub}
      </h1>
      <p className="pn-muted">Pick a table. Rules stay pure packages — UI just deals the vibes.</p>
      <div className="pn-grid">
        {GAMES.map((g) => (
          <Link key={g.to} to={g.to} className={`pn-mode pn-table ${g.felt}`}>
            <strong className="pn-title">{g.title}</strong>
            <span className="pn-muted">{g.blurb}</span>
          </Link>
        ))}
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
