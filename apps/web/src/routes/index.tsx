import { Link, createFileRoute } from '@tanstack/react-router'
import { useI18n } from '#/lib/i18n'
import { getDailyBoard } from '#/server/daily'
import { RouteError } from '#/components/RouteError'

export const Route = createFileRoute('/')({
  loader: () => getDailyBoard(),
  component: HomePage,
  errorComponent: RouteError,
})

function HomePage() {
  const { m } = useI18n()
  const board = Route.useLoaderData()
  const dateLabel = new Date().toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })

  return (
    <div className="pn-market-home">
      <section className="pn-market-hero" aria-label="Daily Deal">
        <div className="pn-market-meta">
          <span>
            {m.home.marketMeta} · {board.seed}
          </span>
          <span>{dateLabel}</span>
        </div>

        <h1 className="pn-chunky">
          {m.home.dailyHero}{' '}
          <span className="pn-chunky-accent">{m.home.dailyHeroAccent}</span>
        </h1>
        <p className="pn-muted" style={{ margin: 0, maxWidth: '28rem' }}>
          {m.tagline}
        </p>

        <ul className="pn-stall-list">
          <li className="pn-stall">
            <span className="pn-stall-icon" data-tone="a" aria-hidden>
              M
            </span>
            <span className="pn-stall-name">{m.home.stall1}</span>
            <span className="pn-stall-num">01</span>
          </li>
          <li className="pn-stall">
            <span className="pn-stall-icon" data-tone="b" aria-hidden>
              D
            </span>
            <span className="pn-stall-name">{m.home.stall2}</span>
            <span className="pn-stall-num">02</span>
          </li>
          <li className="pn-stall pn-stall-boss">
            <span className="pn-stall-icon" data-tone="boss" aria-hidden>
              {board.boss.name.slice(0, 1)}
            </span>
            <div className="pn-stall-boss-body">
              <div className="pn-stall-name">{board.boss.name}</div>
              <p className="pn-muted">{board.boss.blurb}</p>
            </div>
            <span className="pn-boss-tag">{m.home.bossTag}</span>
          </li>
        </ul>

        <Link to="/play/daily" className="pn-btn pn-enter-btn" preload="intent">
          {m.home.enterMarket}
        </Link>
        <p className="pn-attempt-note">{m.home.oneAttempt}</p>
      </section>

      <section className="pn-mode-block" aria-label={m.home.freePlay}>
        <div className="pn-mode-block-head">
          <strong className="pn-title">{m.home.freePlay}</strong>
        </div>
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

      <section aria-label={m.home.moreGames}>
        <div className="pn-label" style={{ marginBottom: 8 }}>
          {m.home.moreGames}
        </div>
        <div className="pn-hub-grid">
          <Link
            className="pn-hub-tile"
            to="/play/property/$board"
            params={{ board: 'lagos' }}
            preload="intent"
          >
            <span className="pn-hub-glyph" data-shape="square" />
            <strong>{m.hub.property}</strong>
            <span className="pn-muted">{m.hub.propertyBlurb}</span>
          </Link>
          <Link className="pn-hub-tile" to="/play/ayo" preload="intent">
            <span className="pn-hub-glyph" data-shape="circle" />
            <strong>{m.hub.ayo}</strong>
            <span className="pn-muted">{m.hub.ayoBlurb}</span>
          </Link>
          <Link className="pn-hub-tile" to="/play/snooker" preload="intent">
            <span className="pn-hub-glyph" data-shape="star" />
            <strong>{m.hub.snooker}</strong>
            <span className="pn-muted">{m.hub.snookerBlurb}</span>
          </Link>
          <Link className="pn-hub-tile" to="/hub" preload="intent">
            <span className="pn-hub-glyph" data-shape="cross" />
            <strong>{m.home.hub}</strong>
            <span className="pn-muted">{m.home.moreBlurb}</span>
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
            <span className="pn-hub-glyph" data-shape="circle" />
            <strong>{m.creators.title}</strong>
            <span className="pn-muted">Tables + clips</span>
          </Link>
        </div>
      </section>
    </div>
  )
}
