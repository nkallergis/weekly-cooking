import assert from 'node:assert/strict';
import fs from 'node:fs';
import EN from './lang-en.js';
import { CATS, CAT_TIME, AISLES, UNITS } from './seed.js';
import { t, tn, unitText, setLang } from './lang.js';
const read = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8'), greek = /[\u0370-\u03ff\u1f00-\u1fff]/;

// Όλα τα κείμενα ενός αρχείου JS, και αν βρίσκονται κατευθείαν μέσα σε t(…) ή tn(…).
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

const used = new Set([...Object.values(CATS), ...Object.values(CAT_TIME), ...AISLES, ...UNITS].filter(s => greek.test(s)));
for (const m of read('theme.js').matchAll(/label: '([^']+)'/g)) used.add(m[1]);
for (const m of read('index.html').matchAll(/data-t>([^<]+)</g)) used.add(m[1]);
assert.deepEqual(read('index.html').replace(/data-t>[^<]+</g, '').match(new RegExp(greek, 'g')), null, 'index.html: κείμενο χωρίς data-t');
// Μένουν ελληνικά: αποθηκευμένες τιμές, και το όνομα της γλώσσας, για να τη βρίσκει όποιος τη χρειάζεται.
const KEEP = ['Ράφι', 'Μανάβικο', 'γρ', 'Ελληνικά'];
for (const f of ['app.js', 'backup.js']) for (const l of literals(read(f))) {
  if (!greek.test(l.text)) continue;
  if (l.inT) used.add(l.text); else assert(KEEP.includes(l.text), `${f}: ελληνικό κείμενο έξω από t(): ${l.text}`);
}
const holes = s => [...new Set(s.match(/\{\w+\}/g))].sort();
for (const k of used) {
  assert(EN[k], 'Λείπει η αγγλική μετάφραση: ' + k); assert(!greek.test(EN[k]), EN[k]); assert.deepEqual(holes(EN[k]), holes(k), k);
  assert(!/[<>"]/.test(EN[k]), 'Χωρίς HTML στις μεταφράσεις: ' + EN[k]); assert(!EN[k].includes('|') || UNITS.includes(k), k);
}
assert.deepEqual(Object.keys(EN).filter(k => !used.has(k)), [], 'Μεταφράσεις που δεν χρησιμοποιούνται');

setLang('el'); assert.equal(tn(1, '1 μερίδα', '{n} μερίδες'), '1 μερίδα'); assert.equal(tn(3, '1 μερίδα', '{n} μερίδες'), '3 μερίδες'); assert.equal(unitText('σκελίδες', 1), 'σκελίδες');
assert.equal(t('Μπήκε: {what}', { what: '$& {what}' }), 'Μπήκε: $& {what}');
setLang('en'); assert.equal(tn(1, '1 μερίδα', '{n} μερίδες'), '1 serving'); assert.equal(tn(3, '1 μερίδα', '{n} μερίδες'), '3 servings');
assert.deepEqual([unitText('σκελίδες', 1), unitText('σκελίδες', 3), unitText('σκελίδες'), unitText('ml', 5), unitText('')], ['clove', 'cloves', 'cloves', 'ml', '']);
console.log('lang ok');
