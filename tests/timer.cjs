// Cooking timers: start, double tap, two together, refresh, ending with a sound, stopping, untrusted text, small screen.
const { open } = require('./page.cjs'), assert = require('assert');
open('timer', async ({ p, c, st, shot }) => {
  // we count sounds, vibrations and screen locks instead of listening to them
  await c.addInitScript(() => {
    window.heard = 0; const start = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (...a) { window.heard++; return start.apply(this, a); };
    window.buzz = 0; navigator.vibrate = () => { window.buzz++; return true; };
    window.locks = 0; Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => { window.locks++; return { released: false, release() { if (!this.released) window.locks--; this.released = true; } }; } } });
  });
  const T0 = Date.parse('2026-12-26T10:00:00+02:00'), at = async s => { await p.clock.setFixedTime(new Date(T0 + s * 1000)); await p.waitForTimeout(650); };
  const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('cooking-timers'))), text = l => p.locator(l).allInnerTexts().then(a => a.map(x => x.replace(/\s+/g, ' ').trim()));
  const btn = n => p.locator('.steps [data-act=timer]').nth(n), left = () => text('.timer b'), heard = () => p.evaluate(() => heard), locks = () => p.evaluate(() => locks);
  const look = async n => { for (const t of ['light', 'dark']) { await p.evaluate(t => Look.set({ theme: t }), t); await p.waitForTimeout(250); await shot(n + '-' + t); } await p.evaluate(() => Look.set({ theme: 'auto' })); };
  const box = l => p.locator(l).boundingBox(), above = async (a, b) => { const x = await box(a), y = await box(b); assert(x.y + x.height <= y.y + 1, `${a} πάνω στο ${b}`); };
  const cook = () => p.click('.today [data-act=cook]');
  await p.evaluate(() => { const k = 'cooking-v1', s = JSON.parse(localStorage.getItem(k));
    Object.assign(s.meals.lemonato, { name: 'Λεμονάτο <b>x</b>', steps: 'Ζέστανε στους 180°\nΣοτάρισε 5 λεπτά, βάλε <img src=x onerror="window.bad=1"> νερό και βράσε 1 ώρα και 15 λεπτά\nΨήσε 50-60 λεπτά\nΆσε το στο ψυγείο 2-3 μέρες' });
    s.weeks['2026-12-26'] = { days: { 0: { kind: 'meal', meal: 'lemonato', text: 'x' } } }; localStorage.setItem(k, JSON.stringify(s)); });
  await p.reload(); await p.locator('.today').first().waitFor(); assert.equal(await p.locator('#timers').isVisible(), false); await cook();

  // one button for each time, outside the step's button
  assert.deepEqual(await text('.steps [data-act=timer]'), ['5 λεπτά', '1 ώρα 15 λεπτά', '50 λεπτά']); assert.equal(await p.locator('button button').count(), 0);
  assert.equal(await btn(0).getAttribute('aria-label'), 'Ξεκίνα χρονόμετρο: 5 λεπτά'); await p.getByText('κράτα την εφαρμογή ανοιχτή').waitFor();
  assert((await p.locator('.steps [data-act=timer]').evaluateAll(a => a.map(x => x.offsetHeight))).every(h => h >= 44));
  // start, without checking off the step; a second tap doesn't create another
  const force = { force: true }; await btn(0).dblclick(force); await btn(0).click(force); assert.equal((await saved()).length, 1); assert.equal((await saved())[0].end, T0 + 300e3);
  assert.equal(await p.locator('.steps [aria-pressed=true]').count(), 0); assert.deepEqual(await left(), ['5:00']); assert.equal((await text('.steps [data-act=timer]'))[0], '5:00'); assert.equal(await btn(0).getAttribute('aria-disabled'), 'true');
  // a second one alongside; the one ending sooner comes first
  await at(60); await btn(2).click(); assert.deepEqual(await left(), ['4:00', '50:00']); assert.match((await text('.timer'))[1], /Ψήσε 50-60 λεπτά/); await look('t1');
  // untrusted text: neither an image nor bold
  assert.match((await text('.timer'))[0], /<img src=x/); assert.equal(await p.locator('#timers img, #timers b b, #timers small b, .steps img').count(), 0); assert.equal(await p.evaluate(() => window.bad), undefined);
  // the sheet's last button and the message aren't hidden
  await p.evaluate(() => { const s = document.querySelector('#sheet'); s.scrollTop = s.scrollHeight; }); await above('#sheet .plain[data-act=meal]', '#timers'); assert.equal(await p.locator('#sheet #timers').count(), 1);
  // they stay outside the sheet too, on every tab, above the tabs
  await p.click('#sheet [data-act=close]'); await p.waitForFunction(() => document.querySelector('#timers').parentElement === document.body); assert.equal(await locks(), 1);
  for (const x of ['list', 'meals', 'week']) { await p.click(`[data-tab=${x}]`); assert(await p.locator('#timers').isVisible()); await above('#timers', '#tabs'); }
  await p.evaluate(() => scrollTo(0, 1e6)); await above('.days', '#timers'); await p.evaluate(() => scrollTo(0, 0)); await look('t2');
  // refresh: counts correctly from the end time, and nothing in the shared data
  await p.clock.setFixedTime(new Date(T0 + 120e3)); await p.reload(); await p.locator('.timer').first().waitFor(); assert.deepEqual(await left(), ['3:00', '49:00']); assert(!JSON.stringify(await st()).includes('"end"'));
  await cook(); assert.equal((await text('.steps [data-act=timer]'))[0], '3:00'); await btn(0).click(force); assert.equal((await saved()).length, 2);
  // stopping, with undo; the message doesn't land on the bar
  await p.locator('[data-act=stoptimer]').nth(1).click(); assert.deepEqual(await left(), ['3:00']); await p.waitForTimeout(300); await above('#toast', '#timers'); await p.click('[data-act=undo]'); assert.deepEqual(await left(), ['3:00', '49:00']);
  // end: a sound that repeats, vibration, one announcement
  assert.equal(await heard(), 0); await at(301); assert.deepEqual(await left(), ['Τέλος!', '45:59']); assert.equal(await p.locator('#timers [role=alert]').count(), 1); assert((await heard()) >= 3); assert((await p.evaluate(() => buzz)) >= 1); await look('t3');
  const h = await heard(); await p.waitForFunction(h => heard > h, h); assert.equal((await text('.steps [data-act=timer]'))[0], '5 λεπτά');
  // stops by itself after a minute, but is still shown
  await at(365); const quiet = await heard(); await p.waitForTimeout(3000); assert.equal(await heard(), quiet); assert.deepEqual(await left(), ['Τέλος!', '44:55']);
  await p.locator('.timer.over button').click(); assert.deepEqual(await left(), ['44:55']); assert.equal((await saved()).length, 1);
  // finished while the page was closed: shown, doesn't ring; forgotten after many hours
  await p.clock.setFixedTime(new Date(T0 + 2 * 3600e3)); await p.reload(); await p.locator('.timer.over').waitFor(); await p.click('[data-tab=meals]'); await p.waitForTimeout(1200); assert.equal(await heard(), 0); assert.equal(await locks(), 0);
  await p.clock.setFixedTime(new Date(T0 + 12 * 3600e3)); await p.reload(); await p.locator('.day').first().waitFor(); assert.equal(await p.locator('.timer').count(), 0); assert.equal(await p.locator('#timers').isVisible(), false);
  // 320px, with three together: nothing overflows
  await p.setViewportSize({ width: 320, height: 640 }); await cook(); for (const n of [0, 1, 2]) await btn(n).click(); await p.clock.setFixedTime(new Date(T0 + 12 * 3600e3 + 301e3)); await p.waitForTimeout(700);
  const fits = () => p.evaluate(() => [document.documentElement, ...document.querySelectorAll('.sheet, #sheet, #timers, .timer, .times, .times button')].filter(x => x.offsetParent !== null && x.scrollWidth > x.clientWidth + 1).map(x => x.id || x.className));
  assert.equal(await p.locator('.timer').count(), 3); assert.deepEqual(await fits(), []); assert((await p.locator('#timers button').evaluateAll(a => a.map(x => [x.offsetWidth, x.offsetHeight]))).flat().every(v => v >= 44)); await p.locator('.times').last().evaluate(x => x.scrollIntoView({ block: 'center' })); await shot('t4');
  await p.click('#sheet [data-act=close]'); await p.waitForTimeout(200); assert.deepEqual(await fits(), []); await above('#timers', '#tabs'); await shot('t5');
  // altered or broken stored data doesn't crash the app
  await p.evaluate(() => localStorage.setItem('cooking-timers', '[{"id":1},null')); await p.reload(); await p.locator('.day').first().waitFor(); assert.equal(await p.locator('.timer').count(), 0);
});
