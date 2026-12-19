/* SoloHQ service worker: offline-first app shell, network-first feed. */
const VERSION = 'solohq-v1';
const SHELL = [
  '/hq/',
  '/hq/index.html',
  '/hq/app.css',
  '/hq/app.js',
  '/hq/manifest.webmanifest',
  '/hq/icon.svg',
  '/hq/icon-192.png',
  '/hq/icon-512.png',
  '/hq/widget.json'
];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function networkFirst(request) {
  const cache = await caches.open(VERSION);
  try {
    const fresh = await fetch(request);
    if (fresh.ok) cache.put(request, fresh.clone());
    return fresh;
  } catch {
    const hit = await cache.match(request);
    if (hit) return hit;
    return new Response('{}', { status: 503, headers: { 'Content-Type': 'application/json' } });
  }
}

async function cacheFirst(request, fallbackUrl) {
  const cache = await caches.open(VERSION);
  const hit = (await cache.match(request, { ignoreSearch: true })) || (fallbackUrl && (await cache.match(fallbackUrl)));
  if (hit) {
    // Refresh in the background so the next open is current.
    fetch(request).then((res) => { if (res.ok) cache.put(request, res); }).catch(() => {});
    return hit;
  }
  const fresh = await fetch(request);
  if (fresh.ok) cache.put(request, fresh.clone());
  return fresh;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(VERSION);
  const hit = await cache.match(request);
  const net = fetch(request)
    .then((res) => { if (res.ok || res.type === 'opaque') cache.put(request, res.clone()); return res; })
    .catch(() => hit);
  return hit || net;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (FONT_HOSTS.includes(url.hostname)) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }
  if (url.origin !== self.location.origin || !url.pathname.startsWith('/hq/')) return;

  if (url.pathname === '/hq/widget.json') {
    event.respondWith(networkFirst(request));
    return;
  }
  if (request.mode === 'navigate') {
    event.respondWith(cacheFirst(request, '/hq/index.html'));
    return;
  }
  event.respondWith(cacheFirst(request));
});
