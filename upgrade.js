// Corrections to the starter data for people who already have it. No DOM.
// Changes only what's missing or still as we put it, never your own changes.
import { MEALS, starters, untouched } from './seed.js';
const base = Object.fromEntries(MEALS.map(m => [m.id, m]));
const PLACEHOLDER = /^(Λείπουν τα υλικά|Από το βίντεο\. Λείπουν)/;

export const upgradeIds = Object.keys(base);
// → [id, change]
// steps: our own steps in the home's language, for starter meals that don't have any yet.
export function upgrades(meals, food = 'el', steps = {}) {
  const out = [], first = Object.fromEntries(starters(food, steps).map(m => [m.id, m]));
  for (const [id, m] of Object.entries(meals)) {
    const b = base[id], p = {};
    if (b && !m.url && b.url && m.name === b.name) p.url = b.url;
    if (b?.ingredients.length && !m.ingredients?.length && PLACEHOLDER.test(m.note || '')) { p.ingredients = b.ingredients; p.note = b.note; }
    if (first[id]?.steps && !m.steps && untouched(m, first[id])) p.steps = first[id].steps;
    if (Object.keys(p).length) out.push([id, p]);
  }
  return out;
}
