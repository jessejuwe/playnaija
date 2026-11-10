let enabled = false
let sharedCtx: AudioContext | null = null
let lastPlayAt = 0
/** Debounce so rapid plays don't stack into a blast — still loud enough to hear. */
const MIN_GAP_MS = 95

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

type Tone = {
  freq: number
  dur?: number
  type?: OscillatorType
  peak?: number
  delay?: number
}

function tone(audio: AudioContext, t: Tone) {
  const o = audio.createOscillator()
  const g = audio.createGain()
  const filter = audio.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 3200
  o.type = t.type ?? 'sine'
  o.frequency.value = t.freq
  const t0 = audio.currentTime + (t.delay ?? 0)
  const dur = t.dur ?? 0.05
  const peak = t.peak ?? 0.1
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(peak, t0 + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  o.connect(filter)
  filter.connect(g)
  g.connect(audio.destination)
  o.start(t0)
  o.stop(t0 + dur + 0.02)
  o.onended = () => {
    try {
      o.disconnect()
      filter.disconnect()
      g.disconnect()
    } catch {
      /* ignore */
    }
  }
}

function playTones(tones: Tone[], { force = false }: { force?: boolean } = {}) {
  if (!enabled && !isSoundEnabled()) return
  if (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return
  const now = performance.now()
  if (!force && now - lastPlayAt < MIN_GAP_MS) return
  lastPlayAt = now

  const run = () => {
    const audio = ctx()
    if (!audio) return
    try {
      for (const t of tones) tone(audio, t)
    } catch {
      /* ignore */
    }
  }

  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(run)
  else run()
}

/** Soft card slap onto discard — default play. */
export function playCardSfx() {
  playTones([
    { freq: 210, dur: 0.04, type: 'triangle', peak: 0.11 },
    { freq: 140, dur: 0.055, type: 'sine', peak: 0.06, delay: 0.012 },
  ])
}

/** @deprecated alias — prefer playCardSfx */
export function playSlap() {
  playCardSfx()
}

/** Deal / new hand rustle. */
export function playDeal() {
  playTones([
    { freq: 260, dur: 0.03, type: 'triangle', peak: 0.08 },
    { freq: 320, dur: 0.035, type: 'triangle', peak: 0.07, delay: 0.04 },
    { freq: 380, dur: 0.04, type: 'sine', peak: 0.06, delay: 0.08 },
  ])
}

/** Go to market / draw. */
export function playDraw() {
  playTones([
    { freq: 165, dur: 0.05, type: 'sine', peak: 0.1 },
    { freq: 240, dur: 0.06, type: 'triangle', peak: 0.07, delay: 0.035 },
  ])
}

/** Pick Two shout. */
export function playPickTwo() {
  playTones([
    { freq: 340, dur: 0.05, type: 'square', peak: 0.07 },
    { freq: 420, dur: 0.07, type: 'triangle', peak: 0.1, delay: 0.045 },
  ])
}

/** Hold On. */
export function playHold() {
  playTones([
    { freq: 280, dur: 0.08, type: 'sine', peak: 0.1 },
    { freq: 280, dur: 0.06, type: 'sine', peak: 0.07, delay: 0.09 },
  ])
}

/** Suspension / General Market / Wild — mid special. */
export function playSpecial() {
  playTones([
    { freq: 360, dur: 0.05, type: 'sine', peak: 0.1 },
    { freq: 480, dur: 0.06, type: 'triangle', peak: 0.08, delay: 0.04 },
  ])
}

export function playWin() {
  playTones(
    [
      { freq: 440, dur: 0.07, type: 'sine', peak: 0.1 },
      { freq: 554, dur: 0.08, type: 'sine', peak: 0.09, delay: 0.07 },
      { freq: 659, dur: 0.12, type: 'triangle', peak: 0.1, delay: 0.14 },
    ],
    { force: true },
  )
}

export function playLose() {
  playTones(
    [
      { freq: 220, dur: 0.09, type: 'triangle', peak: 0.09 },
      { freq: 165, dur: 0.12, type: 'sine', peak: 0.08, delay: 0.08 },
    ],
    { force: true },
  )
}

/** Illegal drop / reject. */
export function playIllegal() {
  playTones([
    { freq: 120, dur: 0.05, type: 'sawtooth', peak: 0.055 },
    { freq: 90, dur: 0.07, type: 'triangle', peak: 0.07, delay: 0.03 },
  ])
}

export function playSpecialKind(
  kind: 'pick2' | 'hold' | 'suspension' | 'market' | 'wild20' | 'special',
) {
  switch (kind) {
    case 'pick2':
      playPickTwo()
      break
    case 'hold':
      playHold()
      break
    default:
      playSpecial()
  }
}
