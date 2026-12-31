import assert from 'node:assert/strict';
import { MEALS } from './seed.js';
import * as F from './fridge.js';
const M = (id, names, o = {}) => ({ id, name: id, cat: 'oven', ingredients: names.map(name => ({ name, aisle: 'Μανάβικο' })), ...o });
const set = (...a) => Object.fromEntries(a.map(m => [m.id, m]));
const ms = set(M('α', ['κολοκύθια', 'φέτα', 'πιπέρι']), M('β', ['κολοκυθάκια', 'κιμάς μοσχαρίσιος']), M('γ', ['πιπεριές κόκκινες', 'φιλέτο κοτόπουλο']), M('δ', ['ψωμί σε φέτες', 'κρεμμύδι']), M('ε', ['κρέμα γάλακτος', 'φέτα'], { like: -1 }), M('ζ', ['αυγά', 'φέτα'], { cat: 'sweet' }));
const ids = (t, o) => F.fridge(ms, t, o).found.map(x => x.m.id).join('');
assert.deepEqual(F.parseHave('2 κολοκύθια, φέτα και κιμά\nφετα, 3'), ['κολοκύθια', 'φετα', 'κιμά']);
assert.equal(ids('κολοκύθια, φέτα'), 'αβζ'); assert.equal(ids('κολοκύθι φέτα'), 'αβζ'); assert.equal(ids('φέτα', { sweets: false }), 'α');
assert.equal(ids('πιπεριά'), 'γ'); assert.equal(ids('πιπέρι'), 'α'); assert.equal(ids('κοτόπουλου'), 'γ'); assert.equal(ids('ΚΙΜΑ'), 'β'); assert.equal(ids('κόκκινη πιπεριά'), 'γ'); assert.equal(ids('αβγό'), 'ζ');
assert.equal(ids('κρέμ'), 'δ'); assert.equal(ids('κολοκ'), 'αβ'); assert.equal(ids(''), ''); assert.equal(ids(' , 3 '), '');
assert.deepEqual(F.fridge(ms, 'φέτα, μπάμιες').missing, ['μπάμιες']); assert.deepEqual(F.fridge(ms, 'φέτα, κολοκύθι').found[0].names, ['φέτα', 'κολοκύθια']);
// first those we haven't eaten for a while
const weeks = { '2026-12-19': { days: { 0: { kind: 'meal', meal: 'α' } } } }; assert.equal(ids('κολοκύθια', { weeks, weekId: '2026-12-26' }), 'βα');
const seed = set(...MEALS); assert(F.common(seed).length === 9); for (const c of F.common(seed, 40)) assert(F.fridge(seed, c).found.length, c);
assert(F.fridge(seed, 'κοτόπουλο, λεμόνι').found[0].n === 2);
console.log('fridge ok', F.common(seed).join(', '));
