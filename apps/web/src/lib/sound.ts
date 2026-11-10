let enabled = false
let sharedCtx: AudioContext | null = null
let lastPlayAt = 0
const MIN_GAP_MS = 120

export function setSoundEnabled(v: boolean) {
  enabled = v
  if (typeof localStorage !== 'undefined') localStorage.setItem('pn-sound', v ? '1' : '0')
}

export function isSoundEnabled() {
  if (typeof localStorage === 'undefined') return false
  return localStorage.getItem('pn-sound') === '1'
}

function ctx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!sharedCtx) {
    try {
      sharedCtx = new AudioContext()
    } catch {
      return null
    }
  }
  if (sharedCtx.state === 'suspended') void sharedCtx.resume()
  return sharedCtx
}

function softBeep(
  freq: number,
  dur = 0.045,
  type: OscillatorType = 'sine',
  peak = 0.02,
) {
  if (!enabled && !isSoundEnabled()) return
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    return
  const now = performance.now()
  if (now - lastPlayAt < MIN_GAP_MS) return
  lastPlayAt = now

  // Defer oscillator work off the current input handler tick.
  const run = () => {
    const audio = ctx()
    if (!audio) return
    try {
      const o = audio.createOscillator()
      const g = audio.createGain()
      o.type = type
      o.frequency.value = freq
      const t0 = audio.currentTime
      g.gain.setValueAtTime(0.0001, t0)
      g.gain.exponentialRampToValueAtTime(peak, t0 + 0.01)
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
      o.connect(g)
      g.connect(audio.destination)
      o.start(t0)
      o.stop(t0 + dur + 0.015)
      o.onended = () => {
        o.disconnect()
        g.disconnect()
      }
    } catch {
      /* ignore */
    }
  }

  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(run)
  else run()
}

export function playSlap() {
  softBeep(190, 0.035, 'triangle', 0.018)
}

export function playSpecial() {
  softBeep(300, 0.045, 'sine', 0.02)
}

export function playWin() {
  softBeep(480, 0.07, 'sine', 0.02)
}

export function playLose() {
  softBeep(150, 0.08, 'triangle', 0.015)
}
