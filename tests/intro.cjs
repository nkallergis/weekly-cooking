// Setting up a new home: language, what you don't eat, sources, cards, first week.
const { open } = require('./page.cjs'), assert = require('assert');
(async () => {
  await open('intro', async ({ p, st, shot }) => {
    await p.getByText('Βήμα 1 από 4').waitFor(); await shot('intro1');
    let s = await st(); assert.deepEqual(s.sources, {}); assert.equal(Object.keys(s.meals).length, 48); assert(Object.values(s.meals).every(m => m.steps));
    await p.click('[data-act=por][data-d="1"]'); await p.getByText('Συνέχεια').click(); await p.getByText('Βήμα 2 από 4').waitFor();
    await p.click('[data-k=pork]'); await p.click('[data-k=seafood]'); assert.equal(await p.getAttribute('[data-k=pork]', 'aria-pressed'), 'true');
    await p.click('[data-d="akispetretzikis.com"]'); await p.click('[data-d="argiro.gr"]'); await shot('intro2');
    await p.evaluate(() => { document.querySelector('#sheet').scrollTop = 1e4; }); await shot('intro2b');
    await p.locator('summary', { hasText: 'Italiano' }).click(); await p.click('[data-d="cucchiaio.it"]');
    s = await st(); assert.deepEqual(s.settings.main.avoid, ['pork', 'seafood']); assert.deepEqual(Object.keys(s.sources).sort(), ['akis', 'argiro', 'cucchiaio']); assert(Object.values(s.sources).every(x => x.on && !x.recipes.length));
    await p.getByRole('button', { name: 'Συνέχεια' }).click(); await p.click('[data-act=rightsok]'); await p.locator('.disc').first().waitFor(); await shot('intro3');
    const from = new Set();
    for (let i = 0; i < 24; i++) { const c = p.locator('.disc:not(.ghost)').first(); from.add((await c.innerText()).match(/Άκης|Αργυρώ|Cucchiaio/)?.[0]); assert(!/χοιριν|γαρίδ|maiale|gamber/i.test(await c.innerText())); await p.click(i % 2 ? '[data-act=judge]:not([data-v="1"])' : '[data-act=judge][data-v="1"]'); await p.waitForTimeout(30); }
    assert.equal(from.size, 3); assert.equal(await p.locator('.goal progress').getAttribute('value'), '10');
    await p.click('.goal .primary'); await p.getByText('Κράτησες 12 συνταγές.').waitFor(); await shot('intro4');
    await p.getByRole('button', { name: 'Φτιάξε την εβδομάδα' }).click(); await p.locator('#sheet').waitFor({ state: 'hidden' });
    s = await st(); assert.equal(s.settings.main.intro, 1); assert.equal(s.settings.main.portions, 3); assert.equal(Object.keys(s.meals).length, 60);
    const days = Object.values(Object.values(s.weeks)[0].days); assert(days.length >= 5); await shot('intro5');
    for (const d of days) if (d.meal) assert(!/χοιριν|γαρίδ|μπέικον|καρμπον/i.test(s.meals[d.meal].name), s.meals[d.meal].name);
    await p.reload(); await p.locator('.day').first().waitFor(); await p.waitForTimeout(300); assert.equal(await p.locator('#sheet[open]').count(), 0);
  }, { intro: true });
  await open('intro skip en', async ({ p, st, shot }) => {
    await p.getByText('Step 1 of 4').waitFor(); assert.equal((await st()).settings.main.food, 'el'); // Greek time zone = Greek recipes
    await p.selectOption('[data-food]', 'de'); await p.waitForFunction(() => JSON.parse(localStorage.getItem('cooking-v1')).settings.main.food === 'de'); await p.waitForTimeout(150); assert.equal(await p.inputValue('[data-food]'), 'de');
    assert(/Minuten|Topf|Pfanne/.test(Object.values((await st()).meals).map(m => m.steps).join()));
    await p.getByRole('button', { name: 'Continue' }).click(); assert.equal(await p.locator('#sheet .rows').first().locator('.sw').first().getAttribute('data-d'), 'lecker.de'); await shot('intro-en2');
    await p.keyboard.press('Escape'); await p.locator('[data-act=intro]').waitFor(); assert.equal((await st()).settings.main.intro, 0); await shot('intro-en0'); await p.click('[data-act=intro]');
    await p.getByRole('button', { name: 'Skip' }).click(); assert.equal((await st()).settings.main.intro, 1); assert.equal(await p.locator('.fill[data-act=intro]').count(), 0);
    // Without sources, "Discover" first asks you to choose some.
    await p.click('[data-tab=meals]'); await p.click('[data-act=discover]'); const ok = p.locator('[data-act=rightsok]'); if (await ok.count()) await ok.click(); await p.getByText('Where should recipes come from?').waitFor();
    await p.click('[data-d="lecker.de"]'); await p.locator('#sheet .primary[data-act=discover]').click(); await p.locator('.disc').first().waitFor(); assert(/Lecker/.test(await p.locator('.disc').first().innerText())); await shot('intro-en3');
  }, { intro: true, locale: 'en-US' });
  await open('own site', async ({ p, c, st, shot }) => {
    await c.route('https://api.anthropic.com/**', r => r.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: { stop_reason: 'end_turn', content: [
      { type: 'web_search_tool_result', content: [{ url: 'https://www.oma.de/r/1' }, { url: 'https://www.oma.de/r/2' }] },
      { type: 'text', text: '{"recipes":[{"title":"Κρέπες","url":"https://www.oma.de/r/1","cat":"sweet","quick":true},{"title":"Σούπα","url":"https://www.oma.de/r/2","cat":"legumes"},{"title":"Φανταστική","url":"https://www.oma.de/r/3","cat":"wok"},{"title":"Άλλο site","url":"https://kako.de/r/1","cat":"wok"}]}' }] } }));
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('cooking-v1')); Object.assign(s.settings.main, { ai: 'claude', aiKeys: { claude: 'sk-ant-api03-aaaaaaaaaaaaaaaaaaaaaaaaaaaa' } }); s.sources = {}; localStorage.setItem('cooking-v1', JSON.stringify(s)); }); await p.reload();
    await p.click('[data-tab=meals]'); await p.click('[data-act=discover]'); await p.click('[data-act=rightsok]'); await p.fill('[name=site]', 'oma.de'); await p.click('[data-form=source] .primary');
    await p.locator('[data-act=srcfetch]').click(); await p.getByText('Ήρθαν 2 κάρτες').waitFor(); await shot('intro-own'); const x = Object.values((await st()).sources)[0]; assert.deepEqual(x.recipes.map(r => r.t), ['Κρέπες', 'Σούπα']);
    await p.locator('#sheet .primary[data-act=discover]').click(); await p.locator('.disc').first().waitFor();
  });
})();
