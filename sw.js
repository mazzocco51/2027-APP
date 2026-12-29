// Tiene una copia dell'app sul telefono: si apre anche senza rete e si aggiorna quando la rete c'è
const CASSA = 'botti-3', FILE = ['./', 'manifest.webmanifest', 'icone/192.png', 'icone/512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CASSA).then(c => c.addAll(FILE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('botti-') && n !== CASSA).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  const chiave = e.request.mode === 'navigate' ? './' : e.request;
  const rete = fetch(e.request).then(r => { if (r.ok) { const copia = r.clone(); caches.open(CASSA).then(c => c.put(chiave, copia)); } return r; });
  // la rete ha tre secondi, poi vale la copia salvata
  const lenta = new Promise(ok => setTimeout(ok, 3000)).then(() => caches.match(chiave));
  e.respondWith(Promise.race([rete, lenta]).catch(() => null).then(r => r || caches.match(chiave)).then(r => r || rete));
});
