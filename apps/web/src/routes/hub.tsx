import { Link, createFileRoute } from '@tanstack/react-router'
import { BrandMark, Button } from '@playnaija/ui'
import { useI18n } from '#/lib/i18n'

export const Route = createFileRoute('/hub')({
  component: HubPage,
})

function HubPage() {
  const { m } = useI18n()
  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <section className="pn-hero pn-felt-cards" aria-label={m.hub.cardsHero}>
        <BrandMark size="md" />
        <h1 className="pn-title" style={{ fontSize: 'clamp(1.6rem, 4vw, 2.2rem)' }}>
          {m.hub.cardsHero}
        </h1>
        <p className="pn-muted">{m.hub.cardsHeroBlurb}</p>
        <p className="pn-muted">{m.hub.pick}</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/play/daily">
            <Button>{m.home.playToday}</Button>
          </Link>
          <Link to="/play/free">
            <Button variant="secondary">{m.home.freePlay}</Button>
          </Link>
          <Link to="/lobby">
            <Button variant="ghost">{m.home.live}</Button>
          </Link>
          <Link to="/play/quick">
            <Button variant="ghost">{m.home.quickMatch}</Button>
          </Link>
        </div>
      </section>

      <section aria-label={m.hub.moreGames}>
        <div className="pn-label" style={{ marginBottom: 8 }}>
          {m.hub.moreGames}
        </div>
        <div className="pn-grid">
          <Link
            to="/play/property/$board"
            params={{ board: 'lagos' }}
            className="pn-mode pn-table pn-felt-property"
          >
            <strong className="pn-title">{m.hub.property}</strong>
            <span className="pn-muted">{m.hub.propertyBlurb}</span>
          </Link>
          <Link to="/play/ayo" className="pn-mode pn-table pn-felt-ayo">
            <strong className="pn-title">{m.hub.ayo}</strong>
            <span className="pn-muted">{m.hub.ayoBlurb}</span>
          </Link>
          <Link to="/play/snooker" className="pn-mode pn-table pn-felt-snooker">
            <strong className="pn-title">{m.hub.snooker}</strong>
            <span className="pn-muted">{m.hub.snookerBlurb}</span>
          </Link>
        </div>
      </section>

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
