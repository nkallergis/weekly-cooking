// Αναίρεση διαγραφών, προειδοποίηση για προγραμματισμένο φαγητό, «βάλε το σε μέρα».
const { open, all } = require('./page.cjs'), assert = require('assert');
open('safety', async ({ p, st, shot }) => {
  await p.click('[data-act=fill]');
  const w = Object.keys((await st()).weeks)[0], day = async i => (await st()).weeks[w].days[i];
  // άδειασμα μέρας και αναίρεση
  const before = await day(3);
  await p.locator('[data-act=day]').nth(3).click(); await p.click('[data-act=cleard]'); assert.equal((await day(3)).kind, '');
  await p.click('[data-act=undo]'); assert.deepEqual(await day(3), { ...before, portions: null });
  // διαγραφή προγραμματισμένου: προειδοποιεί, δείχνει το κενό, επανέρχεται ολόκληρο
  const id = before.meal, meal = (await st()).meals[id];
  await p.click('[data-tab=meals]'); await p.click(`[data-act=meal][data-id="${id}"]`); await p.click('[data-act=delmeal]');
  assert.match(await p.textContent('[data-act=delmeal]'), /Είναι στο πρόγραμμα \(Τρί/); await p.locator('[data-act=delmeal]').evaluate(x => x.scrollIntoView({ block: 'center' })); await shot('u1');
  await p.click('[data-act=delmeal]'); assert(!(await st()).meals[id]);
  await p.click('[data-tab=week]'); await p.getByText('Διαγράφηκε, τα υλικά του').waitFor(); await p.waitForTimeout(250); await shot('u2');
  await p.click('[data-act=undo]'); assert.deepEqual((await st()).meals[id], meal);
  // «Σβήσε όσα πήραμε»
  await p.click('[data-tab=list]'); await p.fill('#extra', 'γάλα'); await p.click('[data-form=extra] button'); await p.click('[data-act=extra]'); await p.click('[data-act=clean]');
  assert.deepEqual((await st()).extras, {}); await p.click('[data-act=undo]'); assert.equal(Object.values((await st()).extras)[0].name, 'γάλα');
  // νέο φαγητό → κατευθείαν σε μέρα της επόμενης εβδομάδας, και αναίρεση
  await p.click('[data-tab=meals]'); await p.click('[data-act=newmeal]'); await p.click('[data-act=meal]:not([data-id])'); await p.fill('[name=name]', 'Δοκιμή'); await p.click('[data-form=meal] .primary');
  await p.waitForTimeout(250); await shot('u3'); await p.locator('[data-act=place]').last().click();
  await p.locator('#view h1', { hasText: 'Επόμενη εβδομάδα' }).waitFor(); assert.match(await p.locator('.day .name').nth(6).textContent(), /Δοκιμή/);
  await p.click('[data-act=undo]'); assert.equal(await p.getByText('Δοκιμή', { exact: true }).count(), 0);
  // το μήνυμα φαίνεται και πατιέται πάνω από ανοιχτό παράθυρο
  await p.click('[data-act=settings]'); await all(p); await p.locator('[data-act=srcdel]').first().click(); await p.click('[data-act=undo]'); await p.waitForFunction(() => document.querySelectorAll('.src').length === 3);
});
