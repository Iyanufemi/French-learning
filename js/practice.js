// Parle — "repeat after me": listen to your French, compare it word by word, and score it.
window.Practice = (() => {
  const norm = w => w.toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[’`]/g, "'").replace(/[^a-z0-9']/g, '').replace(/'/g, '');
  // Keeps accents (é ≠ e): writing tests from STRICT_ACCENTS_FROM.
  const normStrict = w => w.toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFC')
    .replace(/[’`]/g, "'").replace(/[^a-z0-9àâäçéèêëîïôöùûüÿ']/g, '').replace(/'/g, '');

  function lev(a, b) {
    const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  const closeFuzzy = (a, b) => a === b || (Math.max(a.length, b.length) > 3 && 1 - lev(a, b) / Math.max(a.length, b.length) >= 0.75);

  // Returns {score 0-100, marks:[{w, hit}]} for the target's words.
  function compare(target, spoken, opts = {}) {
    const N = opts.strict ? normStrict : norm;
    const close = opts.exact ? ((a, b) => a === b) : closeFuzzy;
    const tw = target.split(/\s+/).filter(Boolean);
    const tn = tw.map(N), sn = spoken.replace(/[’`]/g, "'").split(/[\s']+/).map(N).filter(Boolean);
    // Spoken tokens split on apostrophes too ("l'eau" → "l","eau"), so also try joined pairs.
    const m = tn.length, n = sn.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
      const pair = j > 1 ? sn[j - 2] + sn[j - 1] : null;
      let best = Math.max(dp[i - 1][j], dp[i][j - 1]);
      if (tn[i - 1] && close(tn[i - 1], sn[j - 1])) best = Math.max(best, dp[i - 1][j - 1] + 1);
      if (pair && tn[i - 1] && close(tn[i - 1], pair)) best = Math.max(best, dp[i - 1][j - 2] + 1);
      dp[i][j] = best;
    }
    // Walk back to mark hits.
    const hit = new Array(m).fill(false);
    let i = m, j = n;
    while (i > 0 && j > 0) {
      const pair = j > 1 ? sn[j - 2] + sn[j - 1] : null;
      if (tn[i - 1] && close(tn[i - 1], sn[j - 1]) && dp[i][j] === dp[i - 1][j - 1] + 1) { hit[i - 1] = true; i--; j--; }
      else if (pair && tn[i - 1] && close(tn[i - 1], pair) && dp[i][j] === dp[i - 1][j - 2] + 1) { hit[i - 1] = true; i--; j -= 2; }
      else if (dp[i - 1][j] >= dp[i][j - 1]) i--;
      else j--;
    }
    const counted = tn.filter(Boolean).length || 1;
    const hits = hit.filter((h, k) => h && tn[k]).length;
    return { score: Math.round(hits / counted * 100), marks: tw.map((w, k) => ({ w, hit: hit[k] || !tn[k] })) };
  }

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function render(el, res, heard) {
    const cls = res.score >= 85 ? 'ok' : res.score >= 60 ? 'mid' : 'bad';
    const msg = res.score >= 85 ? 'Excellent ! Très bien.' : res.score >= 60 ? 'Pas mal — try the underlined words again.' : 'Keep going — listen once more, then try again.';
    el.hidden = false;
    el.innerHTML = `<div class="big ${cls}">${res.score}%</div>
      <div class="words">${res.marks.map(m => `<span class="${m.hit ? 'hit' : 'miss'}">${esc(m.w)}</span>`).join(' ')}</div>
      <div>${msg}</div><small>I heard: “${esc(heard || '…')}”</small>`;
  }

  // Wires a practice run: button toggles listening in French, then scores.
  let active = null;
  function start(target, btn, scoreEl, onScore) {
    if (active) { active.stop(); return; }
    if (!Speech.canListen()) { scoreEl.hidden = false; scoreEl.textContent = 'Speech recognition is not available in this browser. Try Chrome, Edge or Safari on a recent phone.'; return; }
    const label = btn.textContent;
    btn.textContent = '■ Stop'; btn.classList.add('on');
    scoreEl.hidden = false; scoreEl.innerHTML = '<span class="spin"></span>Listening — say it in French, then tap Stop.';
    let heardLive = '';
    active = Speech.listen('fr-FR', {
      onPartial: (f, i, status) => { const t = (f + ' ' + i).trim(); if (!status) heardLive = t; scoreEl.innerHTML = '<span class="spin"></span>' + esc(t || 'Listening…'); },
      onError: e => { if (e === 'not-allowed' || e === 'service-not-allowed') scoreEl.textContent = 'Microphone blocked. Allow mic access for this site in your browser settings.'; if (e === 'offline') scoreEl.textContent = 'Speaking practice needs internet unless you download the French mic pack in Settings ⚙.'; },
      onDone: heard => {
        active = null; btn.textContent = label; btn.classList.remove('on');
        heard = heard || heardLive;
        if (!heard) { if (!/needs internet|blocked/.test(scoreEl.textContent)) scoreEl.textContent = "I didn't catch anything. Tap and try again."; return; }
        const res = compare(target, heard);
        render(scoreEl, res, heard);
        if (res.score >= 60 && window.Game) Game.add(1, 'speak');
        onScore && onScore(res.score);
      }
    });
  }

  return { compare, start, norm };
})();
