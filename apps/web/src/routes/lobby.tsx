import { Link, createFileRoute } from '@tanstack/react-router'
import { Button, Seat } from '@playnaija/ui'
import { useMemo, useState } from 'react'
import { useI18n } from '#/lib/i18n'
import { roomInviteLink, whatsappShare } from '#/lib/share'

export const Route = createFileRoute('/lobby')({
  validateSearch: (s: Record<string, unknown>) => ({
    code: typeof s.code === 'string' ? s.code : undefined,
  }),
  component: LobbyPage,
})

type SeatT = { id: string; name: string; isBot: boolean }

const BOTS = ['Mama Put', 'Danfo Driver', 'Agbero', 'Suya King']

function randomCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase()
}

function LobbyPage() {
  const { m } = useI18n()
  const search = Route.useSearch()
  const [code] = useState(() => search.code ?? randomCode())
  const [seats, setSeats] = useState<SeatT[]>([{ id: 'you', name: 'You', isBot: false }])
  const [name, setName] = useState('You')

  const invite = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'
    return roomInviteLink(code, origin)
  }, [code])

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <h1 className="pn-title" style={{ fontSize: '2rem' }}>
        {m.lobby.title}
      </h1>
      <div className="pn-panel">
        <div className="pn-label">{m.lobby.roomCode}</div>
        <div className="pn-title" style={{ fontSize: '2rem', letterSpacing: '0.12em' }}>
          {code}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          <Button
            type="button"
            onClick={() =>
              whatsappShare(`Come play PlayNaija LIVE with me — room ${code}\n${invite}`)
            }
          >
            {m.lobby.inviteWhatsApp}
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={seats.length >= 4}
            onClick={() => {
              const used = new Set(seats.map((s) => s.name))
              const bot = BOTS.find((b) => !used.has(b)) ?? `Bot ${seats.length}`
              setSeats((s) => [...s, { id: `bot-${s.length}`, name: bot, isBot: true }])
            }}
          >
            {m.lobby.addBot}
          </Button>
        </div>
      </div>

      <div>
        <div className="pn-label" style={{ marginBottom: 8 }}>
          {m.lobby.seats} · {seats.length}/4
        </div>
        <div className="pn-grid">
          {Array.from({ length: 4 }).map((_, i) => {
            const seat = seats[i]
            return (
              <Seat key={i} label={`Seat ${i + 1}`} occupied={!!seat} isBot={seat?.isBot}>
                {seat?.name}
              </Seat>
            )
          })}
        </div>
      </div>

      <label className="pn-label">
        Display name
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setSeats((s) => s.map((x, i) => (i === 0 ? { ...x, name: e.target.value || 'You' } : x)))
          }}
          style={{
            display: 'block',
            marginTop: 6,
            width: '100%',
            maxWidth: 280,
            padding: '0.6rem',
            borderRadius: 8,
            border: '2px solid var(--pn-ink)',
            background: 'var(--pn-aso-oke-cream)',
            color: 'var(--pn-ink)',
          }}
        />
      </label>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Link to="/play/live" search={{ code }}>
          <Button disabled={seats.length < 2}>{m.lobby.start}</Button>
        </Link>
        <Link to="/hub">
          <Button variant="ghost">Back to hub</Button>
        </Link>
      </div>
    </div>
  )
}
