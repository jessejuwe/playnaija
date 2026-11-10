/** PartyKit host scaffolding — rooms live in `party/`. */
export function getPartyHost(): string {
  return (import.meta.env.VITE_PARTYKIT_HOST as string | undefined) || '127.0.0.1:1999'
}

export function roomWebSocketUrl(roomId: string): string {
  const host = getPartyHost()
  const proto = host.includes('localhost') || host.startsWith('127.') ? 'ws' : 'wss'
  return `${proto}://${host}/parties/main/${encodeURIComponent(roomId)}`
}
