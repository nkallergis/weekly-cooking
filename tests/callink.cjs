// Link από το ημερολόγιο: ?cook=ημερομηνία ανοίγει το μαγείρεμα εκείνης της μέρας.
const { open } = require('./page.cjs'), assert = require('assert');
open('callink', async ({ p, st, shot }) => {
  const U = `http://localhost:${process.env.PORT || 8123}/`, h1 = () => p.locator('#sheet h1').innerText(), at = async d => { await p.goto(U + '?cook=' + d); await p.locator('#view > *').first().waitFor(); };
  const none = async () => { await p.waitForTimeout(200); assert.equal(await p.locator('#sheet[open]').count(), 0); };
  const set = days => p.evaluate(days => { const s = JSON.parse(localStorage.getItem('cooking-v1')); s.weeks = days; s.meals.fakes.steps = 'Βράσε τις φακές για 5 λεπτά και στράγγισέ τες.\nΣόταρε το κρεμμύδι.\nΒάλε νερό και σιγόβρασε 25 λεπτά.\nΣέρβιρε με ξίδι.'; localStorage.setItem('cooking-v1', JSON.stringify(s)); }, days);
  const D = (meal, x) => ({ kind: 'meal', meal, text: meal, ...x }), M = (await st()).meals;
  await set({ '2026-12-26': { days: { 3: D('fakes', { portions: 4 }), 4: { kind: 'free', meal: null, text: 'Έξω' }, 5: { kind: 'left', meal: null, text: '' } } }, '2027-01-02': { days: { 0: D('garides') } } });
  await at('2026-12-29'); assert.equal(await h1(), M.fakes.name); assert.equal(await p.getAttribute('#sheet', 'data-view'), 'cook'); await p.getByText('Για 4 μερίδες').waitFor(); 
  // ανοίγει στα υλικά, και στις δύο προβολές
  const top = () => p.locator('#sheet .ingr h2').first().evaluate(x => x.getBoundingClientRect().top); { const y = await top(); assert(y >= 0 && y < 260, 'υλικά ' + y); } await shot('callink');
  assert.equal(p.url(), U); await p.click('#sheet [data-act=close]'); await none(); await p.reload(); await p.locator('#view > *').first().waitFor(); await none();
  await p.evaluate(() => localStorage.setItem('cooking-view', 'steps')); await at('2026-12-29'); await p.waitForTimeout(150); assert.equal(await p.locator('#where').innerText(), 'Υλικά'); await shot('callink2');
  await p.evaluate(() => localStorage.removeItem('cooking-view')); await p.click('#sheet [data-act=close]');
  // άλλη εβδομάδα, και μέρες χωρίς μαγείρεμα
  await at('2027-01-02'); assert.equal(await h1(), M.garides.name); await p.click('#sheet [data-act=close]'); await p.getByText('2 – 8 Ιαν').first().waitFor().catch(() => {});
  await at('2026-12-30'); assert.equal(await h1(), 'Έξω'); assert.equal(await p.locator('#sheet [data-act=cook]').count(), 0);
  await at('2026-12-28'); await none(); for (const bad of ['', 'x', '2026-02-31', '%3Cb%3E']) { await at(bad); await none(); assert.equal(p.url(), U); }
  // το πρόγραμμα αλλάζει από άλλο κινητό μόλις άνοιξε: δείχνει το καινούργιο. Μετά από άγγιγμα δεν πειράζει τίποτα.
  const other = async meal => p.evaluate(async meal => { const s = JSON.parse(localStorage.getItem('cooking-v1')); s.weeks['2026-12-26'].days[3] = { kind: 'meal', meal, text: meal }; const v = JSON.stringify(s); localStorage.setItem('cooking-v1', v); dispatchEvent(new StorageEvent('storage', { key: 'cooking-v1', newValue: v })); }, meal);
  await at('2026-12-29'); await other('garides'); await p.waitForTimeout(50); assert.equal(await h1(), M.garides.name);
  await p.locator('#sheet [data-act=tick]').first().click(); await other('fakes'); await p.waitForTimeout(50); assert.equal(await h1(), M.garides.name);
  // φαγητό χωρίς βήματα
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('cooking-v1')); s.meals.fakes.steps = ''; localStorage.setItem('cooking-v1', JSON.stringify(s)); }); await at('2026-12-29'); await p.getByText('Δεν έχει βήματα').waitFor();
});
