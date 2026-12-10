// Parle — conjugation engine. Builds every form as stem + ending, the way French grammar works.
// Tenses: present, passé composé, imparfait, futur proche, futur simple, conditionnel, subjonctif, impératif.
window.Verbs = (() => {
  const PERSONS = ['je', 'tu', 'il/elle', 'nous', 'vous', 'ils/elles'];
  const PRON = ['je', 'tu', 'il', 'nous', 'vous', 'ils'];
  const REFL = ['me', 'te', 'se', 'nous', 'vous', 'se'];
  const vowel = w => /^[aeiouyhéèêàâîôûœ]/i.test(w);

  // English meaning, and for regular verbs: aux 'être' or reflexive.
  const LIST = [
    ['parler', 'to speak'], ['aimer', 'to like / love'], ['travailler', 'to work'], ['habiter', 'to live'], ['manger', 'to eat'],
    ['regarder', 'to watch'], ['écouter', 'to listen'], ['commencer', 'to start'], ['chercher', 'to look for'], ['trouver', 'to find'],
    ['donner', 'to give'], ['penser', 'to think'], ['jouer', 'to play'], ['appeler', 'to call'], ['arriver', 'to arrive', 'être'], ['rester', 'to stay', 'être'],
    ['rentrer', 'to go home', 'être'], ['se réveiller', 'to wake up', 'refl'], ['se coucher', 'to go to bed', 'refl'],
    ['finir', 'to finish'], ['choisir', 'to choose'], ['vendre', 'to sell'], ['attendre', 'to wait'], ['répondre', 'to answer'],
    ['être', 'to be'], ['avoir', 'to have'], ['aller', 'to go'], ['faire', 'to do / make'], ['pouvoir', 'can / to be able'], ['vouloir', 'to want'],
    ['venir', 'to come'], ['prendre', 'to take'], ['savoir', 'to know'], ['devoir', 'must / to have to'], ['dire', 'to say'], ['voir', 'to see'],
    ['partir', 'to leave'], ['mettre', 'to put'], ['boire', 'to drink'], ['lire', 'to read'], ['écrire', 'to write']
  ];
  // Irregular: present, past participle, aux, future stem, and subjunctive stems if they break the rule.
  const IRR = {
    'être': { pres: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'], pp: 'été', fut: 'ser', imp: 'ét', subj: ['sois', 'sois', 'soit', 'soyons', 'soyez', 'soient'], imper: ['sois', 'soyons', 'soyez'], same: [[1, 2]] },
    'avoir': { pres: ['ai', 'as', 'a', 'avons', 'avez', 'ont'], pp: 'eu', fut: 'aur', subj: ['aie', 'aies', 'ait', 'ayons', 'ayez', 'aient'], imper: ['aie', 'ayons', 'ayez'], same: [[1, 2]] },
    'aller': { pres: ['vais', 'vas', 'va', 'allons', 'allez', 'vont'], pp: 'allé', aux: 'être', fut: 'ir', subjStem: 'aill', imper: ['va', 'allons', 'allez'], same: [[1, 2]] },
    'faire': { pres: ['fais', 'fais', 'fait', 'faisons', 'faites', 'font'], pp: 'fait', fut: 'fer', subjAll: 'fass' },
    'pouvoir': { pres: ['peux', 'peux', 'peut', 'pouvons', 'pouvez', 'peuvent'], pp: 'pu', fut: 'pourr', subjAll: 'puiss' },
    'vouloir': { pres: ['veux', 'veux', 'veut', 'voulons', 'voulez', 'veulent'], pp: 'voulu', fut: 'voudr', subjStem: 'veuill' },
    'venir': { pres: ['viens', 'viens', 'vient', 'venons', 'venez', 'viennent'], pp: 'venu', aux: 'être', fut: 'viendr' },
    'prendre': { pres: ['prends', 'prends', 'prend', 'prenons', 'prenez', 'prennent'], pp: 'pris', fut: 'prendr' },
    'savoir': { pres: ['sais', 'sais', 'sait', 'savons', 'savez', 'savent'], pp: 'su', fut: 'saur', subjAll: 'sach', imper: ['sache', 'sachons', 'sachez'] },
    'devoir': { pres: ['dois', 'dois', 'doit', 'devons', 'devez', 'doivent'], pp: 'dû', fut: 'devr' },
    'dire': { pres: ['dis', 'dis', 'dit', 'disons', 'dites', 'disent'], pp: 'dit', fut: 'dir' },
    'voir': { pres: ['vois', 'vois', 'voit', 'voyons', 'voyez', 'voient'], pp: 'vu', fut: 'verr' },
    'partir': { pres: ['pars', 'pars', 'part', 'partons', 'partez', 'partent'], pp: 'parti', aux: 'être', fut: 'partir' },
    'mettre': { pres: ['mets', 'mets', 'met', 'mettons', 'mettez', 'mettent'], pp: 'mis', fut: 'mettr' },
    'boire': { pres: ['bois', 'bois', 'boit', 'buvons', 'buvez', 'boivent'], pp: 'bu', fut: 'boir' },
    'lire': { pres: ['lis', 'lis', 'lit', 'lisons', 'lisez', 'lisent'], pp: 'lu', fut: 'lir' },
    'écrire': { pres: ['écris', 'écris', 'écrit', 'écrivons', 'écrivez', 'écrivent'], pp: 'écrit', fut: 'écrir' }
  };
  const E_PRES = { er: ['e', 'es', 'e', 'ons', 'ez', 'ent'], ir: ['is', 'is', 'it', 'issons', 'issez', 'issent'], re: ['s', 's', '', 'ons', 'ez', 'ent'] };
  const E_IMP = ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'], E_FUT = ['ai', 'as', 'a', 'ons', 'ez', 'ont'], E_SUBJ = ['e', 'es', 'e', 'ions', 'iez', 'ent'];

  function info(inf) {
    const row = LIST.find(x => x[0] === inf) || [inf, ''];
    const refl = row[2] === 'refl', base = inf.replace(/^se /, '').replace(/^s'/, '');
    const irr = IRR[base];
    const group = irr ? 'irr' : base.endsWith('er') ? 'er' : base.endsWith('ir') ? 'ir' : 're';
    return { inf, base, en: row[1], refl, irr, group, aux: refl || row[2] === 'être' || (irr && irr.aux === 'être') ? 'être' : 'avoir' };
  }
  // -ger / -cer keep their soft sound before a and o: mangeons, commençons. appeler doubles its l before a silent e.
  function join(v, stem, end) {
    if (v.group === 'er') {
      if (/^[ao]/.test(end)) { if (stem.endsWith('g')) stem += 'e'; else if (stem.endsWith('c')) stem = stem.slice(0, -1) + 'ç'; }
      if (v.base === 'appeler' && /^(e|es|ent)$/.test(end)) stem = 'appell';
    }
    return { stem, end, form: stem + end };
  }
  function present(v) {
    if (v.irr) return v.irr.pres.map(f => ({ stem: f, end: '', form: f }));
    const stem = v.base.slice(0, -2);
    return E_PRES[v.group].map(e => join(v, stem, e));
  }
  function impStem(v) { if (v.irr && v.irr.imp) return v.irr.imp; const n = present(v)[3].form; return n.replace(/ons$/, ''); }
  function imparfait(v) {
    if (v.group === 'er') return E_IMP.map(e => join(v, v.base.slice(0, -2), e));
    const st = impStem(v); return E_IMP.map(e => ({ stem: st, end: e, form: st + e }));
  }
  function futStem(v) { if (v.irr) return v.irr.fut; if (v.base === 'appeler') return 'appeller'; return v.group === 're' ? v.base.slice(0, -1) : v.base; }
  const futur = v => E_FUT.map(e => ({ stem: futStem(v), end: e, form: futStem(v) + e }));
  const conditionnel = v => E_IMP.map(e => ({ stem: futStem(v), end: e, form: futStem(v) + e }));
  function subjonctif(v) {
    if (v.irr && v.irr.subj) return v.irr.subj.map(f => ({ stem: f, end: '', form: f }));
    const ils = present(v)[5].form.replace(/ent$/, ''), nousStem = imparfait(v)[3].stem;
    return E_SUBJ.map((e, i) => {
      let st = (i === 3 || i === 4) ? (v.irr && v.irr.subjAll) || nousStem : (v.irr && (v.irr.subjAll || v.irr.subjStem)) || ils;
      if (v.group === 'er' && (i === 3 || i === 4)) st = v.base.slice(0, -2);
      if (v.irr && v.irr.subjStem && (i === 3 || i === 4)) st = nousStem;
      return { stem: st, end: e, form: st + e };
    });
  }
  function participle(v) {
    if (v.irr) return v.irr.pp;
    return v.base.slice(0, -2) + (v.group === 'er' ? 'é' : v.group === 'ir' ? 'i' : 'u');
  }
  function imperatif(v) {
    if (v.irr && v.irr.imper) return v.irr.imper;
    const p = present(v);
    return [v.group === 'er' ? p[1].form.replace(/s$/, '') : p[1].form, p[3].form, p[4].form];
  }

  // Subject + verb as one string, with je → j' and reflexive pronouns.
  function withSubject(v, i, form) {
    let s = '';
    if (v.refl) { const r = REFL[i]; s = (vowel(form) && r.length === 2 && r !== 'nous' ? r[0] + "'" : r + ' ') + form; }
    else s = form;
    const subj = i === 0 && vowel(s) ? "j'" : PRON[i] + ' ';
    return subj + s;
  }
  const AGREE = ['(e)', '(e)', '', '(e)s', '(e)s', 's'];
  function passeCompose(v) {
    const aux = info(v.aux === 'être' ? 'être' : 'avoir'), ap = present(aux), pp = participle(v);
    return ap.map((a, i) => {
      const agree = v.aux === 'être' ? AGREE[i] : '';
      const r = REFL[i], rp = v.refl ? (vowel(a.form) && r.length === 2 && r !== 'nous' ? r[0] + "'" : r + ' ') : '';
      const txt = (v.refl ? PRON[i] + ' ' + rp : (i === 0 && vowel(a.form) ? "j'" : PRON[i] + ' ')) + a.form + ' ' + pp + agree;
      return { full: txt, aux: a.form, pp: pp + agree };
    });
  }
  function futurProche(v) {
    const al = present(info('aller'));
    return al.map((a, i) => ({ full: PRON[i] + ' ' + a.form + ' ' + (v.refl ? (REFL[i] === 'nous' || REFL[i] === 'vous' ? REFL[i] + ' ' : (vowel(v.base) ? REFL[i][0] + "'" : REFL[i] + ' ')) : '') + v.base, aux: a.form }));
  }

  // Which persons sound exactly the same in speech (the written endings are silent).
  function sameSound(v, tense) {
    if (['imparfait', 'conditionnel', 'subjonctif'].includes(tense)) return [[0, 1, 2, 5]];
    if (tense === 'futur') return [[1, 2]];
    if (tense !== 'present') return [];
    if (v.irr) { if (v.irr.same) return v.irr.same; return [[0, 1, 2]]; }
    return v.group === 'er' ? [[0, 1, 2, 5]] : [[0, 1, 2]];
  }

  const TENSES = [
    ['present', 'Présent', 'now, habits, general truths'], ['passe', 'Passé composé', 'completed events'], ['imparfait', 'Imparfait', 'background, habits in the past'],
    ['proche', 'Futur proche', 'going to…'], ['futur', 'Futur simple', 'will…'], ['conditionnel', 'Conditionnel', 'would…, polite requests'],
    ['subjonctif', 'Subjonctif', 'after il faut que, wishes, doubt'], ['imperatif', 'Impératif', 'orders and instructions']
  ];
  const HOW = {
    present: v => v.irr ? 'Irregular — learn this one by heart.' : v.group === 'er' ? 'Stem (infinitive − er) + -e, -es, -e, -ons, -ez, -ent.' : v.group === 'ir' ? 'Stem (infinitive − ir) + -is, -is, -it, -issons, -issez, -issent.' : 'Stem (infinitive − re) + -s, -s, —, -ons, -ez, -ent.',
    passe: v => `${v.aux === 'être' ? 'être' : 'avoir'} in the present + past participle « ${participle(v)} ».${v.aux === 'être' ? ' With être the participle agrees: add e for a woman, s for plural.' : ''}`,
    imparfait: v => v.irr && v.irr.imp ? 'Special stem « ét- » + -ais, -ais, -ait, -ions, -iez, -aient.' : `Take « nous ${present(v)[3].form} », drop -ons → « ${impStem(v)}- », add -ais, -ais, -ait, -ions, -iez, -aient.`,
    proche: () => 'aller in the present + the infinitive.',
    futur: v => `Future stem « ${futStem(v)}- »${v.irr ? ' (irregular)' : v.group === 're' ? ' (infinitive without the final e)' : ' (the infinitive)'} + -ai, -as, -a, -ons, -ez, -ont.`,
    conditionnel: v => `Future stem « ${futStem(v)}- » + the imparfait endings -ais, -ais, -ait, -ions, -iez, -aient.`,
    subjonctif: v => v.irr && (v.irr.subj || v.irr.subjAll) ? 'Irregular stem — learn it.' : `Take « ils ${present(v)[5].form} », drop -ent → « ${present(v)[5].form.replace(/ent$/, '')}- », add -e, -es, -e, -ions, -iez, -ent (nous and vous look like the imparfait).`,
    imperatif: v => 'The tu, nous and vous forms of the present, without the pronoun.' + (v.group === 'er' ? ' -er verbs drop the s of tu: parle !' : '')
  };

  // rows: [{person, full, stem, end, group}] for display
  function table(inf, tense) {
    const v = info(inf);
    const same = sameSound(v, tense), grp = i => { const g = same.findIndex(s => s.includes(i)); return g < 0 ? null : g; };
    if (tense === 'passe') return passeCompose(v).map((r, i) => ({ person: PERSONS[i], full: r.full, stem: r.full, end: '', group: null }));
    if (tense === 'proche') return futurProche(v).map((r, i) => ({ person: PERSONS[i], full: r.full, stem: r.full, end: '', group: null }));
    if (tense === 'imperatif') return imperatif(v).map((f, i) => ({ person: ['(tu)', '(nous)', '(vous)'][i], full: f + (v.refl ? ['-toi', '-nous', '-vous'][i] : '') + ' !', stem: f, end: '', group: null }));
    const rows = ({ present, imparfait, futur, conditionnel, subjonctif })[tense](v);
    return rows.map((r, i) => {
      let full = withSubject(v, i, r.form);
      if (tense === 'subjonctif') full = (/^(il|ils|elle|elles)\b/.test(full) ? "qu'" : 'que ') + full;
      const pre = full.slice(0, full.length - r.form.length);
      return { person: PERSONS[i], full: full.replace(/^que j'/, "que j'"), pre, stem: r.stem, end: r.end, group: grp(i) };
    });
  }
  // A single form, e.g. form('aller','futur',3) → "nous irons"
  const form = (inf, tense, i) => table(inf, tense)[i].full;

  return { LIST, TENSES, PERSONS, table, form, info, participle: inf => participle(info(inf)), how: (inf, t) => HOW[t](info(inf)) };
})();
