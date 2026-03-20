/**
 * ╔══════════════════════════════════════════════════════════════╗
 * ║  Party Games — sw.js (Service Worker)                        ║
 * ║  Estrategia: Cache-First con Network Fallback                ║
 * ║  Objetivo: Funcionar 100% offline después de la primera      ║
 * ║  visita. El juego descarga todo y funciona en sótanos.       ║
 * ╚══════════════════════════════════════════════════════════════╝
 *
 * FLUJO:
 *  1ª visita (online): se instala el SW y cachea TODOS los assets.
 *  Visitas siguientes: sirve desde caché sin tocar la red.
 *  Actualización: al cambiar CACHE_VERSION, el SW instalará una
 *  nueva caché y borrará la antigua automáticamente.
 */

const CACHE_VERSION = 'party-games-v1';

// ── Lista COMPLETA de assets a cachear ──────────────────────────
// IMPORTANTE: Incluye todos tus JSON ofuscados aquí.
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './app.js',
  './manifest.json',
  // Iconos PWA
  './icons/icon-192.png',
  './icons/icon-512.png',
  // Datos ofuscados — SE CACHEAN TODOS
  './data/impostor.json',
  './data/nunca.json',
  './data/probable.json',
  './data/verdades.json',
  './data/retos.json',
  './data/yosino.json',
  // Fuentes de Google (se cachean en la primera visita)
  'https://fonts.googleapis.com/css2?family=Syne:wght@400;500;700;800&family=DM+Sans:wght@300;400;500&display=swap',
];

// ── INSTALL: pre-cachea todos los assets ────────────────────────
self.addEventListener('install', event => {
  console.log('[SW] Instalando y cacheando assets...');
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then(cache => {
        // addAll falla si cualquier asset no carga — usar add() individual
        // para que un fallo de fuentes no rompa todo.
        return Promise.allSettled(
          ASSETS_TO_CACHE.map(url =>
            cache.add(url).catch(err =>
              console.warn(`[SW] No se pudo cachear ${url}:`, err)
            )
          )
        );
      })
      .then(() => {
        console.log('[SW] ✅ Pre-caché completo');
        // Activa este SW inmediatamente sin esperar a que se cierre la pestaña
        return self.skipWaiting();
      })
  );
});

// ── ACTIVATE: borra cachés antiguas ─────────────────────────────
self.addEventListener('activate', event => {
  console.log('[SW] Activando nueva versión...');
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames
          .filter(name => name !== CACHE_VERSION)
          .map(name => {
            console.log('[SW] 🗑 Borrando caché antigua:', name);
            return caches.delete(name);
          })
      );
    }).then(() => {
      // Toma control de todas las pestañas abiertas inmediatamente
      return self.clients.claim();
    })
  );
});

// ── FETCH: estrategia Cache-First ───────────────────────────────
// Para los archivos del juego: sirve desde caché primero.
// Para peticiones de red externas (AdSense): pasa directo a la red.
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // No interceptar peticiones a dominios de publicidad/analítica
  const externalPassthrough = [
    'pagead2.googlesyndication.com',
    'googletagservices.com',
    'doubleclick.net',
    'googlesyndication.com',
    'google-analytics.com',
  ];

  if (externalPassthrough.some(domain => url.hostname.includes(domain))) {
    // Publicidad: dejar pasar a la red (si falla = sin anuncios, que es correcto)
    return;
  }

  // Para el resto: Cache-First con fallback a red
  event.respondWith(
    caches.match(event.request)
      .then(cachedResponse => {
        if (cachedResponse) {
          // ✅ Encontrado en caché — servir instantáneamente
          return cachedResponse;
        }

        // 🌐 No está en caché — intentar la red
        return fetch(event.request)
          .then(networkResponse => {
            // Solo cachear respuestas válidas (status 200, no opaque)
            if (
              !networkResponse ||
              networkResponse.status !== 200 ||
              networkResponse.type === 'opaque'
            ) {
              return networkResponse;
            }

            // Guardar en caché para futuras visitas offline
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_VERSION).then(cache => {
              cache.put(event.request, responseToCache);
            });

            return networkResponse;
          })
          .catch(() => {
            // ❌ Sin red y sin caché — devolver página de fallback
            // (solo para peticiones de navegación HTML)
            if (event.request.destination === 'document') {
              return caches.match('./index.html');
            }
            // Para otros assets (imágenes, etc.) simplemente fallar silenciosamente
          });
      })
  );
});

// ── BACKGROUND SYNC (opcional, para futuras features) ───────────
// self.addEventListener('sync', event => { ... });
