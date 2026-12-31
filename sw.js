/* 改版時把版號加一 */
const CACHE = 'mriphysics-v23';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('mriphysics-') && n != CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method != 'GET' || new URL(e.request.url).origin != location.origin) return; e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(q => q.put(e.request, c)); } return r; }).catch(() => caches.match(e.request))); });
