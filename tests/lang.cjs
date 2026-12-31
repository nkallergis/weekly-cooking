// Γλώσσα: επιλογή, όλες οι οθόνες στα αγγλικά, και τα κοινά δεδομένα που μένουν ελληνικά.
const { open, gate, all } = require('./page.cjs'), assert = require('assert');
const act = (p, a, more = '') => p.click(`[data-act=${a}]${more}`).then(() => a === 'settings' ? all(p) : 0), tab = (p, t) => p.click(`[data-tab=${t}]`);
const html = p => p.evaluate(() => document.documentElement.lang), toast = p => p.textContent('#toast span');
const pressed = async p => { await act(p, 'settings'); const v = await p.getAttribute('[data-act=lang][aria-pressed=true]', 'data-v'); return v; };
// Ό,τι βλέπει ή ακούει κάποιος δεν έχει ελληνικά, εκτός από όσα έγραψε χρήστης. Και τίποτα δεν ξεχειλίζει στα 320px.
async function english(p, where, shot) {
  if (shot) { await p.waitForTimeout(250); await shot('en-' + where); }
  const left = await p.evaluate(async () => {
    const { state } = await import('./store.js'), { SOURCES } = await import('./sources.js'), own = new Set(['Ελληνικά']);
    const walk = (v, k) => { if (typeof v === 'string') { if (!['aisle', 'unit', 'cal'].includes(k)) for (const x of [v, ...v.split('\n')]) own.add(x.trim()); } else if (v && typeof v === 'object') for (const j in v) walk(v[j], j); };
    walk({ m: state.meals, s: [state.sources, SOURCES], e: state.extras, w: Object.values(state.weeks).map(w => w.days) });
    const texts = [...document.querySelectorAll('#view, #tabs, #sheet, #toast')].flatMap(r => [r, ...r.querySelectorAll('*')]).flatMap(x => [...[...x.childNodes].filter(n => n.nodeType === 3).map(n => n.data), ...['aria-label', 'placeholder', 'title', 'alt'].map(a => x.getAttribute(a) || '')]);
    const names = [...own].filter(Boolean).sort((a, b) => b.length - a.length);
    return texts.map(s => names.reduce((s, n) => s.split(n).join(''), s)).filter(s => /[\u0370-\u03ff\u1f00-\u1fff]/.test(s));
  });
  assert.deepEqual(left, [], where);
  const size = p.viewportSize(); await p.setViewportSize({ width: 320, height: 640 });
  assert.deepEqual(await p.evaluate(() => [document.documentElement, ...document.querySelectorAll('.sheet, #tabs, #tabs button, .seg button, .cats button, .quick, .act, .cover, .mcard, .day .txt, .strong, .set summary, .primary, .plain')].filter(x => x.offsetParent !== null && x.scrollWidth > x.clientWidth + 1 || x === document.documentElement && x.scrollWidth > 320).map(x => x.className + x.textContent.slice(0, 40))), [], where + ' 320px');
  if (shot && process.env.SMALL) { await p.waitForTimeout(100); await shot('en320-' + where); }
  await p.setViewportSize(size);
}

