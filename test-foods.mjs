// Ό,τι αναγνωρίζει υλικά και χρόνους, σε γλώσσες εκτός από τα ελληνικά.
import assert from 'node:assert/strict';
import * as L from './logic.js';
import { fridge, common } from './fridge.js';
import { parseIngredients, mealKinds, searchUrl, similarFrom, nameSearch } from './alternatives.js';
import { parseTimes } from './timer.js';
import { SOURCES } from './sources.js';
import { starters } from './seed.js';
import { FOOD_LANGS } from './foods.js';
const m = (...n) => ({ id: 'x', cat: 'wok', name: n[0], ingredients: n.slice(1).map(name => ({ name })) });
// ενικός = πληθυντικός, και τα διαφορετικά μένουν διαφορετικά
const same = { en: 'onion onions,tomato tomatoes,berry berries,bean beans', fr: 'oignon oignons,poireau poireaux,tomate tomates', de: 'Zwiebel Zwiebeln,Karotte Karotten,Tomate Tomaten,Linse Linsen', es: 'cebolla cebollas,limón limones,tomate tomates,nuez nueces', pt: 'cebola cebolas,limão limões,tomate tomates,camarão camarões', it: 'cipolla cipolle,pomodoro pomodori,uovo uova,zucca zucche,carota carote' };
for (const [f, list] of Object.entries(same)) { L.setFood(f); for (const x of list.split(',')) { const [a, b] = x.split(' '); if (x !== 'nuez nueces' && x !== 'uovo uova') assert.equal(L.canon(a), L.canon(b), f + ' ' + x); } }
for (const f of Object.keys(FOOD_LANGS)) {
  L.setFood(f); const all = starters(f), names = [...new Set(all.flatMap(x => x.ingredients.map(g => g.name)))], keys = {};
  for (const n of names) { const k = L.canon(n); assert(!keys[k], `${f}: ${n} = ${keys[k]}`); keys[k] = n; }
  // το ψυγείο βρίσκει ό,τι γράφει, και δεν προτείνει κρεμμύδι και σκόρδο
  const meals = Object.fromEntries(all.map(x => [x.id, x])), top = common(meals); assert(top.length === 9);
  for (const n of top) assert.deepEqual(fridge(meals, n).missing, [], f + ' ' + n);
  const s = L.suggest('pasta', { meals, weeks: {}, weekId: '2026-12-26' }); assert.equal(s.cat, 'pasta');
}
L.setFood('el'); assert.equal(L.canon('noodles'), 'noodles'); assert.equal(L.canon('kimchi'), 'kimchi');
// γραμμές υλικών
const line = (s, n = 2) => { const [g] = parseIngredients(s, n); return g && [g.name, g.qty, g.unit, g.aisle]; };
assert.deepEqual([line('2 cloves of garlic'), line('500 g de tomates'), line('1 kg Kartoffeln'), line('2 EL Olivenöl'), line('3 dientes de ajo'), line('200 ml de leite'), line('1 lattina di ceci'), line("3 gousses d'ail"), line('Sel et poivre'), line('1 Dose Kichererbsen')],
  [['garlic', 2, 'σκελίδες', 'Ράφι'], ['tomates', 500, 'γρ', 'Ράφι'], ['kartoffeln', 1000, 'γρ', 'Ράφι'], ['olivenöl', null, '', 'Ντουλάπι'], ['ajo', 3, 'σκελίδες', 'Ράφι'], ['leite', 200, 'ml', 'Ράφι'], ['ceci', 1, 'κονσέρβα', 'Ράφι'], ['ail', 3, 'σκελίδες', 'Ράφι'], ['sel et poivre', null, '', 'Ντουλάπι'], ['kichererbsen', 1, 'κονσέρβα', 'Ράφι']]);
// χρόνοι
const secs = s => parseTimes(s).map(x => x.secs / 60);
for (const [s, want] of [['Cuire 20 minutes', 20], ['1 h 30 au four', 90], ['1 heure 30', 90], ['Laisser une demi-heure', 30], ['1 heure et demie', 90], ['10 à 15 minutes', 10], ['20 Minuten backen', 20], ['1 Stunde', 60], ['eine halbe Stunde', 30], ['10 bis 12 Minuten', 10], ['Cocer 25 minutos', 25], ['1 hora y media', 90], ['media hora', 30], ['de 5 a 10 minutos', 5], ['Cozer 1 hora e meia', 90], ['meia hora', 30], ['Cuocere 8 minuti', 8], ['1 ora e mezza', 90], ["mezz'ora", 30], ['30 secondes', .5], ['30 Sekunden', .5]]) assert.deepEqual(secs(s), [want], s);
assert.deepEqual([...['Préparation 45 minutes', '1½ Stunden', '2 horas', 'Fertig in 20 Minuten', '30 minuti']].map(note => L.isSlow({ note })), [true, true, true, false, false]);
// είδος και αναζήτηση: ελληνικά στα ελληνικά sites, αλλιώς στη γλώσσα του σπιτιού
assert.deepEqual([...mealKinds(m('Hähnchen mit Reis', 'Zitronen'))].sort(), ['κοτόπουλο', 'ρύζι']);
const q = u => decodeURIComponent(u).split('q=')[1];
assert.equal(q(searchUrl({ domain: 'marmiton.org' }, m('Poulet rôti'), 'fr')), 'site:marmiton.org recette poulet'); assert.equal(q(searchUrl({ domain: 'argiro.gr' }, m('Poulet rôti'), 'fr')), 'site:argiro.gr συνταγή κοτόπουλο τηγάνι');
assert.equal(q(nameSearch({ domain: 'chefkoch.de' }, 'Linsensuppe', 'de')), 'site:chefkoch.de Rezept Linsensuppe');
assert(similarFrom(SOURCES.find(s => s.domain === 'argiro.gr'), m('Garlic prawns', 'prawns')).every(r => /γαρίδ/i.test(r.t)));
console.log('foods ok');
