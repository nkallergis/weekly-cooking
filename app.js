import { CATS, DAY_CATS, CAT_TIME, AISLES, UNITS, knownFoods, retell, stepsIn } from './seed.js';
import * as L from './logic.js';
import * as A from './alternatives.js';
import * as C from './calendar.js';
import * as R from './ai.js';
import * as B from './backup.js';
import * as D from './today.js';
import * as F from './discover.js';
import { fridge, common, parseHave } from './fridge.js';
import { VERSION, APK } from './version.js';
import { t, tn, unitText, setLang, langChoice, lang, locale, LANGS } from './lang.js';
import { FOOD_LANGS, foodOf } from './foods.js';
import { PLACES, placeOf, readyList, pending, load } from './sources.js';
import { AVOID, avoided, menuFor, cleanAvoid } from './avoid.js';
import { parseTimes, countdown, readTimers } from './timer.js';
import { art, sample, TONES } from './art.js';
import { openStore, state, settings, synced, house } from './store.js';

const $ = (s, r = document) => r.querySelector(s);
const view = $('#view'), sheet = $('#sheet');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const DAYS = () => [t('Σάββατο'), t('Κυριακή'), t('Δευτέρα'), t('Τρίτη'), t('Τετάρτη'), t('Πέμπτη'), t('Παρασκευή')];
const SHORT = () => [t('Σάβ'), t('Κυρ'), t('Δευ'), t('Τρί'), t('Τετ'), t('Πέμ'), t('Παρ')];
const fmt = s => L.fromIso(s).toLocaleDateString(locale, { day: 'numeric', month: 'short' });
const num = q => q ? q.toLocaleString(locale, { maximumFractionDigits: 1 }) : '';
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  fridge: svg('<rect x="6" y="3" width="12" height="18" rx="3"/><path d="M6 10h12M9 6v1.5M9 13v3"/>'),
  prev: svg('<path d="M15 5l-7 7 7 7"/>'), next: svg('<path d="M9 5l7 7-7 7"/>'),
  swap: svg('<path d="M4 11a8 8 0 0 1 14-5l2 2M20 4v4h-4M20 13a8 8 0 0 1-14 5l-2-2M4 20v-4h4"/>'),
  gear: svg('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>'),
  x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'), move: svg('<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>'), bin: svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  like: svg('<path d="M12 4l2 5 5 1-4 3.500 1.500 5.500-4.500-3-4.500 3L9 13.500 5 10l5-1z"/>'), pen: svg('<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>'), photo: svg('<path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13" r="3.500"/>'),
  look: svg('<path d="M12 4a8 8 0 1 0 0 16c2 0 1-2 1-3s1-2 3-2h1c2 0 3-1 3-3 0-4-4-8-8-8z"/><path d="M8 11h.01M12 8h.01M16 11h.01"/>'), plate: svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/>'), week: svg('<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>'),
  book: svg('<path d="M12 7c-2-2-5-2-8-2v13c3 0 6 0 8 2 2-2 5-2 8-2V5c-3 0-6 0-8 2zM12 7v13"/>'), spark: svg('<path d="M12 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>'), save: svg('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'), house: svg('<path d="M4 11l8-7 8 7v9H4zM10 20v-6h4v6"/>'),
};
const link = svg('<path d="M13 5h6v6M19 5l-8 8M10 6H6a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4"/>');
const heart = () => `<svg class="heart" viewBox="0 0 24 24" role="img" aria-label="${t('Αγαπημένο')}"><path d="M12 20C5 15 3 11.500 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500c0 3-2 6.500-9 11.500z"/></svg>`;
const liked = m => m?.like > 0 ? heart() : '';
const recipe = m => L.safeUrl(m?.url) ? `<a class="recipe" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">${link}${t('Άνοιξε τη συνταγή')}</a>` : '';
const MIX = () => t('Air Fryer ή Comfort');
const tone = c => `--c:var(--${TONES.includes(c) ? c : 'free'})`;
const tile = (c, m) => `<span class="tile" style="${tone(c)}">${art(c, m)}</span>`;
let store, auth = null, email = '', tab = 'week', weekId = L.weekOf(new Date()), syncError = '';

let toastT;
// While a sheet is open, everything outside it is hidden and can't be tapped, so the message goes inside.
const T = $('#toast'), TB = $('#timers'), placeToast = () => { const at = sheet.open ? sheet : document.body; if (TB.parentElement !== at) at.append(TB); at.append(T); };
let undoFn = null;
function toast(msg, ms = 3500, undo = null, label = t('Αναίρεση')) {
  undoFn = undo; T.innerHTML = `<span>${esc(msg)}</span>${undo ? `<button data-act="undo">${label}</button>` : ''}`;
  placeToast(); T.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(hideToast, undo ? Math.max(ms, 8000) : ms);
}
function hideToast() { T.classList.remove('on'); undoFn = null; }
// The close event comes a little later: the next sheet may already be open by then.
sheet.addEventListener('close', () => { if (sheet.open) return; placeToast(); reading++; delete sheet.dataset.view; awake(); });

const week = () => state.weeks[weekId];
const setDay = (i, d, wk = weekId) => store.set('weeks', wk, { days: { [i]: d } });
const EMPTY = { kind: '', meal: null, text: '' };

