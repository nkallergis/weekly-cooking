// Themes with a background: every text is readable on the palette and on the background, the choice stays, small screen.
const { open, all } = require('./page.cjs'), assert = require('assert'), fs = require('fs'), path = require('path');
open('themes', async ({ p, shot }) => {
  const names = await p.evaluate(() => Object.keys(Look.SKINS)), sw = fs.readFileSync(path.join(__dirname, '../sw.js'), 'utf8'); assert(names.length >= 9);
  await p.click('[data-act=fill]'); const low = [];
  for (const n of names) {
    const plain = await p.evaluate(n => !!Look.SKINS[n].plain, n); assert(plain || sw.includes(`'themes/${n}.svg'`), n + ' λείπει από το sw.js');
    const r = await p.evaluate(async n => {
      Look.set({ theme: n }); const x = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), out = [];
      const lum = c => { const v = [...c].slice(0, 3).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
      const v = (c, at = document.body) => { const d = document.createElement('i'); d.style.color = c.startsWith('--') ? `var(${c})` : c; at.append(d); x.clearRect(0, 0, 1, 1); x.fillStyle = getComputedStyle(d).color; x.fillRect(0, 0, 1, 1); d.remove(); return lum(x.getImageData(0, 0, 1, 1).data); };
      const test = (f, g, a, b) => { const k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); if (k < 4.5) out.push([n, f, g, k.toFixed(2)].join(' ')); };
      const pairs = [['--on', '--accent']]; for (const f of ['--ink', '--soft', '--accent-ink', '--warn']) for (const g of ['--bg', '--card', '--tint']) pairs.push([f, g]); pairs.push(['--soft', '--line']);
      for (const c of ['batch', 'pasta', 'wok', 'legumes', 'eggs', 'oven', 'comfort', 'sweet', 'left', 'free']) { pairs.push(['--deep', n === 'neon' ? `color-mix(in srgb,var(--${c}) 47%,#07060f)` : '--' + c]); if (n === 'neon') pairs.push(['#0a0714', '--' + c]); }
      for (const [f, g] of pairs) { const at = ['--card', '--tint', '--line'].includes(g) ? document.querySelector('.when') : document.body; test(f, g, v(f, at), v(g, at)); }
      const day = document.querySelector('.strong'), cs = getComputedStyle(day); test('strong', 'button', v(cs.color), v(cs.backgroundColor));
      if (!Look.SKINS[n].plain) {
      // the background in small squares: the lightest and the darkest
      const im = new Image(); im.src = `themes/${n}.svg`; await im.decode(); const c = document.createElement('canvas'); c.width = 412; c.height = 915; const y = c.getContext('2d'); y.drawImage(im, 0, 0, 412, 915);
      const all = y.getImageData(0, 0, 412, 915).data, box = []; for (let i = 0; i + 16 <= 915; i += 16) for (let j = 0; j + 16 <= 412; j += 16) { let s = 0; for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) s += lum(all.subarray(((i + a) * 412 + j + b) * 4, ((i + a) * 412 + j + b) * 4 + 3)); box.push(s / 256); }
      for (const f of ['--ink', '--soft', '--accent-ink', '--warn']) for (const [w, l] of [['min', Math.min(...box)], ['max', Math.max(...box)]]) test(f, 'wall ' + w, v(f), l);
      }
      if (v('--bg') !== v(Look.SKINS[n].bg) || v('--card') !== v(Look.SKINS[n].card) || document.querySelector('meta[name=theme-color]').content !== Look.SKINS[n].bg) out.push(n + ' άλλο χρώμα σε theme.js και style.css');
      return out;
    }, n);
    low.push(...r); await p.waitForTimeout(250); await shot('t-' + n);
    await p.click('[data-tab=meals]'); await p.waitForTimeout(150); await shot('t-' + n + '-meals'); await p.click('[data-tab=week]'); await p.locator('.day.today .open').first().click(); await p.locator('.cover').waitFor(); await p.waitForTimeout(150); await shot('t-' + n + '-day'); await p.click('[data-act=close]');
  }
  assert.deepEqual(low, []);
  // plain themes: every visible text against what is really behind it, on the main screens
  const scan = where => p.evaluate(where => {
    const x = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), root = document.querySelector('dialog[open]') || document.body, bad = new Set();
    const rgb = cs => { x.clearRect(0, 0, 1, 1); for (const c of cs) { x.fillStyle = c; x.fillRect(0, 0, 1, 1); } return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3); };
    const lum = c => { const v = c.map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
    for (const e of root.querySelectorAll('*')) {
      if (![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.closest(':disabled,svg,[aria-hidden=true]')) continue;
      const back = []; for (let q = e; q; q = q.parentElement) back.unshift(getComputedStyle(q).backgroundColor);
      const a = lum(rgb(back)), b = lum(rgb([...back, getComputedStyle(e).color])), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); if (k < 4.5) bad.add([where, e.tagName, e.className, e.textContent.trim().slice(0, 25), k.toFixed(2)].join(' '));
    }
    return [...bad];
  }, where);
  const dim = [], plains = await p.evaluate(() => Object.keys(Look.SKINS).filter(n => Look.SKINS[n].plain));
  for (const n of plains) {
    await p.evaluate(n => Look.set({ theme: n }), n); const see = async w => { await p.waitForTimeout(250); dim.push(...await scan(n + ' ' + w)); };
    for (const t of ['list', 'meals', 'week']) { await p.click(`[data-tab=${t}]`); if (t === 'list') await p.locator('[data-act=check][aria-pressed=false]').first().click(); await see(t); }
    await p.locator('[data-act=cook]').first().click(); await see('cook'); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    await p.click('[data-act=settings]'); await all(p); await see('settings'); if (n === 'tomato') { await p.locator('.tpl').nth(3).evaluate(x => x.scrollIntoView({ block: 'center' })); await shot('t-tomato-set'); } await p.click('[data-act=close]');
  }
  // Material: every starting colour in both modes, and the phone's own colours
  const yours = '8ff8b374da9a006c45005233003824cfe9d9364b3ff8fff9ebf3ebdee5de2c322e171d1adbe5ddc0c9c16f7972404943'; assert.equal(yours.length, 96);
  const see = async (w, sel) => { await p.waitForTimeout(120); dim.push(...await scan(w)); };
  await p.evaluate(() => Look.set({ theme: 'material', accent: '' })); assert.equal(await p.evaluate(() => Look.get().accent), 'amber');
  await p.evaluate(y => { location.hash = 'you=' + y; }, yours); await p.waitForFunction(() => Look.get().accent === 'you' && !location.hash);
  assert.equal(await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--a-600')), '#006c45');
  await p.reload(); await p.waitForSelector('[data-act=cook]'); assert.equal(await p.evaluate(() => Look.get().accent), 'you', 'the phone colours stay without the Android link');
  for (const mode of ['light', 'dark']) { await p.emulateMedia({ colorScheme: mode }); await p.waitForFunction(m => document.documentElement.dataset.theme === m, mode);
    for (const accent of ['you', 'amber', 'coral', 'green', 'teal', 'blue', 'plum']) {
      await p.evaluate(accent => Look.set({ theme: 'material', accent }), accent); const w = `material ${mode} ${accent} `;
      for (const t of ['list', 'meals', 'week']) { await p.click(`[data-tab=${t}]`); await see(w + t); if (accent === 'you') await shot(`t-mat-${mode}-${t}`); }
      if (accent === 'you' || accent === 'amber') { await p.locator('[data-act=cook]').first().click(); await see(w + 'cook'); if (accent === 'you') await shot(`t-mat-${mode}-cook`); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
        await p.click('[data-act=settings]'); await all(p); await see(w + 'settings'); await shot(`t-mat-${mode}-set-${accent}`); await p.click('[data-act=close]'); }
    } }
  await p.emulateMedia({ colorScheme: 'light' });
  // the fixed versions don't follow the phone and keep the same colour
  for (const [n, other] of [['light', 'dark'], ['dark', 'light']]) { await p.emulateMedia({ colorScheme: other }); await p.evaluate(n => Look.set({ theme: 'material-' + n, accent: 'you' }), n); await p.waitForTimeout(150);
    assert.deepEqual(await p.evaluate(() => [document.documentElement.dataset.theme, document.documentElement.dataset.skin, Look.get().accent]), [n, 'material', 'you']);
    await p.reload(); await p.waitForSelector('[data-act=cook]'); assert.equal(await p.evaluate(() => document.documentElement.dataset.theme), n);
    await see(`material-${n} week`); await p.click('[data-act=settings]'); await all(p); await see(`material-${n} settings`); await p.locator('[data-theme-v=material-dark]').evaluate(x => x.scrollIntoView({ block: 'center' })); await shot(`t-mat-fixed-${n}`); await p.click('[data-act=close]'); }
  await p.emulateMedia({ colorScheme: 'light' });
  // the wallpaper colour exists only in Material, and unreadable or broken colours are ignored
  await p.evaluate(() => Look.set({ theme: 'material', accent: 'you' })); await p.click('[data-act=settings]'); await all(p); assert(await p.locator('[data-accent-v=you]').isVisible());
  await p.click('[data-theme-v=light]'); assert(!await p.locator('[data-accent-v=you]').isVisible()); assert.equal(await p.evaluate(() => Look.get().accent), 'amber'); assert.equal(await p.evaluate(() => document.documentElement.dataset.skin + document.documentElement.style.getPropertyValue('--a-600')), 'undefined');
  await p.click('[data-theme-v=material]'); assert.equal(await p.evaluate(() => Look.get().accent), 'you'); await p.click('[data-act=close]');
  for (const bad of ['888888'.repeat(16), 'abc']) { await p.evaluate(y => { location.hash = 'you=' + y; }, bad); await p.waitForFunction(() => !location.hash && Look.get().accent === 'amber'); }
  assert.deepEqual(dim, []);
  // nothing chosen: Egg on a light phone, Pepper on a dark one; a colour chosen in Automatic stays, and Automatic again clears it
  const skin = () => p.evaluate(() => document.documentElement.dataset.skin || ''), stored = async o => { await p.evaluate(o => o ? localStorage.setItem('cooking-look', JSON.stringify(o)) : localStorage.removeItem('cooking-look'), o); await p.reload(); return skin(); };
  assert.equal(await stored(), 'egg'); await p.emulateMedia({ colorScheme: 'dark' }); await p.waitForFunction(() => document.documentElement.dataset.skin === 'pepper'); await p.emulateMedia({ colorScheme: 'light' }); await p.waitForFunction(() => document.documentElement.dataset.skin === 'egg');
  assert.equal(await stored({ theme: 'auto', accent: 'amber', v: 2 }), 'egg'); assert.equal(await stored({ theme: 'auto', accent: 'green', v: 2 }), ''); assert.equal(await stored({ theme: 'dark', accent: 'amber', v: 2 }), ''); assert.equal(await stored({ theme: 'retro', accent: 'amber', v: 2 }), 'retro');
  await stored(); await p.click('[data-act=settings]'); await all(p); await p.click('[data-accent-v=green]'); assert.equal(await skin(), ''); await p.click('[data-theme-v=auto]'); assert.equal(await skin(), 'egg'); assert.equal(await p.locator('[data-accent-v][aria-pressed=true]').count(), 0); await p.click('[data-act=close]');
  await p.click('[data-act=settings]'); await all(p); assert(await p.locator('.swatches').isVisible());
  await p.click('[data-theme-v=neon]'); assert.equal(await p.locator('[data-theme-v][aria-pressed=true]').count(), 1); assert(!await p.locator('.swatches').isVisible()); await p.waitForTimeout(200); await shot('t-pick');
  await p.setViewportSize({ width: 320, height: 640 }); assert(await p.evaluate(() => document.querySelector('.sheet').scrollWidth <= 320)); await p.locator('.skins').evaluate(x => x.scrollIntoView()); await shot('t-pick-small');
  await p.reload(); assert.equal(await p.evaluate(() => document.documentElement.dataset.skin + document.documentElement.dataset.theme), 'neondark');
  await p.click('[data-act=settings]'); await all(p); await p.click('[data-theme-v=light]'); assert.equal(await p.evaluate(() => document.documentElement.dataset.skin), undefined); assert(await p.locator('.swatches').isVisible());
});
