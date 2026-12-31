import assert from 'node:assert/strict';
import * as L from './logic.js';
import { MEALS, KNOWN, TEMPLATE, CATS } from './seed.js';
import { upgrades } from './upgrade.js';
const meals = Object.fromEntries(MEALS.map(m => [m.id, m]));
const D = id => L.mealDay(meals[id]);
for (const m of MEALS) { assert(CATS[m.cat]); for (const g of m.ingredients) { assert(KNOWN[g.name], g.name); assert(!Number.isNaN(g.qty)); } }
assert.equal(new Set(MEALS.map(m => m.id)).size, MEALS.length);
// εβδομάδα Σάβ–Παρ, αλλαγή χρόνου και ώρας
assert.equal(L.weekOf(new Date(2026, 11, 26, 9)), '2026-12-26');
assert.equal(L.weekOf(new Date(2027, 0, 1, 23)), '2026-12-26');
assert.equal(L.weekOf(new Date(2027, 0, 2, 0, 5)), '2027-01-02');
assert.equal(L.addDays('2027-03-27', 7), '2027-04-03');
assert.equal(L.addDays('2027-01-02', '0'), '2027-01-02'); // οι μέρες έρχονται ως κείμενο από τα κουμπιά
// περισσεύματα
const w = { days: { 0: D('kokkinisto'), 2: L.leftDay, 3: D('fakes'), 4: L.leftDay } };
assert.equal(L.daysCovered(w, 0, meals), 3);
assert.equal(L.daysCovered(w, 3, meals), 1);
const q = (list, n) => list.find(i => i.name === n);
let l = L.shoppingList({ week: w, meals, portions: 2 });
assert.equal(q(l, 'μοσχάρι για κοκκινιστό').parts[0].qty, 1200);
assert.equal(q(l, 'κρεμμύδι').parts[0].qty, 4); // 3 + 1 από φακές
assert.equal(q(L.shoppingList({ week: w, meals, portions: 4 }), 'φακές').parts[0].qty, 400);
// «το πήρα» και μετά χρειάζεται περισσότερο
const k = q(l, 'κρεμμύδι').key; w.checked = { [k + '|τεμ']: 4 };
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
assert.equal(q(L.shoppingList({ week: { sweet: 'mpiskotoglyko' }, meals, portions: 6 }), 'κουβερτούρα').parts[0].qty, 200);
for (const wk of Object.values(weeks)) for (const d of Object.values(wk.days)) assert(meals[d.meal]?.cat !== 'sweet');
// το 'mix' φέρνει και τις δύο κατηγορίες
assert.deepEqual([...new Set(Object.values(weeks).map(wk => meals[wk.days[1].meal].cat))].sort(), ['comfort', 'oven']);
// κάθε φαγητό των links εμφανίζεται κάποτε
const seen = new Set(Object.values(weeks).flatMap(wk => Object.values(wk.days).map(d => d.meal)));
for (const m of MEALS) if (m.cat !== 'sweet') assert(seen.has(m.id), m.id);
// αναβάθμιση: συμπληρώνει μόνο ό,τι λείπει και είναι ακόμα όπως το βάλαμε
{ const old = { fakes: { ...meals.fakes, url: '' }, cacio: { ...meals.cacio, url: 'https://x.gr' }, carbonara: { ...meals.carbonara, url: '', name: 'Δική μας' }, nata: { ...meals.nata, ingredients: [], note: 'Λείπουν τα υλικά: άνοιξε' }, dikomou: { id: 'dikomou', name: 'x', ingredients: [] } };
  const up = Object.fromEntries(upgrades(old)); assert.deepEqual(Object.keys(up).sort(), ['fakes', 'nata']); assert.equal(up.fakes.url, meals.fakes.url); assert(up.nata.ingredients.length);
  const S = { fakes: 'α', cacio: 'β', carbonara: 'γ', psari: 'δ' }, w = Object.fromEntries(upgrades({ ...old, psari: { ...meals.psari, steps: 'δικά μας' } }, 'el', S)); assert.equal(w.fakes.steps, 'α'); assert.equal(w.cacio.steps, 'β'); assert(!w.carbonara && !w.psari); }
{ const g = [{ name: 'constructor', qty: 1, unit: 'τεμ', aisle: 'Ράφι' }, { name: '__proto__', qty: 1, unit: '', aisle: 'Ράφι' }]; assert.equal(L.shoppingList({ week: { days: { 0: { kind: 'meal', meal: 'a' } } }, meals: { a: { id: 'a', name: 'a', cat: 'wok', ingredients: g } }, portions: 2 }).length, 2); }
assert.deepEqual(L.lines('α\nβ\nα'), ['α', 'β', 'α']);
assert.deepEqual(L.splitItems('☐ γάλα\n- ψωμί \n\n[x] αυγά\nγάλα'), ['γάλα', 'ψωμί', 'αυγά']);
assert.equal(L.safeUrl('javascript:alert(1)'), '');
// μερίδες ανά μέρα, και στα περισσεύματα
const wp = { days: { 0: { ...D('kokkinisto'), portions: 4 }, 2: { ...L.leftDay, portions: 1 }, 3: D('fakes') } };
assert.equal(L.portionsFor(wp, 0, meals, 2), 5);
assert.equal(q(L.shoppingList({ week: wp, meals, portions: 2 }), 'μοσχάρι για κοκκινιστό').parts[0].qty, 1000);
// αναζήτηση χωρίς τόνους, κεφαλαία και τελικό σίγμα· και σε υλικά
assert.equal(L.searchMeals(meals, 'ΦΑΚΕΣ')[0].id, 'fakes');
assert(L.searchMeals(meals, 'τονος').some(m => m.id === 'salata'));
assert.equal(L.searchMeals(meals, 'φακες σολομος').length, 0); assert.equal(L.searchMeals(meals, ' ').length, 0);
// αγαπημένα συχνότερα, «όχι ξανά» ποτέ
{ const ms = { ...meals, fakes: { ...meals.fakes, like: 1 }, fasolada: { ...meals.fasolada, like: -1 } }, ws = {}, n = {}; let id = '2026-01-03';
  for (let k = 0; k < 300; k++) { const days = L.fillWeek({ week: null, template: TEMPLATE, meals: ms, weeks: ws, weekId: id }); ws[id] = { days }; id = L.addDays(id, 7); n[days[3].meal] = (n[days[3].meal] || 0) + 1; }
  assert(!n.fasolada); const rest = Object.entries(n).filter(([k]) => k !== 'fakes').map(x => x[1]); assert(n.fakes > 1.3 * Math.max(...rest), JSON.stringify(n)); }
