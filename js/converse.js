// Parle — conversation mode: an English speaker and a French speaker take turns.
// Each taps their own button and speaks; Parle shows the translation and says it aloud in the other language.
// Face-to-face turns the French half upside down so the phone can lie flat between two people.
window.Converse = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const C = () => (Store.data.converse ||= { log: [], face: false });
  let area = null, listening = null, busy = false;

  function render() {
    area = document.getElementById('converseArea');
    const c = C(), lastEn = [...c.log].reverse().find(m => m.who === 'fr'), lastFr = [...c.log].reverse().find(m => m.who === 'en');
    area.innerHTML = `<p class="sub">Put the phone between you. Each person taps <b>their</b> button and speaks — Parle translates and says it aloud for the other person.</p>
      <label class="fld chk" style="margin:0 0 10px"><input type="checkbox" id="cvFace" ${c.face ? 'checked' : ''}> Face-to-face (French side upside down)</label>
      <div class="cv ${c.face ? 'face' : ''}">
        <section class="cvside fr">
          <div class="cvlab">Français</div>
          <p class="cvbig" id="cvToFr">${lastFr ? esc(lastFr.dst) : 'Appuyez et parlez en français.'}</p>
          <button class="mic cvmic" id="cvMicFr" aria-label="Parler en français">${Icon.mic({ size: 30 })}</button>
          <span class="cvst" id="cvStFr">Appuyez pour parler</span>
        </section>
        <section class="cvside en">
          <div class="cvlab">English</div>
          <p class="cvbig" id="cvToEn">${lastEn ? esc(lastEn.dst) : 'Tap and speak in English.'}</p>
          <button class="mic cvmic" id="cvMicEn" aria-label="Speak in English">${Icon.mic({ size: 30 })}</button>
          <span class="cvst" id="cvStEn">Tap to speak</span>
        </section>
      </div>
      <div class="ctrl"><input id="cvType" placeholder="Or type here…" autocomplete="off"><button class="btn ghost" id="cvSendEn">as English</button><button class="btn ghost" id="cvSendFr">en français</button></div>
      <div class="err" id="cvErr"></div>
      <h3>Conversation <button class="link" id="cvClear">Clear</button></h3>
      <ul class="cvlog">${c.log.length ? c.log.slice().reverse().map((m, k) => `<li class="${m.who}"><span class="cvsrc">${esc(m.src)}</span><span class="cvdst">${esc(m.dst)}</span>
        <div class="cvact"><button class="link" data-play="${c.log.length - 1 - k}">▶</button>${m.who === 'en' ? `<button class="link" data-save="${c.log.length - 1 - k}">＋ Cards</button>` : ''}</div></li>`).join('') : '<li class="none">Nothing said yet.</li>'}</ul>`;
    document.getElementById('cvFace').onchange = e => { c.face = e.target.checked; Store.save(); render(); };
    document.getElementById('cvMicEn').onclick = e => talk('en', e.currentTarget);
    document.getElementById('cvMicFr').onclick = e => talk('fr', e.currentTarget);
    const typ = document.getElementById('cvType');
    document.getElementById('cvSendEn').onclick = () => { const t = typ.value.trim(); if (t) { typ.value = ''; turn('en', t); } };
    document.getElementById('cvSendFr').onclick = () => { const t = typ.value.trim(); if (t) { typ.value = ''; turn('fr', t); } };
    document.getElementById('cvClear').onclick = () => { c.log = []; Store.save(); render(); };
    area.querySelectorAll('[data-play]').forEach(b => b.onclick = () => { const m = c.log[+b.dataset.play]; speak(m.who === 'en' ? 'fr' : 'en', m.dst); });
    area.querySelectorAll('[data-save]').forEach(b => b.onclick = () => { const m = c.log[+b.dataset.save]; Store.addPhrase({ en: m.src, fr: m.dst, say: '', notes: 'From a conversation', words: [] }); App.refreshBadges(); App.renderHist(); b.textContent = '✓ Saved'; b.disabled = true; });
  }

  const speak = (lang, text) => Speech.speak(text, lang === 'fr' ? { rate: +Store.data.settings.rate || 0.9, voice: Store.data.settings.voice } : { lang: 'en-GB', rate: 1 }).catch(() => {});

  function talk(side, btn) {
    const stEl = document.getElementById(side === 'en' ? 'cvStEn' : 'cvStFr');
    if (listening) { listening.stop(); return; }
    if (busy) return;
    if (!Speech.canListen()) { stEl.textContent = side === 'en' ? 'No microphone here — type below.' : 'Pas de micro — tapez en bas.'; return; }
    Speech.stop && speechSynthesis && speechSynthesis.cancel();
    btn.classList.add('on'); stEl.textContent = side === 'en' ? 'Listening… tap again when done' : 'J’écoute… touchez encore pour finir';
    const lang = side === 'en' ? Store.data.settings.accent : 'fr-FR';
    listening = Speech.listen(lang, {
      onPartial: (f, i) => { stEl.textContent = (f + ' ' + i).trim() || stEl.textContent; },
      onError: e => { stEl.textContent = e === 'offline' ? (side === 'en' ? 'The mic needs internet or the offline microphone.' : 'Le micro a besoin d’internet.') : side === 'en' ? 'Could not hear — try again.' : 'Je n’ai pas entendu — réessayez.'; },
      onDone: t => { listening = null; btn.classList.remove('on'); if (t) turn(side, t); }
    });
  }

  async function turn(side, text) {
    busy = true;
    const c = C(), err = document.getElementById('cvErr'), out = document.getElementById(side === 'en' ? 'cvToFr' : 'cvToEn'), stEl = document.getElementById(side === 'en' ? 'cvStEn' : 'cvStFr');
    err.textContent = ''; stEl.textContent = side === 'en' ? 'Translating…' : 'Traduction…';
    try {
      const dst = side === 'en' ? (await Translate.toFrench(text, Store.data.settings.formal)).fr : await Translate.toEnglish(text);
      if (!dst) throw new Error('empty translation');
      c.log.push({ who: side, src: text, dst }); c.log = c.log.slice(-60); Store.save();
      Game.add(2, 'chat');
      render();
      speak(side === 'en' ? 'fr' : 'en', dst);
    } catch (e) {
      stEl.textContent = side === 'en' ? 'Tap to speak' : 'Appuyez pour parler';
      err.textContent = 'Translation failed: ' + e.message;
    }
    busy = false;
  }

  return { render };
})();
