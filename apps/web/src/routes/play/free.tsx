import { createFileRoute } from '@tanstack/react-router'
import { CardsTable } from '#/components/CardsTable'
import { useI18n } from '#/lib/i18n'

export const Route = createFileRoute('/play/free')({
  component: FreePlayPage,
})

function FreePlayPage() {
  const { m } = useI18n()
  const seed = `free-${Date.now().toString(36)}`
  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <h1 className="pn-title">{m.cards.freePlay}</h1>
      <CardsTable seed={seed} mode="free" />
    </div>
  )
}
