const CACHE_PREFIX = 'gl1tch3r-';
const CACHE = /* build-cache */ 'gl1tch3r-dev';
const SHELL = /* build-shell */ [];
const shellPaths = new Set(SHELL);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async (error) => {
      const cache = await caches.open(CACHE);
      return (await cache.match('/index.html')) ?? Promise.reject(error);
    }));
  } else if (shellPaths.has(url.pathname)) {
    event.respondWith(caches.open(CACHE).then(async (cache) => {
      return (await cache.match(url.pathname)) ?? fetch(request);
    }));
  }
});
