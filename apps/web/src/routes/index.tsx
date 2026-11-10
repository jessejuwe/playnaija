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
            <Button>{m.cards.daily}</Button>
          </Link>
          <Link to="/lobby">
            <Button variant="secondary">{m.home.openLobby}</Button>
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
            <span className="pn-label">Social</span>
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

      <section aria-label={m.home.hub}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="pn-label">{m.home.hub}</div>
          <Link to="/hub" className="pn-muted" style={{ fontSize: 14 }}>
            See all →
          </Link>
        </div>
      </section>
    </div>
  )
}
