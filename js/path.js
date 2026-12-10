// Parle — the learning path: stage list, stage lessons, and the speaking / writing / listening tests that unlock stages and chat levels.
window.Path = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const alts = fr => fr.split('|');
  const main = fr => alts(fr)[0];
  const P = () => (Store.data.path ||= { res: {} });
  const res = id => P().res[id] || {};
  const TESTS = [
    { key: 'speak', icon: Icon.mic({ size: 22 }), name: 'Speaking test', how: 'Say 10 phrases aloud.' },
    { key: 'write', icon: Icon.pen({ size: 22 }), name: 'Writing test', how: 'Type 10 sentences in French.' },
    { key: 'listen', icon: Icon.ear({ size: 22 }), name: 'Listening test', how: 'Hear 10 phrases and pick the meaning.' }
  ];
  const passed = id => TESTS.every(t => (res(id)[t.key] || 0) >= PASS_MARK);
  const unlocked = id => id === 1 || passed(id - 1);
  const currentStage = () => (STAGES.find(s => !passed(s.id)) || STAGES[STAGES.length - 1]).id;
  const chatUnlocked = lvl => { const c = CHAT_LEVELS.find(x => x.level === lvl); return !!c && passed(c.after); };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  let view = { name: 'list' }, test = null;
  const area = () => document.getElementById('pathArea');

  function setFocus() { document.body.classList.toggle('focus', ['lesson', 'story', 'test'].includes(view.name)); document.body.classList.toggle('path-sub', view.name !== 'list'); }
  function render() {
    ReadAloud.stop();
    setFocus();
    if (view.name === 'lesson' || view.name === 'story' || view.name === 'basics') return; // the lesson or story is drawing itself
    if (view.name === 'stage') return renderStage(view.id);
    if (view.name === 'test' && test) return renderTest();
    renderList();
  }

  // ---------- Stage list ----------
  // What should the learner do next? → {stage, label, kind:'lesson'|'test'|'review', li, test}
  function nextStep() {
    const cur = currentStage(), s = STAGES.find(x => x.id === cur);
    if (passed(STAGES.length)) return { stage: s, kind: 'review', label: 'Review your mistakes and cards' };
    const ld = ((Store.data.path.lessons || {})[cur]) || [];
    if (Patterns.has(cur) && !Patterns.done(cur) && !ld.some(Boolean)) return { stage: s, kind: 'pattern', label: 'How it works: ' + Patterns.title(cur) };
    for (let li = 0; li < Lesson.PER_STAGE; li++) if (!ld[li]) return { stage: s, kind: 'lesson', li, label: `Lesson ${li + 1} of ${Lesson.PER_STAGE}` };
    const t = TESTS.find(t => (res(cur)[t.key] || 0) < PASS_MARK);
    return { stage: s, kind: 'test', test: t.key, label: t.name };
  }
  function openLesson(id, li) { view = { name: 'lesson' }; setFocus(); Lesson.start(id, li, area(), () => { view = { name: 'stage', id }; render(); }); window.scrollTo(0, 0); }
  function openMistakes() { view = { name: 'lesson' }; setFocus(); Lesson.startMistakes(area(), () => { view = { name: 'list' }; render(); }); window.scrollTo(0, 0); }
  function openBasics(tab) { view = { name: 'basics' }; setFocus(); Basics.open(tab, area(), () => { view = { name: 'list' }; render(); }); }
  function openPlacement(opts) { view = { name: 'lesson' }; setFocus(); Placement.start(opts || { mode: 'placement' }, area(), () => { view = { name: 'list' }; render(); }); window.scrollTo(0, 0); }
  function jumpOffer(id) {
    const cur = currentStage(), old = document.getElementById('jumpCard'); if (old) old.remove();
    const card = document.createElement('div'); card.className = 'jumpcard'; card.id = 'jumpCard'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Jump ahead');
    card.innerHTML = `<div class="jin"><div class="jtop">${Icon.lock({ size: 22 })}<b>Stage ${id} · ${esc(STAGES[id - 1].title)} is locked</b></div>
      <p>Know this already? Test out of stage${id - 1 > cur ? `s ${cur}–${id - 1}` : ` ${cur}`} and jump straight here: 10 questions, 80% to pass.</p>
      <div class="ctrl"><button class="btn" id="jGo">Jump test</button><button class="btn ghost" id="jNo">Not now</button></div></div>`;
    document.body.appendChild(card);
    const close = () => card.remove();
    card.onclick = e => { if (e.target === card) close(); };
    document.getElementById('jNo').onclick = close;
    document.getElementById('jGo').onclick = () => { close(); openPlacement({ mode: 'jump', from: cur, to: id - 1 }); };
  }
  function openPattern(id, back) { view = { name: 'lesson' }; setFocus(); Patterns.start(id, area(), () => { view = back || { name: 'stage', id }; render(); }); window.scrollTo(0, 0); }
  function openGrammar(tab) { view = { name: 'basics' }; setFocus(); Grammar.open(tab, area(), () => { view = { name: 'list' }; render(); }); }
  function openStory(id) { view = { name: 'story' }; setFocus(); Stories.play(id, area(), () => { view = { name: 'list' }; render(); }); window.scrollTo(0, 0); }

  // ---------- Home: Continue card + winding path ----------
  function renderList() {
    const done = STAGES.filter(s => passed(s.id)).length, cur = currentStage();
    const g = Game.data(), xpToday = g.xp[Store.today()] || 0, qs = Game.quests(), nm = Lesson.mistakes();
    const nx = nextStep(), qDone = qs.filter(q => q.done).length, toGoal = Math.max(0, g.goal - xpToday);
    let html = `<div class="cont">
        <div class="cont-top"><span class="eyebrow">Stage ${nx.stage.id} · ${esc(nx.stage.title)}</span><span class="sub" style="margin:0">${esc(nx.label)}</span></div>
        <h2>${esc(nx.stage.en)}</h2>
        <button class="btn big red cont-go" id="goNext">${nx.kind === 'review' ? 'Review' : nx.kind === 'test' ? 'Take the test' : nx.kind === 'pattern' ? 'Learn the pattern' : 'Continue'} ${Icon.arrow({ size: 20 })}</button>
        ${done === 0 ? '<button class="link placelink" id="placeBtn">Already know some French? Take the placement test →</button>' : ''}
        <div class="chips2"><span>${qDone} of ${qs.length} quests done</span><span class="${toGoal ? '' : 'ok'}">${toGoal ? toGoal + ' XP to your goal' : 'Daily goal reached'}</span>${g.freezes ? `<span>${g.freezes} streak freeze${g.freezes > 1 ? 's' : ''}</span>` : ''}</div>
      </div>
      <details class="quests-box"><summary>Today's quests <b>${qDone}/${qs.length}</b></summary><ul class="quests">${qs.map(q => `<li class="${q.done ? 'qd' : ''}"><span>${q.done ? '✓' : '○'} ${esc(q.label)}</span><i style="--w:${Math.round(q.n / q.target * 100)}%">${q.n}/${q.target}</i></li>`).join('')}</ul></details>
      <div class="quick">
        <button data-grammar="gender"><span class="aa">⚙︎</span>How it works</button><button data-basic="abc"><span class="aa">Aa</span>Alphabet</button><button data-basic="sounds"><span class="aa">ou</span>Sounds</button><button data-basic="num"><span class="aa">123</span>Numbers</button>
        ${nm ? `<button id="fixM" class="warn">${Icon.fix({ size: 22 })}Mistakes<em>${nm}</em></button>` : ''}
      </div>
      <div class="maphead"><b>Your path</b><span class="sub" style="margin:0">${done} of ${STAGES.length} stages passed</span></div>`;

    // Build the map: rows of fixed height on a 300px track; the road is one SVG through the node centres.
    const OFF = [0, -62, -92, -62, 0, 62, 92, 62];
    const rows = []; let k = 0;
    for (const s of STAGES) {
      rows.push({ kind: 'stage', s, x: OFF[k++ % OFF.length], h: 108 });
      for (const st of STORIES.filter(x => x.after === s.id)) rows.push({ kind: 'story', st, x: OFF[k++ % OFF.length], h: 100 });
      const c = CHAT_LEVELS.find(x => x.after === s.id);
      if (c) rows.push({ kind: 'chat', c, s, x: 0, h: 74 });
    }
    let y = 0; const pts = [];
    rows.forEach(r => { r.y = y; pts.push([150 + r.x, y + (r.kind === 'chat' ? 37 : 36)]); y += r.h; });
    const d = pts.map((p, i) => i ? `S ${p[0]} ${p[1] - 40}, ${p[0]} ${p[1]}` : `M ${p[0]} ${p[1]}`).join(' ');
    html += `<div class="map" style="height:${y}px"><svg class="road" width="300" height="${y}" viewBox="0 0 300 ${y}" aria-hidden="true"><path d="${d}"/></svg>`;
    for (const r of rows) {
      const pos = `style="top:${r.y}px;left:${150 + r.x}px"`;
      if (r.kind === 'stage') {
        const s = r.s, ok = passed(s.id), open = unlocked(s.id), here = s.id === cur && !ok;
        html += `<div class="mnode" ${pos}><button class="node ${ok ? 'ok' : here ? 'here' : open ? 'open' : 'lock'}" data-s="${s.id}" aria-label="Stage ${s.id}: ${esc(s.title)}${ok ? ', passed' : open ? '' : ', locked'}">${ok ? Icon.check({ size: 30 }) : open ? `<span>${s.id}</span>` : Icon.lock({ size: 24 })}</button>
          <span class="nlab">${esc(s.title)}${here ? ' · you are here' : ''}</span></div>`;
      } else if (r.kind === 'story') {
        const o = Stories.isOpen(r.st), rd = Stories.isRead(r.st.id);
        html += `<div class="mnode" ${pos}><button class="node story ${o ? '' : 'lock'} ${rd ? 'read' : ''}" data-story="${r.st.id}" aria-label="Story: ${esc(r.st.title)}${o ? '' : ', locked'}">${o ? Icon.book({ size: 28 }) : Icon.lock({ size: 22 })}</button>
          <span class="nlab">${o ? (rd ? 'Story ✓' : 'New story!') : 'Story'}</span></div>`;
      } else {
        const op = passed(r.s.id);
        html += `<div class="mchat ${op ? 'open' : ''}" style="top:${r.y + 14}px">${Icon.talk({ size: 18 })} ${esc(r.c.name)} ${op ? '— open!' : '· after stage ' + r.s.id}</div>`;
      }
    }
    area().innerHTML = html + '</div>';

    document.getElementById('goNext').onclick = () => {
      if (nx.kind === 'pattern') openPattern(nx.stage.id, { name: 'list' });
      else if (nx.kind === 'lesson') openLesson(nx.stage.id, nx.li);
      else if (nx.kind === 'test') startTest(nx.stage.id, nx.test);
      else if (Lesson.mistakes()) openMistakes(); else App.go('practice');
    };
    area().querySelectorAll('[data-basic]').forEach(b => b.onclick = () => openBasics(b.dataset.basic));
    area().querySelectorAll('[data-grammar]').forEach(b => b.onclick = () => openGrammar(b.dataset.grammar));
    const pb = document.getElementById('placeBtn'); if (pb) pb.onclick = () => openPlacement({ mode: 'placement' });
    const fx = document.getElementById('fixM'); if (fx) fx.onclick = openMistakes;
    area().querySelectorAll('[data-story]').forEach(b => b.onclick = () => {
      const st = STORIES.find(x => x.id === b.dataset.story);
      if (!Stories.isOpen(st)) { App.toast(`Pass stage ${st.after} to open this story.`); return; }
      openStory(st.id);
    });
    area().querySelectorAll('.node[data-s]').forEach(b => b.onclick = () => {
      const id = +b.dataset.s;
      if (!unlocked(id)) { jumpOffer(id); return; }
      view = { name: 'stage', id }; render(); window.scrollTo(0, 0);
    });
    const here = area().querySelector('.node.here'); if (here && window.scrollY === 0 && done > 2) here.scrollIntoView({ block: 'center' });
  }

  // ---------- One stage ----------
  function renderStage(id) {
    const s = STAGES.find(x => x.id === id), r = res(id);
    const testsOpen = Lesson.lessonsDone(id) >= Lesson.PER_STAGE || TESTS.some(t => r[t.key] != null);
    area().innerHTML = `<button class="link back" id="pBack">← All stages</button>
      <h3 class="sth">Stage ${s.id} · ${esc(s.title)}</h3><p class="sub">${esc(s.en)} · level ${s.level}${passed(id) ? ' · <b class="okc">Passed ✓</b>' : ''}</p>
      ${s.tip ? `<div class="tipwrap" id="tipWrap"><div class="tip" id="tipText">💡 ${esc(s.tip)}</div></div>` : ''}
      ${Patterns.has(id) ? `<button class="pattern ${Patterns.done(id) ? 'pass' : ''}" id="ptOpen"><span>${Patterns.done(id) ? Icon.check({ size: 22 }) : '⚙︎'}</span><div><b>How it works: ${esc(Patterns.title(id))}</b><small>${Patterns.done(id) ? 'Done — practise again any time' : 'Start here: the rule behind this stage, then 8 quick drills'}</small></div></button>` : ''}
      <h3>Lessons</h3><div class="lessons">${[0, 1, 2].map(li => { const d = (((Store.data.path.lessons || {})[id]) || [])[li]; const openL = li === 0 || (((Store.data.path.lessons || {})[id]) || [])[li - 1] || d;
        return `<button class="lcard ${d ? 'pass' : ''}" data-l="${li}" ${openL ? '' : 'disabled'}><span>${d ? Icon.check({ size: 18 }) : openL ? li + 1 : Icon.lock({ size: 16 })}</span><b>Lesson ${li + 1}</b><small>${s.phrases.slice(li * 5, li * 5 + 5).length} phrases · ~5 min</small></button>`; }).join('')}</div>
      <h3>Tests</h3>${testsOpen ? '' : `<p class="sub">Finish the ${Lesson.PER_STAGE} lessons to open the tests.</p>`}
      <div class="tests">${TESTS.map(t => `<button class="tcard ${(r[t.key] || 0) >= PASS_MARK ? 'pass' : ''}" data-t="${t.key}" ${testsOpen ? '' : 'disabled'}><span>${testsOpen ? t.icon : Icon.lock({ size: 20 })}</span><b>${t.name}</b><small>${r[t.key] != null ? 'Best: ' + r[t.key] + '%' : t.how}</small></button>`).join('')}</div>
      <h3>Learn</h3><p class="sub">Listen, then say each phrase yourself. Tap ＋ Cards to review them as flashcards.</p>
      <ul class="learn">${s.phrases.map((p, k) => `<li><div><span class="le">${esc(p[0])}</span><b>${esc(main(p[1]))}</b>${alts(p[1]).length > 1 ? `<small>Also: ${alts(p[1]).slice(1).map(esc).join(' · ')}</small>` : ''}</div>
        <div class="lbtn"><button class="btn ghost" data-h="${k}" aria-label="Hear">▶</button><button class="btn ghost" data-p="${k}" aria-label="Practise saying it">🎙</button></div><div class="score" id="lsc${k}" hidden></div></li>`).join('')}</ul>
      <div class="ctrl"><button class="btn ghost" id="addAll">＋ Add all ${s.phrases.length} to my cards</button></div>`;
    document.getElementById('pBack').onclick = () => { view = { name: 'list' }; render(); };
    area().querySelectorAll('[data-h]').forEach(b => b.onclick = () => App.say(main(s.phrases[b.dataset.h][1])));
    area().querySelectorAll('[data-p]').forEach(b => b.onclick = () => Practice.start(main(s.phrases[b.dataset.p][1]), b, document.getElementById('lsc' + b.dataset.p), sc => { Store.addScore(null, sc); Store.markActive(); App.refreshBadges(); }));
    area().querySelectorAll('[data-t]').forEach(b => b.onclick = () => startTest(id, b.dataset.t));
    area().querySelectorAll('[data-l]').forEach(b => b.onclick = () => openLesson(id, +b.dataset.l));
    const pto = document.getElementById('ptOpen'); if (pto) pto.onclick = () => { ReadAloud.stop(); openPattern(id); };
    const tw = document.getElementById('tipWrap'); if (tw) ReadAloud.bar(tw, () => [{ text: s.tip, el: document.getElementById('tipText') }], 'Listen to the tip');
    document.getElementById('addAll').onclick = e => {
      s.phrases.forEach(p => Store.addPhrase({ en: p[0], fr: main(p[1]), say: '', notes: alts(p[1]).length > 1 ? 'Also: ' + alts(p[1]).slice(1).join(' · ') : '', words: [] }));
      Store.markActive(); App.refreshBadges(); App.renderHist(); e.currentTarget.textContent = '✓ Added to your cards'; e.currentTarget.disabled = true;
    };
  }

  // ---------- Tests ----------
  function startTest(id, type) {
    const s = STAGES.find(x => x.id === id);
    const items = shuffle(s.phrases.map((p, k) => k)).slice(0, 10);
    test = { id, type, items, i: 0, scores: [], s };
    view = { name: 'test' }; render(); window.scrollTo(0, 0);
  }

  function header() {
    const t = TESTS.find(x => x.key === test.type);
    return `<div class="thead"><button class="link back" id="tQuit">✕ Stop test</button><span>${t.icon} ${t.name} · ${test.i + 1} / ${test.items.length}</span></div>
      <div class="bar"><i style="width:${Math.round(test.i / test.items.length * 100)}%"></i></div>`;
  }
  function next(score) {
    if (score < PASS_MARK) Lesson.addMistake(test.id, test.items[test.i]);
    test.scores.push(Math.max(0, Math.min(100, Math.round(score))));
    test.i++;
    if (test.i >= test.items.length) finish(); else renderTest();
  }

  function renderTest() {
    const p = test.s.phrases[test.items[test.i]];
    if (test.type === 'speak') speakItem(p);
    else if (test.type === 'write') writeItem(p);
    else listenItem(p);
    const id = test.id;
    document.getElementById('tQuit').onclick = () => { test = null; view = { name: 'stage', id }; render(); };
  }

  function speakItem(p) {
    const hide = test.id >= HIDE_FRENCH_FROM;
    let best = 0, tries = 0, peeked = false;
    area().innerHTML = header() + `<div class="titem">
      <p class="sub">${hide ? 'Say this in French:' : 'Read this aloud in French:'}</p>
      <p class="tq">${esc(p[0])}</p>
      <p class="fr" id="tFr" ${hide ? 'hidden' : ''}>${esc(main(p[1]))}</p>
      ${hide ? '<button class="link" id="tPeek">Peek at the French (this phrase then counts for at most 70%)</button>' : ''}
      <div class="ctrl"><button class="btn red" id="tSay">🎙 Say it</button><button class="btn ghost" id="tHear">▶ Hear it</button></div>
      <div class="score" id="tSc" hidden></div>
      <div class="ctrl"><button class="btn" id="tNext" disabled>Next →</button><span class="sub" id="tTries" style="margin:0">Up to 3 tries; your best counts.</span></div></div>`;
    const cap = () => (peeked ? 70 : 100);
    const peek = () => { peeked = true; const f = document.getElementById('tFr'); if (f) f.hidden = false; const k = document.getElementById('tPeek'); if (k) k.remove(); };
    if (hide) document.getElementById('tPeek').onclick = peek;
    document.getElementById('tHear').onclick = () => { if (hide) peek(); App.say(main(p[1])); };
    document.getElementById('tSay').onclick = e => {
      if (tries >= 3) return;
      Practice.start(main(p[1]), e.currentTarget, document.getElementById('tSc'), sc => {
        tries++; best = Math.max(best, Math.min(cap(), sc));
        document.getElementById('tTries').textContent = `Try ${tries} of 3 · best so far ${best}%`;
        document.getElementById('tNext').disabled = false;
        if (tries >= 3) document.getElementById('tSay').disabled = true;
      });
    };
    document.getElementById('tNext').onclick = () => next(best);
  }

  const ACCENTS = ['é', 'è', 'ê', 'à', 'â', 'ç', 'ù', 'û', 'î', 'ô', 'ë', 'œ', '’'];
  function writeItem(p) {
    const strict = test.id >= STRICT_ACCENTS_FROM;
    area().innerHTML = header() + `<div class="titem">
      <p class="sub">Write this in French${strict ? ' — accents count from this stage' : ' — accents are optional for now'}:</p>
      <p class="tq">${esc(p[0])}</p>
      <textarea id="tIn" rows="2" autocapitalize="sentences" autocomplete="off" spellcheck="false" placeholder="En français…"></textarea>
      <div class="acc">${ACCENTS.map(a => `<button type="button" data-a="${a}">${a}</button>`).join('')}</div>
      <div class="ctrl"><button class="btn" id="tCheck">Check</button></div>
      <div class="score" id="tSc" hidden></div>
      <div class="ctrl"><button class="btn" id="tNext" hidden>Next →</button></div></div>`;
    const box = document.getElementById('tIn'); box.focus();
    area().querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
      const a = b.dataset.a, s0 = box.selectionStart, s1 = box.selectionEnd;
      box.value = box.value.slice(0, s0) + a + box.value.slice(s1); box.focus(); box.selectionStart = box.selectionEnd = s0 + a.length;
    });
    let score = null;
    const check = () => {
      if (score !== null) return;
      const typed = box.value.trim(); if (!typed) { box.focus(); return; }
      let best = { score: -1 };
      for (const a of alts(p[1])) { const r = Practice.compare(a, typed, { strict, exact: true }); if (r.score > best.score) best = Object.assign(r, { a }); }
      score = best.score;
      const el = document.getElementById('tSc'); el.hidden = false;
      const cls = score >= 85 ? 'ok' : score >= 60 ? 'mid' : 'bad';
      el.innerHTML = `<div class="big ${cls}">${score}%</div><div class="words">${best.marks.map(m => `<span class="${m.hit ? 'hit' : 'miss'}">${esc(m.w)}</span>`).join(' ')}</div>
        <div>${score === 100 ? 'Parfait !' : 'Correct answer shown above — underlined words were missing or wrong.'}</div>
        ${alts(p[1]).length > 1 ? `<small>Also accepted: ${alts(p[1]).filter(x => x !== best.a).map(esc).join(' · ')}</small>` : ''}`;
      box.disabled = true; document.getElementById('tCheck').hidden = true;
      const n = document.getElementById('tNext'); n.hidden = false; n.focus();
      App.say(best.a);
    };
    document.getElementById('tCheck').onclick = check;
    box.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (score === null) check(); else next(score); } });
    document.getElementById('tNext').onclick = () => next(score);
  }

  function listenItem(p) {
    const others = shuffle(test.s.phrases.filter(x => x !== p)).slice(0, 3);
    const opts = shuffle([p, ...others]);
    area().innerHTML = header() + `<div class="titem">
      <p class="sub">Listen, then choose what it means.</p>
      <div class="ctrl"><button class="btn" id="tPlay">▶ Play again</button><button class="btn ghost" id="tSlow">🐢 Slowly</button></div>
      <div class="opts">${opts.map((o, k) => `<button class="opt" data-k="${k}">${esc(o[0])}</button>`).join('')}</div>
      <div class="score" id="tSc" hidden></div>
      <div class="ctrl"><button class="btn" id="tNext" hidden>Next →</button></div></div>`;
    const fr = main(p[1]);
    document.getElementById('tPlay').onclick = () => App.say(fr);
    document.getElementById('tSlow').onclick = () => Speech.speak(fr, { rate: 0.6, voice: Store.data.settings.voice });
    App.say(fr);
    let score = null;
    area().querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if (score !== null) return;
      const pick = opts[+b.dataset.k]; score = pick === p ? 100 : 0;
      area().querySelectorAll('.opt').forEach(x => { const o = opts[+x.dataset.k]; if (o === p) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); x.disabled = true; });
      const el = document.getElementById('tSc'); el.hidden = false;
      el.innerHTML = `<div>${score ? '✓ Correct !' : '✗ Not quite.'} You heard: <b>${esc(fr)}</b></div>`;
      document.getElementById('tNext').hidden = false;
    });
    document.getElementById('tNext').onclick = () => next(score);
  }

  function finish() {
    const avg = Math.round(test.scores.reduce((a, b) => a + b, 0) / test.scores.length);
    const id = test.id, type = test.type, t = TESTS.find(x => x.key === type);
    const wasPassed = passed(id), chatsBefore = CHAT_LEVELS.filter(c => chatUnlocked(c.level)).length;
    const r = (P().res[id] ||= {});
    r[type] = Math.max(r[type] || 0, avg);
    Store.save(); App.refreshBadges();
    Game.add(5 + (avg >= PASS_MARK ? 10 : 0), 'test');
    if (type === 'write' && avg === 100) Game.add(0, 'write100');
    if (avg >= PASS_MARK) { Game.sound.done(); Game.confetti(); } else Game.sound.wrong();
    const ok = avg >= PASS_MARK, nowPassed = !wasPassed && passed(id);
    const newChat = CHAT_LEVELS.filter(c => chatUnlocked(c.level)).length > chatsBefore ? CHAT_LEVELS.find(c => c.after === id) : null;
    const left = TESTS.filter(x => (r[x.key] || 0) < PASS_MARK).map(x => x.name.toLowerCase());
    area().innerHTML = `<div class="done">
      <div class="done-ada">${Icon.ada(110, ok ? 'happy' : 'calm', ok ? '#16a35f' : '#2340c8')}</div>
      <h3>${t.name}: ${avg}%</h3>
      <p>${ok ? `Passed! (needed ${PASS_MARK}%)` : `You need ${PASS_MARK}% to pass. Have another go — your best score is kept.`}</p>
      ${nowPassed ? `<p><b>Stage ${id} complete!</b> ${id < STAGES.length ? `Stage ${id + 1} — ${esc(STAGES[id].title)} — is now open.` : 'You have finished the whole path. Bravo !'}</p>` : ''}
      ${!nowPassed && ok && left.length ? `<p class="sub">Still to pass for this stage: ${left.join(', ')}.</p>` : ''}
      ${newChat ? `<p class="unlocknote">💬 <b>${esc(newChat.name)} is unlocked!</b> Open the Chat tab to start talking in French.</p>` : ''}
      <div class="ctrl" style="justify-content:center"><button class="btn" id="fAgain">${ok ? 'Take it again' : 'Try again'}</button><button class="btn ghost" id="fBack">Back to stage</button>${newChat ? '<button class="btn red" id="fChat">Go to chat</button>' : ''}</div></div>`;
    test = null;
    document.getElementById('fAgain').onclick = () => startTest(id, type);
    document.getElementById('fBack').onclick = () => { view = { name: 'stage', id }; render(); };
    if (newChat) document.getElementById('fChat').onclick = () => App.go('chat');
  }

  return { render, passed, openMistakes, openBasics, openPlacement, openGrammar, go: v => { view = v; }, chatUnlocked, currentStage, reset: () => { view = { name: 'list' }; test = null; } };
})();