// ίδιο υλικό με άλλη γραφή ή μονάδα → μία γραμμή· διαφορετικά υλικά μένουν χωριστά
{ const g = (name, qty, unit, aisle = 'Μανάβικο') => ({ name, qty, unit, aisle });
  const ms = { a: { id: 'a', cat: 'wok', name: 'Α', ingredients: [g('λεμόνι', 1, 'τεμ'), g('αλεύρι', 100, 'γρ'), g('πιπεριές', 2, 'τεμ'), g('ντομάτα', 2, 'τεμ')] },
    b: { id: 'b', cat: 'wok', name: 'Β', ingredients: [g('Λεμόνια', 2, 'τεμ'), g('αλεύρι', null, ''), g('πιπέρι', null, ''), g('ντομάτες', 300, 'γρ'), g('ντοματίνια', 100, 'γρ')] } };
  const wk = { days: { 0: L.mealDay(ms.a), 1: L.mealDay(ms.b) } }, get = (x = {}) => L.shoppingList({ week: wk, meals: ms, portions: 2, ...x }), by = n => get().find(i => i.name === n);
  assert.equal(get().length, 6); assert.equal(by('λεμόνι').parts[0].qty, 3); assert.deepEqual(by('λεμόνι').for, ['Α', 'Β']);
  assert.deepEqual(by('αλεύρι').parts, [{ unit: 'γρ', qty: 100 }]); assert.equal(by('ντομάτα').parts.length, 2);
  // τσεκαρίσματα της προηγούμενης έκδοσης μετράνε ακόμα· ένα νέο ξετσεκάρισμα τα υπερισχύει
  wk.checked = { 'λεμόνι|τεμ': 3 }; assert(by('λεμόνι').done); wk.checked['λεμονι|τεμ'] = false; assert(!by('λεμόνι').done);
  wk.checked = { 'ντοματα|τεμ': 2 }; assert(!by('ντομάτα').done); wk.checked['ντοματα|γρ'] = 300; assert(by('ντομάτα').done);
  // «το έχουμε σπίτι»: δικό μας ή από το Ντουλάπι, εκτός αν τελείωσε αυτή την εβδομάδα
  assert(!by('αλεύρι').home); assert(get({ staples: { αλευρι: 'αλεύρι' } }).find(i => i.name === 'αλεύρι').home);
  ms.a.ingredients.push(g('ρίγανη', null, '', 'Ντουλάπι')); assert(by('ρίγανη').home); assert(!get({ staples: { ριγανη: false } }).find(i => i.name === 'ρίγανη').home);
  wk.need = { ριγανη: true }; assert(!by('ρίγανη').home); }
