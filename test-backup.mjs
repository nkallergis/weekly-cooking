import assert from 'node:assert/strict';
import { SEED } from './seed.js';
import { makeBackup, readBackup, COLS } from './backup.js';
const meal = { id: 'a', name: 'Φακές', cat: 'legumes', note: 'ν', url: 'https://a.gr/f', like: 1, steps: 'ένα\nδύο', ingredients: [{ name: 'φακές', qty: 200, unit: 'γρ', aisle: 'Ράφι' }, { name: 'δάφνη', qty: null, unit: '', aisle: 'Ντουλάπι' }] };
const state = { meals: { a: meal }, extras: { e: { name: 'γάλα', done: true, at: 5 } },
  weeks: { '2026-12-26': { days: { 0: { kind: 'meal', meal: 'a', text: 'Φακές', portions: 4 }, 1: { kind: 'left', meal: null, text: '', portions: null } }, checked: { 'φακεσ|γρ': 400, 'δαφνη|': 0, 'x|': false }, need: { δαφνη: true }, sweet: '', calId: 'c', cal: '["c"]' } },
  sources: { s: { id: 's', name: 'S', domain: 'a.gr', on: false, at: 3, recipes: [{ t: 'τ', u: 'https://a.gr/1', c: 'wok' }] } },
  settings: { main: { portions: 3, seed: 3, aiKey: 'AIzaSECRET', aiKeys: { claude: 'SECRET2' }, ai: 'claude', staples: { λαδι: 'λάδι', x: false }, template: ['batch', 'mix', 'left', 'legumes', 'pasta', 'eggs', 'none'], cal: { id: 'c', name: 'Κ' }, calPrefix: '', busy: { 1: true, 4: false } } } };
// γύρος: ίδια δεδομένα, χωρίς το κλειδί, και η κατάσταση δεν πειράζεται
const file = makeBackup(state); assert(!/aiKey|SECRET/.test(file)); assert.equal(state.settings.main.aiKey, 'AIzaSECRET');
const { aiKey, aiKeys, ai, ...main } = state.settings.main, r = readBackup(file); assert.deepEqual(r.data, { ...state, settings: { main } }); assert.equal(r.lost, 0); assert(!isNaN(r.at));
// λάθος αρχεία: σφάλμα, ποτέ μισά δεδομένα
const f = o => JSON.stringify({ app: 'weekly-cooking', version: 1, data: { ...state }, ...o });
for (const t of ['', '{', 'null', '[]', '"x"', '{}', file.slice(0, -40), f({ app: 'x' }), f({ version: 2 }), f({ data: null }), f({ data: [] }), f({ data: {} }), f({ data: { meals: state.meals } }), f({ data: { settings: state.settings } }), f({ data: { ...state, meals: [meal] } })]) assert.throws(() => readBackup(t), Error, t.slice(0, 60));
// συλλογές που λείπουν γίνονται άδειες
assert.deepEqual(readBackup(f({ data: { meals: state.meals, settings: state.settings } })).data.weeks, {});
// εχθρικό αρχείο: μένουν μόνο όσα καταλαβαίνει η εφαρμογή
const raw = f({ data: '@' }).replace('"@"', `{"meals":{"a":${JSON.stringify({ ...meal, url: 'javascript:alert(1)', like: 1e9, evil: 1, ingredients: [{ name: 'x', qty: 1e300, unit: '<b>', aisle: '"' }, { name: 'y', qty: -5 }, { name: 'z', qty: '7' }, null, 3, { qty: 1 }] })},"b/c":${JSON.stringify(meal)},"..":${JSON.stringify(meal)},"__x__":${JSON.stringify(meal)},"__proto__":${JSON.stringify(meal)},"n":null,"k":{"name":5,"cat":"wok"},"q":{"name":"q","cat":"zzz"}},
  "weeks":{"x":{},"2026-12-26":{"__proto__":{"p":1},"days":{"9":{"kind":"meal"},"1":{"kind":"zz","meal":5,"portions":1e9},"2":7},"checked":{"a":"x"},"need":[]}},"extras":{"e":{"name":"<img src=x onerror=alert(1)>","at":1e99},"g":{}},
  "sources":{"s":{"domain":"a.gr/\\"><script>"},"t":{"domain":"a.gr","recipes":[{"t":"x","u":"javascript:1","c":"wok"},5]}},"settings":{"main":{"portions":1e9,"template":["x"],"staples":{"a":{}},"cal":5,"busy":[true],"aiKey":"evil","evil":1},"other":{"a":1}}}`);
const h = readBackup(raw), d = h.data; assert.deepEqual(COLS.map(c => Object.keys(d[c])), [['a'], ['2026-12-26'], ['e'], ['main'], ['t']]); assert.equal(h.lost, 11);
assert.equal(d.meals.a.url, ''); assert.equal(d.meals.a.like, 1); assert(!('evil' in d.meals.a)); assert.equal({}.p, undefined);
assert.deepEqual(d.meals.a.ingredients, ['x', 'y', 'z'].map(name => ({ name, qty: null, unit: '', aisle: 'Ράφι' })));
assert.deepEqual(d.weeks['2026-12-26'], { days: { 1: { kind: '', meal: null, text: '', portions: null } }, checked: {}, need: {}, sweet: '' });
assert.deepEqual(d.settings.main, { portions: 2, seed: SEED, staples: {} }); assert.deepEqual(d.sources.t.recipes, []); assert.equal(d.extras.e.at, 0);
assert.deepEqual(readBackup(f({ data: { ...state, settings: { main: { busy: { 0: true, 1: 'x', 7: true, __x__: true } } } } })).data.settings.main.busy, { 0: true });
assert.deepEqual(readBackup(f({ data: { ...state, settings: { main: { passed: { 'a.gr/x': true, b: 1, __x__: true } } } } })).data.settings.main.passed, { 'a.gr/x': true });
console.log('backup ok');
