import assert from 'node:assert/strict';
import fs from 'node:fs';
import { AVOID } from './avoid.js';
import { CATS, CAT_TIME, AISLES, UNITS, MEALS, KNOWN, starters, retell } from './seed.js';
import { parseTimes } from './timer.js';
import GR from './steps-el.js';
import { FOOD_LANGS, greekFor, guessFood } from './foods.js';
import { t, tn, unitText, setLang, lang, LANGS } from './lang.js';
// node test-lang.mjs de → one language only
const codes = process.argv[2] ? [process.argv[2]] : Object.keys(LANGS).filter(x => x !== 'el');
const read = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8'), greek = /[\u0370-\u03ff\u1f00-\u1fff]/;

// All the texts in a JS file, and whether they are directly inside t(…) or tn(…).
export function literals(src) {
  const out = [], open = []; let i = 0, last = '';
  const push = (start, end, kind) => { const c = open.at(-1); out.push({ start, end, kind, text: src.slice(start, end), inT: kind === 'str' && (c === 't' || c === 'tn') }); };
  const template = () => {
    const from = i;
    while (src[i] !== '`' && !src.startsWith('${', i)) i += src[i] === '\\' ? 2 : 1;
    push(from, i, 'tpl');
    if (src[i] === '`') { i++; last = '`'; } else { i += 2; open.push('${'); last = '{'; }
  };
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) i++;
    else if (src.startsWith('//', i)) i = (src.indexOf('\n', i) + 1) || src.length;
    else if (src.startsWith('/*', i)) i = src.indexOf('*/', i) + 2;
    else if (c === "'" || c === '"') { const from = ++i; while (src[i] !== c) i += src[i] === '\\' ? 2 : 1; push(from, i++, 'str'); last = c; }
    else if (c === '`') { i++; template(); }
    else if (c === '/' && (/[(,=:[!&|?{};>+]/.test(last) || !last || /\breturn\s*$/.test(src.slice(0, i)))) {
      for (let set = false; ;) { i++; if (src[i] === '\\') i++; else if (src[i] === '[') set = true; else if (src[i] === ']') set = false; else if (src[i] === '/' && !set) break; }
      i++; last = '/re';
    } else {
      if (c === '(') open.push((src.slice(0, i).match(/(?<![\w$.])([\w$]+)$/) || ['', '('])[1]);
      else if (c === '[' || c === '{') open.push(c);
      else if (c === ')' || c === ']' || c === '}') { if (open.pop() === '${') { i++; template(); continue; } }
      last = c; i++;
    }
  }
  assert.equal(open.length, 0); return out;
}

