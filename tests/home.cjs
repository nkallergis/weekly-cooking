// Αρχική στη μέση της εβδομάδας, σχέδια φαγητών, κλειστές ενότητες, φίλτρο κατηγορίας, αντιθέσεις.
const { open } = require('./page.cjs'), assert = require('assert');
open('home', async ({ p, st, shot }) => {
  await p.click('[data-act=fill]'); await p.clock.setFixedTime(new Date('2026-12-29T10:00:00+02:00')); await p.reload(); await p.locator('.day').first().waitFor();
  const w = '2026-12-26', days = async () => (await st()).weeks[w].days, order = () => p.locator('[data-act=day]').evaluateAll(b => b.map(x => +x.dataset.i));
  // πρώτα η Τρίτη, μετά οι επόμενες, και όσες πέρασαν κλειστές στο τέλος
  assert.deepEqual(await order(), [3, 4, 5, 6, 0, 1, 2]); assert.equal(await p.locator('.today').count(), 1); assert.match(await p.textContent('.today .date'), /Σήμερα, Τρίτη/);
  assert.equal(await p.locator('.past [data-act=day]').first().isVisible(), false); await p.click('.past summary'); await p.waitForTimeout(50); await p.evaluate(() => dispatchEvent(new Event('online'))); assert(await p.locator('.past [data-act=day]').first().isVisible());
  // άλλη πρόταση και μαγείρεμα κατευθείαν από τη σημερινή κάρτα
  const before = (await days())[3].meal; await p.click('.today [data-act=swap]'); assert.notEqual((await days())[3].meal, before);
  await p.click('.today [data-act=cook]'); await p.getByText('Μαγειρεύουμε').waitFor(); await p.click('[data-act=close]');
  // αδειάζω τη σημερινή: ρωτά τι θα φάμε, και τη γεμίζω με κάτι άλλο
  await p.locator('.today [data-act=day]').click(); await p.click('[data-act=cleard]'); await p.getByText('Τι θα φάμε σήμερα;').waitFor(); await p.waitForTimeout(250); await shot('m1');
  await p.click('.today .strong'); assert.equal(await p.locator('[data-form=free]').isVisible(), false); await p.click('[data-act=elsewhere]'); await p.keyboard.type('Έξω'); await p.keyboard.press('Enter'); assert.equal((await days())[3].text, 'Έξω');
  await p.locator('.today [data-act=day]').click(); assert.equal(await p.locator('#sheet [data-act=cook], #sheet [data-act=alt], #sheet [data-act=dpor]').count(), 0); await p.click('[data-act=change]'); assert.equal(await p.inputValue('[name=text]'), 'Έξω'); await p.click('#sheet [data-act=left]'); assert.equal((await days())[3].kind, 'left');
  // άλλες εβδομάδες δεν έχουν «σήμερα»
  await p.click('[data-act=next]'); assert.equal(await p.locator('.today, .past').count(), 0); assert.deepEqual(await order(), [0, 1, 2, 3, 4, 5, 6]); await p.click('[data-act=prev]');
  // κάθε αρχικό φαγητό έχει ακέραιο σχέδιο
  await p.click('[data-tab=meals]'); assert.deepEqual(await p.locator('.mcard .art').evaluateAll(a => a.map(x => x.outerHTML).filter(h => /undefined|NaN/.test(h))), []); assert.equal(await p.locator('.mcard .art').count(), 48);
  await p.click('.cats [data-c=eggs]'); const eggs = await p.locator('.mcard').count(); assert(eggs > 3 && eggs < 10); assert.equal(await p.locator('#found h2').count(), 1); await p.click('.cats [data-c=""]'); assert.equal(await p.locator('.mcard').count(), 48);
  // ρυθμίσεις: κλειστές στην αρχή, μένουν όπως τις άφησες
  await p.click('[data-act=settings]'); assert.equal(await p.locator('.set[open]').count(), 0); await p.click('.set[data-k=por] summary'); await p.waitForTimeout(50); await p.click('[data-act=close]'); await p.click('[data-act=settings]'); assert.deepEqual(await p.locator('.set[open]').evaluateAll(a => a.map(x => x.dataset.k)), ['por']);
  // σκούρα γράμματα πάνω σε κάθε χρώμα κατηγορίας
  const low = await p.evaluate(() => { const x = document.createElement('canvas').getContext('2d'), v = n => { x.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(n); x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3).map(c => (c /= 255) <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((s, c, i) => s + c * [.2126, .7152, .0722][i], 0); };
    return ['batch', 'pasta', 'wok', 'legumes', 'eggs', 'oven', 'comfort', 'sweet', 'left', 'free'].filter(c => (v('--' + c) + .05) / (v('--deep') + .05) < 4.5); }); assert.deepEqual(low, []);
});
