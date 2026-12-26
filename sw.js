// Offline cache for NIKKE // FAN ARCHIVE
const CACHE = 'nikke-archive-v3';
const ROOT = new URL('./', self.location.href).href;
const INDEX = new URL('./index.html', ROOT).href;
const ASSETS = [INDEX, './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('nikke-archive-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// The directory and index.html serve the same large document on GitHub Pages.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const key = e.request.url === ROOT ? INDEX : e.request;
  e.respondWith(
    caches.match(key, {cacheName: CACHE}).then(hit => {
      if (hit) return hit;
      return fetch(e.request).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(key, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match(INDEX, {cacheName: CACHE}));
    })
  );
});
