export function haptic(pattern: number | number[] = 12) {
  if (typeof navigator === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  try {
    navigator.vibrate?.(pattern)
  } catch {
    /* ignore */
  }
}
