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
        <p className="pn-muted" style={{ maxWidth: 36 * 16 }}>
          {m.tagline}
        </p>
        <h1 className="pn-title" style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)' }}>
          {m.home.dailyHero}
        </h1>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/play/daily">
            <Button>{m.cards.daily}</Button>
          </Link>
          <Link to="/hub">
            <Button variant="secondary">{m.home.hub}</Button>
          </Link>
        </div>
      </section>

      <section aria-label="Modes">
        <div className="pn-label" style={{ marginBottom: 8 }}>
          Modes
        </div>
        <div className="pn-grid">
          <Link className="pn-mode" to="/play/free">
            <span className="pn-label">Cards</span>
            <strong className="pn-title">{m.home.freePlay}</strong>
            <span className="pn-muted">Solo run vs stall-holders</span>
          </Link>
          <Link className="pn-mode" to="/lobby">
            <span className="pn-label">Social</span>
            <strong className="pn-title">{m.home.live}</strong>
            <span className="pn-muted">WhatsApp invite · bots fill seats</span>
          </Link>
          <Link className="pn-mode" to="/play/quick">
            <span className="pn-label">Ladder</span>
            <strong className="pn-title">{m.home.quickMatch}</strong>
            <span className="pn-muted">Pikin → Legend</span>
          </Link>
        </div>
      </section>
    </div>
  )
}
