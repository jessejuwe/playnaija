import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { PartySocket } from 'partysocket'
import { Button } from '@playnaija/ui'
import { CardsTable } from '#/components/CardsTable'
import { useI18n } from '#/lib/i18n'
import { getPartyHost } from '#/lib/party'
import { whatsappShare } from '#/lib/share'
import { rankedShareText } from '#/lib/shareCard'

export const Route = createFileRoute('/play/live')({
  validateSearch: (s: Record<string, unknown>) => ({
    code: typeof s.code === 'string' ? s.code : 'LIVE01',
  }),
  component: LivePage,
})

type RoomState = {
  code: string
  seats: { id: string; name: string; isBot: boolean }[]
  status: string
}

function LivePage() {
  const { m } = useI18n()
  const { code } = Route.useSearch()
  const host = useMemo(() => getPartyHost(), [])
  const [conn, setConn] = useState<'off' | 'connecting' | 'live' | 'fallback'>('off')
  const [room, setRoom] = useState<RoomState | null>(null)
  const [score, setScore] = useState<number | null>(null)

  useEffect(() => {
    if (!host) {
      setConn('fallback')
      return
    }
    setConn('connecting')
    let socket: PartySocket | null = null
    try {
      socket = new PartySocket({
        host,
        party: 'main',
        room: code.toLowerCase(),
      })
      socket.addEventListener('open', () => {
        setConn('live')
        socket?.send(JSON.stringify({ type: 'sit', name: 'You' }))
        socket?.send(JSON.stringify({ type: 'add-bot' }))
        socket?.send(JSON.stringify({ type: 'start' }))
        socket?.send(JSON.stringify({ type: 'sync' }))
      })
      socket.addEventListener('message', (ev) => {
        try {
          const msg = JSON.parse(String(ev.data))
          if (msg.type === 'state') setRoom(msg.state)
        } catch {
          /* ignore */
        }
      })
      socket.addEventListener('error', () => setConn('fallback'))
      socket.addEventListener('close', () => setConn((c) => (c === 'live' ? 'fallback' : c)))
    } catch {
      setConn('fallback')
    }
    return () => socket?.close()
  }, [host, code])

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <h1 className="pn-title">{m.cards.live}</h1>
      <div className="pn-panel">
        <div className="pn-label">Room {code}</div>
        <p className="pn-muted">
          {conn === 'live' && `PartyServer connected · ${host}`}
          {conn === 'connecting' && `Connecting to PartyServer (${host})…`}
          {conn === 'fallback' &&
            'Local fallback — set VITE_PARTY_HOST and run `pnpm --filter @playnaija/party dev` (or deploy wrangler).'}
          {conn === 'off' && 'Idle'}
        </p>
        {room && (
          <ul className="pn-muted">
            {room.seats.map((s) => (
              <li key={s.id}>
                {s.name}
                {s.isBot ? ' · stall-holder' : ''}
              </li>
            ))}
          </ul>
        )}
      </div>
      <CardsTable
        seed={`live-${code}`}
        mode="live"
        onFinished={({ score: s }) => setScore(s)}
      />
      {score !== null && (
        <Button
          type="button"
          onClick={() =>
            whatsappShare(
              rankedShareText({
                mode: 'LIVE',
                score,
                seed: code,
                origin: typeof window !== 'undefined' ? window.location.origin : undefined,
              }),
            )
          }
        >
          {m.cards.share}
        </Button>
      )}
    </div>
  )
}
