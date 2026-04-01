const CACHE = 'quiz-photobooth-v1'

const PRECACHE = [
  '/',
  '/index.html',
  '/assets/overlay.png',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
]

// Install: cache core assets
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting())
  )
})

// Activate: clear old caches
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  )
})

// Fetch: network-first for JS/CSS (fresh builds), cache-first for images/fonts
self.addEventListener('fetch', (e) => {
  const { request } = e
  const url = new URL(request.url)

  // Skip non-GET and cross-origin requests
  if (request.method !== 'GET' || url.origin !== location.origin) return

  // Network-first for JS, CSS, JSX (Vite bundles)
  if (url.pathname.match(/\.(js|css|jsx|ts|tsx)$/)) {
    e.respondWith(
      fetch(request)
        .then(res => { caches.open(CACHE).then(c => c.put(request, res.clone())); return res })
        .catch(() => caches.match(request))
    )
    return
  }

  // Cache-first for everything else (images, fonts, HTML)
  e.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(res => {
      caches.open(CACHE).then(c => c.put(request, res.clone()))
      return res
    }))
  )
})
