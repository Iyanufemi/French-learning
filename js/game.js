// Parle — game layer: XP, daily goal, daily quests, streak freezes, badges, sounds and confetti.
window.Game = (() => {
  const G = () => (Store.data.game ||= { total: 0, xp: {}, goal: 20, freezes: 1, freezeWeek: '', quests: { date: '', list: [] }, badges: {}, counts: {} });
  const today = () => Store.today();
  const S = () => Store.data.settings;

  // ---------- Sounds (made on the fly, no files) ----------
  let ctx = null;
  function tone(notes, type = 'sine', vol = 0.12) {
    if (S().sound === false) return;
    try {
      ctx ||= new (window.AudioContext || window.webkitAudioContext)();
      let t = ctx.currentTime;
      for (const [f, d] of notes) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type; o.frequency.value = f; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
        o.start(t); o.stop(t + d); t += d * 0.8;
      }
    } catch (e) {}
  }
  const buzz = p => { if (S().sound !== false && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} };
  const sound = {
    right: () => { buzz(25); tone([[660, 0.12], [990, 0.18]]); },
    wrong: () => { buzz([60, 40, 60]); tone([[200, 0.18], [150, 0.25]], 'square', 0.06); },
    done: () => (buzz([30, 30, 60]), tone([[523, 0.12], [659, 0.12], [784, 0.12], [1046, 0.3]], 'triangle')),
    pop: () => tone([[880, 0.08]], 'triangle', 0.08)
  };

  // ---------- Confetti ----------
  function confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('canvas'); c.className = 'confetti'; document.body.appendChild(c);
    const W = c.width = innerWidth, H = c.height = innerHeight, x = c.getContext('2d');
    const cols = ['#2340c8', '#e5383b', '#ffffff', '#ffc93c', '#3fd18b'];
    const bits = Array.from({ length: 120 }, () => ({ x: W / 2, y: H * 0.35, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 14 - 4, r: Math.random() * 6, s: 4 + Math.random() * 5, c: cols[Math.random() * cols.length | 0] }));
    let f = 0;
    (function step() {
      x.clearRect(0, 0, W, H);
      for (const b of bits) { b.vy += 0.35; b.x += b.vx; b.y += b.vy; b.r += 0.2; x.save(); x.translate(b.x, b.y); x.rotate(b.r); x.fillStyle = b.c; x.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); x.restore(); }
      if (++f < 110) requestAnimationFrame(step); else c.remove();
    })();
  }

  // ---------- Quests ----------
  const QUESTS = [
    { id: 'speak', kind: 'speak', target: 10, label: 'Say 10 phrases aloud' },
    { id: 'cards', kind: 'card', target: 10, label: 'Review 10 flashcards' },
    { id: 'lesson', kind: 'lesson', target: 1, label: 'Finish a lesson' },
    { id: 'lesson2', kind: 'lesson', target: 2, label: 'Finish 2 lessons' },
    { id: 'goal', kind: 'goal', target: 1, label: 'Reach your daily goal' },
    { id: 'fix', kind: 'fix', target: 5, label: 'Fix 5 mistakes', need: () => (Store.data.mistakes || []).length >= 5 },
    { id: 'translate', kind: 'phrase', target: 3, label: 'Translate 3 new phrases' },
    { id: 'chat', kind: 'chat', target: 5, label: 'Send 5 chat messages', need: () => window.Path && Path.chatUnlocked(1) },
    { id: 'story', kind: 'story', target: 1, label: 'Read a story', need: () => window.Stories && Stories.anyOpen() },
    { id: 'perfect', kind: 'perfect', target: 1, label: 'Finish a lesson with no mistakes' }
  ];
  function quests() {
    const q = G().quests;
    if (q.date !== today()) {
      const pool = QUESTS.filter(x => !x.need || x.need());
      const seed = today().split('-').reduce((a, b) => a * 31 + +b, 7);
      const pick = []; let n = seed;
      while (pick.length < 3 && pool.length) { n = (n * 9301 + 49297) % 233280; const i = n % pool.length; pick.push(pool.splice(i, 1)[0]); }
      if (!pick.some(x => x.id === 'goal')) pick[2] = QUESTS.find(x => x.id === 'goal');
      q.date = today(); q.list = pick.map(x => ({ id: x.id, kind: x.kind, target: x.target, label: x.label, n: 0, done: false }));
      Store.save();
    }
    return q.list;
  }

  // ---------- Badges ----------
  const BADGES = [
    ['first', '🌱', 'First steps', 'Earn your first XP', g => g.total > 0],
    ['xp500', '⚡', 'Power learner', 'Earn 500 XP', g => g.total >= 500],
    ['xp2000', '🌟', 'Superstar', 'Earn 2,000 XP', g => g.total >= 2000],
    ['streak3', '🔥', 'On fire', '3-day streak', () => Store.streak() >= 3],
    ['streak7', '📅', 'One week', '7-day streak', () => Store.streak() >= 7],
    ['streak30', '🏆', 'Unstoppable', '30-day streak', () => Store.streak() >= 30],
    ['phr50', '📚', 'Collector', '50 phrases in your deck', () => Store.data.phrases.length >= 50],
    ['lesson1', '🎓', 'First lesson', 'Finish a lesson', g => (g.counts.lesson || 0) >= 1],
    ['perfect', '💯', 'Flawless', 'A lesson with no mistakes', g => (g.counts.perfect || 0) >= 1],
    ['write100', '✍️', 'Perfect pen', '100% in a writing test', g => (g.counts.write100 || 0) >= 1],
    ['stage1', '🥉', 'Stage 1', 'Pass stage 1', () => window.Path && Path.passed(1)],
    ['stage8', '🥈', 'Halfway', 'Pass stage 8 (chat unlocked)', () => window.Path && Path.passed(8)],
    ['stage16', '🥇', 'A2 reached', 'Pass stage 16', () => window.Path && Path.passed(16)],
    ['stage24', '🎓', 'B1 path complete', 'Pass all 24 stages', () => window.Path && Path.passed(24)],
    ['pattern', '🧩', 'Pattern spotter', 'Finish 5 pattern lessons', () => Object.keys((Store.data.path || {}).patterns || {}).length >= 5],
    ['scene', '💬', 'Conversation', 'Finish a chat scene', g => (g.counts.scene || 0) >= 1],
    ['story', '📖', 'Bookworm', 'Read a story', g => (g.counts.story || 0) >= 1],
    ['fix25', '🩹', 'Fixer', 'Fix 25 mistakes', g => (g.counts.fix || 0) >= 25],
    ['goal7', '🎯', 'Goal getter', 'Reach your daily goal 7 times', g => (g.counts.goal || 0) >= 7]
  ];
  function checkBadges() {
    const g = G(); const fresh = [];
    for (const [id, icon, name, desc, test] of BADGES) if (!g.badges[id]) { try { if (test(g)) { g.badges[id] = today(); fresh.push(icon + ' ' + name); } } catch (e) {} }
    if (fresh.length) { Store.save(); setTimeout(() => { App.toast('New badge: ' + fresh.join(', ')); sound.done(); }, 600); }
  }

  // ---------- XP ----------
  // add(xp, kind, n): award XP and count an action for quests/badges.
  function add(xp, kind, n = 1) {
    const g = G(), t = today();
    const before = g.xp[t] || 0;
    g.xp[t] = before + xp; g.total += xp;
    if (kind) g.counts[kind] = (g.counts[kind] || 0) + n;
    Store.markActive();
    let bonus = 0;
    const tick = (k, amount) => { for (const q of quests()) if (!q.done && q.kind === k) { q.n = Math.min(q.target, q.n + amount); if (q.n >= q.target) { q.done = true; bonus += 5; App.toast('Quest complete: ' + q.label + ' (+5 XP)'); } } };
    if (kind) tick(kind, n);
    if (bonus) { g.xp[t] += bonus; g.total += bonus; bonus = 0; }
    if (before < g.goal && g.xp[t] >= g.goal) {
      g.counts.goal = (g.counts.goal || 0) + 1; tick('goal', 1);
      if (bonus) { g.xp[t] += bonus; g.total += bonus; }
      setTimeout(() => { confetti(); sound.done(); App.toast('🎯 Daily goal reached! À demain !'); }, 300);
    }
    Store.save(); checkBadges(); refresh();
  }

  // ---------- Streak freeze ----------
  // One free freeze each week (keep up to 2). Missed days are covered automatically when you come back.
  function weekKey() { const d = new Date(); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day); return Store.today(d); }
  function applyFreezes() {
    const g = G(), days = Store.data.days;
    if (g.freezeWeek !== weekKey()) { g.freezes = Math.min(2, (g.freezes || 0) + (g.freezeWeek ? 1 : 0)); g.freezeWeek = weekKey(); }
    const active = Object.keys(days).sort(); const last = active[active.length - 1];
    if (!last) { Store.save(); return; }
    const gap = []; let d = Store.addDays(last, 1);
    while (d < today()) { gap.push(d); d = Store.addDays(d, 1); }
    if (gap.length && gap.length <= g.freezes) {
      gap.forEach(x => days[x] = { actions: 0, freeze: true }); g.freezes -= gap.length;
      setTimeout(() => App.toast(`❄ Streak freeze used for ${gap.length} missed day${gap.length > 1 ? 's' : ''} — your streak is safe.`), 800);
    }
    Store.save();
  }

  // ---------- Header ring ----------
  function refresh() {
    const g = G(), v = g.xp[today()] || 0, pc = Math.min(1, v / g.goal);
    const el = document.getElementById('xpRing'); if (!el) return;
    el.style.setProperty('--p', Math.round(pc * 360) + 'deg');
    el.querySelector('b').textContent = v;
    el.title = `${v} / ${g.goal} XP today`;
    el.classList.toggle('full', pc >= 1);
  }

  function nudge() {
    // In-app reminder: after the reminder time, if the goal isn't reached yet.
    const r = S().reminder; if (!r) return;
    const [h, m] = r.split(':').map(Number), now = new Date();
    if (now.getHours() * 60 + now.getMinutes() >= h * 60 + m && (G().xp[today()] || 0) < G().goal) setTimeout(() => App.toast(`⏰ ${G().goal - (G().xp[today()] || 0)} XP to reach today's goal — une petite leçon ?`), 1500);
  }

  return { add, quests, sound, confetti, refresh, applyFreezes, nudge, checkBadges, BADGES, data: G, wrong: () => sound.wrong(), right: () => sound.right() };
})();
