/** PartyServer host — Cloudflare Workers Durable Objects (not *.partykit.dev). */
export function getPartyHost(): string | null {
  const host =
    (import.meta.env.VITE_PARTY_HOST as string | undefined) ||
    (import.meta.env.VITE_PARTYKIT_HOST as string | undefined) // legacy fallback
  return host?.trim() || null
}

export function partyRoomUrl(roomId: string): string | null {
  const host = getPartyHost()
  if (!host) return null
  const clean = host.replace(/^https?:\/\//, '')
  const proto = clean.includes('localhost') || clean.startsWith('127.') ? 'ws' : 'wss'
  return `${proto}://${clean}/parties/main/${encodeURIComponent(roomId)}`
}
