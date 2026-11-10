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

function rarityFor(kind: string, id: string) {
  if (kind === 'pass') return { key: 'legendary', label: 'Night exclusive' }
  if (id.includes('owambe')) return { key: 'epic', label: 'Owambe cut' }
  if (kind === 'deck') return { key: 'rare', label: 'Adire rare' }
  return { key: 'common', label: 'Market coins' }
}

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
        setNote(res.name ? `Unlocked ${res.name}. Wear it at the table.` : 'Payment confirmed.')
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
      else if (res.reason === 'owned') setNote('Already in your stall.')
      else setNote('Checkout could not start. Try again.')
      return
    }
    window.location.assign(res.authorizationUrl)
  }

  return (
    <div className="pn-shop">
      <header className="pn-shop-head">
        <p className="pn-label" style={{ margin: 0 }}>
          Cosmetics · Lagos After Dark
        </p>
        <h1 className="pn-chunky" style={{ fontSize: 'clamp(1.7rem, 5vw, 2.2rem)' }}>
          {m.shop.title}
        </h1>
        <p className="pn-muted" style={{ margin: 0, maxWidth: '28rem' }}>
          Exclusive decks and Night Pass. Looks earned — never pay-to-win.
        </p>
      </header>

      {!configured ? (
        <div className="pn-mode-block" role="status">
          <strong className="pn-title">Shop warming up</strong>
          <p className="pn-muted" style={{ margin: 0 }}>
            Browse the catalogue. Checkout unlocks when Paystack is live.
          </p>
        </div>
      ) : null}

      <div className="pn-shop-grid">
        {items.map((sku) => {
          const rarity = rarityFor(sku.kind, sku.id)
          return (
            <article
              key={sku.id}
              className={`pn-exclusive ${sku.owned ? 'is-owned' : ''}`}
              data-rarity={rarity.key}
            >
              <div className="pn-exclusive-face" aria-hidden>
                <span className="pn-exclusive-mark">{sku.kind === 'pass' ? 'NP' : sku.name.slice(0, 1)}</span>
                <span className="pn-exclusive-foil" />
              </div>
              <div className="pn-exclusive-meta">
                <span className="pn-exclusive-rarity">{rarity.label}</span>
                <strong className="pn-title">{sku.name}</strong>
                <span className="pn-exclusive-price">
                  ₦{(sku.amountKobo / 100).toLocaleString('en-NG')}
                </span>
                {sku.owned ? (
                  <strong className="pn-exclusive-owned">In your stall</strong>
                ) : configured ? (
                  <Button
                    type="button"
                    className="pn-exclusive-buy"
                    disabled={busy === sku.id || busy === 'verify'}
                    onClick={() => buy(sku.id)}
                  >
                    {busy === sku.id ? 'Opening…' : m.shop.checkout}
                  </Button>
                ) : (
                  <span className="pn-muted">Soon</span>
                )}
              </div>
            </article>
          )
        })}
      </div>

      {note && (
        <div className="pn-panel pn-shop-note" role="status">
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
