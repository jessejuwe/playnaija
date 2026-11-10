import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { Button } from '@playnaija/ui'
import { useI18n } from '#/lib/i18n'

const COACH_KEY = 'pn-coach-done'

type HowToApi = {
  openHowTo: () => void
  closeHowTo: () => void
}

const HowToCtx = createContext<HowToApi | null>(null)

export function useHowTo() {
  const ctx = useContext(HowToCtx)
  if (!ctx) throw new Error('HowToProvider missing')
  return ctx
}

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

function focusables(root: HTMLElement) {
  return Array.from(
    root.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true')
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
  const [portalEl, setPortalEl] = useState<HTMLElement | null>(null)
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const previouslyFocused = useRef<HTMLElement | null>(null)
  const scrollY = useRef(0)
  const steps = [m.coach.step1, m.coach.step2, m.coach.step3]

  useEffect(() => {
    setPortalEl(document.body)
  }, [])

  useEffect(() => {
    if (open) setStep(0)
  }, [open])

  useEffect(() => {
    if (!open) return

    previouslyFocused.current = document.activeElement as HTMLElement | null
    scrollY.current = window.scrollY

    // Class-based lock — avoid inline styles that can stick after SW reloads.
    document.documentElement.classList.add('pn-sheet-open')
    document.body.classList.add('pn-sheet-open')

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key !== 'Tab' || !panelRef.current) return
      const nodes = focusables(panelRef.current)
      if (nodes.length === 0) return
      const first = nodes[0]!
      const last = nodes[nodes.length - 1]!
      const active = document.activeElement as HTMLElement | null
      if (e.shiftKey && (active === first || !panelRef.current.contains(active))) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (active === last || !panelRef.current.contains(active))) {
        e.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKey)
    const t = window.setTimeout(() => {
      const nodes = panelRef.current ? focusables(panelRef.current) : []
      ;(nodes.find((n) => n.tagName === 'BUTTON') ?? nodes[0] ?? panelRef.current)?.focus()
    }, 30)

    return () => {
      window.clearTimeout(t)
      window.removeEventListener('keydown', onKey)
      document.documentElement.classList.remove('pn-sheet-open')
      document.body.classList.remove('pn-sheet-open')
      window.scrollTo(0, scrollY.current)
      const el = previouslyFocused.current
      if (el && document.contains(el) && !el.closest('[inert]')) {
        try {
          el.focus()
        } catch {
          /* ignore */
        }
      }
    }
  }, [open, onClose])

  if (!open || !portalEl) return null

  const last = step >= steps.length - 1

  return createPortal(
    <div className="pn-howto" role="presentation">
      <button
        type="button"
        className="pn-howto-scrim"
        aria-label="Close how to play"
        tabIndex={-1}
        onClick={onClose}
      />
      <div
        ref={panelRef}
        className="pn-howto-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className="pn-howto-grab" aria-hidden />
        <div className="pn-howto-scroll">
          <div className="pn-label" id={titleId}>
            {m.coach.title}
          </div>
          <p className="pn-title pn-howto-step">{steps[step]}</p>
          <ul className="pn-muted pn-howto-tips">
            <li>{m.coach.tipMatch}</li>
            <li>{m.coach.tipMarket}</li>
            <li>{m.coach.tipSpecial}</li>
          </ul>
          <p className="pn-muted pn-howto-more">
            Match shape or number. No match? Go to market. Specials: Hold On, Suspension, Pick Two,
            General Market, Whot 20.
          </p>
        </div>
        <div className="pn-howto-actions">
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
              {mode === 'coach' ? m.coach.gotIt : 'Close'}
            </Button>
          )}
        </div>
      </div>
    </div>,
    portalEl,
  )
}

/** Root-level host — How-to never mounts under fixed nav / backdrop-filter. */
export function HowToProvider({ children }: { children: ReactNode }) {
  const [howto, setHowto] = useState(false)
  const openHowTo = useCallback(() => setHowto(true), [])
  const closeHowTo = useCallback(() => setHowto(false), [])
  const api = useMemo(() => ({ openHowTo, closeHowTo }), [openHowTo, closeHowTo])

  return (
    <HowToCtx.Provider value={api}>
      {children}
      <HowToSheet open={howto} mode="howto" onClose={closeHowTo} />
    </HowToCtx.Provider>
  )
}

export function CoachGate({ children }: { children: ReactNode }) {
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
