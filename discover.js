// "Discover": which recipes are suggested, links inside text and the reading queue. No DOM.
import { addDays, safeUrl } from './logic.js';

// The same page written differently (http, www, trailing slash, utm, decoded Greek) has the same key.
export function urlKey(url) {
  let u; try { u = new URL(url); } catch { return ''; }
  for (const k of [...u.searchParams.keys()]) if (/^(utm_|fbclid|gclid|igsh|si$)/.test(k)) u.searchParams.delete(k);
  let p = u.pathname; try { p = decodeURIComponent(p); } catch {}
  return u.hostname.replace(/^(www|m)\./, '') + p.replace(/\/+$/, '') + (u.searchParams.size ? '?' + u.searchParams : '');
}
// Temporary name from the address, until the recipe is read.
export function urlName(url) {
  const last = urlKey(url).split('?')[0].split('/').slice(1).pop() || '';
  const s = last.replace(/\.\w{2,5}$/, '').replace(/[-_+]+/g, ' ').trim();
  return s ? s[0].toUpperCase() + s.slice(1) : urlKey(url);
}
export function linksIn(text) {
  const out = new Map();
  for (const x of String(text).match(/https?:\/\/[^\s<>"]+/g) || []) { const u = safeUrl(x.replace(/[).,;:!?»\]]+$/, '')), k = u && urlKey(u); if (k && !out.has(k)) out.set(k, u); }
  return [...out.values()];
}
const plain = s => String(s || '').toLocaleLowerCase('el').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
// Recipes from the enabled sources that you don't have (not even under the same name) and haven't rejected, with the kinds of food mixed so that ten alike don't come in a row.
// per: how many at most from each source, so a long list doesn't bury the others. The rest come as you go on.
export const PER = 35;
export function deck(sources, meals, passed = {}, waiting = [], rnd = Math.random, per = Infinity) {
  const skip = new Set([...Object.values(meals).map(m => m.url), ...waiting].filter(Boolean).map(urlKey)), names = new Set(Object.values(meals).map(m => plain(m.name))), by = {};
  const some = a => per >= a.length ? a : a.map(r => [rnd(), r]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  for (const s of sources) { let left = per; for (const r of some(s.recipes || [])) {
    if (!left) break;
    const k = urlKey(r.u); if (!k || skip.has(k) || passed[k] || names.has(plain(r.t))) continue;
    skip.add(k); (by[r.c] ||= []).push({ ...r, k, from: s.name, at: rnd() }); left--;
  } }
  // Each kind is spread evenly, according to how many it has.
  const mix = quick => Object.values(by).map(a => a.filter(r => !!r.q === quick).sort((x, y) => x.at - y.at)).flatMap(a => a.map((r, i) => ({ r, at: (i + r.at) / a.length }))).sort((x, y) => x.at - y.at).map(x => x.r);
  // Four quick ones for every slow one, as long as there are both.
  const quick = mix(true), slow = mix(false), out = [];
  while (quick.length || slow.length) out.push(...quick.splice(0, 4), ...slow.splice(0, 1));
  return out;
}
// The queue stays on the phone that chose the recipes, so two phones don't read them. id = a meal that already exists, otherwise just the link.
export function readQueue(text) {
  let a; try { a = JSON.parse(text); } catch {}
  return (Array.isArray(a) ? a : []).filter(x => x && typeof x.key === 'string' && safeUrl(x.url)).map(x => ({ key: x.key, url: x.url, name: String(x.name || ''), cat: String(x.cat || ''), id: String(x.id || ''), home: String(x.home || ''), tries: x.tries | 0, bad: !!x.bad, force: !!x.force }));
}
// planned = it's in the plan from today onwards. Those that have already failed go last.
export function byPlan(list, weeks, today) {
  const when = {};
  for (const [w, k] of Object.entries(weeks || {})) {
    const put = (id, day) => { if (id && day >= today && !(when[id] <= day)) when[id] = day; };
    for (const [i, d] of Object.entries(k?.days || {})) if (d?.kind === 'meal') put(d.meal, addDays(w, i));
    put(k?.sweet, addDays(w, 6));
  }
  return list.map((x, n) => ({ x: { ...x, planned: !!when[x.id] }, n, at: when[x.id] || '~' })).sort((a, b) => a.x.tries - b.x.tries || (a.at < b.at ? -1 : a.at > b.at ? 1 : a.n - b.n)).map(o => o.x);
}
// Meals missing ingredients or steps: the ones that can be read from their page, and the ones that need a person to decide.
// tried = the page was read and had no steps, so we don't pay for it again. keep = "keep it as it is".
export function gaps(meals, queued = [], blocked = () => '') {
  const q = new Set(queued), read = [], manual = [];
  for (const m of Object.values(meals)) {
    const k = m.url ? urlKey(m.url) : '';
    if (!m.name || m.like < 0 || m.ingredients?.length && m.steps || q.has(m.id) || k && q.has(k)) continue;
    const why = !k ? 'link' : blocked(m.url) || (m.ingredients?.length && m.tried === k ? 'page' : '');
    if (!why) read.push(m); else if (!m.keep) manual.push({ m, why });
  }
  return { read, manual };
}
// What reading fills in on an existing meal: only what is missing.
export function missing(m, r, extra = '') {
  const p = {};
  if (!m.ingredients?.length) { p.ingredients = r.ingredients; if (!m.note) p.note = [r.note, extra].filter(Boolean).join(' '); }
  if (!m.steps && r.steps) p.steps = r.steps;
  return p;
}
