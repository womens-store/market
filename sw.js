/* Women's — service worker: يخلي المتجر قابل للتثبيت ويفتح من غير نت */
const C = 'womens-pwa-v1';
const CORE = ['/market/', '/market/manifest.json', '/market/icon-192.png', '/market/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(C);
    await Promise.all(CORE.map(u => c.add(new Request(u, {cache: 'reload'})).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  let u;
  try { u = new URL(r.url); } catch (_) { return; }
  if (u.origin !== self.location.origin) return;        // صور درايف وجوجل: سيبها للشبكة
  if (u.pathname.indexOf('/market/') !== 0) return;

  if (r.mode === 'navigate') {
    e.respondWith((async () => {
      const c = await caches.open(C);
      try {
        const res = await fetch(r, {cache: 'no-cache'});
        if (res && res.ok && (u.pathname === '/market/' || u.pathname === '/market/index.html'))
          c.put('/market/', res.clone()).catch(() => {});
        return res;
      } catch (_) {
        return (await c.match(u.pathname)) || (await c.match('/market/')) || Response.error();
      }
    })());
    return;
  }

  if (/\.(?:png|jpe?g|webp|svg|woff2?|ttf)$/i.test(u.pathname)) {
    e.respondWith((async () => {
      const c = await caches.open(C);
      const hit = await c.match(r);
      if (hit) return hit;
      const res = await fetch(r);
      if (res && res.ok) c.put(r, res.clone()).catch(() => {});
      return res;
    })());
    return;
  }

  if (/\.json$/i.test(u.pathname)) {
    e.respondWith((async () => {
      const c = await caches.open(C);
      try {
        const res = await fetch(r, {cache: 'no-cache'});
        if (res && res.ok) c.put(r, res.clone()).catch(() => {});
        return res;
      } catch (_) {
        return (await c.match(r)) || Response.error();
      }
    })());
  }
});
