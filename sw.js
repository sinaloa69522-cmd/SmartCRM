// Pide siempre la versión más nueva; usa la copia guardada solo si no hay internet.
const COPIA = 'smartcrm-v20';
const ARCHIVOS = ['./', 'app.css', 'disenos.css', 'idioma.js', 'papel.js', 'app.js', 'portal.js', 'oficina.js', 'marketing.js', 'publica.js', 'video.js', 'ia.js', 'llamada.js', 'mas.js', 'nube.js', 'firebase-config.js', 'vendor/firebase.js', 'manifest.webmanifest', 'iconos/icono-192.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(COPIA).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('smartcrm-') && n !== COPIA).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // Firebase nunca pasa por la copia
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(COPIA).then(c => c.put(e.request, k))); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
});
