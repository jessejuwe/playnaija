import { createServerFn } from '@tanstack/react-start'

const SKUS = [
  { id: 'night-pass', name: 'Night Pass', kind: 'pass', amountKobo: 150000 },
  { id: 'adire-deck', name: 'Adire Deck', kind: 'deck', amountKobo: 50000 },
  { id: 'owambe-deck', name: 'Owambe Deck', kind: 'deck', amountKobo: 50000 },
  { id: 'coins-550', name: '550 Coins', kind: 'coins', amountKobo: 200000 },
] as const

export type ShopSkuId = (typeof SKUS)[number]['id']

type Order = {
  id: string
  sku: string
  status: string
  ref: string
  amountKobo: number
}

const orders: Order[] = []
const owned = new Set<string>()

function paystackConfigured() {
  const secret = process.env.PAYSTACK_SECRET_KEY?.trim()
  const publicKey = process.env.VITE_PAYSTACK_PUBLIC_KEY?.trim()
  return Boolean(secret && publicKey && secret.startsWith('sk_') && publicKey.startsWith('pk_'))
}

export const shopConfig = createServerFn({ method: 'GET' }).handler(async () => ({
  configured: paystackConfigured(),
  /** Safe to send to the browser — public key only when shop is live. */
  publicKey: paystackConfigured() ? process.env.VITE_PAYSTACK_PUBLIC_KEY!.trim() : null,
}))

export const listShop = createServerFn({ method: 'GET' }).handler(async () =>
  SKUS.map((s) => ({ ...s, owned: owned.has(s.id) })),
)

export const listOrders = createServerFn({ method: 'GET' }).handler(async () =>
  [...orders].reverse().slice(0, 10),
)

export const initializeCheckout = createServerFn({ method: 'POST' })
  .validator((data: { sku: string; email?: string }) => data)
  .handler(async ({ data }) => {
    if (!paystackConfigured()) {
      return { ok: false as const, reason: 'unavailable' as const }
    }
    const sku = SKUS.find((s) => s.id === data.sku)
    if (!sku) return { ok: false as const, reason: 'unknown_sku' as const }
    if (owned.has(sku.id) && sku.kind !== 'coins') {
      return { ok: false as const, reason: 'owned' as const }
    }

    const secret = process.env.PAYSTACK_SECRET_KEY!.trim()
    const publicKey = process.env.VITE_PAYSTACK_PUBLIC_KEY!.trim()
    const email = (data.email?.trim() || 'player@playnaija.app').slice(0, 120)
    const reference = `pn_${sku.id}_${Date.now()}`

    const res = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secret}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        amount: sku.amountKobo,
        reference,
        currency: 'NGN',
        metadata: { sku: sku.id, product: sku.name, cosmetics_only: true },
        callback_url:
          (process.env.VITE_APP_URL?.replace(/\/$/, '') || 'https://playnaija.vercel.app') +
          '/shop?verify=' +
          encodeURIComponent(reference),
      }),
    })

    const body = (await res.json()) as {
      status?: boolean
      message?: string
      data?: { authorization_url?: string; access_code?: string; reference?: string }
    }

    if (!res.ok || !body.status || !body.data?.authorization_url) {
      return { ok: false as const, reason: 'init_failed' as const }
    }

    orders.push({
      id: crypto.randomUUID(),
      sku: sku.id,
      status: 'initialized',
      ref: body.data.reference || reference,
      amountKobo: sku.amountKobo,
    })

    return {
      ok: true as const,
      publicKey,
      reference: body.data.reference || reference,
      accessCode: body.data.access_code ?? null,
      authorizationUrl: body.data.authorization_url,
      amountKobo: sku.amountKobo,
      email,
      skuName: sku.name,
    }
  })

export const verifyCheckout = createServerFn({ method: 'POST' })
  .validator((data: { reference: string }) => data)
  .handler(async ({ data }) => {
    if (!paystackConfigured()) {
      return { ok: false as const, reason: 'unavailable' as const }
    }
    const reference = data.reference?.trim()
    if (!reference) return { ok: false as const, reason: 'missing_ref' as const }

    const secret = process.env.PAYSTACK_SECRET_KEY!.trim()
    const res = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      { headers: { Authorization: `Bearer ${secret}` } },
    )
    const body = (await res.json()) as {
      status?: boolean
      data?: {
        status?: string
        amount?: number
        metadata?: { sku?: string }
        reference?: string
      }
    }

    if (!res.ok || !body.status || body.data?.status !== 'success') {
      return { ok: false as const, reason: 'unpaid' as const }
    }

    const skuId = body.data.metadata?.sku
    const sku = SKUS.find((s) => s.id === skuId)
    if (sku && sku.kind !== 'coins') owned.add(sku.id)

    const existing = orders.find((o) => o.ref === reference)
    if (existing) existing.status = 'success'
    else {
      orders.push({
        id: crypto.randomUUID(),
        sku: skuId || 'unknown',
        status: 'success',
        ref: reference,
        amountKobo: body.data.amount ?? 0,
      })
    }

    return {
      ok: true as const,
      reference,
      sku: skuId ?? null,
      name: sku?.name ?? null,
    }
  })
