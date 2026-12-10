// Parle — offline support: network first, cached copy when offline. Bump VERSION when files change.
const VERSION = 'parle-v1';
const FILES = ['./', 'index.html', 'css/style.css', 'js/store.js', 'js/speech.js', 'js/translate.js', 'js/practice.js', 'js/cards.js', 'js/coach.js', 'js/progress.js', 'js/app.js', 'manifest.json', 'icon.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
