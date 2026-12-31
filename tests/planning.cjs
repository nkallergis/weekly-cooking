// Αναζήτηση, αγαπημένα, μετακίνηση, μερίδες ανά μέρα.
const { open, all } = require('./page.cjs'), assert = require('assert');
open('planning', async ({ p, st, shot }) => {
  await p.click('[data-act=fill]');
  const w = '2026-12-26', days = async (k = w) => (await st()).weeks[k].days, dish = d => [d.kind, d.meal, d.text], open = i => p.locator('[data-act=day]').nth(i).click();
  // μερίδες: μόνο εκείνη τη μέρα, και μένουν όταν αλλάζει το φαγητό
  await open(3); await p.click('[data-act=dpor][data-d="1"]'); await p.click('[data-act=dpor][data-d="1"]'); assert.equal((await days())[3].portions, 4); await p.waitForTimeout(250); await shot('p1');
  // αναζήτηση μέσα στη μέρα, σε όλες τις κατηγορίες
  await p.click('[data-act=change]'); await p.fill('[data-find]', 'καρμπον'); assert.equal(await p.locator('#dfound .pick').count(), 1); assert(await p.locator('#dcat').isHidden()); await p.click('#dfound .pick');
  let d = await days(); assert.equal(d[3].meal, 'carbonara'); assert.equal(d[3].portions, 4); await p.getByText('Ζυμαρικά, 4 μερίδες').waitFor();
  // μετακίνηση = ανταλλαγή· οι μερίδες μένουν στη μέρα
  const a = d; await open(3); await p.click('[data-act=move]'); await p.waitForTimeout(250); await shot('p2'); await p.click(`[data-act=moveto][data-w="${w}"][data-i="4"]`);
  d = await days(); assert.deepEqual([dish(d[4]), dish(d[3]), d[3].portions, d[4].portions], [dish(a[3]), dish(a[4]), 4, undefined]);
  await p.click('[data-act=undo]'); d = await days(); assert.deepEqual([dish(d[3]), dish(d[4])], [dish(a[3]), dish(a[4])]);
  // σε κενή μέρα της επόμενης εβδομάδας
  await open(3); await p.click('[data-act=move]'); await p.click('[data-act=moveto][data-w="2027-01-02"][data-i="0"]');
  await p.getByText('Πήγε: Σάβ 2 Ιαν').waitFor(); assert.equal((await days('2027-01-02'))[0].meal, 'carbonara'); assert.equal((await days())[3].kind, ''); assert.equal(await p.locator('.day .unset').count(), 2);
  // αγαπημένο και «όχι ξανά»
  await p.click('[data-tab=meals]'); await p.click('[data-act=meal][data-id=fakes]'); await p.getByText('Αγαπημένο', { exact: true }).click(); await p.waitForTimeout(250); await shot('p3'); await p.click('[data-form=meal] .primary');
  await p.click('[data-act=meal][data-id=fasolada]'); await p.getByText('Όχι ξανά', { exact: true }).click(); await p.click('[data-form=meal] .primary');
  assert.equal((await st()).meals.fakes.like, 1); assert.equal((await st()).meals.fasolada.like, -1);
  // αναζήτηση στα Φαγητά: το πεδίο κρατά το κείμενο όταν ανανεώνεται η οθόνη
  await p.locator('#find').pressSequentially('ΦΑΚ'); assert(await p.locator('#found .pick').count() >= 2); await p.evaluate(() => dispatchEvent(new Event('online')));
  assert.equal(await p.inputValue('#find'), 'ΦΑΚ'); assert.equal(await p.evaluate(() => document.activeElement.id), 'find'); await p.keyboard.type('ο'); assert.equal(await p.locator('#found .pick').count(), 1);
  await p.fill('#find', 'φα'); await p.waitForTimeout(200); await shot('p4');
  await p.fill('#find', 'xyz'); await p.getByText('Δεν βρέθηκε').waitFor();
  // μέρες με λίγο χρόνο: κουμπιά στις ρυθμίσεις, γρήγορα φαγητά στο γέμισμα και στην άλλη πρόταση
  await p.click('[data-tab=week]'); await p.click('[data-act=settings]'); await all(p); const day = i => p.locator('[data-act=busy]').nth(i), press = i => day(i).getAttribute('aria-pressed');
  assert.equal((await st()).settings.main.busy, undefined); assert.equal(await press(1), 'false'); assert(await p.getByRole('button', { name: 'Κυριακή', exact: true }).isVisible());
  await day(0).click(); await day(1).click(); await day(4).click(); await day(4).click(); assert.deepEqual((await st()).settings.main.busy, { 0: true, 1: true, 4: false }); assert.deepEqual([await press(1), await press(4)], ['true', 'false']);
  for (const [theme, width] of [['light', 412], ['dark', 320]]) {
    await p.click(`[data-theme-v=${theme}]`); await p.setViewportSize({ width, height: 800 }); await day(6).evaluate(x => x.scrollIntoView({ block: 'center' })); await p.waitForTimeout(250); await shot('p5-' + theme);
    assert(await p.evaluate(() => document.querySelector('.sheet').scrollWidth <= innerWidth)); for (const r of await p.locator('[data-act=busy]').evaluateAll(x => x.map(e => e.getBoundingClientRect()).map(r => [r.width, r.height]))) assert(r[0] >= 44 && r[1] >= 44, r.join());
  }
  await p.setViewportSize({ width: 412, height: 839 }); await p.click('[data-act=close]'); await p.reload(); await p.click('[data-act=settings]'); await all(p); assert.equal(await press(0), 'true'); await p.click('[data-act=close]');
  const quick = async i => { const s = await st(), m = s.weeks['2027-01-02'].days[i].meal; assert(['pasta', 'wok', 'legumes', 'eggs'].includes(s.meals[m].cat), m); return m; };
  await p.click('[data-act=next]'); await p.click('[data-act=fill]'); let was = await quick(1);
  for (let n = 0; n < 6; n++) { await p.click('[data-act=swap][data-i="1"]'); const now = await quick(1); assert.notEqual(now, was); was = now; }
  await p.click('[data-tab=meals]');
  await p.setViewportSize({ width: 320, height: 640 }); await p.fill('#find', ''); await p.click('[data-act=meal][data-id=fakes]'); assert(await p.evaluate(() => document.querySelector('.sheet').scrollWidth <= innerWidth));
});
