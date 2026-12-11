// Parle — microphone (speech recognition) and French voice (speech synthesis), using the browser's own engines.
window.Speech = (() => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;

  function canListen() { return !!SR || !!(window.Offline && Offline.hasWhisper()); }

  // listen('en-GB' | 'fr-FR', {onPartial, onDone, onError}) → {stop()}
  // Uses the on-device pack when offline (or when the online service fails) if one is downloaded.
  let wh = null;
  function listen(lang, h = {}, forceLocal) {
    stop();
    const pack = window.Offline && Offline.packFor(lang.slice(0, 2));
    const whisper = window.Offline && Offline.hasWhisper();
    // No browser pack: use Whisper when offline, when the online service failed, or when there's no speech API at all.
    if (whisper && !pack && (!SR || forceLocal || !navigator.onLine)) {
      const done = h.onDone; wh = Offline.whisperListen(lang, Object.assign({}, h, { onDone: t => { wh = null; done && done(t); } }));
      return { stop };
    }
    if (!SR) { h.onError && h.onError('unsupported'); return { stop() {} }; }
    const local = !!pack && (forceLocal || !navigator.onLine);
    rec = new SR();
    rec.lang = local ? pack : lang;
    if (local) rec.processLocally = true;
    rec.interimResults = true;
    rec.continuous = true;
    rec.maxAlternatives = 1;
    let finalText = '';
    rec.onresult = e => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText = (finalText + ' ' + r[0].transcript).trim();
        else interim += r[0].transcript;
      }
      h.onPartial && h.onPartial(finalText, interim);
    };
    let retry = false;
    rec.onerror = e => {
      if (!local && (pack || whisper) && (e.error === 'network' || e.error === 'service-not-allowed')) { retry = true; return; }
      h.onError && h.onError(e.error === 'network' ? 'offline' : (e.error || 'error'));
    };
    rec.onend = () => { rec = null; if (retry && !finalText) { listen(lang, h, true); return; } h.onDone && h.onDone(finalText); };
    try { rec.start(); } catch (e) { h.onError && h.onError('start'); }
    return { stop };
  }
  function stop() { if (wh) wh.stop(); if (rec) { try { rec.stop(); } catch (e) {} } }

  // ---- French voice ----
  let voices = [];
  function loadVoices() {
    if (!('speechSynthesis' in window)) return [];
    voices = speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang));
    // Prefer France French, then natural/neural/Google voices.
    voices.sort((a, b) => score(b) - score(a));
    return voices;
  }
  function score(v) {
    let s = 0;
    if (/fr[-_]FR/i.test(v.lang)) s += 4;
    if (/natural|neural|google|premium|enhanced|amélie|thomas|denise|henri/i.test(v.name)) s += 3;
    if (v.localService) s += 1;
    return s;
  }
  if ('speechSynthesis' in window) {
    loadVoices();
    speechSynthesis.onvoiceschanged = () => { loadVoices(); window.dispatchEvent(new Event('voiceschanged')); };
  }

  // Ada's recorded voice first (if this exact line — or each of its sentences — was recorded), else the phone's voice.
  function speak(text, opts = {}) {
    const lang = opts.lang || 'fr-FR';
    const rec = window.Voice && Voice.files(lang, text);
    if (rec) {
      try { speechSynthesis.cancel(); } catch (e) {}
      const r = opts.rate || 0.9, pb = lang.startsWith('fr') ? Math.min(1, r / 0.85) : Math.min(1, r);
      return Voice.play(rec, Math.max(0.6, pb)).then(res => res === 'error' ? ttsSpeak(text, opts) : undefined);
    }
    return ttsSpeak(text, opts);
  }
  function cancel() { if (window.Voice) Voice.stop(); try { speechSynthesis.cancel(); } catch (e) {} }

  function ttsSpeak(text, opts = {}) {
    if (window.Voice) Voice.stop();
    return new Promise((resolve, reject) => {
      if (!('speechSynthesis' in window)) return reject('unsupported');
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = opts.lang || 'fr-FR';
      u.rate = opts.rate || 0.9;
      u.pitch = Math.max(0.3, Math.min(2, (opts.pitch || 1) * (+(window.Store && Store.data.settings.pitch) || 1)));
      if (u.lang.startsWith('fr')) {
        const list = voices.length ? voices : loadVoices();
        const v = list.find(v => v.name === opts.voice) || list[0];
        if (v) u.voice = v;
      } else if (u.lang.startsWith('en')) {
        // Ada's English voice: prefer a British, on-device voice.
        const en = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
        const score = v => (/en[-_]GB/i.test(v.lang) ? 4 : 0) + (v.localService ? 2 : 0) + (/natural|neural|google|premium|enhanced/i.test(v.name) ? 1 : 0);
        const v = en.sort((a, b) => score(b) - score(a))[0]; if (v) u.voice = v;
      }
      u.onend = () => resolve();
      u.onerror = e => (e.error === 'interrupted' || e.error === 'canceled') ? resolve() : reject(e.error);
      speechSynthesis.speak(u);
      // Chrome sometimes stalls on long text; nudge it.
      const k = setInterval(() => { if (!speechSynthesis.speaking) clearInterval(k); else if (speechSynthesis.paused) speechSynthesis.resume(); }, 1000);
    });
  }

  return { canListen, listen, stop, speak, cancel, voices: () => voices.length ? voices : loadVoices() };
})();
