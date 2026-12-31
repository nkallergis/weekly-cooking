// Draws each meal: the dish comes from the category and its contents from the ingredients.
import { greekFor } from './foods.js';
const c = (x, y, r, f, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${more}/>`;
const e = (x, y, rx, ry, f, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${more}/>`;
const r = (x, y, w, h, q, f, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${more}/>`;
const p = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`;
const s = (d, col, w = 3) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const at = (x, y, turn, k, body) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})">${body}</g>`;

// Ingredients, around (0,0), with a radius of about 10
const BITS = {
  shrimp: s('M7 -5A8 8 0 1 0 5 7', '#ff8a5c', 7) + s('M-5 -5l3 3M-8 1l4 0M-4 7l2 -3', '#ffc3a6', 1.8) + p('M5 4l7 1-4 6z', '#ff6b3d'),
  fish: r(-13, -8, 26, 16, 7, '#ff9a76') + s('M-6 -5q4 5 0 10M1 -5q4 5 0 10M7 -4q3 4 0 8', '#ffd2bf', 2),
  chicken: e(3, 0, 11, 8.5, '#d98a3d') + e(1, -2, 7, 4, '#efae62') + r(-15, -2, 9, 4, 2, '#fff3df') + c(-15, -2, 2.6, '#fff3df') + c(-15, 2, 2.6, '#fff3df'),
  sausage: r(-13, -5.500, 26, 11, 5.500, '#b3432f') + s('M-6 -3l2 6M0 -3l2 6M6 -3l2 6', '#e07a5c', 2),
  meat: p('M-10 -5q3 -6 11 -5t9 8q-1 8 -10 8t-10 -5z', '#8f4630') + p('M-6 -4q4 -3 8 -1', 'none', 'stroke="#bf7657" stroke-width="2.500" stroke-linecap="round"'),
  patty: c(0, 0, 10, '#7d4430') + s('M-5 -4l9 9M-1 -7l8 8', '#a9674b', 2),
  bacon: p('M-12 -5q4 -4 8 0t8 0 8 0v9q-4 4 -8 0t-8 0 -8 0z', '#d9503f') + s('M-11 0q4 -4 8 0t8 0 6 0', '#ffd0bd', 2.500),
  egg: p('M-10 1q-2 -9 7 -10t12 6 -4 12 -15 -8z', '#fff') + c(0, 0, 4.800, '#ffb81f'),
  tomato: c(0, 0, 8.500, '#e8402f') + c(0, 0, 6.200, '#ff7058') + s('M0 -5v10M-4.500 -2.500l9 5M-4.500 2.500l9 -5', '#ffd0c2', 1.600),
  lemon: c(0, 0, 8.500, '#ffc91f') + c(0, 0, 6.600, '#fff3b0') + s('M0 -5.500v11M-5 -2.700l10 5.400M-5 2.700l10 -5.400', '#ffc91f', 1.700),
  carrot: c(0, 0, 7, '#ff8a1f') + c(0, 0, 3.600, '#ffb05c'),
  pepper: s('M-7 4A8 8 0 0 1 8 2', '#e63b2e', 5) + s('M-4 9A8 8 0 0 0 9 6', '#ffb81f', 4.500),
  potato: p('M-9 -3l9 -6 9 5v8l-9 5 -9 -5z', '#ffd35c') + p('M-9 -3l9 4 9 -5M0 1v8', 'none', 'stroke="#e5a92e" stroke-width="2" stroke-linejoin="round"'),
  broccoli: r(-3, 2, 6, 9, 2.500, '#a8cf6f') + c(-5, -1, 5.500, '#3f9a4b') + c(5, -1, 5.500, '#3f9a4b') + c(0, -5, 6, '#57b45f'),
  mushroom: r(-3, 0, 6, 9, 2.500, '#fff1dc') + p('M-10 1a10 9 0 0 1 20 0z', '#c99a6b'),
  pumpkin: p('M-10 -5q10 8 20 0 -1 14 -10 14t-10 -14z', '#ff8a1f') + s('M-10 -5q10 8 20 0', '#c65d0a', 2.500),
  pear: p('M0 -10q5 0 5 7 5 3 4 8t-9 5 -9 -5 4 -8q0 -7 5 -7z', '#cfdc58') + e(0, 4, 2, 3, '#8a6a2c') + s('M0 -10l2 -3', '#7a5426', 2),
  cheese: r(-7, -7, 14, 14, 3, '#fff') + r(-7, 2, 14, 5, 2.500, '#e9e2d6'),
  olive: e(0, 0, 6, 5, '#46324f') + e(0, 0, 2, 1.700, '#e8402f'),
  leaf: p('M-9 5q0 -13 17 -12 1 15 -12 14 -4 0 -5 -2z', '#4fae55') + s('M-6 4q5 -6 11 -8', '#c4eab0', 1.700),
  onion: s('M-6 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0', '#c86ba0', 2.500) + c(0, 0, 2.500, '#f3c4de'),
};
const FIND = [
  ['shrimp', /γαρίδ/], ['fish', /σολομ|μπακαλι|ψάρι|τόνος/], ['chicken', /κοτόπουλ|γαλοπούλ/], ['patty', /μπιφτέκ/], ['sausage', /λουκάνικ/], ['bacon', /μπέικον|πανσέτα|αλλαντικ/], ['meat', /μοσχάρι|χοιριν|μπριζόλ|αρν[ίι]|κιμάς/],
  ['pumpkin', /^κολοκύθα/], ['pear', /αχλάδι/], ['lemon', /λεμόνι|λάιμ/], ['broccoli', /μπρόκολο/], ['tomato', /ντοματίνια|^ντομάτ/], ['egg', /αυγ[άόο]/], ['potato', /πατάτ/], ['mushroom', /μανιτάρι/], ['olive', /ελιές/], ['pepper', /πιπεριές|πιπεριά/], ['carrot', /καρότ/],
  ['cheese', /φέτα|τόφου|τυρί|μοτσαρέλα|κασέρι/], ['leaf', /μαϊντανός|σπανάκι|άνηθος|βασιλικός|κρεμμυδάκι|λάχανο|μαρούλι|φασολάκια|σέλινο|σέλερι|πράσο|κολοκυθάκια|δάφνη/], ['onion', /κρεμμύδι/],
];
// Name in another language → its Greek words too, one by one, so the same rules apply.
const words = s => { const g = greekFor(s); return [s.toLowerCase(), ...(g ? g.split(' ') : [])]; };
const names = m => (m?.ingredients || []).flatMap(g => words(g.name));
function bits(m, max, skip = []) {
  const ns = names(m); if (!ns.length && m?.name) ns.push(...m.name.toLowerCase().split(/\s+/), ...words(m.name).slice(1));
  return FIND.filter(([k, re]) => !skip.includes(k) && ns.some(n => re.test(n))).slice(0, max).map(x => x[0]);
}
// Scatters up to 3 kinds over the food; the first comes out larger.
const SPOTS = [[47, 48, -20, 1.350], [74, 72, 25, 1.200], [74, 46, 10, 1.050], [45, 74, -35, 1], [60, 61, 40, .950], [60, 36, 60, .800], [60, 85, 0, .800]];
const scatter = b => b.length ? SPOTS.map(([x, y, a, k], i) => at(x, y, a, k, BITS[b[i % b.length]])).slice(0, b.length === 1 ? 4 : 7).join('') : '';
const has = (m, re) => names(m).some(n => re.test(n)) || words(m?.name || '').some(n => re.test(n));
const sauce = m => has(m, /πέστο|σπανάκι/) ? '#a6c95a' : has(m, /φακές/) ? '#96613c' : has(m, /gochu|kimchi/) ? '#e2562f' : has(m, /ντομάτα|πελτές/) ? '#e9573f' : has(m, /ρεβίθι|φασόλια|μαυρομάτικα/) ? '#efc27a' : '#ffe09a';
const shine = s('M27 50A36 36 0 0 1 48 27', '#ffffff80', 4);
const shade = e(60, 66, 49, 46, '#00000018');
const plate = body => shade + c(60, 60, 48, '#fff') + c(60, 60, 37, '#f3ece6') + body;
const beans = f => [[38, 60], [52, 38], [83, 58], [60, 73], [70, 37], [48, 85], [77, 82], [35, 47], [87, 70]].map(([x, y], i) => e(x, y, 4.500, 3.200, f, `transform="rotate(${i * 47} ${x} ${y})"`)).join('');
const rice = [[36, 60], [45, 38], [84, 55], [56, 70], [70, 34], [42, 84], [78, 83], [88, 68], [58, 50], [63, 90], [34, 72]].map(([x, y], i) => r(x - 4, y - 1.500, 8, 3, 1.500, '#fff', `transform="rotate(${i * 53} ${x} ${y})"`)).join('');

