// Parle — one "pattern lesson" per stage: the rule behind the stage, then 8 drills generated from it,
// so you practise the rule on sentences you haven't memorised.
window.Patterns = (() => {
  const pick = a => a[Math.random() * a.length | 0];
  const sh = a => Drill.shuffle(a);
  const vowel = w => /^[aeiouyhéèêàâîôûœ]/i.test(w);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const agree = (adj, g) => { // simple agreement for the words used below
    const f = { français: 'française', nigérian: 'nigériane' }[adj] || (adj.endsWith('e') ? adj : adj + 'e');
    return { m: adj, f, mp: /[sx]$/.test(adj) ? adj : adj + 's', fp: f + 's' }[g];
  };
  const verbForm = (v, t, i) => Verbs.form(v, t, i);

  const P = {
    1: { title: 'tu or vous?', rule: '« vous » is polite (work, strangers, older people) and also plural. « tu » is for friends, family and children. The verb changes with it.',
      ex: ['Comment allez-vous ?', 'Comment vas-tu ?'],
      make() {
        const who = pick([['your boss', 'v'], ['a friend', 't'], ['a shopkeeper', 'v'], ['your little brother', 't'], ['an older stranger', 'v'], ['a colleague you know well', 't'], ['a doctor', 'v'], ['your cousin', 't']]);
        const ph = pick([['How are you?', 'Comment allez-vous ?', 'Comment vas-tu ?'], ['Excuse me', 'Excusez-moi', 'Excuse-moi'], ['Please', "S'il vous plaît", "S'il te plaît"], ['And you?', 'Et vous ?', 'Et toi ?'], ['Do you speak English?', 'Vous parlez anglais ?', 'Tu parles anglais ?']]);
        const a = who[1] === 'v' ? ph[1] : ph[2];
        return { prompt: `Say “${ph[0]}” to ${who[0]}`, kind: 'choose', answer: a, options: [who[1] === 'v' ? ph[2] : ph[1]], explain: who[1] === 'v' ? 'Polite situation → vous.' : 'Someone close → tu.' };
      } },
    2: { title: 'être + agreement', rule: 'être (to be): je suis, tu es, il/elle est, nous sommes, vous êtes, ils/elles sont. Describing words agree: add -e for a woman, -s for plural.',
      ex: ['Je suis fatigué.', 'Elle est fatiguée.', 'Ils sont mariés.'],
      make() {
        const s = pick([['I (a man)', 'Je suis', 'm'], ['I (a woman)', 'Je suis', 'f'], ['He', 'Il est', 'm'], ['She', 'Elle est', 'f'], ['We (two men)', 'Nous sommes', 'mp'], ['We (two women)', 'Nous sommes', 'fp'], ['They (women)', 'Elles sont', 'fp'], ['They (men)', 'Ils sont', 'mp']]);
        const a = pick([['Nigerian', 'nigérian'], ['tired', 'fatigué'], ['married', 'marié'], ['French', 'français'], ['tall', 'grand']]);
        const right = `${s[1]} ${agree(a[1], s[2])}.`;
        const wrong = ['m', 'f', 'mp', 'fp'].filter(g => agree(a[1], g) !== agree(a[1], s[2])).map(g => `${s[1]} ${agree(a[1], g)}.`);
        return { prompt: `${s[0]}: “${a[0]}”`, kind: 'choose', answer: right, options: [...new Set(wrong)].slice(0, 3), explain: `${a[1]} agrees with the subject (${s[2].startsWith('f') ? 'feminine' : 'masculine'}${s[2].endsWith('p') ? ', plural' : ''}).` };
      } },
    3: { title: 'Building numbers', rule: '17–19 = dix + 7…9. Tens + a hyphen (trente-deux), but « et un » for 21, 31… 71. 70 = 60 + 10, 80 = 4 × 20, 90 = 4 × 20 + 10.',
      ex: ['dix-sept', 'vingt et un', 'soixante-quinze', 'quatre-vingt-dix-huit'],
      make() {
        const n = pick([17, 18, 19, 21, 31, 45, 58, 61, 70, 71, 75, 79, 80, 81, 88, 90, 91, 96, 99]);
        const w = FrNum.words(n), near = [...new Set([n + 1, n - 1, n + 10, n - 10].filter(x => x > 0 && x < 100).map(FrNum.words))].filter(x => x !== w);
        return Math.random() < 0.5 ? { prompt: `How do you say ${n}?`, kind: 'choose', answer: w, options: near.slice(0, 3), explain: '' } : { prompt: 'Write in figures the number you hear', say: w, kind: 'type', answer: String(n), explain: `${n} = ${w}` };
      } },
    4: { title: 'my, your, his/her', rule: 'The possessive matches the THING owned, not the owner: mon (m), ma (f), mes (plural). Before a vowel, use mon even for feminine words: mon amie.',
      ex: ['mon père', 'ma mère', 'mes enfants', 'mon amie'],
      make() {
        const o = pick([['my', 'mon', 'ma', 'mes'], ['your (tu)', 'ton', 'ta', 'tes'], ['his / her', 'son', 'sa', 'ses']]);
        const n = pick([['father', 'père', 'm'], ['mother', 'mère', 'f'], ['brother', 'frère', 'm'], ['sister', 'sœur', 'f'], ['children', 'enfants', 'p'], ['friend (a woman)', 'amie', 'fv'], ['family', 'famille', 'f'], ['parents', 'parents', 'p'], ['son', 'fils', 'm'], ['daughter', 'fille', 'f'], ['school', 'école', 'fv']]);
        const k = n[2] === 'p' ? 3 : n[2] === 'f' ? 2 : 1, a = `${o[k]} ${n[1]}`;
        return { prompt: `${o[0]} ${n[0]}`, kind: 'choose', answer: a, options: [1, 2, 3].filter(x => x !== k).map(x => `${o[x]} ${n[1]}`), explain: n[2] === 'fv' ? `« ${n[1]} » is feminine but starts with a vowel → ${o[1]}.` : `« ${n[1]} » is ${n[2] === 'p' ? 'plural' : n[2] === 'f' ? 'feminine' : 'masculine'}.` };
      } },
    5: { title: '-er verbs in the present', rule: 'Most verbs end in -er. Take off -er and add: -e, -es, -e, -ons, -ez, -ent. je, tu, il and ils all SOUND the same: parle / parles / parle / parlent.',
      ex: ['je travaille', 'nous travaillons', 'vous travaillez'],
      make() {
        const v = pick(['parler', 'travailler', 'regarder', 'manger', 'habiter', 'aimer', 'écouter', 'chercher']), i = Math.random() * 6 | 0, rows = Verbs.table(v, 'present');
        const opts = [...new Set(rows.map(r => r.full.split(' ').slice(1).join(' ') || r.full))];
        const ans = rows[i].full;
        return { prompt: `${Verbs.PERSONS[i]} + ${v}`, kind: Math.random() < 0.6 ? 'choose' : 'type', answer: ans, options: rows.filter((r, k) => k !== i).map(r => r.full.replace(/^\S+ /, rows[i].full.split(' ')[0] + ' ').replace(/^j'(\S+) /, "j'$1 ")).filter(x => x !== ans).slice(0, 3), explain: Verbs.how(v, 'present') };
      } },
    6: { title: 'Telling the time', rule: '« Il est … heure(s) »: et quart (15), et demie (30), moins le quart (45 = quarter to the next hour), moins dix (50).',
      ex: ['Il est trois heures et quart.', 'Il est six heures moins le quart.'],
      make() {
        const h = 1 + (Math.random() * 11 | 0), m = pick([0, 15, 30, 45, 10, 50]);
        const hw = x => (x === 1 ? 'une heure' : FrNum.words(x) + ' heures');
        const say = (hh, mm) => mm === 0 ? `Il est ${hw(hh)}.` : mm === 15 ? `Il est ${hw(hh)} et quart.` : mm === 30 ? `Il est ${hw(hh)} et demie.` : mm === 45 ? `Il est ${hw(hh % 12 + 1)} moins le quart.` : mm === 10 ? `Il est ${hw(hh)} dix.` : `Il est ${hw(hh % 12 + 1)} moins dix.`;
        const a = say(h, m), opts = [...new Set([0, 15, 30, 45, 10, 50].filter(x => x !== m).map(x => say(h, x)))];
        return { prompt: `${h}:${String(m).padStart(2, '0')}`, kind: 'choose', answer: a, options: sh(opts).slice(0, 3), explain: m >= 45 ? 'From :45 on, count back from the next hour.' : '' };
      } },
    7: { title: 'Some: du, de la, de l\', des', rule: 'For “some” French uses du (masculine), de la (feminine), de l\' (before a vowel), des (plural). You can\'t leave it out: “Je voudrais du pain.”',
      ex: ['du pain', 'de la viande', "de l'eau", 'des fruits'],
      make() {
        const n = pick([['bread', 'pain', 'm'], ['water', 'eau', 'v'], ['meat', 'viande', 'f'], ['rice', 'riz', 'm'], ['fruit', 'fruits', 'p'], ['coffee', 'café', 'm'], ['salad', 'salade', 'f'], ['oil', 'huile', 'v'], ['cheese', 'fromage', 'm'], ['soup', 'soupe', 'f']]);
        const art = { m: 'du ', f: 'de la ', v: "de l'", p: 'des ' }, a = `Je voudrais ${art[n[2]]}${n[1]}.`;
        return { prompt: `I'd like some ${n[0]}`, kind: 'choose', answer: a, options: Object.keys(art).filter(k => k !== n[2]).map(k => `Je voudrais ${art[k]}${n[1]}.`), explain: { m: 'masculine', f: 'feminine', v: 'starts with a vowel', p: 'plural' }[n[2]] + ` → ${art[n[2]].trim()}` };
      } },
    8: { title: 'Negative + de', rule: '« ne … pas » goes around the verb. After a negative, du / de la / des all become « de » (d\' before a vowel): J\'ai du pain → Je n\'ai pas de pain.',
      ex: ["Je n'ai pas de pain.", "Je ne veux pas d'eau."],
      make() {
        const n = pick([['pain', 'm'], ['eau', 'v'], ['viande', 'f'], ['riz', 'm'], ['fruits', 'p'], ['café', 'm'], ['huile', 'v']]), v = pick([["J'ai", "Je n'ai pas"], ['Je veux', 'Je ne veux pas'], ['Je mange', 'Je ne mange pas'], ['Il achète', "Il n'achète pas"]]);
        const art = { m: 'du ', f: 'de la ', v: "de l'", p: 'des ' }[n[1]], de = vowel(n[0]) ? "d'" : 'de ';
        return { prompt: `Make it negative: ${v[0]} ${art}${n[0]}.`, kind: 'build', answer: `${v[1]} ${de}${n[0]}`, extra: [art.trim(), 'ne'].filter(x => !`${v[1]} ${de}`.includes(x + ' ')).slice(0, 2), explain: 'After pas: de / d\'.' };
      } },
    9: { title: 'à + le = au', rule: 'à + le → au, à + les → aux; à la and à l\' stay as they are. « Je vais au marché, à la banque, à l\'hôtel, aux toilettes. »',
      ex: ['au marché', 'à la gare', "à l'hôtel", 'aux magasins'],
      make() {
        const p = pick([['the market', 'marché', 'm'], ['the bank', 'banque', 'f'], ['the airport', 'aéroport', 'v'], ['the shops', 'magasins', 'p'], ['the station', 'gare', 'f'], ['the hotel', 'hôtel', 'v'], ['the cinema', 'cinéma', 'm'], ['the office', 'bureau', 'm']]);
        const A = { m: 'au ', f: 'à la ', v: "à l'", p: 'aux ' };
        return { prompt: `I'm going to ${p[0]}`, kind: 'choose', answer: `Je vais ${A[p[2]]}${p[1]}.`, options: Object.keys(A).filter(k => k !== p[2]).map(k => `Je vais ${A[k]}${p[1]}.`), explain: '' };
      } },
    10: { title: 'à, en, au with places', rule: 'à + a city (à Lyon). en + feminine countries, most ending in -e (en France). au + masculine countries (au Nigeria). aux + plural (aux États-Unis).',
      ex: ["J'habite à Paris.", 'en France', 'au Nigeria', 'aux États-Unis'],
      make() {
        const p = pick([['Paris', 'Paris', 'c'], ['Lagos', 'Lagos', 'c'], ['France', 'France', 'f'], ['Nigeria', 'Nigeria', 'm'], ['the United States', 'États-Unis', 'p'], ['Canada', 'Canada', 'm'], ['Belgium', 'Belgique', 'f'], ['Japan', 'Japon', 'm'], ['Italy', 'Italie', 'f'], ['Ghana', 'Ghana', 'm'], ['Abuja', 'Abuja', 'c']]);
        const A = { c: 'à ', f: 'en ', m: 'au ', p: 'aux ' };
        return { prompt: `I live in ${p[0]}`, kind: 'choose', answer: `J'habite ${A[p[2]]}${p[1]}.`, options: Object.keys(A).filter(k => k !== p[2]).map(k => `J'habite ${A[k]}${p[1]}.`), explain: { c: 'A city → à.', f: 'A feminine country → en.', m: 'A masculine country → au.', p: 'A plural country → aux.' }[p[2]] };
      } },
    11: { title: 'Adjectives: where and which form', rule: 'Most adjectives go AFTER the noun (une voiture rouge). Short common ones of Beauty, Age, Goodness and Size go BEFORE (une grande voiture). They agree in gender and number.',
      ex: ['une voiture rouge', 'une grande voiture', 'un nouveau rapport', 'des collègues intéressants'],
      make() {
        const n = pick([['car', 'voiture', 'f', 'une'], ['report', 'rapport', 'm', 'un'], ['office', 'bureau', 'm', 'un'], ['house', 'maison', 'f', 'une'], ['colleagues', 'collègues', 'mp', 'des']]);
        const a = pick([['big', 'grand', 'b'], ['new', 'nouveau', 'b'], ['red', 'rouge', 'a'], ['interesting', 'intéressant', 'a'], ['small', 'petit', 'b'], ['black', 'noir', 'a']]);
        const F = { nouveau: { m: 'nouveau', f: 'nouvelle', mp: 'nouveaux', fp: 'nouvelles' } };
        const form = (F[a[1]] || { m: a[1], f: a[1].endsWith('e') ? a[1] : a[1] + 'e', mp: a[1] + 's', fp: (a[1].endsWith('e') ? a[1] : a[1] + 'e') + 's' })[n[2]];
        const wrongForm = (F[a[1]] || { m: a[1] })['m'] === form ? (F[a[1]] ? F[a[1]].f : a[1] + 'e') : a[1];
        const before = `${n[3]} ${form} ${n[1]}`, after = `${n[3]} ${n[1]} ${form}`, ans = a[2] === 'b' ? before : after;
        return { prompt: `a ${a[0]} ${n[0]}`.replace('a big colleagues', 'big colleagues').replace(/^a (\w+) colleagues/, '$1 colleagues'), kind: 'choose', answer: ans, options: [a[2] === 'b' ? after : before, `${n[3]} ${wrongForm} ${n[1]}`.replace(ans, ''), `${n[3]} ${n[1]} ${wrongForm}`].filter(x => x && x !== ans), explain: a[2] === 'b' ? `« ${a[1]} » is a BAGS adjective → before the noun.` : `« ${a[1]} » goes after the noun.` };
      } },
    12: { title: 'Passé composé: avoir or être?', rule: 'Most verbs: avoir + participle (j\'ai mangé). Verbs of movement and change of state (aller, venir, arriver, partir, rester…) and all reflexive verbs use être, and the participle agrees: elle est allée.',
      ex: ["J'ai mangé.", 'Elle est allée au marché.', 'Nous sommes arrivés.'],
      make() {
        const v = pick(['manger', 'regarder', 'finir', 'prendre', 'faire', 'voir', 'aller', 'arriver', 'partir', 'venir', 'rester']), i = pick([0, 2, 3, 5]);
        const sub = pick(i === 2 ? [['il', 'm'], ['elle', 'f']] : i === 5 ? [['ils', 'm'], ['elles', 'f']] : [[i === 0 ? 'je' : 'nous', 'm']]);
        const etre = Verbs.info(v).aux === 'être', pp = Verbs.participle(v);
        const pres = x => Verbs.table(x, 'present')[i].stem;
        const agreeE = pp + (sub[1] === 'f' ? 'e' : '') + (i >= 3 ? 's' : '');
        const subj = (s, w) => (s === 'je' && vowel(w) ? "j'" : s + ' ');
        const right = `${subj(sub[0], etre ? pres('être') : pres('avoir'))}${etre ? pres('être') : pres('avoir')} ${etre ? agreeE : pp}`;
        const wrong1 = `${subj(sub[0], etre ? pres('avoir') : pres('être'))}${etre ? pres('avoir') : pres('être')} ${pp}`;
        return { prompt: `${sub[0]} + ${v} (passé composé)`, kind: 'choose', answer: cap(right) + '.', options: [cap(wrong1) + '.', etre && agreeE !== pp ? cap(`${subj(sub[0], pres('être'))}${pres('être')} ${pp}`) + '.' : cap(`${subj(sub[0], pres('avoir'))}${pres('avoir')} ${pp}s`) + '.'], explain: etre ? `${v} uses être, so the participle agrees with ${sub[0]}.` : `${v} uses avoir.` };
      } },
    13: { title: 'Futur proche', rule: 'aller (je vais, tu vas, il va, nous allons, vous allez, ils vont) + an infinitive = “going to…”. Negative: je ne vais pas sortir.',
      ex: ['Je vais manger.', 'Nous allons partir.', 'Il va pleuvoir.'],
      make() {
        const s = pick([['I', 0, 'Je'], ['You (tu)', 1, 'Tu'], ['He', 2, 'Il'], ['We', 3, 'Nous'], ['You (vous)', 4, 'Vous'], ['They', 5, 'Ils']]);
        const v = pick([['eat', 'manger'], ['leave', 'partir'], ['work', 'travailler'], ['call Marc', 'appeler Marc'], ['travel', 'voyager'], ['sleep', 'dormir']]);
        const al = Verbs.table('aller', 'present')[s[1]].stem;
        return { prompt: `${s[0]} ${s[1] === 2 ? 'is' : s[1] === 0 ? 'am' : 'are'} going to ${v[0]}`, kind: 'build', answer: `${s[2]} ${al} ${v[1]}`, extra: sh(['allons', 'va', 'vais', 'vont', 'allez', 'vas'].filter(x => x !== al)).slice(0, 2), explain: `aller (${al}) + infinitive.` };
      } },
    14: { title: 'Three ways to ask', rule: 'Add a question mark and raise your voice (Tu viens ?), put « est-ce que » in front (Est-ce que tu viens ?), or swap subject and verb with a hyphen (Viens-tu ?).',
      ex: ['Tu viens ?', 'Est-ce que tu viens ?', 'Viens-tu ?'],
      make() {
        const q = pick([['Tu viens', 'Viens-tu ?'], ['Vous parlez anglais', 'Parlez-vous anglais ?'], ['Il travaille ici', 'Travaille-t-il ici ?'], ['Tu as faim', 'As-tu faim ?'], ['Vous habitez à Paris', 'Habitez-vous à Paris ?'], ['Elle aime le café', 'Aime-t-elle le café ?']]);
        const way = pick(['est', 'inv']);
        const est = 'Est-ce ' + (vowel(q[0]) ? "qu'" + q[0].toLowerCase() : 'que ' + q[0].toLowerCase()) + ' ?';
        return way === 'est' ? { prompt: `Ask with « est-ce que »: ${q[0]}.`, kind: 'choose', answer: est, options: [q[1], q[0] + ' est-ce que ?'], explain: 'est-ce que + the normal sentence.' }
          : { prompt: `Ask by inversion: ${q[0]}.`, kind: 'choose', answer: q[1], options: [est, q[0] + ' ?'], explain: q[1].includes('-t-') ? 'A -t- is added between two vowels: travaille-t-il.' : 'Verb, hyphen, subject.' };
      } },
    15: { title: 'avoir mal à', rule: '“My … hurts” = « J\'ai mal à » + the body part, with à + le = au, à + les = aux: j\'ai mal à la tête, au ventre, aux dents, à l\'oreille.',
      ex: ["J'ai mal à la tête.", "J'ai mal au dos.", "J'ai mal aux pieds."],
      make() {
        const b = pick([['head', 'tête', 'f'], ['stomach', 'ventre', 'm'], ['back', 'dos', 'm'], ['throat', 'gorge', 'f'], ['teeth', 'dents', 'p'], ['ear', 'oreille', 'v'], ['feet', 'pieds', 'p'], ['leg', 'jambe', 'f'], ['arm', 'bras', 'm']]);
        const A = { m: 'au ', f: 'à la ', v: "à l'", p: 'aux ' };
        return { prompt: `My ${b[0]} hurt${b[2] === 'p' ? '' : 's'}`, kind: 'choose', answer: `J'ai mal ${A[b[2]]}${b[1]}.`, options: Object.keys(A).filter(k => k !== b[2]).map(k => `J'ai mal ${A[k]}${b[1]}.`), explain: '' };
      } },
    16: { title: 'Object pronouns', rule: 'le (him/it, m), la (her/it, f), les (them) replace the object and go BEFORE the verb: Je vois Marc → Je le vois. Before a vowel: l\'.',
      ex: ['Je le vois.', 'Je la regarde.', "Nous l'aimons."],
      make() {
        const s = pick([['Je vois Marc.', 'Je le vois'], ['Je regarde la télé.', 'Je la regarde'], ['Elle appelle ses parents.', 'Elle les appelle'], ['Nous aimons le film.', "Nous l'aimons"], ['Tu prends le bus.', 'Tu le prends'], ['Il lit le rapport.', 'Il le lit'], ['Je cherche mes clés.', 'Je les cherche'], ['Vous connaissez Ada.', 'Vous la connaissez']]);
        return { prompt: `Replace the object with a pronoun: ${s[0]}`, kind: 'build', answer: s[1], extra: sh(['le', 'la', 'les', 'lui']).filter(x => !s[1].split(' ').includes(x)).slice(0, 2), explain: 'The pronoun goes before the verb.' };
      } },
    17: { title: 'The imparfait', rule: 'Take the nous form of the present, drop -ons, add -ais, -ais, -ait, -ions, -iez, -aient: nous parlons → je parlais. Only être is irregular: j\'étais.',
      ex: ["J'habitais à Lagos.", 'Nous avions une maison.', "C'était bien."],
      make() {
        const v = pick(['parler', 'habiter', 'jouer', 'finir', 'faire', 'avoir', 'être', 'aller', 'prendre', 'boire', 'vouloir']), i = Math.random() * 6 | 0;
        const r = Verbs.table(v, 'imparfait')[i].full, wrong = [Verbs.table(v, 'present')[i].full, Verbs.table(v, 'passe')[i].full, Verbs.table(v, 'futur')[i].full];
        return { prompt: `${Verbs.PERSONS[i]} + ${v} (imparfait)`, kind: 'choose', answer: r, options: wrong.filter(x => x !== r), explain: Verbs.how(v, 'imparfait') };
      } },
    18: { title: 'Imparfait or passé composé?', rule: 'Imparfait = the background (weather, descriptions, feelings, what was going on, habits). Passé composé = the events that move the story (what happened, then what).',
      ex: ['Il pleuvait quand je suis arrivé.', 'Je dormais quand le téléphone a sonné.'],
      make() {
        const f = pick([["Quand j'étais petit, je ___ au football tous les samedis.", 'jouais', 'ai joué', 'A repeated habit → imparfait.'], ['Hier, je ___ le rapport à 9 heures.', 'ai fini', 'finissais', 'One finished event → passé composé.'],
          ['Il ___ très beau ce jour-là.', 'faisait', 'a fait', 'Weather → imparfait.'], ['Je regardais la télé quand Marc ___.', 'a appelé', 'appelait', 'The interruption → passé composé.'],
          ['Elle ___ fatiguée, alors elle est rentrée.', 'était', 'a été', 'A state / feeling → imparfait.'], ["Soudain, quelqu'un ___ à la porte.", 'a frappé', 'frappait', '« Soudain » signals an event → passé composé.'],
          ['Avant, nous ___ à Lagos.', 'habitions', 'avons habité', '« Avant » + an ongoing situation → imparfait.'], ['Ce matin, je ___ le bus de 8 heures.', 'ai pris', 'prenais', 'A single completed action → passé composé.']]);
        return { prompt: f[0], kind: 'choose', answer: f[1], options: [f[2]], explain: f[3] };
      } },
    19: { title: 'Comparing', rule: 'plus … que (more), moins … que (less), aussi … que (as). bon → meilleur (better), bien → mieux. The adjective agrees: elle est plus grande.',
      ex: ['Le train est plus rapide que le bus.', 'Ce café est meilleur.', 'Je parle mieux.'],
      make() {
        const c = pick([['The train is faster than the bus.', 'Le train est plus rapide que le bus.', ['Le train est moins rapide que le bus.', 'Le train est plus rapide comme le bus.']],
          ['This coffee is better.', 'Ce café est meilleur.', ['Ce café est plus bon.', 'Ce café est mieux.']], ['She is as tall as her brother.', 'Elle est aussi grande que son frère.', ['Elle est aussi grand que son frère.', 'Elle est si grande que son frère.']],
          ['I speak better now.', 'Je parle mieux maintenant.', ['Je parle meilleur maintenant.', 'Je parle plus bien maintenant.']], ['This hotel is less expensive.', 'Cet hôtel est moins cher.', ['Cet hôtel est plus cher.', 'Cet hôtel est moins que cher.']],
          ["It's the best restaurant in town.", "C'est le meilleur restaurant de la ville.", ["C'est le plus bon restaurant de la ville.", "C'est le mieux restaurant de la ville."]]]);
        return { prompt: c[0], kind: 'choose', answer: c[1], options: c[2], explain: '' };
      } },
    20: { title: 'The conditional', rule: 'Future stem + imparfait endings: je voudrais, j\'irais, ce serait. Use it to be polite, and after « si » + imparfait: Si j\'avais le temps, je voyagerais.',
      ex: ['Je voudrais un café.', "Si j'avais le temps, je voyagerais."],
      make() {
        const v = pick(['vouloir', 'pouvoir', 'aller', 'être', 'avoir', 'faire', 'aimer', 'voyager'].filter(x => Verbs.LIST.some(l => l[0] === x))), i = Math.random() * 6 | 0;
        const r = Verbs.table(v, 'conditionnel')[i].full, wrong = [Verbs.table(v, 'futur')[i].full, Verbs.table(v, 'imparfait')[i].full];
        return { prompt: `${Verbs.PERSONS[i]} + ${v} → “would …”`, kind: 'choose', answer: r, options: wrong.filter(x => x !== r), explain: Verbs.how(v, 'conditionnel') };
      } },
    21: { title: 'y and en', rule: '« y » replaces à + a place or thing (J\'y vais = I\'m going there). « en » replaces de + something, or a quantity (J\'en ai deux). Both go before the verb.',
      ex: ["J'y vais.", "J'en ai deux.", "Il en parle."],
      make() {
        const s = pick([['Je vais à Paris.', "J'y vais"], ['Je pense à mon travail.', "J'y pense"], ['Elle habite en France.', 'Elle y habite'], ["J'ai trois enfants.", "J'en ai trois"], ['Je veux du café.', "J'en veux"], ['Il parle de son projet.', 'Il en parle'], ['Nous allons au bureau.', 'Nous y allons'], ['Tu as des questions ?', 'Tu en as']]);
        return { prompt: `Replace with y or en: ${s[0]}`, kind: 'choose', answer: s[1], options: [s[1].includes('en') ? s[1].replace(/en\b/, 'y').replace("J'y", "J'y") : s[1].replace(/y\b/, 'en'), s[1].includes("'") ? s[1].replace(/'(y|en)/, 'e le') : s[1].replace(/ (y|en) /, ' le ')].filter(x => x !== s[1]), explain: s[1].includes('en') ? 'de + something / a quantity → en.' : 'à + a place or thing → y.' };
      } },
    22: { title: 'qui, que, où', rule: '« qui » = the subject of the next verb (l\'homme qui parle). « que » = the object (le livre que je lis; qu\' before a vowel). « où » = where / when (la ville où j\'habite).',
      ex: ["L'homme qui travaille avec moi.", 'Le livre que je lis.', "La ville où j'habite."],
      make() {
        const f = pick([["C'est l'homme ___ travaille avec moi.", 'qui'], ["C'est le livre ___ je lis.", 'que'], ["C'est la ville ___ j'habite.", 'où'], ['La femme ___ tu vois est ma sœur.', 'que'],
          ['Le collègue ___ parle français s\'appelle Marc.', 'qui'], ['Le bureau ___ je travaille est loin.', 'où'], ['Le film ___ nous avons vu était bon.', 'que'], ['Le jour ___ je suis arrivé, il pleuvait.', 'où']]);
        return { prompt: f[0], kind: 'choose', answer: f[1], options: ['qui', 'que', 'où'].filter(x => x !== f[1]), explain: { qui: 'Followed directly by a verb → qui.', que: 'Followed by a subject + verb → que.', où: 'A place or a time → où.' }[f[1]] };
      } },
    23: { title: 'The subjunctive', rule: 'After « il faut que », wishes, feelings and doubt: take the ils form of the present (ils partent → part-) and add -e, -es, -e, -ions, -iez, -ent. Learn: sois, aie, fasse, aille, puisse.',
      ex: ['Il faut que je parte.', 'Je veux que tu viennes.'],
      make() {
        const v = pick(['partir', 'venir', 'finir', 'faire', 'être', 'avoir', 'aller', 'pouvoir', 'prendre', 'parler']), i = pick([0, 1, 2, 3, 4]);
        const r = 'Il faut ' + Verbs.table(v, 'subjonctif')[i].full + '.';
        const pres = 'Il faut ' + (/^(il|ils)/.test(Verbs.table(v, 'present')[i].full) ? "qu'" : 'que ') + Verbs.table(v, 'present')[i].full + '.';
        return { prompt: `Il faut que + ${Verbs.PERSONS[i]} + ${v}`, kind: 'choose', answer: r, options: [pres, `Il faut que ${Verbs.PERSONS[i].split('/')[0]} ${v}.`].filter(x => x !== r), explain: Verbs.how(v, 'subjonctif') };
      } },
    24: { title: 'Formal and spoken French', rule: 'In meetings and writing: « nous », full negatives (je ne sais pas), « cela ». In everyday speech: « on », no « ne » (je sais pas), « ça ». Know both.',
      ex: ['Nous allons commencer. / On va commencer.', 'Je ne sais pas. / Je sais pas.'],
      make() {
        const p = pick([['Nous allons au cinéma.', 'On va au cinéma.'], ['Je ne sais pas.', 'Je sais pas.'], ['Il y a un problème.', 'Y a un problème.'], ['Est-ce que tu viens ?', 'Tu viens ?'], ['Cela ne fait rien.', 'Ça fait rien.'], ['Tu es fatigué ?', "T'es fatigué ?"], ['Je ne comprends pas.', 'Je comprends pas.']]);
        const way = pick(['spoken', 'formal']);
        return way === 'spoken' ? { prompt: `How would a friend say it? “${p[0]}”`, kind: 'choose', answer: p[1], options: [p[0]], explain: 'Everyday spoken French.' } : { prompt: `Write it for a formal email: “${p[1]}”`, kind: 'choose', answer: p[0], options: [p[1]], explain: 'Written / formal French.' };
      } }
  };

  // Run the pattern lesson for a stage: rule card, then 8 generated drills.
  function start(sid, box, exit) {
    const p = P[sid]; if (!p) return exit();
    box.innerHTML = `<div class="lhead"><button class="link back" id="ptQuit" aria-label="Quit">${Icon.close({ size: 22 })}</button><div class="bar lbar"><i style="width:0%"></i></div></div>
      <div class="lbody"><span class="eyebrow">Stage ${sid} · how it works</span><h2 class="vh" style="margin-top:6px">${p.title}</h2>
      <div class="ask">${Icon.ada(58)}<div class="bubble" style="font-weight:600;font-size:17px">${p.rule}</div></div>
      <ul class="learn">${p.ex.map(e => `<li><div><b>${e}</b></div><div class="lbtn"><button class="btn ghost" data-say="${e.replace(/"/g, '&quot;')}" aria-label="Hear">▶</button></div></li>`).join('')}</ul>
      <p class="sub">Next: 8 quick exercises made from this rule — new sentences every time.</p></div>
      <div class="lfoot"><button class="btn big" id="ptGo">Practise the pattern</button></div>`;
    document.getElementById('ptQuit').onclick = () => { ReadAloud.stop(); exit(); };
    box.querySelectorAll('[data-say]').forEach(b => b.onclick = () => App.say(b.dataset.say));
    const lb = box.querySelector('.lbody');
    ReadAloud.bar(lb, () => [{ text: p.rule.replace(/<[^>]+>/g, ''), el: lb.querySelector('.bubble') },
      ...[...lb.querySelectorAll('.learn li')].map((li, k) => ({ parts: [{ lang: 'fr', t: p.ex[k] }], el: li, repeat: true }))], 'Listen to the rule');
    document.getElementById('ptGo').onclick = () => {
      ReadAloud.stop();
      const items = []; let guard = 0;
      while (items.length < 8 && guard++ < 40) { try { const it = p.make(); if (it && !items.some(x => x.prompt === it.prompt)) items.push(it); } catch (e) {} }
      Drill.run({ title: p.title, items, onFinish: (right, total) => {
        const path = Store.data.path; path.patterns ||= {}; const first = !path.patterns[sid]; path.patterns[sid] = Math.max(path.patterns[sid] || 0, right); Store.save();
        const xp = first ? 10 : 5; Game.add(xp, 'lesson'); Game.sound.done(); if (right >= 7) Game.confetti();
        box.innerHTML = `<div class="celebrate"><div class="cel-ada">${Icon.ada(140, 'happy', '#e5383b')}</div><h2>Pattern learned!</h2><p>${p.title} — ${right} of ${total} right.</p>
          <div class="cel-tiles"><div><span class="k xp">XP</span><b>+${xp}</b></div><div><span class="k acc">Score</span><b>${right}/${total}</b></div><div><span class="k st">Stage</span><b>${sid}</b></div></div>
          <button class="btn big white" id="ptDone">Continue</button></div>`;
        document.getElementById('ptDone').onclick = () => exit();
      } }, box, exit);
    };
  }
  const done = sid => !!((Store.data.path.patterns || {})[sid]);
  return { start, done, has: sid => !!P[sid], title: sid => P[sid] && P[sid].title, P };
})();
