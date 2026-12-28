/* Essentials — offline shell. Network-first for pages and data, cache-first for assets,
   so a data update never hides behind a stale cache on the phone. */
const CACHE = 'essentials-v4';
const CORE = ['./', './index.html', './styles.css', './app.js', './data/cards.json', './data/guide.json', './data/insurance.json', './favicon.svg', './manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const freshFirst = e.request.mode === 'navigate' || /\.(json|html)$/.test(url.pathname) || url.pathname.endsWith('/');
  if (freshFirst) {
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return r;
    }).catch(() => caches.match(e.request).then(hit => hit || caches.match('./index.html'))));
  } else {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return r;
    })));
  }
});
