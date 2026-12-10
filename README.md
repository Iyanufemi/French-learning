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
- 📱 Installable on your phone (Add to Home Screen) and works offline for review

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
| `js/practice.js` | Speaking score |
| `js/cards.js` | Flashcards |
| `js/coach.js` | Daily coach |
| `js/progress.js` | Streak and stats |
| `js/app.js` | Ties it all together |
| `sw.js` | Offline support — bump `VERSION` after changing files |
