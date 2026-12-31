// Separate homes and invitations, on the Firebase emulator. Runs after sync: the first home already has data.
const { chromium, devices } = require('playwright'), { all } = require('./page.cjs'), assert = require('assert');
const U = `http://localhost:${process.env.PORT || 8123}/`, errs = [];
(async () => {
  const b = await chromium.launch();
  const mk = async (who, o = {}) => { const c = await b.newContext({ ...devices['Pixel 7'], defaultBrowserType: undefined, locale: 'el-GR', ...o }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.setDefaultTimeout(8000); await p.goto(`${U}?emu=${who}@example.com`); await p.click('[data-act=login]'); return p; };
  const shot = (p, n) => p.screenshot({ path: `${__dirname}/shots/${n}.png` }), cfg = async p => { await p.click('[data-act=settings]'); await all(p); }, shut = p => p.click('#sheet [data-act=close]');
  const invite = async (p, k, who) => { await p.fill(`[data-form=invite][data-k=${k}] input`, who); await p.click(`[data-form=invite][data-k=${k}] button`); };
  const names = p => p.locator('[data-act=day] .name').allTextContents(), full = p => p.waitForFunction(() => document.querySelectorAll('[data-act=day]').length === 7 && !document.querySelector('[data-act=day] .unset'));
  const [A, B, X] = await Promise.all([mk('a'), mk('b', { locale: 'en-GB', colorScheme: 'dark' }), mk('x')]);
  await X.getByText('Ζήτησε πρόσκληση').waitFor(); await A.locator('.day').first().waitFor(); await B.locator('.day').first().waitFor();
  await cfg(A); await A.locator('.who', { hasText: 'b@example.com' }).waitFor(); assert.equal(await A.locator('.who').count(), 2); assert.equal(await A.locator('[data-act=uninvite]').count(), 0, 'οι διαχειριστές δεν αφαιρούνται');
  // invalid and duplicate
  await invite(A, 'new', 'σκέτο@x'); await A.getByText('Γράψε ολόκληρο').waitFor(); await invite(A, 'ours', 'B@example.com'); await A.getByText('Έχει ήδη πρόσβαση').waitFor();
  // new home: its own data
  const ours = await names(A); await invite(A, 'new', ' X@Example.com '); await A.locator('.who', { hasText: 'x@example.com' }).waitFor(); await A.locator('.who', { hasText: 'x@example.com' }).evaluate(x => x.scrollIntoView({ block: 'center' })); await shot(A, 'h1');
  await X.click('[data-act=again]'); await X.click('[data-act=introend]'); await X.locator('.day').first().waitFor(); assert.equal(await X.locator('[data-act=day] .unset').count(), 7, 'το νέο σπίτι ξεκινά άδειο');
  await X.click('[data-tab=meals]'); await X.waitForFunction(() => document.querySelectorAll('.pick').length === 48); await X.click('[data-tab=week]'); await X.click('[data-act=fill]'); await full(X); assert.deepEqual(await names(A), ours);
  // a member invites only to their own home
  await cfg(X); await X.locator('.who', { hasText: 'Εσύ' }).waitFor(); assert.equal(await X.locator('.who').count(), 1); assert.equal(await X.locator('[data-form=invite][data-k=new]').count(), 0); await invite(X, 'ours', 'e@example.com'); await X.locator('.who', { hasText: 'e@example.com' }).waitFor(); await shot(X, 'h2'); await shut(X);
  const E = await mk('e'); await full(E); assert.deepEqual(await names(E), await names(X));
  await invite(A, 'ours', 'e@example.com'); await A.getByText('Ίσως ανήκει ήδη σε άλλο σπίτι').waitFor();
  // known home without a signal
  await E.evaluate(() => navigator.serviceWorker.ready); await E.waitForTimeout(500); await E.context().setOffline(true); await E.goto(U + '?emu=e@example.com'); await full(E); await E.context().setOffline(false);
  // removal cuts access at once, undo brings everything back
  const theirs = await names(X); await A.click('[data-act=uninvite][data-id="x@example.com"]'); await X.getByText('δεν έχει πρόσβαση').waitFor(); await shot(X, 'h3'); assert.equal(await X.locator('.day').count(), 0); await A.click('[data-act=undo]'); await A.locator('.who', { hasText: 'x@example.com' }).waitFor(); await X.click('[data-act=again]'); await full(X); assert.deepEqual(await names(X), theirs);
  await cfg(B); await B.getByText('Other homes').waitFor(); await B.locator('[data-form=invite][data-k=new]').evaluate(x => x.scrollIntoView({ block: 'center' })); await shot(B, 'h4');
  assert(await B.evaluate(() => document.querySelector('.sheet').scrollWidth <= innerWidth)); assert.deepEqual(errs, []); console.log('homes ok'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