/* ---------- Week ---------- */
function weekBar(title) {
  const now = L.weekOf(new Date());
  const rel = weekId === now ? t('Αυτή η εβδομάδα') : weekId === L.addDays(now, 7) ? t('Επόμενη εβδομάδα') : weekId < now ? t('Παλιότερη εβδομάδα') : t('Μελλοντική εβδομάδα');
  return `<header class="bar"><div><h1>${title || rel}</h1></div><button class="icon" data-act="settings" aria-label="${t('Ρυθμίσεις')}">${I.gear}</button></header>
    <div class="when"><button class="icon" data-act="prev" aria-label="${t('Προηγούμενη εβδομάδα')}">${I.prev}</button><button class="dates" data-act="weekhint" aria-haspopup="dialog">${fmt(weekId)} – ${fmt(L.addDays(weekId, 6))}</button><button class="icon" data-act="next" aria-label="${t('Επόμενη εβδομάδα')}">${I.next}</button></div>`;
}
function status() {
  if (syncError) return `<p class="soft danger" style="margin-bottom:12px">${esc(t('Πρόβλημα συγχρονισμού ({code}).', { code: syncError }))}</p>`;
  if (synced && !navigator.onLine) return `<p class="soft" style="margin-bottom:12px">${t('Χωρίς σύνδεση. Οι αλλαγές θα σταλούν μόλις επανέλθει.')}</p>`;
  return '';
}
// What a day shows: name, detail, the dish to draw and the meal.
function dayInfo(i) {
  const w = week(), d = w?.days?.[i], own = d?.portions, tpl = settings().template[i];
  let name, sub, kind, m = null, swap = false, warn = '';
  if (d?.kind === 'meal') {
    m = state.meals[d.meal]; const n = L.daysCovered(w, i, state.meals);
    name = esc(m?.name || d.text) + liked(m); kind = m?.cat; swap = !!m || !!CATS[tpl] || tpl === 'mix';
    sub = m ? t(CATS[m.cat]) + (n > 1 ? ', ' + t('για {n} μέρες', { n }) : '') : `<span class="gone">${t('Διαγράφηκε, τα υλικά του δεν είναι στα ψώνια')}</span>`;
    if (m && !m.ingredients?.length) warn = t('λείπουν τα υλικά');
  } else if (d?.kind === 'left') {
    const src = L.leftoverSource(w, i, state.meals);
    name = t('Περίσσευμα'); kind = 'left'; m = src < 0 ? null : state.meals[w.days[src].meal];
    sub = m ? esc(m.name) : t('Δεν υπάρχει μαγειρευτό πιο πριν');
  } else if (d?.kind === 'free') { name = esc(d.text); sub = t('Εκτός λίστας'); kind = 'free'; }
  else { name = `<span class="unset">${t('Διάλεξε φαγητό')}</span>`; sub = L.isBusy(settings().busy, settings().template, i) && !L.QUICK.includes(tpl) ? t('Γρήγορο φαγητό') : tpl === 'left' ? t('Περίσσευμα') : CATS[tpl] ? t(CATS[tpl]) : (tpl === 'mix' ? MIX() : t('Ελεύθερη μέρα')); kind = 'free'; swap = !!CATS[tpl] || tpl === 'mix'; }
  if (warn) sub += ', ' + warn;
  if (own && (d.kind === 'meal' || d.kind === 'left')) sub += ', ' + tn(own, '1 μερίδα', '{n} μερίδες');
  return { d, name, sub, kind, m, swap, more: !!(warn || own || d?.kind === 'left' || (d?.kind === 'meal' && !m)), date: L.addDays(weekId, i) };
}
const swapBtn = i => `<button class="icon" data-act="swap" data-i="${i}" aria-label="${t('Άλλη πρόταση για {day}', { day: DAYS()[i] })}">${I.swap}</button>`;
function dayRow(i) {
  const x = dayInfo(i);
  return `<div class="day${x.d?.kind ? '' : ' none'}${x.more ? ' info' : ''}"><button class="open" data-act="day" data-i="${i}">${tile(x.kind, x.m)}<span class="txt"><span class="date">${DAYS()[i]} ${L.fromIso(x.date).getDate()}</span><span class="name">${x.name}</span><span class="cat">${x.sub}</span></span></button>${x.swap ? swapBtn(i) : ''}</div>`;
}
// Today's card with alternatives next to it. Nothing changes until "Θα φάμε αυτό" (we'll eat this).
let slide = 0, deck = { key: '', list: [] };
const lack = m => {
  const x = D.missing(m, { week: week(), meals: state.meals, portions: settings().portions, staples: settings().staples }); if (!x) return '';
  return `<span class="cat lack">${x.length ? t('Λείπουν {n}: {what}', { n: x.length, what: esc(x.slice(0, 3).join(', ')) + (x.length > 3 ? '…' : '') }) : t('Έχετε τα υλικά')}</span>`;
};
function hero(i) {
  const x = dayInfo(i), on = !!x.d?.kind, cook = x.d?.kind === 'meal' && canCook(x.m), key = [weekId, i, ...DAYS().map((_, j) => week()?.days?.[j]?.meal || week()?.days?.[j]?.kind || ''), !!settings().busy?.[i], nope()].join();
  // The cards stay the same as long as the plan doesn't change, even if someone is checking off shopping at that moment.
  if (deck.key !== key) { deck = { key, list: D.options({ week: week(), weekId, i, meals: menu(), weeks: state.weeks, template: settings().template, portions: settings().portions, staples: settings().staples, busy: settings().busy }) }; slide = 0; }
  const list = deck.list.filter(o => state.meals[o.id]), opt = ({ id, from }) => { const m = state.meals[id];
    return `<div class="day today opt" style="${tone(m.cat)}"><button class="open" data-act="peek" data-id="${esc(id)}"><span class="date">${from == null ? t('Ή μήπως αυτό;') : t('Αλλαγή με: {day}', { day: DAYS()[from] })}</span>${art(m.cat, m)}<span class="txt"><span class="name">${esc(m.name)}${liked(m)}</span><span class="cat">${t(CATS[m.cat])}</span>${lack(m)}</span></button>
    <div class="do"><button class="strong" data-act="eat" data-i="${i}" data-id="${esc(id)}" ${from == null ? '' : `data-from="${from}"`}>${t('Θα φάμε αυτό')}</button></div></div>`; };
  const cards = [`<div class="day today" style="${tone(x.kind)}"><button class="open" data-act="day" data-i="${i}"><span class="date">${t('Σήμερα, {day}', { day: DAYS()[i] })}</span>${art(x.kind, x.m)}<span class="txt"><span class="name">${on ? x.name : `<span class="unset">${t('Τι θα φάμε σήμερα;')}</span>`}</span><span class="cat">${x.sub}</span>${x.d?.kind === 'meal' && x.m ? lack(x.m) : ''}</span></button>
    <div class="do">${cook ? `<button class="strong" data-act="cook" data-i="${i}" data-id="${esc(x.d.meal)}">${t('Μαγείρεψέ το')}</button>` : on ? '' : `<button class="strong" data-act="change" data-i="${i}">${t('Διάλεξε φαγητό')}</button>`}</div></div>`, ...list.map(opt)];
  slide = Math.min(slide, cards.length - 1);
  return `<section class="deck${list.length ? '' : ' one'}" aria-label="${t('Σήμερα και εναλλακτικές')}">${cards.join('')}</section>${list.length ? `<div class="dots">${cards.map((_, n) => `<button data-act="slide" data-n="${n}" aria-label="${n ? t('Εναλλακτική {n}', { n }) : t('Το σημερινό')}"${n === slide ? ' aria-current="true"' : ''}></button>`).join('')}</div>` : ''}`;
}
const slideX = (d, n) => d.children[n].offsetLeft - d.children[0].offsetLeft;
document.addEventListener('scroll', e => {
  const d = e.target; if (!d.classList?.contains('deck')) return;
  const n = [...d.children].reduce((a, _, k) => Math.abs(slideX(d, k) - d.scrollLeft) < Math.abs(slideX(d, a) - d.scrollLeft) ? k : a, 0);
  if (d.scrollLeft + d.clientWidth >= d.scrollWidth - 2) slide = d.children.length - 1; else slide = n;
  document.querySelectorAll('.dots button').forEach((b, k) => k === slide ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
}, true);
let pastOpen = false;
function renderWeek() {
  const sweet = state.meals[week()?.sweet], today = L.iso(new Date()), all = DAYS().map((_, i) => i), date = i => L.addDays(weekId, i);
  const now = all.find(i => date(i) === today), past = now == null ? [] : all.filter(i => i < now), rest = now == null ? all : all.filter(i => i > now);
  const missing = all.some(i => !week()?.days?.[i]?.kind);
  view.innerHTML = weekBar() + newApk() + status() + (settings().intro === 0 ? `<button class="primary quiet fill" data-act="intro">${t('Συνέχισε το στήσιμο')}</button>` : '') + (now == null ? '' : hero(now)) + (missing ? `<button class="primary fill" data-act="fill">${t('Γέμισε τις κενές μέρες')}</button>` : '') + `<div class="days">${rest.map(dayRow).join('')}
    <div class="day${sweet ? '' : ' none'}"><button class="open" data-act="sweets">${tile('sweet', sweet)}<span class="txt"><span class="date">${t('Γλυκό της εβδομάδας')}</span><span class="name">${sweet ? esc(sweet.name) : `<span class="unset">${t('Και κάτι γλυκό;')}</span>`}</span></span></button></div></div>
    ${past.length ? `<details class="past"${pastOpen ? ' open' : ''}><summary>${t('Μέρες που πέρασαν ({n})', { n: past.length })}</summary><div class="days">${past.map(dayRow).join('')}</div></details>` : ''}
    <div class="after">${calButton()}</div>`;
  const d = $('.deck'); if (d && slide) d.scrollTo({ left: slideX(d, slide), behavior: 'instant' }); // after a change from the other device
}

/* ---------- Google Calendar ---------- */
let calToken = null, calBusy = false;
const calPrefix = () => settings().calPrefix ?? C.PREFIX;
const calPreview = p => t('Στο ημερολόγιο θα φαίνεται: {title}', { title: esc(`${p} ${Object.values(state.meals)[0]?.name || t('Φαγητά')}`.trim()) });
const calEvents = () => C.weekEvents({ week: week(), weekId, meals: state.meals, prefix: calPrefix(), food: food(), app: new URL('./', location.href).href });
function calButton() {
  const ev = calEvents(), sent = week()?.cal;
  if (!synced || (!ev.length && !sent)) return '';
  const same = sent && sent === C.signature(settings().cal?.id, ev);
  return `<button class="${same ? 'plain' : 'primary quiet'}" data-act="cal" ${calBusy ? 'disabled' : ''}>${calBusy ? t('Στέλνω…') : same ? t('Είναι στο ημερολόγιο ✓') : sent ? t('Ενημέρωσε το ημερολόγιο') : t('Στείλε στο ημερολόγιο')}</button>`;
}
const CAL_ERR = () => ({
  'api-off': t('Το Google Calendar API δεν είναι ακόμα ενεργό στο project. Αν το άνοιξες μόλις τώρα, περίμενε λίγα λεπτά.'),
  scope: t('Η Google δεν έδωσε άδεια για το ημερολόγιο. Ξαναπροσπάθησε και τσέκαρε όλα τα κουτάκια.'),
  token: t('Η άδεια της Google έληξε. Πάτησέ το ξανά.'), access: t('Δεν μπορώ να γράψω σε αυτό το ημερολόγιο. Διάλεξε άλλο από τις Ρυθμίσεις.'),
  'auth/popup-blocked': t('Ο browser μπλόκαρε το παράθυρο της Google. Επίτρεψέ το και ξαναπροσπάθησε.'), 'auth/popup-closed-by-user': t('Το παράθυρο της Google έκλεισε πριν ολοκληρωθεί.'),
  'auth/user-mismatch': t('Διάλεξε τον λογαριασμό με τον οποίο είσαι συνδεδεμένος.'), 'auth/network-request-failed': t('Δεν υπάρχει σύνδεση στο internet.'),
});
// Google's window has to open directly from a tap, so permission is asked for first.
async function withCalendar(job) {
  if (calBusy) return;
  calBusy = true; render();
  try {
    if (!calToken || calToken.until < Date.now()) {
      const t = await store.calendarToken(); if (!t) throw { code: 'scope' };
      calToken = { t, until: Date.now() + 50 * 60e3 };
    }
    await job(C.calendarApi(calToken.t));
  } catch (e) {
    if (e.code === 'token' || e.code === 'scope') calToken = null;
    toast(CAL_ERR()[e.code] || (navigator.onLine ? t('Κάτι πήγε στραβά με το ημερολόγιο ({code}).', { code: e.code || e.message }) : CAL_ERR()['auth/network-request-failed']), 7000);
  }
  calBusy = false; render();
}
async function sendWeek(api) {
  const { id, name } = settings().cal, wk = weekId, ev = calEvents(), old = week()?.calId;
  // If the calendar was changed since last time, we remove the old entries from the previous one.
  if (old && old !== id) await C.syncWeek(api, old, wk, []).catch(() => toast(t('Τα παλιά γεύματα έμειναν στο προηγούμενο ημερολόγιο. Σβήσε τα από εκεί.'), 7000));
  await C.syncWeek(api, id, wk, ev);
  store.set('weeks', wk, { cal: C.signature(id, ev), calId: id });
  toast(t('Το ημερολόγιο «{name}» ενημερώθηκε.', { name }));
}
async function calSheet(api, send) {
  const cals = await C.writableCalendars(api), cur = settings().cal?.id;
  openSheet(head(t('Σε ποιο ημερολόγιο;'), t('Η επιλογή ισχύει για όλο το σπίτι')) + `<div class="rows">${cals.map(c => `<button class="pick" data-act="calpick" data-id="${esc(c.id)}" data-name="${esc(c.name)}" data-send="${send ? 1 : ''}" aria-current="${c.id === cur}"><b>${esc(c.name)}</b>${c.primary ? `<span class="soft">${t('Το προσωπικό σου')}</span>` : ''}</button>`).join('')}</div>`);
}

/* ---------- Shopping ---------- */
const list = () => L.shoppingList({ week: week(), meals: state.meals, portions: settings().portions, staples: settings().staples });
const qtyText = it => it.parts.filter(p => p.qty).map(p => [num(p.qty), unitText(p.unit, p.qty)].filter(Boolean).join(' ')).join(' + ');
let homeOpen = false;
const row = (act, id, done, name, small, q) => `<button class="item" data-act="${act}" data-id="${esc(id)}" aria-pressed="${!!done}"><span class="box"></span><span class="t">${esc(name)}${small ? `<small>${esc(small)}</small>` : ''}</span><span class="q">${esc(q)}</span></button>`;
function renderList() {
  const old = $('#extra'), keep = old && { v: old.value, f: document.activeElement === old };
  const every = list(), items = every.filter(i => !i.home), home = every.filter(i => i.home), extras = Object.entries(state.extras).sort((a, b) => a[1].at - b[1].at);
  const itemRow = it => row('check', it.key, it.done, it.name, it.for.join(', '), qtyText(it));
  let h = weekBar(t('Ψώνια')) + status() + `<form class="add" data-form="extra"><input id="extra" aria-label="${t('Πρόσθεσε κάτι άλλο')}" placeholder="${t('Πρόσθεσε κάτι άλλο')}" autocomplete="off" enterkeyhint="done"><button class="primary">${t('Βάλε')}</button></form>`;
  const total = items.length + extras.length, got = items.filter(i => i.done).length + extras.filter(([, e]) => e.done).length;
  if (total) h += `<div class="progress"><progress max="${total}" value="${got}" aria-label="${t('Πρόοδος')}"></progress><span class="soft">${got === total ? t('Τα πήραμε όλα') : t('{got} από {total}', { got, total })}</span></div>`;
  if (extras.length) h += `<h2>${t('Εκτός προγράμματος')}</h2><div class="rows">${extras.map(([id, e]) => row('extra', id, e.done, e.name, '', '')).join('')}</div>`
    + (extras.some(([, e]) => e.done) ? `<button class="plain" data-act="clean">${t('Σβήσε όσα πήραμε')}</button>` : '');
  for (const a of AISLES) {
    const g = items.filter(i => (AISLES.includes(i.aisle) ? i.aisle : 'Ράφι') === a && !i.done);
    if (g.length) h += `<h2>${t(a)}</h2><div class="rows">${g.map(itemRow).join('')}</div>`;
  }
  const done = items.filter(i => i.done);
  if (done.length) h += `<h2>${t('Τα πήραμε')}</h2><div class="rows">${done.map(itemRow).join('')}</div>`;
  if (home.length) h += `<details class="home"${homeOpen ? ' open' : ''}><summary>${t('Τα έχετε σπίτι ({n})', { n: home.length })}</summary><div class="rows">${home.map(it => `<div class="alt"><span>${esc(it.name)}<small>${esc(it.for.join(', '))}</small></span><button data-act="ranout" data-id="${esc(it.key)}" aria-label="${t('Τελείωσε: {name}', { name: esc(it.name) })}">${t('Τελείωσε')}</button></div>`).join('')}</div></details>`;
  if (every.length) h += `<button class="plain" data-act="staples">${t('Τι έχετε πάντα σπίτι;')}</button>`;
  if (total && got < total) h += `<button class="plain" data-act="share" style="margin-top:18px">${t('Κοινοποίησε όσα λείπουν')}</button>`;
  if (!every.length) h += `<p class="empty">${t('Μόλις βάλεις φαγητά στην εβδομάδα, τα υλικά τους εμφανίζονται εδώ.')}</p>`;
  view.innerHTML = h;
  if (keep) { $('#extra').value = keep.v; if (keep.f) $('#extra').focus(); }
}

function staplesSheet() {
  const seen = Object.fromEntries(list().map(it => [it.key, { name: it.name, on: it.home || !!week()?.need?.[it.key] }]));
  for (const [k, name] of Object.entries(settings().staples || {})) if (name && !seen[k]) seen[k] = { name, on: true };
  openSheet(head(t('Τι έχετε πάντα σπίτι;'), t('Όσα διαλέξεις δεν μπαίνουν στα ψώνια')) + `<div class="rows">${Object.entries(seen).sort((a, b) => a[1].name.localeCompare(b[1].name, locale)).map(([k, x]) => `<button class="sw" role="switch" aria-checked="${x.on}" data-act="staple" data-id="${esc(k)}" data-name="${esc(x.name)}"><span class="t">${esc(x.name)}</span><i></i></button>`).join('')}</div>`);
}

/* ---------- Meals ---------- */
let query = '';
const finder = (v, attrs = '') => `<input class="find" type="search" ${attrs} aria-label="${t('Αναζήτηση με όνομα ή υλικό')}" placeholder="${t('Ψάξε όνομα ή υλικό')}" value="${esc(v)}" autocomplete="off" enterkeyhint="search">`;
const NONE = () => `<p class="empty">${t('Δεν βρέθηκε κάτι με αυτά τα λόγια.')}</p>`;
// While someone is typing, only the results change, not the field.
const results = () => { const c = cooks(); return srcFilter(c) + (query.trim() ? found() : byCat()); };
const found = () => { const a = L.searchMeals(state.meals, query).filter(fits); return a.length ? `<div class="grid">${a.map(mealRow).join('')}</div>` : NONE(); };
// Source filter: which sites the meals came from. '' = no link. Lasts until the app closes.
const from = new Set(); let fromOpen = false;
const mealSite = m => L.safeUrl(m.url) ? siteOf(m.url) : '', siteName = d => d ? placeOf(d)?.name || srcOf(d)?.name || d : t('Χωρίς link');
// Sources with their counts, largest first. One that is now empty also leaves the filter.
function cooks() {
  const n = {}; for (const m of Object.values(state.meals)) { const d = mealSite(m); n[d] = (n[d] || 0) + 1; }
  for (const d of from) if (!n[d]) from.delete(d);
  return Object.entries(n).sort((a, b) => !a[0] - !b[0] || b[1] - a[1] || a[0].localeCompare(b[0]));
}
const fits = m => !from.size || from.has(mealSite(m));
const srcFilter = c => c.length < 2 ? '' : `<details class="from"${fromOpen ? ' open' : ''}><summary><span>${t('Πηγές')}: ${from.size ? esc([...from].map(siteName).join(', ')) : t('όλες')}</span></summary><div class="chips" role="group" aria-label="${t('Πηγές')}">${from.size ? `<button data-act="fromall">${t('Όλες')}</button>` : ''}${c.map(([d, n]) => `<button data-act="from" data-d="${esc(d)}" aria-pressed="${from.has(d)}">${esc(siteName(d))} <small>${n}</small></button>`).join('')}</div></details>`;
const redrawFound = focus => { const x = $('.cats')?.scrollLeft; $('#found').innerHTML = results(); if (x) $('.cats').scrollLeft = x; $(focus)?.focus({ preventScroll: true }); };
function renderMeals() {
  const all = Object.values(state.meals), old = $('#find'), at = document.activeElement === old && old ? old.selectionStart : -1;
  view.innerHTML = `<header class="bar"><div><h1>${t('Φαγητά')}</h1><p class="soft">${t('{n} στη συλλογή σας', { n: all.length })}</p></div>
    <button class="icon" data-act="settings" aria-label="${t('Ρυθμίσεις')}">${I.gear}</button></header>${status()}
    ${finder(query, 'id="find"')}
    <button class="primary new" data-act="newmeal">${I.plus}${t('Νέο φαγητό')}</button><div class="two pair"><button class="primary quiet new" data-act="discover">${I.spark}${t('Ανακάλυψε')}</button><button class="primary quiet new" data-act="fridge">${I.fridge}${t('Τι έχω στο ψυγείο;')}</button></div><div class="queue">${queueRow()}</div><div class="queue gaps">${gapRow()}</div><div id="found">${results()}</div>`;
  if (at >= 0) { $('#find').focus(); $('#find').setSelectionRange(at, at); }
}
let shown = '';
function byCat() {
  const all = Object.values(state.meals).filter(fits);
  return `<div class="cats"><button data-act="show" data-c="" aria-pressed="${!shown}" style="${tone('free')}">${art('free')}<span>${t('Όλα')}</span></button>${Object.entries(CATS).map(([c, l]) => `<button data-act="show" data-c="${c}" aria-pressed="${c === shown}" style="${tone(c)}">${sample(c)}<span>${t(l)}</span></button>`).join('')}</div>` + Object.entries(CATS).filter(([c]) => !shown || c === shown).map(([c, label]) => {
    const ms = all.filter(m => m.cat === c).sort((a, b) => a.name.localeCompare(b.name, locale));
    if (!ms.length && from.size && !shown) return '';
    return `<h2>${t(label)}</h2>${ms.length ? `<div class="grid">${ms.map(mealRow).join('')}</div>` : `<p class="empty">${t('Κανένα ακόμα')}</p>`}`;
  }).join('');
}
const mealRow = m => `<div class="mcard${m.like < 0 ? ' off' : ''}" style="${tone(m.cat)}"><button class="pick" data-act="meal" data-id="${esc(m.id)}">${art(m.cat, m)}<b>${esc(m.name)}${liked(m)}</b>${m.like < 0 ? `<span class="soft">${t('Όχι ξανά')}</span>` : m.ingredients?.length ? '' : `<span class="soft">${t('Λείπουν τα υλικά')}</span>`}</button>${L.safeUrl(m.url) ? `<a class="icon" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer" aria-label="${t('Άνοιξε τη συνταγή: {name}', { name: esc(m.name) })}">${link}</a>` : ''}</div>`;
function newSheet() {
  openSheet(head(t('Νέο φαγητό')) + `<form class="add" data-form="link"><input name="link" aria-label="${t('Link συνταγής')}" placeholder="${t('Επικόλλησε link συνταγής')}" autocomplete="off" autocapitalize="off"><button class="primary">${t('Διάβασε')}</button></form>
    <div class="rows">${act('choose', I.photo, t('Από φωτογραφία ή screenshot'), 'data-k="photo"')}${act('paste', link, t('Επικόλληση πολλών links'))}${act('meal', I.pen, t('Γράψε το μόνος σου'))}</div>`);
}

function renderLogin() {
  const denied = auth === 'denied', off = auth === 'offline';
  view.innerHTML = `<div class="login"><img src="icons/icon-192.png" alt="" width="88" height="88"><h1>Weekly Cooking</h1>
    <p class="soft">${denied ? t('Ο λογαριασμός {email} δεν έχει πρόσβαση σε αυτό το πρόγραμμα.', { email: esc(email) }) + ' ' + t('Ζήτησε πρόσκληση για αυτό ακριβώς το email.') : off ? t('Δεν υπάρχει σύνδεση στο internet.') : t('Συνδέσου για να βλέπετε το ίδιο πρόγραμμα.')}</p>
    ${denied || off ? `<button class="primary" data-act="again">${t('Δοκίμασε ξανά')}</button>` : ''}
    <button class="${denied || off ? 'plain' : 'primary'}" data-act="${denied || off ? 'other' : 'login'}">${denied || off ? t('Σύνδεση με άλλον λογαριασμό') : t('Σύνδεση με Google')}</button><p class="danger" id="lerr" role="alert"></p></div>`;
}

function render() {
  L.setFood(food());
  if (!auth) return;
  const outside = ['out', 'denied', 'offline', 'wait'].includes(auth);
  $('#tabs').hidden = outside;
  if (auth === 'wait') { view.innerHTML = `<p class="empty">${t('Φόρτωση…')}</p>`; return; }
  if (outside) { if (!$('.login')) renderLogin(); return; }
  ({ week: renderWeek, list: renderList, meals: renderMeals })[tab]();
  for (const b of document.querySelectorAll('#tabs button')) b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
  const n = list().filter(i => !i.done && !i.home).length + Object.values(state.extras).filter(e => !e.done).length;
  $('#count').textContent = n || '';
  work();
  openDue();
  if (shared && store && state.settings.main) { const s = shared; shared = null; asked = true; addShared(s); }
  // Once per launch. If it was opened for something else, the button on the Week tab remains.
  else if (settings().intro === 0 && store && !asked) { asked = true; if (!sheet.open) introSheet(1); }
}

/* ---------- Android app ---------- */
// The Android app states its version with ?apk=. The first APKs (up to 2) didn't, and can only be recognised by the referrer.
const android = (() => {
  const own = parseInt(new URLSearchParams(location.search).get('apk')) || 0;
  try {
    if (own) localStorage.setItem('apk', own);
    const inApp = own || document.referrer.startsWith('android-app://io.github.nkallergis.weeklycooking');
    if (inApp) sessionStorage.setItem('apk', own || localStorage.getItem('apk') || 2);
    return +sessionStorage.getItem('apk') || 0;
  } catch { return own; }
})();
// The APK comes from the GitHub Release of the same version. Until that exists, we show nothing.
let apkUrl = '';
if (android && android < APK) fetch(`https://api.github.com/repos/nkallergis/weekly-cooking/releases/tags/v${VERSION}`).then(r => r.ok ? r.json() : null)
  .then(r => { apkUrl = r?.assets?.find(a => a.name.endsWith('.apk'))?.browser_download_url || ''; if (apkUrl) render(); }).catch(() => {});
const newApk = () => apkUrl ? `<a class="recipe" href="${esc(apkUrl)}" style="margin-bottom:14px">${t('Νέα έκδοση του Android app: κατέβασέ την')}</a>` : '';

/* ---------- From the calendar: ?cook=2026-12-29 opens that day's cooking ---------- */
const cleanUrl = () => history.replaceState(null, '', location.pathname + (new URLSearchParams(location.search).has('emu') ? location.search : ''));
let due = null;
function takeCook() {
  const day = new URLSearchParams(location.search).get('cook'); if (day == null) return;
  cleanUrl();
  const d = new Date(day + 'T12:00'); if (!/^\d{4}-\d\d-\d\d$/.test(day) || isNaN(d) || L.iso(d) !== day) return;
  tab = 'week'; weekId = L.weekOf(d); due = { i: [0, 1, 2, 3, 4, 5, 6].find(i => L.addDays(weekId, i) === day), was: '' }; render();
}
// First comes what the phone remembers, then the server. If the day's meal has changed in the meantime, we correct it for a short while, until the first touch.
function openDue() {
  if (!due || !store || !state.settings.main) return;
  const d = week()?.days?.[due.i], m = state.meals[d?.meal]; if (!d?.kind || (d.kind === 'meal' && !m)) return;
  const cook = d.kind === 'meal' && canCook(m), now = [cook, d.kind, d.meal, d.text].join('|');
  if (now === due.was) return;
  if (!due.was) { const mine = due; setTimeout(() => { if (due === mine) due = null; }, 10e3); }
  due.was = now;
  if (cook) { cookSheet(d.meal, L.portionsFor(week(), due.i, state.meals, settings().portions)); if (!guided()) $('.seg, .ingr', sheet)?.scrollIntoView(); } else daySheet(due.i);
}
addEventListener('pointerdown', () => { if (['in', 'local'].includes(auth)) due = null; }, true);

/* ---------- Sharing a recipe ---------- */
// Kept until sign-in finishes and the data has loaded.
let shared = null, reading = 0;
function takeShare() {
  const s = R.readShare(location.href);
  if (!location.hash.startsWith('#share=') && !s) return;
  cleanUrl();
  if (s && (s.url || s.text || s.images.length)) { shared = s; render(); }
}
const myAi = () => R.mine(house.email), ai = () => R.chosen(myAi(), settings()), aiName = () => R.AIS[ai().ai].name;
// Why it wasn't read. ChatGPT hides its errors from the browser, so a wrong key looks like a lost connection.
const aiWhy = (e, who = ai().ai) => { const name = R.AIS[who].name; return ({
  key: t('Το κλειδί AI δεν έγινε δεκτό. Έλεγξέ το στις Ρυθμίσεις.'), credit: t('Τελείωσε το υπόλοιπο ή το όριο εξόδων σου στο {name}.', { name }),
  quota: R.AIS[who].paid ? t('Το {name} έβαλε προσωρινό όριο. Ξαναπροσπάθησε σε λίγο.', { name }) : t('Τελείωσε το δωρεάν όριο του AI για την ώρα. Ξαναπροσπάθησε αργότερα.'),
  site: t('Η σελίδα δεν αφήνει το {name} να τη διαβάσει. Αντέγραψε τα υλικά ή κοινοποίησέ την από τον browser.', { name }), video: t('Βίντεο διαβάζει μόνο το Gemini. Αντέγραψε τα υλικά από την περιγραφή.'),
})[e.code] || (!navigator.onLine ? t('Δεν υπάρχει σύνδεση στο internet.') : who === 'openai' && !e.status ? t('Το ChatGPT δεν απάντησε στην εφαρμογή. Συνήθως φταίει λάθος κλειδί ή υπόλοιπο που τελείωσε.') : t('Το AI δεν απάντησε. Ξαναπροσπάθησε σε λίγο.') + (e.status ? ` (${e.status})` : '')); };
const checkIt = r => r.servings || r.cat === 'sweet' ? t('Έλεγξέ την και πάτησε Αποθήκευση.') : t('Δεν έγραφε μερίδες, υπέθεσα 4. Έλεγξε τις ποσότητες.');
async function addShared(s) {
  const have = s.url && Object.values(state.meals).find(m => m.url === s.url && m.ingredients?.length);
  if (have) { delArmed = false; mealSheet(have.id); return toast(t('Την έχετε ήδη στα φαγητά σας.')); }
  const key = ai().key;
  if (s.images.length && !key) return toast(t('Για να διαβάσω φωτογραφία, βάλε πρώτα κλειδί AI στις Ρυθμίσεις.'), 7000);
  let r = null, why = s.images.length ? t('Δεν μπόρεσα να διαβάσω συνταγή στη φωτογραφία. Δοκίμασε πιο κοντινή ή πιο καθαρή.') : key ? t('Δεν μπόρεσα να διαβάσω τα υλικά. Αντίγραψέ τα από τη σελίδα.') : t('Για αυτόματη ανάγνωση, βάλε κλειδί AI στις Ρυθμίσεις.');
  if (key) {
    openSheet(head(t('Διαβάζω τη συνταγή…'), esc(s.title || s.url || t('Από τη φωτογραφία'))) + `<progress class="busy" aria-label="${t('Ανάγνωση')}"></progress><p class="soft">${t('Παίρνει συνήθως μερικά δευτερόλεπτα. Αν το AI έχει φόρτο, ξαναπροσπαθώ μόνος μου.')}</p>`);
    const mine = reading;
    try { r = await R.readRecipe(ai(), s); }
    catch (e) { why = aiWhy(e); }
    if (mine !== reading || !sheet.open) return;
  }
  delArmed = false;
  if (r) { mealSheet(null, r); return toast(checkIt(r), 6000); }
  // Without AI: any ingredients the page gave ready-made, otherwise just the name and link.
  const ings = s.ings.length ? A.parseIngredients(s.ings.join('\n'), s.servings || 4, known()) : [];
  mealSheet(null, { name: s.title, cat: 'batch', note: '', url: s.url, ingredients: ings });
  if (!key) return toast(ings.length ? t('Έλεγξε υλικά και κατηγορία και πάτησε Αποθήκευση.') : why, 7000);
  toast(why, 15e3, () => addShared(s), t('Δοκίμασε ξανά'));
}

/* ---------- Sheets ---------- */
// Each new sheet cancels any AI reading in progress, so its answer never overwrites another form.
function openSheet(html, view = '') {
  reading++; document.body.append(TB, T); sheet.innerHTML = `<div class="sheet">${html}</div>`; sheet.dataset.view = view; awake();
  if (sheet.open) { const h = $('h1', sheet); h.tabIndex = -1; h.focus(); } else sheet.showModal();
  placeToast(); sheet.scrollTop = 0;
}
const head = (title, s = '') => `<header class="bar"><div><h1>${title}</h1>${s && `<p class="soft">${s}</p>`}</div><button class="icon" data-act="close" aria-label="${t('Κλείσιμο')}">${I.x}</button></header>`;

const act = (a, icon, text, attrs = '', cls = '') => `<button class="act ${cls}" data-act="${a}" ${attrs}>${icon}<span>${text}</span></button>`;
const cover = (kind, m, title, over, sub) => `<header class="cover" style="${tone(kind)}"><button class="icon" data-act="close" aria-label="${t('Κλείσιμο')}">${I.x}</button>${art(kind, m)}<p>${over}</p><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</header>`;
const link2 = m => L.safeUrl(m?.url) ? `<a class="act" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">${link}<span>${t('Άνοιξε τη συνταγή')}</span></a>` : '';
function daySheet(i) {
  const x = dayInfo(i), d = x.d; if (!d?.kind) return pickSheet(i);
  const a = `data-i="${i}"`, meal = d.kind === 'meal' ? x.m : null;
  openSheet(cover(x.kind, x.m, x.name, `${DAYS()[i]} ${fmt(x.date)}`, x.sub)
    + (canCook(meal) ? `<button class="primary" data-act="cook" ${a} data-id="${esc(d.meal)}">${t('Μαγείρεψέ το')}</button>` : '')
    + (d.kind === 'free' ? '' : `<div class="rows"><div class="step"><span>${t('Μερίδες αυτή τη μέρα')}</span><button data-act="dpor" ${a} data-d="-1" aria-label="${t('Λιγότερες')}">−</button><b>${d.portions || settings().portions}</b><button data-act="dpor" ${a} data-d="1" aria-label="${t('Περισσότερες')}">+</button></div></div>`)
    + `<div class="rows">${link2(meal)}${act('change', I.swap, t('Διάλεξε άλλο φαγητό'), a)}${meal ? act('alt', I.like, t('Δείξε παρόμοια'), a) : ''}${act('move', I.move, t('Μετακίνηση σε άλλη μέρα'), a)}${act('cleard', I.bin, t('Άδειασε τη μέρα'), a, 'danger')}</div>`);
}
function pickSheet(i, cat) {
  const used = L.lastUsed(state.weeks, weekId), d = week()?.days?.[i], tpl = settings().template[i];
  cat ||= state.meals[d?.meal]?.cat || (DAY_CATS.includes(tpl) ? tpl : tpl === 'mix' ? 'oven' : 'batch');
  const ms = Object.values(state.meals).filter(m => m.cat === cat).sort((a, b) => (a.like < 0) - (b.like < 0) || (used[a.id] || '').localeCompare(used[b.id] || '') || a.name.localeCompare(b.name, locale));
  openSheet(head(t('Διάλεξε φαγητό'), `${DAYS()[i]} ${fmt(L.addDays(weekId, i))}`)
    + `<div class="two"><button class="quick" data-act="left" data-i="${i}" style="${tone('left')}">${art('left')}<span>${t('Περίσσευμα')}</span></button><button class="quick" data-act="elsewhere" style="${tone('free')}">${art('free')}<span>${t('Κάτι άλλο')}</span></button></div>
    <form class="add" data-form="free" data-i="${i}" ${d?.kind === 'free' ? '' : 'hidden'}><input name="text" aria-label="${t('Κάτι άλλο')}" placeholder="${t('π.χ. Έξω με φίλους')}" value="${d?.kind === 'free' ? esc(d.text) : ''}" autocomplete="off"><button class="primary">${t('Βάλε')}</button></form>`
    + finder('', `data-find="${i}"`) + `<div id="dfound"></div><div id="dcat"><button class="primary quiet new" data-act="fridge" data-i="${i}">${I.fridge}${t('Τι έχω στο ψυγείο;')}</button><div class="cats">${DAY_CATS.map(c => `<button data-act="daycat" data-i="${i}" data-c="${c}" aria-pressed="${c === cat}" style="${tone(c)}">${sample(c)}<span>${t(CATS[c])}</span></button>`).join('')}</div>
    ${CAT_TIME[cat] ? `<p class="soft time">${t(CAT_TIME[cat])}</p>` : ''}<div class="rows">${ms.map(m => pickRow(i, m, used)).join('')}</div></div>`);
  const on = $('.cats [aria-pressed=true]', sheet); on.parentElement.scrollLeft = on.offsetLeft - 60;
}

const pickRow = (i, m, used) => `<button class="pick pic" data-act="pick" data-i="${i}" data-id="${esc(m.id)}" aria-current="${week()?.days?.[i]?.meal === m.id}">${tile(m.cat, m)}<span class="t"><b>${esc(m.name)}${liked(m)}</b><span class="soft">${m.like < 0 ? t('Όχι ξανά') + '. ' : ''}${used[m.id] ? t('Τελευταία φορά {date}', { date: fmt(used[m.id]) }) : t('Όχι πρόσφατα')}</span></span></button>`;
function daySearch(i, v) {
  const used = L.lastUsed(state.weeks, weekId), on = !!v.trim();
  $('#dcat').hidden = on;
  $('#dfound').innerHTML = on ? `<div class="rows" style="margin-top:14px">${L.searchMeals(state.meals, v).filter(m => m.cat !== 'sweet').map(m => pickRow(i, m, used)).join('') || NONE()}</div>` : '';
}

const opts = (arr, v, label = t) => arr.map(o => `<option value="${esc(o)}"${o === v ? ' selected' : ''}>${esc(label(o))}</option>`).join('');
const ingRow = (g = { name: '', qty: '', unit: 'γρ', aisle: 'Μανάβικο' }) => `<div class="ing"><input class="n" list="known" aria-label="${t('Υλικό')}" placeholder="${t('Υλικό')}" value="${esc(g.name)}"><button type="button" class="icon" data-act="rming" aria-label="${t('Αφαίρεση υλικού')}">${I.x}</button>
  <input class="q" inputmode="decimal" aria-label="${t('Ποσότητα')}" placeholder="${t('Ποσότητα')}" value="${g.qty ? String(g.qty).replace('.', lang === 'en' ? '.' : ',') : ''}"><select class="u" aria-label="${t('Μονάδα')}">${opts(UNITS, g.unit, u => unitText(u))}</select><span></span>
  <select class="a" aria-label="${t('Τμήμα')}">${opts(AISLES, g.aisle)}</select></div>`;
const ingTitle = c => c === 'sweet' ? t('Υλικά για όλη τη δόση') : t('Υλικά για 2 μερίδες');
const food = () => foodOf(settings()), nope = () => settings().avoid || [], menu = () => menuFor(state.meals, nope());
// The enabled sources with their cards, without what you don't eat.
const sources = () => A.activeSources(state.sources).map(x => ({ ...x, recipes: x.recipes.filter(c => !avoided(nope(), c.t)) }));
const domains = () => Object.values(state.sources).filter(x => x.on).map(x => x.domain);
const known = () => { const k = { ...knownFoods(food()) }; for (const m of Object.values(state.meals)) for (const g of m.ingredients || []) k[g.name] = g.aisle; return k; };
function mealSheet(id, draft) {
  const m = draft || state.meals[id] || { name: '', cat: 'batch', note: '', ingredients: [undefined] };
  openSheet(head(id ? t('Επεξεργασία') : draft ? t('Νέα συνταγή') : t('Νέο φαγητό')) + `<form data-form="meal" data-id="${esc(id || '')}">
    <label>${t('Όνομα')}<input name="name" required value="${esc(m.name)}" autocomplete="off"></label>
    <label>${t('Κατηγορία')}<select name="cat">${Object.entries(CATS).map(([c, l]) => `<option value="${c}"${c === m.cat ? ' selected' : ''}>${t(l)}</option>`).join('')}</select></label>
    <fieldset class="seg like"><legend>${t('Πόσο σας αρέσει;')}</legend>${[[1, t('Αγαπημένο')], [0, t('Κανονικό')], [-1, t('Όχι ξανά')]].map(([v, l]) => `<label><input type="radio" name="like" value="${v}"${(m.like || 0) === v ? ' checked' : ''}><span>${l}</span></label>`).join('')}</fieldset>
    <label>${t('Σημείωση')}<textarea name="note" rows="2">${esc(m.note)}</textarea></label>
    <label>${t('Link συνταγής')}<input name="url" type="url" inputmode="url" placeholder="https://" value="${esc(m.url)}" autocomplete="off"></label>${recipe(m)}
    ${id && !L.safeUrl(m.url) ? A.activeSources(state.sources).map(s => `<a class="pick more" href="${esc(A.nameSearch(s, m.name, food()))}" target="_blank" rel="noopener noreferrer">${link}${t('Βρες την στο {site}', { site: esc(s.domain) })}</a>`).join('') : ''}
    ${id && ai().key && L.safeUrl(m.url) && (!m.steps || !m.ingredients?.length) ? `<button type="button" class="plain" data-act="reread">${t('Διάβασε με AI ό,τι λείπει')}</button>` : ''}
    <h2 id="ingh">${ingTitle(m.cat)}</h2><datalist id="known">${Object.keys(known()).sort().map(n => `<option value="${esc(n)}">`).join('')}</datalist>
    <div class="rows" id="ings">${(m.ingredients || []).map(g => ingRow(g)).join('')}</div>
    <button type="button" class="plain" data-act="adding">${t('Πρόσθεσε υλικό')}</button>
    <details${(id || draft) && !m.ingredients?.length ? ' open' : ''}><summary>${t('Επικόλληση υλικών από συνταγή')}</summary>
      <label>${t('Υλικά, ένα σε κάθε γραμμή')}<textarea id="ptext" rows="5" placeholder="${t('400 γρ. ριγκατόνι')}"></textarea></label>
      <label id="pserv"${m.cat === 'sweet' ? ' hidden' : ''}>${t('Για πόσες μερίδες είναι η συνταγή;')}<input id="pn" inputmode="numeric" value="4"></label>
      <button type="button" class="plain" data-act="parse">${t('Μετέτρεψέ τα σε υλικά')}</button></details>
    <h2>${t('Εκτέλεση')}</h2><label>${t('Ένα βήμα σε κάθε γραμμή')}<textarea name="steps" rows="6">${esc(m.steps)}</textarea></label>
    <button class="primary">${t('Αποθήκευση')}</button>
    ${id && canCook(m) ? `<button type="button" class="plain" data-act="savecook">${t('Αποθήκευσε και μαγείρεψέ το')}</button>` : ''}
    ${id ? `<button type="button" class="plain danger" data-act="delmeal" data-id="${esc(id)}">${t('Διαγραφή φαγητού')}</button>` : ''}</form>`);
}
/* ---------- Pick a day ---------- */
const dayText = (w, i) => { const d = state.weeks[w]?.days?.[i]; return d?.kind === 'left' ? t('Περίσσευμα') : d?.kind ? state.meals[d.meal]?.name || d.text : ''; };
const dateText = (w, i) => i === 'sweet' ? t('γλυκό {date}', { date: fmt(w) }) : `${SHORT()[i]} ${fmt(L.addDays(w, i))}`;
// The days of two weeks as buttons. Past ones are skipped.
function dayPicks(act, first, attrs, skip = () => false) {
  const now = L.weekOf(new Date()), today = L.iso(new Date());
  return [first, L.addDays(first, 7)].map(w => {
    const rows = DAYS().map((d, i) => L.addDays(w, i) < today && w === now || skip(w, i) ? '' : `<button class="pick" data-act="${act}" data-w="${w}" data-i="${i}" ${attrs}><b>${d} ${fmt(L.addDays(w, i))}</b><span class="soft">${esc(dayText(w, i)) || t('Κενή')}</span></button>`).join('');
    return rows && `<h2>${w === now ? t('Αυτή η εβδομάδα') : w === L.addDays(now, 7) ? t('Επόμενη εβδομάδα') : t('Εβδομάδα {date}', { date: fmt(w) })}</h2><div class="rows">${rows}</div>`;
  }).join('');
}
// i: the day we're choosing for, or nothing when opened from Meals (then we ask for a day at the end).
let have = '';
function fridgeSheet(i) {
  openSheet(head(t('Τι έχω στο ψυγείο;'), i == null ? '' : `${DAYS()[i]} ${fmt(L.addDays(weekId, i))}`)
    + `<label>${t('Τι θέλεις να φύγει;')}<input id="have" ${i == null ? '' : `data-i="${i}"`} placeholder="${t('π.χ. κολοκύθια, φέτα')}" value="${esc(have)}" autocomplete="off" enterkeyhint="done"></label><div class="chips">${common(state.meals).map(n => `<button data-act="hav" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div><div id="hfound" aria-live="polite"></div>`);
  fridgeFound();
}
function fridgeFound() {
  const f = $('#have'), i = f.dataset.i, on = parseHave(have), one = n => parseHave(n)[0], r = fridge(state.meals, have, { weeks: state.weeks, weekId, sweets: i == null });
  for (const b of sheet.querySelectorAll('.chips button')) b.setAttribute('aria-pressed', on.includes(one(b.dataset.n)));
  const row = ({ m, names }) => `<button class="pick pic" data-act="${i == null ? 'when' : 'pick'}" ${i == null ? '' : `data-i="${i}"`} data-id="${esc(m.id)}">${tile(m.cat, m)}<span class="t"><b>${esc(m.name)}${liked(m)}</b><span class="soft">${t('Με {what}', { what: esc(names.join(', ')) })}</span></span></button>`;
  $('#hfound').innerHTML = (r.missing.length ? `<p class="soft">${t('Κανένα φαγητό σας δεν έχει: {what}', { what: esc(r.missing.join(', ')) })}</p>` : '') + (r.found.length ? `<div class="rows">${r.found.slice(0, 20).map(row).join('')}</div>` : '');
}
function placeSheet(m, title = t('Αποθηκεύτηκε')) {
  const now = L.weekOf(new Date()), id = `data-id="${esc(m.id)}"`;
  openSheet(head(title, t('Θέλεις να μπει στο πρόγραμμα;')) + (m.cat === 'sweet'
    ? `<div class="rows">${[now, L.addDays(now, 7)].map((w, n) => `<button class="pick" data-act="place" data-w="${w}" data-i="sweet" ${id}><b>${n ? t('Επόμενη εβδομάδα') : t('Αυτή η εβδομάδα')}</b><span class="soft">${esc(state.meals[state.weeks[w]?.sweet]?.name) || t('Χωρίς γλυκό')}</span></button>`).join('')}</div>`
    : dayPicks('place', now, id)) + `<button class="plain" data-act="close" style="margin-top:8px">${t('Όχι τώρα')}</button>`);
}
/* ---------- Cooking ---------- */
const canCook = m => !!m && !!(m.steps || m.ingredients?.length);
// The screen stays on while you cook, where the browser supports it. It is released by itself when the app goes to the background.
let wake = null;
function awake() {
  const need = () => (sheet.dataset.view === 'cook' || timers.some(x => x.end > Date.now() || ringing(x))) && !document.hidden, on = need();
  if (!on) { wake?.release(); wake = null; }
  else if (!wake || wake.released) navigator.wakeLock?.request('screen').then(w => { if (need() && (!wake || wake.released)) wake = w; else w.release(); }).catch(() => {});
}
function cookSheet(id, portions, m = state.meals[id]) {
  if (!canCook(m)) return;
  const sweet = m.cat === 'sweet', f = sweet ? 1 : portions / 2, steps = L.lines(m.steps || '');
  stepTimes = steps.map((s, n) => parseTimes(s).map(x => ({ ...x, key: [id, n, x.secs, x.label].join('|'), dish: m.name })));
  openSheet(cover(m.cat, m, esc(m.name), t('Μαγειρεύουμε'), sweet ? t('Για όλη τη δόση') : tn(portions, 'Για 1 μερίδα', 'Για {n} μερίδες')) + recipe(m)
    + (steps.length ? `<div class="seg" role="group" aria-label="${t('Προβολή')}"><button data-act="cookview" data-v="">${t('Όλα μαζί')}</button><button data-act="cookview" data-v="1">${t('Βήμα βήμα')}</button></div>` : '') + '<div class="flow">'
    + (m.ingredients?.length ? `<div class="ingr"><h2>${t('Υλικά')}</h2><div class="rows">${m.ingredients.map(g => `<button class="item" data-act="tick" aria-pressed="false"><span class="box"></span><span class="t">${esc(g.name)}</span><span class="q">${esc(g.qty ? [num(L.roundQty(g.qty * f, g.unit)), unitText(g.unit, g.qty * f)].filter(Boolean).join(' ') : '')}</span></button>`).join('')}</div></div>` : '')
    + `<div class="method"><h2>${t('Εκτέλεση')}</h2>${stepTimes.some(a => a.length) ? `<p class="soft keep">${t('Για να ακούσεις το χρονόμετρο, κράτα την εφαρμογή ανοιχτή στην οθόνη.')}</p>` : ''}${steps.length ? `<div class="rows steps">${steps.map((s, n) => `<div><button class="item" data-act="tick" aria-pressed="false"><b>${n + 1}</b><span class="t">${esc(s)}</span></button>${timerButtons(n)}</div>`).join('')}</div>` : `<p class="soft">${L.safeUrl(m.url) ? t('Δεν έχει βήματα ακόμα. Δες τα στη συνταγή ή πρόσθεσέ τα από την επεξεργασία.') : t('Δεν έχει βήματα ακόμα. Πρόσθεσέ τα από την επεξεργασία.')}</p>`}</div></div>${steps.length ? `<div class="walk"><p id="where" aria-live="polite"></p><progress max="1"></progress><div><button class="icon" data-act="stepto" data-d="-1" aria-label="${t('Προηγούμενο')}">${I.prev}</button><button class="primary" data-act="stepto" data-d="1"></button></div></div>` : ''}
    <div class="rest">${m.note ? `<h2>${t('Σημείωση')}</h2><p>${esc(m.note)}</p>` : ''}<button class="plain" data-act="meal" data-id="${esc(id)}" style="margin-top:8px">${t('Επεξεργασία')}</button></div>`, 'cook');
  if (steps.length) cookView(guided());
  showTimes();
}
// Step by step: the same items on cards you swipe, so checks and timers are shared with "Όλα μαζί" (all together).
const guided = () => { try { return localStorage.getItem('cooking-view') === 'steps'; } catch { return false; } };
const slides = () => [...sheet.querySelectorAll('.ingr, .steps > div')], flowAt = f => Math.round(f.scrollLeft / (f.clientWidth + 16));
function flowTo(n, behavior = 'instant') { const f = $('.flow', sheet); f.scrollTo({ left: n * (f.clientWidth + 16), behavior }); }
function showSlide(n) {
  const all = slides(), ing = all[0].matches('.ingr') ? 1 : 0, total = all.length - ing, k = n + 1 - ing, say = k < 1 ? t('Υλικά') : t('Βήμα {n} από {total}', { n: k, total });
  all.forEach((x, j) => { x.inert = j !== n; });
  if ($('#where').textContent !== say) $('#where').textContent = say;
  $('.walk progress', sheet).value = Math.max(0, k) / total;
  $('.walk .icon', sheet).disabled = !n; $('.walk .primary', sheet).textContent = n === all.length - 1 ? t('Έτοιμο!') : k < 1 ? t('Πάμε') : t('Επόμενο');
}
function cookView(on) {
  const box = $('.sheet', sheet), all = slides(), was = box.classList.contains('guide') ? flowAt($('.flow', sheet)) : -1;
  box.classList.toggle('guide', on); sheet.scrollTop = 0;
  for (const b of sheet.querySelectorAll('[data-act=cookview]')) b.setAttribute('aria-pressed', !!b.dataset.v === on);
  if (!on) { all.forEach(x => { x.inert = false; }); if (was > 0) all[was].scrollIntoView({ block: 'center' }); return; }
  // Continues from the first unchecked step, if cooking has started.
  const done = x => $('.item', x)?.getAttribute('aria-pressed') === 'true', steps = all.filter(x => !x.matches('.ingr')), next = steps.some(done) ? steps.find(x => !done(x)) || steps.at(-1) : all[0], n = all.indexOf(next);
  flowTo(n); showSlide(n);
}
document.addEventListener('scroll', e => { if (e.target.matches?.('.guide .flow')) showSlide(Math.max(0, Math.min(slides().length - 1, flowAt(e.target)))); }, true);

/* ---------- Timers ---------- */
// They stay on this phone and store the time they end, not how much is left, so they are right even after sleep or a refresh.
const TIMERS = 'cooking-timers', RING = 60e3, clockIcon = svg('<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.500 2M9.500 2.500h5"/>');
const loadTimers = () => { try { return readTimers(localStorage.getItem(TIMERS), Date.now()); } catch { return []; } };
let timers = loadTimers(), stepTimes = [], timerTick = 0, beepIn = 0, audio;
// Until when each finished timer rings. If it finished while the app was closed, it doesn't ring whenever the app opens.
const rings = Object.fromEntries(timers.filter(x => x.end <= Date.now()).map(x => [x.id, x.end + RING])), ringing = x => rings[x.id] > Date.now();
const duration = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, c = s % 60; return [h && tn(h, '1 ώρα', '{n} ώρες'), m && tn(m, '1 λεπτό', '{n} λεπτά'), c && tn(c, '1 δευτερόλεπτο', '{n} δευτερόλεπτα')].filter(Boolean).join(' '); };
const timerButtons = n => stepTimes[n].length ? `<div class="times">${stepTimes[n].map((x, k) => `<button data-act="timer" data-n="${n}" data-k="${k}">${clockIcon}<span></span></button>`).join('')}</div>` : '';
const running = key => timers.find(x => x.key === key && x.end > Date.now());
// Sound is only allowed after a tap, so it's unlocked here and not when the timer ends.
function unlockSound() { try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state !== 'running') audio.resume().catch(() => {}); } catch {} }
function beep() {
  navigator.vibrate?.([250, 120, 250]);
  if (!audio) return;
  if (audio.state !== 'running') return unlockSound();
  for (const d of [0, .22, .44]) {
    const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + d;
    o.frequency.value = 880; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.5, at + .02); g.gain.linearRampToValueAtTime(0, at + .17);
    o.connect(g).connect(audio.destination); o.start(at); o.stop(at + .18);
  }
}
function setTimers(a) {
  timers = a; try { localStorage.setItem(TIMERS, JSON.stringify(a)); } catch {}
  drawTimers(); awake();
}
// The bar is redrawn only when a timer starts, ends or is removed; every second only the numbers change. just holds the ones that finished right now, so they are announced once.
function drawTimers(just = []) {
  const focus = TB.contains(document.activeElement) && document.activeElement.dataset.id, now = Date.now();
  TB.setAttribute('aria-label', t('Χρονόμετρα')); TB.hidden = !timers.length;
  TB.innerHTML = [...timers].sort((a, b) => a.end - b.end).map(x => {
    const id = `data-act="stoptimer" data-id="${esc(x.id)}"`, what = `<span class="t">${esc(x.label)}<small>${esc(x.dish)}</small></span>`;
    return x.end > now ? `<div class="timer"><b role="timer" data-left="${esc(x.id)}"></b>${what}<button class="icon" ${id} aria-label="${t('Σταμάτα το χρονόμετρο: {name}', { name: esc(x.label) })}">${I.x}</button></div>`
      : `<div class="timer over"${just.includes(x) ? ' role="alert"' : ''}><b>${t('Τέλος!')}</b>${what}<button ${id} aria-label="${t('Εντάξει')}: ${esc(x.label)}">${t('Εντάξει')}</button></div>`;
  }).join('');
  if (focus) [...TB.querySelectorAll('button')].sort((a, b) => (b.dataset.id === focus) - (a.dataset.id === focus))[0]?.focus();
  showTimes(); clearInterval(timerTick); timerTick = timers.length ? setInterval(tickTimers, 500) : 0;
  if (!timers.length) audio?.suspend?.().catch(() => {});
}
function showTimes() {
  for (const b of TB.querySelectorAll('[data-left]')) b.textContent = countdown(timers.find(x => x.id === b.dataset.left).end - Date.now());
  for (const b of sheet.querySelectorAll('[data-act=timer]')) {
    const x = stepTimes[b.dataset.n][b.dataset.k], on = running(x.key), name = duration(x.secs), said = on ? t('Τρέχει χρονόμετρο: {time}', { time: name }) : t('Ξεκίνα χρονόμετρο: {time}', { time: name });
    b.lastChild.textContent = on ? countdown(on.end - Date.now()) : name;
    if (b.getAttribute('aria-label') !== said) { b.setAttribute('aria-label', said); b.setAttribute('aria-disabled', !!on); }
  }
}
function tickTimers() {
  const now = Date.now(), just = timers.filter(x => x.end <= now && !rings[x.id]);
  for (const x of just) rings[x.id] = now + RING;
  if (just.length) { beepIn = 0; drawTimers(just); } else showTimes();
  if (timers.some(ringing)) { if (beepIn-- <= 0) { beepIn = 4; beep(); } } else if (timers.every(x => x.end <= now)) { clearInterval(timerTick); awake(); }
}
new ResizeObserver(() => document.documentElement.style.setProperty('--timers', TB.offsetHeight + 'px')).observe(TB, { box: 'border-box' });
// After a page refresh the sound needs a tap again, any tap.
document.addEventListener('click', () => { if (timers.length) unlockSound(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && timers.length) tickTimers(); });
addEventListener('storage', e => { if (e.key === TIMERS) { timers = loadTimers(); drawTimers(); awake(); } });

/* ---------- Discover recipes ---------- */
let cards = [], kept = 0, last = null;
const passed = () => settings().passed || {}, hostOf = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
// The recipes' copyright notice: in full the first time on each phone, then always from the line at the bottom.
let agreed = false;
const RIGHTS = 'cooking-rights', knows = () => { try { return agreed || !!localStorage.getItem(RIGHTS); } catch { return false; } };
const rightsLine = () => `<button class="plain rights" data-act="rights">${t('Οι συνταγές ανήκουν στους δημιουργούς τους. Τι να προσέχετε')}</button>`;
const rightsSheet = () => openSheet(head(t('Πριν ξεκινήσεις'), t('Οι συνταγές είναι δουλειά άλλων')) + `<div class="notice"><ul>
    <li>${t('Οι συνταγές, τα κείμενα και οι φωτογραφίες ανήκουν στους δημιουργούς και στα sites τους και μπορεί να προστατεύονται από πνευματικά δικαιώματα. Το Weekly Cooking δεν συνδέεται με αυτά τα sites.')}</li>
    <li>${t('Το «Ανακάλυψε» δείχνει μόνο τίτλο και link. Αν κρατήσεις μια συνταγή και έχεις βάλει κλειδί AI, το AI διαβάζει τη σελίδα και αποθηκεύει υλικά και βήματα στο σπίτι σας.')}</li>
    <li>${t('Κράτησέ τα για προσωπική χρήση. Μην τα αναδημοσιεύεις και μην τα πουλάς.')}</li>
    <li>${t('Κάθε site έχει τους δικούς του όρους και κάποια δεν επιτρέπουν ανάγνωση από AI. Εσύ έχεις την ευθύνη να τους τηρείς.')}</li></ul></div>
    <button class="primary" data-act="rightsok">${t('Το κατάλαβα')}</button>`, 'rights');
const deal = () => F.deck(sources(), state.meals, passed(), queue.map(x => x.url), Math.random, F.PER);
function discoverSheet() {
  if (!knows()) return rightsSheet();
  if (!domains().length) return sourcesSheet();
  if (pending(domains())) return load(domains()).then(discoverSheet);
  cards = deal(); kept = 0; last = null;
  openSheet((guide ? `<p class="soft where">${t('Βήμα {n} από {all}', { n: 3, all: 4 })}</p>` : '') + head(t('Ανακάλυψε συνταγές'), t('Σύρε δεξιά όσες σου αρέσουν. Μπαίνουν μόνες τους στα Φαγητά.')) + (guide ? `<div class="goal"><progress max="${GOAL}" value="0"></progress><button class="primary" data-act="introgo" data-n="4">${t('Συνέχεια')}</button></div>` : '') + `<div id="disc"></div><div class="yesno"><button data-act="judge" data-v="" aria-label="${t('Όχι, επόμενη')}">${I.x}</button><button class="plain" data-act="unjudge">${t('Πίσω')}</button><button class="yes" data-act="judge" data-v="1" aria-label="${t('Μου αρέσει, κράτησέ την')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20C5 15 3 11.500 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500c0 3-2 6.500-9 11.500z"/></svg></button></div>
    <p class="soft count" aria-live="polite"></p><div class="queue">${queueRow()}</div>${ai().key ? '' : `<p class="soft">${t('Για να συμπληρώνονται μόνα τους υλικά και βήματα, βάλε κλειδί AI στις Ρυθμίσεις.')}</p>`}<div class="rows">${act('paste', link, t('Επικόλληση πολλών links'))}</div>${rightsLine()}`, 'discover');
  drawCard();
}
// With an AI key, each enabled source can give more cards. Only on a tap, because it may cost money.
let finding = '';
const moreCards = () => ai().key ? Object.values(state.sources).filter(x => x.on).map(fetchButton).join('') : '';
const fetchButton = x => `<button class="plain" data-act="srcfetch" data-id="${esc(x.id)}"${finding ? ' disabled' : ''}>${finding === x.id ? t('Ψάχνω στο {site}…', { site: esc(x.domain) }) : t('Φέρε κάρτες από {site} με AI', { site: esc(x.domain) })}</button>`;
async function fetchCards(id) {
  const x = state.sources[id]; if (!x || finding) return;
  finding = id; const show = () => { if (sheet.dataset.view === 'discover') { if (!cards.length) drawCard(); } else refreshSettings(); }; show();
  try {
    const have = A.upToDate(x).recipes, list = await R.findCards(ai(), x.domain, have.map(r => r.u)), now = state.sources[id];
    if (now && list.length) store.set('sources', id, { recipes: [...(now.recipes || []), ...list].slice(-400) });
    toast(list.length ? tn(list.length, 'Ήρθε 1 κάρτα από {site}.', 'Ήρθαν {n} κάρτες από {site}.', { site: x.domain }) : t('Το AI δεν βρήκε συνταγές στο {site}. Μένει η αναζήτηση στο Google.', { site: x.domain }), 6000);
  } catch (e) { console.error(e); toast(aiError(e), 6000); }
  finally { finding = ''; show(); }
}
/* ---------- Sources by language ---------- */
const srcOf = d => Object.values(state.sources).find(x => x.domain === d);
const shutTag = d => ai().key && shut('https://' + d) ? `<small class="warn">${esc(shutNote())}</small>` : '';
const srcRow = (name, domain, sub) => `<button class="sw" role="switch" aria-checked="${!!srcOf(domain)?.on}" data-act="srcpick" data-d="${esc(domain)}"><span class="t">${esc(name)}<small>${esc(domain)}${sub ? ', ' + sub : ''}</small>${shutTag(domain)}</span><i></i></button>`;
function sourcePicker() {
  const mine = Object.values(state.sources).filter(x => !placeOf(x.domain)), group = l => `<div class="rows">${PLACES[l].map(x => srcRow(x.name, x.domain, x.cards ? '' : t('μόνο αναζήτηση'))).join('')}</div>`, rest = Object.keys(PLACES).filter(l => l !== food());
  return group(food()) + (mine.length ? `<h2>${t('Δικές σας')}</h2><div class="rows">${mine.map(x => srcRow(x.name, x.domain, x.recipes?.length ? tn(x.recipes.length, '1 συνταγή', '{n} συνταγές') : t('μόνο αναζήτηση'))).join('')}</div>${ai().key ? mine.filter(x => x.on).map(fetchButton).join('') : ''}` : '')
    + `<h2>${t('Άλλο site')}</h2><form class="add" data-form="source"><input name="site" aria-label="${t('Διεύθυνση νέας πηγής')}" placeholder="${t('π.χ. cookpad.com')}" inputmode="url" autocapitalize="off" autocomplete="off"><button class="primary">${t('Πρόσθεσε')}</button></form><p class="soft keep">${ai().key ? t('Πρόσθεσέ το και μετά πάτα «Φέρε κάρτες».') : t('Για κάρτες από άλλο site χρειάζεται κλειδί AI, από τις Ρυθμίσεις. Χωρίς κλειδί δίνει μόνο αναζήτηση στο Google.')}</p>`
    + `<h2>${t('Σε άλλες γλώσσες')}</h2>` + rest.map(l => `<details class="lng"${PLACES[l].some(x => srcOf(x.domain)?.on) ? ' open' : ''}><summary>${FOOD_LANGS[l].name}</summary>${group(l)}</details>`).join('');
}
function sourcesSheet() {
  openSheet(head(t('Από πού θέλετε συνταγές;'), t('Διάλεξε 2-3. Αλλάζουν όποτε θέλεις.')) + sourcePicker() + `<div class="stick"><button class="primary" data-act="discover">${t('Ανακάλυψε')}</button></div>`, 'sources');
}
/* ---------- Setting up the home ---------- */
// intro: 0 = a new home that hasn't done it. guide = the step being shown now, 0 = none.
const GOAL = 10; let guide = 0, asked = false;
const chips = () => `<div class="chips" role="group" aria-label="${t('Τι δεν τρώτε')}">${Object.entries(AVOID).map(([k, x]) => `<button data-act="avoid" data-k="${k}" aria-pressed="${nope().includes(k)}">${t(x[0])}</button>`).join('')}</div>`;
function introSheet(n = guide) {
  guide = n; if (n === 3) return discoverSheet();
  const s = settings(), nav = (to, label = t('Συνέχεια')) => `<button class="primary" data-act="introgo" data-n="${to}">${label}</button>`;
  const back = n > 1 ? `<button class="plain" data-act="introgo" data-n="${n === 4 ? 2 : n - 1}">${t('Πίσω')}</button>` : '', skip = `<button class="plain" data-act="introend">${t('Παράλειψη')}</button>`;
  const page = {
    1: () => head(t('Καλώς ήρθατε!'), t('Σε λίγα βήματα έχετε πρόγραμμα για όλη την εβδομάδα.')) + `<div class="rows"><label class="tpl">${t('Γλώσσα συνταγών')}<select data-food>${Object.entries(FOOD_LANGS).map(([v, l]) => `<option value="${v}"${food() === v ? ' selected' : ''}>${l.name}</option>`).join('')}</select></label><div class="step"><span>${t('Μερίδες ανά γεύμα')}</span><button data-act="por" data-d="-1" aria-label="${t('Λιγότερες')}">−</button><b>${s.portions}</b><button data-act="por" data-d="1" aria-label="${t('Περισσότερες')}">+</button></div></div>
      <p class="soft keep">${t('Σας περιμένουν ήδη {n} φαγητά, με υλικά και βήματα.', { n: Object.keys(state.meals).length })}</p>${nav(2)}`,
    2: () => head(t('Τι δεν τρώτε;'), t('Δεν θα τα προτείνω. Αν τρώτε τα πάντα, προχώρα.')) + chips() + `<p class="soft keep">${t('Κρίνω από τα ονόματα και τα υλικά. Για αλλεργίες, έλεγχε πάντα τη συνταγή.')}</p><h2>${t('Από πού θέλετε συνταγές;')}</h2><p class="soft keep">${t('Διάλεξε 2-3. Αλλάζουν όποτε θέλεις.')}</p>${sourcePicker()}<div class="stick">${nav(3)}</div>`,
    4: () => head(t('Έτοιμοι!'), kept ? tn(kept, 'Κράτησες 1 συνταγή.', 'Κράτησες {n} συνταγές.') : '') + `<p>${t('Γεμίζω τις κενές μέρες της εβδομάδας, και η λίστα για ψώνια βγαίνει μόνη της. Ό,τι δεν σας αρέσει, το αλλάζεις με ένα πάτημα.')}</p><div style="height:14px"></div>${nav(5, t('Φτιάξε την εβδομάδα'))}${ai().key ? '' : `<p class="soft keep">${t('Για να συμπληρώνονται μόνα τους υλικά και βήματα στις συνταγές που κρατάς, βάλε κλειδί AI στις Ρυθμίσεις.')}</p><button class="plain" data-act="introkey">${t('Βάλε κλειδί AI')}</button>`}`,
  }[n]();
  openSheet(`<p class="soft where">${t('Βήμα {n} από {all}', { n, all: 4 })}</p>` + page + back + (n < 4 ? skip : ''), 'intro');
}
function endIntro() { guide = 0; if (settings().intro === 0) store.set('settings', 'main', { intro: 1 }); }
sheet.addEventListener('close', () => { guide = 0; });
function drawCard() {
  // The other phone may have judged it in the meantime.
  while (cards.length && passed()[cards[0].k]) cards.shift();
  if (cards.length < 6) { const on = new Set([...cards.map(x => x.k), last?.r.k]); cards.push(...deal().filter(x => !on.has(x.k))); }
  const r = cards[0], box = $('#disc'), again = Object.values(passed()).some(Boolean);
  box.innerHTML = r ? `<article class="disc" style="${tone(r.c)}">${art(r.c, { name: r.t })}<h2>${esc(r.t)}</h2><p>${t(CATS[r.c] || '')}${r.q ? ` · <b>${t('Γρήγορη')}</b>` : ''}<br>${esc(r.from)}</p><a href="${esc(r.u)}" target="_blank" rel="noopener noreferrer" draggable="false">${link}${t('Δες τη συνταγή')}</a></article>`
    : `<p class="empty">${again || kept ? t('Τις είδες όλες!') : t('Καμία ενεργή πηγή δεν έχει έτοιμες συνταγές.')}</p>${again ? `<button class="primary quiet" data-act="rejudge">${t('Ξαναδές όσες δεν κράτησες')}</button>` : `<button class="plain" data-act="picksrc">${t('Διάλεξε πηγές')}</button>`}${moreCards()}`;
  const goal = $('.goal progress', sheet); if (goal) goal.value = Math.min(kept, GOAL);
  for (const b of sheet.querySelectorAll('[data-act=judge]')) b.disabled = !r;
  $('[data-act=unjudge]', sheet).disabled = !last;
  const mine = new Set(cards.map(x => x.k)), rest = cards.length + F.deck(sources(), state.meals, passed(), queue.map(x => x.url)).filter(x => !mine.has(x.k) && x.k !== last?.r.k).length;
  $('.count', sheet).textContent = [kept && tn(kept, 'Κράτησες 1', 'Κράτησες {n}'), !guide && rest > 0 && tn(rest, 'απομένει 1', 'απομένουν {n}')].filter(Boolean).join(' · ');
}
function judge(yes) {
  const r = cards.shift(), old = $('.disc', sheet); if (!r) return;
  if (yes) { const id = uid(); store.set('meals', id, { id, name: r.t, cat: r.c, note: '', url: r.u, ingredients: [] }); enqueue([{ url: r.u, name: r.t, cat: r.c, id }]); last = { r, id }; kept++; }
  else { store.set('settings', 'main', { passed: { [r.k]: true } }); last = { r }; }
  const ghost = old?.cloneNode(true); drawCard(); if (!ghost || calm()) return;
  ghost.classList.add('ghost'); ghost.inert = true; $('#disc').append(ghost);
  ghost.animate([{ transform: ghost.style.transform || 'none', opacity: 1 }, { transform: `translateX(${yes ? 110 : -110}%) rotate(${yes ? 12 : -12}deg)`, opacity: 0 }], { duration: 260, easing: 'ease-in' }).finished.finally(() => ghost.remove());
}
let pull = null;
sheet.addEventListener('pointerdown', e => { const c = e.isPrimary && !e.button && e.target.closest('.disc'); pull = c ? { c, x: e.clientX, y: e.clientY, dx: 0, at: Date.now() } : null; });
document.addEventListener('pointermove', e => {
  if (!pull || !e.isPrimary) return;
  const dx = e.clientX - pull.x, dy = e.clientY - pull.y;
  if (!pull.on) { if (Math.abs(dx) < 10) return; if (e.pointerType !== 'mouse' && Math.abs(dx) < Math.abs(dy)) { pull = null; return; } pull.on = true; }
  pull.dx = dx; pull.c.style.transform = `translateX(${dx}px) rotate(${dx / 30}deg)`; pull.c.dataset.go = Math.abs(dx) < 90 ? '' : dx > 0 ? 'yes' : 'no';
});
function endPull(go) {
  const d = pull; pull = null; if (!d?.on || !d.c.isConnected) return;
  // With a mouse, releasing on the link also counts as a tap.
  held = true; setTimeout(() => { held = false; });
  if (go && Math.abs(d.dx) >= 90) return judge(d.dx > 0);
  d.c.dataset.go = ''; d.c.style.transform = ''; if (!calm()) d.c.animate([{ transform: `translateX(${d.dx}px) rotate(${d.dx / 30}deg)` }, { transform: 'none' }], { duration: 180, easing: 'ease-out' });
}
document.addEventListener('pointerup', e => { if (e.isPrimary) endPull(true); });
document.addEventListener('pointercancel', () => endPull(false));
function pasteSheet() {
  openSheet(head(t('Επικόλληση πολλών links'), t('Π.χ. μια ολόκληρη σημείωση. Κρατάω μόνο τα links και διαβάζω τις συνταγές μία μία.'))
    + (ai().key ? `<form data-form="links"><label>${t('Links συνταγών')}<textarea name="links" rows="8" autocapitalize="off" spellcheck="false" placeholder="https://"></textarea></label><button class="primary">${t('Διάβασέ τα')}</button></form><div class="queue">${queueRow()}</div>${rightsLine()}`
      : `<p>${t('Για να διαβάζω links, βάλε πρώτα κλειδί AI στις Ρυθμίσεις.')}</p><button class="primary" data-act="settings">${t('Ρυθμίσεις')}</button>`));
}

/* ---------- Reading in the background ---------- */
const QUEUE = 'cooking-queue', loadQueue = () => { try { return F.readQueue(localStorage.getItem(QUEUE)); } catch { return []; } };
let queue = loadQueue(), working = false, rest = 0, rests = 0, stuck = '', doneNow = 0;
// Only for the home that is open, and not for deleted meals.
const waiting = () => queue.filter(x => x.home === house.home && (!x.id || state.meals[x.id]));
// A site the AI can't read: 3 different recipes without a result and no success. Applies to the whole home, separately for each AI.
// settings.sites['claude pingodoce.pt'] = the pages that failed, or ['ok'] once one has been read.
const LIMIT = 3, siteKey = url => `${ai().ai} ${siteOf(url)}`;
function siteOf(url) {
  const h = hostOf(url); // ricette.site.it → site.it, if that is the source
  for (let d = h; d.includes('.'); d = d.slice(d.indexOf('.') + 1)) if (placeOf(d) || srcOf(d)) return d;
  return h;
}
const siteLog = k => { const a = settings().sites?.[k]; return Array.isArray(a) ? a : []; };
const shut = url => siteLog(siteKey(url)).length >= LIMIT, shutNote = () => t('Το {ai} δεν διαβάζει αυτό το site', { ai: aiName() });
function siteRead(url, ok) {
  if (R.video(url)) return;
  const k = siteKey(url), old = siteLog(k), key = F.urlKey(url); if (old[0] === 'ok' || !ok && old.includes(key)) return;
  const now = ok ? ['ok'] : [...old, key].slice(0, LIMIT); store.set('settings', 'main', { sites: { [k]: now } });
  if (!ok && now.length === LIMIT && old.length < LIMIT) toast(t('Το {ai} δεν διαβάζει το {site}, οπότε σταμάτησα να το δοκιμάζω.', { ai: aiName(), site: k.split(' ')[1] }), 8000);
}
const paused = x => !x.force && !x.bad && shut(x.url), live = x => !x.bad && !paused(x);
function saveQueue(a) { queue = a; try { localStorage.setItem(QUEUE, JSON.stringify(a)); } catch {} drawQueue(); }
function enqueue(items) {
  const have = new Set(queue.map(x => x.key)), add = items.map(x => ({ id: '', name: '', cat: '', tries: 0, bad: false, ...x, key: F.urlKey(x.url), home: house.home })).filter(x => !have.has(x.key));
  saveQueue([...queue, ...add]); work(); return add.length;
}
// First those planned from today onwards, in day order. Any that failed go to the back, so they don't hold up the rest.
const nextUp = () => F.byPlan(waiting().filter(live), state.weeks, L.iso(new Date()));
function queueSay() {
  const n = waiting().filter(live).length;
  return !n ? '' : !ai().key || stuck === 'key' ? tn(n, '1 συνταγή περιμένει κλειδί AI', '{n} συνταγές περιμένουν κλειδί AI')
    : stuck === 'credit' ? tn(n, '1 συνταγή περιμένει: τελείωσε το υπόλοιπο ή το όριο εξόδων στο AI', '{n} συνταγές περιμένουν: τελείωσε το υπόλοιπο ή το όριο εξόδων στο AI') : stuck === 'quota' && !R.AIS[ai().ai].paid ? tn(n, '1 συνταγή περιμένει: τελείωσε το δωρεάν όριο για την ώρα', '{n} συνταγές περιμένουν: τελείωσε το δωρεάν όριο για την ώρα')
    : !navigator.onLine || stuck ? tn(n, '1 συνταγή περιμένει να απαντήσει το AI', '{n} συνταγές περιμένουν να απαντήσει το AI') : tn(n, 'Διαβάζω 1 συνταγή', 'Διαβάζω {n} συνταγές');
}
function queueRow() {
  const all = waiting(), bad = all.filter(x => !live(x)).length, say = queueSay(); if (!all.length) return '';
  return `<button class="act" data-act="queue">${I.spark}<span>${[say, bad && tn(bad, '1 δεν διαβάστηκε', '{n} δεν διαβάστηκαν')].filter(Boolean).join(' · ')}</span></button>`;
}
const gaps = () => F.gaps(state.meals, waiting().flatMap(x => [x.id, x.key]), u => ai().ai !== 'gemini' && R.video(u) ? 'video' : ai().key && shut(u) ? 'site' : '');
function gapRow() {
  const { read, manual } = gaps(), n = ai().key ? read.length : 0, k = manual.length;
  return n || k ? `<button class="act" data-act="gaps">${I.book}<span>${n ? tn(n, 'Συμπλήρωσε 1 συνταγή που της λείπουν βήματα ή υλικά', 'Συμπλήρωσε {n} συνταγές που τους λείπουν βήματα ή υλικά') : tn(k, 'Ξεκαθάρισε 1 συνταγή χωρίς βήματα', 'Ξεκαθάρισε {n} συνταγές χωρίς βήματα')}</span></button>` : '';
}
function gapList() {
  const { read, manual } = gaps(), now = L.weekOf(new Date()), can = ai().key && read.length;
  const why = { link: t('Χωρίς link'), video: t('Βίντεο: το διαβάζει μόνο το Gemini'), page: t('Η σελίδα της δεν είχε βήματα'), site: shutNote() };
  const at = m => L.plannedIn(state.weeks, m.id, now).map(x => dateText(x.w, x.i)).join(', ');
  return (can ? `<p class="soft keep">${t('Διαβάζω τη σελίδα κάθε συνταγής και προσθέτω μόνο ό,τι λείπει. Όσα έχετε γράψει δεν αλλάζουν.')}${R.AIS[ai().ai].paid ? ' ' + t('Θα διαβαστούν με {name}, που χρεώνει κάθε συνταγή.', { name: aiName() }) : ''}</p>
      <button class="primary" data-act="fillgaps">${tn(read.length, 'Διάβασε 1 συνταγή', 'Διάβασε {n} συνταγές')}</button><details class="names"><summary>${t('Δες ποιες')}</summary><p class="soft">${read.map(m => esc(m.name)).join(' · ')}</p></details>` : '')
    + (manual.length ? `<h2>${t('Θέλουν απόφαση')}</h2><p class="soft keep">${t('Αυτές δεν μπορώ να τις διαβάσω. Κράτα όσες θέλετε όπως είναι, σβήσε τις υπόλοιπες ή πάτησε το όνομα για να βάλεις link ή βήματα.')}</p>
      <div class="rows">${manual.map(({ m, why: w }) => `<div class="q tidy"><button class="t" data-act="meal" data-id="${esc(m.id)}"><b>${esc(m.name)}</b><span class="soft">${why[w]}${at(m) ? ' · ' + t('Στο πρόγραμμα: {days}', { days: at(m) }) : ''}</span></button><span class="do"><button data-act="gapkeep" data-id="${esc(m.id)}" aria-label="${t('Κράτα: {name}', { name: esc(m.name) })}">${t('Κράτα')}</button><button class="danger" data-act="gapdel" data-id="${esc(m.id)}" aria-label="${t('Σβήσε: {name}', { name: esc(m.name) })}">${t('Σβήσε')}</button></span></div>`).join('')}</div>
      ${manual.length > 1 ? `<button class="plain" data-act="gapkeep">${t('Κράτα τες όλες')}</button>` : ''}` : '') || `<p class="empty">${t('Όλα τακτοποιημένα!')}</p>`;
}
function gapSheet() { openSheet(head(t('Συνταγές που τους λείπει κάτι')) + `<div id="gaplist">${gapList()}</div>`, 'gaps'); }
function drawGaps() { if (sheet.open && sheet.dataset.view === 'gaps') { const h = gapList(), x = $('#gaplist'); if (x.innerHTML !== h) x.innerHTML = h; } }
function drawQueue() {
  for (const x of document.querySelectorAll('.queue')) { const h = x.matches('.gaps') ? gapRow() : queueRow(); if (x.innerHTML !== h) x.innerHTML = h; }
  if (sheet.open && sheet.dataset.view === 'queue') $('#qlist').innerHTML = queueList();
  drawGaps();
}
// Those that weren't read and stay incomplete in Meals. asking = the one we're asking whether to delete, '*' = all of them.
let asking = '';
const toss = x => (x.bad || paused(x)) && !!state.meals[x.id] && !(state.meals[x.id].ingredients?.length && state.meals[x.id].steps);
const plans = ids => [...new Set(ids.flatMap(id => L.plannedIn(state.weeks, id, L.weekOf(new Date())).map(p => dateText(p.w, p.i))))].join(', ');
function tossOut(items) {
  const old = items.map(x => state.meals[x.id]), keys = new Set(items.map(x => x.key)), back = queue.filter(x => keys.has(x.key));
  asking = ''; for (const m of old) store.del('meals', m.id); saveQueue(loadQueue().filter(x => !keys.has(x.key)));
  toast(tn(old.length, 'Διαγράφηκε: {name}', 'Διαγράφηκαν {n} φαγητά', { name: old[0]?.name }), 0, () => { for (const m of old) store.set('meals', m.id, m); saveQueue([...loadQueue().filter(x => !keys.has(x.key)), ...back]); });
}
function queueList() {
  const next = nextUp(), off = waiting().filter(x => shut(x.url) && !x.force), bad = waiting().filter(x => x.bad && !off.includes(x)), key = ai().key && stuck !== 'key', row = x => asking === x.key && toss(x) ? `<div class="q tidy"><span class="t"><b>${esc(state.meals[x.id].name)}</b><span class="soft">${t('Να σβηστεί και από τα Φαγητά;')}${plans([x.id]) ? ' ' + t('Στο πρόγραμμα: {days}', { days: plans([x.id]) }) : ''}</span></span><span class="do"><button data-act="qdrop" data-id="${esc(x.key)}">${t('Κράτα')}</button><button class="danger" data-act="qdel" data-id="${esc(x.key)}">${t('Σβήσε')}</button></span></div>` : `<div class="q"><span class="t"><b>${esc(state.meals[x.id]?.name || x.name || F.urlName(x.url))}</b><span class="soft">${esc(hostOf(x.url))}</span></span>${x.bad || off.includes(x) ? `<button data-act="qretry" data-id="${esc(x.key)}">${t('Ξανά')}</button>` : ''}<button class="icon" data-act="${toss(x) ? 'qask' : 'qdrop'}" data-id="${esc(x.key)}" aria-label="${t('Βγάλε από την αναμονή: {name}', { name: esc(x.name || F.urlName(x.url)) })}">${I.x}</button></div>`;
  const part = (h, a, note) => a.length ? `<h2>${h}</h2>${note ? `<p class="soft keep">${note}</p>` : ''}<div class="rows">${a.map(row).join('')}</div>` : '';
  const lost = waiting().filter(toss), days = lost.length > 1 && asking === '*' ? plans(lost.map(x => x.id)) : '';
  const all = lost.length > 1 ? `<button class="plain danger" data-act="qclear">${asking !== '*' ? t('Σβήσε και τις {n} από τα Φαγητά', { n: lost.length }) : days ? t('Είναι στο πρόγραμμα ({days}). Πάτησε ξανά για διαγραφή', { days }) : t('Πάτησε ξανά για διαγραφή')}</button>` : '';
  const say = queueSay(), again = key && navigator.onLine && (bad.length > 1 || stuck);
  return (say ? `<p class="keep" role="status"><b>${say}</b></p>` : '') + (stuck === 'quota' && !R.AIS[ai().ai].paid ? `<p class="soft keep">${t('Ξαναδοκιμάζω μόνος μου όσο είναι ανοιχτή η εφαρμογή. Αν τελείωσε το όριο της ημέρας, συνεχίζω αύριο.')}</p>` : '')
    + (again ? `<button class="primary quiet" data-act="qagain">${bad.length ? t('Ξανά όλες') : t('Δοκίμασε τώρα')}</button>` : '')
    + part(t('Δεν διαβάστηκαν'), bad, t('Ίσως το link δεν είναι συνταγή ή η σελίδα δεν αφήνει το AI να τη διαβάσει. Όσες έχουν ήδη μπει στα Φαγητά, μένουν εκεί.')) + part(t('Σε παύση'), off, t('Το {ai} δεν διαβάζει αυτά τα sites, οπότε δεν τα δοκιμάζω άλλο. Με «Ξανά» δοκιμάζω μία συνταγή, και αν διαβαστεί συνεχίζουν όλες.', { ai: aiName() })) + all + part(t('Πρώτα, για το πρόγραμμά σας'), next.filter(x => x.planned)) + part(t('Στη σειρά'), next.filter(x => !x.planned)) || `<p class="empty">${t('Διαβάστηκαν όλες.')}</p>`;
}
const queueSheet = () => { asking = ''; openSheet(head(t('Συνταγές σε αναμονή'), t('Διαβάζονται όσο η εφαρμογή είναι ανοιχτή σε αυτό το κινητό.')) + `<div id="qlist">${queueList()}</div>`, 'queue'); };
const ready = () => store && ['in', 'local'].includes(auth) && state.settings.main && ai().key && navigator.onLine;
function pause(ms, why) { stuck = why; clearTimeout(rest); rest = setTimeout(() => { rest = 0; work(); }, ms); drawQueue(); }
function useAi(id) { R.saveMine(house.email, { ai: id }); stuck = ''; clearTimeout(rest); rest = rests = 0; setTimeout(work); }
// One at a time, and in only one open tab.
async function work() {
  if (working || rest || !ready() || stuck === 'key' || stuck === 'credit' || !waiting().some(live)) return;
  working = true;
  try { await (navigator.locks ? navigator.locks.request(QUEUE, { ifAvailable: true }, l => l && readNext()) : readNext()); }
  catch (e) { console.error(e); pause(60e3, 'ai'); } finally { working = false; }
  if (!rest) rest = setTimeout(() => { rest = 0; work(); }, R.AIS[ai().ai].paid ? 1000 : 4000); // a small gap in between, for the per-minute limit
}
async function readNext() {
  queue = loadQueue(); const x = nextUp()[0]; if (!x) return drawQueue();
  const change = f => saveQueue(loadQueue().flatMap(y => y.key === x.key ? f(y) : [y])), mine = () => ready() && x.home === house.home;
  const m = state.meals[x.id]; if (m?.ingredients?.length && m.steps) return change(() => []);
  stuck = ''; drawQueue();
  const use = ai(); let r; try { r = await R.readRecipe(use, { ...R.fromText({ title: x.name, url: x.url }), ...(x.cat && { cat: x.cat }) }); }
  catch (e) {
    if (e.code === 'key' || e.code === 'credit') { stuck = e.code; return drawQueue(); }
    if (e.code === 'site' || e.code === 'video') { rests = 0; if (e.code === 'site') siteRead(x.url, false); return change(y => [{ ...y, tries: y.tries + 1, bad: true, force: false }]); }
    if (!navigator.onLine) return pause(30e3, 'ai');
    // The limit isn't the recipe's fault. Other errors send it to the end, so it doesn't hold up the rest.
    if (e.code !== 'quota') saveQueue([...loadQueue().filter(y => y.key !== x.key), { ...x, planned: undefined, tries: x.tries + 1, bad: x.tries >= 2 }]);
    return pause(Math.min(60, 2 * 2 ** rests++) * 60e3, e.code === 'quota' ? 'quota' : 'ai');
  }
  rests = 0;
  // While the meal is open for editing, saving would erase whatever we write.
  while (x.id && sheet.open && $('[data-form=meal]', sheet)?.dataset.id === x.id) await new Promise(ok => sheet.addEventListener('close', ok, { once: true }));
  if (!mine() || !loadQueue().some(y => y.key === x.key)) return;
  siteRead(x.url, !!r);
  if (!r) return change(y => [{ ...y, tries: y.tries + 1, bad: true, force: false }]);
  const now = x.id ? state.meals[x.id] : Object.values(state.meals).find(m => F.urlKey(m.url) === x.key), extra = r.servings || r.cat === 'sweet' ? '' : t('Δεν έγραφε μερίδες, υπέθεσα 4.');
  if (now) { const p = F.missing(now, r, extra); if (!now.steps && !p.steps) p.tried = x.key; if (use.food !== 'el' && r.name && /[\u0370-\u03ff]/.test(now.name)) p.name = r.name; if (Object.keys(p).length) store.set('meals', now.id, p); }
  else if (!x.id) { const id = uid(), { servings, ...rest } = r; store.set('meals', id, { ...rest, id, name: r.name || F.urlName(x.url), note: [r.note, extra].filter(Boolean).join(' '), url: x.url }); }
  doneNow++; change(() => []);
  if (!waiting().some(live)) { if (!undoFn) toast(tn(doneNow, 'Διαβάστηκε 1 συνταγή. Ρίξε μια ματιά στις ποσότητες.', 'Διαβάστηκαν {n} συνταγές. Ρίξε μια ματιά στις ποσότητες.'), 6000); doneNow = 0; }
}
addEventListener('storage', e => { if (e.key === QUEUE) { queue = loadQueue(); drawQueue(); } });
addEventListener('online', () => { if (stuck === 'ai') { clearTimeout(rest); rest = 0; } work(); });

// i = 0–6 for a day or 'sweet' for the week's dessert
const slotMeal = i => state.meals[i === 'sweet' ? week()?.sweet : week()?.days?.[i]?.meal];
const setSlot = (i, m) => i === 'sweet' ? store.set('weeks', weekId, { sweet: m.id }) : setDay(i, L.mealDay(m));
function altSheet(i) {
  const meal = slotMeal(i); if (!meal) return;
  const planned = [...Object.values(week()?.days || {}).map(d => d.meal), week()?.sweet].filter(Boolean);
  if (pending(domains())) return load(domains()).then(() => altSheet(i));
  const own = A.similarMeals(meal, menu(), planned), srcs = sources();
  const row = (name, attrs, url) => `<div class="alt">${L.safeUrl(url) ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)}</a>` : `<span>${esc(name)}</span>`}<button data-act="altpick" data-i="${i}" ${attrs} aria-label="${t('Βάλε: {name}', { name: esc(name) })}">${t('Βάλε')}</button></div>`;
  openSheet(head(t('Παρόμοια'), t('Αντί για {name}', { name: esc(meal.name) }))
    + (own.length ? `<h2>${t('Από τα δικά σας')}</h2><div class="rows">${own.map(m => row(m.name, `data-id="${esc(m.id)}"`, m.url)).join('')}</div>` : '')
    + srcs.map(s => `<h2>${esc(s.name)}</h2><div class="rows">${A.similarFrom(s, meal).map(r => row(r.t, `data-src="${esc(s.id)}" data-u="${esc(r.u)}"`, r.u)).join('')}<a class="pick more" href="${esc(A.searchUrl(s, meal, food()))}" target="_blank" rel="noopener noreferrer">${link}${t('Ψάξε στο {site}', { site: esc(s.domain) })}</a></div>`).join('')
    + (srcs.length ? '' : `<p class="empty">${t('Καμία ενεργή πηγή. Ενεργοποίησε κάποια από τις Ρυθμίσεις.')}</p>`)
    + `<h2>${t('Βρήκες κάτι άλλο;')}</h2><form data-form="found" data-i="${i}"><label>${t('Όνομα')}<input name="name" required autocomplete="off"></label><label>Link<input name="url" type="url" inputmode="url" placeholder="https://" required autocomplete="off"></label><button class="primary">${t('Βάλε το στο πρόγραμμα')}</button></form>
    <button class="plain" data-act="sources" style="margin-top:8px">${t('Διαχείριση πηγών')}</button>`);
}
// New meal from a link: it joins the collection and takes the old one's place, and we ask for its ingredients.
function useFound(i, name, url, cat) {
  const have = Object.values(state.meals).find(m => m.url === url);
  const m = have || { id: uid(), name, cat, note: '', url, ingredients: [] };
  if (!have) store.set('meals', m.id, m);
  setSlot(i, m);
  if (m.ingredients?.length) { sheet.close(); return; }
  delArmed = false; mealSheet(m.id); toast(t('Μπήκε. Πρόσθεσε τα υλικά για τα ψώνια.'));
}
function sweetSheet() {
  const m = state.meals[week()?.sweet], a = 'data-i="sweet"'; if (!m) return sweetPick();
  openSheet(cover('sweet', m, esc(m.name), t('Γλυκό της εβδομάδας'), esc(m.note)) + (canCook(m) ? `<button class="primary" data-act="cook" data-id="${esc(m.id)}">${t('Φτιάξε το')}</button>` : '')
    + `<div class="rows">${link2(m)}${act('sweetpick', I.swap, t('Διάλεξε άλλο γλυκό'))}${act('alt', I.like, t('Δείξε παρόμοια'), a)}${act('sweet', I.bin, t('Χωρίς γλυκό'), 'data-id=""', 'danger')}</div>`);
}
function sweetPick() {
  const cur = week()?.sweet;
  openSheet(head(t('Γλυκό της εβδομάδας')) + `<div class="rows">${Object.values(state.meals).filter(m => m.cat === 'sweet').map(m => `<button class="pick pic" data-act="sweet" data-id="${esc(m.id)}" aria-current="${cur === m.id}">${tile('sweet', m)}<span class="t"><b>${esc(m.name)}</b><span class="soft">${esc(m.note)}</span></span></button>`).join('') || `<p class="empty">${t('Πρόσθεσε γλυκά από τα Φαγητά.')}</p>`}</div>`);
}
// The database updates the screen a little after the change, so we wait.
const refreshSettings = () => setTimeout(() => { const again = { settings: settingsSheet, sources: sourcesSheet, intro: introSheet }[sheet.dataset.view]; if (!again) return; const y = sheet.scrollTop; again(); sheet.scrollTop = y; }, 60);
// Who has access. Missing while the Firestore rules don't support invitations.
function houseHtml() {
  const rows = (o, mine) => Object.entries(o).sort((a, b) => a[1].at - b[1].at).map(([id, d]) => `<div class="mem"><span class="who">${esc(id)}${id === house.email ? `<small>${t('Εσύ')}</small>` : ''}</span>${id === house.email || (mine && d.by === id) ? '' : `<button class="icon" data-act="uninvite" data-id="${esc(id)}" aria-label="${t('Αφαίρεση: {name}', { name: esc(id) })}">${I.x}</button>`}</div>`).join('');
  const add = (k, label) => `<form class="add" data-form="invite" data-k="${k}" style="margin-top:10px"><input name="email" inputmode="email" aria-label="${label}" placeholder="Gmail" autocapitalize="off" autocomplete="off"><button class="primary">${t('Κάλεσε')}</button></form>`;
  const guests = rows(house.guests);
  return `<p class="soft" style="margin-bottom:8px">${t('Βλέπουν και αλλάζουν το ίδιο πρόγραμμα και τα ίδια ψώνια.')}</p><div class="rows">${rows(house.members, true)}</div>${add('ours', t('Email για το σπίτι σας'))}
    ${house.admin ? `<h2>${t('Άλλα σπίτια')}</h2><p class="soft" style="margin-bottom:8px">${t('Ξεκινούν με δικό τους πρόγραμμα. Δεν βλέπουν το δικό σας, ούτε εσείς το δικό τους.')}</p>${guests ? `<div class="rows">${guests}</div>` : ''}${add('new', t('Email για νέο σπίτι'))}` : ''}`;
}
// Each section opens with a tap and shows its current setting from the outside.
const setOpen = new Set();
const sec = (k, icon, title, now, body) => `<details class="set" data-k="${k}"${setOpen.has(k) ? ' open' : ''}><summary>${icon}<span>${title}${now ? `<small>${now}</small>` : ''}</span></summary><div>${body}</div></details>`;
// Which AI Settings is showing, and what its test returned.
let aiTab = '', aiTry = null;
function aiHtml() {
  const who = aiTab || ai().ai, x = R.AIS[who], has = R.keyFor(myAi(), who), on = ai().ai === who && has, link = `<a href="${x.keys}" target="_blank" rel="noopener noreferrer">${x.site}</a>`;
  return `<p class="soft" style="margin-bottom:8px">${t('Διαβάζει υλικά και βήματα από link, κείμενο ή φωτογραφία. Το κλειδί μένει μόνο σε αυτό το κινητό: ο καθένας βάζει το δικό του.')}</p>
    <div class="seg" role="group" aria-label="${t('Ποιο AI')}">${Object.entries(R.AIS).map(([k, a]) => `<button data-act="aipick" data-id="${k}" aria-pressed="${k === who}">${a.name}</button>`).join('')}</div>
    <p class="soft" style="margin:10px 0 8px">${{
      gemini: t('Δωρεάν, αλλά διαβάζει περιορισμένες συνταγές τη μέρα. Πάρε κλειδί από το {link}.', { link }),
      claude: t('Χρεώνει κάθε συνταγή, συνήθως κάτω από 1 σεντ. Πάρε κλειδί API από το {link}. Η συνδρομή στο Claude δεν αρκεί μόνη της.', { link }),
      openai: t('Χρεώνει κάθε συνταγή, συνήθως λίγα σεντ. Πάρε κλειδί API από το {link}. Η συνδρομή στο ChatGPT δεν αρκεί μόνη της.', { link }),
    }[who]}${x.paid ? ' ' + t('Βάλε εκεί και μηνιαίο όριο εξόδων.') : ''}</p>
    <form class="add" data-form="aikey"><input name="key" type="password" aria-label="${t('Κλειδί AI')}" placeholder="${has ? t('Αποθηκευμένο ✓') : t('Επικόλλησε το κλειδί')}" autocomplete="off"><button class="primary">${t('Βάλε')}</button></form>
    ${has ? `<button class="plain" data-act="aidrop" data-id="${who}">${t('Αφαίρεσε το κλειδί')}</button>` : ''}
    ${on ? `<button class="primary quiet" data-act="aitest" ${aiTry?.busy ? 'disabled' : ''}>${aiTry?.busy ? t('Δοκιμάζω…') : t('Δοκίμασέ το')}</button><p class="soft" style="margin-top:6px">${t('Διαβάζει μία συνταγή από κάθε πηγή σας, χωρίς να αποθηκεύσει τίποτα.')}</p>` : ''}
    ${aiTry?.who === who && aiTry.rows.length ? `<div class="rows" role="status">${aiTry.rows.map(r => `<div class="q"><span class="t"><b>${r.ok ? '✓' : '✗'} ${esc(r.site)}</b><span class="soft">${esc(r.say)}</span></span></div>`).join('')}</div>` : ''}`;
}
function settingsSheet() {
  const s = settings(), o = { ...Object.fromEntries(DAY_CATS.map(c => [c, t(CATS[c])])), mix: MIX(), left: t('Περίσσευμα'), none: t('Ελεύθερη μέρα') };
  const k = Look.get();
  const mats = { material: 'Material', 'material-light': t('Material φωτεινό'), 'material-dark': t('Material σκούρο') };
  const themes = { auto: t('Αυτόματο'), light: t('Φωτεινό'), dark: t('Σκούρο') }, langs = { auto: t('Αυτόματα'), ...LANGS };
  openSheet(head(t('Ρυθμίσεις')) + sec('look', I.look, t('Εμφάνιση'), `${Look.SKINS[k.theme] ? t(Look.SKINS[k.theme].label) : `${mats[k.theme] || themes[k.theme] || themes.auto}${k.accent ? `, ${k.accent === 'you' ? t('Από το φόντο') : t(Look.ACCENTS[k.accent]?.label || 'Μελί')}` : ''}`}, ${langs[langChoice()]}`, `
    <div class="seg" role="group" aria-label="${t('Θέμα')}">${Object.entries(themes).map(([v, l]) => `<button data-act="look" data-theme-v="${v}" aria-pressed="${k.theme === v}">${l}</button>`).join('')}</div>
    <div class="swatches" role="group" aria-label="${t('Χρώμα')}"${Look.SKINS[k.theme] ? ' hidden' : ''}>${Object.entries(Look.ACCENTS).map(([v, a]) => `<button data-act="look" data-accent-v="${v}" aria-pressed="${k.accent === v}" style="--s:${a.fill};--o:${a.on}"><i></i>${t(a.label)}</button>`).join('')}${Look.you() ? `<button data-act="look" data-accent-v="you" aria-pressed="${k.accent === 'you'}" style="--s:${Look.you()};--o:#fff"${mats[k.theme] ? '' : ' hidden'}><i></i>${t('Από το φόντο')}</button>` : ''}</div>
    <p class="soft" style="margin:14px 0 6px">${t('Έτοιμα θέματα')}</p><div class="skins" role="group" aria-label="${t('Έτοιμα θέματα')}">${Object.entries(Look.SKINS).map(([v, a]) => `<button data-act="look" data-theme-v="${v}" aria-pressed="${k.theme === v}"><i style="--s:${a.fill};--k:${a.card};background-image:${a.plain ? `radial-gradient(circle at 50% 36%,#ffb81c 17px,${a.bg} 18px)` : `url(themes/${v}.svg)`}"></i>${t(a.label)}</button>`).join('')}${Object.entries(mats).map(([v, l]) => `<button data-act="look" data-theme-v="${v}" aria-pressed="${k.theme === v}"><i class="${v}"></i>${l}</button>`).join('')}</div>
    <p class="soft" style="margin:14px 0 6px">${t('Γλώσσα')}</p><div class="seg langs" role="group" aria-label="${t('Γλώσσα')}">${Object.entries(langs).map(([v, l]) => `<button data-act="lang" data-v="${v}" aria-pressed="${langChoice() === v}">${l}</button>`).join('')}</div>
    <p class="soft" style="margin-top:8px">${t('Ισχύει μόνο σε αυτό το κινητό.')}</p>`) + sec('food', I.book, t('Γλώσσα συνταγών'), FOOD_LANGS[food()].name, `<p class="soft" style="margin-bottom:8px">${t('Σε αυτή γράφονται οι νέες συνταγές και η λίστα για ψώνια, για όλο το σπίτι. Ό,τι διαβάζει το AI μεταφράζεται, από όποιο site κι αν είναι.')}</p>
    <div class="rows"><label class="tpl">${t('Γλώσσα')}<select data-food>${Object.entries(FOOD_LANGS).map(([v, l]) => `<option value="${v}"${food() === v ? ' selected' : ''}>${l.name}</option>`).join('')}</select></label></div>
    <p class="soft" style="margin-top:8px">${t('Αν την αλλάξεις, μεταφράζονται και τα αρχικά φαγητά που δεν έχετε πειράξει. Οι δικές σας συνταγές μένουν όπως είναι.')}</p>`) + sec('por', I.plate, t('Μερίδες'), tn(s.portions, '1 μερίδα', '{n} μερίδες'), `<div class="rows"><div class="step"><span>${t('Μερίδες ανά γεύμα')}</span><button data-act="por" data-d="-1" aria-label="${t('Λιγότερες')}">−</button><b>${s.portions}</b><button data-act="por" data-d="1" aria-label="${t('Περισσότερες')}">+</button></div></div>
    `) + sec('tpl', I.week, t('Τι τρώμε κάθε μέρα'), '', `<p class="soft" style="margin-bottom:8px">${t('Από εδώ βγαίνουν οι προτάσεις για τις κενές μέρες.')}</p>
    <div class="rows">${DAYS().map((d, i) => `<label class="tpl">${d}<select data-tpl="${i}">${Object.entries(o).map(([k, l]) => `<option value="${k}"${s.template[i] === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`).join('')}</div>
    <p style="margin-top:16px;font-weight:600">${t('Μέρες με λίγο χρόνο')}</p><p class="soft">${t('Εκεί προτείνονται γρήγορα φαγητά.')}</p>
    <div class="hurry" role="group" aria-label="${t('Μέρες με λίγο χρόνο')}">${SHORT().map((d, i) => `<button data-act="busy" data-i="${i}" aria-label="${DAYS()[i]}" aria-pressed="${!!s.busy?.[i]}">${d}</button>`).join('')}</div>
    `) + sec('avoid', I.x, t('Τι δεν τρώτε'), nope().map(k => t(AVOID[k][0])).join(', '), chips() + `<p class="soft keep">${t('Κρίνω από τα ονόματα και τα υλικά. Για αλλεργίες, έλεγχε πάντα τη συνταγή.')}</p>`) + sec('src', I.book, t('Πηγές συνταγών'), esc(A.activeSources(state.sources).map(x => x.name).join(', ')), `<p class="soft" style="margin-bottom:8px">${t('Από εδώ βγαίνουν οι παρόμοιες συνταγές.')}</p><button class="primary quiet" data-act="picksrc" style="margin-bottom:10px">${t('Προτεινόμενες πηγές ανά γλώσσα')}</button>
    <div class="rows">${Object.values(state.sources).map(A.upToDate).sort((a, b) => (a.at || 0) - (b.at || 0)).map(x => `<div class="src"><button class="sw" role="switch" aria-checked="${!!x.on}" data-act="srcon" data-id="${esc(x.id)}"><span class="t">${esc(x.name)}<small>${esc(x.domain)}${x.recipes?.length ? ', ' + tn(x.recipes.length, '1 συνταγή', '{n} συνταγές') : ', ' + t('μόνο αναζήτηση')}</small>${shutTag(x.domain)}</span><i></i></button><button class="icon" data-act="srcdel" data-id="${esc(x.id)}" aria-label="${t('Αφαίρεση: {name}', { name: esc(x.name) })}">${I.x}</button></div>`).join('') || `<p class="empty">${t('Καμία πηγή')}</p>`}</div>
    <form class="add" data-form="source" style="margin-top:10px"><input name="site" aria-label="${t('Διεύθυνση νέας πηγής')}" placeholder="${t('π.χ. cookpad.com')}" inputmode="url" autocapitalize="off" autocomplete="off"><button class="primary">${t('Πρόσθεσε')}</button></form>
    `) + sec('ai', I.spark, t('Ανάγνωση συνταγών με AI'), ai().key ? aiName() + ' ✓' : t('Χωρίς κλειδί'), aiHtml()    ) + (synced ? sec('cal', I.week, 'Google Calendar', esc(settings().cal?.name || ''), `<div class="rows"><button class="pick" data-act="calset"><b>${settings().cal ? esc(settings().cal.name) : t('Διάλεξε ημερολόγιο')}</b><span class="soft">${settings().cal ? t('Πάτησε για να το αλλάξεις') : t('Για να στέλνεις εκεί την εβδομάδα')}</span></button></div>
    <form data-form="calprefix"><label>${t('Λέξη πριν από κάθε γεύμα')}</label><div class="add"><input name="prefix" maxlength="30" aria-label="${t('Λέξη πριν από κάθε γεύμα')}" placeholder="${t('Χωρίς')}" value="${esc(calPrefix())}" autocomplete="off"><button class="primary">${t('Βάλε')}</button></div><p class="soft" id="calprev">${calPreview(calPrefix())}</p></form>`) : '') + sec('bak', I.save, t('Αντίγραφο ασφαλείας'), '', `<p class="soft">${t('Όλα τα δεδομένα σας σε ένα αρχείο, χωρίς το κλειδί AI.')}</p>
    <button class="plain" data-act="backup">${t('Κατέβασε αντίγραφο')}</button><button class="plain" data-act="choose" data-k="restore">${t('Επαναφορά από αρχείο')}</button>
    `) + (synced && house.invites ? sec('home', I.house, t('Το σπίτι σας'), esc(house.email), houseHtml()) : '') + `<p class="soft" style="margin:18px 0 4px">${synced ? t('Το πρόγραμμα είναι κοινό για όλο το σπίτι.') : t('Τα δεδομένα μένουν μόνο σε αυτή τη συσκευή. Ο συγχρονισμός ενεργοποιείται με το Firebase.')}</p>
    <button class="plain" data-act="intro">${t('Ξανακάνε το στήσιμο του σπιτιού')}</button><p class="soft">${t('Έκδοση {v}', { v: VERSION })}${android ? `, Android app ${android}` : ''}</p>
    ${synced ? `<button class="plain" data-act="logout">${t('Αποσύνδεση')}</button>` : ''}`, 'settings');
}

/* ---------- Actions ---------- */
let delArmed = false;
const acts = {
  // The file inputs are permanently in index.html: the page may be redrawn while you're choosing a photo.
  choose({ k }) { $(`[data-file=${k}]`).click(); },
  undo() { const f = undoFn; hideToast(); f?.(); },
  place({ w, i, id }) {
    const m = state.meals[id], old = state.weeks[w]?.days?.[i], oldSweet = state.weeks[w]?.sweet || ''; if (!m) return;
    i === 'sweet' ? store.set('weeks', w, { sweet: id }) : setDay(i, L.mealDay(m), w);
    sheet.close(); weekId = w; tab = 'week'; render();
    toast(t('Μπήκε: {what}', { what: dateText(w, i) }), 0, () => i === 'sweet' ? store.set('weeks', w, { sweet: oldSweet }) : setDay(i, old || EMPTY, w));
  },
  prev() { weekId = L.addDays(weekId, -7); render(); },
  next() { weekId = L.addDays(weekId, 7); render(); },
  fridge({ i }) { fridgeSheet(i); },
  slide({ n }) { const d = $('.deck'); d.scrollTo({ left: slideX(d, n), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); },
  peek({ id }) { cookSheet(id, settings().portions); },
  eat({ i, id, from }) {
    const m = state.meals[id], w = weekId, days = week()?.days || {}, mine = L.dish(days[i]), other = from == null ? null : L.dish(days[from]); if (!m) return;
    const put = (a, b) => store.set('weeks', w, { days: { [i]: a, ...(other && { [from]: b }) } });
    put(L.mealDay(m), mine); view.scrollTop = 0;
    toast(other ? t('Άλλαξαν θέση με: {day}', { day: DAYS()[from] }) : t('Σήμερα: {name}', { name: m.name }), 0, () => put(mine, other));
  },
  hav({ n }) {
    const all = parseHave(have), x = parseHave(n)[0];
    have = (all.includes(x) ? all.filter(y => y !== x) : [...all, n]).join(', '); $('#have').value = have; fridgeFound();
  },
  when({ id }) { const m = state.meals[id]; if (m) placeSheet(m, esc(m.name)); },
  settings: settingsSheet,
  sources() { setOpen.add('src'); settingsSheet(); }, picksrc: () => sourcesSheet(), intro: () => introSheet(1),
  introgo({ n }) { if (+n < 5) return introSheet(+n === 3 && !domains().length ? 4 : +n); endIntro(); sheet.close(); tab = 'week'; render(); acts.fill(); },
  introend() { endIntro(); sheet.close(); }, introkey() { endIntro(); setOpen.add('ai'); settingsSheet(); $('[name=key]', sheet)?.scrollIntoView({ block: 'center' }); },
  avoid({ k }, b) { const on = !nope().includes(k); store.set('settings', 'main', { avoid: cleanAvoid(on ? [...nope(), k] : nope().filter(x => x !== k)) }); b.setAttribute('aria-pressed', on); },
  srcpick({ d }, b) {
    const x = srcOf(d), on = !x?.on, p = placeOf(d); if (x) store.set('sources', x.id, { on }); else if (p) store.set('sources', p.id, { id: p.id, name: p.name, domain: d, recipes: [], on, at: Date.now() });
    b.setAttribute('aria-checked', on);
  },
  srcfetch({ id }) { fetchCards(id); },
  close() { sheet.close(); },
  fill() {
    const days = L.fillWeek({ week: week(), template: settings().template, busy: settings().busy, staples: settings().staples, meals: menu(), weeks: state.weeks, weekId });
    if (Object.keys(days).length) store.set('weeks', weekId, { days });
    else toast(t('Δεν υπάρχει κάτι να προτείνω για τις κενές μέρες.'));
  },
  swap({ i }) {
    const { template, busy, staples } = settings(), tpl = template[i], quick = L.isBusy(busy, template, i), d = week()?.days?.[i];
    const cat = quick && !L.QUICK.includes(tpl) ? tpl : state.meals[d?.meal]?.cat || tpl;
    const exclude = Object.values(week()?.days || {}).map(x => x.meal).filter(Boolean);
    const m = L.suggest(cat, { meals: menu(), weeks: state.weeks, weekId, exclude, near: exclude.filter(id => id !== d?.meal), staples, quick });
    m ? setDay(i, L.mealDay(m)) : toast(quick ? t('Δεν υπάρχει άλλο γρήγορο φαγητό.') : t('Δεν υπάρχει άλλο φαγητό σε αυτή την κατηγορία.'));
  },
  day({ i }) { daySheet(+i); },
  change({ i }) { pickSheet(+i); },
  daycat({ i, c }) { pickSheet(+i, c); },
  elsewhere() { const f = $('[data-form=free]', sheet); f.hidden = false; f.elements.text.focus(); },
  pick({ i, id }) { setDay(i, L.mealDay(state.meals[id])); sheet.close(); },
  dpor({ i, d }) {
    const base = settings().portions, n = Math.min(20, Math.max(1, (week().days[i].portions || base) + +d));
    store.set('weeks', weekId, { days: { [i]: { portions: n === base ? null : n } } });
    $('.step b', sheet).textContent = n;
  },
  move({ i }) {
    openSheet(head(t('Μετακίνηση'), `${esc(dayText(weekId, i))}, ${DAYS()[i]}`) + `<p class="soft">${t('Αν η μέρα έχει ήδη κάτι, αλλάζουν θέση.')}</p>` + dayPicks('moveto', weekId, `data-from="${i}"`, (w, j) => w === weekId && j === +i));
  },
  moveto({ w, i, from }) {
    const src = weekId, a = L.dish(week().days[from]), b = L.dish(state.weeks[w]?.days?.[i]);
    const put = (x, y) => src === w ? store.set('weeks', w, { days: { [from]: x, [i]: y } }) : (setDay(from, x, src), setDay(i, y, w));
    put(b, a); sheet.close(); toast(t('Πήγε: {what}', { what: dateText(w, i) }), 0, () => put(a, b));
  },
  left({ i }) { setDay(i, L.leftDay); sheet.close(); },
  alt({ i }) { altSheet(i); },
  altpick({ i, id, src, u }) {
    if (id) { setSlot(i, state.meals[id]); sheet.close(); return; }
    const s = state.sources[src], r = s && A.upToDate(s).recipes.find(x => x.u === u); if (r) useFound(i, r.t, r.u, r.c);
  },
  parse() {
    const n = parseFloat($('#pn').value.replace(',', '.')), sweet = $('[name=cat]', sheet).value === 'sweet';
    if (!sweet && !(n > 0)) return toast(t('Γράψε για πόσες μερίδες είναι.'));
    const got = A.parseIngredients($('#ptext').value, n || 2, known(), sweet ? 1 : 2 / n);
    if (!got.length) return toast(t('Δεν βρήκα υλικά στο κείμενο.'));
    for (const r of sheet.querySelectorAll('.ing')) if (!$('.n', r).value.trim()) r.remove();
    $('#ings').insertAdjacentHTML('beforeend', got.map(ingRow).join('')); $('#ptext').value = '';
    toast(tn(got.length, 'Μπήκε 1 υλικό. Έλεγξέ το και πάτησε Αποθήκευση.', 'Μπήκαν {n} υλικά. Έλεγξέ τα και πάτησε Αποθήκευση.'));
  },
  srcon({ id }, b) { const on = !state.sources[id].on; store.set('sources', id, { on }); b.setAttribute('aria-checked', on); },
  srcdel({ id }, b) {
    const old = state.sources[id]; store.del('sources', id); b.closest('.src').remove();
    toast(t('Αφαιρέθηκε: {name}', { name: old.name }), 0, () => { store.set('sources', id, old); refreshSettings(); });
  },
  rights: rightsSheet, rightsok() { agreed = true; try { localStorage.setItem(RIGHTS, '1'); } catch {} discoverSheet(); },
  discover: discoverSheet, paste: pasteSheet, queue: queueSheet,
  judge({ v }) { judge(!!v); },
  unjudge() {
    const l = last; if (!l) return; last = null;
    if (l.id) { store.del('meals', l.id); saveQueue(queue.filter(x => x.id !== l.id)); kept--; } else store.set('settings', 'main', { passed: { [l.r.k]: false } });
    cards.unshift(l.r); setTimeout(drawCard); // after the change shows up in the data
  },
  rejudge() { const p = passed(); store.set('settings', 'main', { passed: Object.fromEntries(Object.keys(p).filter(k => p[k]).map(k => [k, false])) }); setTimeout(discoverSheet); },
  qretry({ id }) { saveQueue(queue.map(x => x.key === id ? { ...x, tries: 0, bad: false, force: true } : x)); work(); },
  gapkeep({ id }) {
    const ids = id ? [id] : gaps().manual.map(x => x.m.id), put = keep => { for (const i of ids) if (state.meals[i]) store.set('meals', i, { keep }); drawQueue(); };
    put(true); toast(tn(ids.length, 'Κρατήθηκε 1 συνταγή όπως είναι.', 'Κρατήθηκαν {n} συνταγές όπως είναι.'), 0, () => put(false));
  },
  gapdel({ id }) {
    const old = state.meals[id]; if (!old) return drawQueue();
    store.del('meals', id); drawQueue(); toast(t('Διαγράφηκε: {name}', { name: old.name }), 0, () => { store.set('meals', id, old); drawQueue(); });
  },
  gaps: gapSheet, fillgaps() { const n = enqueue(gaps().read.map(m => ({ url: m.url, id: m.id, name: m.name, cat: m.cat }))); queueSheet(); toast(tn(n, 'Μπήκε στη σειρά 1 συνταγή.', 'Μπήκαν στη σειρά {n} συνταγές.')); },
  qagain() { if (stuck !== 'key') stuck = ''; clearTimeout(rest); rest = rests = 0; const h = house.home; saveQueue(loadQueue().map(x => x.bad && x.home === h && !shut(x.url) ? { ...x, tries: 0, bad: false } : x)); work(); },
  aipick({ id }) { aiTab = id; if (R.keyFor(myAi(), id)) useAi(id); refreshSettings(); },
  aidrop({ id }) { R.saveMine(house.email, { keys: { [id]: '' } }); aiTry = null; render(); refreshSettings(); toast(t('Το κλειδί αφαιρέθηκε.')); },
  // One recipe from each source, preferably from those waiting: shows which sites allow this AI.
  async aitest() {
    if (aiTry?.busy) return;
    const use = ai(), mine = aiTry = { who: use.ai, busy: true, rows: [] }, show = () => { if (aiTry === mine && sheet.open && sheet.dataset.view === 'settings') refreshSettings(); };
    await load(domains()); const links = A.activeSources(state.sources).map(x => ({ site: x.domain, url: waiting().find(q => hostOf(q.url) === x.domain)?.url || x.recipes?.[0]?.u })).filter(x => x.url).slice(0, 3);
    show();
    for (const x of links) {
      let r = null, stop = false, say = t('Δεν βρήκε συνταγή στη σελίδα.');
      try { r = await R.readRecipe(use, R.fromText({ url: x.url })); if (r && ai().ai === use.ai) siteRead(x.url, true); } catch (e) { say = aiWhy(e, use.ai); stop = e.code !== 'site'; }
      mine.rows.push({ site: x.site, ok: !!r, say: r ? `${r.name}: ${tn(r.ingredients.length, '1 υλικό', '{n} υλικά')}` : say }); show();
      if (stop) break;
    }
    mine.busy = false; show();
  },
  qask({ id }) { asking = id; drawQueue(); $('.tidy .danger', sheet)?.focus({ preventScroll: true }); },
  qdrop({ id }) { asking = ''; saveQueue(loadQueue().filter(x => x.key !== id)); },
  qdel({ id }) { const x = waiting().filter(x => x.key === id && toss(x)); x.length ? tossOut(x) : drawQueue(); },
  qclear() { if (asking !== '*') { asking = '*'; return drawQueue(); } tossOut(waiting().filter(toss)); },
  sweets: sweetSheet,
  sweetpick: sweetPick,
  sweet({ id }) {
    const wk = weekId, old = week()?.sweet; store.set('weeks', wk, { sweet: id }); sheet.close();
    if (!id) toast(t('Αφαιρέθηκε το γλυκό'), 0, () => store.set('weeks', wk, { sweet: old }));
  },
  async share() {
    const left = list().filter(i => !i.done && !i.home).map(i => `${i.name} ${qtyText(i)}`.trim());
    const text = [...Object.values(state.extras).filter(e => !e.done).map(e => e.name), ...left].join('\n');
    if (!text) return toast(t('Δεν λείπει τίποτα.'));
    try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); toast(t('Αντιγράφηκε')); } }
    catch (e) { if (e.name !== 'AbortError') toast(t('Η κοινοποίηση απέτυχε.')); }
  },
  // Long press on the dates. A plain tap gives a hint, and from the keyboard it opens directly.
  weekhint(_, b, e) { e.detail ? toast(t('Κράτα το πατημένο για να καθαρίσεις την εβδομάδα.')) : clearSheet(); },
  clearweek() {
    const wk = weekId, old = week() || {}, put = (f, sweet) => store.set('weeks', wk, { days: Object.fromEntries(DAYS().map((_, i) => [i, f(i)])), sweet });
    put(() => ({ ...EMPTY, portions: null }), ''); sheet.close();
    toast(t('Η εβδομάδα άδειασε'), 0, () => put(i => ({ ...EMPTY, portions: null, ...old.days?.[i] }), old.sweet || ''));
  },
  cleard({ i }) { const wk = weekId, old = { portions: null, ...week().days[i] }; setDay(i, { ...EMPTY, portions: null }); sheet.close(); toast(t('Η μέρα άδειασε'), 0, () => setDay(i, old, wk)); },
  check({ id }) { const it = list().find(x => x.key === id); if (it) store.set('weeks', weekId, { checked: Object.fromEntries(it.parts.map(p => [id + '|' + p.unit, it.done ? false : p.qty])) }); },
  ranout({ id }) {
    const wk = weekId, it = list().find(x => x.key === id); if (!it) return;
    const keys = it.parts.map(p => id + '|' + p.unit), old = Object.fromEntries(keys.map(k => [k, week()?.checked?.[k] ?? false]));
    const put = (on, checked) => store.set('weeks', wk, { need: { [id]: on }, checked });
    put(true, Object.fromEntries(keys.map(k => [k, false]))); toast(t('Μπήκε στα ψώνια: {name}', { name: it.name }), 0, () => put(false, old));
  },
  staples: staplesSheet,
  staple({ id, name }, b) {
    const on = b.getAttribute('aria-checked') !== 'true';
    store.set('settings', 'main', { staples: { [id]: on ? name : false } });
    if (week()?.need?.[id]) store.set('weeks', weekId, { need: { [id]: false } });
    b.setAttribute('aria-checked', on);
  },
  extra({ id }) { store.set('extras', id, { done: !state.extras[id].done }); },
  clean() {
    const old = Object.entries(state.extras).filter(([, e]) => e.done); for (const [id] of old) store.del('extras', id);
    toast(tn(old.length, 'Σβήστηκε 1 είδος', 'Σβήστηκαν {n} είδη'), 0, () => old.forEach(([id, e]) => store.set('extras', id, e)));
  },
  cook({ id, i }) { cookSheet(id, i == null ? settings().portions : L.portionsFor(week(), +i, state.meals, settings().portions)); },
  savecook() {
    const m = readForm($('[data-form=meal]', sheet)); if (!m.name) return toast(t('Γράψε ένα όνομα.'));
    store.set('meals', m.id, m); cookSheet(m.id, settings().portions, m); toast(t('Αποθηκεύτηκε'));
  },
  timer({ n, k }) {
    const { key, label, dish, secs } = stepTimes[n][k]; unlockSound();
    if (!running(key)) setTimers([...timers.filter(x => x.key !== key), { id: uid(), key, label, dish, end: Date.now() + secs * 1000 }]);
  },
  stoptimer({ id }) {
    const old = timers.find(x => x.id === id), on = old?.end > Date.now(); setTimers(timers.filter(x => x.id !== id));
    if (on) toast(t('Το χρονόμετρο σταμάτησε'), 0, () => { if (!running(old.key)) setTimers([...timers.filter(x => x.key !== old.key), old]); });
  },
  cookview({ v }) { try { localStorage.setItem('cooking-view', v ? 'steps' : 'all'); } catch {} cookView(!!v); },
  // "Επόμενο" (next) checks the finished step. Swiping doesn't: you may just be looking.
  stepto({ d }) {
    const all = slides(), n = flowAt($('.flow', sheet)); if (d > 0 && !all[n].matches('.ingr')) $('.item', all[n]).setAttribute('aria-pressed', 'true');
    if (d > 0 && n === all.length - 1) return sheet.close();
    flowTo(n + +d, matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');
  },
  tick(_, b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); },
  async reread() {
    const f = $('[data-form=meal]', sheet), m = readForm(f), id = f.dataset.id; let r = null, why = t('Δεν μπόρεσα να διαβάσω τη συνταγή από το link.');
    if (!m.url) return toast(t('Γράψε πρώτα το link της συνταγής.'));
    openSheet(head(t('Διαβάζω τη συνταγή…'), esc(m.name)) + `<progress class="busy" aria-label="${t('Ανάγνωση')}"></progress>`);
    const mine = reading;
    try { r = await R.readRecipe(ai(), { ...R.fromText({ title: m.name, url: m.url }), cat: m.cat }); } catch (e) { why = aiWhy(e); }
    if (mine !== reading || !sheet.open) return;
    delArmed = false; mealSheet(id, r ? { ...m, steps: m.steps || r.steps, ingredients: m.ingredients.length ? m.ingredients : r.ingredients } : m);
    toast(!r ? why : m.ingredients.length ? t('Έλεγξέ την και πάτησε Αποθήκευση.') : checkIt(r), 6000);
  },
  backup() {
    const a = document.createElement('a'), url = URL.createObjectURL(new Blob([B.makeBackup(state)], { type: 'application/json' }));
    a.href = url; a.download = `weekly-cooking-${L.iso(new Date())}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 60e3);
    toast(t('Το αντίγραφο πήγε στις λήψεις σου.'));
  },
  async restore() {
    const next = restoring, old = structuredClone(Object.fromEntries(B.COLS.map(c => [c, state[c]]))); restoring = null; if (!next) return;
    try { await store.replace(next); } catch (e) { return toast(t('Η επαναφορά απέτυχε και δεν άλλαξε τίποτα ({why}).', { why: e.name || e.message }), 7000); }
    sheet.close(); toast(t('Τα δεδομένα επανήλθαν'), 0, () => store.replace(old));
  },
  newmeal: newSheet,
  show({ c }, b) { shown = c; const x = b.parentElement.scrollLeft; $('#found').innerHTML = results(); $('.cats').scrollLeft = x; $(`.cats [data-c="${c}"]`).focus({ preventScroll: true }); },
  from({ d }) { from.has(d) ? from.delete(d) : from.add(d); redrawFound(`.from [data-d="${d}"]`); }, fromall() { from.clear(); redrawFound('.from summary'); },
  meal({ id }) { delArmed = false; mealSheet(id); },
  adding() { $('#ings').insertAdjacentHTML('beforeend', ingRow()); $('#ings').lastElementChild.querySelector('.n').focus(); },
  rming(_, b) { b.closest('.ing').remove(); },
  delmeal({ id }, b) {
    if (!delArmed) {
      const at = L.plannedIn(state.weeks, id, L.weekOf(new Date())).map(x => dateText(x.w, x.i));
      delArmed = true; b.textContent = at.length ? t('Είναι στο πρόγραμμα ({days}). Πάτησε ξανά για διαγραφή', { days: at.join(', ') }) : t('Πάτησε ξανά για διαγραφή'); return;
    }
    const old = state.meals[id]; store.del('meals', id); sheet.close();
    toast(t('Διαγράφηκε: {name}', { name: old.name }), 0, () => store.set('meals', id, old));
  },
  por({ d }, b) { const n = Math.min(12, Math.max(1, settings().portions + +d)); store.set('settings', 'main', { portions: n }); $('b', b.parentElement).textContent = n; },
  busy({ i }, b) { const on = b.getAttribute('aria-pressed') !== 'true'; store.set('settings', 'main', { busy: { [i]: on } }); b.setAttribute('aria-pressed', on); },
  look({ themeV, accentV }) {
    Look.set(themeV === 'auto' ? { theme: 'auto', accent: '' } : themeV ? { theme: themeV } : { accent: accentV });
    const k = Look.get(); $('.swatches', sheet).hidden = !!Look.SKINS[k.theme]; const you = $('[data-accent-v=you]', sheet); if (you) you.hidden = !k.theme.startsWith('material');
    for (const b of sheet.querySelectorAll('[data-act=look]')) b.setAttribute('aria-pressed', String(b.dataset.themeV ? b.dataset.themeV === k.theme : b.dataset.accentV === k.accent));
  },
  lang({ v }) {
    applyLang(v); render();
    const y = sheet.scrollTop; settingsSheet(); sheet.scrollTop = y; $(`[data-act=lang][data-v=${v}]`, sheet).focus({ preventScroll: true });
  },
  async login(_, b) {
    $('#lerr').textContent = ''; b.disabled = true;
    try { await store.login(); }
    catch (e) {
      const quiet = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code);
      const why = { 'auth/popup-blocked': t('Ο browser μπλόκαρε το παράθυρο της Google. Επίτρεψέ το και ξαναπροσπάθησε.'), 'auth/network-request-failed': t('Δεν υπάρχει σύνδεση στο internet.'),
        'auth/unauthorized-domain': t('Αυτή η διεύθυνση δεν είναι στα Authorized domains του Firebase.'), 'auth/operation-not-allowed': t('Η σύνδεση με Google δεν είναι ενεργή στο Firebase.') };
      if (!quiet && $('#lerr')) $('#lerr').textContent = why[e.code] || t('Η σύνδεση απέτυχε ({code}).', { code: e.code || e.message });
    }
    b.disabled = false;
  },
  cal() { withCalendar(api => settings().cal ? sendWeek(api) : calSheet(api, true)); },
  calset() { withCalendar(api => calSheet(api, false)); },
  calpick({ id, name, send }) {
    store.set('settings', 'main', { cal: { id, name } }); state.settings.main = { ...state.settings.main, cal: { id, name } };
    sheet.close(); if (send) withCalendar(sendWeek); else toast(t('Τα γεύματα θα πηγαίνουν στο «{name}».', { name }));
  },
  again() { location.reload(); },
  // Deleting an invitation. Access ends immediately, the home's data stays.
  async uninvite({ id }) {
    const old = house.members[id] || house.guests[id]; if (!old) return;
    try { await store.uninvite(id); } catch { return toast(t('Δεν έγινε. Ξαναπροσπάθησε με σύνδεση.')); }
    refreshSettings(); toast(t('Αφαιρέθηκε: {name}', { name: id }), 0, () => store.invite(id, old.home).then(refreshSettings).catch(() => toast(t('Δεν έγινε. Ξαναπροσπάθησε με σύνδεση.'))));
  },
  async other() { await store.logout(); },
  async logout() { sheet.close(); R.forget(); await store.logout(); },
};
document.addEventListener('click', e => {
  if (e.target === sheet) return sheet.close();
  const b = e.target.closest('[data-act],[data-tab]'); if (!b) return;
  if (b.dataset.tab) { tab = b.dataset.tab; render(); scrollTo(0, 0); return; }
  acts[b.dataset.act](b.dataset, b, e);
});
/* ---------- Swiping between weeks, and long press ---------- */
function clearSheet() {
  const w = week(), n = DAYS().filter((_, i) => w?.days?.[i]?.kind).length;
  if (!n && !w?.sweet) return toast(t('Η εβδομάδα είναι ήδη άδεια.'));
  hideToast(); // so the hint doesn't cover the buttons
  openSheet(head(t('Καθάρισμα εβδομάδας'), `${fmt(weekId)} – ${fmt(L.addDays(weekId, 6))}`)
    + `<p>${t('Θα φύγουν όλα τα φαγητά και το γλυκό αυτής της εβδομάδας, για όλο το σπίτι. Τα είδη που έγραψες στα ψώνια μένουν.')}</p><button class="primary" data-act="clearweek" style="margin-top:16px">${t('Καθάρισε την εβδομάδα')}</button><button class="plain" data-act="close" style="margin-top:8px">${t('Άκυρο')}</button>`);
}
let drag = null, hold = 0, held = false;
document.addEventListener('pointerdown', () => { held = false; }, true);
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function endDrag(go) {
  clearTimeout(hold); const d = drag; drag = null; if (!d?.on) return;
  const dx = d.dx, quick = Date.now() - d.at < 300; view.style.transform = '';
  const turn = go && Math.abs(dx) > (quick ? 40 : Math.min(120, innerWidth / 4));
  if (turn) acts[dx < 0 ? 'next' : 'prev']();
  if (!calm()) view.animate([{ transform: `translateX(${turn ? -Math.sign(dx) * innerWidth / 2 : dx}px)`, opacity: turn ? 0 : 1 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: 'ease-out' });
}
view.addEventListener('pointerdown', e => {
  clearTimeout(hold); if (!e.isPrimary) return endDrag(false);
  if (tab === 'meals' || e.button) return;
  if (e.target.closest('.dates')) hold = setTimeout(() => { drag = null; held = true; navigator.vibrate?.(20); clearSheet(); }, 500);
  // Today's card with the alternatives scrolls by itself. With a mouse there are arrows.
  if (e.target.closest('.deck:not(.one), input')) return;
  drag = { x: e.clientX, y: e.clientY, dx: 0, at: Date.now(), touch: e.pointerType !== 'mouse' };
});
document.addEventListener('pointermove', e => {
  if (!drag || !e.isPrimary) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (Math.hypot(dx, dy) > 10) clearTimeout(hold);
  if (!drag.touch) return;
  if (!drag.on) { if (Math.abs(dx) < 12) return; if (Math.abs(dx) < Math.abs(dy) * 1.2) { drag = null; return; } drag.on = true; }
  drag.dx = dx; if (!calm()) view.style.transform = `translateX(${dx}px)`;
});
document.addEventListener('pointerup', e => { if (e.isPrimary) endDrag(true); });
document.addEventListener('pointercancel', () => endDrag(false));
view.addEventListener('contextmenu', e => { if (e.target.closest('.dates')) e.preventDefault(); });
// Lifting the finger after a long press isn't a tap, otherwise it would close the sheet that just opened.
document.addEventListener('click', e => { if (held) { held = false; e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener('input', e => {
  if (e.target.id === 'find') { query = e.target.value; $('#found').innerHTML = results(); }
  if (e.target.id === 'have') { have = e.target.value; fridgeFound(); }
  if (e.target.dataset.find) daySearch(+e.target.dataset.find, e.target.value);
});
document.addEventListener('toggle', e => { if (e.target.matches('.home')) homeOpen = e.target.open; if (e.target.matches('.from')) fromOpen = e.target.open; if (e.target.matches('.past')) pastOpen = e.target.open; if (e.target.matches('.set')) e.target.open ? setOpen.add(e.target.dataset.k) : setOpen.delete(e.target.dataset.k); }, true);
async function changeFood(to) {
  const from = food(); if (to === from) return;
  const [a, b] = await Promise.all([stepsIn(from), stepsIn(to)].map(p => p.catch(() => ({})))), list = retell(state.meals, from, to, a, b);
  const put = (lang, k) => { store.set('settings', 'main', { food: lang }); for (const x of list) store.set('meals', x[0], x[k]); refreshSettings(); };
  put(to, 1);
  toast([t('Γλώσσα συνταγών: {name}', { name: FOOD_LANGS[to].name }), list.length && tn(list.length, 'Μεταφράστηκε 1 αρχικό φαγητό.', 'Μεταφράστηκαν {n} αρχικά φαγητά.')].filter(Boolean).join('. '), 0, () => put(from, 2));
}
document.addEventListener('change', e => {
  if (e.target.dataset.file) { const file = e.target.files[0]; e.target.value = ''; if (file) files[e.target.dataset.file](file); return; }
  if (e.target.dataset.tpl) { const t = [...settings().template]; t[e.target.dataset.tpl] = e.target.value; store.set('settings', 'main', { template: t }); }
  if ('food' in e.target.dataset) return changeFood(e.target.value);
  if (e.target.name === 'cat') { $('#ingh').textContent = ingTitle(e.target.value); $('#pserv').hidden = e.target.value === 'sweet'; }
  if (e.target.matches('.ing .n')) { const a = known()[e.target.value.trim()]; if (a) $('.a', e.target.closest('.ing')).value = a; }
});
document.addEventListener('paste', e => {
  if (e.target.id !== 'extra') return;
  const parts = L.splitItems(e.clipboardData.getData('text')); if (parts.length < 2) return;
  e.preventDefault();
  parts.forEach((name, i) => store.set('extras', uid(), { name, done: false, at: Date.now() + i }));
  toast(t('Μπήκαν {n} είδη', { n: parts.length }));
});
let restoring = null;
const files = {
  async photo(file) {
    let image; try { image = await shrink(file); } catch { return toast(t('Αυτή η εικόνα δεν ανοίγει. Δοκίμασε screenshot ή JPG.')); }
    addShared(R.fromText({ image }));
  },
  async restore(file) {
    let r; try { if (file.size > 20e6) throw new Error(t('Το αρχείο είναι πολύ μεγάλο.')); r = B.readBackup(await file.text()); } catch (e) { return toast(e.message, 7000); }
    restoring = r.data; const n = (x, c) => Object.keys(x[c]).length;
    openSheet(head(t('Επαναφορά'), isNaN(r.at) ? '' : t('Αντίγραφο από {date}', { date: r.at.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }) }))
      + `<div class="rows">${[['meals', t('Φαγητά')], ['weeks', t('Εβδομάδες')], ['extras', t('Επιπλέον είδη')], ['sources', t('Πηγές')]].map(([c, l]) => `<div class="step"><span>${l}</span><span class="soft">${t('έχετε {now}, θα γίνουν {then}', { now: n(state, c), then: n(r.data, c) })}</span></div>`).join('')}</div>
      <p style="margin:14px 0">${synced ? t('Ό,τι έχετε τώρα θα αντικατασταθεί, σε όλα τα κινητά του σπιτιού. Το κλειδί AI σε κάθε κινητό μένει όπως είναι.') : t('Ό,τι έχετε τώρα θα αντικατασταθεί. Το κλειδί AI σε κάθε κινητό μένει όπως είναι.')}</p>${r.lost ? `<p class="danger" style="margin-bottom:14px">${tn(r.lost, '1 στοιχείο του αρχείου δεν διαβάζεται και θα λείπει.', '{n} στοιχεία του αρχείου δεν διαβάζονται και θα λείπουν.')}</p>` : ''}
      <button class="primary" data-act="restore">${t('Αντικατάστησέ τα')}</button><button class="plain" data-act="close">${t('Άκυρο')}</button>`);
  },
};
// Shrinks the photo before it's sent to the AI.
async function shrink(file) {
  // A very long screenshot is cut into pieces, otherwise the text wouldn't be readable.
  const img = await createImageBitmap(file), n = Math.min(8, Math.max(1, Math.ceil(img.height / img.width / 2.4))), h = img.height / n, out = [];
  for (let i = 0; i < n; i++) {
    const k = Math.min(1, 1600 / Math.max(img.width, h)), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(h * k);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, i * h, img.width, h, 0, 0, c.width, c.height);
    out.push(c.toDataURL('image/jpeg', .8).split(',')[1]);
  }
  img.close(); return out;
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
function readForm(f) {
  const ingredients = [...f.querySelectorAll('.ing')].map(r => {
    const q = parseFloat($('.q', r).value.replace(',', '.'));
    return { name: $('.n', r).value.trim(), qty: q > 0 ? q : null, unit: $('.u', r).value, aisle: $('.a', r).value };
  }).filter(g => g.name), v = n => f.elements[n].value.trim();
  return { id: f.dataset.id || uid(), name: v('name'), cat: f.elements.cat.value, like: +f.elements.like.value, note: v('note'), url: L.safeUrl(v('url')), steps: v('steps'), ingredients };
}
const forms = {
  async invite(f) {
    const id = f.email.value.trim().toLowerCase(), fresh = f.dataset.k === 'new';
    if (!/^[^@\/\s]+@[^@\/\s]+\.[^@\/\s]+$/.test(id)) return toast(t('Γράψε ολόκληρο το email.'));
    if (house.members[id] || house.guests[id]) return toast(t('Έχει ήδη πρόσβαση.'));
    if (!navigator.onLine) return toast(t('Δεν υπάρχει σύνδεση στο internet.'));
    const b = $('button', f); b.disabled = true;
    try { await store.invite(id, fresh ? store.newHome() : undefined); }
    catch (e) { b.disabled = false; return toast(e.code === 'permission-denied' ? t('Δεν έγινε. Ίσως ανήκει ήδη σε άλλο σπίτι.') : t('Δεν έγινε. Ξαναπροσπάθησε με σύνδεση.')); }
    f.email.value = ''; f.email.blur(); refreshSettings(); toast(t('Έτοιμο. Μένει να ανοίξει την εφαρμογή και να συνδεθεί με το {email}.', { email: id }), 8000);
  },
  extra(f) { const i = $('#extra'), v = i.value.trim(); i.value = ''; if (v) store.set('extras', uid(), { name: v, done: false, at: Date.now() }); $('#extra').focus(); },
  free(f) { const v = f.elements.text.value.trim(); if (!v) return; setDay(f.dataset.i, { kind: 'free', meal: null, text: v }); sheet.close(); },
  meal(f) {
    const m = readForm(f); if (!m.name) return;
    store.set('meals', m.id, m);
    if (f.dataset.id) { sheet.close(); toast(t('Αποθηκεύτηκε')); } else placeSheet(m);
  },
  found(f) {
    const name = f.elements.name.value.trim(), url = L.safeUrl(f.elements.url.value.trim()), i = f.dataset.i;
    if (!name || !url) return toast(t('Γράψε όνομα και link που αρχίζει με https://'));
    useFound(i, name, url, slotMeal(i)?.cat || 'batch');
  },
  links(f) {
    const urls = F.linksIn(f.elements.links.value); if (!urls.length) return toast(t('Δεν βρήκα links. Πρέπει να αρχίζουν με https://'));
    const byUrl = Object.fromEntries(Object.values(state.meals).filter(m => m.url).map(m => [F.urlKey(m.url), m]));
    const fresh = urls.map(url => ({ url, m: byUrl[F.urlKey(url)] })).filter(x => !x.m?.ingredients?.length);
    const n = enqueue(fresh.map(({ url, m }) => ({ url, ...(m && { id: m.id, name: m.name, cat: m.cat }) }))), had = urls.length - n;
    f.reset(); if (n) queueSheet();
    toast([n && tn(n, 'Μπήκε στη σειρά 1 link.', 'Μπήκαν στη σειρά {n} links.'), had && tn(had, 'Το 1 το έχετε ήδη.', 'Τα {n} τα έχετε ήδη.')].filter(Boolean).join(' '), 6000);
  },
  link(f) {
    const s = R.fromText({ text: f.elements.link.value }); if (!s.url && s.text.length < 20) return toast(t('Επικόλλησε ένα link που αρχίζει με https://'));
    f.reset(); addShared(s);
  },
  aikey(f) {
    const v = f.elements.key.value.trim(), who = R.ownerOf(v); if (!v) return toast(t('Επικόλλησε το κλειδί'));
    if (!who) return toast(/^sk-/.test(v) ? t('Αυτό δεν είναι κλειδί API. Φτιάξε ένα απλό κλειδί API και επικόλλησέ το.') : t('Αυτό δεν μοιάζει με κλειδί. Αντίγραψέ το ολόκληρο.'), 6000);
    // The key itself shows which AI it belongs to, even if another one was open.
    R.saveMine(house.email, { keys: { [who]: v } }); aiTab = who; aiTry = null; useAi(who);
    f.reset(); document.activeElement?.blur(); render(); refreshSettings(); toast(t('Το κλειδί αποθηκεύτηκε. Διαβάζω με {name}.', { name: R.AIS[who].name }));
  },
  calprefix(f) {
    const v = C.cleanPrefix(f.elements.prefix.value); store.set('settings', 'main', { calPrefix: v });
    f.elements.prefix.value = v; f.elements.prefix.blur(); $('#calprev').innerHTML = calPreview(v);
    toast(week()?.cal ? t('Αποθηκεύτηκε. Πάτησε «Ενημέρωσε το ημερολόγιο» για να αλλάξουν οι τίτλοι.') : t('Αποθηκεύτηκε'), 6000);
  },
  source(f) {
    const domain = A.toDomain(f.elements.site.value);
    if (!domain) return toast(t('Γράψε τη διεύθυνση ενός site, π.χ. cookpad.com'));
    if (Object.values(state.sources).some(x => x.domain === domain)) return toast(t('Υπάρχει ήδη αυτή η πηγή.'));
    // If it's one of the original sources that had been removed, it comes back with its catalogue.
    const p = placeOf(domain), base = p ? { id: p.id, name: p.name, domain } : { id: uid(), name: domain, domain, recipes: [] };
    store.set('sources', base.id, { ...base, recipes: [], on: true, at: Date.now() });
    refreshSettings();
  },
};
document.addEventListener('submit', e => { e.preventDefault(); forms[e.target.dataset.form](e.target); });
addEventListener('online', render); addEventListener('offline', render);
let day = L.iso(new Date());
// If the day changed while the app was in the background, go to the current week. Not with a sheet open: it works on the week it shows.
function newDay() {
  const now = L.iso(new Date()); if (document.hidden || sheet.open || now === day) return;
  day = now; weekId = L.weekOf(new Date()); render();
}
document.addEventListener('visibilitychange', () => { awake(); newDay(); });
sheet.addEventListener('close', newDay);

// The fixed texts of index.html. The rest are translated whenever they are redrawn.
function applyLang(v) {
  setLang(v); document.documentElement.lang = lang;
  for (const x of document.querySelectorAll('[data-t]')) x.textContent = t(x.dataset.t ||= x.textContent);
  drawTimers(); awake();
}
applyLang();
// The phone's language changed while the app was open.
addEventListener('languagechange', () => { applyLang(); $('.login')?.remove(); render(); if ($('[data-act=lang]', sheet)) settingsSheet(); });

// AI keys from an old version: the phone keeps them and they leave the database. If they can't be saved here, we don't delete them.
function change() {
  const s = state.settings.main;
  if (store && s && ['in', 'local'].includes(auth) && R.SHARED.some(k => k in s)) try { R.adopt(house.email, s); store.unset('settings', 'main', R.SHARED); } catch (e) { console.error(e); }
  render();
}
openStore({
  onChange: change,
  onAuth(a, mail) { if (a !== 'in') { hideToast(); if (sheet.open) sheet.close(); } auth = a; calToken = null; email = mail || ''; syncError = ''; view.innerHTML = ''; render(); },
  onHouse() { if (sheet.dataset.view === 'settings' && !sheet.contains(document.activeElement?.closest('input,select'))) refreshSettings(); },
  onError(e) {
    console.error(e);
    if (e.code === 'permission-denied') { if (sheet.open) sheet.close(); auth = 'denied'; view.innerHTML = ''; return render(); }
    syncError = String(e.code || e.message);
    render();
  },
}).then(s => { store = s; change(); }).catch(e => { view.innerHTML = `<p class="empty">${t('Η εφαρμογή δεν ξεκίνησε: {why}', { why: esc(e.message) })}</p>`; });
takeCook(); takeShare(); addEventListener('hashchange', takeShare);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
