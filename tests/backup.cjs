// Αντίγραφο ασφαλείας: λήψη, επαναφορά, αναίρεση, λάθος και εχθρικά αρχεία.
const { open, all } = require('./page.cjs'), assert = require('assert'), fs = require('fs');
open('backup', async ({ p, st, shot }) => {
  const key = () => p.evaluate(() => JSON.parse(localStorage.getItem('cooking-ai')).keys.gemini);
  const KEY = 'AIzaTESTTESTTESTTESTTEST', empty = v => v == null || v === '' || typeof v === 'object' && !Object.keys(v).length,
    sort = v => Array.isArray(v) ? v.map(sort) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().filter(k => !empty(v[k]) && !(k === 'like' && !v[k])).map(k => [k, sort(v[k])])) : v, same = (a, b) => assert.deepEqual(sort(a), sort(b));
  const cfg = async () => { await p.click('[data-act=settings]'); await all(p); await Promise.all([p.waitForEvent('filechooser'), p.click('[data-act=choose][data-k=restore]')]); }, pick = b => p.setInputFiles('[data-file=restore]', { name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(b) }, { timeout: 30e3 });
  await p.click('[data-act=fill]'); await p.click('[data-tab=list]'); await p.locator('[data-act=check]').first().click(); await p.fill('#extra', 'γάλα'); await p.click('[data-form=extra] button');
  await p.click('[data-tab=meals]'); await p.click('[data-act=meal][data-id=fakes]'); await p.fill('[name=steps]', 'ένα\nδύο'); await p.click('[data-form=meal] .primary:not([type=button])');
  await cfg(); await p.fill('[name=key]', KEY); await p.click('[data-form=aikey] .primary'); const first = await st();
  // λήψη
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=backup]')]); assert.equal(dl.suggestedFilename(), 'weekly-cooking-2026-12-26.json');
  const file = fs.readFileSync(await dl.path(), 'utf8'); assert(!file.includes(KEY) && !file.includes('aiKey')); assert.equal(await key(), KEY);
  // αλλαγές μετά το αντίγραφο
  await p.click('[data-act=por][data-d="1"]'); await p.click('[data-act=close]'); await p.click('[data-act=meal][data-id=fakes]'); await p.click('[data-act=delmeal]'); await p.click('[data-act=delmeal]');
  await p.click('[data-act=newmeal]'); await p.click('[data-act=meal]:not([data-id])'); await p.fill('[name=name]', 'Μετά'); await p.click('[data-form=meal] .primary:not([type=button])'); await p.click('.plain[data-act=close]'); const later = await st();
  // άκυρο, ξανά το ίδιο αρχείο, επαναφορά, αναίρεση
  await cfg(); await pick(file); await p.getByText('26 Δεκεμβρίου 2026').waitFor(); same(await st(), later);
  for (const t of ['light', 'dark']) { await p.evaluate(t => Look.set({ theme: t }), t); await p.waitForTimeout(250); await shot('b1-' + t); }
  await p.click('.plain[data-act=close]'); same(await st(), later);
  await cfg(); await p.locator('[data-act=backup]').evaluate(x => x.scrollIntoView({ block: 'center' })); await p.waitForTimeout(250); await shot('b2-dark'); await p.evaluate(() => Look.set({ theme: 'light' })); await p.waitForTimeout(250); await shot('b2-light');
  await pick(file); await p.click('[data-act=restore]'); await p.getByText('Τα δεδομένα επανήλθαν').waitFor(); same(await st(), first); assert.equal(await key(), KEY);
  await p.click('[data-act=undo]'); same(await st(), later);
  await cfg(); await pick(file); await p.click('[data-act=restore]'); await p.reload(); await p.locator('.day').first().waitFor(); same(await st(), first);
  // άσχετα και χαλασμένα αρχεία: μήνυμα και καμία αλλαγή
  await cfg(); const o = JSON.parse(file), bad = [['', 'δεν είναι αντίγραφο'], [file.slice(0, 500), 'δεν είναι αντίγραφο'], ['{"a":1}', 'δεν είναι αντίγραφο'], [JSON.stringify({ ...o, version: 9 }), 'νεότερη έκδοση'], [JSON.stringify({ ...o, data: { meals: o.data.meals } }), 'ελλιπές'], [' '.repeat(21e6), 'πολύ μεγάλο']];
  for (const [t, why] of bad) { await pick(t); await p.locator('#toast', { hasText: why }).waitFor(); assert.equal(await p.locator('[data-act=restore]').count(), 0); same(await st(), first); }
  // εχθρικό αρχείο: ό,τι μένει εμφανίζεται ως κείμενο
  await p.evaluate(() => { window.alert = () => { window.hit = 1; }; });
  const X = '<img src=x onerror=alert(1)>', m = o.data.meals; m.fakes = { ...m.fakes, name: X, url: 'javascript:alert(1)', steps: X, note: X, ingredients: [{ name: X, qty: 1e300, unit: X, aisle: X }] }; m['a/b'] = m.lemonato;
  o.data.weeks = { '2026-12-26': { days: { 0: { kind: 'meal', meal: 'fakes', text: X }, 1: { kind: 'free', text: X } } } }; o.data.extras = { e: { name: X, at: 1e99 } }; o.data.settings.main.aiKey = 'evil'; delete o.data.sources;
  await pick(JSON.stringify(o).replace('"meals":{', '"meals":{"__proto__":{"name":"p","cat":"wok"},')); await p.getByText('2 στοιχεία του αρχείου').waitFor(); await p.click('[data-act=restore]');
  const s = await st(); assert(!s.meals['a/b']); assert.equal(s.meals.fakes.url, ''); assert.equal(s.settings.main.aiKey, undefined); assert.equal(await key(), KEY); assert.deepEqual(s.sources, {});
  await p.locator('[data-act=day]').first().click(); await p.click('#sheet [data-act=cook]'); await p.waitForTimeout(200); await shot('b3'); await p.click('[data-act=close]');
  for (const t of ['list', 'meals']) { await p.click(`[data-tab=${t}]`); await p.getByText(X).first().waitFor(); } await cfg(); await p.getByText('Καμία πηγή', { exact: true }).waitFor();
  assert.equal(await p.locator('img[src=x]').count(), 0); assert.equal(await p.evaluate(() => window.hit), undefined);
});
