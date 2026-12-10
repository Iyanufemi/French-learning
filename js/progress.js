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
      [avg === null ? '—' : avg + '%', 'avg. speaking score (last 20)'], [Object.keys(d.days).length, 'days practised'],
      [STAGES.filter(s => Path.passed(s.id)).length + ' / ' + STAGES.length, 'path stages passed'], [CHAT_LEVELS.filter(c => Path.chatUnlocked(c.level)).length + ' / 3', 'chat levels open']
    ];
    document.getElementById('stats').innerHTML = stats.map(s => `<div class="stat"><b>${s[0]}</b><span>${s[1]}</span></div>`).join('');
    // Calendar: 4 weeks ending this week, Monday first.
    const now = new Date(); const dow = (now.getDay() + 6) % 7;
    const end = Store.addDays(Store.today(), 6 - dow), t = Store.today();
    let cells = '';
    for (let k = 27; k >= 0; k--) {
      const day = Store.addDays(end, -k);
      cells += `<i class="${d.days[day] ? 'on' : ''} ${day === t ? 'today' : ''}" title="${day}"></i>`;
    }
    document.getElementById('cal').innerHTML = cells;
  }
  return { render };
})();
