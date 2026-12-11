// Parle — Basics: the French alphabet, how letters combine into sounds and words, and numbers.
window.Basics = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const say = (t, rate) => Speech.speak(t, { rate: rate || +Store.data.settings.rate || 0.85, voice: Store.data.settings.voice }).catch(() => {});
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- Alphabet ----------
  // [letter, French name (spoken), English sound guide]
  const ABC = [
    ['A', 'a', 'ah'], ['B', 'bé', 'bay'], ['C', 'cé', 'say'], ['D', 'dé', 'day'], ['E', 'e', 'uh'], ['F', 'effe', 'eff'], ['G', 'gé', 'zhay'],
    ['H', 'ache', 'ash'], ['I', 'i', 'ee'], ['J', 'ji', 'zhee'], ['K', 'ka', 'kah'], ['L', 'elle', 'el'], ['M', 'emme', 'em'], ['N', 'enne', 'en'],
    ['O', 'o', 'oh'], ['P', 'pé', 'pay'], ['Q', 'cu', 'kü — “ee” with rounded lips'], ['R', 'erre', 'air (from the throat)'], ['S', 'esse', 'ess'],
    ['T', 'té', 'tay'], ['U', 'u', 'ü — say “ee”, round your lips'], ['V', 'vé', 'vay'], ['W', 'double vé', 'doo-bluh-vay'], ['X', 'ixe', 'eeks'],
    ['Y', 'i grec', 'ee-grek'], ['Z', 'zède', 'zed']
  ];
  const ACCENTS = [
    ['é', 'e accent aigu', 'ay — café'], ['è', 'e accent grave', 'eh — mère'], ['ê', 'e accent circonflexe', 'eh — fête'], ['ë', 'e tréma', 'said separately — Noël'],
    ['à', 'a accent grave', 'ah — à demain'], ['ç', 'c cédille', 's — français'], ['ô', 'o accent circonflexe', 'oh — hôtel'], ['œ', 'o e collés', 'uh — sœur']
  ];
  const letterName = ch => {
    const l = ch.toLowerCase();
    const acc = ACCENTS.find(a => a[0] === l); if (acc) return acc[1];
    const a = ABC.find(x => x[0].toLowerCase() === l.normalize('NFD').replace(/[̀-ͯ]/g, '')); return a ? a[1] : (l === '-' ? 'tiret' : l === "'" || l === '’' ? 'apostrophe' : '');
  };
  // Spell a word the French way: doubled letters are read "deux L".
  function spell(word) {
    const out = [], w = word.trim();
    for (let i = 0; i < w.length; i++) {
      const c = w[i]; if (c === ' ') { out.push({ c: '␣', n: 'espace' }); continue; }
      if (w[i + 1] && w[i + 1].toLowerCase() === c.toLowerCase() && /[a-z]/i.test(c)) { out.push({ c: c + c, n: 'deux ' + letterName(c) }); i++; continue; }
      const n = letterName(c); if (n) out.push({ c, n });
    }
    return out;
  }

  // ---------- Sounds: letters → sounds → words ----------
  const VOW = 'aeiouyàâäéèêëîïôöùûüœ';
  const isV = c => !!c && VOW.includes(c);
  // A rough reading guide (French has exceptions): splits a word into sound chunks.
  function chunks(word) {
    const w = word.toLowerCase().replace(/[’']/g, "'");
    const out = []; let i = 0;
    const nasalOK = j => !isV(w[j]) && w[j] !== 'n' && w[j] !== 'm';
    const add = (t, s, silent) => out.push({ t, s, silent: !!silent });
    while (i < w.length) {
      const r = w.slice(i), end = k => i + k >= w.length || /[\s'-]/.test(w[i + k]);
      const c = w[i], nx = w[i + 1];
      if (/[\s'-]/.test(c)) { add(c, '', true); i++; continue; }
      if (r.startsWith('eaux')) { add('eaux', 'oh'); i += 4; continue; }
      if (r.startsWith('eau')) { add('eau', 'oh'); i += 3; continue; }
      if (/^(ain|aim|ein)/.test(r) && nasalOK(i + 3)) { add(r.slice(0, 3), 'an (nasal)'); i += 3; continue; }
      if (r.startsWith('oin') && nasalOK(i + 3)) { add('oin', 'wan (nasal)'); i += 3; continue; }
      if (r.startsWith('ille') && i > 0 && !isV(w[i - 1])) { add('ille', 'ee-y'); i += 4; continue; }
      if (r.startsWith('ill') && i > 0 && isV(w[i - 1])) { add('ill', 'y'); i += 3; continue; }
      if (r.startsWith('œu')) { add('œu', 'uh'); i += 2; continue; }
      if (/^ail(le)?($|[\s'-])/.test(r) || /^ail(le)?s?$/.test(r)) { const t = r.match(/^ail(le)?/)[0]; add(t, 'eye'); i += t.length; continue; }
      if (/^eil(le)?/.test(r) && i > 0) { const t = r.match(/^eil(le)?/)[0]; add(t, 'ay-y'); i += t.length; continue; }
      const two = r.slice(0, 2);
      const DI = { ou: 'oo', où: 'oo', oi: 'wa', ai: 'eh', ei: 'eh', au: 'oh', eu: 'uh', ch: 'sh', gn: 'ny', qu: 'k', ph: 'f', th: 't' };
      if (/^(on|om)$/.test(two) && nasalOK(i + 2)) { add(two, 'ohn (nasal)'); i += 2; continue; }
      if (/^(an|am|en|em)$/.test(two) && nasalOK(i + 2) && !(two === 'en' && end(2) && i > 0 && w[i - 1] !== 'i' && out.length > 1 && false)) { add(two, 'ahn (nasal)'); i += 2; continue; }
      if (/^(in|im|yn)$/.test(two) && nasalOK(i + 2)) { add(two, 'an (nasal)'); i += 2; continue; }
      if (/^(un|um)$/.test(two) && nasalOK(i + 2)) { add(two, 'uhn (nasal)'); i += 2; continue; }
      if ((two === 'er' || two === 'ez') && end(2) && i > 0) { add(two, 'ay'); i += 2; continue; }
      if (two === 'et' && end(2) && i > 0) { add(two, 'eh'); i += 2; continue; }
      if (DI[two]) { add(two, DI[two]); i += 2; continue; }
      // doubled consonants sound once
      if (!isV(c) && nx === c && /[a-z]/.test(c)) { const s = single(w, i); add(c + c, s.s, s.silent); i += 2; continue; }
      const s = single(w, i); add(c, s.s, s.silent); i++;
    }
    return out;
  }
  function single(w, i) {
    const c = w[i], nx = w[i + 1] || '', last = i === w.length - 1 || /[\s'-]/.test(w[i + 1] || '');
    const beforeFinalS = nx === 's' && (i + 2 >= w.length || /[\s'-]/.test(w[i + 2] || ''));
    switch (c) {
      case 'a': case 'à': case 'â': return { s: 'a' };
      case 'e': if ((last || beforeFinalS) && i > 1) return { s: 'silent', silent: true }; return { s: !isV(nx) && nx && !isV(w[i + 2]) && w[i + 2] ? 'eh' : 'uh' };
      case 'é': return { s: 'ay' };
      case 'è': case 'ê': case 'ë': return { s: 'eh' };
      case 'i': case 'î': case 'ï': case 'y': return { s: 'ee' };
      case 'o': case 'ô': return { s: 'oh' };
      case 'u': case 'û': case 'ù': return { s: 'ü (rounded “ee”)' };
      case 'c': if (last && i > 0) return { s: 'k' }; return { s: /[eiyéèê]/.test(nx) ? 's' : 'k' };
      case 'ç': return { s: 's' };
      case 'g': if (last) return { s: 'silent', silent: true }; return { s: /[eiyéèê]/.test(nx) ? 'zh' : 'g' };
      case 'h': return { s: 'silent', silent: true };
      case 'j': return { s: 'zh' };
      case 'r': return { s: 'r (throaty)' };
      case 's': if (last && i > 0) return { s: 'silent', silent: true }; return { s: isV(w[i - 1]) && isV(nx) ? 'z' : 's' };
      case 'x': if (/^(six|dix)$/.test(w)) return { s: 's' }; if (last) return { s: 'silent', silent: true }; if (/soixant|^six|^dix/.test(w)) return { s: /^(six|dix)/.test(w) && !last ? 'z' : 's' }; return { s: 'ks' };
      case 'd': case 'p': case 't': case 'z': if (last && i > 0) return { s: 'silent', silent: true }; return { s: c };
      case 'f': case 'l': case 'k': case 'b': case 'm': case 'n': case 'v': return { s: c };
      default: return { s: c };
    }
  }

  const SOUND_RULES = [
    ['ou', '“oo”', ['vous', 'bonjour', 'rouge']], ['oi', '“wa”', ['moi', 'trois', 'voiture']], ['ai · ei', '“eh”', ["j'ai", 'lait', 'neige']],
    ['au · eau', '“oh”', ['au revoir', 'beau', 'eau']], ['eu · œu', '“uh”', ['deux', 'bleu', 'sœur']], ['u', '“ü” — say “ee” with rounded lips', ['tu', 'rue', 'lune']],
    ['on · om', 'nasal “ohn” (n not pronounced)', ['bonjour', 'nom', 'pont']], ['an · am · en · em', 'nasal “ahn”', ['enfant', 'chambre', 'temps']],
    ['in · im · ain · ein', 'nasal “an”', ['vin', 'pain', 'plein']], ['un', 'nasal “uhn”', ['un', 'lundi', 'brun']],
    ['ch', '“sh”', ['chat', 'chocolat', 'chez']], ['gn', '“ny”', ['montagne', 'champagne', 'Espagne']], ['qu', '“k”', ['qui', 'quatre', 'quand']],
    ['ph · th', '“f” · “t”', ['photo', 'thé', 'théâtre']], ['h', 'always silent', ['homme', 'hôtel', 'heure']], ['ç', '“s”', ['ça', 'français', 'garçon']],
    ['c', '“s” before e, i, y — otherwise “k”', ['merci', 'cinq', 'café']], ['g', '“zh” before e, i, y — otherwise hard “g”', ['rouge', 'girafe', 'gare']],
    ['ille', '“ee-y” (but ville, mille = “eel”)', ['fille', 'famille', 'travailler']], ['é · er · ez', '“ay”', ['café', 'parler', 'chez']],
    ['è · ê', '“eh”', ['mère', 'fête', 'très']], ['e at the end', 'silent', ['une', 'table', 'France']],
    ['final consonants', 'usually silent — except C, R, F, L (think “CaReFuL”)', ['petit', 'grand', 'sac', 'mer', 'neuf', 'sel']],
    ['liaison', 'a silent final letter is said before a vowel', ['les amis', 'vous avez', 'deux heures']]
  ];
  const BUILD_WORDS = [
    ['bonjour', 'hello'], ['merci', 'thank you'], ['chat', 'cat'], ['pain', 'bread'], ['famille', 'family'], ['enfant', 'child'], ['trois', 'three'],
    ['quatre', 'four'], ['soixante', 'sixty'], ['travail', 'work'], ['voiture', 'car'], ['chocolat', 'chocolate'], ['montagne', 'mountain'],
    ['café', 'coffee'], ['chambre', 'bedroom'], ['rouge', 'red'], ['bleu', 'blue'], ['lundi', 'Monday'], ['demain', 'tomorrow'], ['matin', 'morning'],
    ['beau', 'beautiful'], ['photo', 'photo'], ['maison', 'house'], ['fille', 'girl / daughter'], ['réunion', 'meeting'], ['gare', 'station'], ['soir', 'evening']
  ];

  const NUMBER_RULES = [
    ['0 – 16', 'Single words — learn them by heart.', [0, 5, 11, 16]],
    ['17 – 19', 'dix + the number: dix-sept = 10 + 7.', [17, 18, 19]],
    ['Tens', 'vingt, trente, quarante, cinquante, soixante + a hyphen and the unit.', [20, 32, 45, 58]],
    ['21, 31 … 71', 'Use « et un » (and « et onze » for 71) — no hyphen.', [21, 41, 71]],
    ['70 – 79', 'soixante + 10…19: soixante-dix = 60 + 10.', [70, 75, 79]],
    ['80 – 99', 'quatre-vingts = 4 × 20. Then quatre-vingt + 1…19. No « et » in 81 and 91.', [80, 81, 90, 99]],
    ['Hundreds', 'cent, deux cents — the s drops when another number follows.', [100, 200, 203, 580]],
    ['Thousands', 'mille never takes an s: deux mille. Never say « un mille ».', [1000, 2000, 1500, 80000]],
    ['Millions', 'un million, deux millions (with s). « un million d’euros ».', [1000000, 2500000]],
    ['Years', 'Read like any number.', [1997, 2026]],
    ['Phone numbers', 'Read in pairs: 06 12 34 56 78.', ['06 12 34 56 78']],
    ['Decimals & prices', 'A comma, said « virgule »: 3,5. Prices: 3,50 € = trois euros cinquante.', ['3,5', '12,75']]
  ];

  // ---------- Screens ----------
  let tab = 'abc', box = null, exit = null;
  function open(t, container, onExit) { tab = t || tab; box = container; exit = onExit; draw(); window.scrollTo(0, 0); }
  function draw() {
    box.innerHTML = `<button class="link back" id="bBack">← Back to path</button><h3 class="sth">Basics</h3>
      <div class="seg" role="tablist">${[['abc', 'Alphabet'], ['sounds', 'Sounds'], ['num', 'Numbers']].map(([k, n]) => `<button role="tab" aria-selected="${tab === k}" data-tab="${k}">${n}</button>`).join('')}</div>
      <div id="bBody"></div>`;
    document.getElementById('bBack').onclick = () => { Speech.stop(); exit(); };
    box.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; draw(); });
    ({ abc: drawAbc, sounds: drawSounds, num: drawNum })[tab]();
  }
  const body = () => document.getElementById('bBody');

  function drawAbc() {
    body().innerHTML = `<p class="sub">Tap a letter to hear its French name.</p>
      <div class="abc">${ABC.map((a, k) => `<button class="letter" data-k="${k}"><b>${a[0]}</b><small>${esc(a[1])}</small></button>`).join('')}</div>
      <div class="tip" id="abcTip">Tap a letter to see how to say it.</div>
      <h3>Accents</h3><div class="abc acc2">${ACCENTS.map((a, k) => `<button class="letter" data-a="${k}"><b>${a[0]}</b><small>${esc(a[1])}</small></button>`).join('')}</div>
      <h3>Spell it</h3><p class="sub">Type a word or your name and hear it spelled the French way — handy on the phone.</p>
      <div class="ctrl" style="margin-top:0"><input id="spIn" placeholder="e.g. Ada, Lagos" autocomplete="off"><button class="btn" id="spGo">▶ Spell</button></div>
      <div class="chips" id="spOut"></div>
      <h3>Game: what is being spelled?</h3><p class="sub">Listen to a word spelled letter by letter, then type it.</p>
      <button class="btn red" id="spGame">Start spelling game</button><div id="spArea"></div>`;
    body().querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const a = ABC[b.dataset.k]; say(a[1]); document.getElementById('abcTip').innerHTML = `<b>${a[0]}</b> = « ${esc(a[1])} » — sounds like <b>${esc(a[2])}</b>`; });
    body().querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const a = ACCENTS[b.dataset.a]; say(a[1]); document.getElementById('abcTip').innerHTML = `<b>${a[0]}</b> = « ${esc(a[1])} » — ${esc(a[2])}`; });
    const go = () => {
      const w = document.getElementById('spIn').value.trim(); if (!w) return;
      const sp = spell(w);
      document.getElementById('spOut').innerHTML = sp.map(x => `<span class="chip"><b>${esc(x.c)}</b> ${esc(x.n)}</span>`).join('');
      say(sp.map(x => x.n).join(', ') + '. ' + w, 0.8);
      Game.add(1, null);
    };
    document.getElementById('spGo').onclick = go;
    document.getElementById('spIn').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    document.getElementById('spGame').onclick = () => game(document.getElementById('spArea'), {
      make: () => { const w = BUILD_WORDS[Math.random() * BUILD_WORDS.length | 0]; return { ask: () => say(spell(w[0]).map(x => x.n).join(', '), 0.75), answer: w[0], show: `${w[0]} — ${w[1]}` }; },
      prompt: 'Type the word you heard spelled:'
    });
  }

  function chipsHtml(ch) {
    return ch.filter(x => x.t.trim()).map(x => `<span class="snd ${x.silent ? 'silent' : ''}"><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span>`).join('');
  }
  function drawSounds() {
    body().innerHTML = `<p class="sub">French spelling follows patterns. Learn the letter groups below and you can read almost any word. Tap an example to hear it.</p>
      <h3>Break down a word</h3><div class="ctrl" style="margin-top:0"><input id="wdIn" placeholder="e.g. bonjour, famille" autocomplete="off"><button class="btn" id="wdGo">Break it down</button></div>
      <div class="sounds" id="wdOut"></div><p class="sub" style="font-size:12px">A rough guide — French has exceptions, so always trust the audio.</p>
      <h3>Game: build the word</h3><p class="sub">Hear a word, then put its sound pieces in order.</p><button class="btn red" id="bwGame">Start building</button><div id="bwArea"></div>
      <h3>Letter groups</h3><div class="rules">${SOUND_RULES.map((r, k) => `<div class="rule"><div><b>${esc(r[0])}</b><span>${esc(r[1])}</span></div><div class="ex">${r[2].map(w => `<button class="link" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div></div>`).join('')}</div>`;
    body().querySelectorAll('[data-w]').forEach(b => b.onclick = () => { say(b.dataset.w); document.getElementById('wdIn').value = b.dataset.w; bd(); });
    const bd = () => { const w = document.getElementById('wdIn').value.trim(); if (!w) return; document.getElementById('wdOut').innerHTML = chipsHtml(chunks(w)); say(w); };
    document.getElementById('wdGo').onclick = bd;
    document.getElementById('wdIn').addEventListener('keydown', e => { if (e.key === 'Enter') bd(); });
    document.getElementById('bwGame').onclick = () => buildGame(document.getElementById('bwArea'));
  }

  function buildGame(area) {
    let round = 0, right = 0;
    const words = shuffle(BUILD_WORDS).slice(0, 8);
    const next = () => {
      if (round >= words.length) { const xp = 5 + right; Game.add(xp, null); Game.sound.done(); area.innerHTML = `<div class="done"><div class="big">🧩</div><p>${right} of ${words.length} words built · +${xp} XP</p><button class="btn" id="bwAgain">Play again</button></div>`; document.getElementById('bwAgain').onclick = () => buildGame(area); return; }
      const [w, en] = words[round];
      const pieces = chunks(w).filter(x => x.t.trim()).map(x => x.t);
      const extra = shuffle(['ou', 'an', 'ch', 'oi', 'eu', 'in', 'on', 'ai', 'é', 'r', 't', 'gn'].filter(x => !pieces.includes(x))).slice(0, 2);
      const bank = shuffle([...pieces, ...extra]).map((t, id) => ({ t, id }));
      const picked = [];
      const redraw = () => {
        area.innerHTML = `<div class="titem"><p class="sub">Word ${round + 1} of ${words.length} · means “${esc(en)}”</p>
          <div class="ctrl" style="margin-top:0"><button class="btn" id="bwPlay">▶ Hear it</button></div>
          <div class="answer">${picked.map(p => `<button class="tile" data-p="${p.id}">${esc(p.t)}</button>`).join('')}</div>
          <div class="bank">${bank.map(p => `<button class="tile ${picked.includes(p) ? 'used' : ''}" data-b="${p.id}" ${picked.includes(p) ? 'disabled' : ''}>${esc(p.t)}</button>`).join('')}</div>
          <div class="ctrl"><button class="btn" id="bwCheck" ${picked.length ? '' : 'disabled'}>Check</button></div><div id="bwFb"></div></div>`;
        document.getElementById('bwPlay').onclick = () => say(w);
        area.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { picked.push(bank.find(x => x.id === +b.dataset.b)); Game.sound.pop(); redraw(); });
        area.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { picked.splice(picked.findIndex(x => x.id === +b.dataset.p), 1); redraw(); });
        document.getElementById('bwCheck').onclick = () => {
          const ok = picked.map(p => p.t).join('') === pieces.join('');
          if (ok) { right++; Game.right(); } else Game.wrong();
          document.getElementById('bwFb').innerHTML = `<div class="fb ${ok ? 'good' : 'bad'}"><b>${ok ? 'Bravo !' : 'Not quite.'}</b><div class="sounds">${chipsHtml(chunks(w))}</div><button class="btn big" id="bwNext">Next</button></div>`;
          area.querySelectorAll('.tile').forEach(t => t.disabled = true); document.getElementById('bwCheck').disabled = true;
          say(w); document.getElementById('bwNext').onclick = () => { round++; next(); };
        };
      };
      redraw(); say(w);
    };
    next();
  }

  function drawNum() {
    const grid = Array.from({ length: 21 }, (_, n) => n);
    body().innerHTML = `<h3>Number builder</h3><p class="sub">Type any number — up to billions, a year, a price like 3,50 or a phone number like 06 12 34 56 78.</p>
      <div class="ctrl" style="margin-top:0"><input id="nbIn" inputmode="decimal" value="1997" autocomplete="off"><button class="btn" id="nbGo">▶ Say it</button></div>
      <p class="fr" id="nbOut"></p><div class="chips" id="nbParts"></div>
      <h3>0 to 20</h3><div class="abc nums">${grid.map(n => `<button class="letter" data-n="${n}"><b>${n}</b><small>${FrNum.words(n)}</small></button>`).join('')}</div>
      <h3>Tens</h3><div class="abc nums">${[30, 40, 50, 60, 70, 80, 90, 100].map(n => `<button class="letter" data-n="${n}"><b>${n}</b><small>${FrNum.words(n)}</small></button>`).join('')}</div>
      <h3>How bigger numbers are built</h3><div class="rules">${NUMBER_RULES.map(r => `<div class="rule"><div><b>${esc(r[0])}</b><span>${esc(r[1])}</span></div><div class="ex">${r[2].map(x => `<button class="link" data-x="${esc(String(x))}">${esc(String(x))}</button>`).join('')}</div></div>`).join('')}</div>
      <h3>Game: listen and type</h3><div class="seg small" id="ngRange">${[['0–20', 0, 20], ['0–100', 0, 100], ['100–9 999', 100, 9999], ['Years', 1900, 2099]].map((r, k) => `<button data-r="${k}" aria-selected="${k === 1}">${r[0]}</button>`).join('')}</div>
      <button class="btn red" id="ngGo" style="margin-top:10px">Start number game</button><div id="ngArea"></div>`;
    const show = v => {
      const r = FrNum.read(v), out = document.getElementById('nbOut'), parts = document.getElementById('nbParts');
      if (!r) { out.textContent = 'Type a number.'; parts.innerHTML = ''; return; }
      if (r.kind === 'big') { out.textContent = 'Up to 999 999 999 999, please.'; parts.innerHTML = ''; return; }
      out.textContent = r.fr;
      parts.innerHTML = r.kind === 'phone' ? '<span class="chip">Phone numbers are read in pairs</span>' : r.kind === 'decimal' ? '<span class="chip">“virgule” = the decimal comma</span>'
        : r.parts.length > 1 || (r.parts[0] && r.parts[0].how) ? r.parts.map(p => `<span class="chip"><b>${esc(p.fr)}</b> ${p.value.toLocaleString('fr-FR')}${p.how ? ' · ' + esc(p.how) : ''}</span>`).join('') : '';
      say(r.fr);
    };
    document.getElementById('nbGo').onclick = () => show(document.getElementById('nbIn').value);
    document.getElementById('nbIn').addEventListener('keydown', e => { if (e.key === 'Enter') show(e.target.value); });
    body().querySelectorAll('[data-n]').forEach(b => b.onclick = () => say(FrNum.words(+b.dataset.n)));
    body().querySelectorAll('[data-x]').forEach(b => b.onclick = () => { document.getElementById('nbIn').value = b.dataset.x; show(b.dataset.x); document.getElementById('nbIn').scrollIntoView({ block: 'center' }); });
    let range = 1;
    const ranges = [[0, 20], [0, 100], [100, 9999], [1900, 2099]];
    body().querySelectorAll('[data-r]').forEach(b => b.onclick = () => { range = +b.dataset.r; body().querySelectorAll('[data-r]').forEach(x => x.setAttribute('aria-selected', x === b)); });
    document.getElementById('ngGo').onclick = () => game(document.getElementById('ngArea'), {
      make: () => { const [a, z] = ranges[range], n = a + Math.floor(Math.random() * (z - a + 1)); return { ask: () => say(FrNum.words(n)), answer: String(n), show: `${n} — ${FrNum.words(n)}`, numeric: true }; },
      prompt: 'Type the number you heard (in digits):'
    });
    // fill the builder without speaking on open
    const r = FrNum.read('1997'); document.getElementById('nbOut').textContent = r.fr;
    document.getElementById('nbParts').innerHTML = r.parts.map(p => `<span class="chip"><b>${esc(p.fr)}</b> ${p.value.toLocaleString('fr-FR')} · ${esc(p.how)}</span>`).join('');
  }

  // Generic 10-round listen-and-type game.
  function game(area, cfg) {
    let round = 0, right = 0, cur = null;
    const next = () => {
      if (round >= 10) { const xp = 5 + right; Game.add(xp, null); Game.sound.done(); if (right >= 9) Game.confetti(); area.innerHTML = `<div class="done"><div class="big">${right >= 8 ? '🏆' : '💪'}</div><p>${right} of 10 right · +${xp} XP</p><button class="btn" id="gAgain">Play again</button></div>`; document.getElementById('gAgain').onclick = () => game(area, cfg); return; }
      cur = cfg.make();
      area.innerHTML = `<div class="titem"><p class="sub">Round ${round + 1} of 10 · ${right} right</p><p class="sub">${cfg.prompt}</p>
        <div class="ctrl" style="margin-top:0"><button class="btn" id="gPlay">▶ Play again</button></div>
        <div class="ctrl"><input id="gIn" ${cfg.numeric ? 'inputmode="numeric"' : ''} autocomplete="off" spellcheck="false"><button class="btn" id="gCheck">Check</button></div><div id="gFb"></div></div>`;
      document.getElementById('gPlay').onclick = cur.ask; cur.ask();
      const inp = document.getElementById('gIn'); inp.focus();
      const check = () => {
        if (document.getElementById('gNext')) { document.getElementById('gNext').click(); return; }
        const v = inp.value.trim(); if (!v) return;
        const ok = cfg.numeric ? v.replace(/\D/g, '') === cur.answer : Practice.norm(v) === Practice.norm(cur.answer);
        if (ok) { right++; Game.right(); } else Game.wrong();
        inp.disabled = true;
        document.getElementById('gFb').innerHTML = `<div class="fb ${ok ? 'good' : 'bad'}"><b>${ok ? 'Correct !' : 'Not quite.'}</b><span>${esc(cur.show)}</span><button class="btn big" id="gNext">Next</button></div>`;
        document.getElementById('gNext').onclick = () => { round++; next(); };
      };
      document.getElementById('gCheck').onclick = check;
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
    };
    next();
  }

  return { open, spell, chunks, DATA: { ABC, ACCENTS, SOUND_RULES, BUILD_WORDS, NUMBER_RULES } };
})();
