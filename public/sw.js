const CACHE_NAME = 'topkaro-offline-v4';
const APP_SHELL = ['/', '/manifest.webmanifest', '/top-karo-logo.jpg', '/tools', '/practicals', '/holistic', '/careers'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Never cache authenticated user endpoints
  if (
    url.pathname.startsWith('/api/auth') ||
    url.pathname.startsWith('/api/student') ||
    url.pathname.startsWith('/api/admin') ||
    url.pathname.startsWith('/api/workspace')
  ) {
    return;
  }

  // Navigation & static assets / public GETs: network-first with cache fallback
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && (res.type === 'basic' || url.pathname.startsWith('/api/chapters') || url.pathname.startsWith('/api/classes') || url.pathname.startsWith('/api/subjects'))) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req);
        if (cached) return cached;
        if (req.mode === 'navigate') {
          const root = await caches.match('/');
          if (root) return root;
        }
        return new Response(JSON.stringify({ error: 'Offline: Connect to internet or open saved offline chapters.' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        });
      })
  );
});
