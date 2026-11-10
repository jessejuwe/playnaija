import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '@playnaija/ui'
import { CardsTable } from '#/components/CardsTable'
import { useI18n } from '#/lib/i18n'

export const Route = createFileRoute('/play/free')({
  component: FreePlayPage,
})

function FreePlayPage() {
  const { m } = useI18n()
  const [seed, setSeed] = useState(() => `free-${Date.now().toString(36)}`)
  const [runs, setRuns] = useState(0)

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <h1 className="pn-title">{m.cards.freePlay}</h1>
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            setSeed(`free-${Date.now().toString(36)}`)
            setRuns((n) => n + 1)
          }}
        >
          New run
        </Button>
      </div>
      <p className="pn-muted">{m.home.freeBlurb} · runs this session: {runs + 1}</p>
      <CardsTable key={seed} seed={seed} mode="free" />
    </div>
  )
}
