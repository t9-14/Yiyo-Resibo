const cachePrefix = `yiyo-resibo:${self.registration.scope}:`;
const cacheName = cachePrefix + '__BUILD_VERSION__';
const assets = [
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './ocr/worker.min.js',
  './ocr/tesseract-core-lstm.wasm.js',
  './ocr/eng.traineddata.gz'
];
const assetUrls = new Set(assets.map(asset => new URL(asset, self.registration.scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(cachePrefix) && name !== cacheName).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;

  if (request.mode === 'navigate') {
    const url = new URL(request.url);
    if (!['', 'index.html', 'Resibo_Preview.html'].some(path => new URL(path, self.registration.scope).pathname === url.pathname)) return;
    event.respondWith((async () => {
      try {
        return await fetch(request);
      } catch {
        const cache = await caches.open(cacheName);
        return (await cache.match('./index.html')) ?? Response.error();
      }
    })());
    return;
  }

  if (assetUrls.has(request.url)) {
    event.respondWith((async () => {
      const cache = await caches.open(cacheName);
      return (await cache.match(request)) ?? fetch(request);
    })());
  }
});
