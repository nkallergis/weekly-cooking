// Γλώσσα της εφαρμογής, ανά συσκευή. Χωρίς DOM.
// Κλειδί κάθε κειμένου είναι το ίδιο το ελληνικό κείμενο. Τα κοινά δεδομένα μένουν πάντα στα ελληνικά· μεταφράζεται μόνο ό,τι δείχνουμε.
import EN from './lang-en.js';
const KEY = 'cooking-lang', ALL = { el: { locale: 'el-GR', words: {} }, en: { locale: 'en-GB', words: EN } };
let choice = 'auto';
try { choice = localStorage.getItem(KEY); } catch {}
export let lang, locale;
export const langChoice = () => ALL[choice] ? choice : 'auto';
// 'auto' = η γλώσσα του κινητού: ελληνικά, και για κάθε άλλη γλώσσα αγγλικά.
export function setLang(v) {
  if (v) { choice = v; try { localStorage.setItem(KEY, v); } catch {} }
  lang = langChoice() !== 'auto' ? choice : /^el\b/i.test(globalThis.navigator?.language || '') ? 'el' : 'en';
  locale = ALL[lang].locale;
}
setLang();

// Δεν κάνει escape: ό,τι έγραψε χρήστης και πάει σε HTML περνά από το esc() πριν γίνει παράμετρος.
export const t = (s, p = {}) => (ALL[lang].words[s] ?? s).replace(/\{(\w+)\}/g, (m, k) => k in p ? p[k] : m);
// Ενικός ή πληθυντικός, με το n διαθέσιμο ως {n}.
export const tn = (n, one, many, p) => t(n === 1 ? one : many, { n, ...p });
// Μονάδα δίπλα σε ποσότητα. Στα αγγλικά γράφεται «ενικός|πληθυντικός».
export const unitText = (u, q = 2) => { const [one, many = one] = t(u).split('|'); return q > 1 ? many : one; };
