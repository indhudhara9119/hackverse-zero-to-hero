// Network first, so visitors always get the newest version; cache is the offline backup
const CACHE = 'hackverse-v13';
const FILES = ['./', './index.html', './styles.css', './icon.svg', './manifest.json', './data/hackathons-snapshot.json',
  ...['app', 'router', 'store', 'ui', 'events-data', 'hackathons', 'recommend', 'curriculum', 'agent', 'tools'].map((n) => `./js/${n}.js`),
  ...['home', 'card', 'academy', 'events', 'mentor', 'toolkit', 'settings', 'about'].map((n) => `./js/views/${n}.js`)];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
