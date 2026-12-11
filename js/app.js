// Parle — main screen: translate, tap-a-word, practise, history, tabs and settings.
window.App = (() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const S = () => Store.data.settings;
  let cur = null, listening = null;

  function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toast.k); toast.k = setTimeout(() => el.classList.remove('show'), 2200); }

  function say(text) {
    return Speech.speak(text, { rate: +S().rate, voice: S().voice }).catch(() => toast('This browser could not play French audio.'));
  }

  // ---------- Result ----------
  function show(p) {
    cur = p;
    const fr = $('fr'); fr.classList.remove('empty');
    fr.innerHTML = p.fr.split(/\s+/).map((w, i) => `<span class="w" data-i="${i}">${esc(w)}</span>`).join(' ');
    $('tapHint').hidden = false; $('wordcard').hidden = true;
    $('say').innerHTML = p.say ? 'Say it like: <b></b>' : ''; if (p.say) $('say').querySelector('b').textContent = p.say;
    $('notes').textContent = p.notes || '';
    $('engTag').textContent = p.engine ? 'via ' + p.engine : '';
    ['play', 'practice', 'copy'].forEach(id => $(id).disabled = false);
    $('score').hidden = true;
  }

  $('fr').addEventListener('click', async e => {
    const w = e.target.closest('.w'); if (!w || !cur) return;
    document.querySelectorAll('#fr .w').forEach(x => x.classList.toggle('sel', x === w));
    const raw = w.textContent.replace(/[.,!?;:«»"“”()]/g, '');
    const card = $('wordcard'); card.hidden = false;
    card.innerHTML = `<div><b></b> <span></span></div><button class="btn ghost" id="wHear">▶</button>`;
    card.querySelector('b').textContent = raw;
    $('wHear').onclick = () => say(raw);
    say(raw);
    const norm = x => Practice.norm(x);
    const hit = (cur.words || []).find(x => x.fr.split(/\s+/).some(y => norm(y) === norm(raw)));
    if (hit) { card.querySelector('span').textContent = '— ' + hit.en + (hit.fr.trim().split(/\s+/).length > 1 ? ` (in “${hit.fr}”)` : ''); return; }
    card.querySelector('span').textContent = '— looking up…';
    try { card.querySelector('span').textContent = '— ' + await Translate.wordMeaning(raw); }
    catch (er) { card.querySelector('span').textContent = navigator.onLine ? '— could not look this up' : '— meaning needs internet (saved phrases from Claude include it)'; }
  });

  async function translate() {
    const text = $('en').value.trim(); $('err').textContent = '';
    if (!text) { $('status').textContent = 'Say or type something first.'; return; }
    $('go').disabled = true;
    const fr = $('fr'); fr.classList.add('empty'); fr.innerHTML = '<span class="spin"></span>Translating…';
    $('say').textContent = ''; $('notes').textContent = ''; $('tapHint').hidden = true; $('wordcard').hidden = true; $('score').hidden = true;
    try {
      const r = await Translate.toFrench(text, S().formal);
      if (!r.fr) throw new Error('empty result');
      const saved = Store.addPhrase({ en: text, fr: r.fr, say: r.say, notes: r.notes, words: r.words });
      saved.engine = r.engine;
      Game.add(1, 'phrase'); refreshBadges(); renderHist();
      show(saved);
      $('status').textContent = 'Saved to your cards. Now tap “Say it in French”.';
      say(r.fr);
    } catch (e) {
      fr.textContent = 'Your French will appear here.'; $('status').textContent = 'Translation didn’t work — see the message below.';
      $('err').textContent = e.status === 401 ? 'Your Claude key was rejected — check Settings.' : (!navigator.onLine && /fetch|network/i.test(e.message)) ? 'You’re offline. Download the offline translator in Settings ⚙ → Offline mode.' : 'Translation failed: ' + e.message;
    }
    $('go').disabled = false;
  }

  // ---------- Mic (English) ----------
  function setMic(on) { $('mic').classList.toggle('on', on); $('mic').setAttribute('aria-label', on ? 'Stop and translate' : 'Start speaking'); }
  $('mic').onclick = () => {
    if (listening) { listening.stop(); $('status').textContent = 'Finishing…'; return; }
    if (!Speech.canListen()) { $('status').textContent = 'Voice input isn’t supported in this browser — type instead (Chrome, Edge or Safari work best).'; return; }
    $('en').value = ''; $('partial').textContent = ''; count(); $('err').textContent = '';
    setMic(true); $('status').textContent = 'Listening… tap again when you finish.';
    listening = Speech.listen(S().accent, {
      onPartial: (f, i) => { $('en').value = f; $('partial').textContent = i; count(); },
      onError: e => { if (e === 'not-allowed' || e === 'service-not-allowed') $('status').textContent = 'Microphone blocked — allow it for this site in your browser settings.'; if (e === 'offline') $('status').textContent = 'The mic needs internet — download the offline packs in Settings ⚙, or type instead.'; },
      onDone: t => {
        listening = null; setMic(false); $('partial').textContent = '';
        if (t) { $('en').value = t; count(); translate(); }
        else if (!/blocked|needs internet/.test($('status').textContent)) $('status').textContent = "I didn't catch anything. Tap the mic and try again.";
      }
    });
  };
  function count() { const v = $('en').value.trim(); $('count').textContent = v ? v.split(/\s+/).length + ' words' : ''; }
  $('en').addEventListener('input', count);
  $('en').addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) translate(); });
  $('go').onclick = translate;
  // Voice-note file → text (on-device Whisper) → translation
  async function fromAudioFile(file) {
    if (!file) return;
    $('err').textContent = ''; $('en').value = ''; count();
    const st = $('status');
    try {
      const text = await Offline.transcribeFile(file, 'en', m => st.textContent = m);
      if (!text) { st.textContent = "I couldn't hear any words in that voice note."; return; }
      $('en').value = text; count(); st.textContent = 'Voice note read — translating…';
      await translate();
    } catch (e) { st.textContent = 'Voice note not read.'; $('err').textContent = e.message; }
  }
  $('upFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; fromAudioFile(f); };
  // A voice note shared to Parle from WhatsApp or Files (installed app) arrives via the service worker.
  (async () => {
    if (!/[?&]shared=1/.test(location.search) || !('caches' in window)) return;
    try {
      const c = await caches.open('parle-share'), r = await c.match('shared-audio');
      history.replaceState(null, '', location.pathname + '#translate');
      if (!r) return;
      const blob = await r.blob(); await c.delete('shared-audio');
      setTimeout(() => { go('translate'); fromAudioFile(blob); }, 300);
    } catch (e) {}
  })();
  $('play').onclick = () => cur && say(cur.fr);
  $('practice').onclick = e => cur && Practice.start(cur.fr, e.currentTarget, $('score'), s => { Store.addScore(cur, s); Store.markActive(); refreshBadges(); });
  $('copy').onclick = async () => { try { await navigator.clipboard.writeText(cur.fr); toast('Copied'); } catch (e) { toast('Copy blocked — select the text instead.'); } };

  // ---------- History ----------
  function renderHist() {
    const ph = Store.data.phrases.slice(0, 15);
    $('list').innerHTML = ph.length ? ph.map(p => `<li><button data-id="${esc(p.id)}"><span class="e">${esc(p.en)}</span><span class="f">${esc(p.fr)}</span></button></li>`).join('')
      : '<li class="none">Nothing yet — your phrases collect here and become flashcards.</li>';
  }
  $('list').onclick = e => {
    const b = e.target.closest('button[data-id]'); if (!b) return;
    const p = Store.data.phrases.find(x => x.id === b.dataset.id); if (!p) return;
    $('en').value = p.en; count(); show(p); say(p.fr); window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  $('clear').onclick = () => { if ($('clear').dataset.sure) { Store.data.phrases = []; Store.save(); renderHist(); refreshBadges(); $('clear').textContent = 'Clear'; delete $('clear').dataset.sure; toast('Phrases and cards cleared'); } else { $('clear').dataset.sure = 1; $('clear').textContent = 'Tap again to delete all cards'; setTimeout(() => { $('clear').textContent = 'Clear'; delete $('clear').dataset.sure; }, 3000); } };

  // ---------- Tabs ----------
  // Four tabs (Learn, Practice, Talk, Me) plus Translate, opened from the floating mic.
  let talkPane = 'chat', lastTab = 'path';
  const ALIAS = { cards: 'practice', chat: 'talk', coach: 'talk', converse: 'talk', progress: 'me', learn: 'path' };
  const views = {
    path: () => Path.render(),
    practice: () => renderPractice(),
    talk: () => renderTalk(),
    me: () => renderMe(),
    translate: () => setTimeout(() => $('en').focus({ preventScroll: true }), 50)
  };
  function go(v) {
    if (v === 'chat' || v === 'coach' || v === 'converse') talkPane = v;
    v = ALIAS[v] || v;
    if (!(v in views)) v = 'path';
    if (v !== 'translate') lastTab = v;
    ReadAloud.stop();
    document.body.classList.remove('focus');
    document.body.classList.toggle('on-translate', v === 'translate');
    document.body.classList.toggle('fab-on', v === 'path' || v === 'me');
    document.querySelectorAll('.view').forEach(x => x.hidden = x.id !== 'v-' + v);
    document.querySelectorAll('.tabs button').forEach(b => { if (b.dataset.v === v) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    views[v] && views[v]();
    window.scrollTo(0, 0);
  }
  const setHash = v => { const h = v === 'path' ? '' : v; if (location.hash.slice(1) !== h) history.replaceState(null, '', h ? '#' + h : location.pathname); };
  document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { if (b.dataset.v === 'path') Path.reset(); setHash(b.dataset.v); go(b.dataset.v); });
  window.addEventListener('hashchange', () => go(location.hash.slice(1)));
  $('trBack').onclick = () => { setHash(lastTab); go(lastTab); };
  $('fab').innerHTML = Icon.mic({ size: 28 });
  // Hide the floating mic while typing, so it never covers a Check or Send button above the keyboard.
  let typingT = null;
  document.addEventListener('focusin', e => { if (e.target.matches('input, textarea, select')) { clearTimeout(typingT); document.body.classList.add('typing'); } });
  document.addEventListener('focusout', () => { typingT = setTimeout(() => document.body.classList.remove('typing'), 150); });
  $('fab').onclick = () => { setHash('translate'); go('translate'); if (Speech.canListen()) $('mic').click(); };
  document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = Icon[el.dataset.icon]({ size: 24 }));
  $('openSettings').innerHTML = Icon.gear({ size: 24 }); $('closeSettings').innerHTML = Icon.close({ size: 22 });

  function renderPractice() {
    const nm = Lesson.mistakes();
    $('practiceTop').innerHTML = `<div class="prow">
      <button class="pcard ${nm ? 'warn' : ''}" id="pFix"><span>${Icon.fix({ size: 26 })}</span><b>Fix my mistakes</b><small>${nm ? nm + ' to practise · +2 XP each' : 'Nothing to fix — bravo!'}</small></button>
      <button class="pcard" id="pBasics"><span class="aa">Aa</span><b>Basics</b><small>Alphabet, sounds and numbers</small></button>
      <button class="pcard" id="pGram" style="grid-column:1/-1"><span class="aa">⚙︎</span><b>How French works</b><small>Gender, verb machine, word order, cognates, past tenses, spoken French</small></button></div>`;
    $('pFix').onclick = () => { if (!nm) { toast('No mistakes to fix right now.'); return; } setHash('path'); go('path'); Path.openMistakes(); };
    $('pBasics').onclick = () => { setHash('path'); go('path'); Path.openBasics('abc'); };
    $('pGram').onclick = () => { setHash('path'); go('path'); Path.openGrammar('gender'); };
    Cards.render();
  }
  function renderTalk() {
    document.querySelectorAll('#talkSeg button').forEach(b => b.setAttribute('aria-selected', b.dataset.talk === talkPane));
    $('talkChat').hidden = talkPane !== 'chat'; $('talkCoach').hidden = talkPane !== 'coach'; $('talkConverse').hidden = talkPane !== 'converse';
    if (talkPane === 'chat') Chat.render(); else if (talkPane === 'coach') Coach.render(); else Converse.render();
  }
  document.querySelectorAll('#talkSeg button').forEach(b => b.onclick = () => { talkPane = b.dataset.talk; renderTalk(); });
  function renderMe() {
    $('meAva').innerHTML = Icon.ada(64, 'happy', '#e5383b');
    const done = STAGES.filter(s => Path.passed(s.id)).length;
    $('meSub').textContent = `Stage ${Path.currentStage()} of ${STAGES.length} · ${done ? done + ' passed · ' : ''}${Game.data().total} XP`;
    Progress.render();
  }

  $('placeMe').onclick = () => { setHash('path'); go('path'); Path.openPlacement({ mode: 'placement' }); };

  // Install prompt (Android Chrome)
  let installEvt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; $('installBtn').hidden = false; });
  $('installBtn').onclick = async () => { if (!installEvt) return; installEvt.prompt(); try { await installEvt.userChoice; } catch (e) {} installEvt = null; $('installBtn').hidden = true; };

  function refreshBadges() {
    $('streakBadge').innerHTML = Icon.flame({ size: 18 }) + '<span>' + Store.streak() + '</span>';
    const n = Cards.due().length, b = $('dueBadge');
    b.hidden = !n; b.textContent = n;
  }

  // ---------- Settings ----------
  function fillVoices() {
    const vs = Speech.voices();
    $('sVoice').innerHTML = vs.length ? vs.map(v => `<option value="${esc(v.name)}">${esc(v.name)} (${esc(v.lang)})</option>`).join('') : '<option value="">Default French voice</option>';
    if (S().voice) $('sVoice').value = S().voice;
  }
  window.addEventListener('voiceschanged', fillVoices);
  function openSettings() {
    const s = S();
    $('sPitch').value = String(s.pitch || 1); $('sGoal').value = String(Game.data().goal); $('sHearts').checked = s.hearts !== false; $('sSound').checked = s.sound !== false; $('sRepeat').checked = s.repeat !== false; $('sAda').checked = s.adaVoice !== false; $('sRemind').value = s.reminder || '20:00';
    $('sEngine').value = s.engine; $('sKey').value = s.key; $('sFormal').value = s.formal; $('sAccent').value = s.accent; $('sRate').value = String(s.rate);
    fillVoices(); $('backupBox').hidden = true; $('settings').hidden = false; Offline.renderPanel();
  }
  $('openSettings').onclick = openSettings;
  $('closeSettings').onclick = () => $('settings').hidden = true;
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('settings').hidden) $('settings').hidden = true; });
  $('settings').onclick = e => { if (e.target.id === 'settings') $('settings').hidden = true; };
  $('saveSettings').onclick = () => {
    Object.assign(S(), { engine: $('sEngine').value, key: $('sKey').value.trim(), formal: $('sFormal').value, accent: $('sAccent').value, voice: $('sVoice').value, rate: +$('sRate').value });
    Object.assign(S(), { pitch: +$('sPitch').value, hearts: $('sHearts').checked, sound: $('sSound').checked, repeat: $('sRepeat').checked, adaVoice: $('sAda').checked, reminder: $('sRemind').value });
    Game.data().goal = +$('sGoal').value; Game.refresh();
    Store.save(); $('settings').hidden = true; toast('Settings saved');
    if (!$('v-talk').hidden) renderTalk();
  };
  $('testVoice').onclick = () => { const keep = S().pitch; S().pitch = +$('sPitch').value; Speech.speak('Bonjour ! Je suis ravi de vous aider à apprendre le français.', { rate: +$('sRate').value, voice: $('sVoice').value }).finally(() => S().pitch = keep); };
  $('addCal').onclick = () => {
    const t = $('sRemind').value || '20:00', [h, m] = t.split(':'), d = Store.today().replace(/-/g, '');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Parle//FR', 'BEGIN:VEVENT', 'UID:parle-daily@parle', 'DTSTAMP:' + d + 'T000000',
      'DTSTART:' + d + 'T' + h + m + '00', 'DURATION:PT10M', 'RRULE:FREQ=DAILY', 'SUMMARY:Parle — French practice 🇫🇷', 'DESCRIPTION:Time for your French! https://iyanufemi.github.io/French-learning/',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Votre leçon de français vous attend !', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'parle-reminder.ics';
    document.body.appendChild(a); a.click(); a.remove();
    S().reminder = t; Store.save(); toast('Open the downloaded file to add the reminder to your calendar');
  };
  $('exportData').onclick = async () => { const t = Store.exportText(); const box = $('backupBox'); box.hidden = false; box.value = t; box.select(); try { await navigator.clipboard.writeText(t); toast('Backup copied — paste it somewhere safe'); } catch (e) { toast('Select the text below and copy it'); } };
  $('importData').onclick = () => {
    const box = $('backupBox');
    if (box.hidden || !box.value.trim()) { box.hidden = false; box.value = ''; box.placeholder = 'Paste your backup here, then tap “Paste backup” again'; box.focus(); return; }
    try { Store.importText(box.value.trim()); toast('Backup restored'); $('settings').hidden = true; renderHist(); refreshBadges(); } catch (e) { toast('That backup could not be read'); }
  };
  $('resetData').onclick = e => { const b = e.currentTarget; if (b.dataset.sure) { Store.reset(); renderHist(); refreshBadges(); toast('Everything reset'); $('settings').hidden = true; delete b.dataset.sure; b.textContent = 'Reset everything'; } else { b.dataset.sure = 1; b.textContent = 'Tap again to confirm'; } };

  // ---------- Start ----------
  if (!Speech.canListen()) { $('status').textContent = 'Type your English, then tap Translate. (Voice works in Chrome, Edge and Safari.)'; }
  Game.applyFreezes(); renderHist(); refreshBadges(); Game.refresh(); go(location.hash.slice(1)); Offline.badge(); Game.nudge(); Game.checkBadges();
  $('xpRing').onclick = () => { Path.reset(); App.go('path'); };
  Welcome.maybeShow();
  if (window.__splashDone) window.__splashDone();
  window.addEventListener('online', () => { if (!$('v-talk').hidden) renderTalk(); });
  window.addEventListener('offline', () => { if (!$('v-talk').hidden) renderTalk(); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

  return { say, refreshBadges, renderHist, toast, openSettings, go: v => { setHash(ALIAS[v] || v); go(v); } };
})();
