import assert from 'node:assert/strict';
import { MEALS, TEMPLATE } from './seed.js';
import * as T from './today.js';
import { shoppingList, mealDay, leftDay } from './logic.js';
const meals = Object.fromEntries(MEALS.map(m => [m.id, m])), weekId = '2026-12-26', by = c => MEALS.filter(m => m.cat === c), d = m => mealDay(m);
const week = { days: { 0: d(by('batch')[0]), 1: d(by('oven')[0]), 2: leftDay, 3: d(by('legumes')[0]), 4: d(by('pasta')[0]), 5: d(by('eggs')[0]), 6: d(by('wok')[0]) } };
const go = (i, o = {}) => T.options({ week, weekId, i, meals, weeks: { [weekId]: week }, template: TEMPLATE, portions: 2, staples: {}, ...o });
let o = go(3); assert.equal(o.length, 5); assert.deepEqual(o.slice(0, 2), [{ id: week.days[4].meal, from: 4 }, { id: week.days[5].meal, from: 5 }]);
assert.deepEqual(go(3), o); const ids = o.map(x => x.id); assert.equal(new Set(ids).size, 5); assert(!ids.includes(week.days[3].meal)); assert(o.slice(2).every(x => !['batch', 'sweet'].includes(meals[x.id].cat) && !Object.values(week.days).some(y => y.meal === x.id)));
assert.notDeepEqual(go(1).slice(2), go(3).slice(2)); // another day, other suggestions
assert(go(0).every(x => x.from == null)); assert(go(0).length === 5); // the batch-cooked meal has leftovers: it stays on its day
assert(go(6).every(x => x.from == null)); assert.equal(go(3, { week: null }).length, 5); assert.deepEqual(go(3, { meals: {}, week: {} }), []);
// "never again" and what we ate yesterday aren't suggested
const id = o[2].id; assert(!go(3, { meals: { ...meals, [id]: { ...meals[id], like: -1 } } }).some(x => x.id === id));
assert(!go(3, { weeks: { '2026-12-19': { days: { 6: d(meals[id]) } } } }).some(x => x.id === id));
// what's missing
const ctx = { week, meals, portions: 2 }; assert.equal(T.missing(meals[id], ctx), null);
const all = { ...week, checked: {} }; for (const it of shoppingList(ctx)) for (const p of it.parts) all.checked[it.key + '|' + p.unit] = p.qty || 0;
assert.deepEqual(T.missing(meals[week.days[4].meal], { ...ctx, week: all }), []);
const m = { ingredients: [{ name: 'μπάμιες', aisle: 'Μανάβικο' }, { name: 'κάρδαμο', aisle: 'Ντουλάπι' }, { name: 'ρύζι ταϊλάνδης', aisle: 'Ράφι' }] };
assert.deepEqual(T.missing(m, { ...ctx, week: all }), ['μπάμιες', 'ρύζι ταϊλάνδης']); assert.deepEqual(T.missing(m, { ...ctx, week: { ...all, need: { καρδαμα: true } }, staples: { 'ρυζι ταιλανδησ': 'x' } }).includes('κάρδαμο'), true);
const lacks = go(3, { week: all }).slice(2).map(x => T.missing(meals[x.id], { ...ctx, week: all }).length); assert.deepEqual(lacks, [...lacks].sort((a, b) => a - b));
assert(go(1, { busy: { 1: true } }).filter(x => x.from == null).every(x => ['pasta', 'wok', 'legumes', 'eggs'].includes(meals[x.id].cat)));
console.log('today ok', lacks);
