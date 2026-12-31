// Κοινό στήσιμο: ένα κινητό σε τοπική λειτουργία, με καθαρά δεδομένα.
const { chromium, devices } = require('playwright'), assert = require('assert');
// opts: ό,τι αλλάζει στο κινητό, π.χ. { locale: 'en-US' }, ή intro: true για ολοκαίνουργιο σπίτι
// Κρατά μια ψεύτικη απάντηση μέχρι να ελέγξουμε την οθόνη αναμονής: const g = gate(); … await g.wait (στο route) … g.go()
exports.gate = () => { const g = {}; g.wait = new Promise(r => { g.go = r; }); return g; };
// Ανοίγει όλες τις ενότητες των Ρυθμίσεων.
exports.all = p => p.evaluate(() => { for (const x of document.querySelectorAll('.set')) x.open = true; });
// Προσπερνά το στήσιμο: σπίτι με τις ελληνικές πηγές.
const ready = exports.ready = async p => {
  await p.locator('.where').waitFor();
  await p.evaluate(async () => { const { bare } = await import('./sources.js'), s = JSON.parse(localStorage.getItem('cooking-v1')); s.settings.main.intro = 1; s.sources = Object.fromEntries(bare().map(x => [x.id, x])); localStorage.setItem('cooking-v1', JSON.stringify(s)); });
  await p.reload();
};
exports.open = async (name, test, opts = {}) => {
  const b = await chromium.launch(); let page;
  try {
    const c = await b.newContext({ ...devices['Pixel 7'], defaultBrowserType: undefined, locale: 'el-GR', timezoneId: 'Europe/Athens', acceptDownloads: true, ...opts });
    await c.route('**/firebase-config.js', r => r.fulfill({ contentType: 'text/javascript', body: 'export default {apiKey:""}' }));
    const p = page = await c.newPage(), errs = []; p.setDefaultTimeout(8000); p.on('pageerror', e => errs.push(e.message));
    await p.clock.setFixedTime(new Date('2026-12-26T10:00:00+02:00'));
    await p.goto(`http://localhost:${process.env.PORT||8123}/`);
    // Τα περισσότερα τεστ θέλουν σπίτι ήδη στημένο, με τις ελληνικές πηγές. Το στήσιμο το ελέγχει το intro.cjs.
    if (!opts.intro) {
      await ready(p);
    }
    await test({ p, c, st: () => p.evaluate(() => JSON.parse(localStorage.getItem('cooking-v1'))), shot: n => p.screenshot({ path: `${__dirname}/shots/${n}.png` }) });
    assert.deepEqual(errs, []); console.log(name + ' ok');
  } catch (e) { await page?.screenshot({ path: `${__dirname}/shots/FAIL-${name.replace(/\W+/g, '-')}.png` }).catch(() => {}); console.error(e); process.exitCode = 1; }
  await b.close();
};
