/** Register SW and force update so stale shell caches (old `/` home) get dropped. */
export function registerServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return
  if (import.meta.env.DEV) return

  window.addEventListener('load', () => {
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
        void reg.update()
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
      // New SW claimed — reload once so soft-nav uses the fresh shell.
      if (sessionStorage.getItem('pn-sw-reloaded') === '1') return
      sessionStorage.setItem('pn-sw-reloaded', '1')
      window.location.reload()
    })
  })
}
