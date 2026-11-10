import { Link, createFileRoute } from '@tanstack/react-router'
import { BrandMark, Button } from '@playnaija/ui'
import { useI18n } from '#/lib/i18n'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  const { m } = useI18n()
  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <section className="pn-hero" aria-label="Hero">
        <BrandMark size="lg" />
        <p className="pn-muted" style={{ maxWidth: '36rem' }}>
          {m.tagline}
        </p>
        <h1 className="pn-title" style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)' }}>
          {m.home.dailyHero}
        </h1>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/play/daily">
            <Button>{m.home.playToday}</Button>
          </Link>
        </div>
      </section>

      <section aria-label={m.home.modes}>
        <div className="pn-label" style={{ marginBottom: 8 }}>
          {m.home.modes}
        </div>
        <div className="pn-grid">
          <Link className="pn-mode" to="/play/free">
            <span className="pn-label">{m.hub.cards}</span>
            <strong className="pn-title">{m.home.freePlay}</strong>
            <span className="pn-muted">{m.home.freeBlurb}</span>
          </Link>
          <Link className="pn-mode" to="/lobby">
            <span className="pn-label">LIVE</span>
            <strong className="pn-title">{m.home.live}</strong>
            <span className="pn-muted">{m.home.liveBlurb}</span>
          </Link>
          <Link className="pn-mode" to="/play/quick">
            <span className="pn-label">Ladder</span>
            <strong className="pn-title">{m.home.quickMatch}</strong>
            <span className="pn-muted">{m.home.quickBlurb}</span>
          </Link>
        </div>
      </section>

      <section aria-label={m.home.moreGames}>
        <div className="pn-label" style={{ marginBottom: 8 }}>
          {m.home.moreGames}
        </div>
        <div className="pn-grid">
          <Link className="pn-mode" to="/play/property/$board" params={{ board: 'lagos' }}>
            <strong className="pn-title">{m.hub.property}</strong>
            <span className="pn-muted">{m.hub.propertyBlurb}</span>
          </Link>
          <Link className="pn-mode" to="/play/ayo">
            <strong className="pn-title">{m.hub.ayo}</strong>
            <span className="pn-muted">{m.hub.ayoBlurb}</span>
          </Link>
          <Link className="pn-mode" to="/play/snooker">
            <strong className="pn-title">{m.hub.snooker}</strong>
            <span className="pn-muted">{m.hub.snookerBlurb}</span>
          </Link>
        </div>
        <p className="pn-muted" style={{ marginTop: 8, fontSize: 14 }}>
          {m.home.moreBlurb} · <Link to="/hub">Hub →</Link>
        </p>
      </section>
    </div>
  )
}
