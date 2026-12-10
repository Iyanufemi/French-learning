// Parle — offline mode: on-device translation and on-device speech-recognition packs.
// Translation: Chrome's built-in Translator if the browser has it, otherwise the OPUS-MT English→French model
// (≈110 MB, downloaded once and cached by the browser) running locally with transformers.js.
window.Offline = (() => {
  const MODEL = 'Xenova/opus-mt-en-fr';
  const st = () => (Store.data.offline ||= { model: false, sr: {} });
  let pipe = null, chromeTr = null, loading = null;
  const LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js';

  const online = () => navigator.onLine;
  // Some browsers expose these new APIs but never answer: give up after a few seconds.
  const timed = (p, ms = 2500) => Promise.race([p, new Promise(r => setTimeout(() => r('unsupported'), ms))]);
  const memo = {}; // answers from the status checks, kept for this visit

  // ---------- Chrome built-in Translator ----------
  async function chromeStatus() {
    if (!('Translator' in self)) return 'unavailable';
    if (memo.tr === 'available') return memo.tr;
    try { return memo.tr = await timed(Translator.availability({ sourceLanguage: 'en', targetLanguage: 'fr' })); } catch (e) { return 'unavailable'; }
  }
  async function chromeCreate(onProgress) {
    chromeTr = await Translator.create({ sourceLanguage: 'en', targetLanguage: 'fr',
      monitor(m) { m.addEventListener('downloadprogress', e => onProgress && onProgress(Math.round(e.loaded * 100))); } });
    return chromeTr;
  }

  // ---------- OPUS-MT model via transformers.js ----------
  async function loadModel(onProgress) {
    if (pipe) return pipe;
    if (loading) return loading;
    loading = (async () => {
      const T = await import(LIB);
      T.env.allowLocalModels = false;
      const files = {};
      pipe = await T.pipeline('translation', MODEL, {
        dtype: 'q8',
        progress_callback: p => {
          if (p.status === 'progress' && p.total) {
            files[p.file] = { loaded: p.loaded, total: p.total };
            const all = Object.values(files), l = all.reduce((a, f) => a + f.loaded, 0), t = all.reduce((a, f) => a + f.total, 0);
            onProgress && onProgress(Math.min(99, Math.round(l / t * 100)), Math.round(l / 1e6));
          }
        }
      });
      st().model = true; Store.save();
      return pipe;
    })();
    try { return await loading; } finally { loading = null; }
  }

  function sentences(text) { return (text.match(/[^.!?]+[.!?]*\s*/g) || [text]).map(s => s.trim()).filter(Boolean); }

  // Is an offline translator ready to use now (without downloading)?
  async function ready() {
    if (chromeTr || pipe) return true;
    if ((await chromeStatus()) === 'available') return true;
    return !!st().model;
  }

  async function translate(en) {
    if (!chromeTr && (await chromeStatus()) === 'available') await chromeCreate();
    if (chromeTr) {
      const out = await chromeTr.translate(en);
      return { fr: out, say: '', notes: 'Translated offline on this device.', words: [], engine: 'Offline' };
    }
    if (!st().model && !pipe) throw new Error('Offline translator not downloaded yet — go to Settings ⚙ → Offline mode.');
    const p = await loadModel();
    const parts = [];
    for (const s of sentences(en)) { const r = await p(s); parts.push(r[0].translation_text); }
    return { fr: parts.join(' '), say: '', notes: 'Translated offline on this device.', words: [], engine: 'Offline' };
  }

  // ---------- Speech-recognition packs ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  async function srStatus(lang) {
    if (!SR) return 'unsupported';
    if (memo[lang] === 'unsupported') return memo[lang];
    try {
      if (SR.available) return memo[lang] = await timed(SR.available({ langs: [lang], processLocally: true }));
      if (SR.availableOnDevice) return await timed(SR.availableOnDevice(lang));
    } catch (e) {}
    return 'unsupported';
  }
  async function srInstall(lang) {
    if (SR.install) return await SR.install({ langs: [lang], processLocally: true });
    if (SR.installOnDevice) return await SR.installOnDevice(lang);
    return false;
  }
  // Find a pack for 'en' or 'fr', trying the user's accent first.
  async function srPick(key) {
    const tries = key === 'en' ? [Store.data.settings.accent, 'en-US', 'en-GB'] : ['fr-FR'];
    for (const l of [...new Set(tries)]) { const s = await srStatus(l); if (s !== 'unavailable' && s !== 'unsupported') return { lang: l, status: s }; }
    return { lang: tries[0], status: await srStatus(tries[0]) };
  }

  // ---------- Settings panel ----------
  const label = s => ({ available: '✓ Ready offline', downloadable: 'Not downloaded', downloading: 'Downloading…', unavailable: 'Not offered by this browser', unsupported: 'Not offered by this browser' }[s] || s);

  async function renderPanel() {
    const box = document.getElementById('offlinePanel'); if (!box) return;
    const row = (id, name, desc) => `<div class="offrow"><div><b>${name}</b><small>${desc}</small><span class="offst" id="${id}St">Checking…</span></div><button class="btn ghost" id="${id}Btn" hidden>Download</button></div>`;
    box.innerHTML = row('ofTr', 'Translator (English → French)', 'Translates with no internet.')
      + row('ofEn', 'English microphone', 'Understands your English with no internet.')
      + row('ofFr', 'French microphone', 'Scores your French speaking with no internet.')
      + `<div class="offrow"><div><b>French voice</b><small>Reads French aloud.</small><span class="offst" id="ofVoSt"></span></div></div>`;

    // Translator
    const cs = await chromeStatus();
    const trSt = document.getElementById('ofTrSt'), trBtn = document.getElementById('ofTrBtn');
    if (cs === 'available' || pipe || st().model) trSt.textContent = '✓ Ready offline' + (cs === 'available' ? ' (built into your browser)' : ' (≈110 MB saved on this device)');
    else {
      trSt.textContent = cs === 'downloadable' ? 'Not downloaded — small download built into your browser' : 'Not downloaded — about 110 MB, use Wi-Fi';
      trBtn.hidden = false;
      trBtn.onclick = async () => {
        if (!online()) { trSt.textContent = 'Connect to Wi-Fi first.'; return; }
        trBtn.disabled = true;
        try {
          if (cs === 'downloadable' || cs === 'downloading') await chromeCreate(pc => trSt.textContent = 'Downloading… ' + pc + '%');
          else await loadModel((pc, mb) => trSt.textContent = `Downloading… ${pc}% (${mb} MB)`);
          trSt.textContent = '✓ Ready offline'; trBtn.hidden = true;
        } catch (e) { trSt.textContent = 'Download failed: ' + e.message; trBtn.disabled = false; }
      };
    }

    // Mic packs
    for (const [id, key] of [['ofEn', 'en'], ['ofFr', 'fr']]) {
      const s = document.getElementById(id + 'St'), b = document.getElementById(id + 'Btn');
      const pick = await srPick(key);
      if (pick.status === 'available') { st().sr[key] = pick.lang; Store.save(); }
      s.textContent = label(pick.status) + (pick.status === 'available' ? ` (${pick.lang})` : '');
      if (pick.status === 'unsupported' || pick.status === 'unavailable') s.textContent += ' — the mic will need internet. Try Chrome 139+ or Edge.';
      if (pick.status === 'downloadable') {
        b.hidden = false;
        b.onclick = async () => {
          b.disabled = true; s.textContent = 'Downloading…';
          try { const ok = await srInstall(pick.lang); if (ok === false) throw new Error('declined');
            st().sr[key] = pick.lang; Store.save(); s.textContent = `✓ Ready offline (${pick.lang})`; b.hidden = true;
          } catch (e) { s.textContent = 'Download failed — try again on Wi-Fi.'; b.disabled = false; }
        };
      }
    }

    // Voice
    const vs = Speech.voices(), local = vs.filter(v => v.localService);
    document.getElementById('ofVoSt').textContent = local.length ? `✓ Ready offline (${local[0].name})`
      : vs.length ? 'Your French voice may need internet. On Android: Settings → Text-to-speech → download French.' : 'No French voice found. Install one in your phone’s text-to-speech settings.';
  }

  // ---------- Online / offline indicator ----------
  function badge() { const b = document.getElementById('netBadge'); if (b) b.hidden = online(); }
  window.addEventListener('online', badge); window.addEventListener('offline', badge);

  return { translate, ready, renderPanel, badge, packFor: key => st().sr[key] || null, online };
})();
