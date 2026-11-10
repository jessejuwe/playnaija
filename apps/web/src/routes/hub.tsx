import { Link, createFileRoute } from '@tanstack/react-router'
import { useI18n } from '#/lib/i18n'
import { RouteError } from '#/components/RouteError'

export const Route = createFileRoute('/hub')({
  component: HubPage,
  errorComponent: RouteError,
})

function HubPage() {
  const { m } = useI18n()
  return (
    <div className="pn-market-home">
      <section className="pn-hero pn-felt-cards" aria-label={m.hub.cardsHero}>
        <p className="pn-label" style={{ margin: 0 }}>
          {m.hub.cards}
        </p>
        <h1 className="pn-chunky" style={{ fontSize: 'clamp(1.6rem, 4vw, 2.2rem)' }}>
          {m.hub.cardsHero}
        </h1>
        <p className="pn-muted" style={{ margin: 0 }}>
          {m.hub.cardsHeroBlurb}
        </p>
        <p className="pn-muted" style={{ margin: 0 }}>
          {m.hub.pick}
        </p>
        <div className="pn-cta-row">
          <Link to="/play/daily" className="pn-btn" preload="intent">
            {m.home.enterMarket}
          </Link>
          <Link to="/play/free" className="pn-btn pn-btn-secondary" preload="intent">
            {m.home.freePlay}
          </Link>
        </div>
      </section>

      <section className="pn-mode-block pn-mode-block-featured" aria-label={m.home.quickMatch}>
        <div className="pn-mode-block-head">
          <strong className="pn-title">{m.home.quickMatch}</strong>
          <span className="pn-label">FREE · RANKED</span>
        </div>
        <p className="pn-muted">{m.home.quickBlurb}</p>
        <Link to="/play/quick" className="pn-btn" preload="intent">
          {m.home.findOpponent}
        </Link>
        <Link to="/play/quick" className="pn-text-link" preload="intent">
          {m.home.seeLadder}
        </Link>
      </section>

      <div className="pn-mode-row">
        <section className="pn-mode-block" aria-label={m.home.freePlay}>
          <strong className="pn-title">{m.home.freePlay}</strong>
          <p className="pn-muted">{m.home.freeBlurb}</p>
          <Link to="/play/free" className="pn-btn pn-btn-secondary" preload="intent">
            {m.home.continueFree}
          </Link>
        </section>
        <section className="pn-mode-block" aria-label={m.home.live}>
          <span className="pn-live-tag">{m.home.friendsTag}</span>
          <strong className="pn-title">{m.home.live}</strong>
          <p className="pn-muted">{m.home.liveBlurb}</p>
          <Link
            to="/lobby"
            search={{ code: undefined }}
            className="pn-btn pn-btn-ghost"
            preload="intent"
          >
            {m.home.openLobby}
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
            preload="intent"
          >
            <span className="pn-hub-glyph" data-shape="square" />
            <strong>{m.hub.property}</strong>
            <span className="pn-muted">{m.hub.propertyBlurb}</span>
          </Link>
          <Link to="/play/ayo" className="pn-hub-tile pn-felt-ayo" preload="intent">
            <span className="pn-hub-glyph" data-shape="circle" />
            <strong>{m.hub.ayo}</strong>
            <span className="pn-muted">{m.hub.ayoBlurb}</span>
          </Link>
          <Link to="/play/snooker" className="pn-hub-tile pn-felt-snooker" preload="intent">
            <span className="pn-hub-glyph" data-shape="star" />
            <strong>{m.hub.snooker}</strong>
            <span className="pn-muted">{m.hub.snookerBlurb}</span>
          </Link>
          <Link
            className="pn-hub-tile"
            to="/shop"
            search={{ verify: undefined }}
            preload="intent"
          >
            <span className="pn-hub-glyph" data-shape="triangle" />
            <strong>{m.shop.title}</strong>
            <span className="pn-muted">{m.shop.pass}</span>
          </Link>
          <Link className="pn-hub-tile" to="/creators" preload="intent">
            <span className="pn-hub-glyph" data-shape="cross" />
            <strong>{m.creators.title}</strong>
            <span className="pn-muted">Clips + tables</span>
          </Link>
          <Link className="pn-hub-tile" to="/sponsors" preload="intent">
            <span className="pn-hub-glyph" data-shape="circle" />
            <strong>{m.sponsors.title}</strong>
            <span className="pn-muted">Partner slots</span>
          </Link>
        </div>
      </section>
    </div>
  )
}
