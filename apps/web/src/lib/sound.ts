let enabled = false

export function setSoundEnabled(v: boolean) {
  enabled = v
  if (typeof localStorage !== 'undefined') localStorage.setItem('pn-sound', v ? '1' : '0')
}

export function isSoundEnabled() {
  if (typeof localStorage === 'undefined') return false
  return localStorage.getItem('pn-sound') === '1'
}

export function playSlap() {
  if (!enabled && !isSoundEnabled()) return
  try {
    const ctx = new AudioContext()
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.frequency.value = 180
    g.gain.value = 0.05
    o.connect(g)
    g.connect(ctx.destination)
    o.start()
    o.stop(ctx.currentTime + 0.06)
  } catch {
    /* ignore */
  }
}
