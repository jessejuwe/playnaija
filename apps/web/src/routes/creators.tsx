import { createFileRoute } from '@tanstack/react-router'
import { Button } from '@playnaija/ui'
import { useI18n } from '#/lib/i18n'
import { whatsappShare } from '#/lib/share'

export const Route = createFileRoute('/creators')({
  component: CreatorsPage,
})

function CreatorsPage() {
  const { m } = useI18n()
  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <h1 className="pn-title">{m.creators.title}</h1>
      <p className="pn-muted">
        Fans gift coins → creators earn Stars → optional Naira payout (regulated). Not betting.
      </p>
      <div className="pn-grid">
        {[
          { handle: '@suyaking', stars: 120 },
          { handle: '@mamaputplays', stars: 86 },
          { handle: '@danfolive', stars: 54 },
        ].map((c) => (
          <div key={c.handle} className="pn-panel">
            <strong className="pn-title">{c.handle}</strong>
            <div className="pn-muted">{c.stars} Stars</div>
            <Button
              type="button"
              style={{ marginTop: 8 }}
              onClick={() => whatsappShare(`Support ${c.handle} on PlayNaija creators`)}
            >
              Gift via WhatsApp
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
}
