// Parle — shared line icons and Ada, the guide character. Each returns an inline SVG string.
window.Icon = (() => {
  const s = (d, o = {}) => `<svg class="ic" width="${o.size || 24}" height="${o.size || 24}" viewBox="0 0 24 24" fill="${o.fill || 'none'}" stroke="${o.fill ? 'none' : 'currentColor'}" stroke-width="${o.w || 2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  return {
    home: o => s('<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', o),
    cards: o => s('<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>', o),
    talk: o => s('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>', o),
    me: o => s('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>', o),
    upload: o => s('<path d="M12 16V4M6 10l6-6 6 6"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>', o),
    swap: o => s('<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>', o),
    pen: o => s('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', o),
    ear: o => s('<path d="M6 8.5a6 6 0 1 1 12 0c0 3-2 4.5-3.5 6-1 1-1.5 2-1.5 3.5A2.5 2.5 0 0 1 8.5 20"/><path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.5-1.5 2-2 3"/>', o),
    mic: o => s('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', o),
    check: o => s('<path d="M5 12l5 5 9-10"/>', Object.assign({ w: 3 }, o)),
    lock: o => s('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', o),
    book: o => s('<path d="M4 5a2 2 0 0 1 2-2h5v17H6a2 2 0 0 0-2 2zM20 5a2 2 0 0 0-2-2h-5v17h5a2 2 0 0 1 2 2z"/>', o),
    arrow: o => s('<path d="M5 12h14M13 6l6 6-6 6"/>', Object.assign({ w: 2.5 }, o)),
    back: o => s('<path d="M15 5l-7 7 7 7"/>', Object.assign({ w: 2.5 }, o)),
    close: o => s('<path d="M6 6l12 12M18 6L6 18"/>', Object.assign({ w: 2.5 }, o)),
    gear: o => s('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>', Object.assign({ w: 1.6 }, o)),
    flame: o => s('<path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-10z"/>', Object.assign({ fill: '#ffb03b' }, o)),
    heart: o => s('<path d="M12 21s-7.5-4.6-9.5-9.3C1 8 3.3 4 7 4c2 0 3.5 1 5 3 1.5-2 3-3 5-3 3.7 0 6 4 4.5 7.7C19.5 16.4 12 21 12 21z"/>', Object.assign({ fill: '#e5383b' }, o)),
    bolt: o => s('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', Object.assign({ fill: '#ffc93c' }, o)),
    play: o => s('<path d="M8 5v14l11-7z"/>', Object.assign({ fill: 'currentColor' }, o)),
    fix: o => s('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>', o),
    target: o => s('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>', o),
    snow: o => s('<path d="M12 2v20M4 7l16 10M4 17L20 7"/>', o),
    offline: o => s('<path d="M2 2l20 20M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 5.2-2.8M19 13a10 10 0 0 0-2.3-1.6M2 9a15 15 0 0 1 4.3-2.7M22 9a15 15 0 0 0-10-3.9"/><circle cx="12" cy="20" r="1"/>', o),
    // Ada: original guide character. mood 'happy' | 'calm'; shirt colour.
    ada: (size = 64, mood = 'calm', shirt = '#2340c8') => `<svg class="ada" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="20" r="11" fill="#7a4a2b"/><path d="M11 22c0-9 6-14 13-14s13 5 13 14c-3-4-7-6-13-6s-10 2-13 6z" fill="#1d1d2b"/>
      ${mood === 'happy' ? '<path d="M18.5 21c1-1.3 2.4-1.3 3.4 0M26 21c1-1.3 2.4-1.3 3.4 0" stroke="#1d1d2b" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M19 25.5c2.6 3 7.4 3 10 0" stroke="#1d1d2b" stroke-width="1.6" fill="#fff" stroke-linecap="round"/>'
        : '<circle cx="20" cy="21" r="1.6" fill="#1d1d2b"/><circle cx="28" cy="21" r="1.6" fill="#1d1d2b"/><path d="M20 26c2 2 6 2 8 0" stroke="#1d1d2b" stroke-width="1.6" fill="none" stroke-linecap="round"/>'}
      <path d="M10 46c1-8 7-12 14-12s13 4 14 12z" fill="${shirt}"/></svg>`
  };
})();
