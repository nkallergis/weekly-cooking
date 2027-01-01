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
    tomato: { label: 'Ντομάτα', mode: 'dark', plain: true, bg: '#cc3b27', card: '#fff8ea', fill: '#ffb81c', on: '#33130a', ink: '#fff8ea' },
    pepper: { label: 'Πιπέρι', mode: 'dark', plain: true, bg: '#1c1411', card: '#2a1f1a', fill: '#c5341f', on: '#ffffff', ink: '#ffc44d' },
    paper: { label: 'Χάρτινοι κύκλοι', mode: 'dark', bg: '#0b0d14', card: '#1a1e2b', fill: '#e8a02c', on: '#241500', ink: '#ffcb78' },
    neon: { label: 'Νέον', mode: 'dark', bg: '#05050c', card: '#12111f', fill: '#e64fb8', on: '#1f0418', ink: '#ffb0e3' },
    sunset: { label: 'Ηλιοβασίλεμα', mode: 'dark', bg: '#1a1030', card: '#2b1a40', fill: '#ff8a5c', on: '#35100a', ink: '#ffc09c' },
    aegean: { label: 'Αιγαίο', mode: 'light', bg: '#eef6fb', card: '#ffffff', fill: '#1f5fb4', on: '#ffffff', ink: '#1a4a93' },
    olive: { label: 'Ελαιώνας', mode: 'light', bg: '#f5f4e8', card: '#fffef8', fill: '#5f7324', on: '#ffffff', ink: '#4a5a14' },
    retro: { label: 'Ρετρό', mode: 'light', bg: '#faf1dc', card: '#fffaf0', fill: '#c4501b', on: '#ffffff', ink: '#85350d' },
  };
  // Material: 16 tones of one colour, in the order of TONES. 'you' comes from the phone's wallpaper through the Android app (MainActivity.java, same order).
  const TONES = ['a-100', 'a-200', 'a-600', 'a-700', 'a-800', 'b-100', 'b-700', 'n-10', 'n-50', 'n-100', 'n-800', 'n-900', 'm-100', 'm-200', 'm-500', 'm-700'];
  const MATERIAL = {
    amber: 'ffddb0feba4b805600614000442c00f9debb55442afffbfffbefe2ede1d4362f27201b13efe0cfd2c4b48074664f4539',
    coral: 'ffdad4ffb4a89c42357d2b205f150cffdad45d3f3afffbffffedeaf1dfdb392e2c231918f5ddd9d8c2be84726f534341',
    green: '98f7b67cda9c006d3c00522c00391dd2e8d4384b3df9fef6edf2ebdfe4dd2c322d181d18dce5dbc0c9bf707870414942',
    teal: '81f4ff4dd9e5006970004f5500363bcce8ea324b4df7fdfeecf2f2dee4e42b3232161d1ddae4e5bec8c96e78793f4849',
    blue: 'dae2ffb1c5ff395ba91c438f002c71dce2f9404659fefbfff1f0f7e2e2e92f30361a1b21e1e2ecc5c6d074767f44464f',
    plum: 'ffd7f5ffabf38a44856f2c6b551353f7daef554151fffbfffaedf4ecdfe5352e33201a1eeedee7d1c2cb7f737b4e444b',
  };
  const tone = (p, n) => '#' + p.substr(TONES.indexOf(n) * 6, 6);
  const lum = c => [1, 3, 5].reduce((l, i, k) => { const x = parseInt(c.substr(i, 2), 16) / 255; return l + [.2126, .7152, .0722][k] * (x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); }, 0);
  // Some phones change Android's tones: a palette with unreadable text is ignored.
  const readable = p => /^[0-9a-f]{96}$/.test(p) && [['n-900', 'n-50'], ['m-700', 'n-50'], ['a-700', 'n-50'], ['a-700', 'b-100'], ['m-700', 'm-100'], ['n-100', 'n-800'], ['m-200', 'n-800'], ['a-100', 'b-700'], ['m-200', 'm-700'], ['a-800', 'a-200'], ['n-900', 'a-100']]
    .every(([a, b]) => { const x = lum(tone(p, a)), y = lum(tone(p, b)); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) >= 4.5; }) && 1.05 / (lum(tone(p, 'a-600')) + .05) >= 4.5;
  let you = ''; try { you = localStorage.getItem('cooking-you') || ''; } catch {}
  if (!readable(you)) you = '';
  function takeYou() {
    const m = /^#you=([0-9a-f]*)$/.exec(location.hash); if (!m) return;
    history.replaceState(null, '', location.pathname + location.search);
    you = readable(m[1]) ? m[1] : ''; try { localStorage.setItem('cooking-you', you); } catch {}
  }
  // No colour chosen in 'auto' = Egg or Pepper, whichever matches the phone.
  let look = { theme: 'auto', accent: '', v: 3 };
  // Before v2 coral was stored by itself, because it was the default, and before v3 honey: they follow the new default. Anyone who picks them again keeps them.
  try { const old = JSON.parse(localStorage.getItem(KEY)) || {}; if (!old.v && old.accent === 'coral' || !(old.v >= 3) && old.accent === 'amber') delete old.accent; look = { ...look, ...old, v: 3 }; } catch {}
  // 'material' follows the phone, 'material-light' and 'material-dark' don't
  const mat = () => look.theme.startsWith('material');
  const accent = () => mat() ? MATERIAL[look.accent] ? look.accent : (look.accent === 'you' || !look.accent) && you ? 'you' : 'amber' : look.accent || (look.theme === 'auto' ? '' : 'amber');
  function apply() {
    const m = mat() && (accent() === 'you' ? you : MATERIAL[accent()]);
    const name = look.theme === 'auto' && !look.accent ? (dark.matches ? 'pepper' : 'egg') : look.theme, skin = SKINS[name], fixed = /(light|dark)$/.exec(look.theme), mode = skin ? skin.mode : fixed ? fixed[0] : dark.matches ? 'dark' : 'light';
    const a = skin || (m ? { fill: tone(m, mode === 'dark' ? 'a-200' : 'a-600'), on: mode === 'dark' ? tone(m, 'a-800') : '#ffffff', light: tone(m, 'a-700'), dark: tone(m, 'a-100') } : ACCENTS[look.accent] || ACCENTS.amber), s = document.documentElement.style;
    document.documentElement.dataset.theme = mode;
    if (skin || m) document.documentElement.dataset.skin = m ? 'material' : name; else delete document.documentElement.dataset.skin;
    s.setProperty('--accent', a.fill); s.setProperty('--on', a.on); s.setProperty('--accent-ink', skin ? a.ink : a[mode]);
    TONES.forEach(n => m ? s.setProperty('--' + n, tone(m, n)) : s.removeProperty('--' + n));
    document.querySelector('meta[name=theme-color]').content = m ? tone(m, mode === 'dark' ? 'n-900' : 'n-50') : skin ? skin.bg : mode === 'dark' ? '#1b1716' : '#fbf6f4';
  }
  takeYou(); apply();
  addEventListener('hashchange', () => { takeYou(); apply(); }); // the Android app was opened again
  dark.addEventListener('change', apply);
  window.Look = { ACCENTS, SKINS, you: () => you && `linear-gradient(135deg,${tone(you, 'a-200')} 50%,${tone(you, 'a-600')} 50%)`, get: () => ({ ...look, accent: accent() }), set(p) { look = { ...look, ...p }; if (look.accent === 'you' && !mat()) look.accent = ''; try { localStorage.setItem(KEY, JSON.stringify(look)); } catch {} apply(); } };
})();
