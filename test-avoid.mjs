import assert from 'node:assert/strict';
import { avoided, menuFor, cleanAvoid, AVOID } from './avoid.js';
import { cleanCards } from './ai.js';
import { deck, PER } from './discover.js';
import { PLACES, load, pending, readyList } from './sources.js';
import { starters, CATS } from './seed.js';
for (const [k, yes, no] of [
  ['pork', ['Χοιρινές μπριζόλες', 'Spaghetti Carbonara', 'Schweinefilet', 'Lomo de cerdo'], ['Κοτόπουλο στον φούρνο', 'Topfenpalatschinken']],
  ['beef', ['Μοσχάρι κοκκινιστό', 'Beef Chow Mein', 'Αρνάκι'], ['Φακές', 'Γαρνιτούρα λαχανικών', 'Κεφτεδάκια με κιμά κοτόπουλο', 'Hamburguesa de merluza']],
  ['fish', ['Σολομός', 'Nudeln mit Lachs und Spinat', 'Pasta con tonno fresco'], ['Γαρίδες σαγανάκι', 'Poulet']],
  ['seafood', ['Garlic Prawns (Shrimp)', 'Καλαμαράκια', 'Arroz con pulpo'], ['Κριθαρότο', 'Pancakes', 'κρεμμύδια', 'spring onions', 'chocolate negro']],
  ['mushrooms', ['Escalopes à la crème et champignons', 'Ριζότο με μανιτάρια'], ['Ριζότο']],
  ['pulses', ['Φακές σούπα', 'Lentil soup', 'Φασολάδα'], ['Φασολάκια λαδερά', 'Κριθαράκι']],
  ['chicken', ['Poulet sauce au poivre', 'Κοτόσουπα'], ['Beef stew']],
  ['spicy', ['Penne all’arrabbiata', 'Πικάντικο κοτόπουλο', 'Chili con carne'], ['Πίτσα', 'cannelle et quatre-épices', 'Chilled soup']]]) {
  for (const x of yes) assert(avoided([k], x), k + ': ' + x); for (const x of no) assert(!avoided([k], x), k + ' όχι: ' + x);
}
assert(!avoided([], 'Χοιρινό')); assert.deepEqual(cleanAvoid(['pork', 'constructor', 'pork', 5]), ['pork']); assert.equal(Object.keys(AVOID).length, 8);
// In every language the same starter meals are excluded.
const bad = food => { const m = menuFor(Object.fromEntries(starters(food).map(x => [x.id, x])), ['pork', 'seafood', 'pulses', 'mushrooms', 'fish', 'spicy']); return Object.keys(m).filter(id => m[id].like === -1).sort().join(' '); };
for (const f of ['en', 'fr', 'de', 'es', 'pt', 'it']) assert.equal(bad(f), bad('el'), f);
// Ready-made cards: only correct links to their own site, without duplicates.
const every = Object.values(PLACES).flat(); assert(pending(every.map(x => x.domain))); await load(every.map(x => x.domain)); assert(!pending(every.map(x => x.domain)));
for (const p of every.filter(x => x.host)) { const l = readyList(p.domain); assert(l.length > 50, p.domain); assert.equal(new Set(l.map(r => r.u)).size, l.length); for (const r of l) { assert(CATS[r.c] && r.t, r.u); assert(('.' + new URL(r.u).hostname).endsWith('.' + p.domain), r.u); } }
const three = PLACES.en.map(x => ({ name: x.name, domain: x.domain, recipes: readyList(x.domain) })), d = deck(three, {}, {}, [], Math.random, PER);
assert.equal(d.length, 3 * PER); assert.equal(d.slice(0, 20).filter(r => r.q === true || r.quick).length >= 12, true);
const got = cleanCards({ recipes: [{ title: ' A ', url: 'https://x.de/a', cat: 'no', quick: 1 }, { title: 'A', url: 'https://www.x.de/a/' }, { title: 'B', url: 'https://ax.de/b' }, { title: 'C', url: 'javascript:x' }, { title: 'D', url: 'https://x.de/' }, 5] }, 'x.de');
assert.deepEqual(got, [{ t: 'A', u: 'https://x.de/a', c: 'comfort' }]); assert.deepEqual(cleanCards({ recipes: [{ title: 'A', url: 'https://x.de/a' }] }, 'x.de', [], ['https://x.de/b']), []); assert.deepEqual(cleanCards(null, 'x.de'), []);
console.log('ok');
