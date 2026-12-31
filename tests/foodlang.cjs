// Home in another language: starter meals, changing the recipe language, AI, and all the main screens in every translation at 320px.
const { open, all } = require('./page.cjs'), assert = require('assert');
const act = (p, a, more = '') => p.click(`[data-act=${a}]${more}`), tab = (p, t) => p.click(`[data-tab=${t}]`);
const zone = { timezoneId: 'America/New_York' };
async function fits(p, where) {
  const bad = await p.evaluate(() => [document.documentElement, ...document.querySelectorAll('.sheet, #tabs, #tabs button, .seg button, .cats button, .quick, .act, .cover, .mcard, .day .txt, .strong, .set summary, .primary, .plain')].filter(x => x.offsetParent !== null && x.scrollWidth > x.clientWidth + 1 || x === document.documentElement && x.scrollWidth > 320).map(x => x.className + ' ' + x.textContent.slice(0, 50)));
  assert.deepEqual(bad, [], where);
}
(async () => {
  for (const [locale, fakes] of [['fr-FR', /lentilles/i], ['de-DE', /linsen/i], ['es-ES', /lentejas/i], ['pt-PT', /lentilhas/i], ['it-IT', /lenticchie/i]]) await open('home ' + locale, async ({ p, st, shot }) => {
    const x = locale.slice(0, 2), see = async n => { await p.waitForTimeout(150); await fits(p, x + ' ' + n); await shot(`${x}-${n}`); };
    await p.locator('.day').first().waitFor(); let s = await st();
    assert.equal(s.settings.main.food, x); assert.match(s.meals.fakes.name, fakes); assert.equal(s.meals.fakes.ingredients[0].aisle, 'Ράφι'); assert.equal(Object.keys(s.meals).length, 48);
    assert.doesNotMatch(await p.textContent('#view'), /[α-ω]/);
    await act(p, 'fill'); await see('week'); await p.locator('[data-act=day]').nth(3).click(); await see('day'); await act(p, 'close');
    await tab(p, 'list'); await see('list'); await tab(p, 'meals'); await see('meals');
    if (await p.locator('[data-act=discover]').count()) { await act(p, 'discover'); await see('rights'); await act(p, 'close'); }
    await act(p, 'settings'); await all(p); await see('settings'); await act(p, 'close');
    await act(p, 'meal', '[data-id=fakes]'); await see('meal'); await act(p, 'close');
  }, { locale, viewport: { width: 320, height: 640 }, ...zone });

  // A Greek home with an English phone stays Greek; the change leaves what we edited alone and can be undone
  await open('home change', async ({ p, st }) => {
    await p.locator('.day').first().waitFor(); assert.equal((await st()).settings.main.food, 'el');
    await p.evaluate(async () => { const v = JSON.parse(localStorage['cooking-v1']); v.meals.fakes.name = 'Οι φακές μας'; delete v.settings.main.food; localStorage['cooking-v1'] = JSON.stringify(v); }); await p.reload(); await p.locator('.day').first().waitFor();
    await act(p, 'settings'); await all(p); assert.equal(await p.inputValue('[data-food]'), 'el'); await p.selectOption('[data-food]', 'en');
    assert.equal(await p.textContent('#toast span'), 'Recipe language: English. 47 starter meals translated.'); assert.equal(await p.inputValue('[data-food]'), 'en');
    let s = await st(); assert.equal(s.meals.fakes.name, 'Οι φακές μας'); assert.equal(s.meals.carbonara.ingredients[0].aisle, 'Ράφι'); assert.equal(s.meals.garides.name, 'Garlic & lemon prawns');
    await act(p, 'undo'); s = await st(); assert.equal(s.settings.main.food, 'el'); assert.equal(s.meals.garides.ingredients[0].name, 'γαρίδες'); await p.waitForTimeout(150); assert.equal(await p.inputValue('[data-food]'), 'el');
  }, { locale: 'en-US' });

  // The AI writes in the home's language
  await open('home ai', async ({ p, c, st }) => {
    const h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }; let asked = '';
    await c.route('https://generativelanguage.googleapis.com/**', r => { if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: h }); asked = r.request().postData(); r.fulfill({ headers: h, json: { candidates: [{ content: { parts: [{ text: JSON.stringify({ found: true, name: 'Zwiebelkuchen', note: '', cat: 'airfryer', servings: 4, ingredients: [{ name: 'Zwiebeln', qty: 4, unit: 'τεμ', aisle: 'Μανάβικο' }], steps: ['20 Minuten backen.'] }) }] } }] } }); });
    await act(p, 'settings'); await p.waitForTimeout(100); await p.evaluate(() => document.querySelectorAll('#sheet details').forEach(d => { d.open = true; }));
    await p.fill('[name=key]', 'AIzaTESTTESTTESTTESTTEST'); await p.click('[data-form=aikey] .primary'); await act(p, 'close');
    await tab(p, 'meals'); await act(p, 'newmeal'); await p.fill('[name=link]', 'https://a.de/x'); await p.click('[data-form=link] .primary'); await p.locator('[data-form=meal] [name=name]').waitFor();
    assert.match(asked, /γερμανικά/); assert.equal(await p.inputValue('[name=name]'), 'Zwiebelkuchen'); assert.equal(await p.inputValue('.ing .n >> nth=0'), 'Zwiebeln');
  }, { locale: 'de-DE', ...zone });
})();
