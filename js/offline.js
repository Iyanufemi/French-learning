// Parle — offline mode: on-device translation and on-device speech-recognition packs.
// Translation: Chrome's built-in Translator if the browser has it, otherwise the OPUS-MT English→French model
// (≈110 MB, downloaded once and cached by the browser) running locally with transformers.js.
window.Offline = (() => {
  const MODEL = 'Xenova/opus-mt-en-fr';
  const st = () => (Store.data.offline ||= { model: false, sr: {} });
  let pipe = null, chromeTr = null, loading = null, asr = null, asrLoading = null;
  const MODEL_FR_EN = 'Xenova/opus-mt-fr-en'; let pipeFr = null, chromeFrEn = null, loadingFr = null; // for conversation mode
  const ASR_MODEL = 'onnx-community/whisper-base'; // English + French speech-to-text, ≈77 MB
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

  // ---------- Whisper: on-device speech recognition for any browser ----------
  async function loadWhisper(onProgress) {
    if (asr) return asr;
    if (asrLoading) return asrLoading;
    asrLoading = (async () => {
      const T = await import(LIB);
      T.env.allowLocalModels = false;
      const files = {};
      asr = await T.pipeline('automatic-speech-recognition', ASR_MODEL, {
        dtype: 'q8',
        progress_callback: p => {
          if (p.status === 'progress' && p.total) {
            files[p.file] = { loaded: p.loaded, total: p.total };
            const all = Object.values(files), l = all.reduce((a, f) => a + f.loaded, 0), t = all.reduce((a, f) => a + f.total, 0);
            onProgress && onProgress(Math.min(99, Math.round(l / t * 100)), Math.round(l / 1e6));
          }
        }
      });
      st().whisper = true; Store.save();
      return asr;
    })();
    try { return await asrLoading; } finally { asrLoading = null; }
  }

  // Records until stop(), then transcribes on the device. Same handlers as Speech.listen.
  function whisperListen(lang, h = {}) {
    let rec = null, stream = null, chunks = [], stopped = false;
    const done = t => h.onDone && h.onDone(t || '');
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
        if (stopped) { stream.getTracks().forEach(t => t.stop()); return done(''); }
        rec = new MediaRecorder(stream);
        rec.ondataavailable = e => e.data.size && chunks.push(e.data);
        rec.onstop = async () => {
          stream.getTracks().forEach(t => t.stop());
          try {
            h.onPartial && h.onPartial('', 'Understanding what you said…', true);
            const audio = await decode16k(new Blob(chunks, { type: rec.mimeType }));
            if (audio.length < 16000 * 0.3) return done('');
            done(await transcribe(audio, lang));
          } catch (e) { h.onError && h.onError('whisper'); done(''); }
        };
        rec.start();
        h.onPartial && h.onPartial('', 'Listening (offline)… tap again when you finish.', true);
      } catch (e) { h.onError && h.onError('not-allowed'); done(''); }
    })();
    return { stop() { stopped = true; if (rec && rec.state === 'recording') rec.stop(); } };
  }

  // Any audio file or recording → mono 16 kHz samples (what Whisper expects). Works for .opus/.ogg (WhatsApp), .m4a, .mp3, .wav, .webm.
  async function decode16k(blob) {
    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = new AC();
    let buf;
    try { buf = await ctx.decodeAudioData(await blob.arrayBuffer()); } finally { try { ctx.close(); } catch (e) {} }
    const len = Math.ceil(buf.duration * 16000);
    const off = new OfflineAudioContext(1, Math.max(1, len), 16000);
    const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
    const out = await off.startRendering();
    return out.getChannelData(0);
  }
  async function transcribe(audio, lang, onProgress) {
    const model = await loadWhisper(onProgress);
    const out = await model(audio, { language: lang.startsWith('fr') ? 'french' : 'english', task: 'transcribe', chunk_length_s: 30, stride_length_s: 5 });
    return String(out.text || '').replace(/\[.*?\]|\(.*?\)/g, '').replace(/\s+/g, ' ').trim();
  }
  // ---------- French → English (conversation mode) ----------
  async function chromeFrEnStatus() {
    if (!('Translator' in self)) return 'unavailable';
    try { return await timed(Translator.availability({ sourceLanguage: 'fr', targetLanguage: 'en' })); } catch (e) { return 'unavailable'; }
  }
  async function loadFrEn(onProgress) {
    if (pipeFr) return pipeFr; if (loadingFr) return loadingFr;
    loadingFr = (async () => {
      const T = await import(LIB); T.env.allowLocalModels = false; const files = {};
      pipeFr = await T.pipeline('translation', MODEL_FR_EN, { dtype: 'q8', progress_callback: p => {
        if (p.status === 'progress' && p.total) { files[p.file] = { loaded: p.loaded, total: p.total }; const a = Object.values(files), l = a.reduce((x, f) => x + f.loaded, 0), t = a.reduce((x, f) => x + f.total, 0); onProgress && onProgress(Math.min(99, Math.round(l / t * 100)), Math.round(l / 1e6)); } } });
      st().modelFrEn = true; Store.save(); return pipeFr;
    })();
    try { return await loadingFr; } finally { loadingFr = null; }
  }
  async function readyFrEn() { return !!(chromeFrEn || pipeFr || st().modelFrEn) || (await chromeFrEnStatus()) === 'available'; }
  async function toEnglish(fr) {
    if (!chromeFrEn && (await chromeFrEnStatus()) === 'available') chromeFrEn = await Translator.create({ sourceLanguage: 'fr', targetLanguage: 'en' });
    if (chromeFrEn) return chromeFrEn.translate(fr);
    if (!st().modelFrEn && !pipeFr) throw new Error('French → English offline translator not downloaded — Settings ⚙ → Offline mode.');
    const p = await loadFrEn(), parts = [];
    for (const s of Translate.split(fr, 200)) { const r = await p(s); parts.push(r[0].translation_text); }
    return parts.join(' ');
  }

  // A voice-note file → text. onStatus(message) reports progress.
  async function transcribeFile(file, lang, onStatus) {
    if (!st().whisper && !asr && !online()) throw new Error('The voice-note reader (Whisper) isn’t downloaded yet — connect to Wi-Fi once.');
    onStatus && onStatus('Reading the audio…');
    let audio;
    try { audio = await decode16k(file); } catch (e) { throw new Error('This audio format can’t be read on this phone. Try an .mp3, .m4a, .ogg/.opus or .wav file.'); }
    const mins = audio.length / 16000 / 60;
    if (mins > 15) throw new Error('That voice note is over 15 minutes — please trim it.');
    onStatus && onStatus(st().whisper || asr ? `Listening to ${mins < 1 ? Math.round(mins * 60) + ' seconds' : mins.toFixed(1) + ' minutes'} of audio — this can take a little while…` : 'Downloading the voice-note reader (≈77 MB, once)…');
    const text = await transcribe(audio, lang, (pc, mb) => onStatus && onStatus(`Downloading the voice-note reader… ${pc}% (${mb} MB) — only the first time`));
    return text;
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
    for (const s of Translate.split(en, 200)) { const r = await p(s); parts.push(r[0].translation_text); }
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
      + row('ofFe', 'Translator (French → English)', 'For conversation mode with no internet.')
      + row('ofWh', 'Offline microphone (Whisper)', 'Works in any browser, including Chrome on Android. Understands English and French; it writes out your words a moment after you stop.')
      + row('ofAda', "Ada's recorded voice", 'Her ElevenLabs recordings of lessons, stories and explanations, saved for offline.')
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
      if (pick.status === 'unsupported' || pick.status === 'unavailable') s.textContent += ' — use the Offline microphone (Whisper) below instead.';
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

    // French → English
    { const s = document.getElementById('ofFeSt'), b = document.getElementById('ofFeBtn');
      const cf = await chromeFrEnStatus();
      if (cf === 'available' || pipeFr || st().modelFrEn) s.textContent = '✓ Ready offline' + (cf === 'available' ? ' (built into your browser)' : ' (≈107 MB saved on this device)');
      else {
        s.textContent = cf === 'downloadable' ? 'Not downloaded — small download built into your browser' : 'Not downloaded — about 107 MB, use Wi-Fi'; b.hidden = false;
        b.onclick = async () => {
          if (!online()) { s.textContent = 'Connect to Wi-Fi first.'; return; }
          b.disabled = true;
          try {
            if (cf === 'downloadable' || cf === 'downloading') chromeFrEn = await Translator.create({ sourceLanguage: 'fr', targetLanguage: 'en', monitor(m) { m.addEventListener('downloadprogress', e => s.textContent = 'Downloading… ' + Math.round(e.loaded * 100) + '%'); } });
            else await loadFrEn((pc, mb) => s.textContent = `Downloading… ${pc}% (${mb} MB)`);
            s.textContent = '✓ Ready offline'; b.hidden = true;
          } catch (e) { s.textContent = 'Download failed: ' + e.message; b.disabled = false; }
        };
      }
    }

    // Whisper
    { const s = document.getElementById('ofWhSt'), b = document.getElementById('ofWhBtn');
      if (asr || st().whisper) s.textContent = '✓ Ready offline (≈77 MB saved on this device)';
      else if (!window.MediaRecorder || !navigator.mediaDevices) s.textContent = 'Not possible in this browser.';
      else {
        s.textContent = 'Not downloaded — about 77 MB, use Wi-Fi'; b.hidden = false;
        b.onclick = async () => {
          if (!online()) { s.textContent = 'Connect to Wi-Fi first.'; return; }
          b.disabled = true;
          try { await loadWhisper((pc, mb) => s.textContent = `Downloading… ${pc}% (${mb} MB)`); s.textContent = '✓ Ready offline (≈77 MB saved on this device)'; b.hidden = true; }
          catch (e) { s.textContent = 'Download failed: ' + e.message; b.disabled = false; }
        };
      }
    }

    // Ada's recorded voice
    { const s = document.getElementById('ofAdaSt'), b = document.getElementById('ofAdaBtn');
      const st0 = await Voice.stats();
      if (!st0.total) s.textContent = 'Not recorded yet — run the “Ada\'s voice” job on GitHub.';
      else if (st0.cached >= st0.total) s.textContent = `✓ Ready offline (${st0.total} recordings)`;
      else {
        s.textContent = `${st0.cached} of ${st0.total} recordings saved — about ${Math.max(1, Math.round(st0.total * 18 / 1024))} MB`; b.hidden = false;
        b.onclick = async () => {
          if (!online()) { s.textContent = 'Connect to Wi-Fi first.'; return; }
          b.disabled = true;
          try { await Voice.downloadAll((d, t) => s.textContent = `Downloading… ${d} of ${t}`); s.textContent = `✓ Ready offline (${st0.total} recordings)`; b.hidden = true; }
          catch (e) { s.textContent = 'Download failed: ' + e.message; b.disabled = false; }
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

  return { translate, ready, renderPanel, badge, packFor: key => st().sr[key] || null, online, whisperListen, transcribeFile, toEnglish, readyFrEn, decode16k, hasWhisper: () => !!(asr || st().whisper) };
})();
