# Parle — learn French by speaking

Speak English, hear it in French, then practise saying it yourself.

**Live site:** https://iyanufemi.github.io/French-learning/

## Layout (v8 redesign)
- **4 tabs**: Learn (Continue button, quests, Basics, the winding path map with stories and chat milestones), Practice (flashcards, Fix my mistakes, Basics), Talk (French chat and the daily coach), Me (stats, badges, settings, install button).
- **Floating mic** opens Translate and starts listening straight away.
- **Focus mode** hides the header and tabs during lessons, tests and stories; lessons end on a celebration screen with Ada.
- **Placement test** (Learn home, Me, or the welcome): stages tested 2 at a time, 6 questions each (5 right to go on); stops at the first block you don't pass and unlocks everything before it. Tap a **locked stage** on the map to take a 10-question **jump test** (80%) for the stages in between. Logic in `js/placement.js`.
- **First visit**: a 4-step welcome (meet Ada, daily goal, tu/vous, microphone test and offline downloads).
- Line icons and Ada are drawn in `js/icons.js`; first-visit flow in `js/welcome.js`.

## Features
- 🎙 **Speak or type English** → French text + French voice
- 🔎 **Tap any French word** to hear it and see its meaning
- 🗣 **Repeat after me** — say the French back and get a word-by-word score
- 🃏 **Flashcards** — every phrase becomes a card, reviewed with spaced repetition
- ☕ **Daily coach** — a short spoken conversation with "Camille" (needs a Claude key); otherwise 3 phrases of the day
- 🔥 **Streak and progress** — days practised, phrases learned, speaking score
- 📱 Installable on your phone (Add to Home Screen)
- 📴 **Offline mode** — download the translator and mic packs once on Wi-Fi; with no signal, Parle switches to them automatically

## Offline mode (Settings ⚙ → Offline mode)
| Part | How it works offline | Download |
|---|---|---|
| Translator | Chrome's built-in translator if your browser has it, otherwise the OPUS-MT English→French model running on your device (transformers.js) | small (Chrome) or ≈110 MB |
| English & French mic | The browser's on-device speech recognition (desktop Chrome 139+, Edge) where offered; everywhere else (including Chrome on Android) the Whisper base model running on your device | one pack per language, or ≈77 MB for Whisper |
| French voice | Your phone's own French voice (Android: Settings → Text-to-speech → download French) | from your phone |
| Flashcards, progress, phrases of the day | Always offline | — |
| Daily coach chat, pronunciation guides, word meanings for new phrases | Need internet (Claude) | — |

## Learning path and chat
- **16 stages** (A1 → A2), 15 phrases each, in `js/stages.js`. Each stage has a speaking, writing and listening test; pass all three at **80%** to open the next stage.
- From stage 9, missing accents count in the writing test, and the speaking test shows only the English.
- **Chat** unlocks in three levels: after stage 8 (level 1), 12 (level 2) and 16 (level 3).
- With a Claude key and internet: free chat or role-play scenes with Claude. Without: a scripted partner that follows the scenes in `js/scenes.js` (works offline).

## Daily habit & game features
- **XP and daily goal** (10/20/30/50 XP) with a ring in the header; **3 daily quests**; **streak freeze** (one free each week, keep up to 2, used automatically).
- **Lessons**: 3 per stage (5 phrases each): new phrases, word tiles, match pairs, fill the gap, hear-and-type, listen-and-pick, speak, translate. The stage tests open after the 3 lessons. Finished phrases go into your flashcards.
- **Hearts** (5 per lesson, can be switched off), **Fix my mistakes** review, **Explain my answer** (Claude key), **grammar tip** per stage.
- **Badges**, sounds, confetti, and **8 stories** about Ada (one after every second stage) with comprehension questions.
- **Daily reminder**: Settings → Add to my calendar (an .ics daily event with an alert), plus an in-app nudge.
- **Voice tone**: Natural / Higher / Deeper; real male/female voices come from your phone's text-to-speech settings.
- Everything works offline except Explain my answer and the Claude chat.

## Basics (Path → Basics)
- **Alphabet**: every letter's French name with a sound guide, accents (é, è, ç…), a *Spell it* tool (doubled letters read “deux L”) and a spelling game.
- **Sounds**: 24 letter-group rules (ou, oi, nasals, ch, gn, silent endings, liaison…), a *Break down a word* tool and a *Build the word* game.
- **Numbers**: 0–100 grid, 12 rules for building bigger numbers, a *Number builder* (any number up to 999 999 999 999, years, prices with a comma, phone numbers in pairs) with a step-by-step breakdown, and a listen-and-type game. Logic in `js/numbers.js`.

