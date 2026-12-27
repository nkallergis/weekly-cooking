// Μαγείρεμα: «Όλα μαζί» και «Βήμα βήμα», με κοινά τσεκ και χρονόμετρα.
const { open } = require('./page.cjs'), assert = require('assert');
open('steps', async ({ p, shot }) => {
  const look = async n => { for (const t of ['light', 'dark']) { await p.evaluate(t => Look.set({ theme: t }), t); await p.waitForTimeout(250); await shot(n + '-' + t); } await p.evaluate(() => Look.set({ theme: 'auto' })); };
  const where = async x => { await p.waitForFunction(x => document.querySelector('#where').textContent === x, x); await p.waitForTimeout(400); }, next = () => p.click('.walk .primary'), ticked = () => p.locator('.steps .item').evaluateAll(a => a.map(x => +(x.getAttribute('aria-pressed') === 'true')).join(''));
  const cook = async () => { await p.click('.today [data-act=cook]'); await p.locator('.flow').waitFor(); };
  await p.evaluate(() => { const k = 'cooking-v1', s = JSON.parse(localStorage.getItem(k)); s.meals.lemonato.steps = 'Ζέστανε τον φούρνο στους 200°\nΆλειψε το κοτόπουλο με λεμόνι, μουστάρδα και ρίγανη, και ανακάτεψε τις πατάτες με το ελαιόλαδο <b>\nΨήσε 50 λεπτά σκεπασμένο\n' + 'Μεγάλο βήμα. '.repeat(45); s.weeks['2026-12-26'] = { days: { 0: { kind: 'meal', meal: 'lemonato', text: 'x' } } }; localStorage.setItem(k, JSON.stringify(s)); });
  await p.reload(); await cook();
  // αρχικά όπως πριν: όλα στην ίδια σελίδα
  assert.equal(await p.locator('.walk').isVisible(), false); assert(await p.locator('.ingr').isVisible() && await p.locator('.steps .item').last().isVisible()); await look('g1');
  // βήμα βήμα: πρώτα τα υλικά, και μόνο η τρέχουσα κάρτα είναι ενεργή
  await p.click('[data-act=cookview][data-v="1"]'); await where('Υλικά'); assert(await p.locator('.walk .icon').isDisabled()); assert.equal(await p.locator('.flow [inert]').count(), 4); await p.locator('.ingr .item').first().click(); await look('g2');
  await next(); await where('Βήμα 1 από 4'); assert.equal(await ticked(), '0000'); await next(); await where('Βήμα 2 από 4'); assert.equal(await ticked(), '1000'); assert.equal(await p.locator('.steps b b').count(), 0); await look('g3');
  // το σύρσιμο δεν τσεκάρει
  await p.locator('.flow').evaluate(f => { f.scrollLeft = 3 * (f.clientWidth + 16); }); await where('Βήμα 3 από 4'); assert.equal(await ticked(), '1000');
  await p.click('.steps > div:nth-child(3) [data-act=timer]'); await p.locator('#timers .timer').waitFor(); await p.waitForTimeout(200); const box = await p.locator('.walk .primary').boundingBox(), bar = await p.locator('#timers').boundingBox(); assert(box.y + box.height <= bar.y + 1); await look('g4');
  // πίσω στο «Όλα μαζί»: ίδια τσεκ, και βλέπεις το βήμα όπου ήσουν
  await p.click('[data-act=cookview][data-v=""]'); assert.equal(await ticked(), '1000'); assert.equal(await p.locator('.flow [inert]').count(), 0); await p.waitForTimeout(150); assert(await p.locator('.steps > div').nth(2).evaluate(x => { const r = x.getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; }));
  // ξανά βήμα βήμα: από το πρώτο που μένει. Μεγάλο κείμενο κυλά μέσα στην κάρτα του
  await p.click('[data-act=cookview][data-v="1"]'); await where('Βήμα 2 από 4'); await next(); await where('Βήμα 3 από 4'); await next(); await where('Βήμα 4 από 4'); assert.equal(await p.locator('.walk .primary').innerText(), 'Έτοιμο!');
  await p.setViewportSize({ width: 320, height: 568 }); await p.waitForTimeout(300); await where('Βήμα 4 από 4'); assert(await p.locator('.steps > div').last().evaluate(x => x.scrollHeight > x.clientHeight && x.scrollWidth <= x.clientWidth)); assert(await p.evaluate(() => document.querySelector('#sheet').scrollWidth <= innerWidth && document.querySelector('.walk').getBoundingClientRect().bottom <= innerHeight)); await shot('g5'); await p.setViewportSize({ width: 412, height: 839 });
  await next(); assert.equal(await p.locator('.sheet').isVisible(), false);
  // θυμάται την προβολή· χωρίς βήματα δεν υπάρχει επιλογή
  await p.reload(); await p.locator('.today').first().waitFor(); await cook(); await where('Υλικά'); await p.click('[data-act=close]');
  await p.click('[data-tab=meals]'); await p.evaluate(() => { const k = 'cooking-v1', s = JSON.parse(localStorage.getItem(k)); s.meals.lemonato.steps = ''; localStorage.setItem(k, JSON.stringify(s)); }); await p.reload(); await p.locator('.today').first().waitFor(); await cook(); assert.equal(await p.locator('[data-act=cookview], .walk, .guide').count(), 0);
});
