const traco = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

export const icones = {
  casa: traco('<path d="M4 11.2 12 4.5l8 6.7V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M12 16.6c-1.7-1.2-2.5-2-2.5-3a1.3 1.3 0 0 1 2.5-.6 1.3 1.3 0 0 1 2.5.6c0 1-.8 1.8-2.5 3z"/>'),
  halter: traco('<path d="M8.5 12h7M6.5 7.5v9M17.5 7.5v9M3.8 9.8v4.4M20.2 9.8v4.4"/>'),
  prato: traco('<circle cx="13" cy="12" r="5"/><path d="M4 4.5v4.2a1.8 1.8 0 0 0 3.6 0V4.5M5.8 10.5v9M21 4.5v15"/>'),
  grafico: traco('<path d="M4 19.5h16M5 15l4.2-4.2 3.3 2.8L19 7"/><path d="M15.2 6.6 19 7l-.5 3.8"/>'),
  tenis: traco('<path d="M3.5 16.5v-6l3 1.2c1.6.6 3-.4 3.4-1.9l4.6 4c.8.7 1.8 1 2.9 1.1l1.6.1a1.9 1.9 0 0 1 1.6 2.4 1.5 1.5 0 0 1-1.4 1.1H5a1.5 1.5 0 0 1-1.5-2z"/><path d="m11.5 11.2-1.4 1.4M13.6 13l-1.3 1.4"/>'),
  gota: traco('<path d="M12 3.5c3.6 4.3 5.9 7.3 5.9 10.4a5.9 5.9 0 0 1-11.8 0c0-3.1 2.3-6.1 5.9-10.4z"/><path d="M9.3 14.2a2.8 2.8 0 0 0 2.3 2.7"/>'),
  lua: traco('<path d="M19.5 14.2A8 8 0 1 1 9.8 4.5a6.3 6.3 0 0 0 9.7 9.7z"/>'),
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.8v12.4a1 1 0 0 0 1.5.9l10-6.2a1 1 0 0 0 0-1.8l-10-6.2A1 1 0 0 0 8 5.8z"/></svg>',
  relogio: traco('<circle cx="12" cy="13" r="7.2"/><path d="M12 9v4l2.6 1.6M9.5 3h5"/>'),
  check: traco('<path d="m5.5 12.5 4.2 4.2 8.8-9.2" stroke-width="2.8"/>'),
  voltar: traco('<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>'),
  lixo: traco('<path d="M5 7h14M10 7V4.8h4V7M7 7l.8 12.2h8.4L17 7"/>'),
  coracao: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.3C6.4 16.4 3.2 13.2 3.2 9.3A4.7 4.7 0 0 1 12 6.9a4.7 4.7 0 0 1 8.8 2.4c0 3.9-3.2 7.1-8.8 11z"/></svg>',
  brilho: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5c.9 5.6 3.9 8.6 9.5 9.5-5.6.9-8.6 3.9-9.5 9.5-.9-5.6-3.9-8.6-9.5-9.5 5.6-.9 8.6-3.9 9.5-9.5z"/></svg>',
  laco: `<svg viewBox="0 0 64 48" aria-hidden="true"><path d="M27 27 17 44l8-2 4 5 6-18zM37 27l10 17-8-2-4 5-6-18z" fill="#F472B6"/><path d="M29 19C20 6 8 3 5 8c-3 6-3 18 1 23 4 4 15-1 23-7zM35 19C44 6 56 3 59 8c3 6 3 18-1 23-4 4-15-1-23-7z" fill="#EC4899"/><path d="M27 20C20 13 13 11 11 13M37 20c7-7 14-9 16-7" fill="none" stroke="#FBCFE8" stroke-width="2" stroke-linecap="round"/><rect x="26" y="15" width="12" height="13" rx="5" fill="#DB2777"/></svg>`,
};
