// Parle — offline support: network first, cached copy when offline. Bump VERSION when files change.
const VERSION = 'parle-v11';
const FILES = ['./', 'index.html', 'css/style.css', 'js/store.js', 'js/speech.js', 'js/translate.js', 'js/offline.js', 'js/practice.js', 'js/cards.js', 'js/coach.js', 'js/progress.js', 'js/stages.js', 'js/scenes.js', 'js/path.js', 'js/chat.js', 'js/game.js', 'js/lesson.js', 'js/stories.js', 'js/numbers.js', 'js/basics.js', 'js/icons.js', 'js/welcome.js', 'js/placement.js', 'js/verbs.js', 'js/drill.js', 'js/grammar.js', 'js/patterns.js', 'js/app.js', 'manifest.json', 'icon.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== 'parle-lib').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // Offline-translator library and its engine files from jsDelivr: keep a copy so they work with no signal.
  if (u.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(caches.open('parle-lib').then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
