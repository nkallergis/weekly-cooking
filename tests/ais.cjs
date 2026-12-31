// Επιλογή AI: κάθε κλειδί στην εταιρεία του, αλλαγή, δοκιμή ανά πηγή, υπόλοιπο που τελείωσε.
const { open, all } = require('./page.cjs'), assert = require('assert'), X = 'x'.repeat(40);
open('ais', async ({ p, c, st, shot }) => {
  const h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, asked = []; let credit = false;
  const J = JSON.stringify({ found: true, name: 'Φακές', cat: 'legumes', servings: 4, note: '', ingredients: [{ name: 'φακές', qty: 500, unit: 'γρ', aisle: 'Ράφι' }], steps: ['Βράσε'] });
  await c.route(/googleapis|anthropic|openai\.com/, r => { const q = r.request(), who = new URL(q.url()).hostname; if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: h }); const H = q.headers(), b = q.postData(); asked.push([who, H['x-goog-api-key'] || H['x-api-key'] || H.authorization, b]);
    if (credit) return r.fulfill({ status: 400, headers: h, json: { error: { message: 'Your credit balance is too low' } } });
    if (who.includes('anthropic')) return r.fulfill({ headers: h, json: { content: [{ type: 'web_fetch_tool_result', content: { type: /akispetretzikis/.test(b) ? 'web_fetch_tool_result_error' : 'web_fetch_result' } }, { type: 'text', text: J }] } });
    if (who.includes('openai')) return r.abort();
    r.fulfill({ headers: h, json: { candidates: [{ content: { parts: [{ text: J }] } }] } }); });
  const main = async () => (await st()).settings.main, toast = m => p.locator('#toast', { hasText: m }).waitFor(), put = async v => { await p.fill('[name=key]', v); await p.click('[data-form=aikey] .primary'); };
  await p.click('[data-act=settings]'); await all(p); await put('sk-ant-oat01-' + X); await toast('δεν είναι κλειδί API'); assert.equal((await main()).aiKeys, undefined);
  // κλειδί Claude ενώ δείχνει Gemini: πάει στη σωστή θέση
  await put('sk-ant-api03-' + X); await toast('Διαβάζω με Claude'); await p.locator('[data-act=aipick][data-id=claude][aria-pressed=true]').waitFor(); let m = await main(); assert.equal(m.ai, 'claude'); assert(!m.aiKey && m.aiKeys.claude);
  await p.click('[data-act=aitest]'); await p.locator('.q', { hasText: '✓ argiro.gr' }).waitFor(); await p.locator('.q', { hasText: '✗ akispetretzikis.com' }).waitFor(); await p.getByText('Δοκίμασέ το').waitFor(); await p.locator('[data-act=aitest]').scrollIntoViewIfNeeded(); await shot('ai1');
  assert(asked.every(([w, k]) => w === 'api.anthropic.com' && k.startsWith('sk-ant-api'))); assert.equal(Object.values((await st()).meals).filter(x => x.name === 'Φακές').length, 0);
  // χωρίς κλειδί απλώς κοιτάς· με κλειδί αλλάζει
  await p.click('[data-act=aipick][data-id=gemini]'); await p.getByText('Δωρεάν, αλλά').waitFor(); assert.equal((await main()).ai, 'claude'); await put('AIza' + X); await toast('Διαβάζω με Gemini'); assert.equal((await main()).ai, 'gemini'); await p.waitForTimeout(100); await p.click('[data-act=aipick][data-id=claude]'); await p.waitForTimeout(150); m = await main(); assert(m.ai === 'claude' && m.aiKey && m.aiKeys.claude);
  // το ChatGPT κρύβει τα λάθη του
  await put('sk-proj-' + X); await toast('Διαβάζω με ChatGPT'); await p.waitForTimeout(100); await p.click('[data-act=aitest]'); await p.getByText('Συνήθως φταίει λάθος κλειδί').waitFor({ timeout: 15000 }); await shot('ai2');
  // τέλος υπολοίπου: η σειρά σταματά και δεν περνά σε άλλο AI
  await p.click('[data-act=aipick][data-id=claude]'); credit = true; await p.click('[data-act=close]'); await p.click('[data-tab=meals]'); asked.length = 0; await p.click('[data-act=newmeal]'); await p.click('[data-act=paste]'); await p.fill('[name=links]', 'https://a.gr/1 https://a.gr/2'); await p.click('[data-form=links] .primary'); await p.locator('#qlist', { hasText: 'τελείωσε το υπόλοιπο' }).waitFor(); await p.waitForTimeout(1500); assert.equal(asked.length, 1);
  credit = false; await p.click('[data-act=qagain]'); await p.getByText('Διαβάστηκαν όλες.').waitFor({ timeout: 9000 }); assert(asked.every(([w]) => w === 'api.anthropic.com'));
  await p.click('[data-act=close]'); await p.click('[data-act=settings]'); await all(p); await p.click('[data-act=aidrop][data-id=claude]'); await p.waitForTimeout(150); m = await main(); assert(!m.aiKeys.claude && m.aiKeys.openai && m.aiKey);
});
