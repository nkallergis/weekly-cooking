// Γλώσσα της εφαρμογής, ανά συσκευή. Χωρίς DOM.
// Κλειδί κάθε κειμένου είναι το ίδιο το ελληνικό κείμενο. Τα κοινά δεδομένα μένουν πάντα στα ελληνικά· μεταφράζεται μόνο ό,τι δείχνουμε.
import EN from './lang-en.js';
import FR from './lang-fr.js';
import DE from './lang-de.js';
import ES from './lang-es.js';
import PT from './lang-pt.js';
import IT from './lang-it.js';
const KEY = 'cooking-lang', ALL = {
  el: { name: 'Ελληνικά', locale: 'el-GR', words: {} }, en: { name: 'English', locale: 'en-GB', words: EN }, fr: { name: 'Français', locale: 'fr-FR', words: FR }, de: { name: 'Deutsch', locale: 'de-DE', words: DE },
  es: { name: 'Español', locale: 'es-ES', words: ES }, pt: { name: 'Português', locale: 'pt-PT', words: PT }, it: { name: 'Italiano', locale: 'it-IT', words: IT },
};
export const LANGS = Object.fromEntries(Object.entries(ALL).map(([k, x]) => [k, x.name]));
let choice = 'auto';
try { choice = localStorage.getItem(KEY); } catch {}
export let lang, locale;
export const langChoice = () => Object.hasOwn(ALL, choice || '') ? choice : 'auto';
// 'auto' = η γλώσσα του κινητού, και αγγλικά αν δεν την έχουμε.
export function setLang(v) {
  if (v) { choice = v; try { localStorage.setItem(KEY, v); } catch {} }
  lang = langChoice() !== 'auto' ? choice : Object.keys(ALL).find(k => k === (globalThis.navigator?.language || '').slice(0, 2).toLowerCase()) || 'en';
  locale = ALL[lang].locale;
}
setLang();

// Δεν κάνει escape: ό,τι έγραψε χρήστης και πάει σε HTML περνά από το esc() πριν γίνει παράμετρος.
export const t = (s, p = {}) => (ALL[lang].words[s] ?? s).replace(/\{(\w+)\}/g, (m, k) => k in p ? p[k] : m);
// Ενικός ή πληθυντικός, με το n διαθέσιμο ως {n}.
export const tn = (n, one, many, p) => t(n === 1 ? one : many, { n, ...p });
// Μονάδα δίπλα σε ποσότητα. Στις μεταφράσεις γράφεται «ενικός|πληθυντικός».
export const unitText = (u, q = 2) => { const [one, many = one] = t(u).split('|'); return q > 1 ? many : one; };
