// «Τι έχω στο ψυγείο;»: ποια φαγητά χρησιμοποιούν τα υλικά που έχουμε. Χωρίς DOM.
import { canon, fold, lastUsed } from './logic.js';
import { greekFor } from './foods.js';

// Πιο χαλαρή σύγκριση από τα ψώνια: και άλλες πτώσεις (κοτόπουλου) και υποκοριστικά (κολοκυθάκια).
// Η πιπεριά όμως δεν είναι πιπέρι, ούτε το κολοκύθι κολοκύθα.
const root = w => {
  if (w === 'φετεσ') return w; // φέτες ψωμί, όχι φέτα
  const [, a, end] = w.match(/^(.*?)(ια|ιεσ|ιων|ιου|ι|ασ|εσ|ησ|οσ|ουσ|ου|ων|α|ε|η|ο|υ)?$/);
  if (a.length < 2) return w;
  const r = a + (/^(ια|ιεσ|ιων)$/.test(end) ? 'ια' : /^ι(ου)?$/.test(end) ? 'ι' : '');
  return r.replace(/^(.{5,})ακι$/, '$1ι').replace(/^(.{5,})ινι$/, '$1');
};
const SMALL = new Set(['με', 'για', 'σε', 'απο', 'και', 'τα', 'το', 'τη', 'την', 'του', 'λιγο', 'λιγη', 'λιγα', 'a', 'the', 'of', 'some', 'with', 'de', 'du', 'des', 'un', 'une', 'la', 'le', 'les', 'el', 'los', 'las', 'der', 'die', 'das', 'mit', 'con', 'com', 'di', 'il', 'i', 'o', 'os', 'as']);
const roots = s => canon(s.replace(/[^\p{L}\s]/gu, ' ')).split(' ').filter(w => w && !SMALL.has(w)).map(root);
// «2 κολοκύθια, φέτα και κιμά» → [κολοκύθια, φέτα, κιμά]
export const parseHave = text => [...new Map(text.split(/[,;\n+&]|\sκαι\s|\sκι\s|\s(?:and|et|und|y|e)\s/i).map(x => x.replace(/[\d.,/½¼¾]+/g, ' ').replace(/\s+/g, ' ').trim()).filter(x => roots(x).length).map(x => [roots(x).join(' '), x])).values()];

// Κάθε φαγητό με τα υλικά του που ταιριάζουν. Πρώτα όσα χρησιμοποιούν τα περισσότερα, μετά όσα έχουμε να φάμε καιρό.
export function fridge(meals, text, { weeks = {}, weekId = '9999', sweets = true } = {}) {
  const list = Object.values(meals).filter(m => !(m.like < 0) && (sweets || m.cat !== 'sweet')).map(m => ({ m, ings: (m.ingredients || []).filter(g => g.name).map(g => ({ name: g.name, r: roots(g.name), f: fold(g.name) })) }));
  const find = test => list.some(x => x.ings.some(test));
  const tests = parseHave(text).flatMap(item => {
    const r = roots(item), whole = g => r.every(w => g.r.includes(w));
    if (find(whole)) return [{ item, test: whole }];
    // «κολοκύθια φέτα» χωρίς κόμμα: κάθε λέξη μόνη της. Αλλιώς ίσως γράφεται ακόμα: ό,τι αρχίζει έτσι.
    const parts = item.split(' ').map(w => ({ item: w, r: roots(w)[0] })).filter(x => x.r).map(x => ({ item: x.item, test: g => g.r.includes(x.r) }));
    if (parts.length > 1 && parts.every(x => find(x.test))) return parts;
    const start = fold(item), begins = g => start.length > 2 && (' ' + g.f).includes(' ' + start);
    return [{ item, test: begins, none: !find(begins) }];
  });
  const used = lastUsed(weeks, weekId);
  return {
    missing: tests.filter(x => x.none).map(x => x.item),
    found: list.map(({ m, ings }) => { const hits = tests.map(x => ings.find(x.test)).filter(Boolean); return { m, n: hits.length, names: [...new Set(hits.map(g => g.name))] }; }).filter(x => x.n)
      .sort((a, b) => b.n - a.n || (b.m.like > 0) - (a.m.like > 0) || (used[a.m.id] || '').localeCompare(used[b.m.id] || '') || a.m.name.localeCompare(b.m.name)),
  };
}
// Τα φρέσκα υλικά που υπάρχουν στα περισσότερα φαγητά, για να μη χρειάζεται γράψιμο. Κρεμμύδι και σκόρδο έχουν σχεδόν όλα, δεν βοηθούν.
export function common(meals, n = 9) {
  const c = new Map();
  for (const m of Object.values(meals)) for (const g of m.ingredients || []) if (['Μανάβικο', 'Κρέας & ψάρι', 'Ψυγείο'].includes(g.aisle) && !/^(κρεμμυδι|σκορδο)/.test(fold(g.name)) && !/κρεμμύδι|σκόρδο/.test(greekFor(g.name)) && g.name.trim().split(/\s+/).length < 3) { const k = canon(g.name); c.set(k, { name: c.get(k)?.name || g.name, n: (c.get(k)?.n || 0) + 1 }); }
  return [...c.values()].sort((a, b) => b.n - a.n).slice(0, n).map(x => x.name);
}
