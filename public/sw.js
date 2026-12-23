const APP_CACHE = 'chehr-app-__BUILD_HASH__';
const ARTWORK_CACHE = 'chehr-artworks-v1';
const MAX_ARTWORKS = 120;
const SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './chehr-icon.svg',
  './icon-192.png',
  './fonts/Vazirmatn-Variable.woff2',
  .../*__PRECACHE_ASSETS__*/,
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(APP_CACHE)
      .then((cache) =>
        Promise.allSettled(SHELL_ASSETS.map((url) => cache.add(url)))
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  const keep = new Set([APP_CACHE, ARTWORK_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !keep.has(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  const excess = keys.length - maxEntries;
  await Promise.all(keys.slice(0, excess).map((req) => cache.delete(req)));
}

async function cacheFirst(request, cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const res = await fetch(request);
  if (res && res.status === 200) {
    cache.put(request, res.clone()).then(() => {
      if (maxEntries) trimCache(cacheName, maxEntries).catch(() => {});
    });
  }
  return res;
}

async function networkFirst(request, fallbackUrl) {
  const cache = await caches.open(APP_CACHE);
  try {
    const res = await fetch(request);
    if (res && res.status === 200) {
      cache.put(request, res.clone());
    }
    return res;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    if (fallbackUrl) {
      const fb = await cache.match(fallbackUrl);
      if (fb) return fb;
    }
    return new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Match by destination + extension so relative base ('./') under /chehr/ or custom domain works identically
  if (request.destination === 'image' && url.pathname.endsWith('.webp')) {
    event.respondWith(cacheFirst(request, ARTWORK_CACHE, MAX_ARTWORKS));
    return;
  }

  // Self-hosted fonts & Vite content-hashed JS/CSS chunks are immutable: serve CacheFirst
  if (url.pathname.includes('/assets/') || url.pathname.includes('/fonts/')) {
    event.respondWith(cacheFirst(request, APP_CACHE));
    return;
  }

  // HTML navigations: NetworkFirst so new deploys show immediately, with offline index.html fallback
  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, './index.html'));
    return;
  }

  event.respondWith(networkFirst(request));
});
