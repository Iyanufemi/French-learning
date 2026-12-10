// Parle — a small drill runner for generated exercises (pattern lessons and grammar quizzes).
// Item: { prompt, kind: 'choose'|'build'|'type', answer, alts?, options? (choose), extra? (build distractors), say? (French to play first), explain? }
window.Drill = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const words = t => t.replace(/[.,!?;:«»]/g, ' ').split(/\s+/).filter(Boolean);
  const same = (a, b) => Practice.compare(a, b, { exact: true }).score === 100 && words(a).length === words(b).length;

  // run({title, items, onFinish(right,total)}, container, exit)
  function run(cfg, box, exit) {
    let i = 0, right = 0;
    const items = cfg.items;
    const draw = () => {
      const it = items[i];
      if (!it) { cfg.onFinish && cfg.onFinish(right, items.length); return; }
      box.innerHTML = `<div class="lhead"><button class="link back" id="dQuit" aria-label="Quit">${Icon.close({ size: 22 })}</button><div class="bar lbar"><i style="width:${Math.round(i / items.length * 100)}%"></i></div><span class="hearts" style="color:var(--blue)">${i + 1}/${items.length}</span></div>
        <div class="lbody"><p class="sub">${esc(cfg.title || '')}</p><div class="ask">${Icon.ada(58)}<div class="bubble">${esc(it.prompt)}</div></div>${it.say ? '<div class="ctrl" style="margin-top:0"><button class="btn ghost" id="dPlay">▶ Hear it</button></div>' : ''}<div id="dZone"></div></div><div class="lfoot" id="dFoot"></div>`;
      document.getElementById('dQuit').onclick = () => exit();
      if (it.say) { document.getElementById('dPlay').onclick = () => App.say(it.say); App.say(it.say); }
      const zone = document.getElementById('dZone'), foot = document.getElementById('dFoot');
      foot.innerHTML = '<button class="btn big" id="dCheck" disabled>Check</button>';
      const chk = document.getElementById('dCheck');
      const done = (ok, given) => {
        if (ok) { right++; Game.right(); } else Game.wrong();
        foot.innerHTML = `<div class="fb ${ok ? 'good' : 'bad'}"><b>${ok ? ['Bravo !', 'Exactement !', 'Parfait !'][Math.random() * 3 | 0] : 'Pas tout à fait…'}</b>
          ${ok ? '' : `<div class="lans">Answer: <b>${esc(it.answer)}</b> <button class="link" id="dHear">▶</button></div>`}${it.explain ? `<span class="explain">${esc(it.explain)}</span>` : ''}
          <button class="btn big" id="dNext">Continue</button></div>`;
        const h = document.getElementById('dHear'); if (h) h.onclick = () => App.say(it.answer);
        if (ok && /[a-zà-ÿ]/i.test(it.answer)) App.say(it.answer);
        const n = document.getElementById('dNext'); n.focus(); n.onclick = () => { i++; draw(); };
      };
      if (it.kind === 'choose') {
        const opts = shuffle([...new Set([it.answer, ...it.options])]);
        zone.innerHTML = `<div class="opts">${opts.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}</div>`;
        let c = null;
        zone.querySelectorAll('.opt').forEach(o => o.onclick = () => { c = +o.dataset.k; zone.querySelectorAll('.opt').forEach(x => x.classList.toggle('sel', x === o)); chk.disabled = false; });
        chk.onclick = () => { const ok = opts[c] === it.answer; zone.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (opts[+x.dataset.k] === it.answer) x.classList.add('right'); else if (+x.dataset.k === c) x.classList.add('wrong'); }); done(ok, opts[c]); };
      } else if (it.kind === 'build') {
        const ans = words(it.answer), bank = shuffle([...ans, ...(it.extra || [])]).map((w, id) => ({ w, id })), picked = [];
        zone.innerHTML = '<div class="answer" id="dAns"></div><div class="bank" id="dBank"></div>';
        const redraw = () => {
          document.getElementById('dAns').innerHTML = picked.map(x => `<button class="tile" data-id="${x.id}">${esc(x.w)}</button>`).join('');
          document.getElementById('dBank').innerHTML = bank.map(x => `<button class="tile ${picked.includes(x) ? 'used' : ''}" data-id="${x.id}" ${picked.includes(x) ? 'disabled' : ''}>${esc(x.w)}</button>`).join('');
          zone.querySelectorAll('#dAns .tile').forEach(t => t.onclick = () => { picked.splice(picked.findIndex(x => x.id === +t.dataset.id), 1); redraw(); });
          zone.querySelectorAll('#dBank .tile').forEach(t => t.onclick = () => { picked.push(bank.find(x => x.id === +t.dataset.id)); Game.sound.pop(); redraw(); });
          chk.disabled = !picked.length;
        };
        redraw();
        chk.onclick = () => { const g = picked.map(x => x.w).join(' '); zone.querySelectorAll('.tile').forEach(t => t.disabled = true); done([it.answer, ...(it.alts || [])].some(a => same(a, g)), g); };
      } else {
        zone.innerHTML = `<textarea id="dIn" rows="2" autocomplete="off" spellcheck="false" placeholder="En français…"></textarea>
          <div class="acc">${['é', 'è', 'ê', 'à', 'â', 'ç', 'ù', 'î', 'ô', 'œ', '’'].map(a => `<button type="button" data-a="${a}">${a}</button>`).join('')}</div>`;
        const inp = document.getElementById('dIn'); inp.focus();
        zone.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const s0 = inp.selectionStart; inp.value = inp.value.slice(0, s0) + b.dataset.a + inp.value.slice(inp.selectionEnd); inp.focus(); inp.selectionStart = inp.selectionEnd = s0 + 1; chk.disabled = false; });
        inp.addEventListener('input', () => chk.disabled = !inp.value.trim());
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const n = document.getElementById('dNext'); if (n) n.click(); else if (!chk.disabled) chk.click(); } });
        chk.onclick = () => { const g = inp.value.trim(); inp.disabled = true; done([it.answer, ...(it.alts || [])].some(a => same(a, g)), g); };
      }
    };
    draw();
  }
  return { run, shuffle };
})();
