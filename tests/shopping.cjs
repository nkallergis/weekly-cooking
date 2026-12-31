// Ψώνια: ένα υλικό μία γραμμή, τσεκ ανά μονάδα, όσα έχουμε πάντα σπίτι.
const { open, all } = require('./page.cjs'), assert = require('assert');
open('shopping', async ({ p, st, shot }) => {
  const w = '2026-12-26', g = (name, qty, unit, aisle) => ({ name, qty, unit, aisle }), snap = async n => { await p.waitForTimeout(300); await shot(n); };
  const M = {
    a: [g('λεμόνι', 1, 'τεμ', 'Μανάβικο'), g('Ντομάτες', 3, 'τεμ', 'Μανάβικο'), g('αλεύρι', 200, 'γρ', 'Ράφι'), g('ρίγανη', null, '', 'Ντουλάπι'), g('ελαιόλαδο', 3, 'κ.σ.', 'Ντουλάπι')],
    b: [g('λεμόνια', 2, 'τεμ', 'Μανάβικο'), g('Λεμονι', 50, 'ml', 'Μανάβικο'), g('ντομάτα', 400, 'γρ', 'Μανάβικο'), g('ντομάτα', 2, 'κονσέρβα', 'Ράφι'), g('ελαιόλαδο', null, '', 'Ντουλάπι')],
  };
  // αλλάζει τα αποθηκευμένα δεδομένα και ανοίγει ξανά τα ψώνια
  const load = async f => { const s = await st(); f(s, s.weeks[w] ||= {}); await p.evaluate(x => localStorage.setItem('cooking-v1', JSON.stringify(x)), s); await p.reload(); await p.click('[data-tab=list]'); };
  await p.evaluate(() => { localStorage.shared = ''; });
  await p.addInitScript(() => { navigator.share = async d => { localStorage.shared = d.text; }; });
  await load((s, k) => {
    for (const id in M) s.meals[id] = { id, name: 'Φαγητό ' + id, cat: 'pasta', ingredients: M[id] };
    k.days = { 0: { kind: 'meal', meal: 'a', text: '' }, 1: { kind: 'meal', meal: 'b', text: '' } };
  });
  const row = k => p.locator(`[data-act=check][data-id="${k}"]`), done = k => row(k).getAttribute('aria-pressed'), q = k => row(k).locator('.q').textContent();
  const prog = async t => { await p.locator('.progress .soft', { hasText: new RegExp(`^${t}$`) }).waitFor(); }, week = async () => (await st()).weeks[w];

  // μία γραμμή, μία ποσότητα ανά μονάδα
  assert.equal(await p.locator('[data-act=check]').count(), 3); assert.equal(await q('λεμονι'), '3 τεμ + 50 ml'); assert.equal(await q('ντοματα'), '3 τεμ + 400 γρ + 2 κονσέρβα'); await prog('0 από 3'); await snap('s1');
  // τσεκ και ξετσεκάρισμα σε όλες τις μονάδες
  await row('λεμονι').click(); assert.equal(await done('λεμονι'), 'true'); await prog('1 από 3');
  assert.deepEqual((await week()).checked, { 'λεμονι|τεμ': 3, 'λεμονι|ml': 50 }); await snap('s2');
  await row('λεμονι').click(); assert.equal(await done('λεμονι'), 'false'); assert.deepEqual((await week()).checked, { 'λεμονι|τεμ': false, 'λεμονι|ml': false });
  // μεγαλύτερη ποσότητα μετά το τσεκ: ξαναεμφανίζεται· μικρότερη: μένει
  await row('λεμονι').click();
  await load(s => { s.settings.main.portions = 4; }); assert.equal(await q('λεμονι'), '6 τεμ + 100 ml'); assert.equal(await done('λεμονι'), 'false');
  await load(s => { s.settings.main.portions = 1; }); assert.equal(await done('λεμονι'), 'true');
  // τσεκ από την προηγούμενη έκδοση (όνομα με τόνους)
  await load((s, k) => { s.settings.main.portions = 2; k.checked = { 'αλεύρι|γρ': 200, 'λεμόνια|τεμ': 3 }; });
  assert.equal(await done('αλευρι'), 'true'); assert.equal(await done('λεμονι'), 'false', 'λείπουν τα ml');
  await row('αλευρι').click(); assert.equal(await done('αλευρι'), 'false', 'το παλιό τσεκ δεν επιστρέφει'); await prog('0 από 3');

  // σπίτι: κλειστό στην αρχή, μένει ανοιχτό και κλειστό μετά από ανανέωση της οθόνης
  const home = p.locator('details.home'), sum = home.locator('summary'), isOpen = () => home.evaluate(d => d.open), again = () => p.evaluate(() => dispatchEvent(new Event('online')));
  assert.equal(await isOpen(), false); assert.equal(await sum.textContent(), 'Τα έχετε σπίτι (2)');
  await sum.click(); await p.waitForTimeout(50); await again(); assert.equal(await isOpen(), true); await row('αλευρι').click(); assert.equal(await isOpen(), true);
  await sum.click(); await p.waitForTimeout(50); await row('αλευρι').click(); assert.equal(await isOpen(), false); await sum.click(); await home.evaluate(x => x.scrollIntoView({ block: 'center' })); await snap('s3');
  // «Τελείωσε», αναίρεση, και μετά το πήραμε
  const out = p.locator('[data-act=ranout][data-id="ελαιολαδα"]');
  await out.click(); assert.equal(await q('ελαιολαδα'), '3 κ.σ.'); await prog('0 από 4'); assert.equal(await sum.textContent(), 'Τα έχετε σπίτι (1)'); await snap('s4');
  await p.click('[data-act=undo]'); assert.equal(await row('ελαιολαδα').count(), 0); await prog('0 από 3');
  await out.click(); await row('ελαιολαδα').click(); assert.equal(await done('ελαιολαδα'), 'true'); await prog('1 από 4');

  // διακόπτες: μπαίνει/βγαίνει, μένει μετά το reload, δεν μετράει πουθενά
  const sw = k => p.locator(`[data-act=staple][data-id="${k}"]`), sheetClose = () => p.evaluate(() => document.querySelector('#sheet').close()), count = () => p.locator('#count').textContent();
  const share = async () => { await p.click('[data-act=share]'); return p.evaluate(() => localStorage.shared); };
  assert.equal(await count(), '3'); assert.match(await share(), /αλεύρι 200 γρ/);
  await p.click('[data-act=staples]'); assert.equal(await sw('ελαιολαδα').getAttribute('aria-checked'), 'true'); assert.equal(await sw('αλευρι').getAttribute('aria-checked'), 'false');
  await sw('αλευρι').click(); await sw('ριγανη').click(); assert.equal(await sw('αλευρι').getAttribute('aria-checked'), 'true'); await snap('s5'); await sheetClose();
  for (let i = 0; i < 2; i++) {
    assert.equal(await row('αλευρι').count(), 0); assert.equal(await row('ριγανη').count(), 1); assert.equal(await count(), '3'); await prog('1 από 4');
    const t = await share(); assert(!/αλεύρι|ελαιόλαδο/.test(t), t); assert.match(t, /^λεμόνι 3 τεμ \+ 50 ml$/m); assert.match(t, /^ρίγανη$/m);
    await p.reload(); await p.click('[data-tab=list]');
  }
  await p.click('[data-act=staples]'); await sw('αλευρι').click(); await sw('ριγανη').click(); await sheetClose(); assert.equal(await row('αλευρι').count(), 1); assert.equal(await row('ριγανη').count(), 0); await prog('1 από 4');

  // μικρή οθόνη, φωτεινό και σκούρο
  await p.setViewportSize({ width: 320, height: 640 }); await p.locator('details.home').evaluate(d => { d.open = true; });
  const fits = async (sel, n) => { assert(await p.evaluate(s => { const e = document.querySelector(s); return e.scrollWidth <= e.clientWidth; }, sel), n + ' βγαίνει από την οθόνη'); };
  for (const t of ['light', 'dark']) {
    await p.click('[data-act=settings]'); await all(p); await p.click(`[data-theme-v=${t}]`); await sheetClose();
    await p.evaluate(() => scrollTo(0, 0)); await snap(`s6-${t}`); await fits('html', 'η λίστα');
    // οι κάρτες κρύβουν ό,τι περισσεύει, γι' αυτό μετράμε και κάθε γραμμή
    const bad = await p.evaluate(() => [...document.querySelectorAll('.item')].filter(e => e.scrollWidth > e.clientWidth || e.querySelector('.t').clientWidth < 70).map(e => e.textContent)); assert.deepEqual(bad, [], 'στριμωγμένες γραμμές');
    await p.evaluate(() => scrollTo(0, 1e4)); await snap(`s7-${t}`);
    await p.click('[data-act=staples]'); await snap(`s8-${t}`); await fits('#sheet', 'το παράθυρο'); await sheetClose();
  }
});
