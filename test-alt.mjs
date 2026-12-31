import assert from 'node:assert/strict';
import { SOURCES } from './sources.js';
import { MEALS, CATS, KNOWN } from './seed.js';
import * as A from './alternatives.js';
const meals = Object.fromEntries(MEALS.map(m => [m.id, m]));
const all = SOURCES.flatMap(s => s.recipes);
assert.equal(new Set(all.map(r => r.u)).size, all.length);
for (const r of all) { assert(CATS[r.c] && r.t, r.u); assert(new URL(r.u).pathname.length > 5); }
const akis = SOURCES[1], argiro = SOURCES[2];
// every meal has something similar from every source with a catalogue
for (const m of MEALS) for (const s of [akis, argiro]) assert(A.similarFrom(s, m).length >= 3, `${m.id} ${s.id}`);
// home with an old copy of the list: sees the new ones too, without duplicates, and keeps those only it has
const old = { ...akis, recipes: [akis.recipes[0], { t: 'Δική μου', u: 'https://akispetretzikis.com/recipe/mine', c: 'wok' }] };
assert.equal(A.activeSources({ akis: { ...old, on: true }, argiro: { ...argiro, on: false } })[0].recipes.length, akis.recipes.length + 1);
const t = (s, id) => A.similarFrom(s, meals[id]).map(r => r.t);
assert.match(t(akis, 'kokkinisto')[0], /Μοσχαρ/);
assert.match(t(argiro, 'tonos')[0], /τόνο/i);
assert.match(t(akis, 'garides')[0], /γαρίδες/i);
assert.match(t(argiro, 'fakes')[0], /φακ/i);
assert(t(akis, 'mpiskotoglyko').every(x => !/πίτσα|Τυρόπιτα/.test(x)));
assert(A.similarMeals(meals.kokkinisto, meals, ['giouvetsi']).every(m => m.id !== 'giouvetsi' && m.id !== 'kokkinisto'));
assert.equal(A.toDomain('https://www.Argiro.gr/recipe/x'), 'argiro.gr'); assert.equal(A.toDomain('cookpad.com/gr'), 'cookpad.com');
for (const bad of ['καλημέρα', '', 'foo', 'javascript:alert(1)', '1.2.3.4']) assert.equal(A.toDomain(bad), '', bad);
assert(decodeURIComponent(A.searchUrl(SOURCES[0], meals.kokkinisto)).endsWith('site:gastronomos.gr συνταγή μοσχάρι κατσαρόλας'));
const p = A.parseIngredients(`Υλικά για 4 μερίδες
400 γρ. ριγκατόνι
1 κιλό ώριμα ντοματίνια, κομμένα στη μέση
1 ½ κ.σ. βούτυρο
½ μάτσο φρέσκος βασιλικός
2 σκελίδες σκόρδο (10 γρ.), ψιλοκομμένες
1-2 κλωναράκια δενδρολίβανο
1/2 κρεμμύδι
2 κ.σ. ελαιόλαδο
1 λίτρο γάλα
3 αυγά
Για τη σάλτσα:
αλάτι
αλάτι, πιπέρι`, 4, KNOWN);
assert.deepEqual(p.map(g => [g.name, g.qty, g.unit]), [['ριγκατόνι', 200, 'γρ'], ['ώριμα ντοματίνια', 500, 'γρ'], ['βούτυρο', .75, 'κ.σ.'], ['φρέσκος βασιλικός', .25, 'ματσάκι'],
  ['σκόρδο', 1, 'σκελίδες'], ['κλωναράκια δενδρολίβανο', .5, 'τεμ'], ['κρεμμύδι', .25, 'τεμ'], ['ελαιόλαδο', null, ''], ['γάλα', 500, 'ml'], ['αυγά', 1.5, 'τεμ']]);
assert.equal(p[4].aisle, 'Μανάβικο');
console.log('alt ok', all.length); for (const id of ['spetsofai', 'bulgogi', 'psari', 'mac-cheese']) console.log(id, t(akis, id), t(argiro, id));
