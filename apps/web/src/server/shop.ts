import { createServerFn } from '@tanstack/react-start'

const SKUS = [
  { id: 'night-pass', name: 'Night Pass', amountKobo: 150000 },
  { id: 'adire-deck', name: 'Adire Deck', amountKobo: 50000 },
  { id: 'owambe-deck', name: 'Owambe Deck', amountKobo: 50000 },
  { id: 'coins-550', name: '550 Coins', amountKobo: 200000 },
] as const

const orders: { id: string; sku: string; status: string; ref: string }[] = []

export const listShop = createServerFn({ method: 'GET' }).handler(async () => SKUS)

export const mockCheckout = createServerFn({ method: 'POST' })
  .validator((data: { sku: string }) => data)
  .handler(async ({ data }) => {
    const sku = SKUS.find((s) => s.id === data.sku)
    if (!sku) return { ok: false as const, reason: 'Unknown SKU' }
    const secret = process.env.PAYSTACK_SECRET_KEY
    const ref = `pn_mock_${Date.now()}`
    // Without secret, always mock-succeed (local/dev)
    const status = secret ? 'initialized' : 'success'
    orders.push({ id: crypto.randomUUID(), sku: sku.id, status, ref })
    return {
      ok: true as const,
      status,
      ref,
      amountKobo: sku.amountKobo,
      mock: !secret,
      message: secret
        ? 'Paystack init would happen here'
        : 'Mock purchase complete (no PAYSTACK_SECRET_KEY)',
    }
  })
