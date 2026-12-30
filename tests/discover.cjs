// Ανακάλυψε: σύρσιμο σε κάρτες, επικόλληση links, και η ανάγνωση στο παρασκήνιο με ψεύτικο AI.
const { open, gate } = require('./page.cjs'), assert = require('assert');
open('discover', async ({ p, c, st, shot }) => {
  const h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, asked = []; let mode = 'ok', g = null;
  await c.route('https://generativelanguage.googleapis.com/**', async r => {
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: h });
    const text = r.request().postDataJSON().contents[0].parts[0].text; asked.push(text); await g?.wait;
    if (mode !== 'ok') return r.fulfill({ status: +mode, headers: h, json: { error: { message: 'x' } } });
    const rec = /akyro/.test(text) ? { found: false } : { found: true, name: 'Από AI', cat: 'pasta', servings: /xoris/.test(text) ? 0 : 4, note: 'σε 30′', ingredients: [{ name: 'Ρύζι', qty: 400, unit: 'γρ', aisle: 'Ράφι' }], steps: ['Βράσε'] };
    r.fulfill({ headers: h, json: { candidates: [{ content: { parts: [{ text: JSON.stringify(rec) }] } }] } });
  });
  const cdp = await c.newCDPSession(p), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x == null ? [] : [{ x, y }] }); await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  const swipe = async dx => { const b = await p.locator('.disc:not(.ghost)').boundingBox(), x = b.x + b.width / 2, y = b.y + 60; await touch('touchStart', x, y); for (let k = 1; k <= 8; k++) { await touch('touchMove', x + dx * k / 8, y); await p.waitForTimeout(12); } await touch('touchEnd'); await p.waitForTimeout(350); };
  const title = () => p.locator('.disc:not(.ghost) h2').innerText(), meals = async () => Object.values((await st()).meals), n0 = (await meals()).length, named = async n => (await meals()).find(m => m.name === n), passed = async () => Object.values((await st()).settings.main.passed || {}).filter(Boolean).length;
  const queue = () => p.evaluate(() => JSON.parse(localStorage.getItem('cooking-queue') || '[]')), until = f => p.waitForFunction(f), key = async v => { await p.click('[data-act=settings]'); await p.evaluate(() => { for (const x of document.querySelectorAll('.set')) x.open = true; }); await p.fill('[name=key]', v); await p.click('[data-form=aikey] button'); await p.click('[data-act=close]'); };
  await p.click('[data-tab=meals]'); await shot('d0'); await p.click('[data-act=discover]'); await p.locator('.disc').waitFor(); const left = () => p.locator('.count').innerText().then(x => +x.match(/απομένουν (\d+)/)[1]), N = await left(); assert(N > 110); await p.getByText('βάλε κλειδί AI').waitFor(); await shot('d1');
  // μικρό σύρσιμο τίποτα, δεξιά κρατά, αριστερά απορρίπτει, και πίσω
  const a = await title(); await swipe(50); assert.equal(await title(), a); await swipe(180); const b = await title(); assert.notEqual(b, a); const kept = await named(a); assert(kept.url && !kept.ingredients.length); await p.getByText('Κράτησες 1').waitFor();
  await swipe(-180); const d = await title(); assert.notEqual(d, b); assert.equal(await named(b), undefined); assert.equal(await passed(), 1); await p.click('[data-act=unjudge]'); await p.waitForTimeout(50); assert.equal(await title(), b); assert.equal(await passed(), 0); assert(await p.locator('[data-act=unjudge]').isDisabled());
  await p.click('[data-act=judge][data-v="1"]'); assert(await named(b)); await p.click('[data-act=unjudge]'); await p.waitForTimeout(50); assert.equal(await named(b), undefined); assert.equal((await queue()).length, 1); await p.click('[data-act=judge][data-v=""]'); await p.waitForTimeout(350);
  assert(await p.evaluate(() => document.querySelector('.sheet').scrollWidth <= innerWidth)); await p.locator('#sheet .queue', { hasText: '1 συνταγή περιμένει κλειδί AI' }).waitFor();
  // δεν ξαναβγαίνουν όσες κρίθηκαν
  await p.click('[data-act=close]'); await p.click('[data-act=discover]'); await p.locator('.disc').waitFor(); { const n = await left(); assert(n <= N - 2 && n >= N - 5, String(n)); } await p.click('[data-act=paste]'); await p.getByText('βάλε πρώτα κλειδί').waitFor(); await p.click('[data-act=close]'); assert.equal(asked.length, 0);
  // με κλειδί διαβάζεται, και μπαίνουν μόνο όσα λείπουν
  g = gate(); await key('AIzaSy' + 'x'.repeat(33)); await p.locator('#view .queue', { hasText: 'Διαβάζω 1 συνταγή' }).waitFor(); assert.equal((await named(a)).ingredients.length, 0);
  // ανοιχτό στην επεξεργασία: περιμένει να κλείσει
  await p.click(`[data-act=meal][data-id="${kept.id}"]`); g.go(); await p.waitForTimeout(300); assert.equal((await named(a)).ingredients.length, 0); await p.fill('[name=note]', 'δική μου'); await p.click('[data-form=meal] .primary:not([type=button])'); await p.getByText('Διαβάστηκε 1 συνταγή').waitFor(); g = null;
  { const m = await named(a); assert.deepEqual([m.name, m.cat, m.note, m.steps, m.ingredients[0].name, m.ingredients[0].qty], [a, kept.cat, 'δική μου', 'Βράσε', 'ρύζι', kept.cat === 'sweet' ? 400 : 200]); } assert.equal(await p.locator('#view .queue').isVisible(), false); assert.equal(asked.length, 1);
  // πολλά links: διπλά, ήδη γνωστά, άκυρα
  await p.click('[data-act=newmeal]'); await p.click('[data-act=paste]'); await p.fill('[name=links]', 'καλημέρα'); await p.click('[data-form=links] .primary'); await p.getByText('Δεν βρήκα links').waitFor();
  await p.fill('[name=links]', `Συνταγές\nhttps://a.gr/xoris-merides/ και https://www.a.gr/xoris-merides\n${kept.url}\nhttps://a.gr/akyro.\nhttps://a.gr/keftedes`); await shot('d2'); await p.click('[data-form=links] .primary'); await p.getByText('Μπήκαν στη σειρά 3 links. Το 1 το έχετε ήδη.').waitFor(); await shot('d3');
  await p.locator('#qlist h2', { hasText: 'Δεν διαβάστηκαν' }).waitFor({ timeout: 12000 }); assert(await named('Από AI').then(m => /υπέθεσα 4/.test(m.note) && m.url === 'https://a.gr/xoris-merides/'));
  await p.waitForFunction(() => document.querySelectorAll('.q').length === 1, null, { timeout: 12000 }); assert.equal((await meals()).length, n0 + 3); await shot('d4');
  // ξανά: το όριο του AI δεν μετράει για αποτυχία, και συνεχίζει στο επόμενο άνοιγμα
  mode = '429'; await p.click('[data-act=qretry]'); await p.waitForTimeout(200); await p.click('[data-act=close]'); await p.locator('#view .queue', { hasText: 'τελείωσε το δωρεάν όριο' }).waitFor({ timeout: 12000 }); assert.equal((await queue())[0].bad, false); await shot('d5');
  mode = 'ok'; await p.reload(); await p.locator('.day').first().waitFor(); await p.click('[data-tab=meals]'); await p.locator('#view .queue', { hasText: '1 δεν διαβάστηκε' }).waitFor({ timeout: 12000 }); await p.click('[data-act=queue]'); await p.click('[data-act=qdrop]'); await p.getByText('Διαβάστηκαν όλες.').waitFor(); assert.deepEqual(await queue(), []); await p.click('[data-act=close]');
  // όριο: φαίνεται ο λόγος, το πρόγραμμα πάει μπροστά, «Δοκίμασε τώρα» και «Ξανά όλες»
  { const ids = await p.evaluate(async () => { const s = JSON.parse(localStorage.getItem('cooking-v1')), out = ['x1', 'x2', 'x3']; for (const id of out) s.meals[id] = { id, name: 'Φαγητό ' + id, cat: 'pasta', note: '', url: 'https://b.gr/' + id, ingredients: [] };
      s.weeks['2026-12-26'] = { ...s.weeks['2026-12-26'], days: { ...s.weeks['2026-12-26']?.days, 4: { kind: 'meal', meal: 'x3', text: 'x' } } }; localStorage.setItem('cooking-v1', JSON.stringify(s));
      localStorage.setItem('cooking-queue', JSON.stringify(out.map(id => ({ key: 'b.gr/' + id, url: 'https://b.gr/' + id, name: id, id, cat: 'pasta', home: '', tries: 0, bad: false })))); return out; });
    const n = asked.length, go = async () => { await p.reload(); await p.locator('.day').first().waitFor(); await p.click('[data-tab=meals]'); }; mode = '429'; await go(); await p.locator('#view .queue', { hasText: 'τελείωσε το δωρεάν όριο' }).waitFor({ timeout: 12000 }); assert(asked.slice(n).every(x => /x3/.test(x)), 'πρώτα το πρόγραμμα');
    await p.click('[data-act=queue]'); await p.locator('#qlist h2', { hasText: 'Πρώτα, για το πρόγραμμά σας' }).waitFor(); assert.match(await p.locator('.q').first().innerText(), /x3/); await p.locator('#qlist [role=status]', { hasText: '3 συνταγές περιμένουν' }).waitFor(); await shot('d7');
    mode = 'ok'; await p.click('[data-act=qagain]'); await p.waitForFunction(() => document.querySelectorAll('.q').length === 2, null, { timeout: 8000 }); assert.equal((await named('Φαγητό x3')).ingredients.length, 1);
    await p.waitForFunction(() => document.querySelector('#qlist')?.textContent.includes('Διαβάστηκαν όλες.'), null, { timeout: 20000 });
    await p.evaluate(ids => { const s = JSON.parse(localStorage.getItem('cooking-v1')); for (const id of ids) s.meals[id].ingredients = []; localStorage.setItem('cooking-v1', JSON.stringify(s)); localStorage.setItem('cooking-queue', JSON.stringify(ids.map(id => ({ key: 'b.gr/' + id, url: 'https://b.gr/' + id, name: id, id, cat: 'pasta', home: '', tries: 3, bad: true })))); }, ids);
    await go(); await p.click('[data-act=queue]'); assert.equal(await p.locator('[data-act=qretry]').count(), 3); await p.getByText('Ξανά όλες').click(); await p.waitForFunction(() => document.querySelectorAll('.q').length === 2, null, { timeout: 8000 }); assert((await queue()).every(x => !x.bad)); await p.evaluate(() => localStorage.removeItem('cooking-queue')); await go(); }
  // φαγητό που σβήστηκε δεν ξαναγεννιέται
  g = gate(); await p.click('[data-act=discover]'); const e = await title(); await p.click('[data-act=judge][data-v="1"]'); await p.waitForTimeout(150); await p.click('[data-act=unjudge]'); g.go(); await p.waitForTimeout(400); assert.equal(await named(e), undefined); g = null;
  // τέλος: ξανά όσες δεν κράτησε. Μικρή οθόνη
  await p.setViewportSize({ width: 320, height: 568 }); await p.waitForTimeout(100); await p.evaluate(() => Look.set({ theme: 'dark' })); await p.waitForTimeout(200); await shot('d6'); assert(await p.evaluate(() => document.querySelector('.sheet').scrollWidth <= innerWidth)); await p.setViewportSize({ width: 412, height: 839 });
  await p.evaluate(() => { const b = document.querySelector('[data-act=judge][data-v=""]'); while (!b.disabled) b.click(); }); await p.getByText('Τις είδες όλες!').waitFor(); await p.click('[data-act=rejudge]'); await p.locator('.disc').waitFor(); assert(await left() >= N - 6); assert.equal(await passed(), 0);
});
