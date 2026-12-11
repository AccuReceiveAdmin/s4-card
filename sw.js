const CACHE = 's4-card-v2';
const SHELL = ['./', 'index.html', 'manifest.json', 'icon.svg', 'icon-maskable.svg'];
const PAYLOAD_KEY = 'payload.enc.json'; // stable key (ignores ?t= cache-buster)

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (url.pathname.endsWith('/' + PAYLOAD_KEY)) {
    // network-first; store last good payload for offline use
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const resp = await fetch(req);
        if (resp.ok) await cache.put(PAYLOAD_KEY, resp.clone());
        return resp;
      } catch (err) {
        const hit = await cache.match(PAYLOAD_KEY);
        if (hit) return hit;
        throw err;
      }
    })());
    return;
  }

  // app shell: network-first, fall back to cache
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const resp = await fetch(req);
      if (resp.ok) cache.put(req, resp.clone());
      return resp;
    } catch (err) {
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      throw err;
    }
  })());
});
