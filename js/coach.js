// Parle — daily coach. With a Claude key: a short spoken conversation in simple French with gentle corrections.
// Without a key: three "phrases of the day" to hear, say and add to your cards.
window.Coach = (() => {
  const TOPICS = [
    'Introducing yourself', 'Ordering food at a restaurant', 'Asking for directions', 'Your job and your work day',
    'Weekend plans', 'Shopping at the market', 'At the airport', 'Talking about family', 'The weather',
    'Booking a hotel room', 'At the doctor', 'Hobbies and free time', 'Taking a taxi', 'Making plans with a friend',
    'Talking about Nigeria and home', 'A meeting at work', 'Phoning to make an appointment', 'Your daily routine',
    'Food you like and dislike', 'Travel and holidays', 'Buying a train ticket'
  ];
  const DAILY = [
    ['Good morning, how are you?', 'Bonjour, comment allez-vous ?'], ['My name is…', "Je m'appelle…"],
    ['Nice to meet you.', 'Enchanté.'], ['I am learning French.', "J'apprends le français."],
    ['Can you speak more slowly, please?', 'Pouvez-vous parler plus lentement, s’il vous plaît ?'],
    ['I don’t understand.', 'Je ne comprends pas.'], ['How do you say this in French?', 'Comment dit-on ça en français ?'],
    ['Where is the station?', 'Où est la gare ?'], ['How much is it?', 'C’est combien ?'],
    ['I would like a coffee, please.', 'Je voudrais un café, s’il vous plaît.'], ['The bill, please.', 'L’addition, s’il vous plaît.'],
    ['I work in oil and gas.', 'Je travaille dans le pétrole et le gaz.'], ['I am a geologist.', 'Je suis géologue.'],
    ['I come from Nigeria.', 'Je viens du Nigeria.'], ['What time is it?', 'Quelle heure est-il ?'],
    ['See you tomorrow.', 'À demain.'], ['Have a good day!', 'Bonne journée !'], ['Excuse me.', 'Excusez-moi.'],
    ['I am hungry.', "J'ai faim."], ['I am tired.', 'Je suis fatigué.'], ['It is very hot today.', "Il fait très chaud aujourd'hui."],
    ['Can you help me?', 'Pouvez-vous m’aider ?'], ['Where are the toilets?', 'Où sont les toilettes ?'],
    ['I agree.', "Je suis d'accord."], ['Of course.', 'Bien sûr.'], ['No problem.', 'Pas de problème.'],
    ['I have a meeting at ten.', "J'ai une réunion à dix heures."], ['Let’s go!', 'On y va !'],
    ['What do you do for a living?', 'Qu’est-ce que vous faites dans la vie ?'], ['Thank you very much.', 'Merci beaucoup.']
  ];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const dayNum = () => { const d = new Date(); return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5); };
  const topic = () => TOPICS[dayNum() % TOPICS.length];

  function render() {
    const area = document.getElementById('coachArea'), sub = document.getElementById('coachSub');
    if (Store.data.settings.key && navigator.onLine) renderChat(area, sub);
    else { renderDaily(area, sub); if (Store.data.settings.key) sub.textContent = 'You’re offline, so Camille can’t chat right now. Here are three phrases for today instead.'; }
  }

  // ---------- Free: phrases of the day ----------
  function renderDaily(area, sub) {
    sub.textContent = 'Three useful phrases for today. Add a Claude key in Settings to unlock a real spoken conversation with your coach.';
    const start = (dayNum() * 3) % DAILY.length;
    const picks = [0, 1, 2].map(k => DAILY[(start + k) % DAILY.length]);
    area.innerHTML = picks.map((p, k) => `<div class="flash" style="min-height:0;margin-bottom:12px;text-align:left;place-content:stretch">
        <div class="sub" style="margin:0">${esc(p[0])}</div><div class="a">${esc(p[1])}</div>
        <div class="ctrl" style="margin-top:4px"><button class="btn" data-h="${k}">▶ Hear</button><button class="btn red" data-s="${k}">🎙 Say it</button><button class="btn ghost" data-a="${k}">+ Cards</button></div>
        <div class="score" id="dScore${k}" hidden></div></div>`).join('');
    area.querySelectorAll('[data-h]').forEach(b => b.onclick = () => App.say(picks[b.dataset.h][1]));
    area.querySelectorAll('[data-s]').forEach(b => b.onclick = () => Practice.start(picks[b.dataset.s][1], b, document.getElementById('dScore' + b.dataset.s), s => { Store.addScore(null, s); Store.markActive(); App.refreshBadges(); }));
    area.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const p = picks[b.dataset.a]; Store.addPhrase({ en: p[0], fr: p[1], say: '', notes: '', words: [] }); Store.markActive(); App.refreshBadges(); App.renderHist(); b.textContent = '✓ Added'; b.disabled = true; });
  }

  // ---------- Claude: conversation ----------
  const SYSTEM = () => `You are Camille, a warm, patient French conversation coach from Paris. Your student is an English-speaking geoscientist from Nigeria at beginner level (A1–A2).
Today's topic: "${topic()}". Hold a natural conversation about it in SIMPLE French: one or two short sentences per turn, everyday words, always end with a question so the student keeps talking. Use "${Store.data.settings.formal}" to address the student.
If the student writes in English or seems stuck, help them say it in French. If their French has mistakes, give one gentle correction.
Reply ONLY with JSON: {"fr":"your reply in French","en":"English translation of your reply","fix":"if the student's last message had a mistake: 'Say: <corrected French> — <short reason in English>'; otherwise empty string"}`;

  function cstate() {
    const c = Store.data.coach;
    if (c.date !== Store.today()) { c.date = Store.today(); c.topic = topic(); c.messages = []; Store.save(); }
    return c;
  }

  function renderChat(area, sub) {
    const c = cstate();
    sub.textContent = 'Talk with Camille for a few minutes. Answer in French by voice or typing; English is fine when you are stuck.';
    area.innerHTML = `<span class="topic">Today: ${esc(c.topic)}</span>
      <div class="chat" id="chat"></div>
      <div class="coachin">
        <button class="mic sm" id="cMic" aria-label="Answer by voice in French"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>
        <textarea id="cIn" rows="2" placeholder="Répondez en français…" aria-label="Your reply"></textarea>
        <button class="btn" id="cSend">Send</button>
      </div>
      <div class="ctrl"><button class="link" id="cNew" style="color:var(--mute)">Start today's chat again</button></div>
      <div class="err" id="cErr"></div>`;
    drawChat();
    document.getElementById('cSend').onclick = send;
    document.getElementById('cIn').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
    document.getElementById('cNew').onclick = () => { c.messages = []; Store.save(); renderChat(area, sub); };
    let rec = null;
    document.getElementById('cMic').onclick = e => {
      const btn = e.currentTarget, box = document.getElementById('cIn');
      if (rec) { rec.stop(); return; }
      if (!Speech.canListen()) { document.getElementById('cErr').textContent = 'Voice input is not available in this browser — type instead.'; return; }
      btn.classList.add('on'); box.value = '';
      rec = Speech.listen('fr-FR', {
        onPartial: (f, i, status) => { if (status) box.placeholder = i; else box.value = (f + ' ' + i).trim(); },
        onDone: t => { rec = null; btn.classList.remove('on'); box.placeholder = 'Répondez en français…'; if (t) { box.value = t; send(); } }
      });
    };
    if (!c.messages.length) turn('(Start the conversation: greet me and ask your first question about the topic.)', true);
  }

  function drawChat() {
    const chat = document.getElementById('chat'); if (!chat) return;
    const msgs = cstate().messages;
    chat.innerHTML = msgs.filter(m => !m.hidden).map((m, k) => m.role === 'user'
      ? `<div class="msg u">${esc(m.text)}</div>`
      : `<div class="msg c">${esc(m.fr)}<button class="say1" data-k="${k}" aria-label="Hear this">🔊</button><span class="tr">${esc(m.en)}</span>${m.fix ? `<span class="fix">✏️ ${esc(m.fix)}</span>` : ''}</div>`).join('');
    const vis = msgs.filter(m => !m.hidden);
    chat.querySelectorAll('.say1').forEach(b => b.onclick = () => App.say(vis[b.dataset.k].fr));
    chat.scrollTop = chat.scrollHeight;
  }

  function send() {
    const box = document.getElementById('cIn'); const t = box.value.trim();
    if (!t) return; box.value = ''; turn(t, false);
  }

  let busy = false;
  async function turn(text, hidden) {
    if (busy) return; busy = true;
    const c = cstate(), err = document.getElementById('cErr');
    err.textContent = '';
    c.messages.push({ role: 'user', text, hidden }); Store.save(); drawChat();
    const chat = document.getElementById('chat');
    chat.insertAdjacentHTML('beforeend', '<div class="msg c" id="typing"><span class="spin"></span>Camille is typing…</div>');
    chat.scrollTop = chat.scrollHeight;
    try {
      const api = c.messages.map(m => m.role === 'user' ? { role: 'user', content: m.text } : { role: 'assistant', content: JSON.stringify({ fr: m.fr, en: m.en, fix: m.fix }) });
      const out = Translate.parseJSON(await Translate.claude(SYSTEM(), api, 500));
      const m = { role: 'assistant', fr: String(out.fr || ''), en: String(out.en || ''), fix: String(out.fix || '') };
      c.messages.push(m); Store.save(); if (!hidden) Game.add(2, 'chat'); App.refreshBadges();
      drawChat(); App.say(m.fr);
    } catch (e) {
      c.messages.pop(); Store.save(); drawChat();
      err.textContent = e.status === 401 ? 'Your Claude key was rejected. Check it in Settings.' : 'Camille could not reply: ' + e.message;
    }
    busy = false;
  }

  return { render, DAILY };
})();
