/** Register SW after idle — avoid competing with first paint / soft-nav. */
export function registerServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return
  if (import.meta.env.DEV) return

  const boot = () => {
    // Drop legacy HTML shell caches that pinned the pre-Whot `/` layout.
    void caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith('playnaija-shell') || k === 'playnaija-shell-v1')
          .map((k) => caches.delete(k)),
      ),
    )

    void navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        // Debounce update checks — not on every focus thrash.
        let last = 0
        const maybeUpdate = () => {
          const now = Date.now()
          if (now - last < 60_000) return
          last = now
          void reg.update()
        }
        maybeUpdate()
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') maybeUpdate()
        })
        if (reg.waiting) reg.waiting.postMessage('SKIP_WAITING')
        reg.addEventListener('updatefound', () => {
          const sw = reg.installing
          if (!sw) return
          sw.addEventListener('statechange', () => {
            if (sw.state === 'installed' && navigator.serviceWorker.controller) {
              sw.postMessage('SKIP_WAITING')
            }
          })
        })
      })
      .catch(() => {
        /* soft-launch: ignore SW failures */
      })

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (sessionStorage.getItem('pn-sw-reloaded') === '1') return
      sessionStorage.setItem('pn-sw-reloaded', '1')
      window.location.reload()
    })
  }

  const schedule = () => {
    const ric = (
      window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
      }
    ).requestIdleCallback
    if (typeof ric === 'function') ric(boot, { timeout: 3500 })
    else window.setTimeout(boot, 1800)
  }

  if (document.readyState === 'complete') schedule()
  else window.addEventListener('load', schedule, { once: true })
}
