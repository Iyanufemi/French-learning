// Records Ada's voice with ElevenLabs for every line in tools/voice/lines.json that isn't recorded yet.
// Writes audio/<id>.mp3 and audio/manifest.json. Re-running only records what's new, so you can spread it over months.
// Env: ELEVENLABS_API_KEY (from the GitHub secret — never put it in code), VOICE_ID, MODEL_ID, MAX_CHARS, DRY_RUN=1
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const VOICE = process.env.VOICE_ID || 'jB2lPb5DhAX6l1TLkKXy';
const MODEL = process.env.MODEL_ID || 'eleven_multilingual_v2';
const MAX = +process.env.MAX_CHARS || Infinity;
const DRY = process.env.DRY_RUN === '1' || process.env.DRY_RUN === 'true';
const KEY = process.env.ELEVENLABS_API_KEY;
const root = new URL('../../', import.meta.url);
const audio = new URL('audio/', root), manPath = new URL('audio/manifest.json', root);

const { lines } = JSON.parse(await readFile(new URL('tools/voice/lines.json', root), 'utf8'));
let man = { voice: VOICE, model: MODEL, files: {} };
try { man = JSON.parse(await readFile(manPath, 'utf8')); man.files ||= {}; } catch {}
if (man.voice && man.voice !== VOICE) { console.log(`Voice changed (${man.voice} → ${VOICE}): recording everything again.`); man.files = {}; }
man.voice = VOICE; man.model = MODEL;

const key = l => l.lang + '|' + l.text;
const exists = f => access(new URL(f, audio)).then(() => true, () => false);
const todo = [];
for (const l of lines) { const f = man.files[key(l)]; if (!f || !(await exists(f))) todo.push(l); }
const need = todo.reduce((n, l) => n + l.text.length, 0);
console.log(`${lines.length} lines · ${lines.length - todo.length} already recorded · ${todo.length} to record (${need} characters).`);
console.log(`Model ${MODEL}: about ${MODEL.includes('flash') || MODEL.includes('turbo') ? Math.ceil(need / 2) : need} credits for all of it.`);
if (DRY) { console.log('Dry run — nothing recorded.'); process.exit(0); }
if (!KEY) { console.error('ELEVENLABS_API_KEY is missing. Add it under Settings → Secrets and variables → Actions.'); process.exit(1); }

await mkdir(audio, { recursive: true });
// Language hint: multilingual v2 guesses the language from the text, so give short French lines French context.
const supportsLang = !/multilingual_v2/.test(MODEL);
async function tts(l) {
  const body = { text: l.text, model_id: MODEL, voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0, use_speaker_boost: true } };
  if (supportsLang) body.language_code = l.lang;
  else if (l.lang === 'fr' && l.text.split(' ').length < 5) { body.previous_text = 'Écoute bien et répète après moi.'; }
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}?output_format=mp3_44100_64`, {
      method: 'POST', headers: { 'xi-api-key': KEY, 'content-type': 'application/json', accept: 'audio/mpeg' }, body: JSON.stringify(body)
    });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    const msg = await r.text();
    if ((r.status === 429 || r.status >= 500) && attempt < 5) { await new Promise(s => setTimeout(s, 2000 * attempt)); continue; }
    throw new Error(`ElevenLabs ${r.status}: ${msg.slice(0, 300)}`);
  }
}

let used = 0, done = 0, stopped = '';
const save = () => writeFile(manPath, JSON.stringify(man, null, 0) + '\n');
for (const l of todo) {
  if (used + l.text.length > MAX) { stopped = `Stopped at the ${MAX}-character limit.`; break; }
  try {
    const buf = await tts(l);
    const f = createHash('sha1').update(VOICE + '|' + key(l)).digest('hex').slice(0, 14) + '.mp3';
    await writeFile(new URL(f, audio), buf);
    man.files[key(l)] = f; used += l.text.length; done++;
    if (done % 50 === 0) { await save(); console.log(`… ${done} recorded (${used} characters)`); }
  } catch (e) {
    console.error(String(e.message || e));
    if (/quota|credits|401|402/i.test(String(e.message))) { stopped = 'Stopped: out of ElevenLabs credits or the key was refused. What was recorded is kept — run again later to finish.'; break; }
  }
}
await save();
console.log(`Recorded ${done} lines (${used} characters). ${stopped}`);
const left = todo.length - done;
if (left) console.log(`${left} lines still to record — they use the phone's voice until then.`);
