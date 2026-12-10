// Parle — flashcards from your saved phrases, with simple spaced repetition (Leitner boxes).
window.Cards = (() => {
  const GAPS = [1, 2, 4, 7, 15, 30]; // days until next review, by box
  let queue = [], cur = null, shown = false, doneToday = 0;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Very long texts (voice notes) stay in your history but aren't turned into flashcards.
  const cardable = p => p.fr && p.en.split(/\s+/).length <= 20;
  function due() { const t = Store.today(); return Store.data.phrases.filter(p => cardable(p) && p.due <= t); }

  function grade(p, g) {
    const t = Store.today();
    if (g === 'again') { p.box = 0; p.due = t; queue.push(p); }
    else {
      p.box = Math.min(GAPS.length - 1, (p.box || 0) + (g === 'easy' ? 2 : 1));
      p.due = Store.addDays(t, GAPS[p.box]);
      doneToday++;
    }
    p.reviews = (p.reviews || 0) + 1;
    Game.add(1, 'card');
  }

  function render() {
    const area = document.getElementById('cardArea'), sub = document.getElementById('cardsSub');
    const total = Store.data.phrases.filter(cardable).length;
    sub.textContent = total ? `${due().length} due today · ${total} cards in your deck` : '';
    if (!total) { area.innerHTML = '<div class="done"><div class="big">🃏</div><p>No cards yet. Every phrase you translate becomes a flashcard.</p></div>'; return; }
    if (!queue.length) queue = due();
    cur = queue.shift() || null; shown = false;
    if (!cur) {
      const next = Store.data.phrases.map(p => p.due).sort()[0];
      area.innerHTML = `<div class="done"><div class="big">🎉</div><p><b>All done for today.</b>${doneToday ? ` You reviewed ${doneToday} card${doneToday > 1 ? 's' : ''}.` : ''}</p><p class="sub">Next cards are due ${next === Store.addDays(Store.today(), 1) ? 'tomorrow' : 'on ' + esc(next)}.</p><button class="btn ghost" id="cramBtn">Review all anyway</button></div>`;
      document.getElementById('cramBtn').onclick = () => { queue = Store.data.phrases.filter(cardable).slice(); render(); };
      return;
    }
    area.innerHTML = `<div class="flash" id="flash">
        <div class="q">${esc(cur.en)}</div>
        <div class="a" id="ans" hidden>${esc(cur.fr)}</div>
        <div class="sub" id="ansSay" hidden>${cur.say ? esc(cur.say) : ''}</div>
      </div>
      <div class="ctrl" id="cardCtrl"><button class="btn" id="reveal">Show French</button><span class="sub" style="margin:0">Say it in your head first.</span></div>
      <div class="score" id="cardScore" hidden></div>
      <div class="grade" id="gradeRow" hidden>
        <button class="btn ghost" data-g="again">Again</button>
        <button class="btn" data-g="good">Good</button>
        <button class="btn" data-g="easy" style="background:var(--good)">Easy</button>
      </div>`;
    document.getElementById('reveal').onclick = reveal;
    document.querySelectorAll('#gradeRow button').forEach(b => b.onclick = () => { grade(cur, b.dataset.g); App.refreshBadges(); render(); });
  }

  function reveal() {
    if (shown) return; shown = true;
    document.getElementById('ans').hidden = false;
    document.getElementById('ansSay').hidden = !cur.say;
    document.getElementById('gradeRow').hidden = false;
    const ctrl = document.getElementById('cardCtrl');
    ctrl.innerHTML = '<button class="btn" id="cHear">▶ Hear it</button><button class="btn red" id="cSay">🎙 Say it</button>';
    document.getElementById('cHear').onclick = () => App.say(cur.fr);
    document.getElementById('cSay').onclick = e => Practice.start(cur.fr, e.currentTarget, document.getElementById('cardScore'), s => { Store.addScore(cur, s); Store.markActive(); App.refreshBadges(); });
    App.say(cur.fr);
  }

  return { render, due };
})();
