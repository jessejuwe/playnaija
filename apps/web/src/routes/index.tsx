import { Link, createFileRoute } from '@tanstack/react-router'
import { BrandMark, Button } from '@playnaija/ui'
import { useI18n } from '#/lib/i18n'
import { getDailyBoard } from '#/server/daily'

export const Route = createFileRoute('/')({
  loader: () => getDailyBoard(),
  component: HomePage,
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

        <BrandMark size="md" />
        <h1 className="pn-chunky">
          {m.home.dailyHero}{' '}
          <span className="pn-chunky-accent">{m.home.dailyHeroAccent}</span>
        </h1>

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

        <Link to="/play/daily" className="pn-enter-link">
          <Button className="pn-enter-btn">{m.home.enterMarket}</Button>
        </Link>
        <p className="pn-attempt-note">{m.home.oneAttempt}</p>
      </section>

      <section className="pn-mode-block" aria-label={m.home.freePlay}>
        <div className="pn-mode-block-head">
          <strong className="pn-title">{m.home.freePlay}</strong>
        </div>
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

      <section aria-label={m.home.moreGames}>
        <div className="pn-label" style={{ marginBottom: 8 }}>
          {m.home.moreGames}
        </div>
        <div className="pn-hub-grid">
          <Link className="pn-hub-tile" to="/play/property/$board" params={{ board: 'lagos' }}>
            <span className="pn-hub-glyph" data-shape="square" />
            <strong>{m.hub.property}</strong>
            <span className="pn-muted">{m.hub.propertyBlurb}</span>
          </Link>
          <Link className="pn-hub-tile" to="/play/ayo">
            <span className="pn-hub-glyph" data-shape="circle" />
            <strong>{m.hub.ayo}</strong>
            <span className="pn-muted">{m.hub.ayoBlurb}</span>
          </Link>
          <Link className="pn-hub-tile" to="/play/snooker">
            <span className="pn-hub-glyph" data-shape="star" />
            <strong>{m.hub.snooker}</strong>
            <span className="pn-muted">{m.hub.snookerBlurb}</span>
          </Link>
          <Link className="pn-hub-tile" to="/hub">
            <span className="pn-hub-glyph" data-shape="cross" />
            <strong>{m.home.hub}</strong>
            <span className="pn-muted">{m.home.moreBlurb}</span>
          </Link>
          <Link className="pn-hub-tile" to="/shop">
            <span className="pn-hub-glyph" data-shape="triangle" />
            <strong>{m.shop.title}</strong>
            <span className="pn-muted">{m.shop.pass}</span>
          </Link>
          <Link className="pn-hub-tile" to="/creators">
            <span className="pn-hub-glyph" data-shape="circle" />
            <strong>{m.creators.title}</strong>
            <span className="pn-muted">Tables + clips</span>
          </Link>
        </div>
      </section>
    </div>
  )
}