## How French works (Learn → How it works, or Practice)
- **Gender guesser**: 35 ending rules (‑tion, ‑té, ‑ment, ‑age…) with exceptions, a guesser and a le/la quiz.
- **Verb machine** (`js/verbs.js`): 41 verbs × 8 tenses built as stem + ending, with the forms that *sound the same* highlighted. Checked against 51 reference forms.
- **Word-order builder**: subject, verb, tense, object, adjective, pronoun and negative — shows where each piece goes and why (je ne le vois pas, je l'ai vue).
- **Cognate converter**: 25 English→French ending rules and 20 false friends, with a quiz.
- **Past-tense timeline**: imparfait (background) vs passé composé (events) in a story you complete.
- **Spoken French**: written vs spoken register and the three ways to ask a question.

## Pattern lessons (`js/patterns.js`)
Every stage starts with a **How it works** lesson: the rule behind the stage, then 8 drills generated from it (new sentences every time).

## Stages 17–24 (A2+ → B1)
Imparfait, telling stories, comparing, the conditional, y/en, qui/que/où/dont, the subjunctive, meetings. **Chat level 4** opens after stage 24, with 3 new scenes (project meeting, childhood memory, complaint). Two new stories after stages 20 and 24.

## Voice notes, conversations, install
- **Upload a voice note** (Translate): .opus/.ogg (WhatsApp), .m4a, .mp3, .wav — read on the phone with Whisper (offline once downloaded), then translated. Up to 15 minutes.
- **Share to Parle**: when Parle is installed, share a voice note from WhatsApp or Files straight to it (`share_target` in `manifest.json`, handled in `sw.js`).
- **Conversation mode** (Talk → Conversation): an English speaker and a French speaker take turns; each hears the other in their own language. Face-to-face turns the French half upside down. French → English works free, with Claude, or offline (OPUS-MT fr→en, ≈107 MB, Settings → Offline mode).
- **Opening screen**: Ada greets you by your phone's clock — « Bonjour ! » until about 6 pm, « Bonsoir ! » after, with a one-line note (and « bonne nuit » late at night) — then fades into the app (inline in `index.html`).
- **iPhone splash images**: 12 sizes in `icons/splash/`, linked as `apple-touch-startup-image`.
- **App icon and splash**: PNG icons in `icons/` (any + maskable), Apple touch icon; Android builds the splash screen from the icon and the blue background.

## Read aloud (`js/readaloud.js`)
A **Listen** bar on every How-it-works tool, every pattern lesson and every stage tip. Ada reads the English in an English voice and switches to the French voice for anything in « » and for the examples, highlighting each part as she goes (tap a highlighted block to jump there). **Listen and repeat** is on by default: after each French example she pauses with a countdown for you to say it back — tap the mic to get a score. Pause/resume, stop, 1× / 0.8× speed; uses the same voice-tone setting as the French voice. Settings → Learning has the repeat switch.

## Ada's voice (ElevenLabs)

Ada's lines are recorded once with ElevenLabs (voice `jB2lPb5DhAX6l1TLkKXy`, one voice for French and English) and served as MP3s from `audio/`. Parle plays a recording when the exact line exists and uses the phone's voice for everything else (your own translations, chat replies). Settings → Voice has an on/off switch; Settings → Offline can save all recordings to the phone.

To record or update: **Actions → "Ada's voice (ElevenLabs)" → Run workflow**. It needs the repo secret `ELEVENLABS_API_KEY` (the key never goes in the code). Start with *Dry run* to see the character count, then run with a character limit that fits your plan. Each run records only lines that are new, then pushes them to the branch `ada-voice-audio` for you to merge. Scripts: `tools/voice/collect.mjs` (lists every fixed line Parle speaks → `tools/voice/lines.json`) and `tools/voice/generate.mjs`.

## Roadmap / to review
- Leaderboards with friends (needs a small server and accounts).
- Review whether the daily coach (Camille) and the translator should stay open or be locked behind path stages (currently open).

## Translation engines (Settings ⚙)
- **Free** — MyMemory, no sign-up. Plain translation only.
- **Claude** — paste your own API key from console.anthropic.com for better translations, pronunciation guides, tips, word meanings and the daily coach. The key is stored only in your browser.
- **Automatic** — Claude when a key is saved, otherwise free.

## Browser support
Voice input uses the browser's speech recognition: Chrome, Edge, Android and Safari on iOS 14.5+ work. Firefox users can type.

## Files
| File | What it does |
|---|---|
| `index.html` | Page layout |
| `css/style.css` | Look and feel |
| `js/store.js` | Saves phrases, cards, streak and settings in the browser |
| `js/speech.js` | Microphone and French voice |
| `js/translate.js` | Free and Claude translation |
| `js/offline.js` | Offline translator and speech packs |
| `sw.js` | Keeps the app, and the offline translator's library (transformers.js 4.3.2 from jsDelivr), on your device |
| `js/practice.js` | Speaking score |
| `js/cards.js` | Flashcards |
| `js/coach.js` | Daily coach |
| `js/progress.js` | Streak and stats |
| `js/stages.js` | The 16 stages, pass mark and chat unlock points |
| `js/scenes.js` | Conversation scenes for the scripted partner and role-plays |
| `js/path.js` | Stage list, lessons and tests |
| `js/chat.js` | French chat (Claude or scripted) |
| `js/game.js` | XP, goal, quests, streak freeze, badges, sounds, confetti |
| `js/lesson.js` | Lessons, exercises, hearts, mistakes review |
| `js/stories.js` | The 8 stories and the story player |
| `js/app.js` | Ties it all together |
| `sw.js` | Offline support — bump `VERSION` after changing files |
