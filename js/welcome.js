// Parle — first-visit welcome: meet Ada, pick a daily goal and tu/vous, test the mic, offer the offline downloads.
window.Welcome = (() => {
  const $ = id => document.getElementById(id);
  let step = 0, picks = { goal: 20, formal: 'vous' };

  function maybeShow() {
    const d = Store.data;
    if (d.onboarded) return;
    if (Object.keys(d.days).length || d.phrases.length) { d.onboarded = true; Store.save(); return; } // existing learner
    step = 0; $('welcome').hidden = false; draw();
  }
  function finish() {
    Object.assign(Store.data.settings, { formal: picks.formal }); Game.data().goal = picks.goal;
    Store.data.onboarded = true; Store.save(); Game.refresh();
    $('welcome').hidden = true; App.go('path');
  }

  function draw() {
    const dots = `<div class="wdots">${[0, 1, 2, 3].map(i => `<i class="${i === step ? 'on' : ''}"></i>`).join('')}</div>`;
    const screens = [
      () => `<div class="wada">${Icon.ada(150, 'happy', '#e5383b')}</div>
        <h2>Bonjour ! I'm Ada.</h2><p>I'll take you from your first « bonjour » to real conversations in French — a few minutes a day.</p>
        <button class="btn big white" id="wNext">Let's start</button>`,
      () => `<h2>Your daily goal</h2><p>You can change this any time in Me → Settings.</p>
        <div class="wopts">${[[10, 'Casual', '5 min a day'], [20, 'Regular', '10 min a day'], [30, 'Serious', '15 min a day'], [50, 'Intense', '20+ min a day']].map(o => `<button class="wopt" data-goal="${o[0]}" aria-pressed="${picks.goal === o[0]}"><b>${o[1]}</b><span>${o[2]} · ${o[0]} XP</span></button>`).join('')}</div>
        <button class="btn big white" id="wNext">Continue</button>`,
      () => `<h2>Tu or vous?</h2><p>French has two words for “you”. Which should Parle teach you first?</p>
        <div class="wopts">${[['vous', 'vous — polite', 'For work, strangers and older people. A safe default.'], ['tu', 'tu — casual', 'For friends, family and colleagues you know well.']].map(o => `<button class="wopt" data-formal="${o[0]}" aria-pressed="${picks.formal === o[0]}"><b>${o[1]}</b><span>${o[2]}</span></button>`).join('')}</div>
        <button class="btn big white" id="wNext">Continue</button>`,
      () => `<h2>Get set up</h2><p>Parle listens to you speak. Allow the microphone when your phone asks.</p>
        <div class="wopts"><button class="wopt" id="wMic"><b>Test the microphone</b><span id="wMicOut">Tap, say “hello”, then tap again.</span></button>
        <button class="wopt" id="wPlace"><b>I already know some French</b><span>Take a short placement test and skip ahead.</span></button>
        <button class="wopt" id="wOff"><b>Download for offline use</b><span>Translator, offline microphone and French voice — use Wi-Fi.</span></button></div>
        <button class="btn big white" id="wNext">Start learning</button>`
    ];
    $('welcome').innerHTML = `<div class="win">${dots}${screens[step]()}${step ? '<button class="link wskip" id="wBack">Back</button>' : ''}</div>`;
    $('wNext').onclick = () => { if (step < 3) { step++; draw(); } else finish(); };
    const back = $('wBack'); if (back) back.onclick = () => { step--; draw(); };
    document.querySelectorAll('[data-goal]').forEach(b => b.onclick = () => { picks.goal = +b.dataset.goal; draw(); });
    document.querySelectorAll('[data-formal]').forEach(b => b.onclick = () => { picks.formal = b.dataset.formal; draw(); });
    const mic = $('wMic');
    if (mic) {
      let rec = null;
      mic.onclick = () => {
        const out = $('wMicOut');
        if (rec) { rec.stop(); return; }
        if (!Speech.canListen()) { out.textContent = 'This browser has no microphone support — you can still type everywhere.'; return; }
        out.textContent = 'Listening…';
        rec = Speech.listen(Store.data.settings.accent, {
          onPartial: (f, i) => { out.textContent = (f + ' ' + i).trim() || 'Listening…'; },
          onError: e => { out.textContent = e === 'not-allowed' ? 'Microphone blocked — allow it in your browser settings.' : 'Could not hear you — try again.'; },
          onDone: t => { rec = null; if (t) { out.textContent = `✓ I heard: “${t}”`; Game.sound.right(); } }
        });
      };
    }
    const pl = $('wPlace'); if (pl) pl.onclick = () => { finish(); Path.openPlacement({ mode: 'placement' }); };
    const off = $('wOff');
    if (off) off.onclick = () => { finish(); App.openSettings(); const g = $('grpOffline'); if (g) { g.open = true; setTimeout(() => g.scrollIntoView({ block: 'start' }), 100); } };
  }
  return { maybeShow, show: () => { Store.data.onboarded = false; step = 0; $('welcome').hidden = false; draw(); } };
})();