const used = new Set([...Object.values(CATS), ...Object.values(CAT_TIME), ...Object.values(AVOID).map(x => x[0]), ...AISLES, ...UNITS].filter(s => greek.test(s)));
for (const m of read('theme.js').matchAll(/label: '([^']+)'/g)) used.add(m[1]);
for (const m of read('index.html').matchAll(/data-t>([^<]+)</g)) used.add(m[1]);
assert.deepEqual(read('index.html').replace(/data-t>[^<]+</g, '').match(new RegExp(greek, 'g')), null, 'index.html: κείμενο χωρίς data-t');
// These stay Greek: stored values, and the language's name, so whoever needs it can find it.
const KEEP = ['Ράφι', 'Μανάβικο', 'γρ', 'Ελληνικά'];
for (const f of ['app.js', 'backup.js']) for (const l of literals(read(f))) {
  if (!greek.test(l.text)) continue;
  if (l.inT) used.add(l.text); else assert(KEEP.includes(l.text), `${f}: ελληνικό κείμενο έξω από t(): ${l.text}`);
}
const holes = s => [...new Set(s.match(/\{\w+\}/g))].sort();
const FIRST = starters('el'), ids = FIRST.map(m => m.id).sort();
assert.equal(ids.length, 48); assert.deepEqual(Object.keys(GR).sort(), ids);
for (const x of codes) {
  const W = (await import(`./lang-${x}.js`)).default, T = (await import(`./seed-${x}.js`)).default, bad = [];
  const ok = (test, msg) => test || bad.push(msg);
  for (const k of used) {
    if (!W[k]) { ok(false, 'λείπει: ' + k); continue; }
    ok(!greek.test(W[k]), 'ελληνικά: ' + W[k]); ok(String(holes(W[k])) === String(holes(k)), 'θέσεις {}: ' + k + ' → ' + W[k]);
    ok(!/[<>"]/.test(W[k]), 'χωρίς HTML: ' + W[k]); ok(!W[k].includes('|') || UNITS.includes(k), 'κάθετος: ' + k);
  }
  for (const k in W) ok(used.has(k), 'δεν χρησιμοποιείται: ' + k);
  // starter meals: all of them, with distinct ingredients, and their drawings find the same main ingredients
  const foods = Object.values(T.foods);
  ok(String(Object.keys(T.foods).sort()) === String(Object.keys(KNOWN).sort()), 'υλικά: ' + Object.keys(KNOWN).filter(k => !T.foods[k]) + ' / ' + Object.keys(T.foods).filter(k => !(k in KNOWN)));
  ok(String(Object.keys(T.meals).sort()) === String(ids), 'φαγητά: ' + ids.filter(k => !T.meals[k]) + ' / ' + Object.keys(T.meals).filter(k => !ids.includes(k)));
  ok(new Set(foods).size === foods.length, 'διπλό υλικό: ' + foods.filter((f, n) => foods.indexOf(f) !== n));
  // steps: as many as in Greek, with the same timers and the same temperatures
  const ST = (await import(`./steps-${x}.js`)).default; ok(String(Object.keys(ST).sort()) === String(ids), 'βήματα: ' + ids.filter(k => !ST[k]));
  for (const k of ids) {
    const a = GR[k].split('\n'), b = (ST[k] || '').split('\n'); ok(a.length === b.length, `βήματα ${k}: ${b.length}, θέλει ${a.length}`); ok(!greek.test(ST[k]) && !/[<>"]/.test(ST[k]), 'βήματα: ' + k);
    const mins = s => String(parseTimes(s || '').map(y => y.secs / 60)), heat = s => String((s || '').match(/\d+ ?°C/g));
    a.forEach((s, n) => { ok(mins(s) === mins(b[n]), `χρόνοι ${k} ${n + 1}: ${mins(b[n])}, θέλει ${mins(s)}: ${b[n]}`); ok(heat(s).replace(/ /g, '') === heat(b[n]).replace(/ /g, ''), `βαθμοί ${k} ${n + 1}: ${b[n]}`); });
  }
  for (const m of FIRST) { const [n = '', note = '', more] = (T.meals[m.id] || '').split('|'); ok(n && more === undefined && !!note === !!m.note, 'όνομα και σημείωση: ' + m.id); ok(!greek.test(n + note) && !/[<>"]/.test(n + note), m.id); }
  for (const f of foods) ok(f && !greek.test(f) && !/[<>"|]/.test(f), 'υλικό: ' + f);
  for (const [k, want] of Object.entries({ 'κρεμμύδι': 'κρεμμύδι', 'σκόρδο': 'σκόρδο', 'καρότο': 'καρότο', 'πατάτες': 'πατάτες', 'λεμόνι': 'λεμόνι', 'ντομάτα': 'ντομάτα', 'ντοματίνια': 'ντομάτα', 'τριμμένη ντομάτα': 'ντομάτα', 'πιπεριές': 'πιπεριές', 'μπρόκολο': 'μπρόκολο', 'κολοκύθα': 'κολοκύθα', 'αχλάδι': 'αχλάδι', 'μανιτάρια': 'μανιτάρια', 'μαϊντανός': 'μαϊντανός', 'σπανάκι': 'σπανάκι', 'μοσχάρι για κοκκινιστό': 'μοσχάρι', 'φιλέτο κοτόπουλο': 'κοτόπουλο', 'μπούτια κοτόπουλου': 'κοτόπουλο', 'χοιρινές λωρίδες': 'χοιρινό', 'λουκάνικο χωριάτικο': 'λουκάνικο', 'μπέικον ή πανσέτα': 'μπέικον', 'φιλέτο σολομού ή μπακαλιάρου': 'ψάρι', 'γαρίδες': 'γαρίδες', 'τόνος': 'τόνος', 'αυγά': 'αυγά', 'φέτα': 'τυρί', 'ελιές': 'ελιές', 'φακές': 'φακές', 'ρεβίθια βρασμένα': 'ρεβίθια', 'φασόλια βρασμένα': 'φασόλια', 'φασολάκια': 'φασολάκια', 'ρύζι': 'ρύζι', 'ελαιόλαδο': 'ελαιόλαδο', 'μαύρο πιπέρι': 'πιπέρι', 'ζάχαρη': 'ζάχαρη', 'ξύδι': 'ξύδι' })) ok(greekFor(T.foods[k] || '').split(' ').includes(want), `foods.js: δεν αναγνωρίζεται «${T.foods[k]}» ως ${want}`);
  for (const k of ['σάλτσα ψαριού', 'σπόροι (ηλιόσποροι ή κολοκυθόσποροι)', 'ελαιόλαδο', 'κρεμμυδάκι φρέσκο']) ok(!/ψάρι|κολοκύθα|ελιές|σκόρδο/.test(greekFor(T.foods[k] || '')), `foods.js: «${T.foods[k]}» → ${greekFor(T.foods[k] || '')}`);
  assert.deepEqual(bad, [], x);
  const own = Object.fromEntries(starters(x).map(m => [m.id, m])); assert.equal(starters(x)[0].ingredients[0].aisle, 'Κρέας & ψάρι');
  // changing language: goes and comes back identical, our own changes and recipes with steps stay
  own.fakes = { ...own.fakes, name: 'mine' }; own.cacio = { ...own.cacio, steps: 'x' }; own.salata = { ...own.salata, note: 'mine' };
  const back = retell(own, x, 'el'); assert.equal(back.length, ids.length - 2); assert.equal(back.find(b => b[0] === 'salata')[1].note, undefined); assert.equal(back.find(b => b[0] === 'psari')[1].name, 'Ψάρι με μπρόκολο & λεμόνι');
  const full = Object.fromEntries(starters(x, ST).map(m => [m.id, m])), all = retell(full, x, 'el', ST, GR); assert.equal(all.length, ids.length); assert.equal(all[0][1].steps, GR[all[0][0]]); assert.equal(all[0][2].steps, ST[all[0][0]]);
}
assert.deepEqual([guessFood(['en-US', 'el'], 'x'), guessFood(['en-US'], 'Europe/Athens'), guessFood(['pt-BR', 'en'], 'x'), guessFood(['sv', 'de'], 'x'), guessFood(['ja'], 'x')], ['el', 'el', 'pt', 'de', 'en']); assert.equal(greekFor('Zwiebel με'), '');
if (codes.length === 1) { console.log(codes[0] + ' ok'); process.exit(); }

setLang('el'); assert.equal(tn(1, '1 μερίδα', '{n} μερίδες'), '1 μερίδα'); assert.equal(tn(3, '1 μερίδα', '{n} μερίδες'), '3 μερίδες'); assert.equal(unitText('σκελίδες', 1), 'σκελίδες');
assert.equal(t('Μπήκε: {what}', { what: '$& {what}' }), 'Μπήκε: $& {what}');
setLang('en'); assert.equal(tn(1, '1 μερίδα', '{n} μερίδες'), '1 serving'); assert.equal(tn(3, '1 μερίδα', '{n} μερίδες'), '3 servings');
assert.deepEqual([unitText('σκελίδες', 1), unitText('σκελίδες', 3), unitText('σκελίδες'), unitText('ml', 5), unitText('')], ['clove', 'cloves', 'cloves', 'ml', '']);
console.log('lang ok');
