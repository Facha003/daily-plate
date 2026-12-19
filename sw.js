const current = 'dailyplate-static-26'
const urls = [
  './',
  './index.html',
  './style.css',
  './icons.js',
  './menu.js',
  './plate.js',
  './guide.js',
  './checkin.js',
  './nutrition.js',
  './meals.js',
  './nutrition-view.js',
  './portions.js',
  './storage.js',
  './model.js',
  './recipes.js',
  './collection.js',
  './catalog.js',
  './timing.js',
  './fuel.js',
  './images/quick-bites.webp',
  './energy.js',
  './images/options.webp',
  './images/preworkout.webp',
  './images/collection.webp',
  './imports.js',
  './lookup.js',
  './import-view.js',
  './scanner.js',
  './import.css',
  './foods-nb.json',
  './ocr.html',
  './pantry.js',
  './fresh.js',
  './fresh-view.js',
  './leftovers.js',
  './leftovers.css',
  './images/fresh0.webp',
  './images/fresh1.webp',
  './images/fresh2.webp',
  './flavour.js',
  './flavour.css',
  './customise.js',
  './customise.css',
  './cookbook.js',
  './kitchen.js',
  './kitchen.css',
  './targets.js',
  './manual.js',
  './manual.css',
  './app.js',
  './app.webmanifest',
  './icon.svg',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  ...'b1 b2 b3 s1 s2 l1 d1 l2 d2 l3 d3 l4 d4 l5 d5 l6 d6 l7 d7 quick fuel'
    .split(' ')
    .map((id) => './images/' + id + '.webp'),
]
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(current)
      .then((c) =>
        c.addAll(
          urls.map((path) => new Request(new URL(path, self.registration.scope), { cache: 'reload' })),
        ),
      )
      .then(() => self.skipWaiting()),
  ),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith('dailyplate-static-') && k !== current) await caches.delete(k)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return
  e.respondWith(
    (async () => {
      const c = await caches.open(current),
        r = await c.match(e.request, { ignoreSearch: true })
      if (r) return r
      try {
        return await fetch(e.request)
      } catch {
        if (e.request.mode === 'navigate') return c.match('./')
        return Response.error()
      }
    })(),
  )
})
