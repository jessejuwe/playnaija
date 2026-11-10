import { createFileRoute } from '@tanstack/react-router'
import { useI18n } from '#/lib/i18n'

export const Route = createFileRoute('/sponsors')({
  component: SponsorsPage,
})

function SponsorsPage() {
  const { m } = useI18n()
  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <h1 className="pn-title">{m.sponsors.title}</h1>
      <p className="pn-muted">
        Brand partners can skin Daily chests with totals-only analytics. No player PII shared.
      </p>
      <div className="pn-grid">
        {['Adire Collective', 'Night Market FM', 'Okada Logistics'].map((name) => (
          <div key={name} className="pn-panel">
            <div className="pn-label">Partner slot</div>
            <strong className="pn-title">{name}</strong>
          </div>
        ))}
      </div>
    </div>
  )
}
