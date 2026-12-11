// Parle — "How French works": tools that teach the system behind the phrases.
// Gender guesser · Verb machine · Word-order builder · Cognate converter · Past-tense timeline · Spoken French.
window.Grammar = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const say = t => App.say(t);
  const vowel = w => /^[aeiouyhéèêàâîôûœ]/i.test(w);
  const pick = a => a[Math.random() * a.length | 0];
  let tab = 'gender', box = null, exit = null;

  // ================= Gender =================
  // [ending, gender, how reliable, examples, exceptions]
  const G_RULES = [
    ['tion', 'f', 'almost always', ['la nation', 'la question'], []], ['sion', 'f', 'almost always', ['la télévision', 'la décision'], []],
    ['té', 'f', 'nearly always', ['la liberté', 'la société'], ['été', 'côté', 'comité', 'pâté', 'traité']],
    ['ette', 'f', 'almost always', ['la baguette', 'la fourchette'], ['squelette']], ['ence', 'f', 'nearly always', ['la différence', 'la science'], ['silence']],
    ['ance', 'f', 'nearly always', ['la chance', 'la distance'], []], ['ure', 'f', 'usually', ['la voiture', 'la culture'], ['murmure', 'mercure']],
    ['ie', 'f', 'usually', ['la vie', 'la boulangerie'], ['génie', 'incendie', 'parapluie']], ['ude', 'f', 'nearly always', ["l'attitude", 'la solitude'], ['prélude']],
    ['ade', 'f', 'usually', ['la salade', 'la promenade'], ['stade', 'grade']], ['ée', 'f', 'usually', ["l'idée", 'la journée'], ['musée', 'lycée', 'trophée']],
    ['esse', 'f', 'almost always', ['la jeunesse', 'la promesse'], []], ['ise', 'f', 'usually', ['la valise', 'la chemise'], []],
    ['ine', 'f', 'usually', ['la cuisine', 'la machine'], []], ['euse', 'f', 'always', ['la chanteuse'], []], ['ière', 'f', 'nearly always', ['la rivière', 'la lumière'], ['cimetière']],
    ['ment', 'm', 'nearly always', ['le moment', 'le gouvernement'], ['jument']], ['age', 'm', 'usually', ['le voyage', 'le fromage'], ['page', 'image', 'plage', 'cage', 'nage', 'rage']],
    ['eau', 'm', 'nearly always', ['le bureau', 'le gâteau'], ['eau', 'peau']], ['isme', 'm', 'always', ['le tourisme'], []], ['ème', 'm', 'usually', ['le problème', 'le système'], ['crème']],
    ['et', 'm', 'nearly always', ['le billet', 'le projet'], []], ['oir', 'm', 'nearly always', ['le soir', 'le miroir'], []], ['ier', 'm', 'nearly always', ['le papier', 'le métier'], []],
    ['al', 'm', 'nearly always', ['le journal', "l'hôpital"], []], ['ail', 'm', 'always', ['le travail'], []], ['eil', 'm', 'always', ['le soleil', 'le conseil'], []],
    ['at', 'm', 'nearly always', ['le chocolat', 'le résultat'], []], ['in', 'm', 'usually', ['le matin', 'le jardin'], ['fin', 'main']],
    ['o', 'm', 'nearly always', ['le vélo', 'le stylo'], ['photo', 'radio', 'moto']], ['ou', 'm', 'nearly always', ['le genou', 'le bijou'], []],
    ['er', 'm', 'usually', ['le dîner', 'le boulanger'], ['mer', 'cuiller']], ['on', 'm', 'often — many exceptions', ['le poisson', 'le salon'], ['maison', 'raison', 'chanson', 'leçon', 'boisson', 'façon']],
    ['eur', 'm', 'only half the time', ['le moteur', 'le docteur'], ['couleur', 'fleur', 'peur', 'chaleur', 'odeur', 'valeur', 'douleur', 'erreur']]
  ];
  const NOUNS = { maison: 'f', voiture: 'f', livre: 'm', table: 'f', chaise: 'f', bureau: 'm', téléphone: 'm', ordinateur: 'm', porte: 'f', fenêtre: 'f', eau: 'f', pain: 'm', café: 'm',
    plage: 'f', page: 'f', image: 'f', problème: 'm', système: 'm', idée: 'f', journée: 'f', musée: 'm', lycée: 'm', voyage: 'm', fromage: 'm', question: 'f', liberté: 'f',
    été: 'm', moment: 'm', travail: 'm', soleil: 'm', lune: 'f', chocolat: 'm', fleur: 'f', couleur: 'f', moteur: 'm', main: 'f', matin: 'm', chanson: 'f', poisson: 'm',
    vélo: 'm', photo: 'f', réunion: 'f', rapport: 'm', plateforme: 'f', pétrole: 'm', gaz: 'm', donnée: 'f', forage: 'm', puits: 'm', ville: 'f', pays: 'm', famille: 'f',
    enfant: 'm', ami: 'm', amie: 'f', semaine: 'f', jour: 'm', nuit: 'f', heure: 'f', an: 'm', année: 'f', gare: 'f', hôtel: 'm', chambre: 'f', clé: 'f', sac: 'm', mer: 'f', peur: 'f', silence: 'm' };
  function guessGender(raw) {
    const w = raw.trim().toLowerCase().replace(/^(le|la|les|un|une)\s+/, '').replace(/^l['’]/, '');
    if (!w) return null;
    if (NOUNS[w]) return { w, g: NOUNS[w], sure: true, rule: null };
    const rule = G_RULES.filter(r => w.endsWith(r[0])).sort((a, b) => b[0].length - a[0].length)[0];
    if (!rule) return { w, g: null };
    if (rule[4].includes(w)) return { w, g: rule[1] === 'f' ? 'm' : 'f', exception: true, rule };
    return { w, g: rule[1], rule };
  }
  const art = (w, g) => vowel(w) ? "l'" : g === 'f' ? 'la ' : 'le ';

  function drawGender(z) {
    z.innerHTML = `<p class="sub">Every French noun is masculine or feminine — and the <b>ending</b> usually tells you which. Learn the endings, not lists.</p>
      <div class="ctrl" style="margin-top:0"><input id="gIn" placeholder="Type a noun, e.g. solution" autocomplete="off"><button class="btn" id="gGo">Guess</button></div>
      <div id="gOut"></div>
      <div class="ctrl"><button class="btn red" id="gQuiz">Quiz: le or la? (10)</button></div>
      <h3>Feminine endings</h3><div class="rules">${G_RULES.filter(r => r[1] === 'f').map(rule).join('')}</div>
      <h3>Masculine endings</h3><div class="rules">${G_RULES.filter(r => r[1] === 'm').map(rule).join('')}</div>`;
    function rule(r) { return `<div class="rule"><div><b>-${r[0]}</b><span class="g${r[1]}">${r[1] === 'f' ? 'feminine' : 'masculine'} · ${r[2]}</span></div><div class="ex">${r[3].map(e => `<button class="link" data-say="${esc(e)}">${esc(e)}</button>`).join('')}${r[4].length ? `<small class="sub" style="margin:0">Exceptions: ${r[4].map(esc).join(', ')}</small>` : ''}</div></div>`; }
    const go = () => {
      const r = guessGender(document.getElementById('gIn').value), out = document.getElementById('gOut');
      if (!r) { out.innerHTML = ''; return; }
      if (!r.g) { out.innerHTML = `<div class="tip">No ending rule for « ${esc(r.w)} » — learn it with its article.</div>`; return; }
      const a = art(r.w, r.g) + r.w;
      out.innerHTML = `<div class="tip"><b class="g${r.g}">${esc(a)}</b> — ${r.g === 'f' ? 'feminine' : 'masculine'}. ${r.sure ? 'From the word list.' : r.exception ? `An exception to the -${esc(r.rule[0])} rule.` : `Words ending in -${esc(r.rule[0])} are ${esc(r.rule[2])} ${r.rule[1] === 'f' ? 'feminine' : 'masculine'}.`}</div>`;
      say(a);
    };
    document.getElementById('gGo').onclick = go;
    document.getElementById('gIn').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    z.querySelectorAll('[data-say]').forEach(b => b.onclick = () => say(b.dataset.say));
    document.getElementById('gQuiz').onclick = () => quiz('Le or la?', Drill.shuffle(Object.keys(NOUNS).filter(n => !vowel(n))).slice(0, 10).map(n => {
      const g = guessGender(n), r = G_RULES.filter(x => n.endsWith(x[0])).sort((a, b) => b[0].length - a[0].length)[0];
      return { prompt: `« ${n} »`, kind: 'choose', answer: (NOUNS[n] === 'f' ? 'la ' : 'le ') + n, options: [(NOUNS[n] === 'f' ? 'le ' : 'la ') + n], explain: r ? (r[4].includes(n) ? `An exception to the -${r[0]} rule.` : `-${r[0]} → ${r[1] === 'f' ? 'feminine' : 'masculine'} (${r[2]}).`) : 'No ending rule — learn it with its article.' };
    }));
  }

  // ================= Verb machine =================
  let vSel = { inf: 'parler', tense: 'present' };
  function drawVerbs(z) {
    const rows = Verbs.table(vSel.inf, vSel.tense), cols = ['#2340c8', '#e5383b'];
    const anySame = rows.some(r => r.group !== null);
    z.innerHTML = `<p class="sub">Most French verbs are <b>stem + ending</b>. Pick a verb and a tense and watch it being built.</p>
      <div class="ctrl" style="margin-top:0"><select id="vInf" aria-label="Verb">${Verbs.LIST.map(v => `<option value="${esc(v[0])}" ${v[0] === vSel.inf ? 'selected' : ''}>${esc(v[0])} — ${esc(v[1])}</option>`).join('')}</select></div>
      <div class="seg scroll2">${Verbs.TENSES.map(t => `<button data-t="${t[0]}" aria-selected="${t[0] === vSel.tense}">${t[1]}</button>`).join('')}</div>
      <p class="sub"><b>${esc(Verbs.TENSES.find(t => t[0] === vSel.tense)[1])}</b> — ${esc(Verbs.TENSES.find(t => t[0] === vSel.tense)[2])}. ${esc(Verbs.how(vSel.inf, vSel.tense))}</p>
      <div class="conj">${rows.map(r => `<button class="crow" data-say="${esc(r.full)}"><span class="cp">${esc(r.person)}</span><span class="cf">${r.end || r.stem !== r.full ? `${esc(r.pre || '')}<b>${esc(r.stem)}</b><i>${esc(r.end)}</i>` : esc(r.full)}</span>${r.group !== null ? `<span class="same" style="background:${cols[r.group]}">same sound</span>` : ''}</button>`).join('')}</div>
      ${anySame ? '<p class="tip">The forms marked <b>same sound</b> are spelled differently but pronounced exactly the same — the endings are silent. In speech, this tense has far fewer forms than the table suggests.</p>' : ''}
      <div class="ctrl"><button class="btn red" id="vQuiz">Quiz: conjugate (10)</button></div>`;
    document.getElementById('vInf').onchange = e => { vSel.inf = e.target.value; drawVerbs(z); addReader(z); };
    z.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { vSel.tense = b.dataset.t; drawVerbs(z); addReader(z); });
    z.querySelectorAll('[data-say]').forEach(b => b.onclick = () => say(b.dataset.say));
    document.getElementById('vQuiz').onclick = () => quiz('Conjugate', Array.from({ length: 10 }, () => {
      const v = pick(Verbs.LIST)[0], t = pick(['present', 'present', 'passe', 'imparfait', 'futur', 'conditionnel']), rows = Verbs.table(v, t), i = Math.random() * 6 | 0;
      const others = [...new Set(rows.map(r => r.full).filter(f => f !== rows[i].full && f.split(' ')[0] === rows[i].full.split(' ')[0]))];
      const wrongTense = Verbs.table(v, t === 'present' ? 'imparfait' : 'present')[i].full;
      return { prompt: `${v} · ${Verbs.TENSES.find(x => x[0] === t)[1]} · ${Verbs.PERSONS[i]}`, kind: 'choose', answer: rows[i].full, options: [...others.slice(0, 2), wrongTense].filter(o => o !== rows[i].full), explain: Verbs.how(v, t) };
    }));
  }

  // ================= Word order =================
  const SUBJ = [['je', 0, 'm'], ['tu', 1, 'm'], ['il', 2, 'm'], ['elle', 2, 'f'], ['nous', 3, 'm'], ['vous', 4, 'm'], ['ils', 5, 'm'], ['elles', 5, 'f']];
  const OBJ = [['le livre', 'livre', 'm', 's'], ['la voiture', 'voiture', 'f', 's'], ['les enfants', 'enfants', 'm', 'p'], ['le rapport', 'rapport', 'm', 's'], ['Marc', 'Marc', 'm', 's', 1], ['Ada', 'Ada', 'f', 's', 1]];
  const ADJ = [['', '—', ''], ['rouge', 'after', { m: 'rouge', f: 'rouge', mp: 'rouges', fp: 'rouges' }], ['grand', 'before', { m: 'grand', f: 'grande', mp: 'grands', fp: 'grandes' }],
    ['nouveau', 'before', { m: 'nouveau', f: 'nouvelle', mp: 'nouveaux', fp: 'nouvelles' }], ['intéressant', 'after', { m: 'intéressant', f: 'intéressante', mp: 'intéressants', fp: 'intéressantes' }],
    ['beau', 'before', { m: 'beau', f: 'belle', mp: 'beaux', fp: 'belles' }]];
  const TV = ['voir', 'aimer', 'regarder', 'prendre', 'chercher', 'attendre', 'finir'];
  let ws = { s: 0, v: 'voir', t: 'present', o: 0, a: 0, pron: false, neg: false };
  function buildSentence() {
    const [subj, i, sg] = SUBJ[ws.s], o = OBJ[ws.o], adj = o[4] ? ADJ[0] : ADJ[ws.a], notes = [];
    const key = o[2] + (o[3] === 'p' ? 'p' : ''), pron = o[3] === 'p' ? 'les' : o[2] === 'f' ? 'la' : 'le';
    let np = o[0];
    if (adj[0]) {
      const af = adj[2][key], art0 = o[0].split(' ')[0];
      np = adj[1] === 'before' ? `${art0} ${af} ${o[1]}` : `${art0} ${o[1]} ${af}`;
      notes.push(adj[1] === 'before' ? `« ${adj[0]} » goes BEFORE the noun — it's one of the short, common adjectives of beauty, age, goodness and size.` : `Most adjectives, like « ${adj[0]} », go AFTER the noun.`);
      if (af !== adj[0]) notes.push(`The adjective agrees with « ${o[1]} » (${o[2] === 'f' ? 'feminine' : 'masculine'}${o[3] === 'p' ? ', plural' : ''}): ${adj[0]} → ${af}.`);
    }
    const B = [];
    B.push({ t: subj, r: 'subject' });
    if (ws.t === 'present' || ws.t === 'passe') {
      const verb = ws.t === 'present' ? Verbs.table(ws.v, 'present')[i] : null;
      const conj = ws.t === 'present' ? verb.stem + verb.end : Verbs.table('avoir', 'present')[i].stem;
      if (ws.neg) B.push({ t: 'ne', r: 'neg' });
      if (ws.pron) B.push({ t: pron, r: 'pronoun' });
      B.push({ t: conj, r: 'verb' });
      if (ws.neg) B.push({ t: 'pas', r: 'neg' });
      if (ws.t === 'passe') {
        let pp = Verbs.participle(ws.v);
        if (ws.pron && (pron === 'la' || pron === 'les')) { const add = (o[2] === 'f' ? 'e' : '') + (o[3] === 'p' ? 's' : ''); if (add) { notes.push(`With a direct-object pronoun BEFORE avoir, the participle agrees with it: ${pp} → ${pp + add}.`); pp += add; } }
        B.push({ t: pp, r: 'participle' });
      }
    } else {
      const al = Verbs.table('aller', 'present')[i];
      if (ws.neg) B.push({ t: 'ne', r: 'neg' });
      B.push({ t: al.stem, r: 'verb' });
      if (ws.neg) B.push({ t: 'pas', r: 'neg' });
      if (ws.pron) B.push({ t: pron, r: 'pronoun' });
      B.push({ t: ws.v, r: 'infinitive' });
    }
    if (!ws.pron) B.push({ t: np, r: 'object' });
    // elisions: je → j', ne → n', le/la → l' before a vowel
    for (let k = 0; k < B.length - 1; k++) {
      const nx = B[k + 1].t;
      if (vowel(nx) && ['je', 'ne', 'le', 'la'].includes(B[k].t)) { B[k].t = B[k].t[0] + "'"; B[k].el = true; }
    }
    if (ws.pron) notes.unshift(ws.t === 'proche' ? `The pronoun « ${pron} » goes right before the infinitive it belongs to.` : `The object pronoun « ${pron} » goes BEFORE the verb${ws.t === 'passe' ? ' — before avoir in the passé composé' : ''}.`);
    if (ws.neg) notes.unshift(ws.t === 'passe' ? '« ne … pas » wraps around the auxiliary (avoir), not the participle.' : ws.t === 'proche' ? '« ne … pas » wraps around aller.' : '« ne … pas » wraps around the conjugated verb' + (ws.pron ? ' — and the pronoun stays inside it.' : '.'));
    if (B.some(b => b.el)) notes.push('je, ne, le and la lose their vowel before a vowel sound: j\', n\', l\'.');
    let text = ''; B.forEach((b, k) => { text += b.t + (b.el ? '' : k < B.length - 1 ? ' ' : ''); });
    text = text.charAt(0).toUpperCase() + text.slice(1) + '.';
    return { B, notes, text };
  }
  function drawOrder(z) {
    const { B, notes, text } = buildSentence(), o = OBJ[ws.o];
    const sel = (id, opts, cur) => `<select id="${id}">${opts.map((x, k) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
    z.innerHTML = `<p class="sub">Build a sentence and watch where each piece goes. Toggle the pronoun and the negative to see French word order at work.</p>
      <div class="wgrid">
        <label>Subject ${sel('wS', SUBJ.map(x => x[0]), ws.s)}</label>
        <label>Verb ${sel('wV', TV, TV.indexOf(ws.v))}</label>
        <label>Tense ${sel('wT', ['present', 'passé composé', 'futur proche'], ['present', 'passe', 'proche'].indexOf(ws.t))}</label>
        <label>Object ${sel('wO', OBJ.map(x => x[0]), ws.o)}</label>
        ${o[4] ? '' : `<label>Adjective ${sel('wA', ADJ.map(x => x[0] || '— none —'), ws.a)}</label>`}
      </div>
      <div class="ctrl"><label class="fld chk" style="margin:0"><input type="checkbox" id="wP" ${ws.pron ? 'checked' : ''}> Use a pronoun</label><label class="fld chk" style="margin:0"><input type="checkbox" id="wN" ${ws.neg ? 'checked' : ''}> Make it negative</label></div>
      <div class="blocks">${B.map(b => `<span class="blk ${b.r}"><b>${esc(b.t)}</b><small>${b.r}</small></span>`).join('')}</div>
      <p class="fr">${esc(text)}</p><div class="ctrl" style="margin-top:0"><button class="btn" id="wSay">▶ Hear it</button></div>
      ${notes.length ? `<ul class="notes2">${notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}`;
    const bind = (id, f) => { const el = document.getElementById(id); if (el) el.onchange = e => { f(e.target); drawOrder(z); addReader(z); }; };
    bind('wS', t => ws.s = +t.value); bind('wV', t => ws.v = TV[+t.value]); bind('wT', t => ws.t = ['present', 'passe', 'proche'][+t.value]);
    bind('wO', t => ws.o = +t.value); bind('wA', t => ws.a = +t.value); bind('wP', t => ws.pron = t.checked); bind('wN', t => ws.neg = t.checked);
    document.getElementById('wSay').onclick = () => say(text);
  }

  // ================= Cognates =================
  const C_RULES = [
    [/ization$/, 'isation', 'organization → organisation'], [/ity$/, 'ité', 'university → université, quality → qualité'], [/ty$/, 'té', 'liberty → liberté'],
    [/tion$/, 'tion', 'information → information'], [/sion$/, 'sion', 'decision → décision'], [/ous$/, 'eux', 'famous → fameux, delicious → délicieux'],
    [/ive$/, 'if', 'active → actif (feminine: active)'], [/ical$/, 'ique', 'typical → typique, political → politique'], [/ic$/, 'ique', 'electric → électrique, fantastic → fantastique'],
    [/ism$/, 'isme', 'tourism → tourisme'], [/ist$/, 'iste', 'artist → artiste'], [/ary$/, 'aire', 'salary → salaire, necessary → nécessaire'],
    [/ory$/, 'oire', 'history → histoire, victory → victoire'], [/i[sz]e$/, 'iser', 'organize → organiser'], [/logy$/, 'logie', 'biology → biologie'], [/graphy$/, 'graphie', 'geography → géographie'],
    [/ergy$/, 'ergie', 'energy → énergie'], [/ally$/, 'alement', 'finally → finalement'], [/ly$/, 'ement', 'rapidly → rapidement'],
    [/or$/, 'eur', 'actor → acteur, motor → moteur'], [/ence$/, 'ence', 'difference → différence'], [/ance$/, 'ance', 'distance → distance'],
    [/ment$/, 'ment', 'moment → moment'], [/able$/, 'able', 'possible → possible'], [/al$/, 'al', 'national → national']
  ];
  const FALSE = [
    ['actually', 'actuellement', 'currently', 'en fait'], ['library', 'librairie', 'bookshop', 'bibliothèque'], ['eventually', 'éventuellement', 'possibly', 'finalement'],
    ['sensible', 'sensible', 'sensitive', 'raisonnable'], ['attend', 'attendre', 'to wait', 'assister à'], ['assist', 'assister', 'to attend', 'aider'],
    ['rest', 'rester', 'to stay', 'se reposer'], ['demand', 'demander', 'to ask', 'exiger'], ['journey', 'journée', 'day', 'voyage'],
    ['college', 'collège', 'secondary school', 'université'], ['coin', 'coin', 'corner', 'pièce'], ['injury', 'injure', 'insult', 'blessure'],
    ['chance', 'chance', 'luck', 'occasion'], ['sympathetic', 'sympathique', 'nice, friendly', 'compatissant'], ['location', 'location', 'rental', 'emplacement'],
    ['lecture', 'lecture', 'reading', 'conférence'], ['pain', 'pain', 'bread', 'douleur'], ['deception', 'déception', 'disappointment', 'tromperie'],
    ['realize', 'réaliser', 'to achieve, to make', 'se rendre compte'], ['preservative', 'préservatif', 'condom', 'conservateur']
  ];
  function convert(en) {
    const w = en.trim().toLowerCase(); if (!w) return null;
    const ff = FALSE.find(f => f[0] === w); if (ff) return { w, ff };
    const r = C_RULES.find(x => x[0].test(w)); if (!r) return { w, none: true };
    let fr = w.replace(r[0], r[1]);
    if (/ly$/.test(w) && !/ally$/.test(w)) fr = w.replace(/ly$/, '') .replace(/e$/, '') + 'ement';
    return { w, fr, rule: r };
  }
  function drawCognates(z) {
    z.innerHTML = `<p class="sub">About a third of English words come from French. Many endings convert by rule — thousands of words you almost know already. Watch out for false friends.</p>
      <div class="ctrl" style="margin-top:0"><input id="cIn" placeholder="Type an English word, e.g. nationality" autocomplete="off"><button class="btn" id="cGo">Convert</button></div>
      <div id="cOut"></div><div class="ctrl"><button class="btn red" id="cQuiz">Quiz: real friend or false friend? (10)</button></div>
      <h3>Ending rules</h3><div class="rules">${C_RULES.map(r => `<div class="rule"><div><b>${esc(r[0].source.replace(/\$$/, '').replace('i[sz]e', 'ize/ise'))} → ${esc(r[1])}</b></div><div class="ex"><span>${esc(r[2])}</span></div></div>`).join('')}</div>
      <h3>False friends</h3><div class="rules">${FALSE.map(f => `<div class="rule"><div><b>${esc(f[1])}</b><span>means “${esc(f[2])}”, not “${esc(f[0])}”</span></div><div class="ex"><span>For “${esc(f[0])}” say <button class="link" data-say="${esc(f[3])}">${esc(f[3])}</button></span></div></div>`).join('')}</div>`;
    const go = () => {
      const r = convert(document.getElementById('cIn').value), out = document.getElementById('cOut'); if (!r) return;
      if (r.ff) { out.innerHTML = `<div class="tip warn2">⚠ False friend! « ${esc(r.ff[1])} » means “${esc(r.ff[2])}”. For “${esc(r.w)}” say <b>${esc(r.ff[3])}</b>.</div>`; say(r.ff[3]); return; }
      if (r.none) { out.innerHTML = `<div class="tip">No ending rule for “${esc(r.w)}”. Try the translator.</div>`; return; }
      out.innerHTML = `<div class="tip">Probably <b>${esc(r.fr)}</b> — rule ${esc(r.rule[2])}. Accents may differ (e.g. é at the start), so check it in the translator.</div>`; say(r.fr);
    };
    document.getElementById('cGo').onclick = go;
    document.getElementById('cIn').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    z.querySelectorAll('[data-say]').forEach(b => b.onclick = () => say(b.dataset.say));
    const REAL = [['information', 'information'], ['université', 'university'], ['qualité', 'quality'], ['fameux', 'famous'], ['histoire', 'history'], ['typique', 'typical'], ['acteur', 'actor'], ['finalement', 'finally'], ['énergie', 'energy'], ['nécessaire', 'necessary']];
    document.getElementById('cQuiz').onclick = () => quiz('Real friend or false friend?', Drill.shuffle([...Drill.shuffle(FALSE).slice(0, 5).map(f => ({ prompt: `Does « ${f[1]} » mean “${f[0]}”?`, kind: 'choose', answer: `No — it means “${f[2]}”`, options: ['Yes'], explain: `For “${f[0]}” say « ${f[3]} ».` })),
      ...Drill.shuffle(REAL).slice(0, 5).map(r => ({ prompt: `Does « ${r[0]} » mean “${r[1]}”?`, kind: 'choose', answer: 'Yes', options: ['No — false friend'], explain: 'A true cognate.' }))]));
  }

  // ================= Past tenses =================
  const STORY = [
    ['Hier soir, il', 'pleuvoir', 'pleuvait', 'a plu', 'imp', 'Weather and background → imparfait.'],
    ['Je', 'regarder', 'regardais', 'ai regardé', 'imp', 'An action in progress (interrupted later) → imparfait.'],
    ['un film quand le téléphone', 'sonner', 'sonnait', 'a sonné', 'pc', 'A sudden event that interrupts → passé composé.'],
    ["C'", 'être', 'était', 'a été', 'imp', 'Description → imparfait.'],
    ['Marc. Il', 'vouloir', 'voulait', 'a voulu', 'imp', 'A state of mind → imparfait.'],
    ['sortir. Alors je', 'prendre', 'prenais', 'ai pris', 'pc', 'One completed action that moves the story on → passé composé.'],
    ['mon manteau et nous', 'aller', 'allions', 'sommes allés', 'pc', 'Next event in the sequence → passé composé.'],
    ['au café. Il y', 'avoir', 'avait', 'a eu', 'imp', '« Il y avait » describes the scene → imparfait.'],
    ['beaucoup de monde.', '', '', '', '', '']
  ];
  let past = [];
  function drawPast(z) {
    const done = past.length, cur = STORY[done];
    const pcs = past.map((p, k) => ({ k, kind: STORY[k][4] })), events = pcs.filter(p => p.kind === 'pc'), bgs = pcs.filter(p => p.kind === 'imp');
    let txt = '';
    STORY.forEach((s, k) => { txt += esc(s[0]) + (s[0].endsWith("'") ? '' : ' ') + (k < done ? `<b class="${s[4]}">${esc(past[k])}</b> ` : k === done && s[1] ? `<span class="blank">(${esc(s[1])})</span> ` : s[1] ? '<span class="sub">…</span> ' : ''); });
    z.innerHTML = `<div class="rules" style="margin-bottom:12px">
        <div class="rule"><div><b class="imp">Imparfait</b><span>the background: weather, descriptions, feelings, what was going on, habits</span></div><div class="ex"><span>il pleuvait · j'étais fatigué · je dormais</span></div></div>
        <div class="rule"><div><b class="pc">Passé composé</b><span>the events: what happened, one after another</span></div><div class="ex"><span>le téléphone a sonné · j'ai ouvert la porte</span></div></div></div>
      <div class="tl"><svg viewBox="0 0 320 70" width="100%" height="70" aria-hidden="true"><line x1="10" y1="40" x2="310" y2="40" stroke="var(--line)" stroke-width="3"/>
        ${bgs.map((b, k) => `<rect x="${10 + k * 8}" y="${16 + k * 5}" width="${300 - k * 16}" height="6" rx="3" fill="#ffc93c" opacity=".8"/>`).join('')}
        ${events.map((e, k) => `<circle cx="${70 + k * 90}" cy="40" r="9" fill="#e5383b"/><text x="${70 + k * 90}" y="64" text-anchor="middle" font-size="11" fill="currentColor">${esc(past[e.k])}</text>`).join('')}</svg>
        <small class="sub">Yellow bars = background (imparfait) · red dots = events (passé composé)</small></div>
      <p class="story2">${txt}</p>
      ${cur && cur[1] ? `<p class="sub">Which form fits « ${esc(cur[1])} »?</p><div class="opts row"><button class="opt" data-f="${esc(cur[2])}">${esc(cur[2])}</button><button class="opt" data-f="${esc(cur[3])}">${esc(cur[3])}</button></div><div id="pFb"></div>`
        : `<div class="fb good"><b>Story complete!</b><span>Read it aloud and notice: yellow sets the scene, red moves the story.</span><div class="ctrl"><button class="btn" id="pSay">▶ Hear the story</button><button class="btn ghost" id="pAgain">Start again</button></div></div>`}`;
    z.querySelectorAll('[data-f]').forEach(b => b.onclick = () => {
      const ok = b.dataset.f === (cur[4] === 'imp' ? cur[2] : cur[3]);
      if (ok) Game.right(); else Game.wrong();
      document.getElementById('pFb').innerHTML = `<div class="fb ${ok ? 'good' : 'bad'}"><b>${ok ? 'Oui !' : 'Pas tout à fait.'}</b><span>${esc(cur[5])}</span><button class="btn big" id="pNext">Continue</button></div>`;
      z.querySelectorAll('[data-f]').forEach(x => x.disabled = true);
      document.getElementById('pNext').onclick = () => { past.push(cur[4] === 'imp' ? cur[2] : cur[3]); if (past.length === STORY.length - 1) Game.add(5, null); drawPast(z); addReader(z); };
    });
    const ps = document.getElementById('pSay'); if (ps) ps.onclick = () => say(STORY.map((s, k) => s[0] + (s[0].endsWith("'") ? '' : ' ') + (past[k] || '')).join(' ').replace(/\s+/g, ' '));
    const pa = document.getElementById('pAgain'); if (pa) pa.onclick = () => { past = []; drawPast(z); addReader(z); };
  }

  // ================= Spoken French =================
  const SPOKEN = [
    ['Nous allons au cinéma.', 'On va au cinéma.', '« on » replaces « nous » in everyday speech (verb in the il form).'],
    ['Je ne sais pas.', 'Je sais pas. (“chais pas”)', 'The « ne » of the negative is usually dropped when speaking.'],
    ['Il y a un problème.', 'Y a un problème.', '« il y a » shrinks to « y a ».'],
    ['Tu es fatigué ?', "T'es fatigué ?", '« tu » before a vowel often becomes « t\' ».'],
    ['Cela ne fait rien.', 'Ça fait rien.', '« cela » is written; « ça » is spoken.'],
    ['Est-ce que tu viens ?', 'Tu viens ?', 'Questions are often just a statement with rising intonation.'],
    ['Viens-tu ?', 'Tu viens ?', 'Inversion (Viens-tu ?) is formal and written.'],
    ['Oui.', 'Ouais.', 'Casual “yeah”.'],
    ['Donc…', 'Du coup…', 'A very common spoken linker: “so…”.'],
    ['Il est vraiment bien.', "Il est trop bien.", '« trop » = “really, so” in casual speech.']
  ];
  function drawSpoken(z) {
    z.innerHTML = `<p class="sub">Written French and spoken French are two registers. Learn both: write the left, understand (and later say) the right.</p>
      <div class="rules">${SPOKEN.map(s => `<div class="rule"><div class="two"><button class="link" data-say="${esc(s[0])}"><small>Written</small>${esc(s[0])}</button><button class="link" data-say="${esc(s[1])}"><small>Spoken</small>${esc(s[1])}</button></div><div class="ex"><span>${esc(s[2])}</span></div></div>`).join('')}</div>
      <h3>Three ways to ask a question</h3><div class="rules">${[['Tu parles anglais ?', 'everyday — rising voice'], ['Est-ce que tu parles anglais ?', 'neutral — safe everywhere'], ['Parles-tu anglais ?', 'formal — writing, speeches']].map(q => `<div class="rule"><div><button class="link" data-say="${esc(q[0])}"><b>${esc(q[0])}</b></button><span>${esc(q[1])}</span></div></div>`).join('')}</div>`;
    z.querySelectorAll('[data-say]').forEach(b => b.onclick = () => say(b.dataset.say.replace(/\(.*\)/, '')));
  }

  // ================= Shell =================
  const TABS = [['gender', 'Gender'], ['verbs', 'Verbs'], ['order', 'Word order'], ['cognates', 'Cognates'], ['past', 'Past tenses'], ['spoken', 'Spoken']];
  function open(t, container, onExit) { tab = t || tab; box = container; exit = onExit; draw(); window.scrollTo(0, 0); }
  function draw() {
    box.innerHTML = `<button class="link back" id="grBack">← Back</button><h3 class="sth">How French works</h3>
      <div class="seg scroll2" role="tablist">${TABS.map(([k, n]) => `<button role="tab" aria-selected="${tab === k}" data-gt="${k}">${n}</button>`).join('')}</div><div id="grZone"></div>`;
    document.getElementById('grBack').onclick = () => { ReadAloud.stop(); exit(); };
    box.querySelectorAll('[data-gt]').forEach(b => b.onclick = () => { ReadAloud.stop(); tab = b.dataset.gt; draw(); });
    const z = document.getElementById('grZone');
    ({ gender: drawGender, verbs: drawVerbs, order: drawOrder, cognates: drawCognates, past: drawPast, spoken: drawSpoken })[tab](z);
    addReader(z);
  }
  // Read aloud: build what Ada says for the tool on screen, tied to the elements she highlights.
  function addReader(z) {
    const T = { gender: 'Listen: gender rules', verbs: 'Listen: this verb', order: 'Listen: this sentence', cognates: 'Listen: cognates', past: 'Listen: the two past tenses', spoken: 'Listen: spoken French' };
    ReadAloud.bar(z, () => readSegs(z), T[tab]);
  }
  function readSegs(z) {
    const segs = [], intro = z.querySelector('p.sub'), fr = t => ({ lang: 'fr', t });
    if (intro && tab !== 'past') segs.push({ text: intro.textContent, el: intro });
    if (tab === 'gender') {
      const els = [...z.querySelectorAll('.rule')], rules = [...G_RULES.filter(r => r[1] === 'f'), ...G_RULES.filter(r => r[1] === 'm')];
      rules.forEach((r, k) => {
        const el = els[k];
        segs.push({ text: `Words ending in « ${r[0]} » are ${r[2]} ${r[1] === 'f' ? 'feminine' : 'masculine'}.`, el });
        r[3].forEach(e => segs.push({ parts: [fr(e)], el, repeat: true }));
        if (r[4].length) segs.push({ text: `Exceptions: « ${r[4].join(' », « ')} ».`, el });
      });
    } else if (tab === 'verbs') {
      const how = z.querySelector('.conj').previousElementSibling;
      segs.push({ text: how.textContent, el: how });
      const rows = [...z.querySelectorAll('.crow')];
      rows.forEach(r => segs.push({ parts: [fr(r.dataset.say)], el: r, repeat: true }));
      const same = rows.filter(r => r.querySelector('.same'));
      if (same.length > 1) {
        segs.push({ text: 'Now listen: these forms are spelled differently, but they sound exactly the same.', el: z.querySelector('.tip') });
        same.forEach(r => segs.push({ parts: [fr(r.dataset.say)], el: r }));
      }
    } else if (tab === 'order') {
      segs.push({ parts: [fr(z.querySelector('.fr').textContent)], el: z.querySelector('.blocks'), repeat: true });
      z.querySelectorAll('.notes2 li').forEach(li => segs.push({ text: li.textContent, el: li }));
    } else if (tab === 'cognates') {
      const els = [...z.querySelectorAll('.rule')];
      C_RULES.forEach((r, k) => {
        const pairs = r[2].split(', ').map(x => x.split(' → ')).filter(p => p.length === 2);
        segs.push({ text: pairs.map(p => `${p[0]} becomes « ${p[1].replace(/\(.*\)/, '').trim()} ».`).join(' '), el: els[k], repeat: true, repeatText: pairs[0][1].replace(/\(.*\)/, '').trim() });
      });
      FALSE.forEach((f, k) => segs.push({ text: `False friend: « ${f[1]} » means ${f[2]}, not ${f[0]}. For ${f[0]}, say « ${f[3]} ».`, el: els[C_RULES.length + k], repeat: true, repeatText: f[3] }));
    } else if (tab === 'past') {
      const rl = z.querySelectorAll('.rule');
      segs.push({ text: 'The imparfait is the background: weather, descriptions, feelings, what was going on, and habits. For example: « il pleuvait », « j\'étais fatigué », « je dormais ».', el: rl[0] });
      segs.push({ text: 'The passé composé is for the events: what happened, one after another. For example: « le téléphone a sonné », « j\'ai ouvert la porte ».', el: rl[1] });
      const story = z.querySelector('.story2');
      if (past.length === STORY.length - 1) {
        segs.push({ text: 'Now the whole story.', el: story });
        const full = STORY.map((s, k) => s[0] + (s[0].endsWith("'") ? '' : ' ') + (past[k] || '')).join(' ').replace(/\s+/g, ' ');
        full.split(/(?<=\.)\s+/).forEach(sen => segs.push({ parts: [fr(sen)], el: story, repeat: true }));
      } else segs.push({ text: 'Complete the story below, then listen again to hear it read in full.', el: story });
    } else if (tab === 'spoken') {
      const els = [...z.querySelectorAll('.rule')];
      SPOKEN.forEach((s, k) => segs.push({ text: `Written: « ${s[0]} ». Spoken: « ${s[1].replace(/\(.*\)/, '').trim()} ». ${s[2]}`, el: els[k], repeat: true, repeatText: s[1].replace(/\(.*\)/, '').trim() }));
      [['Tu parles anglais ?', 'everyday, with a rising voice'], ['Est-ce que tu parles anglais ?', 'neutral, safe everywhere'], ['Parles-tu anglais ?', 'formal, for writing and speeches']].forEach((q, k) =>
        segs.push({ text: `« ${q[0]} » — ${q[1]}.`, el: els[SPOKEN.length + k], repeat: true, repeatText: q[0] }));
    }
    return segs;
  }
  function quiz(title, items) {
    document.body.classList.add('focus');
    Drill.run({ title, items, onFinish: (right, total) => {
      Game.add(5 + right, null); Game.sound.done(); if (right === total) Game.confetti();
      box.innerHTML = `<div class="done"><div class="big">${right >= total * 0.8 ? '🏆' : '💪'}</div><h3>${right} of ${total} right</h3><p>+${5 + right} XP</p><button class="btn big" id="qBack">Back</button></div>`;
      document.getElementById('qBack').onclick = () => { document.body.classList.remove('focus'); draw(); };
    } }, box, () => { document.body.classList.remove('focus'); draw(); });
  }

  // For the voice recorder: the read-aloud parts of a tool, built off-screen. opts.inf = a verb for the verb tool.
  function segsFor(t, opts = {}) {
    const keep = { tab, past, vSel: Object.assign({}, vSel) };
    const z = document.createElement('div'); z.style.display = 'none'; document.body.appendChild(z);
    tab = t;
    if (t === 'past') past = STORY.slice(0, -1).map(s => s[4] === 'imp' ? s[2] : s[3]);
    if (opts.inf) vSel = { inf: opts.inf, tense: opts.tense || 'present' };
    let out = [];
    try { ({ gender: drawGender, verbs: drawVerbs, order: drawOrder, cognates: drawCognates, past: drawPast, spoken: drawSpoken })[t](z); out = readSegs(z).map(s => s.parts || ReadAloud.parse(s.text || '')); }
    finally { tab = keep.tab; past = keep.past; vSel = keep.vSel; z.remove(); }
    return out;
  }
  return { open, segsFor, guessGender, buildSentence: s => { const k = ws; ws = Object.assign({}, ws, s); const r = buildSentence(); ws = k; return r; }, convert };
})();
