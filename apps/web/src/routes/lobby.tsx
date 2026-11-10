import { Link, createFileRoute } from '@tanstack/react-router'
import { Button, Seat } from '@playnaija/ui'
import { useEffect, useMemo, useState } from 'react'
import { useI18n } from '#/lib/i18n'
import { roomInviteLink, whatsappShare } from '#/lib/share'

export type LobbySearch = {
  code?: string
}

export const Route = createFileRoute('/lobby')({
  // Omit absent keys so Link search stays optional (passing `code: undefined` threw on soft-nav).
  validateSearch: (s: Record<string, unknown>): LobbySearch => {
    if (typeof s.code === 'string' && s.code.length > 0) return { code: s.code }
    return {}
  },
  component: LobbyPage,
})

type SeatT = { id: string; name: string; isBot: boolean }

const BOTS = ['Mama Put', 'Danfo Driver', 'Agbero', 'Suya King']
const TIMER_OPTIONS = [15, 30, 45, 60] as const

function randomCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase()
}

function LobbyPage() {
  const { m } = useI18n()
  const search = Route.useSearch()
  const [code, setCode] = useState(() => search.code ?? randomCode())
  const [seats, setSeats] = useState<SeatT[]>([{ id: 'you', name: 'You', isBot: false }])
  const [name, setName] = useState('You')
  const [timerSec, setTimerSec] = useState<(typeof TIMER_OPTIONS)[number]>(30)
  const [previewLeft, setPreviewLeft] = useState(30)

  useEffect(() => {
    setPreviewLeft(timerSec)
  }, [timerSec])

  useEffect(() => {
    if (seats.length < 2) return
    const id = window.setInterval(() => {
      setPreviewLeft((t) => (t <= 1 ? timerSec : t - 1))
    }, 1000)
    return () => window.clearInterval(id)
  }, [seats.length, timerSec])

  useEffect(() => {
    if (typeof sessionStorage === 'undefined') return
    sessionStorage.setItem(
      'pn-lobby',
      JSON.stringify({ code, seats, timerSec, name }),
    )
  }, [code, seats, timerSec, name])

  const invite = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'
    return roomInviteLink(code, origin)
  }, [code])

  const canStart = seats.length >= 2 && seats.length <= 4

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <h1 className="pn-title" style={{ fontSize: '2rem' }}>
          {m.lobby.title}
        </h1>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            setCode(randomCode())
            setSeats([{ id: 'you', name: name || 'You', isBot: false }])
          }}
        >
          {m.lobby.createRoom}
        </Button>
      </div>

      <div className="pn-panel pn-felt-cards">
        <div className="pn-label">{m.lobby.roomCode}</div>
        <div
          className="pn-title"
          style={{ fontSize: 'clamp(2rem, 8vw, 3rem)', letterSpacing: '0.14em' }}
          aria-live="polite"
        >
          {code}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          <Button
            type="button"
            onClick={() => whatsappShare(`${m.lobby.inviteCopy} ${code}\n${invite}`)}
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

      <div className="pn-panel">
        <div className="pn-label">
          {m.lobby.turnTimer} · {previewLeft}
          {m.lobby.seconds}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
          {TIMER_OPTIONS.map((t) => (
            <Button
              key={t}
              type="button"
              variant={t === timerSec ? 'primary' : 'ghost'}
              style={{ padding: '0.45rem 0.8rem' }}
              onClick={() => setTimerSec(t)}
            >
              {t}
              {m.lobby.seconds}
            </Button>
          ))}
        </div>
        <div
          role="timer"
          aria-label={m.lobby.turnTimer}
          style={{
            marginTop: 12,
            height: 10,
            borderRadius: 999,
            border: '2px solid var(--pn-ink)',
            overflow: 'hidden',
            background: 'var(--pn-ink)',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${(previewLeft / timerSec) * 100}%`,
              background: 'var(--pn-ankara-orange)',
              transition: 'width 1s linear',
            }}
          />
        </div>
      </div>

      <div>
        <div className="pn-label" style={{ marginBottom: 8 }}>
          {m.lobby.seats} · {seats.length}/4 · {m.lobby.sitReady}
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
        {m.lobby.displayName}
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

      {!canStart && <p className="pn-muted">{m.lobby.needBot}</p>}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {canStart ? (
          <Link to="/play/live" search={{ code }}>
            <Button>{m.lobby.start}</Button>
          </Link>
        ) : (
          <Button disabled>{m.lobby.start}</Button>
        )}
        <Link to="/hub">
          <Button variant="ghost">{m.lobby.backHub}</Button>
        </Link>
      </div>
    </div>
  )
}
