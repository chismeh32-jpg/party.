/**
 * Party Games — sw.js
 * Cache-First. Todos los datos están en app.js (sin archivos externos).
 * Para actualizar el contenido: sube nuevo app.js y cambia CACHE_VERSION.
 */

const CACHE_VERSION = 'party-v2';

const ASSETS = [
  './',
  './index.html',
  './app.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

// INSTALL — precachea todo
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_VERSION).then(cache =>
      Promise.allSettled(ASSETS.map(url =>
        cache.add(url).catch(() => {}) // fallo silencioso si un asset no existe
      ))
    ).then(() => self.skipWaiting())
  );
});

// ACTIVATE — borra cachés antiguas
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// FETCH — cache first, fallback a red
const ADS_DOMAINS = ['googlesyndication','doubleclick','googletagservices','google-analytics'];

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Dejar pasar publicidad
  if (ADS_DOMAINS.some(d => url.hostname.includes(d))) return;

  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(res => {
        if (res && res.status === 200 && res.type !== 'opaque') {
          const clone = res.clone();
          caches.open(CACHE_VERSION).then(c => c.put(e.request, clone));
        }
        return res;
      }).catch(() => {
        if (e.request.destination === 'document') return caches.match('./index.html');
      });
    })
  );
});
