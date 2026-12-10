// Parle — Read aloud: Ada reads explanations in English and the French examples in a French voice,
// highlighting each part as she goes. Listen-and-repeat (on by default) pauses after each French example
// for you to say it back — tap the mic during the pause to get a score.
window.ReadAloud = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const S = () => Store.data.settings;
  let token = 0, ui = null, paused = false, resumeFn = null, speedF = 1;

  // "« vous » is polite" → [{lang:'fr', t:'vous'}, {lang:'en', t:'is polite'}]
  function parse(text) {
    const out = [], re = /«\s*([^»]+?)\s*»/g; let last = 0, m;
    while ((m = re.exec(text))) {
      const before = text.slice(last, m.index).trim(); if (before) out.push({ lang: 'en', t: before });
      out.push({ lang: 'fr', t: m[1] }); last = re.lastIndex;
    }
    const rest = text.slice(last).trim(); if (rest) out.push({ lang: 'en', t: rest });
    out.forEach(p => { if (p.lang === 'en') p.t = p.t.replace(/^[\s.,;:—–-]+/, ''); });
    return out.filter(p => /[\p{L}\d]/u.test(p.t));
  }
  const repeatOn = () => S().repeat !== false;
  const say = p => Speech.speak(p.t, p.lang === 'fr' ? { rate: (+S().rate || 0.85) * speedF, voice: S().voice } : { lang: 'en-GB', rate: speedF }).catch(() => {});
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function holdIfPaused(my) { while (paused && my === token) await new Promise(r => (resumeFn = r)); }

  // segs: [{ text | parts, el, repeat }] — repeat: pause after it for the learner to say the French.
  async function play(segs, from = 0) {
    const my = ++token; paused = false; setState('playing');
    for (let i = from; i < segs.length; i++) {
      if (my !== token) return;
      const s = segs[i], parts = s.parts || parse(s.text || '');
      mark(s.el); ui && (ui.cur = i);
      for (const p of parts) { await holdIfPaused(my); if (my !== token) return; await say(p); }
      const fr = s.repeatText || parts.filter(p => p.lang === 'fr').map(p => p.t).join(' ');
      if (s.repeat && repeatOn() && fr) await yourTurn(fr, my, s.el);
      await wait(250);
    }
    if (my === token) { mark(null); setState('idle'); }
  }

  // Listen-and-repeat pause: a short countdown; tap the mic to be scored.
  function yourTurn(fr, my, near) {
    return new Promise(resolve => {
      if (!ui) return resolve();
      const words = fr.split(/\s+/).length, ms = Math.min(7000, Math.max(2600, 1400 + words * 650));
      const box = ui.el.querySelector('.ra-turn') || document.querySelector('.ra-turn');
      // Show "Your turn" right above the text being read, not up in the bar.
      if (near && near.isConnected && near.parentNode) { near.parentNode.insertBefore(box, near); box.classList.add('ra-near'); }
      box.hidden = false;
      box.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      box.innerHTML = `<span><b>Your turn</b> — say « ${esc(fr)} »</span><button class="ra-mic" aria-label="Score my French">${Icon.mic({ size: 18 })}</button><i class="ra-count" style="animation-duration:${ms}ms"></i><div class="score" hidden></div>`;
      let done = false, scoring = false;
      const home = () => { box.hidden = true; box.classList.remove('ra-near'); if (ui && ui.el.isConnected && box.parentNode !== ui.el) ui.el.appendChild(box); };
      const finish = () => { if (done) return; done = true; setTimeout(() => { home(); resolve(); }, scoring ? 1600 : 0); };
      const t = setTimeout(() => { if (!scoring) finish(); }, ms);
      box.querySelector('.ra-mic').onclick = e => {
        scoring = true; clearTimeout(t); box.querySelector('.ra-count').style.animationPlayState = 'paused';
        Practice.start(fr, e.currentTarget, box.querySelector('.score'), () => finish());
      };
      const stopper = setInterval(() => { if (my !== token) { clearInterval(stopper); clearTimeout(t); done = true; home(); resolve(); } else if (done) clearInterval(stopper); }, 200);
    });
  }

  function mark(el) {
    document.querySelectorAll('.ra-on').forEach(x => x.classList.remove('ra-on'));
    if (el) { el.classList.add('ra-on'); el.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  }
  function setState(st) {
    if (!ui) return;
    ui.el.dataset.state = st;
    ui.el.querySelector('.ra-play').innerHTML = st === 'playing' && !paused ? `${pauseIcon()} Pause` : `${Icon.play({ size: 16 })} ${st === 'idle' ? 'Listen' : 'Resume'}`;
  }
  const pauseIcon = () => '<svg class="ic" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';

  function stop() { token++; paused = false; if (resumeFn) resumeFn(); try { speechSynthesis.cancel(); } catch (e) {} mark(null); document.querySelectorAll('.ra-turn').forEach(t => { t.hidden = true; t.classList.remove('ra-near'); if (ui && ui.el.isConnected && t.parentNode !== ui.el && ui.el.contains(t) === false && t.dataset.home === '1') ui.el.appendChild(t); }); if (ui) setState('idle'); }

  // Adds the Listen bar at the top of `container`. getSegs() builds the segments when playback starts.
  function bar(container, getSegs, label = 'Listen to this') {
    stop();
    const el = document.createElement('div'); el.className = 'ra-bar'; el.dataset.state = 'idle';
    el.innerHTML = `<div class="ra-row"><button class="btn ra-play">${Icon.play({ size: 16 })} Listen</button>
      <button class="btn ghost ra-stop" aria-label="Stop">■</button>
      <button class="chipbtn ra-rep" aria-pressed="${repeatOn()}" title="Pause after each French example so you can repeat it">Repeat ${repeatOn() ? 'on' : 'off'}</button>
      <button class="chipbtn ra-spd" title="Reading speed">${speedF === 1 ? '1×' : '0.8×'}</button><span class="ra-lab">${esc(label)}</span></div>
      <div class="ra-turn" data-home="1" hidden></div>`;
    container.prepend(el);
    ui = { el, segs: null, cur: 0 };
    const me = ui;
    el.querySelector('.ra-play').onclick = () => {
      if (el.dataset.state === 'idle') { me.segs = getSegs(); bindJumps(me); play(me.segs, 0); }
      else if (!paused) { paused = true; try { speechSynthesis.cancel(); } catch (e) {} setState('paused'); }
      else { paused = false; setState('playing'); if (resumeFn) { const r = resumeFn; resumeFn = null; r(); } }
    };
    el.querySelector('.ra-stop').onclick = stop;
    el.querySelector('.ra-rep').onclick = e => { S().repeat = !repeatOn(); Store.save(); e.currentTarget.setAttribute('aria-pressed', repeatOn()); e.currentTarget.textContent = 'Repeat ' + (repeatOn() ? 'on' : 'off'); };
    el.querySelector('.ra-spd').onclick = e => { speedF = speedF === 1 ? 0.8 : 1; e.currentTarget.textContent = speedF === 1 ? '1×' : '0.8×'; };
    return el;
  }
  // While reading, tapping a highlighted block jumps the reading there.
  function bindJumps(me) {
    me.segs.forEach((s, i) => { if (s.el && !s.el.dataset.raJump) { s.el.dataset.raJump = 1; s.el.addEventListener('click', e => { if (me.el.dataset.state !== 'idle' && ui === me && !e.target.closest('button,select,input')) play(me.segs, i); }); } });
  }

  return { bar, play, stop, parse };
})();
