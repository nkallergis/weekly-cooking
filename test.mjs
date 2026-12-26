import assert from 'node:assert/strict';
import * as L from './logic.js';
import { MEALS, KNOWN, TEMPLATE, CATS } from './seed.js';
const meals = Object.fromEntries(MEALS.map(m => [m.id, m]));
const D = id => L.mealDay(meals[id]);
for (const m of MEALS) { assert(CATS[m.cat]); for (const g of m.ingredients) { assert(KNOWN[g.name], g.name); assert(!Number.isNaN(g.qty)); } }
assert.equal(new Set(MEALS.map(m => m.id)).size, MEALS.length);
// εβδομάδα Σάβ–Παρ, αλλαγή χρόνου και ώρας
assert.equal(L.weekOf(new Date(2026, 11, 26, 9)), '2026-12-26');
assert.equal(L.weekOf(new Date(2027, 0, 1, 23)), '2026-12-26');
assert.equal(L.weekOf(new Date(2027, 0, 2, 0, 5)), '2027-01-02');
assert.equal(L.addDays('2027-03-27', 7), '2027-04-03');
// περισσεύματα
const w = { days: { 0: D('kokkinisto'), 2: L.leftDay, 3: D('fakes'), 4: L.leftDay } };
assert.equal(L.daysCovered(w, 0, meals), 3);
assert.equal(L.daysCovered(w, 3, meals), 1);
const q = (list, n) => list.find(i => i.name === n);
let l = L.shoppingList({ week: w, meals, portions: 2 });
assert.equal(q(l, 'μοσχάρι για κοκκινιστό').qty, 1200);
assert.equal(q(l, 'κρεμμύδι').qty, 4); // 3 + 1 από φακές
assert.equal(q(L.shoppingList({ week: w, meals, portions: 4 }), 'φακές').qty, 400);
// «το πήρα» και μετά χρειάζεται περισσότερο
const k = q(l, 'κρεμμύδι').key; w.checked = { [k]: 4 };
assert(q(L.shoppingList({ week: w, meals, portions: 2 }), 'κρεμμύδι').done);
assert(!q(L.shoppingList({ week: w, meals, portions: 3 }), 'κρεμμύδι').done);
// γέμισμα: 200 εβδομάδες, χωρίς διπλά ή επανάληψη από την προηγούμενη
const weeks = {}; let id = '2026-01-03';
for (let n = 0; n < 200; n++) {
  const days = L.fillWeek({ week: null, template: TEMPLATE, meals, weeks, weekId: id });
  assert.equal(Object.keys(days).length, 7);
  const ids = Object.values(days).filter(d => d.meal).map(d => d.meal);
  assert.equal(new Set(ids).size, ids.length);
  const prev = Object.values(weeks[L.addDays(id, -7)]?.days || {}).map(d => d.meal);
  assert(!ids.some(x => prev.includes(x)));
  weeks[id] = { days }; id = L.addDays(id, 7);
}
// δεν πειράζει ό,τι έχει ήδη διαλεχτεί
assert(!('3' in L.fillWeek({ week: w, template: TEMPLATE, meals, weeks: {}, weekId: id })));
// γλυκό: μία δόση, ανεξάρτητα από μερίδες· ποτέ σε πρόταση μέρας
assert.equal(q(L.shoppingList({ week: { sweet: 'mpiskotoglyko' }, meals, portions: 6 }), 'κουβερτούρα').qty, 200);
for (const wk of Object.values(weeks)) for (const d of Object.values(wk.days)) assert(meals[d.meal]?.cat !== 'sweet');
// το 'mix' φέρνει και τις δύο κατηγορίες
assert.deepEqual([...new Set(Object.values(weeks).map(wk => meals[wk.days[1].meal].cat))].sort(), ['comfort', 'oven']);
// κάθε φαγητό των links εμφανίζεται κάποτε
const seen = new Set(Object.values(weeks).flatMap(wk => Object.values(wk.days).map(d => d.meal)));
for (const m of MEALS) if (m.cat !== 'sweet') assert(seen.has(m.id), m.id);
assert.deepEqual(L.splitItems('☐ γάλα\n- ψωμί \n\n[x] αυγά\nγάλα'), ['γάλα', 'ψωμί', 'αυγά']);
assert.equal(L.safeUrl('javascript:alert(1)'), '');
console.log('ok', MEALS.length);
