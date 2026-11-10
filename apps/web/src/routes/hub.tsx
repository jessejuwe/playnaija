import { Link, createFileRoute } from '@tanstack/react-router'
import { BrandMark, Button } from '@playnaija/ui'
import { useI18n } from '#/lib/i18n'

export const Route = createFileRoute('/hub')({
  component: HubPage,
})

function HubPage() {
  const { m } = useI18n()
  return (
    <div className="pn-market-home" style={{ display: 'grid', gap: '1rem' }}>
      <section className="pn-hero pn-felt-cards" aria-label={m.hub.cardsHero}>
        <BrandMark size="md" />
        <h1 className="pn-chunky" style={{ fontSize: 'clamp(1.6rem, 4vw, 2.2rem)' }}>
          {m.hub.cardsHero}
        </h1>
        <p className="pn-muted">{m.hub.cardsHeroBlurb}</p>
        <p className="pn-muted">{m.hub.pick}</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/play/daily">
            <Button>{m.home.enterMarket}</Button>
          </Link>
          <Link to="/play/free">
            <Button variant="secondary">{m.home.freePlay}</Button>
          </Link>
        </div>
      </section>

      <section className="pn-mode-block pn-mode-block-featured" aria-label={m.home.quickMatch}>
        <div className="pn-mode-block-head">
          <strong className="pn-title">{m.home.quickMatch}</strong>
          <span className="pn-label">FREE · RANKED</span>
        </div>
        <p className="pn-muted">{m.home.quickBlurb}</p>
        <Link to="/play/quick">
          <Button>{m.home.findOpponent}</Button>
        </Link>
        <Link to="/play/quick" className="pn-text-link">
          {m.home.seeLadder}
        </Link>
      </section>

      <div className="pn-mode-row">
        <section className="pn-mode-block" aria-label={m.home.freePlay}>
          <strong className="pn-title">{m.home.freePlay}</strong>
          <p className="pn-muted">{m.home.freeBlurb}</p>
          <Link to="/play/free">
            <Button variant="secondary">{m.home.continueFree}</Button>
          </Link>
        </section>
        <section className="pn-mode-block" aria-label={m.home.live}>
          <span className="pn-live-tag">{m.home.friendsTag}</span>
          <strong className="pn-title">{m.home.live}</strong>
          <p className="pn-muted">{m.home.liveBlurb}</p>
          <Link to="/lobby" search={{}}>
            <Button variant="ghost">{m.home.openLobby}</Button>
          </Link>
        </section>
      </div>

      <section aria-label={m.hub.moreGames}>
        <div className="pn-label" style={{ marginBottom: 8 }}>
          {m.hub.moreGames}
        </div>
        <div className="pn-hub-grid">
          <Link
            to="/play/property/$board"
            params={{ board: 'lagos' }}
            className="pn-hub-tile pn-felt-property"
          >
            <span className="pn-hub-glyph" data-shape="square" />
            <strong>{m.hub.property}</strong>
            <span className="pn-muted">{m.hub.propertyBlurb}</span>
          </Link>
          <Link to="/play/ayo" className="pn-hub-tile pn-felt-ayo">
            <span className="pn-hub-glyph" data-shape="circle" />
            <strong>{m.hub.ayo}</strong>
            <span className="pn-muted">{m.hub.ayoBlurb}</span>
          </Link>
          <Link to="/play/snooker" className="pn-hub-tile pn-felt-snooker">
            <span className="pn-hub-glyph" data-shape="star" />
            <strong>{m.hub.snooker}</strong>
            <span className="pn-muted">{m.hub.snookerBlurb}</span>
          </Link>
          <Link className="pn-hub-tile" to="/shop">
            <span className="pn-hub-glyph" data-shape="triangle" />
            <strong>{m.shop.title}</strong>
            <span className="pn-muted">{m.shop.pass}</span>
          </Link>
          <Link className="pn-hub-tile" to="/creators">
            <span className="pn-hub-glyph" data-shape="cross" />
            <strong>{m.creators.title}</strong>
            <span className="pn-muted">Clips + tables</span>
          </Link>
          <Link className="pn-hub-tile" to="/sponsors">
            <span className="pn-hub-glyph" data-shape="circle" />
            <strong>{m.sponsors.title}</strong>
            <span className="pn-muted">Partner slots</span>
          </Link>
        </div>
      </section>
    </div>
  )
}
