// Parle — translation engines: free (MyMemory) and Claude (your own API key), plus a Claude chat helper for the coach.
window.Translate = (() => {
  const CLAUDE_MODEL = 'claude-haiku-5-5';
  const s = () => Store.data.settings;

  function engine() {
    const e = s().engine;
    if (e === 'offline' || !navigator.onLine) return 'offline';
    if (e === 'claude') return 'claude';
    if (e === 'free') return 'free';
    return s().key ? 'claude' : 'free';
  }

  // ---------- Claude ----------
  async function claude(system, messages, maxTokens = 900) {
    if (!s().key) throw new Error('nokey');
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': s().key,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({ model: CLAUDE_MODEL, max_tokens: maxTokens, system, messages })
    });
    if (!res.ok) {
      let msg = 'Claude error ' + res.status;
      try { const j = await res.json(); if (j.error && j.error.message) msg = j.error.message; } catch (e) {}
      const err = new Error(msg); err.status = res.status; throw err;
    }
    const j = await res.json();
    return (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
  }
  function parseJSON(text) {
    const a = text.indexOf('{'), b = text.lastIndexOf('}');
    if (a < 0 || b < a) throw new Error('nojson');
    return JSON.parse(text.slice(a, b + 1));
  }

  async function claudeTranslate(en, formal) {
    const system = 'You are a friendly French tutor for an English speaker from Nigeria who is learning French. Reply with JSON only.';
    const prompt = `Translate this English into natural, everyday French as someone from France would say it. Use the ${formal === 'tu' ? 'informal "tu"' : 'polite "vous"'} form when addressing someone. Keep names, numbers and technical terms accurate.
Return ONLY this JSON:
{"fr":"the French","say":"simple English-letter pronunciation guide, syllables split with hyphens, stressed syllable in CAPITALS","notes":"one short, useful learning tip about grammar, usage or pronunciation in this sentence","words":[{"fr":"each French word or short fixed expression in order","en":"its meaning here"}]}
English:
"""${en}"""`;
    const out = parseJSON(await claude(system, [{ role: 'user', content: prompt }]));
    return { fr: String(out.fr || ''), say: String(out.say || ''), notes: String(out.notes || ''),
      words: Array.isArray(out.words) ? out.words.map(w => ({ fr: String(w.fr || ''), en: String(w.en || '') })) : [], engine: 'Claude' };
  }

  // ---------- Free: MyMemory ----------
  async function myMemory(text, pair) {
    const url = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text) + '&langpair=' + pair;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Free translator error ' + res.status);
    const j = await res.json();
    if (j.responseStatus && +j.responseStatus !== 200) throw new Error(j.responseDetails || 'Free translator limit reached for today');
    return decode(j.responseData.translatedText || '');
  }
  function decode(t) { const el = document.createElement('textarea'); el.innerHTML = t; return el.value; }
  // Splits long text into pieces of at most `max` characters: at sentence ends first, then at commas,
  // then between words — so text from the microphone (no punctuation) still fits the free translator's 500-character limit.
  function split(text, max = 400) {
    const pieces = [];
    const cut = (t, seps) => {
      t = t.trim(); if (!t) return;
      if (t.length <= max) { pieces.push(t); return; }
      if (seps.length) { const parts = t.split(seps[0]).filter(x => x.trim()); if (parts.length > 1) { parts.forEach(x => cut(x, seps.slice(1))); return; } return cut(t, seps.slice(1)); }
      let cur = '';
      for (const w of t.split(/\s+/)) { if ((cur + ' ' + w).trim().length > max && cur) { pieces.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
      if (cur) pieces.push(cur);
    };
    cut(text, [/(?<=[.!?…])\s+/, /(?<=[,;:])\s+/]);
    // join small neighbours back together so each call carries a sensible chunk
    const out = []; let cur = '';
    for (const p of pieces) { if (cur && (cur + ' ' + p).length > max) { out.push(cur); cur = p; } else cur = (cur ? cur + ' ' : '') + p; }
    if (cur) out.push(cur);
    return out;
  }
  const chunks = text => split(text, 400);
  async function freeTranslate(en) {
    const bits = [];
    for (const c of chunks(en)) bits.push(await myMemory(c.trim(), 'en|fr'));
    return { fr: bits.join(' ').trim(), say: '', notes: 'Add a Claude key in Settings for pronunciation guides and tips.', words: [], engine: 'Free' };
  }

  // French → English, for conversation mode. Returns plain English text.
  async function toEnglish(fr) {
    if (engine() === 'offline') return Offline.toEnglish(fr);
    try {
      if (engine() === 'claude') {
        const t = await claude('Translate the French into natural English. Reply with the English only.', [{ role: 'user', content: fr }], 600);
        return t.trim();
      }
      const bits = []; for (const c of split(fr, 400)) bits.push(await myMemory(c, 'fr|en'));
      return bits.join(' ').trim();
    } catch (e) {
      if ((e instanceof TypeError || /fetch|network/i.test(e.message)) && await Offline.readyFrEn()) return Offline.toEnglish(fr);
      throw e;
    }
  }

  async function toFrench(en, formal) {
    if (engine() === 'offline') return Offline.translate(en);
    try { return await onlineFrench(en, formal); }
    catch (e) {
      // Lost signal mid-request: fall back to the offline translator if it's downloaded.
      if ((e instanceof TypeError || /fetch|network/i.test(e.message)) && await Offline.ready()) return Offline.translate(en);
      throw e;
    }
  }
  async function onlineFrench(en, formal) {
    if (engine() === 'claude') {
      try { return await claudeTranslate(en, formal); }
      catch (e) {
        if (s().engine === 'claude') throw e;
        const r = await freeTranslate(en); r.notes = 'Claude failed (' + e.message + '), so the free translator was used.'; return r;
      }
    }
    return freeTranslate(en);
  }

  const wordCache = {};
  async function wordMeaning(fr) {
    const k = fr.toLowerCase();
    if (wordCache[k]) return wordCache[k];
    if (!navigator.onLine) throw new Error('needs internet');
    const m = await myMemory(fr, 'fr|en');
    return (wordCache[k] = m);
  }

  return { engine, toFrench, toEnglish, wordMeaning, claude, parseJSON, split };
})();
