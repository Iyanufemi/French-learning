// Parle — offline support: network first, cached copy when offline. Bump VERSION when files change.
const VERSION = 'parle-v16';
const FILES = ['./', 'index.html', 'css/style.css', 'js/store.js', 'js/speech.js', 'js/translate.js', 'js/offline.js', 'js/practice.js', 'js/cards.js', 'js/coach.js', 'js/progress.js', 'js/stages.js', 'js/scenes.js', 'js/path.js', 'js/chat.js', 'js/game.js', 'js/lesson.js', 'js/stories.js', 'js/numbers.js', 'js/basics.js', 'js/icons.js', 'js/welcome.js', 'js/placement.js', 'js/verbs.js', 'js/drill.js', 'js/grammar.js', 'js/patterns.js', 'js/converse.js', 'js/readaloud.js', 'js/voice.js', 'js/app.js', 'manifest.json', 'icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== 'parle-lib' && k !== 'parle-share' && k !== 'parle-voice').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  // "Share to Parle": a voice note shared from WhatsApp/Files is posted here; keep it and open the app on Translate.
  if (e.request.method === 'POST' && u.pathname.endsWith('/share-target')) {
    e.respondWith((async () => {
      try { const fd = await e.request.formData(), f = fd.get('audio'); if (f) await (await caches.open('parle-share')).put('shared-audio', new Response(f)); } catch (err) {}
      return Response.redirect(new URL('./?shared=1#translate', self.registration.scope).href, 303);
    })());
    return;
  }
  if (e.request.method !== 'GET') return;
  // Offline-translator library and its engine files from jsDelivr: keep a copy so they work with no signal.
  if (u.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(caches.open('parle-lib').then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (u.origin !== location.origin) return;
  // Ada's recordings: once fetched, keep them (they never change name — a new recording gets a new file).
  if (u.pathname.includes('/audio/') && u.pathname.endsWith('.mp3')) {
    e.respondWith(caches.open('parle-voice').then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
