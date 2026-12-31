// Meals: source filter, and deleting the unread ones from both the queue and Meals.
const { open } = require('./page.cjs'), assert = require('assert');
open('filter', async ({ p, st, shot }) => {
  await p.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('cooking-v1')), q = []; s.settings.main.aiKey = 'AIzaSy' + 'x'.repeat(33);
    const add = (id, name, cat, url, x) => { s.meals[id] = { id, name, cat, note: '', url, ingredients: [], ...x }; };
    add('g1', 'Pasta uno', 'pasta', 'https://ricette.giallozafferano.it/uno.html'); add('g2', 'Zuppa due', 'legumes', 'https://ricette.giallozafferano.it/due.html'); add('w1', 'Από άλλο site', 'wok', 'https://www.allo.gr/x');
    for (const id of ['g1', 'g2', 'w1']) q.push({ key: s.meals[id].url.replace(/^https:\/\/(www\.)?/, ''), url: s.meals[id].url, id, name: s.meals[id].name, cat: 'pasta', home: '', tries: 1, bad: true });
    s.weeks['2026-12-26'] = { days: { 3: { kind: 'meal', meal: 'g1', text: 'Pasta uno' } } };
    localStorage.setItem('cooking-v1', JSON.stringify(s)); localStorage.setItem('cooking-queue', JSON.stringify(q));
  });
  await p.reload(); await p.click('[data-tab=meals]'); const cards = () => p.locator('#found .mcard').count(), n0 = await cards();
  await p.locator('.from summary').click(); await shot('filter1'); await p.locator('.from button', { hasText: 'GialloZafferano' }).click(); assert.equal(await cards(), 2); assert.equal(await p.locator('#found h2').count(), 2);
  await p.locator('.from button', { hasText: 'allo.gr' }).click(); assert.equal(await cards(), 3); await shot('filter2'); // several sources together
  // together with category and search, and stays open and selected
  await p.click('.cats [data-c=pasta]'); assert.equal(await cards(), 1); await p.click('.cats [data-c=""]'); await p.fill('#find', 'zuppa'); assert.equal(await cards(), 1); await p.fill('#find', 'φακές'); assert.equal(await cards(), 0); await p.fill('#find', ''); await p.click('[data-tab=week]'); await p.click('[data-tab=meals]'); assert.equal(await cards(), 3); assert(await p.locator('.from').evaluate(x => x.open));
  await p.setViewportSize({ width: 320, height: 640 }); assert(await p.evaluate(() => document.documentElement.scrollWidth <= 320)); await p.setViewportSize({ width: 412, height: 839 });
  // ✕ on the unread ones: keep or delete, with undo
  const queue = () => p.evaluate(() => JSON.parse(localStorage.getItem('cooking-queue')).map(x => x.id));
  await p.click('#view [data-act=queue]'); await p.locator('.q', { hasText: 'Pasta uno' }).locator('[data-act=qask]').click(); await p.getByText('Να σβηστεί και από τα Φαγητά; Στο πρόγραμμα:').waitFor(); await shot('filter3');
  await p.click('[data-act=qdel]'); await p.getByText('Διαγράφηκε: Pasta uno').waitFor(); assert(!(await st()).meals.g1); assert.deepEqual(await queue(), ['g2', 'w1']);
  await p.click('[data-act=undo]'); assert((await st()).meals.g1); assert.equal((await queue()).length, 3); await p.locator('.q', { hasText: 'Pasta uno' }).waitFor();
  await p.locator('.q', { hasText: 'Zuppa due' }).locator('[data-act=qask]').click(); await p.locator('.tidy [data-act=qdrop]').click(); assert((await st()).meals.g2); assert(!(await queue()).includes('g2'));
  await p.click('[data-act=qclear]'); assert.equal((await queue()).length, 2); await p.getByText('Είναι στο πρόγραμμα').waitFor(); await p.click('[data-act=qclear]'); assert.deepEqual(await queue(), []); { const m = (await st()).meals; assert(!m.g1 && !m.w1 && m.g2); }
  // a source that is now empty leaves the filter
  await p.click('#sheet [data-act=close]'); await p.waitForTimeout(100); assert.equal(await p.locator('.from button', { hasText: 'allo.gr' }).count(), 0); assert.equal(await cards(), 1); await p.click('[data-act=fromall]'); assert.equal(await cards(), n0 - 2);
});
