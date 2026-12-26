// Καθαρή λογική, χωρίς DOM — τρέχει και σε node για tests.
import { locale } from './lang.js';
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
// Πρόταση: τυχαία ανάμεσα στα 2 που έχουμε να φάμε περισσότερο καιρό. Για τα αγαπημένα ο χρόνος μετράει διπλά· τα «όχι ξανά» δεν προτείνονται.
export const GROUPS = { mix: ['oven', 'comfort'] };
export function suggest(cat, { meals, weeks, weekId, exclude = [], rnd = Math.random }) {
  const cats = GROUPS[cat] || [cat];
  const pool = Object.values(meals).filter(m => cats.includes(m.cat) && !(m.like < 0) && !exclude.includes(m.id));
  if (!pool.length) return null;
  const used = lastUsed(weeks, weekId);
  const age = m => (fromIso(weekId) - fromIso(used[m.id])) / 864e5 * (m.like > 0 ? 2 : 1);
  const never = pool.filter(m => !used[m.id] || m.like > 0 && age(m) >= 28);
  const pick = pool.some(m => !used[m.id]) ? never.flatMap(m => m.like > 0 ? [m, m] : [m]) : pool.sort((a, b) => age(b) - age(a)).slice(0, 2);
  return pick[Math.floor(rnd() * pick.length)];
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

export function fillWeek({ week, template, meals, weeks, weekId, rnd }) {
  const days = { ...(week?.days || {}) }, added = {};
  const exclude = Object.values(days).filter(isMeal).map(d => d.meal);
  for (let i = 0; i < 7; i++) {
    if (days[i]?.kind) continue;
    const cat = template[i];
    if (cat === 'none') continue;
    if (cat === 'left') {
      if (leftoverSource({ days }, i, meals) < 0) continue;
      days[i] = added[i] = leftDay; continue;
    }
    const m = suggest(cat, { meals, weeks, weekId, exclude, rnd });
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
export const canon = name => name.trim().toLocaleLowerCase('el').normalize('NFC').replace(/αβγ/g, 'αυγ').split(/\s+/).map(w => fold(stem(SPELL.get(w) || w))).join(' ');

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
