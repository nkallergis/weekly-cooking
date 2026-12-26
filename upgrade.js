// Διορθώσεις των αρχικών δεδομένων για όσους τα έχουν ήδη. Χωρίς DOM.
// Αλλάζει μόνο ό,τι λείπει ή ό,τι είναι ακόμα όπως το βάλαμε εμείς, ποτέ δικές σας αλλαγές.
import { MEALS } from './seed.js';
import { MOVED } from './sources.js';
const base = Object.fromEntries(MEALS.map(m => [m.id, m]));
const PLACEHOLDER = /^(Λείπουν τα υλικά|Από το βίντεο\. Λείπουν)/;

export const upgradeIds = { meals: Object.keys(base), sources: ['akis', 'argiro'] };
// → [συλλογή, id, αλλαγή]
export function upgrades({ meals, sources }) {
  const out = [];
  for (const [id, m] of Object.entries(meals)) {
    const b = base[id], p = {};
    if (MOVED[m.url]) p.url = MOVED[m.url];
    if (b && !m.url && b.url && m.name === b.name) p.url = b.url;
    if (b?.ingredients.length && !m.ingredients?.length && PLACEHOLDER.test(m.note || '')) { p.ingredients = b.ingredients; p.note = b.note; }
    if (Object.keys(p).length) out.push(['meals', id, p]);
  }
  for (const [id, s] of Object.entries(sources)) {
    if (!s.recipes?.some(r => r.u in MOVED)) continue;
    // '' σημαίνει ότι η συνταγή δεν υπάρχει πια.
    out.push(['sources', id, { recipes: s.recipes.filter(r => MOVED[r.u] !== '').map(r => MOVED[r.u] ? { ...r, u: MOVED[r.u] } : r) }]);
  }
  return out;
}
