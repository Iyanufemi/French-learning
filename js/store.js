// Parle — local storage of settings, phrases (which double as flashcards) and progress.
// Everything stays in this browser. Keys are versioned so future updates can migrate.
window.Store = (() => {
  const KEY = 'parle-v1';
  const blank = () => ({
    settings: { engine: 'auto', key: '', formal: 'vous', accent: 'en-GB', voice: '', rate: 0.85 },
    phrases: [],          // {id,en,fr,say,notes,words,created,box,due,reviews,best}
    days: {},             // 'YYYY-MM-DD': {actions:n}
    scores: [],           // recent practice scores (0-100)
    coach: { date: '', topic: '', messages: [] },
    offline: { model: false, sr: {} },  // downloaded offline translator / speech packs
    path: { res: {} }                   // learning path: best test scores per stage
  });
  let data = blank();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) data = Object.assign(blank(), JSON.parse(raw));
    data.settings = Object.assign(blank().settings, data.settings);
    data.offline = Object.assign(blank().offline, data.offline);
    data.path = Object.assign(blank().path, data.path);
  } catch (e) {}

  function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }

  // Local date, never UTC.
  function today(d = new Date()) {
    const p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }
  function addDays(dateStr, n) {
    const [y, m, d] = dateStr.split('-').map(Number);
    return today(new Date(y, m - 1, d + n));
  }

  function markActive() {
    const t = today();
    data.days[t] = { actions: ((data.days[t] || {}).actions || 0) + 1 };
    save();
  }

  function streak() {
    let n = 0, d = today();
    if (!data.days[d]) d = addDays(d, -1); // streak still alive if you practised yesterday
    while (data.days[d]) { n++; d = addDays(d, -1); }
    return n;
  }

  function addPhrase(p) {
    const existing = data.phrases.find(x => x.en.toLowerCase() === p.en.toLowerCase());
    if (existing) {
      Object.assign(existing, { fr: p.fr, say: p.say, notes: p.notes, words: p.words });
      data.phrases = [existing, ...data.phrases.filter(x => x !== existing)];
      save(); return existing;
    }
    const item = Object.assign({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      created: today(), box: 0, due: today(), reviews: 0, best: 0 }, p);
    data.phrases.unshift(item);
    save(); return item;
  }

  function addScore(phrase, s) {
    data.scores.push(s); data.scores = data.scores.slice(-100);
    if (phrase) phrase.best = Math.max(phrase.best || 0, s);
    save();
  }

  return {
    get data() { return data; }, save, today, addDays, markActive, streak, addPhrase, addScore,
    exportText() { return JSON.stringify(data); },
    importText(t) { const d = JSON.parse(t); if (!d || !Array.isArray(d.phrases)) throw new Error('bad'); data = Object.assign(blank(), d); save(); },
    reset() { const keep = data.settings, off = data.offline; data = blank(); data.settings = keep; data.offline = off; save(); }
  };
})();
