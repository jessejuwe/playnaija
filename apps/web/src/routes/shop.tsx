import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '@playnaija/ui'
import { useI18n } from '#/lib/i18n'
import { listShop, mockCheckout } from '#/server/shop'

export const Route = createFileRoute('/shop')({
  loader: () => listShop(),
  component: ShopPage,
})

function ShopPage() {
  const { m } = useI18n()
  const items = Route.useLoaderData()
  const [note, setNote] = useState('')

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <h1 className="pn-title">{m.shop.title}</h1>
      <p className="pn-muted">Cosmetics only — never pay-to-win. Legal/checkout copy stays English.</p>
      <div className="pn-grid">
        {items.map((sku) => (
          <div key={sku.id} className="pn-panel">
            <div className="pn-title">{sku.name}</div>
            <div className="pn-muted">₦{(sku.amountKobo / 100).toLocaleString('en-NG')}</div>
            <Button
              type="button"
              style={{ marginTop: 12 }}
              onClick={async () => {
                const res = await mockCheckout({ data: { sku: sku.id } })
                setNote(res.ok ? res.message : res.reason)
              }}
            >
              {m.shop.checkout}
            </Button>
          </div>
        ))}
      </div>
      {note && <div className="pn-panel">{note || m.shop.mockSuccess}</div>}
    </div>
  )
}
