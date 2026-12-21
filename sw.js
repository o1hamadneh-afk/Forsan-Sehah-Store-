// Service Worker — متجر فرسان الصحة
// الشبكة أولاً (حتى يرى الزبون آخر تحديث دائماً) ثم النسخة المخزنة عند انقطاع الإنترنت.
// لا نخزّن صور المواقع الخارجية (تستهلك مساحة كبيرة).
const CACHE_NAME = 'forsan-store-v5';
const CORE = ['./', './index.html', './manifest.json', './products.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './favicon.png', './maskable-192.png', './maskable-512.png', './logo.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => Promise.all(CORE.map((u) => cache.add(u).catch(() => {}))))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // الصور الخارجية: دع المتصفح يتعامل معها
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')).then((r) => r || Response.error()))
  );
});
