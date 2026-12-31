// Καθαρή λογική, χωρίς DOM — τρέχει και σε node για tests.
import { locale } from './lang.js';
import { greekFor } from './foods.js';
const pad = n => String(n).padStart(2, '0');
export const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (s, n) => { const d = fromIso(s); d.setDate(d.getDate() + Number(n)); return iso(d); };
// Η εβδομάδα ξεκινά Σάββατο.
export const weekOf = date => { const s = iso(date); return addDays(s, -((date.getDay() + 1) % 7)); };

// Για σύγκριση: χωρίς τόνους, κεφαλαία και τελικό σίγμα.
export const fold = s => String(s || '').toLocaleLowerCase('el').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ς/g, 'σ').trim();
// Κάθε λέξη της αναζήτησης πρέπει να υπάρχει στο όνομα ή στα υλικά. Πρώτα όσα ταιριάζουν στο όνομα.
export function searchMeals(meals, q) {
  const words = fold(q).split(/\s+/).filter(Boolean); if (!words.length) return [];
  return Object.values(meals).map(m => {
    const name = fold(m.name), all = name + ' ' + (m.ingredients || []).map(g => fold(g.name)).join(' ');
    return words.every(w => name.includes(w)) ? [0, m] : words.every(w => all.includes(w)) ? [1, m] : null;
  }).filter(Boolean).sort((a, b) => a[0] - b[0] || a[1].name.localeCompare(b[1].name, locale)).map(x => x[1]);
}

const dayOf = (week, i) => week?.days?.[i] || null;
const isMeal = d => d?.kind === 'meal';

