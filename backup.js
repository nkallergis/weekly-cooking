// Αντίγραφο ασφαλείας: όλα τα δεδομένα σε ένα αρχείο JSON. Χωρίς DOM.
import { CATS, AISLES, UNITS, SEED } from './seed.js';
import { safeUrl } from './logic.js';
import { FOOD_LANGS } from './foods.js';
import { cleanAvoid } from './avoid.js';
import { SHARED } from './ai.js';
import { t } from './lang.js';
const APP = 'weekly-cooking';
export const COLS = ['meals', 'weeks', 'extras', 'settings', 'sources'];

// Κλειδιά AI που ξέμειναν στη βάση από παλιά έκδοση δεν μπαίνουν στο αρχείο: μπορεί να καταλήξει οπουδήποτε.
export function makeBackup(state, now = new Date()) {
  const data = structuredClone(Object.fromEntries(COLS.map(c => [c, state[c]])));
  for (const k of SHARED) delete data.settings.main?.[k];
  return JSON.stringify({ app: APP, version: 1, at: now.toISOString(), data }, null, 1);
}

const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : null;
const str = (v, n = 300) => typeof v === 'string' ? v.slice(0, n) : '';
const num = (v, max = 1e6) => Number.isFinite(v) && v > 0 && v <= max ? v : null;
const isCat = c => typeof c === 'string' && Object.hasOwn(CATS, c);
const okId = k => k && k.length < 200 && !k.includes('/') && !/^(\.\.?|__.*__)$/.test(k);
const each = (v, f) => Object.fromEntries(Object.entries(obj(v) || {}).filter(([k]) => okId(k)).map(([k, x]) => [k, obj(x) && f(x, k)]).filter(([, x]) => x));
const flat = (v, ok) => Object.fromEntries(Object.entries(obj(v) || {}).filter(([k, x]) => k && !/^__.*__$/.test(k) && ok(x)));

const CLEAN = {
  meals: (m, id) => str(m.name).trim() && isCat(m.cat) && {
    id, name: str(m.name), cat: m.cat, note: str(m.note, 2000), url: safeUrl(str(m.url, 2000)), like: Math.sign(m.like) || 0, steps: str(m.steps, 20000), ...(m.keep === true && { keep: true }), ...(str(m.tried) && { tried: str(m.tried, 2000) }),
    ingredients: (Array.isArray(m.ingredients) ? m.ingredients : []).filter(g => obj(g) && str(g.name).trim()).slice(0, 200)
      .map(g => ({ name: str(g.name), qty: num(g.qty), unit: UNITS.includes(g.unit) ? g.unit : '', aisle: AISLES.includes(g.aisle) ? g.aisle : 'Ράφι' })),
  },
  weeks: (w, id) => /^\d{4}-\d\d-\d\d$/.test(id) && {
    days: Object.fromEntries(Object.entries(obj(w.days) || {}).filter(([i, d]) => /^[0-6]$/.test(i) && obj(d))
      .map(([i, d]) => [i, { kind: ['meal', 'left', 'free'].includes(d.kind) ? d.kind : '', meal: str(d.meal) || null, text: str(d.text), portions: num(d.portions, 50) }])),
    checked: flat(w.checked, x => x === false || Number.isFinite(x)), need: flat(w.need, x => typeof x === 'boolean'),
    sweet: str(w.sweet), ...(str(w.calId) && { calId: str(w.calId), cal: str(w.cal, 20000) }),
  },
  extras: e => str(e.name).trim() && { name: str(e.name), done: !!e.done, at: num(e.at, 1e15) || 0 },
  sources: (x, id) => typeof x.domain === 'string' && /^[a-z0-9.-]+$/.test(x.domain) && {
    id, name: str(x.name) || x.domain, domain: x.domain, on: !!x.on, at: num(x.at, 1e15) || 0,
    recipes: (Array.isArray(x.recipes) ? x.recipes : []).filter(r => obj(r) && str(r.t) && safeUrl(r.u) && isCat(r.c)).slice(0, 1000).map(r => ({ t: str(r.t), u: str(r.u, 2000), c: r.c, ...(r.q === true && { q: true }) })),
  },
  settings: (s, id) => id === 'main' && {
    portions: num(s.portions, 12) || 2, seed: num(s.seed) || SEED, staples: flat(s.staples, x => x === false || typeof x === 'string'),
    ...(Array.isArray(s.template) && s.template.length === 7 && s.template.every(t => isCat(t) || ['mix', 'left', 'none'].includes(t)) && { template: s.template }),
    ...(obj(s.busy) && { busy: Object.fromEntries(Object.entries(s.busy).filter(([i, x]) => /^[0-6]$/.test(i) && typeof x === 'boolean')) }),
    ...(obj(s.passed) && { passed: flat(s.passed, x => typeof x === 'boolean') }),
    ...(s.intro === 1 && { intro: 1 }),
    ...(cleanAvoid(s.avoid).length && { avoid: cleanAvoid(s.avoid) }),
    ...(Object.hasOwn(FOOD_LANGS, str(s.food)) && { food: s.food }),
    ...(typeof s.calPrefix === 'string' && { calPrefix: str(s.calPrefix, 30) }),
    ...(obj(s.cal) && str(s.cal.id) && { cal: { id: str(s.cal.id), name: str(s.cal.name) } }),
  },
};
// Το αρχείο μπορεί να είναι αλλοιωμένο ή άσχετο: κρατάμε μόνο ό,τι καταλαβαίνει η εφαρμογή, αλλιώς τίποτα.
export function readBackup(text) {
  let f; try { f = JSON.parse(text); } catch { f = null; }
  if (obj(f)?.app !== APP || !obj(f.data)) throw new Error(t('Αυτό το αρχείο δεν είναι αντίγραφο του Weekly Cooking.'));
  if (f.version !== 1) throw new Error(t('Το αντίγραφο είναι από νεότερη έκδοση. Ενημέρωσε πρώτα την εφαρμογή.'));
  const data = Object.fromEntries(COLS.map(c => [c, each(f.data[c], CLEAN[c])]));
  if (!Object.keys(data.meals).length || !data.settings.main) throw new Error(t('Το αντίγραφο είναι ελλιπές και δεν χρησιμοποιήθηκε.'));
  const lost = COLS.reduce((n, c) => n + Object.keys(obj(f.data[c]) || {}).length - Object.keys(data[c]).length, 0);
  return { data, at: new Date(f.at), lost };
}
