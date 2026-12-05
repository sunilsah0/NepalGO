const STATIC = 'nepalgo-static-v1';
const PAGES = 'nepalgo-pages-v1';
const CACHED_PAGE = /^\/(en|ne|hi|sv|zh)\/(sos|map)\/?$/;

const offlineHtml =
  '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<title>NepalGo offline</title>' +
  '<body style="font-family:system-ui;padding:24px;max-width:480px;margin:auto">' +
  '<h1>You are offline</h1>' +
  '<p>These pages work without internet if you opened them once before:</p>' +
  '<p><a href="/en/sos">SOS and safety</a></p>' +
  '<p><a href="/en/map">Map</a></p></body>';

function offlineResponse() {
  return new Response(offlineHtml, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Site scripts, styles and fonts: file names change when the code changes, so cache-first is safe.
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(
      caches.open(STATIC).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      }),
    );
    return;
  }

  const wantsHtml = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (!wantsHtml) return;

  // SOS and map pages: try the network first, keep a copy, fall back to the copy when offline.
  if (CACHED_PAGE.test(url.pathname)) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(PAGES).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(async () => (await caches.match(req, { ignoreVary: true })) || offlineResponse()),
    );
    return;
  }

  // Every other page: if the network is gone, show a small page that links to SOS and the map.
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).catch(() => offlineResponse()));
  }
});