// The app's language, per device. No DOM.
// The key of each text is the Greek text itself. Shared data always stays in Greek; only what we show is translated.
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
// 'auto' = the phone's language, or English if we don't have it.
export function setLang(v) {
  if (v) { choice = v; try { localStorage.setItem(KEY, v); } catch {} }
  lang = langChoice() !== 'auto' ? choice : Object.keys(ALL).find(k => k === (globalThis.navigator?.language || '').slice(0, 2).toLowerCase()) || 'en';
  locale = ALL[lang].locale;
}
setLang();

// Doesn't escape: anything a user wrote that goes into HTML passes through esc() before becoming a parameter.
export const t = (s, p = {}) => (ALL[lang].words[s] ?? s).replace(/\{(\w+)\}/g, (m, k) => k in p ? p[k] : m);
// Singular or plural, with n available as {n}.
export const tn = (n, one, many, p) => t(n === 1 ? one : many, { n, ...p });
// Unit next to an amount. In the translations it's written "singular|plural".
export const unitText = (u, q = 2) => { const [one, many = one] = t(u).split('|'); return q > 1 ? many : one; };
