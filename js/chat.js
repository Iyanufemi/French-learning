// Parle — French chat, unlocked by the learning path.
// With a Claude key and internet: open conversation (free chat or role-play scenes) at your chat level.
// Otherwise: the scripted bot, which follows the scenes in scenes.js and checks your answers by keywords.
window.Chat = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const area = () => document.getElementById('chatArea');
  const RATE = { 1: 0.75, 2: 0.9, 3: 1, 4: 1 };
  const ACKS = ['Très bien !', "D'accord !", 'Super !', 'Parfait !', 'Ah, intéressant !', 'Merci !'];
  const ENGLISH = ['the', 'is', 'i', 'you', 'my', 'and', 'what', 'yes', 'please', 'have', 'want', 'would', 'like', 'am', 'are', 'it', 'to', 'of', 'thank', 'thanks', 'name'];
  let s = null; // current session {level, mode:'claude'|'script', scene, step, misses, solo, msgs:[]}

  const claudeReady = () => !!Store.data.settings.key && navigator.onLine;
  const levels = () => CHAT_LEVELS.filter(c => Path.chatUnlocked(c.level)).map(c => c.level);
  const tokens = t => {
    const raw = t.toLowerCase().replace(/[’`]/g, "'").split(/\s+/);
    const out = new Set();
    for (const w of raw) { out.add(Practice.norm(w)); for (const part of w.split("'")) out.add(Practice.norm(part)); }
    out.delete(''); return out;
  };

  function render() {
    if (s) return drawSession();
    const open = levels();
    const sub = document.getElementById('chatSub');
    if (!open.length) {
      const c = CHAT_LEVELS[0], cur = Path.currentStage();
      sub.textContent = 'Chat in French with a partner who answers back. It opens once you have passed enough of your learning path.';
      area().innerHTML = `<div class="done"><div class="big">🔒</div><p><b>Pass stage ${c.after} to open chat level 1.</b></p>
        <p class="sub">You're on stage ${cur} of ${STAGES.length}. ${c.after - cur + 1} stage${c.after - cur + 1 === 1 ? '' : 's'} to go.</p>
        <div class="bar" style="max-width:320px;margin:0 auto 14px"><i style="width:${Math.round((cur - 1) / c.after * 100)}%"></i></div>
        <button class="btn" id="goPath">Go to my path</button></div>` + levelList();
      document.getElementById('goPath').onclick = () => App.go('path');
      return;
    }
    const lvl = Math.max(...open);
    sub.textContent = claudeReady() ? 'Talk freely with Claude, or pick a scene to role-play.' : (Store.data.settings.key ? 'You’re offline, so the scripted partner is on. Free chat with Claude returns when you’re back online.' : 'Scripted partner — add a Claude key in Settings ⚙ for free conversation.');
    area().innerHTML = `<div class="lvls">${CHAT_LEVELS.map(c => `<button class="lvl" data-l="${c.level}" ${open.includes(c.level) ? '' : 'disabled'} aria-pressed="${c.level === (Chat.pick || lvl)}">${open.includes(c.level) ? '💬' : '🔒'} Level ${c.level}</button>`).join('')}</div>
      <p class="sub" id="lvlDesc"></p>
      ${claudeReady() ? '<button class="scene free" id="freeChat"><b>🗨 Free chat</b><small>Talk about anything — your partner keeps to your level.</small></button>' : ''}
      <div class="scenes" id="sceneList"></div>` + levelList(true);
    const draw = () => {
      const L = Chat.pick || lvl, c = CHAT_LEVELS.find(x => x.level === L);
      document.getElementById('lvlDesc').textContent = c.desc;
      area().querySelectorAll('.lvl').forEach(b => b.setAttribute('aria-pressed', +b.dataset.l === L));
      document.getElementById('sceneList').innerHTML = SCENES.filter(x => x.level <= L).map(x => `<button class="scene" data-id="${x.id}"><b>${esc(x.title)}</b><small>${esc(x.en)} · level ${x.level}</small></button>`).join('');
      area().querySelectorAll('.scene[data-id]').forEach(b => b.onclick = () => start(L, SCENES.find(x => x.id === b.dataset.id)));
    };
    area().querySelectorAll('.lvl').forEach(b => b.onclick = () => { Chat.pick = +b.dataset.l; draw(); });
    const f = document.getElementById('freeChat'); if (f) f.onclick = () => start(Chat.pick || lvl, null);
    draw();
  }

  function levelList(compact) {
    if (compact) {
      const locked = CHAT_LEVELS.filter(c => !Path.chatUnlocked(c.level));
      return locked.length ? `<p class="sub" style="margin-top:16px">${locked.map(c => `🔒 ${esc(c.name)} opens after stage ${c.after}.`).join(' ')}</p>` : '';
    }
    return `<ul class="lvlinfo">${CHAT_LEVELS.map(c => `<li><b>🔒 ${esc(c.name)}</b> — after stage ${c.after}<small>${esc(c.desc)}</small></li>`).join('')}</ul>`;
  }

  // ---------- Session ----------
  function start(level, scene) {
    s = { level, scene, mode: claudeReady() ? 'claude' : 'script', step: 0, misses: 0, solo: 0, msgs: [], api: [] };
    if (!scene && s.mode !== 'claude') return;
    drawSession();
    if (s.mode === 'script') botSay(scene.steps[0].bot, scene.steps[0].en);
    else claudeTurn('(Start the conversation now with your first line, in character.)', true);
  }

  function drawSession() {
    const title = s.scene ? s.scene.title : 'Free chat';
    area().innerHTML = `<div class="thead"><button class="link back" id="cEnd">← End chat</button><span>Level ${s.level} · ${esc(title)}${s.mode === 'script' ? ' · scripted' : ''}</span></div>
      <div class="chat" id="cLog"></div>
      <div class="coachin">
        <button class="mic sm" id="cMic2" aria-label="Answer by voice"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>
        <textarea id="cIn2" rows="2" placeholder="Répondez en français…" aria-label="Your reply"></textarea>
        <button class="btn" id="cSend2">Send</button>
      </div>
      <div class="ctrl">${s.mode === 'script' ? '<button class="btn ghost" id="cHint">💡 Hint</button>' : ''}<span class="err" id="cErr2" style="margin:0"></span></div>`;
    drawLog();
    document.getElementById('cEnd').onclick = () => { Speech.stop(); s = null; render(); };
    document.getElementById('cSend2').onclick = send;
    const box = document.getElementById('cIn2');
    box.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
    const h = document.getElementById('cHint');
    if (h) h.onclick = () => { const st = s.scene.steps[s.step]; if (st) { s.usedHint = true; addNote('💡 You could say: ' + st.hint); } };
    let rec = null;
    document.getElementById('cMic2').onclick = e => {
      const btn = e.currentTarget;
      if (rec) { rec.stop(); return; }
      if (!Speech.canListen()) { document.getElementById('cErr2').textContent = 'Voice input isn’t available here — type instead.'; return; }
      btn.classList.add('on'); box.value = '';
      rec = Speech.listen('fr-FR', {
        onPartial: (f, i, status) => { if (status) box.placeholder = i; else box.value = (f + ' ' + i).trim(); },
        onError: er => { if (er === 'offline') document.getElementById('cErr2').textContent = 'The mic needs internet or the offline microphone — type instead.'; },
        onDone: t => { rec = null; btn.classList.remove('on'); box.placeholder = 'Répondez en français…'; if (t) { box.value = t; send(); } }
      });
    };
  }

  function drawLog() {
    const log = document.getElementById('cLog'); if (!log) return;
    log.innerHTML = s.msgs.map((m, k) => {
      if (m.who === 'me') return `<div class="msg u">${esc(m.text)}</div>`;
      if (m.who === 'note') return `<div class="msg n">${esc(m.text)}</div>`;
      const showEn = s.level === 1 || m.open;
      return `<div class="msg c">${esc(m.fr)}<button class="say1" data-k="${k}" aria-label="Hear this">🔊</button>
        ${showEn ? `<span class="tr">${esc(m.en)}</span>` : `<button class="tr link" data-en="${k}">${s.level === 2 ? 'Tap for English' : 'Show English'}</button>`}
        ${m.fix ? `<span class="fix">✏️ ${esc(m.fix)}</span>` : ''}</div>`;
    }).join('');
    log.querySelectorAll('.say1').forEach(b => b.onclick = () => Speech.speak(s.msgs[b.dataset.k].fr, { rate: RATE[s.level], voice: Store.data.settings.voice }));
    log.querySelectorAll('[data-en]').forEach(b => b.onclick = () => { s.msgs[b.dataset.en].open = true; drawLog(); });
    log.scrollTop = log.scrollHeight;
  }
  function addNote(t) { s.msgs.push({ who: 'note', text: t }); drawLog(); }
  function botSay(fr, en, fix) {
    s.msgs.push({ who: 'bot', fr, en, fix }); drawLog();
    Speech.speak(fr, { rate: RATE[s.level], voice: Store.data.settings.voice }).catch(() => {});
  }

  function send() {
    const box = document.getElementById('cIn2'); const t = box.value.trim();
    if (!t || !s) return; box.value = '';
    s.msgs.push({ who: 'me', text: t }); drawLog(); Game.add(2, 'chat'); App.refreshBadges();
    if (s.mode === 'script') scriptReply(t); else claudeTurn(t, false);
  }

  // ---------- Scripted partner ----------
  function scriptReply(t) {
    const st = s.scene.steps[s.step]; if (!st) return;
    const tk = tokens(t);
    const eng = ENGLISH.filter(w => tk.has(w)).length;
    const hit = st.keys.some(k => tk.has(k));
    if (!hit && eng >= 2) { s.usedHint = true; setTimeout(() => { botSay('En français, s’il vous plaît !', 'In French, please!'); addNote('💡 Try: ' + st.hint); }, 400); return; }
    if (!hit && s.misses === 0) { s.misses = 1; s.usedHint = true; setTimeout(() => { botSay("Pardon ? Je n'ai pas bien compris.", "Sorry? I didn't quite understand."); addNote('💡 Try: ' + st.hint); }, 400); return; }
    if (hit && !s.usedHint) s.solo++;
    s.misses = 0; s.usedHint = false; s.step++;
    const ack = ACKS[Math.floor(Math.random() * ACKS.length)];
    setTimeout(() => {
      const nx = s.scene.steps[s.step];
      if (nx) botSay((/^(très bien|d'accord|super|parfait|merci)/i.test(nx.bot) ? '' : ack + ' ') + nx.bot, nx.en);
      else { Game.add(5, 'scene'); Game.sound.done(); Game.confetti(); botSay(s.scene.end[0], s.scene.end[1]); addNote(`🎉 Scene finished! You answered ${s.solo} of ${s.scene.steps.length} without help.`); }
    }, 500);
  }

  // ---------- Claude partner ----------
  function system() {
    const lvl = {
      1: 'Use ONLY very simple A1 French: present tense, sentences under 10 words, everyday words about greetings, yourself, numbers, family, daily routine, time, food and shopping.',
      2: 'Use simple A2 French: present, passé composé and futur proche; topics such as town, travel, work, the past and plans. Sentences under 15 words.',
      3: 'Use natural but clear A2–B1 French at normal speed; opinions, health, problems, phone calls and work. You may use more varied vocabulary.',
      4: 'Use natural B1 French: all tenses including imparfait, conditional and subjunctive, pronouns y/en, relative clauses, linking words. Professional topics are welcome (meetings, projects, negotiations), as are stories and debates.'
    }[s.level];
    const role = s.scene ? `Role-play: you are ${s.scene.role}. The scene is "${s.scene.title}" (${s.scene.en}). Stay in character and keep the scene moving.` : 'Have a friendly free conversation. Choose an easy everyday topic and follow the student’s interests.';
    return `You are a French conversation partner for an English-speaking geoscientist from Nigeria who is learning French. ${role}
${lvl} Use "${Store.data.settings.formal}" unless the scene clearly needs "tu". One or two sentences per turn, and usually end with a question.
If the student writes English, answer in French and help them say it in French. If their French has a mistake, give ONE short correction.
Reply ONLY with JSON: {"fr":"your reply in French","en":"English translation","fix":"'Say: <corrected French> — <short reason in English>' if the student's last message had a mistake, otherwise empty"}`;
  }
  let busy = false;
  async function claudeTurn(text, hidden) {
    if (busy) return; busy = true;
    const err = document.getElementById('cErr2'); if (err) err.textContent = '';
    s.api.push({ role: 'user', content: text });
    const log = document.getElementById('cLog');
    log.insertAdjacentHTML('beforeend', '<div class="msg c" id="typing"><span class="spin"></span>…</div>'); log.scrollTop = log.scrollHeight;
    try {
      const out = Translate.parseJSON(await Translate.claude(system(), s.api, 500));
      s.api.push({ role: 'assistant', content: JSON.stringify(out) });
      botSay(String(out.fr || ''), String(out.en || ''), String(out.fix || ''));
    } catch (e) {
      s.api.pop(); const t = document.getElementById('typing'); if (t) t.remove();
      if (!hidden) { s.msgs.pop(); drawLog(); document.getElementById('cIn2').value = text; }
      if (err) err.textContent = e.status === 401 ? 'Your Claude key was rejected — check Settings.' : 'No reply: ' + e.message;
      if (hidden && s.scene) { s.mode = 'script'; busy = false; drawSession(); addNote('Claude is not answering, so the scripted partner has taken over.'); botSay(s.scene.steps[0].bot, s.scene.steps[0].en); return; }
    }
    busy = false;
  }

  return { render, pick: 0, ACKS };
})();