const DRAW = {
  batch: m => e(60, 66, 54, 44, '#00000018') + r(3, 50, 20, 20, 8, '#c9372c') + r(97, 50, 20, 20, 8, '#c9372c') + c(60, 60, 47, '#e8503f') + c(60, 60, 40, '#b52e25') + c(60, 60, 37, sauce(m)) + scatter(bits(m, 3)) + shine,
  pasta: m => plate(c(60, 60, 34, sauce(m)) + [29, 23, 17, 11, 5].map((q, i) => c(60, 60, q, 'none', `stroke="${i % 2 ? '#fff0bd' : '#ffd25a'}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${q * 1.700} ${q * .4}" transform="rotate(${i * 50} 60 60)"`)).join('') + at(9, 9, 0, .850, scatter(bits(m, 3)))),
  wok: m => e(58, 68, 50, 44, '#00000018') + r(88, 14, 34, 11, 5.500, '#6b4a3a', 'transform="rotate(-45 92 28) translate(-4 9)"') + c(56, 62, 46, '#3b3a45') + c(56, 62, 39, '#53525f') + at(-4, 2, 0, 1, c(60, 60, 31, has(m, /ρύζι/) ? '#ffe9b8' : '#ffd66b') + (has(m, /ρύζι/) ? rice : s('M36 52q12 -14 24 0t24 0M34 64q13 -14 26 0t26 0M40 76q10 -12 20 0t20 0', '#fff0bd', 4)) + scatter(bits(m, 3))),
  legumes: m => shade + c(60, 60, 48, '#3f7fc4') + c(60, 60, 42, '#fff') + c(60, 60, 37, sauce(m)) + beans(has(m, /φακές/) ? '#5f3a22' : has(m, /φασόλια|μαυρομάτικα/) ? '#fffaf0' : '#d99a45') + scatter(bits(m, 3)) + shine,
  eggs: m => e(56, 68, 48, 42, '#00000018') + r(88, 52, 34, 13, 6.500, '#e8503f') + c(54, 60, 46, '#3b3a45') + c(54, 60, 39, '#53525f') + p('M24 56q2 -24 28 -26t34 18 -6 32 -34 10 -22 -34z', '#fff') + p('M31 57q2 -17 21 -19t27 14 -5 23 -26 7 -17 -25z', '#ffcf3d') + at(-4, 1, 0, 1, scatter(bits(m, 3, ['egg']))),
  oven: m => r(8, 24, 104, 82, 16, '#00000018') + r(6, 18, 108, 82, 16, '#4b4a57') + r(13, 25, 94, 68, 10, '#6a6977') + ((b => (b.length ? [[34, 45, -15, 1.500], [62, 43, 10, 1.350], [90, 46, 30, 1.200], [32, 75, 20, 1.200], [60, 76, -10, 1.400], [88, 75, 15, 1.300]] : []).map(([x, y, a, k], i) => at(x, y, a, k, BITS[b[i % b.length]])).join(''))(bits(m, 3))),
  pizza: m => shade + c(60, 60, 48, '#d98a3d') + c(60, 60, 41, '#e8503f') + p('M24 52q4 -26 34 -28t37 26 -10 40 -42 4 -19 -42z', '#ffd66b') + scatter([...bits(m, 2), 'tomato', 'leaf'].slice(0, 3)) + s('M60 13V107M19 37l82 47M19 84l82 -47', '#00000022', 2),
  sandwich: () => e(60, 100, 50, 8, '#00000018') + p('M14 44q0 -28 46 -28t46 28v5H14z', '#e39a4a') + [[42, 30], [60, 25], [78, 31], [51, 38], [70, 38]].map(([x, y]) => e(x, y, 3, 2, '#ffe9bd')).join('') + p('M10 50q8 -5 16 0t17 0 17 0 17 0 17 0 16 0v8H10z', '#6fc25b') + r(13, 57, 94, 8, 4, '#e8402f') + p('M13 65h94l-14 8 -10 -4 -12 8 -14 -8H13z', '#ffc93c') + r(13, 73, 94, 11, 5.500, '#8f4630') + p('M14 86h92q0 15 -14 15H28q-14 0 -14 -15z', '#e39a4a'),
  comfort: m => /πίτσα/i.test(m?.name || '') ? DRAW.pizza(m) : /sandwich|bun|σάντουιτς|burger/i.test(m?.name || '') ? DRAW.sandwich() : r(2, 48, 18, 24, 8, '#2f8f8b') + r(100, 48, 18, 24, 8, '#2f8f8b') + shade + c(60, 60, 47, '#3fb0ab') + c(60, 60, 39, has(m, /ντοματ|ντομάτ/) ? '#f0705a' : '#ffc93c') + (has(m, /ρύζι/) ? rice : s('M36 50q12 -13 24 0t24 0M33 62q13 -13 27 0t27 0M38 75q11 -12 22 0t22 0', '#fff0bd', 5)) + scatter(bits(m, 3)) + shine,
  sweet: m => has(m, /μπισκότ|nutella|κουβερτούρα|σοκολάτ/) ? e(60, 101, 50, 8, '#00000018') + r(16, 36, 88, 62, 12, '#fff3df') + [47, 62, 77].map(y => r(16, y, 88, 7, 0, '#c98b4e')).join('') + r(16, 88, 88, 10, 5, '#c98b4e') + p('M14 40q0 -16 16 -16h60q16 0 16 16v8q0 6 -5 6t-5 -6 -5 -4 -5 8 -6 6 -6 -8 -6 -5 -6 5 -6 6 -6 -8 -6 -4 -6 8 -6 6 -6 -9 -6 -3 -5 0z', '#6b3b2a') + c(60, 20, 9, '#e8402f') + s('M60 12q2 -7 9 -8', '#4fae55', 3)
    : shade + [...Array(14)].map((_, i) => c(60 + 41 * Math.cos(i * Math.PI / 7), 60 + 41 * Math.sin(i * Math.PI / 7), 11, '#d98a3d')).join('') + c(60, 60, 41, '#efae62') + c(60, 60, 34, '#ffd35c') + c(48, 50, 9, '#a85c22') + c(74, 58, 7, '#c4752e') + c(56, 74, 8, '#a85c22') + c(68, 41, 4, '#c4752e') + shine,
  left: m => r(12, 26, 100, 78, 18, '#00000018') + r(10, 20, 100, 78, 18, '#fff') + r(17, 27, 86, 64, 12, '#dff1ee') + r(20, 30, 50, 58, 9, m ? sauce(m) : '#ffd66b') + r(74, 30, 26, 27, 8, '#fff7e6') + r(74, 61, 26, 27, 8, '#bfe3a0') + at(37, 46, -15, 1.200, BITS[bits(m, 3)[0] || 'meat']) + at(54, 70, 20, 1.100, BITS[bits(m, 3)[1] || 'potato']) + at(87, 75, 0, .950, BITS.leaf) + at(87, 43, 0, .900, BITS.tomato) + r(2, 50, 12, 18, 5, '#3fb0ab') + r(106, 50, 12, 18, 5, '#3fb0ab'),
  free: () => shade + c(60, 60, 42, '#fff') + c(60, 60, 30, '#f3ece6') + s('M8 32v14q0 7 6 7t6 -7V32M14 32v60', '#4b4a57', 4) + s('M106 92V32q-9 8 -8 28 0 6 8 6', '#4b4a57', 4),
};
export const TONES = ['batch', 'pasta', 'wok', 'legumes', 'eggs', 'oven', 'comfort', 'sweet', 'left', 'free'];
// kind: category, 'left' or 'free' · m: the meal, if there is one
export const art = (kind, m) => `<svg class="art" viewBox="0 0 120 120" aria-hidden="true">${(DRAW[kind] || DRAW.free)(m)}</svg>`;
// The drawing for a category, with typical ingredients.
const TYPICAL = { batch: 'μοσχάρι,πατάτες,καρότο,ντομάτα', pasta: 'ντοματίνια,βασιλικός', wok: 'γαρίδες,πιπεριές,άνηθος', legumes: 'φακές,καρότο,δάφνη', eggs: 'ντοματίνια,άνηθος', oven: 'κοτόπουλο,λεμόνι,μπρόκολο', sweet: 'μπισκότα' };
export const sample = k => art(k, { name: k === 'comfort' ? 'πίτσα' : '', ingredients: (TYPICAL[k] || '').split(',').map(name => ({ name })) });
