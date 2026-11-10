/* PlayNaija SW — never cache HTML documents (was serving stale `/` home). */
const CACHE = 'playnaija-static-v3'
const STATIC = ['/manifest.webmanifest', '/favicon.svg', '/icon-192.png', '/icon-512.png']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(STATIC))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return

  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  // Navigations / HTML: always network-first so `/` and `/hub` never stick on old shells.
  const isNavigate = req.mode === 'navigate' || req.headers.get('accept')?.includes('text/html')
  if (isNavigate) {
    event.respondWith(
      fetch(req)
        .then((res) => res)
        .catch(async () => {
          const cached = await caches.match(req)
          return cached || Response.error()
        }),
    )
    return
  }

  // Static icons/manifest only — cache-first; everything else network.
  if (STATIC.includes(url.pathname)) {
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        const copy = res.clone()
        void caches.open(CACHE).then((c) => c.put(req, copy))
        return res
      })),
    )
    return
  }

  event.respondWith(fetch(req))
})

// Allow the page to ask for an immediate activate after deploy.
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting()
})
