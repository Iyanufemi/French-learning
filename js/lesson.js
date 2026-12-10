// Parle — short lessons (3 per stage, 5 phrases each) and "Fix my mistakes".
// Exercise types: new-phrase intro, word tiles, match pairs, fill the gap, hear-and-type, listen-and-pick, speak, translate.
// Hearts: 5 per lesson (Settings can switch them off). Wrong answers come back at the end and go into your mistakes.
window.Lesson = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const alts = fr => fr.split('|'), main = fr => alts(fr)[0];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const words = fr => main(fr).replace(/[.,!?;:«»]/g, ' ').split(/\s+/).filter(Boolean);
  const heartsOn = () => Store.data.settings.hearts !== false;
  const canExplain = () => !!Store.data.settings.key && navigator.onLine;
  const LESSONS_PER_STAGE = 3;
  const ask = t => `<div class="ask">${Icon.ada(58)}<div class="bubble">${esc(t)}</div></div>`;

  let L = null, box = null, onExit = null;

  // ---------- Mistakes store ----------
  const M = () => (Store.data.mistakes ||= []);
  function addMistake(s, k) { if (!M().some(m => m.s === s && m.k === k)) { M().push({ s, k }); Store.save(); } }
  function fixMistake(s, k) { const i = M().findIndex(m => m.s === s && m.k === k); if (i >= 0) { M().splice(i, 1); Store.save(); return true; } return false; }

  // ---------- Progress ----------
  const done = (sid) => ((Store.data.path ||= { res: {} }).lessons ||= {})[sid] || [];
  function lessonsDone(sid) { return done(sid).filter(Boolean).length; }
  function markDone(sid, li) { const p = Store.data.path; p.lessons ||= {}; const a = p.lessons[sid] ||= []; a[li] = true; Store.save(); }

  // ---------- Build a lesson ----------
  function phraseRef(sid, k) { const st = STAGES.find(x => x.id === sid); return { sid, k, p: st.phrases[k], st }; }

  function recogType(r) { return words(r.p[1]).length >= 2 ? (Math.random() < 0.5 ? 'tiles' : 'pick') : 'pick'; }
  function prodType(r, late) {
    const n = words(r.p[1]).length, opts = ['hear', 'speak'];
    if (n >= 2) opts.push('gap', 'tiles');
    if (late) opts.push('translate', 'translate');
    return opts[Math.floor(Math.random() * opts.length)];
  }

  function start(sid, li, container, exit) {
    box = container; onExit = exit;
    const refs = [0, 1, 2, 3, 4].map(i => phraseRef(sid, li * 5 + i)).filter(r => r.p);
    const late = li === LESSONS_PER_STAGE - 1 || sid >= 5;
    const r1 = shuffle(refs).map(r => ({ t: recogType(r), r }));
    const r2 = shuffle(refs).map(r => ({ t: prodType(r, late), r }));
    L = { sid, li, mode: 'lesson', queue: [{ t: 'intro', refs }, ...r1, { t: 'match', refs }, ...r2], i: 0, hearts: 5, wrong: 0, total: 0, retried: new Set(), noSpeak: false };
    draw();
  }

  function startMistakes(container, exit) {
    box = container; onExit = exit;
    const list = shuffle(M()).slice(0, 10).map(m => phraseRef(m.s, m.k)).filter(r => r.p);
    if (!list.length) { container.innerHTML = '<div class="done"><div class="big">✨</div><p>No mistakes to fix. Bravo !</p><button class="btn" id="lxBack">Back</button></div>'; document.getElementById('lxBack').onclick = () => exit(); return; }
    L = { sid: 0, li: -1, mode: 'mistakes', queue: list.map(r => { const t = prodType(r, true); return { t: t === 'speak' ? 'translate' : t, r, fix: true }; }), i: 0, hearts: 5, wrong: 0, total: 0, retried: new Set(), noSpeak: false };
    draw();
  }

  // ---------- Drawing ----------
  function head() {
    const pc = Math.round(L.i / L.queue.length * 100);
    return `<div class="lhead"><button class="link back" id="lQuit" aria-label="Quit lesson">✕</button><div class="bar lbar"><i style="width:${pc}%"></i></div>
      ${heartsOn() && L.mode === 'lesson' ? `<span class="hearts" aria-label="${L.hearts} hearts left">❤️ ${L.hearts}</span>` : ''}</div>`;
  }
  function draw() {
    const ex = L.queue[L.i];
    if (!ex) return finish();
    if (ex.t === 'speak' && (L.noSpeak || !Speech.canListen())) { ex.t = 'hear'; }
    box.innerHTML = head() + '<div class="lbody" id="lBody"></div><div class="lfoot" id="lFoot"></div>';
    document.getElementById('lQuit').onclick = () => { Speech.stop(); L = null; onExit(); };
    ({ intro, tiles, pick, match, gap, hear, speak, translate })[ex.t](ex);
  }
  const body = () => document.getElementById('lBody');
  const foot = () => document.getElementById('lFoot');
  function checkBtn(fn, label = 'Check') { foot().innerHTML = `<button class="btn big" id="lCheck" disabled>${label}</button>`; const b = document.getElementById('lCheck'); b.onclick = fn; return b; }

  // result(ok, ex, answerShown, userAnswer)
  function result(ok, ex, correct, given) {
    L.total++;
    if (ok) { Game.right(); if (ex.fix && fixMistake(ex.r.sid, ex.r.k)) Game.add(2, 'fix'); }
    else {
      Game.wrong(); L.wrong++;
      if (ex.r) addMistake(ex.r.sid, ex.r.k);
      if (heartsOn() && L.mode === 'lesson' && ex.t !== 'speak') L.hearts--;
      if (!L.retried.has(ex) && ex.t !== 'match') { L.retried.add(ex); L.queue.push(Object.assign({}, ex)); }
    }
    const hint = !ok && correct ? `<div class="lans">Correct answer: <b>${esc(correct)}</b> <button class="link" id="lHearAns">▶</button></div>` : '';
    foot().innerHTML = `<div class="fb ${ok ? 'good' : 'bad'}"><b>${ok ? ['Excellent !', 'Bravo !', 'Parfait !', 'Très bien !'][Math.random() * 4 | 0] : 'Pas tout à fait…'}</b>${hint}
      ${!ok && canExplain() && given && ex.r ? '<button class="link" id="lExplain">💡 Explain my answer</button><div class="explain" id="lExpl"></div>' : ''}
      <button class="btn big" id="lNext">Continue</button></div>`;
    const ha = document.getElementById('lHearAns'); if (ha) ha.onclick = () => App.say(correct);
    const xb = document.getElementById('lExplain'); if (xb) xb.onclick = () => explain(ex, correct, given, xb);
    const nb = document.getElementById('lNext'); nb.focus();
    nb.onclick = () => {
      if (heartsOn() && L.mode === 'lesson' && L.hearts <= 0) return outOfHearts();
      L.i++; draw();
    };
  }
  async function explain(ex, correct, given, btn) {
    btn.disabled = true; const out = document.getElementById('lExpl'); out.innerHTML = '<span class="spin"></span>';
    try {
      const t = await Translate.claude('You are a kind, concise French tutor for an English speaker. Plain English, no markdown.',
        [{ role: 'user', content: `Exercise meaning: "${ex.r.p[0]}". Correct French: "${correct}". The learner answered: "${given}". In 2–3 short sentences, explain what was wrong and the rule to remember.` }], 250);
      out.textContent = t.trim();
    } catch (e) { out.textContent = 'Could not explain right now: ' + e.message; btn.disabled = false; }
  }
  function outOfHearts() {
    Game.sound.wrong();
    box.innerHTML = `<div class="done"><div class="big">💔</div><h3>Out of hearts</h3><p>That's how learning works — the phrases you missed are saved in “Fix my mistakes”.</p>
      <div class="ctrl" style="justify-content:center"><button class="btn" id="lRetry">Try the lesson again</button><button class="btn ghost" id="lBack">Back</button></div></div>`;
    const { sid, li } = L;
    document.getElementById('lRetry').onclick = () => start(sid, li, box, onExit);
    document.getElementById('lBack').onclick = () => { L = null; onExit(); };
  }

  // ---------- Exercise types ----------
  function intro(ex) {
    body().innerHTML = `<h3>New phrases</h3><p class="sub">Listen to each one. You'll practise them next.</p>
      <ul class="learn">${ex.refs.map((r, k) => `<li><div><span class="le">${esc(r.p[0])}</span><b>${esc(main(r.p[1]))}</b></div><div class="lbtn"><button class="btn ghost" data-h="${k}" aria-label="Hear">▶</button></div></li>`).join('')}</ul>
      ${ex.refs[0].st.tip && L.li === 0 ? `<div class="tip">💡 ${esc(ex.refs[0].st.tip)}</div>` : ''}`;
    body().querySelectorAll('[data-h]').forEach(b => b.onclick = () => App.say(main(ex.refs[b.dataset.h].p[1])));
    const b = checkBtn(() => { L.i++; draw(); }, 'Start'); b.disabled = false;
  }

  function tiles(ex) {
    const ans = words(ex.r.p[1]);
    const pool = ex.r.st.phrases.flatMap(p => words(p[1])).filter(w => !ans.map(a => a.toLowerCase()).includes(w.toLowerCase()));
    const extra = shuffle([...new Set(pool)]).slice(0, Math.min(3, Math.max(2, ans.length)));
    const bank = shuffle([...ans, ...extra]).map((w, id) => ({ w, id }));
    const picked = [];
    body().innerHTML = `<p class="sub">Build this sentence in French:</p>${ask(ex.r.p[0])}
      <div class="answer" id="tAns" aria-label="Your answer"></div><div class="bank" id="tBank"></div>`;
    const b = checkBtn(() => {
      const given = picked.map(x => x.w).join(' ');
      const ok = given.toLowerCase() === ans.join(' ').toLowerCase();
      body().querySelectorAll('.tile').forEach(t => t.disabled = true);
      result(ok, ex, main(ex.r.p[1]), given);
      if (ok) App.say(main(ex.r.p[1]));
    });
    const redraw = () => {
      document.getElementById('tAns').innerHTML = picked.map(x => `<button class="tile" data-id="${x.id}">${esc(x.w)}</button>`).join('');
      document.getElementById('tBank').innerHTML = bank.map(x => `<button class="tile ${picked.includes(x) ? 'used' : ''}" data-id="${x.id}" ${picked.includes(x) ? 'disabled' : ''}>${esc(x.w)}</button>`).join('');
      document.querySelectorAll('#tAns .tile').forEach(t => t.onclick = () => { picked.splice(picked.findIndex(x => x.id === +t.dataset.id), 1); Game.sound.pop(); redraw(); });
      document.querySelectorAll('#tBank .tile').forEach(t => t.onclick = () => { picked.push(bank.find(x => x.id === +t.dataset.id)); Game.sound.pop(); redraw(); });
      b.disabled = !picked.length;
    };
    redraw();
  }

  function pick(ex) {
    const others = shuffle(ex.r.st.phrases.filter(p => p !== ex.r.p)).slice(0, 3);
    const opts = shuffle([ex.r.p, ...others]);
    const fr = main(ex.r.p[1]);
    body().innerHTML = `<p class="sub">What does this mean?</p><div class="ctrl"><button class="btn" id="pPlay">▶ Play</button><button class="btn ghost" id="pSlow">🐢</button></div>
      <p class="fr">${esc(fr)}</p><div class="opts">${opts.map((o, k) => `<button class="opt" data-k="${k}">${esc(o[0])}</button>`).join('')}</div>`;
    document.getElementById('pPlay').onclick = () => App.say(fr);
    document.getElementById('pSlow').onclick = () => Speech.speak(fr, { rate: 0.6, voice: Store.data.settings.voice });
    App.say(fr);
    let choice = null;
    const b = checkBtn(() => {
      const ok = opts[choice] === ex.r.p;
      body().querySelectorAll('.opt').forEach(x => { x.disabled = true; if (opts[+x.dataset.k] === ex.r.p) x.classList.add('right'); else if (+x.dataset.k === choice) x.classList.add('wrong'); });
      result(ok, ex, ok ? null : ex.r.p[0] + ' = ' + fr, null);
    });
    body().querySelectorAll('.opt').forEach(o => o.onclick = () => { choice = +o.dataset.k; body().querySelectorAll('.opt').forEach(x => x.classList.toggle('sel', x === o)); b.disabled = false; });
  }

  function match(ex) {
    const left = shuffle(ex.refs.map((r, k) => ({ k, t: r.p[0] }))), right = shuffle(ex.refs.map((r, k) => ({ k, t: main(r.p[1]) })));
    let selL = null, selR = null, left2 = ex.refs.length, mistakes = 0;
    body().innerHTML = `<p class="sub">Tap the matching pairs.</p><div class="pairs"><div>${left.map(x => `<button class="pair" data-side="l" data-k="${x.k}">${esc(x.t)}</button>`).join('')}</div>
      <div>${right.map(x => `<button class="pair fr2" data-side="r" data-k="${x.k}">${esc(x.t)}</button>`).join('')}</div></div>`;
    foot().innerHTML = '';
    const tryPair = () => {
      if (selL === null || selR === null) return;
      const a = body().querySelector(`.pair[data-side=l][data-k="${selL}"]`), c = body().querySelector(`.pair[data-side=r][data-k="${selR}"]`);
      if (selL === selR) {
        a.classList.add('gone'); c.classList.add('gone'); a.disabled = c.disabled = true; Game.sound.pop();
        App.say(main(ex.refs[selR].p[1]));
        if (--left2 === 0) { L.total++; if (!mistakes) Game.right(); setTimeout(() => { foot().innerHTML = `<div class="fb good"><b>${mistakes ? 'All matched!' : 'Perfect matching!'}</b><button class="btn big" id="lNext">Continue</button></div>`; document.getElementById('lNext').onclick = () => { L.i++; draw(); }; }, 500); }
      } else { mistakes++; Game.wrong(); a.classList.add('shake'); c.classList.add('shake'); setTimeout(() => { a.classList.remove('shake', 'sel'); c.classList.remove('shake', 'sel'); }, 450); }
      selL = selR = null;
      body().querySelectorAll('.pair').forEach(x => x.classList.remove('sel'));
    };
    body().querySelectorAll('.pair').forEach(b => b.onclick = () => {
      const k = +b.dataset.k;
      if (b.dataset.side === 'l') { selL = k; body().querySelectorAll('.pair[data-side=l]').forEach(x => x.classList.toggle('sel', x === b)); }
      else { selR = k; body().querySelectorAll('.pair[data-side=r]').forEach(x => x.classList.toggle('sel', x === b)); App.say(b.textContent); }
      tryPair();
    });
  }

  function gap(ex) {
    const ws = words(ex.r.p[1]);
    const cand = ws.map((w, i) => ({ w, i })).filter(x => x.w.replace(/[^a-zA-Zà-ÿ]/g, '').length >= 2);
    const g = cand.sort((a, b) => b.w.length - a.w.length)[Math.floor(Math.random() * Math.min(3, cand.length))];
    const pool = [...new Set(ex.r.st.phrases.flatMap(p => words(p[1])).filter(w => w.toLowerCase() !== g.w.toLowerCase()))];
    const opts = shuffle([g.w, ...shuffle(pool).slice(0, 3)]);
    body().innerHTML = `<p class="sub">Fill the gap:</p>${ask(ex.r.p[0])}
      <p class="fr">${ws.map((w, i) => i === g.i ? '<span class="blank" id="gBlank">____</span>' : esc(w)).join(' ')}</p>
      <div class="opts row">${opts.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}</div>`;
    let choice = null;
    const b = checkBtn(() => {
      const ok = opts[choice].toLowerCase() === g.w.toLowerCase();
      body().querySelectorAll('.opt').forEach(x => x.disabled = true);
      result(ok, ex, main(ex.r.p[1]), ws.map((w, i) => i === g.i ? opts[choice] : w).join(' '));
      App.say(main(ex.r.p[1]));
    });
    body().querySelectorAll('.opt').forEach(o => o.onclick = () => { choice = +o.dataset.k; document.getElementById('gBlank').textContent = opts[choice]; body().querySelectorAll('.opt').forEach(x => x.classList.toggle('sel', x === o)); b.disabled = false; });
  }

  function typed(ex, prompt, listen) {
    const fr = main(ex.r.p[1]), strict = ex.r.sid >= STRICT_ACCENTS_FROM;
    body().innerHTML = `<p class="sub">${prompt}</p>${listen ? `<div class="ctrl"><button class="btn" id="hPlay">▶ Play</button><button class="btn ghost" id="hSlow">🐢 Slowly</button></div>` : `${ask(ex.r.p[0])}`}
      <textarea id="hIn" rows="2" autocomplete="off" spellcheck="false" placeholder="En français…"></textarea>
      <div class="acc">${['é', 'è', 'ê', 'à', 'â', 'ç', 'ù', 'î', 'ô', 'œ', '’'].map(a => `<button type="button" data-a="${a}">${a}</button>`).join('')}</div>`;
    if (listen) { document.getElementById('hPlay').onclick = () => App.say(fr); document.getElementById('hSlow').onclick = () => Speech.speak(fr, { rate: 0.6, voice: Store.data.settings.voice }); App.say(fr); }
    const inp = document.getElementById('hIn');
    body().querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const s0 = inp.selectionStart; inp.value = inp.value.slice(0, s0) + b.dataset.a + inp.value.slice(inp.selectionEnd); inp.focus(); inp.selectionStart = inp.selectionEnd = s0 + b.dataset.a.length; b2.disabled = false; });
    const b2 = checkBtn(() => {
      const given = inp.value.trim(); let best = 0, bestA = fr;
      for (const a of (listen ? [fr] : alts(ex.r.p[1]))) { const sc = Practice.compare(a, given, { exact: true, strict: strict && !listen }).score; if (sc > best) { best = sc; bestA = a; } }
      inp.disabled = true;
      result(best >= 90, ex, best >= 100 ? null : bestA, given);
      if (best >= 90) App.say(bestA);
    });
    inp.addEventListener('input', () => b2.disabled = !inp.value.trim());
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const n = document.getElementById('lNext'); if (n) n.click(); else if (!b2.disabled) b2.click(); } });
    if (!listen) inp.focus();
  }
  const hear = ex => typed(ex, 'Type what you hear:', true);
  const translate = ex => typed(ex, `Write this in French${ex.r.sid >= STRICT_ACCENTS_FROM ? ' (accents count)' : ''}:`, false);

  function speak(ex) {
    const fr = main(ex.r.p[1]); let tries = 0;
    body().innerHTML = `<p class="sub">Say this aloud:</p><p class="fr">${esc(fr)}</p><p class="sub">${esc(ex.r.p[0])}</p>
      <div class="ctrl"><button class="btn red" id="sSay">🎙 Speak</button><button class="btn ghost" id="sHear">▶ Hear it</button></div>
      <div class="score" id="sSc" hidden></div><button class="link" id="sSkip">Can't speak now</button>`;
    foot().innerHTML = '';
    document.getElementById('sHear').onclick = () => App.say(fr);
    document.getElementById('sSkip').onclick = () => { L.noSpeak = true; Speech.stop(); L.i++; draw(); };
    document.getElementById('sSay').onclick = e => Practice.start(fr, e.currentTarget, document.getElementById('sSc'), sc => {
      tries++;
      if (sc >= 70) result(true, ex, null, null);
      else if (tries >= 2) result(false, ex, fr, null);
    });
  }

  function finish() {
    const acc = L.total ? Math.round((L.total - L.wrong) / L.total * 100) : 100, perfect = L.wrong === 0;
    let xp;
    if (L.mode === 'lesson') {
      markDone(L.sid, L.li);
      L.queue[0].refs.forEach(r => { const a = alts(r.p[1]); Store.addPhrase({ en: r.p[0], fr: a[0], say: '', notes: a.length > 1 ? 'Also: ' + a.slice(1).join(' · ') : '', words: [] }); });
      App.renderHist(); App.refreshBadges(); xp = 10 + (perfect ? 5 : 0); Game.add(xp, 'lesson'); if (perfect) Game.add(0, 'perfect'); }
    else { xp = 5; Game.add(xp, null); }
    Game.sound.done(); Game.confetti();
    const st = L.mode === 'lesson' ? STAGES.find(s => s.id === L.sid) : null;
    const allDone = st && lessonsDone(L.sid) >= LESSONS_PER_STAGE;
    const g = Game.data(), today = g.xp[Store.today()] || 0, pc = Math.min(100, Math.round(today / g.goal * 100));
    const cheer = perfect ? '« Parfait ! Aucune erreur. »' : acc >= 80 ? '« Très bien, continuez ! »' : '« Bon travail — on y va ! »';
    box.innerHTML = `<div class="celebrate">
      <div class="cel-ada">${Icon.ada(140, 'happy', '#e5383b')}</div>
      <h2>${L.mode === 'lesson' ? 'Lesson complete!' : 'Mistakes practised!'}</h2>
      <p>Ada says: ${cheer}</p>
      <div class="cel-tiles">
        <div><span class="k xp">XP earned</span><b data-count="${xp}">+0</b></div>
        <div><span class="k acc">Accuracy</span><b>${acc}%</b></div>
        <div><span class="k st">Streak</span><b>${Store.streak()}</b></div>
      </div>
      <div class="cel-goal"><div><span>Daily goal</span><span>${today} / ${g.goal} XP</span></div><div class="gbar"><i style="width:${pc}%"></i></div>
        ${allDone ? `<span>All ${LESSONS_PER_STAGE} lessons done — the stage tests are open.</span>` : pc >= 100 ? '<span>Goal reached — à demain !</span>' : `<span>${g.goal - today} XP to go today.</span>`}</div>
      <button class="btn big white" id="lDone">Continue</button></div>`;
    const c = box.querySelector('[data-count]'); let n = 0;
    const tick = () => { n = Math.min(xp, n + 1); c.textContent = '+' + n; if (n < xp) setTimeout(tick, 45); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) c.textContent = '+' + xp; else tick();
    L = null;
    document.getElementById('lDone').onclick = () => onExit();
  }

  return { start, startMistakes, lessonsDone, mistakes: () => M().length, addMistake, PER_STAGE: LESSONS_PER_STAGE };
})();
