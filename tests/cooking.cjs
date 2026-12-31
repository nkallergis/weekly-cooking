// Οθόνη μαγειρέματος, συμπλήρωση με AI, συνταγή από φωτογραφία, ειδοποίηση νέου APK. Το Gemini είναι ψεύτικο.
const { open, gate, all } = require('./page.cjs'), assert = require('assert');
const APK = +require('fs').readFileSync(__dirname + '/../version.js', 'utf8').match(/APK = (\d+)/)[1];
const U = `http://localhost:${process.env.PORT || 8123}/`, KEY = 'AIzaTESTTESTTESTTESTTEST';
open('cooking', async ({ p, c, st, shot }) => {
  const W = '2026-12-26', set = f => p.evaluate(f).then(() => p.reload()), qty = n => p.locator('.sheet .item', { hasText: n }).locator('.q').textContent();
  const look = async n => { for (const t of ['light', 'dark']) { await p.evaluate(t => Look.set({ theme: t }), t); await p.waitForTimeout(250); await shot(n + '-' + t); } await p.evaluate(() => Look.set({ theme: 'auto' })); };
  let mode = 'ok', sent, calls = 0, g = gate(); g.go(); // ανοιχτό, εκτός αν μια δοκιμή το κλείσει
  const rec = { found: true, name: 'Από AI', cat: 'legumes', servings: 4, note: '', ingredients: [{ name: 'ρεβίθια', qty: 500, unit: 'γρ', aisle: 'Ράφι' }], steps: ['Βράσε', 'Σέρβιρε <b>ζεστό</b>'] };
  await c.route('https://generativelanguage.googleapis.com/**', async r => {
    const h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }; if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: h });
    calls++; sent = r.request().postDataJSON(); await g.wait;
    mode === 'ok' ? r.fulfill({ headers: h, json: { candidates: [{ content: { parts: [{ text: JSON.stringify(rec) }] } }] } }) : r.fulfill({ status: +mode, headers: h, json: { error: { message: 'x' } } });
  });
  // μαγειρευτό το Σάββατο για 4 μερίδες, περίσσευμα τη Δευτέρα για 2 → 6 μερίδες
  await set(() => { const k = 'cooking-v1', s = JSON.parse(localStorage.getItem(k)), sweet = Object.values(s.meals).find(m => m.cat === 'sweet');
    Object.assign(s.meals.lemonato, { steps: '- Ζέστανε στους 200°\nΨήσε <i>50′</i>', note: 'Με λεμόνι' }); Object.assign(sweet, { ingredients: [{ name: 'ζάχαρη άχνη', qty: 130, unit: 'γρ', aisle: 'Ράφι' }] });
    s.weeks['2026-12-26'] = { days: { 0: { kind: 'meal', meal: 'lemonato', text: 'x', portions: 4 }, 2: { kind: 'left', meal: null, text: '' } }, sweet: sweet.id }; localStorage.setItem(k, JSON.stringify(s)); });
  await p.locator('[data-act=day]').first().click(); await p.click('#sheet [data-act=cook]'); await p.getByText('Για 6 μερίδες').waitFor();
  assert.equal(await qty('πατάτες'), '1.800 γρ'); assert.equal(await qty('λεμόνι'), '3 τεμ');
  assert.deepEqual(await p.locator('.steps .item').allInnerTexts().then(a => a.map(x => x.replace(/\s+/g, ' '))), ['1 Ζέστανε στους 200°', '2 Ψήσε <i>50′</i>']);
  const tick = p.locator('.steps .item').first(); await tick.click(); assert.equal(await tick.getAttribute('aria-pressed'), 'true'); await p.locator('.sheet .item').first().click(); await look('c1');
  await tick.click(); assert.equal(await tick.getAttribute('aria-pressed'), 'false'); assert.deepEqual((await st()).weeks[W].checked, undefined); // δεν πειράζει τα ψώνια
  await p.setViewportSize({ width: 320, height: 640 }); assert(await p.evaluate(() => document.querySelector('.sheet').scrollWidth <= innerWidth)); await p.setViewportSize({ width: 412, height: 839 });
  await p.click('[data-act=close]');
  // γλυκό: όλη η δόση· φαγητό έξω από το πρόγραμμα: οι κανονικές μερίδες
  await p.click('[data-act=sweets]'); await p.click('#sheet [data-act=cook]'); await p.getByText('Για όλη τη δόση').waitFor(); assert.equal(await qty('ζάχαρη άχνη'), '130 γρ'); assert(await p.locator('.steps .item').count() > 2); await p.click('[data-act=close]');
  await p.click('[data-tab=meals]'); await p.click('[data-act=meal][data-id=lemonato]'); await p.fill('[name=steps]', 'Ανακάτεψε\nΒάλε λεμόνι\nΑνακάτεψε'); await p.click('[data-act=savecook]'); assert.equal(await p.locator('.steps .item').count(), 3); assert.equal((await st()).meals.lemonato.steps.split('\n').length, 3); await p.getByText('Για 2 μερίδες').waitFor(); assert.equal(await qty('πατάτες'), '600 γρ'); await p.click('[data-act=close]');
  // φωτογραφία χωρίς κλειδί
  const img = (w, h) => p.evaluate(([w, h]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = 'red'; x.fillRect(0, 0, w / 2, h); return c.toDataURL('image/png').split(',')[1]; }, [w, h]).then(b => Buffer.from(b, 'base64'));
  const big = await img(6000, 3000), pick = (buffer, name = 'a.png', mimeType = 'image/png') => p.setInputFiles('[data-file=photo]', { name, mimeType, buffer });
  await pick(big); await p.getByText('βάλε πρώτα κλειδί AI').waitFor(); assert.equal(calls, 0); assert.equal(await p.locator('.sheet').isVisible(), false);
  await p.click('[data-act=settings]'); await all(p); await p.fill('[name=key]', KEY); await p.click('[data-form=aikey] .primary'); await p.click('[data-act=close]');
  // με κλειδί: JPEG έως 1600px, και το ίδιο αρχείο δεύτερη φορά
  const size = b => p.evaluate(async b => { const i = await createImageBitmap(await (await fetch('data:image/jpeg;base64,' + b)).blob()); return [i.width, i.height]; }, b);
  for (let n = 1; n < 3; n++) {
    g = gate(); await pick(big); await p.getByText('Από τη φωτογραφία').waitFor(); if (n === 1) await look('c2'); g.go(); await p.waitForSelector('[data-form=meal]'); assert.equal(calls, n);
    const d = sent.contents[0].parts[0].inlineData; assert.equal(d.mimeType, 'image/jpeg'); assert(d.data.startsWith('/9j/')); assert.deepEqual(await size(d.data), [1600, 800]);
    assert.equal(await p.inputValue('[name=steps]'), 'Βράσε\nΣέρβιρε <b>ζεστό</b>'); assert.equal(await p.inputValue('.ing .q'), '250'); await p.click('[data-act=close]');
  }
  await pick(await img(300, 200)); await p.waitForSelector('[data-form=meal]'); assert.deepEqual(await size(sent.contents[0].parts[0].inlineData.data), [300, 200]); await p.click('[data-act=close]');
  // μακρύ screenshot: σε κομμάτια που διαβάζονται
  await pick(await img(600, 6000)); await p.waitForSelector('[data-form=meal]'); { const ps = sent.contents[0].parts.filter(x => x.inlineData); assert.equal(ps.length, 5); assert.deepEqual(await size(ps[4].inlineData.data), [600, 1200]); } await p.click('[data-act=close]');
  // αργοπορημένη απάντηση του AI δεν πειράζει άλλη φόρμα
  g = gate(); await pick(big); await p.getByText('Από τη φωτογραφία').waitFor(); await p.click('[data-act=close]'); await p.click('[data-act=meal][data-id=cacio]'); await p.fill('[name=note]', 'μη χαθώ'); g.go(); await p.waitForTimeout(700); assert.equal(await p.inputValue('[name=note]'), 'μη χαθώ'); await p.click('[data-act=close]');
  // το κουμπί ανοίγει πραγματικά την επιλογή αρχείου
  await p.click('[data-act=newmeal]'); await Promise.all([p.waitForEvent('filechooser'), p.click('[data-act=choose][data-k=photo]')]); await p.click('[data-act=close]');
  const before = calls;
  // χαλασμένο αρχείο και σφάλμα του AI
  await pick(Buffer.from('δεν είναι εικόνα'), 'a.jpg', 'image/jpeg'); await p.getByText('Αυτή η εικόνα δεν ανοίγει').waitFor(); assert.equal(calls, before);
  mode = '429'; await pick(big); await p.getByText('δωρεάν όριο').waitFor(); await p.click('[data-act=close]'); mode = 'ok';
  // εικόνα από το Android app, ενώ η εφαρμογή είναι ανοιχτή
  const share = o => U + '#share=' + Buffer.from(JSON.stringify(o)).toString('base64url'), small = (await img(20, 20)).toString('base64');
  await p.evaluate(h => { location.hash = h; }, new URL(share({ image: small })).hash); await p.waitForSelector('[data-form=meal]'); assert.equal(sent.contents[0].parts[0].inlineData.data, small); assert(!p.url().includes('share'));
  await p.click('[data-form=meal] .primary:not([type=button])'); await p.click('.plain[data-act=close]'); const m = Object.values((await st()).meals).find(x => x.name === 'Από AI'); assert.equal(m.steps, 'Βράσε\nΣέρβιρε <b>ζεστό</b>');
  // «Διάβασε ό,τι λείπει»: τα υλικά υπάρχουν, λείπουν τα βήματα· οι αλλαγές της φόρμας μένουν
  await set(() => { const k = 'cooking-v1', s = JSON.parse(localStorage.getItem(k)); s.meals.fakes.url = 'https://a.gr/fakes'; s.meals.fakes.steps = ''; s.meals.fasolada.url = 'https://a.gr/fas'; s.meals.fasolada.ingredients = []; s.meals.fasolada.steps = 'Δικό μου'; localStorage.setItem(k, JSON.stringify(s)); });
  await p.click('[data-tab=meals]'); const n0 = (await st()).meals.fakes.ingredients.length;
  for (mode of ['403', 'ok']) {
    await p.click('[data-act=meal][data-id=fakes]'); await p.fill('[name=name]', 'Φακές ΝΕΕΣ'); await p.fill('[name=note]', 'σημ'); await p.getByText('Αγαπημένο', { exact: true }).click(); await p.locator('.ing .q').first().fill('333');
    await p.click('[data-act=reread]'); await p.getByText(mode === 'ok' ? 'Έλεγξέ την' : 'δεν έγινε δεκτό').waitFor();
    assert.deepEqual([await p.inputValue('[name=name]'), await p.inputValue('[name=note]'), await p.locator('[name=like]:checked').inputValue(), await p.locator('.ing .q').first().inputValue(), await p.locator('.ing').count()], ['Φακές ΝΕΕΣ', 'σημ', '1', '333', n0]);
    assert.equal(await p.inputValue('[name=steps]'), mode === 'ok' ? 'Βράσε\nΣέρβιρε <b>ζεστό</b>' : '');
    if (mode === 'ok') { await p.locator('[name=steps]').evaluate(x => x.scrollIntoView({ block: 'center' })); await look('c3'); await p.click('[data-form=meal] .primary:not([type=button])'); } else await p.click('[data-act=close]');
  }
  assert.equal((await st()).meals.fakes.name, 'Φακές ΝΕΕΣ'); assert.equal((await st()).meals.fakes.steps, 'Βράσε\nΣέρβιρε <b>ζεστό</b>');
  await p.click('[data-act=meal][data-id=fasolada]'); await p.click('[data-act=reread]'); await p.getByText('Έλεγξέ την').waitFor(); assert.equal(await p.inputValue('[name=steps]'), 'Δικό μου'); assert.equal(await p.inputValue('.ing .n'), 'ρεβίθια'); await p.click('[data-act=close]');
  // νέα έκδοση του APK: μόνο μέσα στην παλιά εφαρμογή
  let out = false; const file = 'https://github.com/nkallergis/weekly-cooking/releases/download/v9/weekly-cooking-v9.apk', asked = [];
  await c.route('https://api.github.com/**', r => { asked.push(r.request().url()); return out ? r.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: { assets: [{ name: 'x.txt', browser_download_url: 'https://x.gr' }, { name: 'weekly-cooking-v9.apk', browser_download_url: file }] } }) : r.fulfill({ status: 404, headers: { 'access-control-allow-origin': '*' }, json: {} }); });
  const note = async (q, n) => { const t = await c.newPage(); await t.goto(U + q); await t.locator('.day').first().waitFor(); await t.waitForTimeout(300); assert.equal(await t.getByText('Νέα έκδοση του Android app').count(), n, q || 'browser'); return t; };
  await note('?apk=1', 0); out = true; // το release δεν έχει βγει ακόμα
  const old = await note('?apk=1', 1); assert.match(asked[0], /\/releases\/tags\/v\d+\.\d+\.\d+$/); await old.screenshot({ path: __dirname + '/shots/c4.png' }); assert.equal(await old.getByText('Νέα έκδοση του Android app').getAttribute('href'), file);
  await old.click('[data-act=settings]'); await old.getByText('Android app 1').waitFor(); await old.goto(U); await old.getByText('Νέα έκδοση του Android app').waitFor(); // μένει όσο ζει το παράθυρο
  await note('', 0); await note('?apk=' + APK, 0); await note('', 0);
});
