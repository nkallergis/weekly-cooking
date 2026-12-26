// Κοινό στήσιμο: ένα κινητό σε τοπική λειτουργία, με καθαρά δεδομένα.
const { chromium, devices } = require('playwright'), assert = require('assert');
// opts: ό,τι αλλάζει στο κινητό, π.χ. { locale: 'en-US' }
exports.open = async (name, test, opts = {}) => {
  const b = await chromium.launch();
  try {
    const c = await b.newContext({ ...devices['Pixel 7'], defaultBrowserType: undefined, locale: 'el-GR', timezoneId: 'Europe/Athens', acceptDownloads: true, ...opts });
    await c.route('**/firebase-config.js', r => r.fulfill({ contentType: 'text/javascript', body: 'export default {apiKey:""}' }));
    const p = await c.newPage(), errs = []; p.setDefaultTimeout(8000); p.on('pageerror', e => errs.push(e.message));
    await p.clock.setFixedTime(new Date('2026-12-26T10:00:00+02:00'));
    await p.goto(`http://localhost:${process.env.PORT||8123}/`);
    await test({ p, c, st: () => p.evaluate(() => JSON.parse(localStorage.getItem('cooking-v1'))), shot: n => p.screenshot({ path: `${__dirname}/shots/${n}.png` }) });
    assert.deepEqual(errs, []); console.log(name + ' ok');
  } catch (e) { console.error(e); process.exitCode = 1; }
  await b.close();
};
