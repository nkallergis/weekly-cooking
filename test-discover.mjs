import assert from 'node:assert/strict';
import { SOURCES } from './sources.js';
import { MEALS } from './seed.js';
import * as D from './discover.js';
const same = ['https://www.a.gr/x/φακές/', 'http://a.gr/x/%CF%86%CE%B1%CE%BA%CE%AD%CF%82?utm_source=k', 'https://m.a.gr/x/φακές#top'].map(D.urlKey); assert.equal(new Set(same).size, 1, same.join());
assert.notEqual(D.urlKey('https://youtube.com/watch?v=1'), D.urlKey('https://youtube.com/watch?v=2')); assert.equal(D.urlKey('x'), '');
assert.equal(D.urlName('https://a.gr/recipe/kotopoulo-lemonato/'), 'Kotopoulo lemonato'); assert.equal(D.urlName('https://a.gr'), 'a.gr');
assert.deepEqual(D.linksIn('Συνταγές:\n- https://a.gr/x, και (https://b.gr/y).\nhttps://www.a.gr/x/\njavascript:alert(1) http://c.gr/z'), ['https://a.gr/x', 'https://b.gr/y', 'http://c.gr/z']); assert.deepEqual(D.linksIn('τίποτα'), []);
const meals = Object.fromEntries(MEALS.map(m => [m.id, m])), all = SOURCES.flatMap(s => s.recipes), d = D.deck(SOURCES, meals);
assert(d.length > 200 && d.length <= all.length - 3); assert(!d.some(r => MEALS.some(m => m.name === r.t))); assert.equal(new Set(d.map(r => r.k)).size, d.length); assert(d.every(r => r.from && r.t && r.c));
assert(d.slice(0, 100).filter(r => r.q).length >= 78);
const first = new Set(d.slice(0, 16).map(r => r.c)); assert(first.size >= 4, [...first].join());
assert.equal(D.deck(SOURCES, meals, { [d[0].k]: true, [d[1].k]: false }, [d[2].u]).length, d.length - 2); assert.deepEqual(D.deck([], meals), []);
assert.deepEqual(D.readQueue('χαλασμένο'), []); assert.deepEqual(D.readQueue(null), []); assert.deepEqual(D.readQueue('[null,{"key":"a","url":"javascript:1"},{"key":"a","url":"https://a.gr"}]').map(x => x.url), ['https://a.gr']);
const r = { ingredients: [{ name: 'α' }], note: 'ν', steps: 'β' };
assert.deepEqual(D.missing({ ingredients: [] }, r, 'μ'), { ingredients: r.ingredients, note: 'ν μ', steps: 'β' }); assert.deepEqual(D.missing({ ingredients: [1], steps: 'δικό μου' }, r), {}); assert.equal(D.missing({ note: 'δική μου' }, r).note, undefined);
// ουρά: πρώτα όσες μαγειρεύονται από σήμερα και μετά, τελευταίες όσες έχουν αποτύχει
const Q = ['a', 'b', 'c', 'd', 'e', 'f'].map(id => ({ id, tries: id === 'f' ? 1 : 0 })), M = meal => ({ kind: 'meal', meal });
const plan = D.byPlan(Q, { '2026-12-26': { days: { 0: M('a'), 6: M('d'), 5: M('f') }, sweet: 'c' }, '2027-01-02': { days: { 0: M('b'), 1: M('d') } } }, '2026-12-30');
assert.deepEqual(plan.map(x => x.id + (x.planned ? '+' : '')), ['c+', 'd+', 'b+', 'a', 'e', 'f+']); assert.deepEqual(D.byPlan(Q, undefined, '2026-12-30').map(x => x.id).join(''), 'abcdef');
// τι λείπει: όχι όσα είναι πλήρη, στη σειρά, απορριφθέντα ή ήδη διαβασμένα χωρίς βήματα
const G = (id, x) => [id, { id, name: id, url: 'https://a.gr/' + id, ingredients: [1], steps: '', ...x }], gp = D.gaps(Object.fromEntries([G('a'), G('b', { steps: 'x' }), G('c', { ingredients: [], steps: 'x' }), G('d', { url: '' }), G('e', { like: -1 }), G('f', { tried: 'a.gr/f' }), G('g', { tried: 'a.gr/old' }), G('h'), G('i', { url: '', keep: true }), G('j', { url: 'https://youtu.be/x' })]), ['h'], u => /youtu/.test(u) ? 'video' : '');
assert.deepEqual([gp.read.map(m => m.id), gp.manual.map(x => x.m.id + x.why)], [['a', 'c', 'g'], ['dlink', 'fpage', 'jvideo']]);
console.log('discover ok', d.length);
