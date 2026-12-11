// Lists every fixed line Parle speaks (French and English) → tools/voice/lines.json.
// Runs the real app in a headless browser so the text matches exactly what the app says.
// Usage: node tools/voice/collect.mjs   (needs: npm i --no-save playwright && npx playwright install chromium)
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const root = new URL('../../', import.meta.url).pathname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const server = createServer(async (req, res) => {
  try {
    const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
    const file = join(root, p.endsWith('/') ? p + 'index.html' : p);
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' }); res.end(await readFile(file));
  } catch { res.writeHead(404); res.end(); }
}).listen(0);
const port = server.address().port;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.route(/^https?:\/\/(?!localhost)/, r => r.abort()); // no network needed
await page.goto(`http://localhost:${port}/`);
await page.waitForFunction(() => window.STAGES && window.Grammar && window.Patterns && window.ReadAloud);

const lines = await page.evaluate(() => {
  const L = new Map();
  const add = (lang, t) => { t = String(t).replace(/[’]/g, "'").replace(/\s+/g, ' ').trim(); if (t && /[\p{L}\d]/u.test(t)) L.set(lang + '|' + t, { lang, text: t }); };
  const parts = ps => ps.forEach(p => add(p.lang, p.t));
  const mixed = t => parts(ReadAloud.parse(t));
  // Stages: every accepted answer, and the tips
  for (const s of STAGES) { s.phrases.forEach(p => p[1].split('|').forEach(a => add('fr', a))); if (s.tip) mixed(s.tip); }
  // Stories, scenes, scripted chat
  for (const st of STORIES) st.lines.forEach(l => add('fr', l[1]));
  for (const sc of SCENES) { sc.steps.forEach(x => add('fr', x.bot)); add('fr', sc.end[0]); }
  (Chat.ACKS || []).forEach(a => add('fr', a));
  add('fr', "En français, s'il vous plaît !"); add('fr', "Pardon ? Je n'ai pas bien compris.");
  // Pattern lessons: the rule (mixed) and the examples
  for (const k of Object.keys(Patterns.P)) { mixed(Patterns.P[k].rule); Patterns.P[k].ex.forEach(e => add('fr', e)); }
  // Daily coach phrases
  (Coach.DAILY || []).forEach(d => add('fr', d[1]));
  // Basics: letters, accents, sound examples, build-a-word words, numbers
  const B = Basics.DATA;
  B.ABC.forEach(a => add('fr', a[1])); B.ACCENTS.forEach(a => add('fr', a[1]));
  B.SOUND_RULES.forEach(r => r[2].forEach(w => add('fr', w))); B.BUILD_WORDS.forEach(w => add('fr', w[0]));
  for (let n = 0; n <= 100; n++) add('fr', FrNum.words(n));
  B.NUMBER_RULES.forEach(r => r[2].forEach(x => { const rd = FrNum.read(String(x)); if (rd && rd.fr) add('fr', rd.fr); }));
  // How French works: exactly what Ada reads in each tool (verbs: every verb in the present)
  for (const t of ['gender', 'order', 'cognates', 'past', 'spoken']) Grammar.segsFor(t).forEach(parts);
  for (const v of Verbs.LIST) Grammar.segsFor('verbs', { inf: v[0] }).forEach(parts);
  return [...L.values()];
});
await browser.close(); server.close();

// Keep the order lines were found in: stage 1 phrases first, then onward — so a small test run records what you hear first.
const chars = lines.reduce((n, l) => n + l.text.length, 0);
await writeFile(new URL('./lines.json', import.meta.url), JSON.stringify({ count: lines.length, characters: chars, lines }, null, 1) + '\n');
console.log(`Collected ${lines.length} lines (${lines.filter(l => l.lang === 'fr').length} French, ${lines.filter(l => l.lang === 'en').length} English), ${chars} characters.`);
