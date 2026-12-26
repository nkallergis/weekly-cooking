// Διορθώσεις των αρχικών δεδομένων για όσους τα έχουν ήδη. Χωρίς DOM.
// Αλλάζει μόνο ό,τι λείπει ή ό,τι είναι ακόμα όπως το βάλαμε εμείς, ποτέ δικές σας αλλαγές.
import { MEALS } from './seed.js';
const base = Object.fromEntries(MEALS.map(m => [m.id, m]));
const PLACEHOLDER = /^(Λείπουν τα υλικά|Από το βίντεο\. Λείπουν)/;

export const upgradeIds = Object.keys(base);
// → [id, αλλαγή]
export function upgrades(meals) {
  const out = [];
  for (const [id, m] of Object.entries(meals)) {
    const b = base[id], p = {};
    if (b && !m.url && b.url && m.name === b.name) p.url = b.url;
    if (b?.ingredients.length && !m.ingredients?.length && PLACEHOLDER.test(m.note || '')) { p.ingredients = b.ingredients; p.note = b.note; }
    if (Object.keys(p).length) out.push([id, p]);
  }
  return out;
}
