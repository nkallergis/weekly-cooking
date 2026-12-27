// Σύρσιμο ανάμεσα στις εβδομάδες και καθάρισμα με παρατεταμένο πάτημα, με πραγματικά αγγίγματα.
const { open } = require('./page.cjs'), assert = require('assert');
open('swipe', async ({ p, c, st, shot }) => {
  const cdp = await c.newCDPSession(p), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x == null ? [] : [{ x, y }] });
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  const swipe = async (x, y, dx, dy = 0, end = 'touchEnd') => { await touch('touchStart', x, y); for (let k = 1; k <= 8; k++) { await touch('touchMove', x + dx * k / 8, y + dy * k / 8); await p.waitForTimeout(16); } await touch(end); await p.waitForTimeout(300); };
  const mid = async l => { const b = await p.locator(l).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; }, dates = () => p.locator('.dates').innerText();
  const hold = async (x, y, ms = 650) => { await touch('touchStart', x, y); await p.waitForTimeout(ms); await touch('touchEnd'); await p.waitForTimeout(200); }, sheet = () => p.locator('#sheet').isVisible();
  await p.click('[data-act=fill]'); await p.locator('.deck:not(.one)').waitFor(); const now = await dates(), w = '2026-12-26';
  // σε όλη τη σελίδα, πάνω σε μέρα, και στις ημερομηνίες
  let [x, y] = await mid('.days .day .open'); await swipe(x + 80, y, -170); const next = await dates(); assert.notEqual(next, now); assert.equal(await sheet(), false); await p.getByText('Επόμενη εβδομάδα', { exact: true }).waitFor();
  await swipe(x - 80, y, 170); assert.equal(await dates(), now); [x, y] = await mid('.dates'); await swipe(x, y, -120); assert.equal(await dates(), next); await swipe(x, y, 120); assert.equal(await dates(), now);
  // κάθετο, μικρό και ακυρωμένο σύρσιμο δεν αλλάζουν τίποτα
  [x, y] = await mid('.days .day .open'); await swipe(x, y, -30, -200); await swipe(x, y, -20); await swipe(x + 80, y, -170, 0, 'touchCancel'); assert.equal(await dates(), now); await p.evaluate(() => scrollTo(0, 0)); assert.equal(await p.locator('#view').evaluate(v => v.style.transform), '');
  // η σημερινή κάρτα αλλάζει πρόταση, όχι εβδομάδα
  [x, y] = await mid('.deck .today'); await swipe(x + 100, y, -250); assert.equal(await dates(), now); await p.waitForFunction(() => document.querySelector('.deck').scrollLeft > 50);
  // στα ψώνια ίδιο, στα φαγητά όχι
  await p.click('[data-tab=list]'); [x, y] = await mid('#view .item'); await swipe(x + 80, y, -170); assert.equal(await dates(), next); [x, y] = await mid('.dates'); await swipe(x, y, 120); assert.equal(await dates(), now); await p.click('[data-tab=meals]'); await swipe(300, 500, -200); await p.click('[data-tab=week]'); assert.equal(await dates(), now);
  // απλό πάτημα: υπόδειξη. Παρατεταμένο: ερώτηση που μένει ανοιχτή όταν σηκώσεις το δάχτυλο
  [x, y] = await mid('.dates'); await hold(x, y, 60); await p.getByText('Κράτα το πατημένο').waitFor(); assert.equal(await sheet(), false);
  await hold(x, y); assert(await sheet()); await p.getByText('Καθάρισμα εβδομάδας').waitFor(); await p.waitForTimeout(300); assert.equal(await p.locator('#toast.on').count(), 0); await shot('sw1'); await p.click('.plain[data-act=close]'); const before = (await st()).weeks[w]; assert(before.days[3].kind);
  await p.click('.days [data-act=sweets]'); await p.locator('#sheet .pick, #sheet .mcard, #sheet [data-act=sweet]').first().click(); if (await sheet()) await p.click('[data-act=close]'); const full = (await st()).weeks[w]; assert(full.sweet);
  await p.evaluate(() => scrollTo(0, 0)); await hold(x, y); await p.click('[data-act=clearweek]'); const e = (await st()).weeks[w]; assert(Object.values(e.days).every(d => !d.kind && !d.meal) && !e.sweet); assert.equal(await sheet(), false); await shot('sw2');
  // η αναίρεση γυρίζει στη σωστή εβδομάδα, ακόμα κι αν έχεις πάει σε άλλη
  await p.click('[data-act=next]'); await p.click('#toast button'); const back = (await st()).weeks[w]; assert.equal(back.sweet, full.sweet); for (const i in full.days) assert.deepEqual([back.days[i].kind, back.days[i].meal, back.days[i].text], [full.days[i].kind, full.days[i].meal, full.days[i].text]); assert(!Object.values((await st()).weeks[Object.keys((await st()).weeks).find(k => k > w)]?.days || {}).some(d => d.kind));
  // άδεια εβδομάδα και πληκτρολόγιο
  await hold(x, y); assert.equal(await sheet(), false); await p.getByText('ήδη άδεια').waitFor(); await p.click('[data-act=prev]'); await p.focus('.dates'); await p.keyboard.press('Enter'); await p.locator('[data-act=clearweek]').waitFor();
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
});
