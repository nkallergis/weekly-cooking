// «Ανακάλυψε»: ποιες συνταγές προτείνονται, links μέσα σε κείμενο και η ουρά ανάγνωσης. Χωρίς DOM.
import { addDays, safeUrl } from './logic.js';

// Η ίδια σελίδα γραμμένη αλλιώς (http, www, τελική κάθετος, utm, αποκωδικοποιημένα ελληνικά) έχει το ίδιο κλειδί.
export function urlKey(url) {
  let u; try { u = new URL(url); } catch { return ''; }
  for (const k of [...u.searchParams.keys()]) if (/^(utm_|fbclid|gclid|igsh|si$)/.test(k)) u.searchParams.delete(k);
  let p = u.pathname; try { p = decodeURIComponent(p); } catch {}
  return u.hostname.replace(/^(www|m)\./, '') + p.replace(/\/+$/, '') + (u.searchParams.size ? '?' + u.searchParams : '');
}
// Προσωρινό όνομα από τη διεύθυνση, μέχρι να διαβαστεί η συνταγή.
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
// Οι συνταγές των ενεργών πηγών που δεν έχετε (ούτε με το ίδιο όνομα) και δεν έχετε απορρίψει, με τα είδη φαγητού ανακατεμένα ώστε να μη βγαίνουν δέκα ίδια στη σειρά.
// per: πόσες το πολύ από κάθε πηγή, ώστε μια μεγάλη λίστα να μη σκεπάζει τις άλλες. Οι υπόλοιπες έρχονται όσο προχωράς.
export const PER = 35;
export function deck(sources, meals, passed = {}, waiting = [], rnd = Math.random, per = Infinity) {
  const skip = new Set([...Object.values(meals).map(m => m.url), ...waiting].filter(Boolean).map(urlKey)), names = new Set(Object.values(meals).map(m => plain(m.name))), by = {};
  const some = a => per >= a.length ? a : a.map(r => [rnd(), r]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  for (const s of sources) { let left = per; for (const r of some(s.recipes || [])) {
    if (!left) break;
    const k = urlKey(r.u); if (!k || skip.has(k) || passed[k] || names.has(plain(r.t))) continue;
    skip.add(k); (by[r.c] ||= []).push({ ...r, k, from: s.name, at: rnd() }); left--;
  } }
  // Κάθε είδος απλώνεται ομοιόμορφα, ανάλογα με το πόσες έχει.
  const mix = quick => Object.values(by).map(a => a.filter(r => !!r.q === quick).sort((x, y) => x.at - y.at)).flatMap(a => a.map((r, i) => ({ r, at: (i + r.at) / a.length }))).sort((x, y) => x.at - y.at).map(x => x.r);
  // Τέσσερις γρήγορες για κάθε μία που θέλει χρόνο, όσο υπάρχουν και από τις δύο.
  const quick = mix(true), slow = mix(false), out = [];
  while (quick.length || slow.length) out.push(...quick.splice(0, 4), ...slow.splice(0, 1));
  return out;
}
// Η ουρά μένει στο κινητό που διάλεξε τις συνταγές, ώστε να μην τις διαβάζουν δύο κινητά. id = φαγητό που υπάρχει ήδη, αλλιώς μόνο link.
export function readQueue(text) {
  let a; try { a = JSON.parse(text); } catch {}
  return (Array.isArray(a) ? a : []).filter(x => x && typeof x.key === 'string' && safeUrl(x.url)).map(x => ({ key: x.key, url: x.url, name: String(x.name || ''), cat: String(x.cat || ''), id: String(x.id || ''), home: String(x.home || ''), tries: x.tries | 0, bad: !!x.bad, force: !!x.force }));
}
// planned = είναι στο πρόγραμμα από σήμερα και μετά. Όσες έχουν ήδη αποτύχει πάνε τελευταίες.
export function byPlan(list, weeks, today) {
  const when = {};
  for (const [w, k] of Object.entries(weeks || {})) {
    const put = (id, day) => { if (id && day >= today && !(when[id] <= day)) when[id] = day; };
    for (const [i, d] of Object.entries(k?.days || {})) if (d?.kind === 'meal') put(d.meal, addDays(w, i));
    put(k?.sweet, addDays(w, 6));
  }
  return list.map((x, n) => ({ x: { ...x, planned: !!when[x.id] }, n, at: when[x.id] || '~' })).sort((a, b) => a.x.tries - b.x.tries || (a.at < b.at ? -1 : a.at > b.at ? 1 : a.n - b.n)).map(o => o.x);
}
// Φαγητά που τους λείπουν υλικά ή βήματα: όσα διαβάζονται από τη σελίδα τους, και όσα θέλουν απόφαση από τον άνθρωπο.
// tried = η σελίδα διαβάστηκε και δεν είχε βήματα, οπότε δεν ξαναπληρώνουμε γι' αυτήν. keep = «κράτα το όπως είναι».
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
// Τι συμπληρώνει η ανάγνωση σε φαγητό που υπάρχει: μόνο ό,τι λείπει.
export function missing(m, r, extra = '') {
  const p = {};
  if (!m.ingredients?.length) { p.ingredients = r.ingredients; if (!m.note) p.note = [r.note, extra].filter(Boolean).join(' '); }
  if (!m.steps && r.steps) p.steps = r.steps;
  return p;
}
