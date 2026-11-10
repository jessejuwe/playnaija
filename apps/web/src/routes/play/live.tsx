import { Link, createFileRoute } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { PartySocket } from 'partysocket'
import { Button, Seat } from '@playnaija/ui'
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

type SeatT = { id: string; name: string; isBot: boolean }

function readLobby(code: string): { seats: SeatT[]; timerSec: number } {
  if (typeof sessionStorage === 'undefined') {
    return { seats: [{ id: 'you', name: 'You', isBot: false }], timerSec: 30 }
  }
  try {
    const raw = sessionStorage.getItem('pn-lobby')
    if (!raw) throw new Error('none')
    const parsed = JSON.parse(raw) as { code?: string; seats?: SeatT[]; timerSec?: number }
    if (parsed.code && parsed.code !== code) {
      /* different room — still allow seats if present */
    }
    return {
      seats: parsed.seats?.length ? parsed.seats : [{ id: 'you', name: 'You', isBot: false }],
      timerSec: parsed.timerSec ?? 30,
    }
  } catch {
    return { seats: [{ id: 'you', name: 'You', isBot: false }], timerSec: 30 }
  }
}

function LivePage() {
  const { m } = useI18n()
  const { code } = Route.useSearch()
  const host = useMemo(() => getPartyHost(), [])
  const lobby = useMemo(() => readLobby(code), [code])
  const [conn, setConn] = useState<'off' | 'connecting' | 'live' | 'fallback'>('off')
  const [seats, setSeats] = useState<SeatT[]>(() => {
    const s = [...lobby.seats]
    if (s.length < 2) {
      s.push({ id: 'bot-auto', name: 'Mama Put', isBot: true })
    }
    return s.slice(0, 4)
  })
  const [score, setScore] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)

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
        socket?.send(JSON.stringify({ type: 'sit', name: seats[0]?.name || 'You' }))
        for (const seat of seats.filter((x) => x.isBot)) {
          socket?.send(JSON.stringify({ type: 'add-bot', name: seat.name }))
        }
        socket?.send(JSON.stringify({ type: 'set-timer', timerSec: lobby.timerSec }))
        socket?.send(JSON.stringify({ type: 'start' }))
        socket?.send(JSON.stringify({ type: 'sync' }))
      })
      socket.addEventListener('message', (ev) => {
        try {
          const msg = JSON.parse(String(ev.data))
          if (msg.type === 'state' && msg.state?.seats) setSeats(msg.state.seats)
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
  }, [host, code, lobby.timerSec, seats])

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <h1 className="pn-title">{m.cards.live}</h1>
        <Link to="/lobby" search={{ code }}>
          <Button variant="ghost">{m.lobby.title}</Button>
        </Link>
      </div>
      <div className="pn-panel">
        <div className="pn-label">
          Room {code} · timer {lobby.timerSec}s
        </div>
        <p className="pn-muted">
          {conn === 'live' && `PartyServer · ${host}`}
          {conn === 'connecting' && `Connecting (${host})…`}
          {conn === 'fallback' &&
            'Local stall-holders — set VITE_PARTY_HOST + wrangler for realtime.'}
        </p>
        <div className="pn-grid" style={{ marginTop: 8 }}>
          {Array.from({ length: 4 }).map((_, i) => {
            const seat = seats[i]
            return (
              <Seat key={i} label={`Seat ${i + 1}`} occupied={!!seat} isBot={seat?.isBot}>
                {seat?.name}
              </Seat>
            )
          })}
        </div>
        {!playing && (
          <Button type="button" style={{ marginTop: 12 }} onClick={() => setPlaying(true)}>
            Deal table
          </Button>
        )}
      </div>
      {playing && (
        <CardsTable
          seed={`live-${code}`}
          mode="live"
          opponentName={seats.find((s) => s.isBot)?.name ?? seats[1]?.name ?? 'Stall'}
          handLabel={`${m.cards.live} · ${code}`}
          onFinished={({ score: s }) => setScore(s)}
        />
      )}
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
