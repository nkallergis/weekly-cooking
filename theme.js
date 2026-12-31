// Φορτώνεται πριν από τη σελίδα, για να μη φαίνεται στιγμιαία λάθος θέμα.
// Η επιλογή μένει στη συσκευή: ο καθένας έχει τη δική του εμφάνιση.
(() => {
  const KEY = 'cooking-look', dark = matchMedia('(prefers-color-scheme: dark)');
  // fill: κουμπιά, on: κείμενο πάνω τους, light/dark: το χρώμα ως κείμενο σε κάθε θέμα
  const ACCENTS = {
    amber: { label: 'Μελί', fill: '#f5b13d', on: '#332000', light: '#8a5a00', dark: '#f7c469' },
    coral: { label: 'Κοραλί', fill: '#ff7a66', on: '#35100a', light: '#b83a26', dark: '#ff9a8a' },
    green: { label: 'Πράσινο', fill: '#2f7d4f', on: '#ffffff', light: '#27693f', dark: '#86cf9f' },
    teal: { label: 'Τιρκουάζ', fill: '#12777f', on: '#ffffff', light: '#0f6a72', dark: '#6fcbd2' },
    blue: { label: 'Μπλε', fill: '#3565c9', on: '#ffffff', light: '#2c57b0', dark: '#9ab8f7' },
    plum: { label: 'Δαμασκηνί', fill: '#8c4a86', on: '#ffffff', light: '#7d3f78', dark: '#dda3d7' },
  };
  let look = { theme: 'auto', accent: 'amber', v: 2 };
  // Πριν τη v2 το κοραλί αποθηκευόταν μόνο του, επειδή ήταν το αρχικό: ακολουθεί το νέο αρχικό. Όποιος το διαλέξει ξανά το κρατάει.
  try { const old = JSON.parse(localStorage.getItem(KEY)) || {}; if (!old.v && old.accent === 'coral') delete old.accent; look = { ...look, ...old, v: 2 }; } catch {}
  function apply() {
    const mode = look.theme === 'auto' ? (dark.matches ? 'dark' : 'light') : look.theme;
    const a = ACCENTS[look.accent] || ACCENTS.amber, s = document.documentElement.style;
    document.documentElement.dataset.theme = mode;
    s.setProperty('--accent', a.fill); s.setProperty('--on', a.on); s.setProperty('--accent-ink', a[mode]);
    document.querySelector('meta[name=theme-color]').content = mode === 'dark' ? '#1b1716' : '#fbf6f4';
  }
  apply();
  dark.addEventListener('change', apply);
  window.Look = { ACCENTS, get: () => look, set(p) { look = { ...look, ...p }; try { localStorage.setItem(KEY, JSON.stringify(look)); } catch {} apply(); } };
})();
