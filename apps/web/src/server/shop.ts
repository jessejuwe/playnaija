import { createServerFn } from '@tanstack/react-start'

const SKUS = [
  { id: 'night-pass', name: 'Night Pass', kind: 'pass', amountKobo: 150000 },
  { id: 'adire-deck', name: 'Adire Deck', kind: 'deck', amountKobo: 50000 },
  { id: 'owambe-deck', name: 'Owambe Deck', kind: 'deck', amountKobo: 50000 },
  { id: 'coins-550', name: '550 Coins', kind: 'coins', amountKobo: 200000 },
] as const

type Order = {
  id: string
  sku: string
  status: string
  ref: string
  amountKobo: number
  mock: boolean
}

const orders: Order[] = []
const owned = new Set<string>()

export const listShop = createServerFn({ method: 'GET' }).handler(async () =>
  SKUS.map((s) => ({ ...s, owned: owned.has(s.id) })),
)

export const listOrders = createServerFn({ method: 'GET' }).handler(async () =>
  [...orders].reverse().slice(0, 10),
)

export const mockCheckout = createServerFn({ method: 'POST' })
  .validator((data: { sku: string }) => data)
  .handler(async ({ data }) => {
    const sku = SKUS.find((s) => s.id === data.sku)
    if (!sku) return { ok: false as const, reason: 'Unknown SKU' }
    if (owned.has(sku.id) && sku.kind !== 'coins') {
      return { ok: false as const, reason: 'Already owned' }
    }

    const secret = process.env.PAYSTACK_SECRET_KEY
    const publicKey = process.env.VITE_PAYSTACK_PUBLIC_KEY
    const ref = `pn_${secret ? 'psk' : 'mock'}_${Date.now()}`
    const mock = !secret
    const status = mock ? 'success' : 'initialized'

    if (status === 'success' && sku.kind !== 'coins') owned.add(sku.id)

    orders.push({
      id: crypto.randomUUID(),
      sku: sku.id,
      status,
      ref,
      amountKobo: sku.amountKobo,
      mock,
    })

    return {
      ok: true as const,
      status,
      ref,
      amountKobo: sku.amountKobo,
      mock,
      publicKey: publicKey || null,
      message: mock
        ? `Mock purchase complete — ${sku.name} (ref ${ref})`
        : `Paystack init ready — complete with public key + ref ${ref}`,
    }
  })
