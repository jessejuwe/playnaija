import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '@playnaija/ui'
import { useI18n } from '#/lib/i18n'
import { whatsappShare } from '#/lib/share'

export const Route = createFileRoute('/creators')({
  component: CreatorsPage,
})

const SEED = [
  { handle: '@suyaking', stars: 120 },
  { handle: '@mamaputplays', stars: 86 },
  { handle: '@danfolive', stars: 54 },
]

function CreatorsPage() {
  const { m } = useI18n()
  const [creators, setCreators] = useState(SEED)
  const [note, setNote] = useState('')

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <h1 className="pn-title">{m.creators.title}</h1>
      <p className="pn-muted">
        Fans gift coins → creators earn Stars → optional Naira payout (regulated). Not betting.
      </p>
      <div className="pn-grid">
        {creators.map((c) => (
          <div key={c.handle} className="pn-panel">
            <strong className="pn-title">{c.handle}</strong>
            <div className="pn-muted">{c.stars} Stars</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
              <Button
                type="button"
                onClick={() => {
                  setCreators((list) =>
                    list.map((x) => (x.handle === c.handle ? { ...x, stars: x.stars + 1 } : x)),
                  )
                  setNote(`Gifted 1 Star to ${c.handle} (local demo)`)
                }}
              >
                Gift Star
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => whatsappShare(`Support ${c.handle} on PlayNaija creators`)}
              >
                WhatsApp
              </Button>
            </div>
          </div>
        ))}
      </div>
      {note && (
        <div className="pn-panel" role="status">
          {note}
        </div>
      )}
    </div>
  )
}
