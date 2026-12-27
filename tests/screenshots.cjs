// Εικόνες για το README, με τα αρχικά φαγητά: node run.cjs screenshots
const { open } = require('./page.cjs'), path = require('path');
const act = (p, a, more = '') => p.click(`[data-act=${a}]${more}`), tab = (p, t) => p.click(`[data-tab=${t}]`);
const PLAN = ['lemonato', 'mprizoles', null, 'fakes', 'cacio', 'kagianas', 'tiganito'];
const setup = async p => {
  await p.locator('.day').first().waitFor();
  for (const [i, id] of PLAN.entries()) if (id) {
    await p.locator('[data-act=day]').nth(i).click();
    if (await p.locator('#sheet [data-act=change]').count()) await p.click('#sheet [data-act=change]');
    if (!await p.locator(`[data-act=pick][data-id=${id}]`).count()) for (const c of await p.locator('[data-act=daycat]').evaluateAll(b => b.map(x => x.dataset.c))) { await act(p, 'daycat', `[data-c="${c}"]`); if (await p.locator(`[data-act=pick][data-id=${id}]`).count()) break; }
    await act(p, 'pick', `[data-id=${id}]`);
  }
  await p.locator('[data-act=day]').nth(2).click(); await act(p, 'left');
  await act(p, 'sweets'); await act(p, 'sweet', '[data-id=mpiskotoglyko]');
};
const save = async (p, n) => { await p.evaluate(() => document.activeElement?.blur()); await p.waitForTimeout(9000 * !!await p.locator('#toast.on').count() + 300); await p.screenshot({ path: path.join(__dirname, '../docs/screenshots', n + '.png') }); };
const opts = { locale: 'en-GB', deviceScaleFactor: 2, viewport: { width: 390, height: 800 } };
require('fs').mkdirSync(path.join(__dirname, '../docs/screenshots'), { recursive: true });
(async () => {
  await Promise.all([open('screenshots light', async ({ p }) => {
    await setup(p); await p.evaluate(() => scrollTo(0, 0)); await save(p, 'week');
    await p.locator('[data-act=day]').nth(3).click(); await save(p, 'day'); await act(p, 'alt'); await p.waitForTimeout(300); await save(p, 'similar'); await act(p, 'close');
    await tab(p, 'list'); for (const i of [0, 1, 4]) await p.locator('[data-act=check]').nth(i).click(); await save(p, 'shopping');
    await tab(p, 'meals'); await act(p, 'meal', '[data-id=fakes]'); await p.fill('[name=steps]', 'Σοτάρισε το κρεμμύδι και το σκόρδο.\nΠρόσθεσε τις φακές, το καρότο και νερό.\nΣιγόβρασε μέχρι να μαλακώσουν.\nΣέρβιρε με ξίδι.'); await act(p, 'savecook'); await p.waitForTimeout(200);
    for (const i of [0, 1]) await p.locator('#sheet [data-act=tick]').nth(i).click(); await p.evaluate(() => { document.querySelector('#sheet').scrollTop = 0; }); await save(p, 'cooking');
  }, opts), open('screenshots dark', async ({ p }) => { await setup(p); await tab(p, 'meals'); await save(p, 'meals-dark'); }, { ...opts, colorScheme: 'dark' })]);
})();
