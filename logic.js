// Καθαρή λογική, χωρίς DOM — τρέχει και σε node για tests.
const pad = n => String(n).padStart(2, '0');
export const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (s, n) => { const d = fromIso(s); d.setDate(d.getDate() + n); return iso(d); };
// Η εβδομάδα ξεκινά Σάββατο.
export const weekOf = date => { const s = iso(date); return addDays(s, -((date.getDay() + 1) % 7)); };

const dayOf = (week, i) => week?.days?.[i] || null;
const isMeal = d => d?.kind === 'meal';

// Ποιο μαγειρευτό τρώμε τη μέρα i (το πιο πρόσφατο πριν από αυτήν);
export function leftoverSource(week, i, meals) {
  for (let j = i - 1; j >= 0; j--) { const d = dayOf(week, j); if (isMeal(d) && meals[d.meal]?.cat === 'batch') return j; }
  return -1;
}
// Πόσες μέρες καλύπτει το φαγητό της μέρας i.
export function daysCovered(week, i, meals) {
  let n = 1;
  for (let j = i + 1; j < 7; j++) if (dayOf(week, j)?.kind === 'left' && leftoverSource(week, j, meals) === i) n++;
  return n;
}
// Τελευταία φορά που μπήκε κάθε φαγητό σε άλλη εβδομάδα πριν από την weekId.
export function lastUsed(weeks, weekId) {
  const out = {};
  for (const id of Object.keys(weeks).sort()) {
    if (id >= weekId) break;
    for (let i = 0; i < 7; i++) { const d = dayOf(weeks[id], i); if (isMeal(d)) out[d.meal] = addDays(id, i); }
  }
  return out;
}
// Πρόταση: τυχαία ανάμεσα στα 2 που έχουμε να φάμε περισσότερο καιρό.
export const GROUPS = { mix: ['oven', 'comfort'] };
export function suggest(cat, { meals, weeks, weekId, exclude = [], rnd = Math.random }) {
  const cats = GROUPS[cat] || [cat];
  const pool = Object.values(meals).filter(m => cats.includes(m.cat) && !exclude.includes(m.id));
  if (!pool.length) return null;
  const used = lastUsed(weeks, weekId);
  const never = pool.filter(m => !used[m.id]);
  const pick = never.length ? never : pool.sort((a, b) => used[a.id].localeCompare(used[b.id])).slice(0, 2);
  return pick[Math.floor(rnd() * pick.length)];
}
// «γάλα\n- ψωμί» από άλλη εφαρμογή → ξεχωριστά είδη, χωρίς κουκκίδες, τσεκ ή διπλά.
export const splitItems = t => [...new Set(t.split(/\r?\n/).map(s => s.replace(/^\s*(?:[-*•◦–☐☑✓✔]|\[[ xX]?\])\s*/, '').trim()).filter(Boolean))];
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

export function shoppingList({ week, meals, portions }) {
  const items = {};
  const add = (m, factor) => {
    for (const g of m.ingredients || []) {
      if (!g.name?.trim()) continue;
      const key = norm(g.name) + '|' + (g.unit || '');
      const it = items[key] ||= { key, name: g.name.trim(), unit: g.unit || '', aisle: g.aisle, qty: 0, for: [] };
      it.qty += (Number(g.qty) || 0) * factor;
      if (!it.for.includes(m.name)) it.for.push(m.name);
    }
  };
  for (let i = 0; i < 7; i++) {
    const d = dayOf(week, i), m = isMeal(d) && meals[d.meal];
    if (m) add(m, portions / 2 * daysCovered(week, i, meals));
  }
  if (meals[week?.sweet]) add(meals[week.sweet], 1);
  return Object.values(items).map(it => {
    it.qty = roundQty(it.qty, it.unit);
    const c = week?.checked?.[it.key];
    // Αν μετά το «το πήρα» χρειαστεί μεγαλύτερη ποσότητα, το υλικό ξαναεμφανίζεται.
    it.done = c != null && c !== false && c >= it.qty;
    return it;
  }).sort((a, b) => a.name.localeCompare(b.name, 'el'));
}
