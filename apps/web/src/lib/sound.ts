let enabled = false

export function setSoundEnabled(v: boolean) {
  enabled = v
  if (typeof localStorage !== 'undefined') localStorage.setItem('pn-sound', v ? '1' : '0')
}

export function isSoundEnabled() {
  if (typeof localStorage === 'undefined') return false
  return localStorage.getItem('pn-sound') === '1'
}

function beep(freq: number, dur = 0.06, type: OscillatorType = 'square', gain = 0.05) {
  if (!enabled && !isSoundEnabled()) return
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    return
  try {
    const ctx = new AudioContext()
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = type
    o.frequency.value = freq
    g.gain.value = gain
    o.connect(g)
    g.connect(ctx.destination)
    o.start()
    o.stop(ctx.currentTime + dur)
  } catch {
    /* ignore */
  }
}

export function playSlap() {
  beep(180, 0.05)
}

export function playSpecial() {
  beep(320, 0.08, 'triangle', 0.06)
  setTimeout(() => beep(420, 0.06, 'triangle', 0.04), 60)
}

export function playWin() {
  beep(440, 0.08)
  setTimeout(() => beep(554, 0.1), 70)
  setTimeout(() => beep(659, 0.12), 140)
}

export function playLose() {
  beep(160, 0.15, 'sawtooth', 0.04)
}
