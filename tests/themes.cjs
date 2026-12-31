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
      const v = c => { const d = document.createElement('i'); d.style.color = c.startsWith('--') ? `var(${c})` : c; document.body.append(d); x.clearRect(0, 0, 1, 1); x.fillStyle = getComputedStyle(d).color; x.fillRect(0, 0, 1, 1); d.remove(); return lum(x.getImageData(0, 0, 1, 1).data); };
      const test = (f, g, a, b) => { const k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); if (k < 4.5) out.push([n, f, g, k.toFixed(2)].join(' ')); };
      const pairs = [['--on', '--accent']]; for (const f of ['--ink', '--soft', '--accent-ink', '--warn']) for (const g of ['--bg', '--card', '--tint']) pairs.push([f, g]); pairs.push(['--soft', '--line']);
      for (const c of ['batch', 'pasta', 'wok', 'legumes', 'eggs', 'oven', 'comfort', 'sweet', 'left', 'free']) { pairs.push(['--deep', n === 'neon' ? `color-mix(in srgb,var(--${c}) 47%,#07060f)` : '--' + c]); if (n === 'neon') pairs.push(['#0a0714', '--' + c]); }
      for (const [f, g] of pairs) test(f, g, v(f), v(g));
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
