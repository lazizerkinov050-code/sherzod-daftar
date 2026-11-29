/* Offline: serve the saved copy at once, refresh it in the background when there is internet. */
const CACHE = 'sherzod-daftar-1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('sherzod-daftar-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const key = req.mode === 'navigate' ? 'index.html' : req;
  const saved = caches.open(CACHE).then(c => c.match(key, { ignoreSearch: true }));
  const fresh = fetch(req.mode === 'navigate' ? 'index.html' : req, { cache: 'no-cache' }).then(async res => {
    if (res.ok && !res.redirected) { const c = await caches.open(CACHE); await c.put(key, res.clone()); }
    return res;
  });
  e.respondWith(saved.then(hit => hit || fresh));
  e.waitUntil(fresh.then(() => {}, () => {}));
});
