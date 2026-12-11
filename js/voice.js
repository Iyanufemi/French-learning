// Parle — Ada's recorded voice (ElevenLabs). Fixed lines are generated once by the "Ada's voice" GitHub job
// into audio/*.mp3 with audio/manifest.json mapping "lang|text" → file. Speech.speak() plays a recording
// when one exists and falls back to the phone's voice otherwise. Recordings can be downloaded for offline use.
window.Voice = (() => {
  let map = null, loading = null, audio = null, cancelFn = null;
  const on = () => Store.data.settings.adaVoice !== false;
  const norm = t => String(t).replace(/[’]/g, "'").replace(/\s+/g, ' ').trim();
  const key = (lang, t) => (lang.startsWith('en') ? 'en' : 'fr') + '|' + norm(t);

  function load() {
    if (map) return Promise.resolve(map);
    if (loading) return loading;
    loading = fetch('audio/manifest.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : { files: {} })
      .catch(() => caches.match('audio/manifest.json', { ignoreSearch: true }).then(r => r ? r.json() : { files: {} }).catch(() => ({ files: {} })))
      .then(j => (map = j.files || {}));
    return loading;
  }
  load();

  const fileFor = (lang, t) => map && map[key(lang, t)];
  // Whole text recorded, or every sentence of it recorded? → list of files, else null.
  function files(lang, text) {
    if (!on() || !map) return null;
    const one = fileFor(lang, text); if (one) return [one];
    const parts = norm(text).split(/(?<=[.!?…])\s+/).filter(Boolean);
    if (parts.length < 2) return null;
    const fs = parts.map(p => fileFor(lang, p));
    return fs.every(Boolean) ? fs : null;
  }

  function stop() { if (cancelFn) { const c = cancelFn; cancelFn = null; c(); } }

  // Play recordings in order. rate 1 = natural pace (settings "a bit slow" 0.85 slows it a little).
  function play(list, rate) {
    stop();
    return new Promise(resolve => {
      let i = 0, cancelled = false;
      cancelFn = () => { cancelled = true; if (audio) { audio.pause(); audio.src = ''; } resolve(); };
      const next = () => {
        if (cancelled) return;
        if (i >= list.length) { cancelFn = null; return resolve(); }
        audio = new Audio('audio/' + list[i++]);
        audio.preservesPitch = true;
        audio.playbackRate = Math.max(0.5, Math.min(1.5, rate || 1));
        audio.onended = next;
        audio.onerror = () => { cancelFn = null; resolve('error'); };
        audio.play().catch(() => { cancelFn = null; resolve('error'); });
      };
      next();
    });
  }

  // ---------- Offline download ----------
  async function stats() {
    await load();
    const all = [...new Set(Object.values(map))];
    let cached = 0;
    try { const c = await caches.open('parle-voice'); for (const f of all) if (await c.match('audio/' + f, { ignoreSearch: true })) cached++; } catch (e) {}
    return { total: all.length, cached };
  }
  async function downloadAll(onProgress) {
    await load();
    const all = [...new Set(Object.values(map))], c = await caches.open('parle-voice');
    await c.put('audio/manifest.json', await fetch('audio/manifest.json', { cache: 'no-cache' }));
    let done = 0, i = 0;
    const worker = async () => {
      while (i < all.length) {
        const f = all[i++];
        if (!(await c.match('audio/' + f))) { const r = await fetch('audio/' + f); if (r.ok) await c.put('audio/' + f, r); }
        onProgress && onProgress(++done, all.length);
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
  }

  return { load, files, play, stop, stats, downloadAll, ready: () => !!map && Object.keys(map).length > 0, count: () => (map ? Object.keys(map).length : 0) };
})();
