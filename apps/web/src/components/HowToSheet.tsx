import { useEffect, useState } from 'react'
import { Button } from '@playnaija/ui'
import { useI18n } from '#/lib/i18n'

const COACH_KEY = 'pn-coach-done'

export function useCoachDone() {
  const [done, setDone] = useState(true)
  useEffect(() => {
    setDone(localStorage.getItem(COACH_KEY) === '1')
  }, [])
  return {
    done,
    complete: () => {
      localStorage.setItem(COACH_KEY, '1')
      setDone(true)
    },
  }
}

export function HowToSheet({
  open,
  onClose,
  mode = 'howto',
}: {
  open: boolean
  onClose: () => void
  mode?: 'coach' | 'howto'
}) {
  const { m } = useI18n()
  const [step, setStep] = useState(0)
  const steps = [m.coach.step1, m.coach.step2, m.coach.step3]

  useEffect(() => {
    if (open) setStep(0)
  }, [open])

  if (!open) return null

  const last = step >= steps.length - 1

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={m.coach.title}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'rgba(13, 11, 36, 0.72)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        padding: 12,
      }}
      onClick={onClose}
    >
      <div
        className="pn-panel"
        style={{ width: 'min(480px, 100%)', marginBottom: 12 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pn-label">{m.coach.title}</div>
        <p className="pn-title" style={{ fontSize: '1.15rem', margin: '0.75rem 0' }}>
          {steps[step]}
        </p>
        <ul className="pn-muted" style={{ margin: '0 0 1rem', paddingLeft: 18 }}>
          <li>{m.coach.tipMatch}</li>
          <li>{m.coach.tipMarket}</li>
          <li>{m.coach.tipSpecial}</li>
        </ul>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {mode === 'coach' && (
            <Button type="button" variant="ghost" onClick={onClose}>
              {m.coach.skip}
            </Button>
          )}
          {!last ? (
            <Button type="button" onClick={() => setStep((s) => s + 1)}>
              {m.coach.next}
            </Button>
          ) : (
            <Button type="button" onClick={onClose}>
              {mode === 'coach' ? m.coach.gotIt : m.coach.openHowTo}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

export function CoachGate({ children }: { children: React.ReactNode }) {
  const coach = useCoachDone()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!coach.done) setOpen(true)
  }, [coach.done])

  return (
    <>
      {children}
      <HowToSheet
        open={open}
        mode="coach"
        onClose={() => {
          coach.complete()
          setOpen(false)
        }}
      />
    </>
  )
}
