// Site που το AI δεν διαβάζει: παύση μετά από 3 αποτυχίες, ένδειξη στην πηγή, ξανά με μία συνταγή.
const { open, all } = require('./page.cjs'), assert = require('assert');
open('pause', async ({ p, c, st, shot }) => {
  let blocked = true; const asked = [];
  await c.route('https://api.anthropic.com/**', r => {
    const url = r.request().postData().match(/https:\/\/[\w.]*\.pt\/\w+|https:\/\/a\.gr\/\w+/)[0], no = blocked && /\.pt/.test(url); asked.push(url);
    r.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: { stop_reason: 'end_turn', content: [
      { type: 'web_fetch_tool_result', content: no ? { type: 'web_fetch_tool_result_error', error_code: 'url_not_accessible' } : { type: 'web_fetch_result', url } },
      { type: 'text', text: JSON.stringify(no ? { found: false } : { found: true, name: 'Από AI', cat: 'pasta', servings: 2, note: '', ingredients: [{ name: 'ρύζι', qty: 1, unit: 'γρ', aisle: 'Ράφι' }], steps: ['Βράσε'] }) }] } });
  });
  const put = (n0, n1) => p.evaluate(([n0, n1]) => {
    const s = JSON.parse(localStorage.getItem('cooking-v1')), q = JSON.parse(localStorage.getItem('cooking-queue') || '[]'); Object.assign(s.settings.main, { ai: 'claude', aiKeys: { claude: 'sk-ant-api03-' + 'a'.repeat(40) } }); s.sources.pingodoce = { id: 'pingodoce', name: 'Pingo Doce', domain: 'pingodoce.pt', on: true, recipes: [], at: 9 };
    for (let i = n0; i <= n1; i++) { const id = 'p' + i, url = (i % 2 ? 'https://www.pingodoce.pt/' : 'https://blog.pingodoce.pt/') + id; s.meals[id] = { id, name: 'Massa ' + i, cat: 'pasta', note: '', url, ingredients: [] }; q.push({ key: url.replace(/^https:\/\/(www\.)?/, ''), url, id, name: 'Massa ' + i, cat: 'pasta', home: '', tries: 0, bad: false }); }
    localStorage.setItem('cooking-v1', JSON.stringify(s)); localStorage.setItem('cooking-queue', JSON.stringify(q)); }, [n0, n1]);
  const sites = async () => (await st()).settings.main.sites, go = async () => { await p.reload(); await p.locator('.day').first().waitFor(); await p.click('[data-tab=meals]'); };
  await put(1, 5); await go(); await p.getByText('Το Claude δεν διαβάζει το pingodoce.pt').waitFor({ timeout: 15000 });
  await p.waitForTimeout(1500); assert.equal(asked.length, 3); assert.equal((await sites())['claude pingodoce.pt'].length, 3);
  await p.click('#view [data-act=queue]'); await p.locator('#qlist h2', { hasText: 'Σε παύση' }).waitFor(); assert.equal(await p.locator('[data-act=qretry]').count(), 5); assert.equal(await p.locator('[data-act=qagain]').count(), 0); await shot('pause1');
  // «Ξανά»: μόνο μία, και μένει σε παύση
  await p.locator('[data-act=qretry]').last().click(); await p.waitForTimeout(2500); assert.equal(asked.length, 4); assert.equal(await p.locator('[data-act=qretry]').count(), 5);
  await p.click('[data-act=close]'); await p.click('[data-act=settings]'); await all(p); await p.locator('.src', { hasText: 'Το Claude δεν διαβάζει αυτό το site' }).waitFor(); assert.equal(await p.locator('.src .warn').count(), 1); await p.locator('.src .warn').evaluate(x => x.scrollIntoView({ block: 'center' })); await shot('pause2');
  await p.setViewportSize({ width: 320, height: 640 }); assert(await p.evaluate(() => document.querySelector('.sheet').scrollWidth <= 320)); await p.setViewportSize({ width: 412, height: 839 });
  await p.click('[data-act=picksrc]'); await p.locator('details .sw .warn').waitFor({ state: 'attached' }); await p.click('[data-act=close]');
  // μόλις διαβαστεί μία, συνεχίζουν οι υπόλοιπες
  blocked = false; await p.click('#view [data-act=queue]'); await p.locator('[data-act=qretry]').first().click(); await p.waitForFunction(() => JSON.parse(localStorage.getItem('cooking-v1')).settings.main.sites['claude pingodoce.pt'][0] === 'ok', null, { timeout: 8000 });
  assert.equal(await p.locator('#qlist h2', { hasText: 'Σε παύση' }).count(), 0);
  // μετά από επιτυχία, οι αποτυχίες δεν παύουν το site
  blocked = true; await p.evaluate(() => localStorage.removeItem('cooking-queue')); await put(11, 14); await go(); await p.waitForFunction(() => JSON.parse(localStorage.getItem('cooking-queue')).every(x => x.bad), null, { timeout: 20000 }); assert.deepEqual([...new Set(asked.filter(u => /p1\d$/.test(u)))].length, 4); assert.deepEqual((await sites())['claude pingodoce.pt'], ['ok']);
});
