// Parle — streak, totals and a 4-week practice calendar.
window.Progress = (() => {
  function bestStreak() {
    const days = Object.keys(Store.data.days).sort();
    let best = 0, run = 0, prev = null;
    for (const d of days) { run = prev && Store.addDays(prev, 1) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; }
    return best;
  }
  function render() {
    const d = Store.data, ph = d.phrases;
    const learned = ph.filter(p => (p.box || 0) >= 2).length;
    const recent = d.scores.slice(-20);
    const avg = recent.length ? Math.round(recent.reduce((a, b) => a + b, 0) / recent.length) : null;
    const stats = [
      [Store.streak(), 'day streak 🔥'], [bestStreak(), 'best streak'],
      [ph.length, 'phrases saved'], [learned, 'phrases learned'],
      [avg === null ? '—' : avg + '%', 'avg. speaking score (last 20)'], [Object.keys(d.days).filter(k => !d.days[k].freeze).length, 'days practised'], [Game.data().total, 'total XP ⚡'], [Game.data().freezes, 'streak freezes ❄'],
      [STAGES.filter(s => Path.passed(s.id)).length + ' / ' + STAGES.length, 'path stages passed'], [CHAT_LEVELS.filter(c => Path.chatUnlocked(c.level)).length + ' / ' + CHAT_LEVELS.length, 'chat levels open']
    ];
    document.getElementById('stats').innerHTML = stats.map(s => `<div class="stat"><b>${s[0]}</b><span>${s[1]}</span></div>`).join('');
    // Calendar: 4 weeks ending this week, Monday first.
    const now = new Date(); const dow = (now.getDay() + 6) % 7;
    const end = Store.addDays(Store.today(), 6 - dow), t = Store.today();
    let cells = '';
    for (let k = 27; k >= 0; k--) {
      const day = Store.addDays(end, -k);
      cells += `<i class="${d.days[day] ? (d.days[day].freeze ? 'frz' : 'on') : ''} ${day === t ? 'today' : ''}" title="${day}"></i>`;
    }
    document.getElementById('cal').innerHTML = cells;
    const g = Game.data();
    const ICO = { first: 'check', xp500: 'bolt', xp2000: 'bolt', streak3: 'flame', streak7: 'flame', streak30: 'flame', phr50: 'cards', lesson1: 'book', perfect: 'target', write100: 'pen',
      stage1: 'home', stage8: 'talk', stage16: 'talk', stage24: 'me', scene: 'talk', story: 'book', fix25: 'fix', goal7: 'target', pattern: 'gear' };
    const TINT = ['#2340c8', '#e5383b', '#16a35f', '#9a6a00', '#7b3fc4'];
    document.getElementById('badges').innerHTML = Game.BADGES.map(([id, icon, name, desc], k) => { const got = g.badges[id], ic = Icon[ICO[id] || 'check'] || Icon.check;
      return `<div class="badge ${got ? 'got' : ''}" title="${desc}"><span class="medal" style="--t:${got ? TINT[k % TINT.length] : 'var(--line)'}">${got ? ic({ size: 24, fill: ['flame', 'bolt'].includes(ICO[id]) ? '#fff' : undefined }) : Icon.lock({ size: 20 })}</span><b>${name}</b><small>${desc}</small></div>`; }).join('');
  }
  return { render };
})();
