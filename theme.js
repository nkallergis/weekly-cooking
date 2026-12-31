// Loaded before the page, so the wrong theme doesn't flash.
// The choice stays on the device: everyone has their own look.
(() => {
  const KEY = 'cooking-look', dark = matchMedia('(prefers-color-scheme: dark)');
  // fill: buttons, on: text on them, light/dark: the colour as text in each theme
  const ACCENTS = {
    amber: { label: 'Μελί', fill: '#f5b13d', on: '#332000', light: '#8a5a00', dark: '#f7c469' },
    coral: { label: 'Κοραλί', fill: '#ff7a66', on: '#35100a', light: '#b83a26', dark: '#ff9a8a' },
    green: { label: 'Πράσινο', fill: '#2f7d4f', on: '#ffffff', light: '#27693f', dark: '#86cf9f' },
    teal: { label: 'Τιρκουάζ', fill: '#12777f', on: '#ffffff', light: '#0f6a72', dark: '#6fcbd2' },
    blue: { label: 'Μπλε', fill: '#3565c9', on: '#ffffff', light: '#2c57b0', dark: '#9ab8f7' },
    plum: { label: 'Δαμασκηνί', fill: '#8c4a86', on: '#ffffff', light: '#7d3f78', dark: '#dda3d7' },
  };
  // Themes with their own palette (style.css) and, unless plain, a background (themes/<name>.svg). bg: same as the theme's --bg.
  const SKINS = {
    egg: { label: 'Αυγό', mode: 'light', plain: true, bg: '#fff8ea', card: '#fffefa', fill: '#c5341f', on: '#ffffff', ink: '#a32614' },
    tomato: { label: 'Ντομάτα', mode: 'dark', plain: true, bg: '#a82a18', card: '#8b1f10', fill: '#ffb81c', on: '#33130a', ink: '#ffd685' },
    pepper: { label: 'Πιπέρι', mode: 'dark', plain: true, bg: '#1c1411', card: '#2a1f1a', fill: '#c5341f', on: '#ffffff', ink: '#ffc44d' },
    paper: { label: 'Χάρτινοι κύκλοι', mode: 'dark', bg: '#0b0d14', card: '#1a1e2b', fill: '#e8a02c', on: '#241500', ink: '#ffcb78' },
    neon: { label: 'Νέον', mode: 'dark', bg: '#05050c', card: '#12111f', fill: '#e64fb8', on: '#1f0418', ink: '#ffb0e3' },
    sunset: { label: 'Ηλιοβασίλεμα', mode: 'dark', bg: '#1a1030', card: '#2b1a40', fill: '#ff8a5c', on: '#35100a', ink: '#ffc09c' },
    aegean: { label: 'Αιγαίο', mode: 'light', bg: '#eef6fb', card: '#ffffff', fill: '#1f5fb4', on: '#ffffff', ink: '#1a4a93' },
    olive: { label: 'Ελαιώνας', mode: 'light', bg: '#f5f4e8', card: '#fffef8', fill: '#5f7324', on: '#ffffff', ink: '#4a5a14' },
    retro: { label: 'Ρετρό', mode: 'light', bg: '#faf1dc', card: '#fffaf0', fill: '#c4501b', on: '#ffffff', ink: '#85350d' },
  };
  // No colour chosen in 'auto' = Egg or Pepper, whichever matches the phone.
  let look = { theme: 'auto', accent: '', v: 3 };
  // Before v2 coral was stored by itself, because it was the default, and before v3 honey: they follow the new default. Anyone who picks them again keeps them.
  try { const old = JSON.parse(localStorage.getItem(KEY)) || {}; if (!old.v && old.accent === 'coral' || !(old.v >= 3) && old.accent === 'amber') delete old.accent; look = { ...look, ...old, v: 3 }; } catch {}
  function apply() {
    const name = look.theme === 'auto' && !look.accent ? (dark.matches ? 'pepper' : 'egg') : look.theme, skin = SKINS[name], mode = skin ? skin.mode : look.theme === 'light' || look.theme === 'dark' ? look.theme : dark.matches ? 'dark' : 'light';
    const a = skin || ACCENTS[look.accent] || ACCENTS.amber, s = document.documentElement.style;
    document.documentElement.dataset.theme = mode;
    if (skin) document.documentElement.dataset.skin = name; else delete document.documentElement.dataset.skin;
    s.setProperty('--accent', a.fill); s.setProperty('--on', a.on); s.setProperty('--accent-ink', skin ? a.ink : a[mode]);
    document.querySelector('meta[name=theme-color]').content = skin ? skin.bg : mode === 'dark' ? '#1b1716' : '#fbf6f4';
  }
  apply();
  dark.addEventListener('change', apply);
  window.Look = { ACCENTS, SKINS, get: () => ({ ...look, accent: look.accent || (look.theme === 'auto' ? '' : 'amber') }), set(p) { look = { ...look, ...p }; try { localStorage.setItem(KEY, JSON.stringify(look)); } catch {} apply(); } };
})();
