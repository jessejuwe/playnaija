import { createFileRoute } from '@tanstack/react-router'
import { CardsTable } from '#/components/CardsTable'
import { useI18n } from '#/lib/i18n'

export const Route = createFileRoute('/play/live')({
  validateSearch: (s: Record<string, unknown>) => ({
    code: typeof s.code === 'string' ? s.code : 'LIVE01',
  }),
  component: LivePage,
})

function LivePage() {
  const { m } = useI18n()
  const { code } = Route.useSearch()
  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <h1 className="pn-title">{m.cards.live}</h1>
      <p className="pn-muted">
        Room {code} · PartyKit host wires seats; local bot fills empty chair for now.
      </p>
      <CardsTable seed={`live-${code}`} mode="live" />
    </div>
  )
}
