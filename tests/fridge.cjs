// «Τι έχω στο ψυγείο;» από τα Φαγητά και από την επιλογή φαγητού μιας μέρας.
const { open } = require('./page.cjs'), assert = require('assert');
open('fridge', async ({ p, st, shot }) => {
  const W = '2026-12-26', rows = () => p.locator('#hfound .pick b').allInnerTexts(), look = async n => { for (const t of ['light', 'dark']) { await p.evaluate(t => Look.set({ theme: t }), t); await p.waitForTimeout(250); await shot(n + '-' + t); } await p.evaluate(() => Look.set({ theme: 'auto' })); };
  await p.click('[data-tab=meals]'); await p.click('[data-act=fridge]'); assert.equal((await rows()).length, 0); assert.equal(await p.locator('#sheet .chips button').count(), 9);
  // γραφή και πατήματα μιλάνε για το ίδιο πεδίο
  await p.fill('#have', 'κοτόπουλο, λεμόνι'); assert((await rows()).length > 2); assert.match(await p.locator('#hfound .soft').first().innerText(), /κοτόπουλο.*λεμόνι|κοτόπουλου.*λεμόνι/);
  assert.equal(await p.locator('.chips [data-n="λεμόνι"]').getAttribute('aria-pressed'), 'true'); await p.click('.chips [data-n="λεμόνι"]'); assert.equal(await p.inputValue('#have'), 'κοτόπουλο'); await p.click('.chips [data-n="φέτα"]'); assert.equal(await p.inputValue('#have'), 'κοτόπουλο, φέτα');
  await look('f1'); await p.fill('#have', 'μπάμιες <b>, φέτα'); await p.getByText('Κανένα φαγητό σας δεν έχει: μπάμιες <b>').waitFor();
  await p.setViewportSize({ width: 320, height: 640 }); assert(await p.evaluate(() => document.querySelector('.sheet').scrollWidth <= innerWidth)); await p.setViewportSize({ width: 412, height: 839 });
  // από τα Φαγητά ρωτά μέρα
  const name = (await rows())[0]; await p.locator('#hfound .pick').first().click(); await p.getByText('Θέλεις να μπει στο πρόγραμμα;').waitFor(); await p.locator('[data-act=place]').nth(1).click(); await p.getByText('Μπήκε:').waitFor();
  assert.equal((await st()).weeks[W].days[1].text, name); assert.equal(await p.locator('.sheet').isVisible(), false);
  // από μια μέρα μπαίνει κατευθείαν εκεί, και θυμάται τι έγραψες
  await p.locator('[data-act=day][data-i="4"]').click(); if (!await p.locator('[data-act=fridge]').last().isVisible()) await p.click('[data-act=change]'); await shot('f2'); await p.click('#sheet [data-act=fridge]'); assert.match(await p.inputValue('#have'), /φέτα/); await p.fill('#have', 'αυγά'); const egg = (await rows())[0]; await p.locator('#hfound .pick').first().click(); assert.equal((await st()).weeks[W].days[4].text, egg);
  await p.click('[data-tab=meals]'); await look('f3');
});
