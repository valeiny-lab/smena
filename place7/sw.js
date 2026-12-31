// Сначала сеть (чтобы приходили обновления), без сети или при медленной сети берём сохранённое.
const C = 'place7-1', F = ['./', 'index.html', 'menu.js', '../parse.js', '../lv.js', '../road.js', '../app.js', '../style.css', '../food.webp', 'manifest.webmanifest', '../icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C && x.startsWith('place7-')).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(C), old = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!old) return net; net.catch(() => {});
    return Promise.race([net.catch(() => old), new Promise(r => setTimeout(() => r(old), 1500))]);
  })());
});
