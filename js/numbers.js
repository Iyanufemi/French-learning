// Parle — French numbers: any number to words, with a step-by-step breakdown.
// Traditional spelling (vingt et un, quatre-vingts, deux cents, deux cent un, quatre-vingt mille).
window.FrNum = (() => {
  const U = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
  const T = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' };

  function below100(n) {
    if (n < 20) return U[n];
    const t = Math.floor(n / 10), u = n % 10;
    if (t <= 6) return u === 0 ? T[t] : u === 1 ? T[t] + ' et un' : T[t] + '-' + U[u];
    if (t === 7) return n === 71 ? 'soixante et onze' : 'soixante-' + U[n - 60];
    if (n === 80) return 'quatre-vingts';
    return 'quatre-vingt-' + U[n - 80]; // 81–99: no "et"
  }
  function below1000(n) {
    const h = Math.floor(n / 100), r = n % 100;
    if (!h) return below100(r);
    const hs = h === 1 ? 'cent' : U[h] + ' cent';
    if (!r) return h > 1 ? hs + 's' : hs;
    return hs + ' ' + below100(r);
  }
  // "cents"/"vingts" lose their s before "mille".
  const beforeMille = w => w.replace(/(cent|vingt)s$/, '$1');

  function words(n) {
    n = Math.floor(Math.abs(n));
    if (n === 0) return 'zéro';
    const out = [];
    const bil = Math.floor(n / 1e9), mil = Math.floor(n / 1e6) % 1000, th = Math.floor(n / 1000) % 1000, rest = n % 1000;
    if (bil) out.push(below1000(bil) + ' milliard' + (bil > 1 ? 's' : ''));
    if (mil) out.push(below1000(mil) + ' million' + (mil > 1 ? 's' : ''));
    if (th) out.push(th === 1 ? 'mille' : beforeMille(below1000(th)) + ' mille');
    if (rest) out.push(below1000(rest));
    return out.join(' ');
  }

  // How a number under 100 is built.
  function how100(n) {
    if (n < 17) return 'learn by heart';
    if (n < 20) return `10 + ${n - 10}`;
    if (n < 70) return n % 10 === 1 ? `${n - 1} + 1 ("et un")` : n % 10 ? `${n - n % 10} + ${n % 10}` : 'a ten';
    if (n < 80) return n === 71 ? '60 + 11 ("et onze")' : `60 + ${n - 60}`;
    if (n === 80) return '4 × 20';
    return `4 × 20 + ${n - 80}`;
  }

  // Parts for the breakdown chips: [{fr, value, how}]
  function parts(n) {
    n = Math.floor(Math.abs(n));
    if (n === 0) return [{ fr: 'zéro', value: 0, how: '' }];
    const res = [];
    const bil = Math.floor(n / 1e9), mil = Math.floor(n / 1e6) % 1000, th = Math.floor(n / 1000) % 1000, rest = n % 1000;
    if (bil) res.push({ fr: below1000(bil) + ' milliard' + (bil > 1 ? 's' : ''), value: bil * 1e9, how: `${bil} × 1 000 000 000` });
    if (mil) res.push({ fr: below1000(mil) + ' million' + (mil > 1 ? 's' : ''), value: mil * 1e6, how: `${mil} × 1 000 000` });
    if (th) res.push({ fr: th === 1 ? 'mille' : beforeMille(below1000(th)) + ' mille', value: th * 1000, how: th === 1 ? 'mille alone — never "un mille"' : `${th} × 1000 (mille never takes s)` });
    if (rest) {
      const h = Math.floor(rest / 100), r = rest % 100;
      if (h) res.push({ fr: h === 1 ? 'cent' : U[h] + ' cent' + (r ? '' : 's'), value: h * 100, how: h === 1 ? 'cent alone — never "un cent"' : `${h} × 100` + (r ? '' : ' (s when nothing follows)') });
      if (r) res.push({ fr: below100(r), value: r, how: how100(r) });
    }
    return res;
  }

  // Phone numbers are read in pairs: 06 12 34 56 78.
  function phone(digits) {
    const d = digits.replace(/\D/g, '');
    const pairs = d.match(/.{1,2}/g) || [];
    return pairs.map(p => p.length === 2 && p[0] === '0' ? 'zéro ' + U[+p[1]] : words(+p)).join(', ');
  }

  // Decimals use a comma: 3,5 = trois virgule cinq.
  function decimal(str) {
    const [a, b] = str.replace('.', ',').split(',');
    const lead = (b.match(/^0+/) || [''])[0].length;
    return words(+a) + ' virgule ' + 'zéro '.repeat(lead) + (b.slice(lead) ? words(+b.slice(lead)) : '');
  }

  // Reads whatever the user typed: phone number, decimal or plain number.
  function read(input) {
    const s = String(input).trim();
    if (/^0\d[\d\s.]{7,}$/.test(s) || /^\d{2}(\s\d{2}){3,}$/.test(s)) return { kind: 'phone', fr: phone(s), parts: [] };
    if (/^\d+[.,]\d+$/.test(s)) return { kind: 'decimal', fr: decimal(s), parts: [] };
    const n = +s.replace(/[\s .]/g, '');
    if (!Number.isFinite(n) || s === '') return null;
    if (n > 999999999999) return { kind: 'big', fr: '', parts: [] };
    return { kind: 'number', fr: words(n), parts: parts(n) };
  }

  return { words, parts, read, phone, below100 };
})();
