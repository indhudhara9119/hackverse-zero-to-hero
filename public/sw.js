const CACHE_NAME = 'hackverse-v7';
const STATIC_ASSETS = [
  './',
  './index.html',
  './styles.css?v=7',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './manifest.json',
  './js/app.js?v=7',
  './js/auth.js',
  './js/icons.js',
  './js/i18n.js',
  './js/curriculum.js',
  './js/agent.js',
  './js/hackathons.js',
  './js/tools.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.pathname.includes('/api/') || url.pathname.includes('hackathons-snapshot.json')) {
    return;
  }
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && event.request.method === 'GET') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