// Ποιο μαγειρευτό τρώμε τη μέρα i (το πιο πρόσφατο πριν από αυτήν);
export function leftoverSource(week, i, meals) {
  for (let j = i - 1; j >= 0; j--) { const d = dayOf(week, j); if (isMeal(d) && meals[d.meal]?.cat === 'batch') return j; }
  return -1;
}
// Ποιες μέρες καλύπτει το φαγητό της μέρας i, μαζί με τα περισσεύματά του.
const covered = (week, i, meals) => [i, ...[1, 2, 3, 4, 5, 6].map(n => i + n).filter(j => j < 7 && dayOf(week, j)?.kind === 'left' && leftoverSource(week, j, meals) === i)];
export const daysCovered = (week, i, meals) => covered(week, i, meals).length;
// Συνολικές μερίδες που μαγειρεύουμε τη μέρα i: κάθε μέρα μπορεί να έχει δικές της.
export const portionsFor = (week, i, meals, portions) => covered(week, i, meals).reduce((n, j) => n + (dayOf(week, j).portions || portions), 0);
// Ανταλλαγή δύο ημερών. Οι μερίδες μένουν στη μέρα τους: οι καλεσμένοι έρχονται μια συγκεκριμένη μέρα.
export const dish = d => ({ kind: d?.kind || '', meal: d?.meal || null, text: d?.text || '' });
// Τελευταία φορά που μπήκε κάθε φαγητό σε άλλη εβδομάδα πριν από την weekId.
export function lastUsed(weeks, weekId) {
  const out = {};
  for (const id of Object.keys(weeks).sort()) {
    if (id >= weekId) break;
    for (let i = 0; i < 7; i++) { const d = dayOf(weeks[id], i); if (isMeal(d)) out[d.meal] = addDays(id, i); }
  }
  return out;
}
// Μέρα με λίγο χρόνο; Το περίσσευμα και η ελεύθερη μέρα μένουν όπως είναι.
export const QUICK = ['pasta', 'wok', 'legumes', 'eggs'];
export const isBusy = (busy, template, i) => !!busy?.[i] && !['left', 'none'].includes(template[i]);
// Λέει η σημείωση καθαρά πάνω από 30′; «35′», «30-40 λεπτά», «1½ ώρα», «δύο ώρες», όχι «μισή ώρα» ή «της ώρας».
const HOURS = /(?:^|[^\p{L}\d/.,])(?:[1-9][\d.,]*\s*(?:½|1\/2)?|μια|μιαμιση|δυο|τρεισ|τεσσερισ)\s*(?:ωρα|ωρεσ|hours?|heures?|stunden?|std|horas?|ore|ora|h)(?!\p{L})/u;
export const isSlow = m => { const s = fold(m.note); return HOURS.test(s) || [...s.matchAll(/(\d+)\s*(?:[′'’´ʹ]|(?:λεπτ(?:α|ο|ων)|λ|min(?:ute[ns]?|ut[oi]s?|s)?)(?!\p{L}))/gu)].some(x => x[1] > 30); };
// Φρέσκα υλικά που χαλάνε, άρα αξίζει να τα μοιράζονται δύο φαγητά. Όσα έχει σχεδόν κάθε φαγητό δεν λένε τίποτα.
const FRESH = ['Μανάβικο', 'Κρέας & ψάρι', 'Ψυγείο'], COMMON = ['κρεμμυδι', 'σκορδα', 'λεμονι']; // όπως τα γράφει το canon
const fresh = (m, staples) => new Set((m?.ingredients || []).filter(g => g.name?.trim() && FRESH.includes(g.aisle)).map(g => canon(g.name))
  .filter(k => !(Object.hasOwn(staples, k) && staples[k]) && !k.split(' ').some(w => COMMON.includes(w)) && !/κρεμμύδι|σκόρδο|λεμόνι/.test(greekFor(k))));
function sharedWith(near, meals, staples) {
  const have = new Set(near.flatMap(id => [...fresh(meals[id], staples)])); if (!have.size) return () => 0;
  const all = Object.values(meals).filter(m => m.cat !== 'sweet').map(m => fresh(m, staples));
  const usual = k => all.length >= 12 && all.filter(s => s.has(k)).length > all.length / 4;
  const count = new Set([...have].filter(k => !usual(k)));
  return m => [...fresh(m, staples)].filter(k => count.has(k)).length;
}
// Πρόταση: τυχαία ανάμεσα στα 2 που έχουμε να φάμε περισσότερο καιρό. Για τα αγαπημένα ο χρόνος μετράει διπλά· τα «όχι ξανά» δεν προτείνονται.
// near = τα άλλα φαγητά της εβδομάδας: όποιο έχει κοινά φρέσκα υλικά μαζί τους μπαίνει περισσότερες φορές στην κλήρωση. quick = μέρα με λίγο χρόνο.
export const GROUPS = { mix: ['oven', 'comfort'] };
export function suggest(cat, { meals, weeks, weekId, exclude = [], near = [], staples = {}, quick = false, rnd = Math.random }) {
  const from = cats => Object.values(meals).filter(m => cats.includes(m.cat) && !(m.like < 0) && !exclude.includes(m.id) && !(quick && isSlow(m)));
  let pool = quick && !QUICK.includes(cat) ? [] : from(GROUPS[cat] || [cat]);
  if (quick && !pool.length) pool = from(QUICK);
  if (!pool.length) return null;
  const used = lastUsed(weeks, weekId);
  const days = m => used[m.id] ? (fromIso(weekId) - fromIso(used[m.id])) / 864e5 : Infinity, age = m => days(m) * (m.like > 0 ? 2 : 1);
  // Ό,τι φάγαμε την προηγούμενη εβδομάδα δεν κερδίζει τίποτα από τα κοινά υλικά.
  const count = sharedWith(near, meals, staples), shared = m => days(m) > 7 ? Math.min(2, count(m)) : 0;
  const never = pool.filter(m => !used[m.id] || m.like > 0 && age(m) >= 28);
  const pick = pool.some(m => !used[m.id]) ? never.flatMap(m => m.like > 0 ? [m, m] : [m]) : pool.sort((a, b) => age(b) - age(a)).filter((m, i, [a, b]) => i < 2 || i < 3 && days(m) > 14 && shared(m) && !(a.like > 0 || b.like > 0));
  // Τα αγαπημένα δεν χάνουν από τα κοινά υλικά: παίρνουν τα διπλά από το καλύτερο.
  const best = Math.max(...pick.map(shared)), lots = pick.flatMap(m => Array(best && m.like > 0 && days(m) > 7 ? 2 + 6 * best : 1 + 3 * shared(m)).fill(m));
  return lots[Math.floor(rnd() * lots.length)];
}
// «γάλα\n- ψωμί» από άλλη εφαρμογή → ξεχωριστά είδη, χωρίς κουκκίδες, τσεκ ή διπλά.
export const splitItems = t => [...new Set(lines(t))];
export const lines = t => t.split(/\r?\n/).map(s => s.replace(/^\s*(?:[-*•◦–☐☑✓✔]|\[[ xX]?\])\s*/, '').trim()).filter(Boolean);
export const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '';
export const mealDay = m => ({ kind: 'meal', meal: m.id, text: m.name });
export const leftDay = { kind: 'left', meal: null, text: '' };

// Σε ποιες εβδομάδες/μέρες από την from και μετά είναι προγραμματισμένο ένα φαγητό (i = 0–6 ή 'sweet').
export function plannedIn(weeks, id, from) {
  const out = [];
  for (const w of Object.keys(weeks).sort()) {
    if (w < from) continue;
    for (let i = 0; i < 7; i++) { const d = dayOf(weeks[w], i); if (isMeal(d) && d.meal === id) out.push({ w, i }); }
    if (weeks[w].sweet === id) out.push({ w, i: 'sweet' });
  }
  return out;
}

export function fillWeek({ week, template, busy, staples, meals, weeks, weekId, rnd }) {
  const days = { ...(week?.days || {}) }, added = {};
  const exclude = Object.values(days).filter(isMeal).map(d => d.meal);
  // Τελευταίες οι μέρες που δέχονται κάθε γρήγορο φαγητό, για να μην πάρουν το μοναδικό μιας άλλης.
  const quick = i => isBusy(busy, template, i), any = i => quick(i) && !QUICK.includes(template[i]);
  for (const i of [0, 1, 2, 3, 4, 5, 6].sort((a, b) => any(a) - any(b))) {
    if (days[i]?.kind) continue;
    const cat = template[i];
    if (cat === 'none') continue;
    if (cat === 'left') {
      if (leftoverSource({ days }, i, meals) < 0) continue;
      days[i] = added[i] = leftDay; continue;
    }
    const m = suggest(cat, { meals, weeks, weekId, exclude, near: exclude, staples, quick: quick(i), rnd });
    if (m) { days[i] = added[i] = mealDay(m); exclude.push(m.id); }
  }
  return added;
}

const norm = s => s.trim().toLocaleLowerCase('el');
export const roundQty = (q, unit) => (unit === 'γρ' || unit === 'ml') ? Math.ceil(q / 10 - 1e-9) * 10 : Math.ceil(q * 2 - 1e-9) / 2;

// Κοινό «κλειδί» για το ίδιο υλικό σε ενικό/πληθυντικό και με άλλους τόνους: λεμόνια = λεμόνι, ντομάτες = ντομάτα, αυγό = αυγά.
// Ο τόνος μετράει πριν φύγει, αλλιώς το πιπέρι θα γινόταν ένα με την πιπεριά. Λέξη χωρίς τόνο (π.χ. κεφαλαία) δεν μαντεύεται:
// μια διπλή γραμμή είναι μικρότερο κακό από ένα υλικό που χάνεται.
const SPELL = new Map(Object.entries({ τομάτα: 'ντομάτα', τομάτες: 'ντομάτα', ξίδι: 'ξύδι', μπίρα: 'μπύρα', μπίρες: 'μπύρα', σπαγέτι: 'σπαγγέτι' }));
const stem = w => w.length < 4 || w === 'φέτες' ? w : (/[άέήίόύώΐΰ]/.test(w) ? w.replace(/ι(α|ες|ο)$/, 'ι') : w)
  .replace(/^(τυρ|ψωμ|κρασ|αρν)ιά$/, '$1ί').replace(/(ες|ος|ο)$/, 'α').replace(/(ές|ός|ό)$/, 'ά');
// Στις άλλες γλώσσες φτάνει να συμπίπτουν ενικός και πληθυντικός. Σε ελληνικό σπίτι τα λατινικά (noodles, kimchi) μένουν όπως γράφονται.
let food = 'el';
export const setFood = v => { food = v; };
const one = {
  de: w => w.replace(/(el|er)n$/, '$1').replace(/en$/, 'e').replace(/e$/, ''),
  it: w => w.length > 4 ? w.replace(/(chi|che)$/, 'c').replace(/[aeio]$/, '') : w,
  pt: w => w.replace(/oes$/, 'ao').replace(/([aeiou]r|z)es$/, '$1').replace(/s$/, ''),
  es: w => w.replace(/([aeiou][nrl]|z)es$/, '$1').replace(/s$/, ''),
  fr: w => w.replace(/[sx]$/, ''),
  en: w => w.replace(/ies$/, 'y').replace(/oes$/, 'o').replace(/([^s])s$/, '$1'),
};
const single = w => food === 'el' || w.length < 4 || !/^[a-z]+$/.test(w) ? w : one[food](w);
export const canon = name => name.trim().toLocaleLowerCase('el').normalize('NFC').replace(/αβγ/g, 'αυγ').split(/\s+/).map(w => single(fold(stem(SPELL.get(w) || w)))).join(' ');

// Κάθε υλικό μία φορά, με μία ποσότητα ανά μονάδα (parts). home = το έχουμε πάντα σπίτι, δεν μετράει στα ψώνια.
export function shoppingList({ week, meals, portions, staples = {} }) {
  const items = Object.create(null); // αλλιώς ένα υλικό με όνομα «constructor» θα έσπαγε τη λίστα
  const add = (m, factor) => {
    for (const g of m.ingredients || []) {
      if (!g.name?.trim()) continue;
      const key = canon(g.name), unit = g.unit || '';
      const it = items[key] ||= { key, name: g.name.trim(), aisle: g.aisle, units: Object.create(null), for: [], old: new Set() };
      it.units[unit] = (it.units[unit] || 0) + (Number(g.qty) || 0) * factor;
      if (it.aisle === 'Ντουλάπι') it.aisle = g.aisle; // «σπίτι» μόνο αν το λένε έτσι όλα τα φαγητά
      it.old.add(norm(g.name));
      if (!it.for.includes(m.name)) it.for.push(m.name);
    }
  };
  for (let i = 0; i < 7; i++) {
    const d = dayOf(week, i), m = isMeal(d) && meals[d.meal];
    if (m) add(m, portionsFor(week, i, meals, portions) / 2);
  }
  if (meals[week?.sweet]) add(meals[week.sweet], 1);
  const ticks = week?.checked || {};
  return Object.values(items).map(({ units, old, ...it }) => {
    const all = Object.entries(units).map(([unit, q]) => ({ unit, qty: roundQty(q, unit) }));
    it.parts = all.some(p => p.qty) ? all.filter(p => p.qty) : all.slice(0, 1);
    // Αν μετά το «το πήρα» χρειαστεί μεγαλύτερη ποσότητα, το υλικό ξαναεμφανίζεται.
    it.done = it.parts.every(p => {
      const before = [...old].map(n => ticks[n + '|' + p.unit]).filter(x => x != null);
      const c = ticks[it.key + '|' + p.unit] ?? (before.length ? before.reduce((a, x) => a + Number(x), 0) || false : null);
      return c != null && c !== false && c >= p.qty;
    });
    const s = Object.hasOwn(staples, it.key) ? staples[it.key] : null;
    it.home = (s != null ? s !== false : it.aisle === 'Ντουλάπι') && !week?.need?.[it.key];
    return it;
  }).sort((a, b) => a.name.localeCompare(b.name, locale));
}
