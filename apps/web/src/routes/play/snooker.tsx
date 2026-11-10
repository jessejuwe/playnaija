import { createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { aimShot, createTable, simulateShot, TABLE_H, TABLE_W } from '@playnaija/rules-snooker'
import { Button } from '@playnaija/ui'
import { GameEntry } from '#/components/GameEntry'
import { useI18n } from '#/lib/i18n'
import { playSlap } from '#/lib/sound'

export const Route = createFileRoute('/play/snooker')({
  component: SnookerPage,
})

const COLORS: Record<string, string> = {
  cue: '#fff4e0',
  red: '#e5322d',
  yellow: '#f5b700',
  green: '#0a8f4e',
  brown: '#8b5a2b',
  blue: '#2b2a8f',
  pink: '#e91e8c',
  black: '#0d0b24',
}

function SnookerPage() {
  const { m } = useI18n()
  const [table, setTable] = useState(() => createTable())
  const [angle, setAngle] = useState(0)
  const [power, setPower] = useState(0.7)
  const [busy, setBusy] = useState(false)

  const cue = useMemo(() => table.balls.find((b) => b.color === 'cue'), [table])
  const remaining = table.balls.filter((b) => !b.pocketed && b.color !== 'cue').length

  return (
    <GameEntry
      title={m.snooker.title}
      blurb="Club night — aim line, pot reds then colours. Cosmetics later."
      felt="pn-felt-snooker"
      backTo="/"
    >
      <div className="pn-table pn-felt-snooker" style={{ overflow: 'auto' }}>
        <div className="pn-label">
          Score {table.score[0]}–{table.score[1]} · on {table.ballOn} · turn P{table.current} ·{' '}
          {remaining} balls left
        </div>
        <svg
          viewBox={`0 0 ${TABLE_W} ${TABLE_H}`}
          width="100%"
          role="img"
          aria-label="Snooker table"
          style={{ maxWidth: 640, background: '#0a3d28', borderRadius: 12, marginTop: 8 }}
        >
          {table.balls
            .filter((b) => !b.pocketed)
            .map((b) => (
              <circle
                key={b.id}
                cx={b.x}
                cy={b.y}
                r={5.2}
                fill={COLORS[b.color] ?? '#fff'}
                stroke="#0d0b24"
              />
            ))}
          {cue && (
            <line
              x1={cue.x}
              y1={cue.y}
              x2={cue.x + Math.cos(angle) * 40 * power}
              y2={cue.y + Math.sin(angle) * 40 * power}
              stroke="#f5b700"
              strokeWidth={2}
            />
          )}
        </svg>
        <div style={{ display: 'grid', gap: 8, marginTop: 12 }}>
          <label className="pn-label">
            {m.snooker.aim}{' '}
            <input
              type="range"
              min={0}
              max={Math.PI * 2}
              step={0.05}
              value={angle}
              aria-valuemin={0}
              aria-valuemax={360}
              onChange={(e) => setAngle(Number(e.target.value))}
            />
          </label>
          <label className="pn-label">
            Power{' '}
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={power}
              onChange={(e) => setPower(Number(e.target.value))}
            />
          </label>
          <Button
            type="button"
            disabled={busy}
            onClick={() => {
              setBusy(true)
              playSlap()
              setTable((t) => simulateShot(aimShot(t, angle, power)))
              setBusy(false)
            }}
          >
            {m.snooker.shoot}
          </Button>
          <Button type="button" variant="ghost" onClick={() => setTable(createTable())}>
            New frame
          </Button>
          <p className="pn-muted" aria-live="polite">
            {table.log.at(-1)}
          </p>
        </div>
      </div>
    </GameEntry>
  )
}
