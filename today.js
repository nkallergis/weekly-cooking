// Alternatives for today's meal. No DOM.
import { addDays, canon, daysCovered, isBusy, isSlow, lastUsed, QUICK, shoppingList } from './logic.js';

// Which ingredients are probably missing: anything not checked in the week's shopping that we don't always have at home.
// null = you aren't checking off shopping this week, so we don't know.
export function missing(m, { week, meals, portions, staples = {} }) {
  if (!m?.ingredients?.length || !Object.values(week?.checked || {}).some(x => x != null && x !== false)) return null;
  const have = new Set(shoppingList({ week, meals, portions, staples }).filter(i => i.done || i.home).map(i => i.key));
  const out = new Map();
  for (const g of m.ingredients) {
    const k = canon(g.name || ''); if (!k || have.has(k)) continue;
    const s = Object.hasOwn(staples, k) ? staples[k] : null;
    if ((s != null ? s !== false : g.aisle === 'Ντουλάπι') && !week?.need?.[k]) continue;
    out.set(k, g.name.trim());
  }
  return [...out.values()];
}
const hash = s => { let h = 7; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return h; };

// Up to max suggestions: { id, from } where from = the day of the same week that already has it (then the two days swap).
// Same data and same day → same order, so the cards don't change while you look at them.
export function options({ week, weekId, i, meals, weeks, template = [], portions, staples, busy, max = 5 }) {
  const days = week?.days || {}, now = days[i], mine = meals[now?.meal], today = addDays(weekId, i);
  const planned = new Set(Object.values(days).map(d => d?.meal).filter(Boolean)), used = lastUsed(weeks, weekId), recent = addDays(today, -8);
  const single = j => days[j]?.kind === 'meal' && meals[days[j].meal] && meals[days[j].meal].cat !== 'batch';
  const out = [];
  // A batch-cooked meal has leftovers depending on it: it isn't moved from here.
  if (!(now?.kind === 'meal' && daysCovered(week, i, meals) > 1)) for (let j = i + 1; j < 7 && out.length < 2; j++) if (single(j) && days[j].meal !== now?.meal) out.push({ id: days[j].meal, from: j });
  const hurry = isBusy(busy, template, i); // day with little time: quick ones only
  const slow = !hurry && (mine ? mine.cat === 'batch' : template[i] === 'batch'), per = {};
  const pool = Object.values(meals).filter(m => m.cat !== 'sweet' && !(m.like < 0) && m.ingredients?.length && !planned.has(m.id) && (slow || m.cat !== 'batch') && !(hurry && (!QUICK.includes(m.cat) || isSlow(m))) && !(used[m.id] > recent))
    .map(m => ({ m, lack: missing(m, { week, meals, portions, staples })?.length || 0, h: hash(today + m.id) }))
    .sort((a, b) => a.lack - b.lack || (b.m.like > 0) - (a.m.like > 0) || (used[a.m.id] || '').localeCompare(used[b.m.id] || '') || a.h - b.h);
  for (const { m } of pool) { if (out.length >= max) break; if ((per[m.cat] = (per[m.cat] || 0) + 1) <= 2) out.push({ id: m.id }); }
  return out;
}
