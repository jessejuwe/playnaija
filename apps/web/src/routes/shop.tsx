import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Button } from '@playnaija/ui'
import { useI18n } from '#/lib/i18n'
import {
  initializeCheckout,
  listOrders,
  listShop,
  shopConfig,
  verifyCheckout,
} from '#/server/shop'

export type ShopSearch = {
  verify?: string
}

export const Route = createFileRoute('/shop')({
  validateSearch: (s: Record<string, unknown>): ShopSearch => {
    if (typeof s.verify === 'string' && s.verify.length > 0) return { verify: s.verify }
    return {}
  },
  loader: async () => ({
    items: await listShop(),
    orders: await listOrders(),
    config: await shopConfig(),
  }),
  component: ShopPage,
})

function ShopPage() {
  const { m } = useI18n()
  const data = Route.useLoaderData()
  const search = Route.useSearch()
  const navigate = useNavigate()
  const [items, setItems] = useState(data.items)
  const [orders, setOrders] = useState(data.orders)
  const [configured, setConfigured] = useState(data.config.configured)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState<string | null>(null)

  async function refresh() {
    const [nextItems, nextOrders, nextConfig] = await Promise.all([
      listShop(),
      listOrders(),
      shopConfig(),
    ])
    setItems(nextItems)
    setOrders(nextOrders)
    setConfigured(nextConfig.configured)
  }

  useEffect(() => {
    if (!search.verify) return
    let cancelled = false
    ;(async () => {
      setBusy('verify')
      const res = await verifyCheckout({ data: { reference: search.verify! } })
      if (cancelled) return
      if (res.ok) {
        setNote(res.name ? `Unlocked ${res.name}.` : 'Payment confirmed.')
        await refresh()
      } else {
        setNote('Payment not confirmed yet. If you were charged, refresh in a moment.')
      }
      setBusy(null)
      void navigate({ to: '/shop', search: {}, replace: true })
    })()
    return () => {
      cancelled = true
    }
  }, [search.verify, navigate])

  async function buy(skuId: string) {
    setBusy(skuId)
    setNote('')
    const res = await initializeCheckout({
      data: { sku: skuId, email: 'player@playnaija.app' },
    })
    setBusy(null)
    if (!res.ok) {
      if (res.reason === 'unavailable') setConfigured(false)
      else if (res.reason === 'owned') setNote('Already owned.')
      else setNote('Checkout could not start. Try again.')
      return
    }
    window.location.assign(res.authorizationUrl)
  }

  return (
    <div className="pn-market-home" style={{ display: 'grid', gap: '1rem', maxWidth: 640 }}>
      <header style={{ display: 'grid', gap: 6 }}>
        <h1 className="pn-chunky" style={{ fontSize: 'clamp(1.6rem, 4vw, 2rem)' }}>
          {m.shop.title}
        </h1>
        <p className="pn-muted" style={{ margin: 0 }}>
          Cosmetics only — Night Pass, decks, coins. Never pay-to-win.
        </p>
      </header>

      {!configured ? (
        <div className="pn-mode-block" role="status">
          <strong className="pn-title">Shop coming soon</strong>
          <p className="pn-muted" style={{ margin: 0 }}>
            Checkout unlocks when Paystack keys are set on the server. Browse the catalogue below.
          </p>
        </div>
      ) : (
        <p className="pn-muted" style={{ margin: 0 }}>
          Pay securely with Paystack. You return here after payment to unlock cosmetics.
        </p>
      )}

      <div className="pn-hub-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
        {items.map((sku) => (
          <div key={sku.id} className="pn-hub-tile" style={{ minHeight: 140 }}>
            <span className="pn-label">{sku.kind}</span>
            <strong className="pn-title">{sku.name}</strong>
            <span className="pn-muted">₦{(sku.amountKobo / 100).toLocaleString('en-NG')}</span>
            {sku.owned ? (
              <strong style={{ color: 'var(--pn-naija-green)' }}>Owned</strong>
            ) : configured ? (
              <Button
                type="button"
                disabled={busy === sku.id || busy === 'verify'}
                onClick={() => buy(sku.id)}
              >
                {busy === sku.id ? 'Opening…' : m.shop.checkout}
              </Button>
            ) : (
              <span className="pn-muted">Unavailable</span>
            )}
          </div>
        ))}
      </div>

      {note && (
        <div className="pn-panel" role="status">
          {note}
        </div>
      )}

      <div className="pn-mode-block">
        <div className="pn-label">Recent orders</div>
        {orders.length === 0 && <p className="pn-muted">No purchases yet.</p>}
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          {orders.map((o) => (
            <li key={o.id} className="pn-muted">
              {o.sku} · {o.status} · {o.ref}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
