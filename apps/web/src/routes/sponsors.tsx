import { createFileRoute } from '@tanstack/react-router'
import { useI18n } from '#/lib/i18n'

export const Route = createFileRoute('/sponsors')({
  component: SponsorsPage,
})

const PARTNERS = [
  { name: 'Adire Collective', blurb: 'Daily Deal chest skin · totals-only reach' },
  { name: 'Night Market FM', blurb: 'In-lobby audio bed (opt-in)' },
  { name: 'Okada Logistics', blurb: 'Quick Match ladder title sponsor' },
]

function SponsorsPage() {
  const { m } = useI18n()
  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <h1 className="pn-title">{m.sponsors.title}</h1>
      <p className="pn-muted">
        Brand partners can skin Daily chests with totals-only analytics. No player PII shared.
      </p>
      <div className="pn-grid">
        {PARTNERS.map((p) => (
          <div key={p.name} className="pn-panel">
            <div className="pn-label">Partner slot</div>
            <strong className="pn-title">{p.name}</strong>
            <p className="pn-muted">{p.blurb}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