for (const [a, b] of [['Ντομάτες', 'ντομάτα'], ['αβγό', 'αυγά'], ['ελιές', 'ελιά'], ['μαϊντανό', 'μαϊντανός'], ['τομάτες', 'ντομάτα'], ['τυριά', 'τυρί']]) assert.equal(L.canon(a), L.canon(b), a);
for (const [a, b] of [['πιπέρι', 'πιπεριά'], ['πιπέρι', 'ΠΙΠΕΡΙΑ'], ['ντομάτα', 'ντοματίνια'], ['φέτα', 'φέτες'], ['κρεμμύδι', 'κρεμμυδάκι'], ['κολοκύθι', 'κολοκύθα']]) assert.notEqual(L.canon(a), L.canon(b), a);
assert.equal(new Set(Object.keys(KNOWN).map(L.canon)).size, Object.keys(KNOWN).length);
// κοινά φρέσκα υλικά: κερδίζουν στην κλήρωση, χωρίς να αποκλείουν τα άλλα
{ const g = (name, aisle = 'Μανάβικο') => ({ name, qty: 1, unit: '', aisle }), M = (id, cat, ing = [], x = {}) => ({ id, cat, name: id, note: '', ingredients: ing, ...x });
  const of = (...a) => Object.fromEntries(a.map(m => [m.id, m])), W = '2026-12-26', at = ids => Object.fromEntries(ids.map(([n, id]) => [L.addDays(W, -7 * n), { days: { 0: { kind: 'meal', meal: id } } }]));
  // μοιράζει τη rnd σε 1000 ίσα σημεία: τι ποσοστό παίρνει κάθε φαγητό
  const odds = (cat, o) => { const n = {}; for (let k = 0; k < 1000; k++) { const m = L.suggest(cat, { weeks: {}, weekId: W, ...o, rnd: () => (k + .5) / 1000 }); n[m?.id] = (n[m?.id] || 0) + 1; } return n; };
  const near = ['z'], z = M('z', 'batch', [g('μαϊντανός'), g('Κρεμμύδια'), g('ρύζι', 'Ράφι'), g('φέτα', 'Ψυγείο')]);
  const a = M('a', 'wok', [g('μαϊντανό')]), b = M('b', 'wok', [g('κρεμμύδι'), g('ρύζι', 'Ράφι')]);
  assert.deepEqual(odds('wok', { meals: of(z, a, b), near }), { a: 800, b: 200 });
  assert.deepEqual(odds('wok', { meals: of(z, a, b) }), { a: 500, b: 500 });
  assert.deepEqual(odds('wok', { meals: of(z, a, b), near, staples: { μαιντανα: 'μαϊντανός' } }), { a: 500, b: 500 });
  assert.deepEqual(odds('wok', { meals: of(z, a, b), near, staples: { μαιντανα: false } }), { a: 800, b: 200 });
  assert.deepEqual(odds('wok', { meals: of(z, { ...a, like: -1 }, b), near }), { b: 1000 });
  assert.deepEqual(odds('wok', { meals: of(z, a, { ...b, like: 1 }), near }), { a: 200, b: 800 });
  assert.deepEqual(odds('wok', { meals: { b, z: { id: 'z', name: 'z', cat: 'batch' } }, near: ['z', 'gone'] }), { b: 1000 });
  // ό,τι έχει πάνω από το ένα τέταρτο των φαγητών δεν μετράει
  const many = Array.from({ length: 12 }, (_, k) => M('m' + k, 'oven', [g('μαϊντανός')])); assert.deepEqual(odds('wok', { meals: of(z, a, b, ...many), near }), { a: 500, b: 500 });
  // πρώτα ο χρόνος: της προηγούμενης εβδομάδας δεν κερδίζει, το 3ο πιο παλιό μπαίνει μόνο με κοινά, πιο πρόσφατα ποτέ
  assert.deepEqual(odds('wok', { meals: of(z, a, b), near, weeks: at([[1, 'a'], [2, 'b']]) }), { a: 500, b: 500 });
  const c = M('c', 'wok'), d = M('d', 'wok'), e = M('e', 'wok'), old = (...x) => at(x.map((id, k) => [8 - k, id]));
  assert.deepEqual(Object.keys(odds('wok', { meals: of(z, a, b, c), near, weeks: old('b', 'c', 'a') })).sort(), ['a', 'b', 'c']);
  assert.deepEqual(Object.keys(odds('wok', { meals: of(z, a, b, c), weeks: old('b', 'c', 'a') })).sort(), ['b', 'c']);
  assert.deepEqual(Object.keys(odds('wok', { meals: of(z, a, b, c, d, e), near, weeks: old('b', 'c', 'd', 'e', 'a') })).sort(), ['b', 'c']);
  assert.deepEqual(Object.keys(odds('wok', { meals: of(z, a, b, c), near, weeks: at([[6, 'b'], [5, 'c'], [1, 'a']]) })).sort(), ['b', 'c']);
  // μετράνε και όσα μπήκαν στο ίδιο γέμισμα
  const tpl = ['batch', 'wok', 'none', 'none', 'none', 'none', 'none'], fill = r => L.fillWeek({ template: tpl, meals: of(z, a, b), weeks: {}, weekId: W, rnd: () => r })[1].meal;
  assert.deepEqual([fill(.75), fill(.85)], ['a', 'b']);
  // χρόνος στη σημείωση
  for (const s of ['35′.', "45'", '30-40 λεπτά', '30 – 45 λεπτά', '10′ προετοιμασία, 50′ φούρνος', 'Περίπου 1½ ώρα.', '1 ώρα', '1 1/2 ώρα', 'Μία ώρα', 'δύο ώρες', 'μιάμιση ώρα', '2-3 ΩΡΕΣ', '40 min', '1.5 hours']) assert(L.isSlow({ note: s }), s);
  for (const s of ['', undefined, '20-25′ στον φούρνο.', '30 λεπτά', 'μισή ώρα', '1/2 ώρα', '0,5 ώρα', 'Κρέας της ώρας', 'Νο 94 στο έγγραφο. Θέλει 15-20′', '40 λεπτές φέτες', '100 λάχανα', '4 ωραία αυγά']) assert(!L.isSlow({ note: s }), s);
  // μέρες με λίγο χρόνο
  const slow = M('slow', 'eggs', [], { note: '50′' }), p = M('p', 'pasta'), o = M('o', 'oven');
  assert.deepEqual(odds('batch', { meals: of(z, slow, p, o), quick: true }), { p: 1000 }); assert.deepEqual(odds('eggs', { meals: of(z, slow, p, o), quick: true }), { p: 1000 });
  assert.deepEqual(odds('eggs', { meals: of(slow, p) }), { slow: 1000 }); assert.equal(L.suggest('mix', { meals: of(z, o), weeks: {}, weekId: W, quick: true }), null);
  // το μοναδικό ζυμαρικό μένει για τη μέρα των ζυμαρικών, περίσσευμα και ελεύθερη μέρα μένουν όπως είναι
  const f = L.fillWeek({ template: ['mix', 'batch', 'left', 'none', 'pasta', 'none', 'none'], busy: { 0: true, 2: true, 3: true, 4: true }, meals: of(z, a, p, o), weeks: {}, weekId: W });
  assert.deepEqual(Object.fromEntries(Object.entries(f).map(([i, x]) => [i, x.meal || x.kind])), { 0: 'a', 1: 'z', 2: 'left', 4: 'p' });
  for (const busy of [undefined, null, {}, { 1: false }]) assert.equal(L.fillWeek({ template: tpl, busy, meals: of(z, a), weeks: {}, weekId: W })[0].meal, 'z'); }
// με τα αρχικά φαγητά, όλες οι μέρες με λίγο χρόνο: πάντα γρήγορα, χωρίς διπλά, και όχι κάθε φορά η ίδια εβδομάδα
{ const busy = Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(i => [i, true])), all = new Set(), plain = new Set();
  for (let k = 0; k < 100; k++) { const ids = x => Object.values(x).map(d => d.meal).filter(Boolean), a = ids(L.fillWeek({ template: TEMPLATE, busy, meals, weeks, weekId: id })); assert.equal(new Set(a).size, 6); assert(a.every(m => L.QUICK.includes(meals[m].cat)));
    all.add(a.join()); plain.add(ids(L.fillWeek({ template: TEMPLATE, meals, weeks, weekId: id })).join()); }
  assert(all.size > 5 && plain.size > 5, all.size + ' ' + plain.size); }
console.log('ok', MEALS.length);
