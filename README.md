# Parle — learn French by speaking

Speak English, hear it in French, then practise saying it yourself.

**Live site:** https://iyanufemi.github.io/French-learning/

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
| `js/app.js` | Ties it all together |
| `sw.js` | Offline support — bump `VERSION` after changing files |
