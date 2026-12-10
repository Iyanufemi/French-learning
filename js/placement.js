// Parle — placement test and "jump ahead" checkpoint.
// Placement: stages are tested in blocks of 2 (6 questions each: listen, build, write). Pass a block with 5 of 6 to go on;
// the test stops at the first block you don't pass, and every stage in the passed blocks is unlocked.
// Jump: one checkpoint of 10 questions from the stages you'd skip; 80% unlocks them all.
window.Placement = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const alts = fr => fr.split('|'), main = fr => alts(fr)[0];
  const words = fr => main(fr).replace(/[.,!?;:«»]/g, ' ').split(/\s+/).filter(Boolean);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ask = t => `<div class="ask">${Icon.ada(58)}<div class="bubble">${esc(t)}</div></div>`;
  const BLOCK = 2, PER_BLOCK = 6, BLOCK_PASS = 5, JUMP_Q = 10;

  let P = null, box = null, exit = null;

  function pickQuestions(stageIds, n) {
    const pool = shuffle(stageIds.flatMap(sid => STAGES.find(s => s.id === sid).phrases.map((p, k) => ({ sid, k, p, st: STAGES.find(s => s.id === sid) }))));
    const types = ['pick', 'tiles', 'write'];
    return pool.slice(0, n).map((r, i) => ({ r, t: types[i % 3] === 'tiles' && words(r.p[1]).length < 2 ? 'pick' : types[i % 3] }));
  }

  // mode 'placement': from stage 1, block by block. mode 'jump': stages from..to as one checkpoint.
  function start(opts, container, onExit) {
    box = container; exit = onExit;
    if (opts.mode === 'jump') {
      const ids = STAGES.filter(s => s.id >= opts.from && s.id <= opts.to).map(s => s.id);
      P = { mode: 'jump', ids, to: opts.to, qs: pickQuestions(ids, JUMP_Q), i: 0, right: 0 };
    } else {
      P = { mode: 'placement', block: 0, passedUpTo: 0, qs: [], i: 0, right: 0 };
      nextBlock(true); return;
    }
    intro();
  }
  function blockIds(b) { return STAGES.filter(s => s.id > b * BLOCK && s.id <= (b + 1) * BLOCK).map(s => s.id); }
  function nextBlock(first) {
    const ids = blockIds(P.block);
    if (!ids.length) return finish();
    P.ids = ids; P.qs = pickQuestions(ids, PER_BLOCK); P.i = 0; P.right = 0;
    if (first) intro(); else draw();
  }

  function intro() {
    const jump = P.mode === 'jump';
    box.innerHTML = `<div class="lhead"><button class="link back" id="pxQuit" aria-label="Quit">${Icon.close({ size: 22 })}</button><div class="bar lbar"><i style="width:0%"></i></div></div>
      <div class="lbody"><div class="wada" style="background:var(--soft);width:150px;height:150px;margin:10px auto">${Icon.ada(120, 'happy', '#e5383b')}</div>
      <h2 class="vh" style="text-align:center">${jump ? `Jump to stage ${P.to + 1}?` : 'Placement test'}</h2>
      <p style="text-align:center">${jump ? `Answer ${JUMP_Q} questions from stages ${P.ids[0]}–${P.to}. Get 80% and they're all unlocked — lessons and tests included.`
        : `Already know some French? I'll test you two stages at a time — ${PER_BLOCK} quick questions each. Get ${BLOCK_PASS} of ${PER_BLOCK} right and we move on. Stop whenever you like; everything you pass is unlocked.`}</p>
      <p class="sub" style="text-align:center">No hearts, no pressure — you can always take it again.</p></div>
      <div class="lfoot"><button class="btn big" id="pxGo">Start</button></div>`;
    document.getElementById('pxQuit').onclick = () => { P = null; exit(); };
    document.getElementById('pxGo').onclick = draw;
  }

  function head() {
    const total = P.qs.length, pc = Math.round(P.i / total * 100);
    const label = P.mode === 'jump' ? `Stages ${P.ids[0]}–${P.to}` : `Stages ${P.ids[0]}–${P.ids[P.ids.length - 1]}`;
    return `<div class="lhead"><button class="link back" id="pxQuit" aria-label="Stop the test">${Icon.close({ size: 22 })}</button><div class="bar lbar"><i style="width:${pc}%"></i></div><span class="hearts" style="color:var(--blue)">${label}</span></div>`;
  }
  function draw() {
    const q = P.qs[P.i];
    if (!q) return P.mode === 'jump' ? finish() : endBlock();
    box.innerHTML = head() + '<div class="lbody" id="pxBody"></div><div class="lfoot" id="pxFoot"></div>';
    document.getElementById('pxQuit').onclick = () => (P.mode === 'placement' && P.passedUpTo ? finish() : (P = null, exit()));
    ({ pick, tiles, write })[q.t](q);
  }
  const body = () => document.getElementById('pxBody'), foot = () => document.getElementById('pxFoot');
  function checkBtn(fn) { foot().innerHTML = '<button class="btn big" id="pxCheck" disabled>Check</button>'; const b = document.getElementById('pxCheck'); b.onclick = fn; return b; }
  function result(ok, correct) {
    if (ok) { P.right++; Game.right(); } else Game.wrong();
    foot().innerHTML = `<div class="fb ${ok ? 'good' : 'bad'}"><b>${ok ? 'Correct !' : 'Not quite.'}</b>${!ok && correct ? `<div class="lans">Answer: <b>${esc(correct)}</b></div>` : ''}<button class="btn big" id="pxNext">Continue</button></div>`;
    const n = document.getElementById('pxNext'); n.focus(); n.onclick = () => { P.i++; draw(); };
  }

  function pick(q) {
    const opts = shuffle([q.r.p, ...shuffle(q.r.st.phrases.filter(p => p !== q.r.p)).slice(0, 3)]), fr = main(q.r.p[1]);
    body().innerHTML = `<p class="sub">Listen and choose the meaning.</p><div class="ctrl"><button class="btn" id="pxPlay">▶ Play</button></div>
      <div class="opts">${opts.map((o, k) => `<button class="opt" data-k="${k}">${esc(o[0])}</button>`).join('')}</div>`;
    document.getElementById('pxPlay').onclick = () => App.say(fr); App.say(fr);
    let c = null;
    const b = checkBtn(() => { body().querySelectorAll('.opt').forEach(x => { x.disabled = true; if (opts[+x.dataset.k] === q.r.p) x.classList.add('right'); else if (+x.dataset.k === c) x.classList.add('wrong'); }); result(opts[c] === q.r.p, `${fr} = ${q.r.p[0]}`); });
    body().querySelectorAll('.opt').forEach(o => o.onclick = () => { c = +o.dataset.k; body().querySelectorAll('.opt').forEach(x => x.classList.toggle('sel', x === o)); b.disabled = false; });
  }
  function tiles(q) {
    const ans = words(q.r.p[1]);
    const pool = [...new Set(q.r.st.phrases.flatMap(p => words(p[1])).filter(w => !ans.map(a => a.toLowerCase()).includes(w.toLowerCase())))];
    const bank = shuffle([...ans, ...shuffle(pool).slice(0, 3)]).map((w, id) => ({ w, id })), picked = [];
    body().innerHTML = `<p class="sub">Build this in French:</p>${ask(q.r.p[0])}<div class="answer" id="pxAns"></div><div class="bank" id="pxBank"></div>`;
    const b = checkBtn(() => { body().querySelectorAll('.tile').forEach(t => t.disabled = true); result(picked.map(x => x.w).join(' ').toLowerCase() === ans.join(' ').toLowerCase(), main(q.r.p[1])); });
    const redraw = () => {
      document.getElementById('pxAns').innerHTML = picked.map(x => `<button class="tile" data-id="${x.id}">${esc(x.w)}</button>`).join('');
      document.getElementById('pxBank').innerHTML = bank.map(x => `<button class="tile ${picked.includes(x) ? 'used' : ''}" data-id="${x.id}" ${picked.includes(x) ? 'disabled' : ''}>${esc(x.w)}</button>`).join('');
      document.querySelectorAll('#pxAns .tile').forEach(t => t.onclick = () => { picked.splice(picked.findIndex(x => x.id === +t.dataset.id), 1); redraw(); });
      document.querySelectorAll('#pxBank .tile').forEach(t => t.onclick = () => { picked.push(bank.find(x => x.id === +t.dataset.id)); Game.sound.pop(); redraw(); });
      b.disabled = !picked.length;
    };
    redraw();
  }
  function write(q) {
    body().innerHTML = `<p class="sub">Write this in French (accents optional here):</p>${ask(q.r.p[0])}
      <textarea id="pxIn" rows="2" autocomplete="off" spellcheck="false" placeholder="En français…"></textarea>`;
    const inp = document.getElementById('pxIn'); inp.focus();
    const b = checkBtn(() => {
      let best = 0, bestA = main(q.r.p[1]);
      for (const a of alts(q.r.p[1])) { const sc = Practice.compare(a, inp.value.trim(), { exact: true }).score; if (sc > best) { best = sc; bestA = a; } }
      inp.disabled = true; result(best >= 85, best >= 100 ? null : bestA);
    });
    inp.addEventListener('input', () => b.disabled = !inp.value.trim());
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const n = document.getElementById('pxNext'); if (n) n.click(); else if (!b.disabled) b.click(); } });
  }

  function endBlock() {
    const ok = P.right >= BLOCK_PASS, ids = P.ids;
    if (ok) { P.passedUpTo = ids[ids.length - 1]; P.block++; }
    const more = ok && blockIds(P.block).length;
    if (!more) return finish();
    Game.sound.done();
    box.innerHTML = `<div class="done"><div class="big">✓</div><h3>Stages ${ids[0]}–${ids[ids.length - 1]} passed</h3><p>${P.right} of ${PER_BLOCK} right. Next: stages ${blockIds(P.block)[0]}–${blockIds(P.block).slice(-1)[0]}.</p>
      <div class="ctrl" style="justify-content:center"><button class="btn" id="pxMore">Keep going</button><button class="btn ghost" id="pxStop">Stop here</button></div></div>`;
    document.getElementById('pxMore').onclick = () => nextBlock(false);
    document.getElementById('pxStop').onclick = finish;
  }

  // Unlock every stage up to `upTo`: lessons done and tests marked at the pass mark (better scores are kept).
  function credit(upTo) {
    const path = Store.data.path; path.lessons ||= {};
    for (const s of STAGES.filter(x => x.id <= upTo)) {
      const r = (path.res[s.id] ||= {});
      for (const k of ['speak', 'write', 'listen']) r[k] = Math.max(r[k] || 0, PASS_MARK);
      r.placed = true;
      path.lessons[s.id] = [true, true, true];
    }
    path.placedUpTo = Math.max(path.placedUpTo || 0, upTo); Store.save();
  }

  function finish() {
    let upTo = 0, msg;
    if (P.mode === 'jump') {
      const pc = Math.round(P.right / P.qs.length * 100);
      if (pc >= PASS_MARK) { upTo = P.to; msg = `${pc}% — stages ${P.ids[0]}–${P.to} are unlocked. Welcome to stage ${P.to + 1}!`; }
      else msg = `${pc}% — you needed ${PASS_MARK}%. Keep going stage by stage, or try again later.`;
    } else {
      upTo = P.passedUpTo;
      msg = upTo ? `You start at stage ${Math.min(upTo + 1, STAGES.length)}. Stages 1–${upTo} are unlocked, so your path jumps ahead.` : 'Best to start from stage 1 — you\'ll move fast through what you know.';
    }
    if (upTo) { credit(upTo); Game.add(10, null); Game.confetti(); }
    Game.sound.done(); App.refreshBadges();
    const start = Math.min(upTo + 1, STAGES.length);
    box.innerHTML = `<div class="celebrate">
      <div class="cel-ada">${Icon.ada(140, 'happy', '#e5383b')}</div>
      <h2>${upTo ? (P.mode === 'jump' ? 'You jumped ahead!' : `Start at stage ${start}`) : (P.mode === 'jump' ? 'Not this time' : 'Start at stage 1')}</h2>
      <p>${esc(msg)}</p>
      ${upTo ? `<div class="cel-tiles"><div><span class="k acc">Unlocked</span><b>${upTo}</b></div><div><span class="k xp">XP</span><b>+10</b></div><div><span class="k st">Next</span><b>${start}</b></div></div>` : ''}
      <button class="btn big white" id="pxDone">Go to my path</button></div>`;
    P = null;
    document.getElementById('pxDone').onclick = () => exit();
  }

  return { start };
})();
