// Today's card: swiping to alternatives, choosing, swapping with another day, undo, "missing".
const { open } = require('./page.cjs'), assert = require('assert');
open('today', async ({ p, st, shot }) => {
  const W = '2026-12-26', days = async () => (await st()).weeks[W].days, at = () => p.locator('.dots button').evaluateAll(b => b.findIndex(x => x.hasAttribute('aria-current'))), go = async n => { await p.locator('.dots button').nth(n).click(); await p.waitForFunction(n => document.querySelectorAll('.dots button')[n].hasAttribute('aria-current'), n); await p.waitForTimeout(500); };
  const look = async n => { for (const t of ['light', 'dark']) { await p.evaluate(t => Look.set({ theme: t }), t); await p.waitForTimeout(300); await shot(n + '-' + t); } await p.evaluate(() => Look.set({ theme: 'auto' })); };
  // empty day: the question first, suggestions next to it
  assert.equal(await p.locator('.opt').count(), 5); assert.equal(await at(), 0);
  await p.click('[data-act=fill]'); await p.clock.setFixedTime(new Date('2026-12-29T10:00:00+02:00')); await p.reload(); await p.locator('.opt').first().waitFor(); const d0 = await days(); await look('t1');
  // real swipe: doesn't change the plan, and the position stays if the page is redrawn
  const names = await p.locator('.opt .name').allInnerTexts(); await p.locator('.deck').evaluate(d => { d.scrollLeft = d.children[2].offsetLeft - d.children[0].offsetLeft; }); await p.waitForFunction(() => document.querySelectorAll('.dots button')[2].hasAttribute('aria-current'));
  assert.deepEqual(await days(), d0); await p.evaluate(() => dispatchEvent(new Event('online'))); await p.waitForTimeout(150); assert.equal(await at(), 2); assert(await p.locator('.deck').evaluate(d => d.scrollLeft) > 300); assert.deepEqual(await p.locator('.opt .name').allInnerTexts(), names);
  await go(5); assert.equal(await at(), 5); await go(3); await look('t2');
  await p.locator('.opt [data-act=peek]').nth(2).click(); await p.getByText('Μαγειρεύουμε').waitFor(); await p.click('[data-act=close]'); assert.deepEqual(await days(), d0);
  // choosing and undo
  await p.locator('.opt [data-act=eat]').nth(2).click(); await p.getByText('Σήμερα: ' + names[2]).waitFor(); assert.equal((await days())[3].text, names[2]); assert.equal(await at(), 0); await p.click('#toast button'); assert.equal((await days())[3].meal, d0[3].meal);
  // swapping with another day of the week
  await go(1); assert.match(await p.locator('.opt .date').first().innerText(), /Αλλαγή με: Τετάρτη/); await p.locator('.opt [data-act=eat]').first().click(); await p.getByText('Άλλαξαν θέση με: Τετάρτη').waitFor(); let d = await days(); assert.deepEqual([d[3].meal, d[4].meal], [d0[4].meal, d0[3].meal]); await p.click('#toast button'); d = await days(); assert.deepEqual([d[3].meal, d[4].meal], [d0[3].meal, d0[4].meal]);
  // "missing" only after something has been checked in shopping
  assert.equal(await p.locator('.lack').count(), 0); await p.click('[data-tab=list]'); await p.locator('.item').first().click(); await p.click('[data-tab=week]'); assert((await p.locator('.opt .lack').count()) === 5); assert.match(await p.locator('.opt .lack').last().innerText(), /Λείπουν \d+: |Έχετε τα υλικά/); await go(4); await look('t3');
  await p.setViewportSize({ width: 320, height: 640 }); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await shot('t4');
});