// Σε δύο μισά, για να χωρά στο χρονικό όριο: node lang.cjs light | dark. Χωρίς όρισμα τρέχουν όλα.
const half = process.argv[2];
(async () => {
  // Χωρίς επιλογή ακολουθεί το κινητό· η ρητή επιλογή υπερισχύει και μένει.
  if (half !== 'dark') await open('lang el', async ({ p }) => {
    assert.equal(await html(p), 'el'); await p.getByText('Αυτή η εβδομάδα').waitFor(); assert.equal(await p.evaluate(() => localStorage.getItem('cooking-lang')), null);
    assert.equal(await pressed(p), 'auto'); await act(p, 'lang', '[data-v=en]');
    // αμέσως: ανοιχτό παράθυρο, σελίδα, καρτέλες, html
    assert.equal(await p.textContent('#sheet h1'), 'Settings'); assert.equal(await p.textContent('#view h1'), 'This week'); assert.match(await p.textContent('#tabs'), /Week\s*Shopping\s*Meals/); assert.equal(await html(p), 'en');
    assert.equal(await p.evaluate(() => document.activeElement.dataset.v), 'en');
    await p.reload(); await p.getByText('This week').waitFor(); assert.equal(await pressed(p), 'en');
    await act(p, 'lang', '[data-v=auto]'); assert.equal(await html(p), 'el'); await p.reload(); await p.getByText('Αυτή η εβδομάδα').waitFor(); assert.equal(await pressed(p), 'auto');
  });
  for (const [locale, want] of [['en-US', 'en'], ['de-AT', 'de'], ['pt-BR', 'pt'], ['sv-SE', 'en'], ['el', 'el']]) if (half !== 'light') await open('lang ' + locale, async ({ p }) => {
    await p.locator('.day').first().waitFor(); assert.equal(await html(p), want); assert.equal(await pressed(p), 'auto');
    const other = want === 'en' ? 'el' : 'en'; await act(p, 'lang', `[data-v=${other}]`); await p.reload(); await p.locator('.day').first().waitFor(); assert.equal(await html(p), other);
  }, { locale });

  // Όλες οι οθόνες, σε φωτεινό και σκούρο
  for (const colorScheme of ['light', 'dark']) if (!half || half === colorScheme) await open('lang en ' + colorScheme, async ({ p, c, st, shot }) => {
    const pic = n => shot(n + (colorScheme === 'dark' ? '-dark' : '')), see = w => english(p, w, pic), day = i => p.locator('[data-act=day]').nth(i).click();
    await p.locator('.day').first().waitFor(); await see('week-empty');
    await act(p, 'fill'); await day(6); await act(p, 'change'); await act(p, 'elsewhere'); await see('pick'); await p.fill('[data-form=free] input', 'Έξω με φίλους'); await p.click('[data-form=free] .primary');
    await day(3); await act(p, 'change'); await act(p, 'pick', '[data-id=fakes]'); await day(3); await act(p, 'dpor', '[data-d="1"]'); await see('day'); await act(p, 'change'); await p.fill('[data-find]', 'zzz'); await see('day-none'); await p.fill('[data-find]', '');
    for (const x of await p.locator('[data-act=daycat]').evaluateAll(b => b.map(y => y.dataset.c))) { await act(p, 'daycat', `[data-c=${x}]`); await english(p, 'day ' + x); }
    await act(p, 'close'); await day(3); await act(p, 'move'); await see('move'); await act(p, 'moveto', '[data-i="4"] >> nth=0'); assert.match(await toast(p), /^Moved to: Wed 30 Dec$/); await see('week'); await act(p, 'undo');
    await day(3); await act(p, 'alt'); await see('similar'); await p.fill('[data-form=found] [name=name]', 'Κάτι'); await p.fill('[data-form=found] [name=url]', 'ftp://x'); await p.click('[data-form=found] .primary'); await see('similar-toast'); await act(p, 'close');
    await day(3); await p.click('#sheet [data-act=cook]'); assert.match(await p.textContent('#sheet'), /For 3 servings/); await see('cook'); await act(p, 'close');
    await day(3); await act(p, 'cleard'); await see('cleared'); await act(p, 'undo');
    await act(p, 'sweets'); await see('sweets'); await act(p, 'sweet', '[data-id=mpiskotoglyko]'); await act(p, 'sweets'); await see('sweets-chosen'); await act(p, 'sweetpick'); await english(p, 'sweetpick'); await act(p, 'close'); await act(p, 'sweets'); await act(p, 'sweet', '[data-id=""]'); await see('no-dessert'); await act(p, 'undo');
    await act(p, 'next'); await act(p, 'next'); await english(p, 'future'); for (let i = 0; i < 3; i++) await act(p, 'prev'); await english(p, 'past'); await act(p, 'next');
    // ψώνια
    await tab(p, 'list'); await p.fill('#extra', 'γάλα'); await p.click('[data-form=extra] button'); await act(p, 'extra'); await act(p, 'check', ' >> nth=0'); await p.evaluate(() => { document.querySelector('.home').open = true; }); await see('list');
    await act(p, 'ranout', ' >> nth=0'); await see('ranout'); await act(p, 'undo'); await act(p, 'clean'); assert.equal(await toast(p), '1 item cleared'); await act(p, 'staples'); await see('staples'); await act(p, 'close');
    // στην κοινοποίηση μεταφράζονται μόνο οι μονάδες
    await p.evaluate(() => { navigator.share = async x => { window.sharedText = x.text; }; }); await act(p, 'share'); const text = await p.evaluate(() => window.sharedText); assert.match(text, /[α-ω] [\d,.]+ g(\n|$)/); assert.doesNotMatch(text, /\d (γρ|τεμ|σκελίδες)/);
    // φαγητά: αποθήκευση στα αγγλικά, ελληνικές τιμές στη βάση
    await tab(p, 'meals'); await see('meals'); await p.fill('#find', 'zzz'); await see('meals-none'); await p.fill('#find', '');
    await act(p, 'show', '[data-c=eggs]'); await english(p, 'eggs'); await act(p, 'show', '[data-c=""]'); await act(p, 'newmeal'); await p.fill('[name=link]', 'x'); await p.click('[data-form=link] .primary'); await see('link-toast');
    await act(p, 'meal', ':not([data-id])'); await see('meal-new'); await p.fill('[name=name]', 'Δοκιμή'); await p.selectOption('[name=cat]', { label: 'Pulses / Soup' });
    await p.fill('.ing .n', 'σκόρδο'); await p.fill('.ing .q', '1.5'); await p.selectOption('.ing .u', { label: 'cloves' }); await p.selectOption('.ing .a', { label: 'Frozen' });
    await p.click('#sheet summary'); await act(p, 'parse'); await see('paste'); await p.fill('#ptext', '400 g ρύζι'); await act(p, 'parse'); assert.match(await toast(p), /^1 ingredient added/); await p.click('[data-form=meal] .primary'); await see('saved');
    await act(p, 'place', ' >> nth=1'); assert.match(await toast(p), /^Added: Sun 27 Dec$/);
    const m = Object.values((await st()).meals).find(x => x.name === 'Δοκιμή'); assert.equal(m.cat, 'legumes');
    assert.deepEqual(m.ingredients, [{ name: 'σκόρδο', qty: 1.5, unit: 'σκελίδες', aisle: 'Κατεψυγμένα' }, { name: 'ρύζι', qty: 200, unit: 'γρ', aisle: 'Ράφι' }]);
    await tab(p, 'meals'); await act(p, 'meal', `[data-id="${m.id}"]`); assert.equal(await p.inputValue('.ing .q >> nth=0'), '1.5'); await act(p, 'delmeal'); assert.equal(await p.textContent('[data-act=delmeal]'), 'It’s in the plan (Sun 27 Dec). Tap again to delete'); await see('meal-edit');
    await p.locator('[data-act=delmeal]').evaluate(x => x.scrollIntoView({ block: 'center' })); await pic('en-meal-edit-end'); await act(p, 'delmeal'); await tab(p, 'week'); await see('week-deleted');
    // ρυθμίσεις
    await act(p, 'settings'); await see('settings'); await p.selectOption('[data-tpl="1"]', { label: 'Leftovers' }); assert.equal((await st()).settings.main.template[1], 'left');
    for (const [n, s] of [['servings', '.tpl >> nth=0'], ['sources', '[data-form=source]'], ['end', '[data-act=choose][data-k=restore]']]) { await p.locator(s).evaluate(x => x.scrollIntoView({ block: 'center' })); await p.waitForTimeout(150); await pic('en-settings-' + n); }
    await p.fill('[name=site]', 'x'); await p.click('[data-form=source] .primary'); assert.match(await toast(p), /^Enter a site/); await p.fill('[name=key]', 'x'); await p.click('[data-form=aikey] .primary'); assert.match(await toast(p), /^That doesn’t/);
    // αντίγραφο: το ίδιο περιεχόμενο σε κάθε γλώσσα, και μεταφρασμένα λάθη
    const [file] = await Promise.all([p.waitForEvent('download'), act(p, 'backup')]), body = require('fs').readFileSync(await file.path(), 'utf8'); assert.match(body, /"aisle": "Μανάβικο"/); assert.doesNotMatch(body, /Fruit & veg|clove/);
    const put = s => p.setInputFiles('[data-file=restore]', { name: 'a.json', mimeType: 'application/json', buffer: Buffer.from(s) });
    await put('{}'); await p.getByText('This file isn’t a Weekly Cooking backup.').waitFor(); await see('restore-error');
    const broken = JSON.parse(body); broken.data.extras.bad = 1; await put(JSON.stringify(broken)); await p.getByText('1 item in the file').waitFor(); await see('restore'); await act(p, 'restore'); await english(p, 'restored');
    // AI (ψεύτικο): αναμονή, λάθος, φωτογραφία
    const aiHeaders = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    const g = gate(); await c.route('https://generativelanguage.googleapis.com/**', async r => { if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: aiHeaders }); await g.wait; r.fulfill({ status: 429, headers: aiHeaders, json: {} }); });
    await act(p, 'settings'); await p.fill('[name=key]', 'AIzaTESTTESTTESTTESTTEST'); await p.click('[data-form=aikey] .primary'); await act(p, 'close'); await tab(p, 'meals'); await act(p, 'newmeal'); await p.fill('[name=link]', 'https://a.gr/x'); await p.click('[data-form=link] .primary');
    await p.getByText('Reading the recipe').waitFor(); await see('reading'); g.go(); await p.getByText('free AI limit').waitFor(); await see('ai-error');
  }, { locale: 'en-US', colorScheme });

  // Σύνδεση και ημερολόγιο, με ψεύτικη βάση και ψεύτικη Google
  if (half !== 'light') await open('lang shared', async ({ p, c, shot }) => {
    await act(p, 'fill'); await p.evaluate(() => localStorage.setItem('demo', localStorage.getItem('cooking-v1')));
    await c.route('**/store.js', r => r.fulfill({ contentType: 'text/javascript', body: `export const house = { email: 'a@example.com', home: 'home', admin: true, invites: true, members: { 'a@example.com': { by: 'a@example.com', at: 1 } }, guests: { 'c@example.com': { by: 'a@example.com', at: 2 } } };
      export const synced = true, state = JSON.parse(localStorage.demo), settings = () => state.settings.main;
      const merge = (a, b) => { for (const k in b) a[k] = b[k] && typeof b[k] === 'object' ? merge(a[k] || {}, b[k]) : b[k]; return a; };
      export const openStore = async cb => { setTimeout(() => cb.onAuth(sessionStorage.who || 'in', 'a@example.com')); return { calendarToken: async () => 'T', login: async () => { throw { code: 'auth/popup-blocked' }; }, set(c, id, d) { state[c][id] = merge(state[c][id] || {}, d); cb.onChange(); } }; };` }));
    const sent = [], h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    await c.route('https://www.googleapis.com/**', r => { const q = r.request(); if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: h }); if (q.method() === 'POST') sent.push(q.postDataJSON().summary); r.fulfill({ headers: h, json: q.url().includes('calendarList') ? { items: [{ id: 'fam', summary: 'Family' }, { id: 'me', summary: 'Me', primary: true }] } : { items: [] } }); });
    await p.reload(); await act(p, 'cal'); await p.locator('[data-act=calpick]').first().waitFor(); await english(p, 'calendars', shot); await act(p, 'calpick', '[data-id=fam]'); await p.getByText('In the calendar ✓').waitFor(); await p.getByText('“Family” is up to date').waitFor(); await english(p, 'calendar-sent', shot);
    assert(sent.every(s => s.startsWith('Food: ')) && sent.some(s => / \(περίσσευμα\)$/.test(s)), 'οι τίτλοι στο ημερολόγιο μένουν ελληνικοί');
    await act(p, 'settings'); await p.locator('[data-form=calprefix]').evaluate(x => x.scrollIntoView({ block: 'center' })); await english(p, 'calendar-prefix', shot); await p.click('[data-form=calprefix] .primary'); assert.match(await toast(p), /^Saved\. Tap/); await p.getByText('Other homes').evaluate(x => x.scrollIntoView({ block: 'center' })); await english(p, 'homes', shot); await p.fill('[data-form=invite][data-k=new] input', 'x'); await p.click('[data-form=invite][data-k=new] button'); assert.equal(await toast(p), 'Enter the full email address.'); await act(p, 'close');
    // ό,τι έστειλε κινητό στα αγγλικά, κινητό στα ελληνικά το βλέπει ήδη σταλμένο
    await act(p, 'settings'); await english(p, 'settings-shared'); await act(p, 'lang', '[data-v=el]'); await act(p, 'close'); await p.getByText('Είναι στο ημερολόγιο ✓').waitFor();
    const sig = v => p.evaluate(async v => { const [L, C, S] = await Promise.all(['./lang.js', './calendar.js', './store.js'].map(x => import(x))); L.setLang(v); const [weekId, week] = Object.entries(S.state.weeks)[0]; return C.signature('fam', C.weekEvents({ week, weekId, meals: S.state.meals })); }, v);
    assert.equal(await sig('en'), await sig('el')); await p.evaluate(() => localStorage.removeItem('cooking-lang'));
    for (const who of ['out', 'denied']) { await p.evaluate(w => { sessionStorage.who = w; }, who); await p.reload(); await p.locator('.login').waitFor(); await english(p, 'login-' + who, shot); }
    await p.evaluate(() => { sessionStorage.who = 'out'; }); await p.reload(); await act(p, 'login'); await p.getByText('blocked the Google window').waitFor();
  }, { locale: 'en-US' });
})();
