import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '@playnaija/ui'
import { useI18n } from '#/lib/i18n'
import { listOrders, listShop, mockCheckout } from '#/server/shop'

export const Route = createFileRoute('/shop')({
  loader: async () => ({
    items: await listShop(),
    orders: await listOrders(),
  }),
  component: ShopPage,
})

function ShopPage() {
  const { m } = useI18n()
  const data = Route.useLoaderData()
  const [items, setItems] = useState(data.items)
  const [orders, setOrders] = useState(data.orders)
  const [note, setNote] = useState('')

  async function refresh() {
    setItems(await listShop())
    setOrders(await listOrders())
  }

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <h1 className="pn-title">{m.shop.title}</h1>
      <p className="pn-muted">
        Cosmetics only — never pay-to-win. Checkout copy stays English. Without{' '}
        <code>PAYSTACK_SECRET_KEY</code>, purchases mock-succeed.
      </p>
      <div className="pn-grid">
        {items.map((sku) => (
          <div key={sku.id} className="pn-panel">
            <div className="pn-label">{sku.kind}</div>
            <div className="pn-title">{sku.name}</div>
            <div className="pn-muted">₦{(sku.amountKobo / 100).toLocaleString('en-NG')}</div>
            {sku.owned ? (
              <strong style={{ marginTop: 12, display: 'block', color: 'var(--pn-naija-green)' }}>
                Owned
              </strong>
            ) : (
              <Button
                type="button"
                style={{ marginTop: 12 }}
                onClick={async () => {
                  const res = await mockCheckout({ data: { sku: sku.id } })
                  setNote(res.ok ? res.message : res.reason)
                  await refresh()
                }}
              >
                {m.shop.checkout}
              </Button>
            )}
          </div>
        ))}
      </div>
      {note && (
        <div className="pn-panel" role="status">
          {note}
        </div>
      )}
      <div className="pn-panel">
        <div className="pn-label">Recent orders</div>
        {orders.length === 0 && <p className="pn-muted">No purchases yet.</p>}
        <ul>
          {orders.map((o) => (
            <li key={o.id} className="pn-muted">
              {o.sku} · {o.status} · {o.ref}
              {o.mock ? ' · mock' : ''}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
