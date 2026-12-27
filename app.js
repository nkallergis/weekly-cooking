import { CATS, DAY_CATS, CAT_TIME, AISLES, UNITS, KNOWN } from './seed.js';
import * as L from './logic.js';
import * as A from './alternatives.js';
import * as C from './calendar.js';
import * as R from './ai.js';
import * as B from './backup.js';
import { VERSION, APK } from './version.js';
import { t, tn, unitText, setLang, langChoice, lang, locale } from './lang.js';
import { SOURCES } from './sources.js';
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
  prev: svg('<path d="M15 5l-7 7 7 7"/>'), next: svg('<path d="M9 5l7 7-7 7"/>'),
  swap: svg('<path d="M4 11a8 8 0 0 1 14-5l2 2M20 4v4h-4M20 13a8 8 0 0 1-14 5l-2-2M4 20v-4h4"/>'),
  gear: svg('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>'),
  x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  batch: svg('<path d="M5 11h14v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM2.5 11h19M8 7.500h8M12 7.500V5"/>'),
  pasta: svg('<path d="M4 13h16a8 8 0 0 1-16 0zM7 13V5M10.5 13V5M14 13V5M5 7h15"/>'),
  wok: svg('<path d="M3 10h13a6.5 6.5 0 0 1-13 0zM16 11l5.5-3M7 6.500c0-1.5 1.5-1.5 1.5-3M11 6.500c0-1.5 1.5-1.5 1.5-3"/>'),
  legumes: svg('<path d="M3 12h18a9 9 0 0 1-5.5 8h-7A9 9 0 0 1 3 12z"/><circle cx="9" cy="8" r="1.5"/><circle cx="13" cy="6" r="1.5"/><circle cx="16" cy="9" r="1.2"/>'),
  eggs: svg('<path d="M12 3c3.5 0 6.5 5.5 6.5 10a6.5 6.5 0 0 1-13 0C5.5 8.5 8.5 3 12 3z"/><path d="M9 13a3 3 0 0 0 3 3"/>'),
  oven: svg('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 9h16M8 6.500h.01M12 6.500h.01M8 13h8v3.500H8z"/>'),
  comfort: svg('<path d="M12 21L3.5 6.500a18 18 0 0 1 17 0zM5 9a15 15 0 0 1 14 0"/><circle cx="10" cy="12" r="1.2"/><circle cx="13.5" cy="13.5" r="1.2"/>'),
  sweet: svg('<path d="M5 12h14l-2 8H7zM5 12a3.5 3.5 0 0 1 2-6 5 5 0 0 1 10 0 3.5 3.5 0 0 1 2 6M10 15v2.500M14 15v2.5"/>'),
  left: svg('<path d="M5 10h14l-1.5 9.500h-11zM4 7h16v3H4zM9 14h6"/>'),
  free: svg('<path d="M8 4v7M5.5 4v4a2.5 2.5 0 0 0 5 0V4M8 11v9M16 20v-7M16 13c-2 0-2.5-2-2.5-4s1-5 2.5-5 2.5 3 2.5 5-.500 4-2.5 4z"/>'),
};
const link = svg('<path d="M13 5h6v6M19 5l-8 8M10 6H6a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4"/>');
const heart = () => `<svg class="heart" viewBox="0 0 24 24" role="img" aria-label="${t('Αγαπημένο')}"><path d="M12 20C5 15 3 11.500 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500c0 3-2 6.500-9 11.500z"/></svg>`;
const liked = m => m?.like > 0 ? heart() : '';
const recipe = m => L.safeUrl(m?.url) ? `<a class="recipe" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">${link}${t('Άνοιξε τη συνταγή')}</a>` : '';
const MIX = () => t('Air Fryer ή Comfort');
const tile = c => `<span class="tile" style="--c:var(--${I[c] ? c : 'free'})">${I[c] || I.free}</span>`;
let store, auth = null, email = '', tab = 'week', weekId = L.weekOf(new Date()), syncError = '';

let toastT;
// Όσο είναι ανοιχτό ένα παράθυρο, ό,τι βρίσκεται έξω του κρύβεται και δεν πατιέται· το μήνυμα μπαίνει μέσα.
const T = $('#toast'), placeToast = () => (sheet.open ? sheet : document.body).append(T);
let undoFn = null;
function toast(msg, ms = 3500, undo = null) {
  undoFn = undo; T.innerHTML = `<span>${esc(msg)}</span>${undo ? `<button data-act="undo">${t('Αναίρεση')}</button>` : ''}`;
  placeToast(); T.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(hideToast, undo ? 8000 : ms);
}
function hideToast() { T.classList.remove('on'); undoFn = null; }
// Το close έρχεται λίγο αργότερα: μπορεί στο μεταξύ να έχει ανοίξει ήδη το επόμενο παράθυρο.
sheet.addEventListener('close', () => { if (sheet.open) return; placeToast(); reading++; delete sheet.dataset.view; awake(); });

const week = () => state.weeks[weekId];
const setDay = (i, d, wk = weekId) => store.set('weeks', wk, { days: { [i]: d } });
const EMPTY = { kind: '', meal: null, text: '' };

/* ---------- Εβδομάδα ---------- */
function weekBar(title) {
  const now = L.weekOf(new Date());
  const rel = weekId === now ? t('Αυτή η εβδομάδα') : weekId === L.addDays(now, 7) ? t('Επόμενη εβδομάδα') : weekId < now ? t('Παλιότερη εβδομάδα') : t('Μελλοντική εβδομάδα');
  return `<header class="bar"><button class="icon" data-act="prev" aria-label="${t('Προηγούμενη εβδομάδα')}">${I.prev}</button>
    <div><h1>${title || rel}</h1><p class="soft">${fmt(weekId)} – ${fmt(L.addDays(weekId, 6))}</p></div>
    <button class="icon" data-act="next" aria-label="${t('Επόμενη εβδομάδα')}">${I.next}</button>
    <button class="icon" data-act="settings" aria-label="${t('Ρυθμίσεις')}">${I.gear}</button></header>`;
}
function status() {
  if (syncError) return `<p class="soft danger" style="margin-bottom:12px">${esc(t('Πρόβλημα συγχρονισμού ({code}).', { code: syncError }))}</p>`;
  if (synced && !navigator.onLine) return `<p class="soft" style="margin-bottom:12px">${t('Χωρίς σύνδεση. Οι αλλαγές θα σταλούν μόλις επανέλθει.')}</p>`;
  return '';
}
function dayRow(i) {
  const w = week(), d = w?.days?.[i], own = d?.portions, date = L.addDays(weekId, i), tpl = settings().template[i];
  let name, sub, color, swap = false;
  if (d?.kind === 'meal') {
    const m = state.meals[d.meal], n = L.daysCovered(w, i, state.meals);
    name = esc(m?.name || d.text) + liked(m); color = m?.cat; swap = !!m || !!CATS[tpl] || tpl === 'mix';
    sub = m ? t(CATS[m.cat]) + (n > 1 ? ', ' + t('για {n} μέρες', { n }) : '') + (m.ingredients?.length ? '' : ', ' + t('λείπουν τα υλικά')) : `<span class="gone">${t('Διαγράφηκε, τα υλικά του δεν είναι στα ψώνια')}</span>`;
  } else if (d?.kind === 'left') {
    const s = L.leftoverSource(w, i, state.meals);
    name = t('Περίσσευμα'); color = 'left';
    sub = s < 0 ? t('Δεν υπάρχει μαγειρευτό πιο πριν') : esc(state.meals[w.days[s].meal].name);
  } else if (d?.kind === 'free') { name = esc(d.text); sub = t('Εκτός λίστας'); color = 'free'; }
  else { name = `<span class="unset">${t('Διάλεξε φαγητό')}</span>`; sub = tpl === 'left' ? t('Περίσσευμα') : CATS[tpl] ? t(CATS[tpl]) : (tpl === 'mix' ? MIX() : t('Ελεύθερη μέρα')); color = tpl === 'mix' ? 'comfort' : tpl; swap = !!CATS[tpl] || tpl === 'mix'; }
  if (own && (d.kind === 'meal' || d.kind === 'left')) sub += ', ' + tn(own, '1 μερίδα', '{n} μερίδες');
  const today = L.iso(new Date());
  return `<div class="day${date === today ? ' today' : date < today ? ' past' : ''}">
    <button class="open" data-act="day" data-i="${i}"><span class="date">${SHORT()[i]}<b>${L.fromIso(date).getDate()}</b></span>
    ${tile(color)}<span class="txt"><span class="name">${name}</span><span class="cat">${sub}</span></span></button>
    ${swap ? `<button class="icon" data-act="swap" data-i="${i}" aria-label="${t('Άλλη πρόταση για {day}', { day: DAYS()[i] })}">${I.swap}</button>` : ''}</div>`;
}
function renderWeek() {
  const sweet = state.meals[week()?.sweet];
  const missing = DAYS().some((_, i) => !week()?.days?.[i]?.kind);
  view.innerHTML = weekBar() + newApk() + status() + `<div class="rows">${DAYS().map((_, i) => dayRow(i)).join('')}</div>
    <div class="rows" style="margin-top:14px"><div class="day"><button class="open" data-act="sweets">${tile('sweet')}<span class="txt"><span class="name">${sweet ? esc(sweet.name) : `<span class="unset">${t('Και κάτι γλυκό;')}</span>`}</span><span class="cat">${t('Γλυκό της εβδομάδας')}</span></span></button></div></div>
    <div class="after">${missing ? `<button class="primary" data-act="fill">${t('Γέμισε τις κενές μέρες')}</button>` : ''}${calButton()}</div>`;
}

/* ---------- Google Calendar ---------- */
let calToken = null, calBusy = false;
const calEvents = () => C.weekEvents({ week: week(), weekId, meals: state.meals });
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
// Το παράθυρο της Google πρέπει να ανοίξει κατευθείαν από πάτημα, γι' αυτό η άδεια ζητιέται πρώτη.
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
  // Αν άλλαξε ημερολόγιο από την τελευταία φορά, μαζεύουμε τα παλιά από το προηγούμενο.
  if (old && old !== id) await C.syncWeek(api, old, wk, []).catch(() => toast(t('Τα παλιά γεύματα έμειναν στο προηγούμενο ημερολόγιο. Σβήσε τα από εκεί.'), 7000));
  await C.syncWeek(api, id, wk, ev);
  store.set('weeks', wk, { cal: C.signature(id, ev), calId: id });
  toast(t('Το ημερολόγιο «{name}» ενημερώθηκε.', { name }));
}
async function calSheet(api, send) {
  const cals = await C.writableCalendars(api), cur = settings().cal?.id;
  openSheet(head(t('Σε ποιο ημερολόγιο;'), t('Η επιλογή ισχύει για όλο το σπίτι')) + `<div class="rows">${cals.map(c => `<button class="pick" data-act="calpick" data-id="${esc(c.id)}" data-name="${esc(c.name)}" data-send="${send ? 1 : ''}" aria-current="${c.id === cur}"><b>${esc(c.name)}</b>${c.primary ? `<span class="soft">${t('Το προσωπικό σου')}</span>` : ''}</button>`).join('')}</div>`);
}

/* ---------- Ψώνια ---------- */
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

/* ---------- Φαγητά ---------- */
let query = '';
const finder = (v, attrs = '') => `<input class="find" type="search" ${attrs} aria-label="${t('Αναζήτηση με όνομα ή υλικό')}" placeholder="${t('Ψάξε όνομα ή υλικό')}" value="${esc(v)}" autocomplete="off" enterkeyhint="search">`;
const NONE = () => `<p class="empty">${t('Δεν βρέθηκε κάτι με αυτά τα λόγια.')}</p>`;
// Όσο γράφει κάποιος, αλλάζουν μόνο τα αποτελέσματα και όχι το πεδίο.
const results = () => query.trim() ? `<div class="rows" style="margin-top:14px">${L.searchMeals(state.meals, query).map(mealRow).join('') || NONE()}</div>` : byCat();
function renderMeals() {
  const all = Object.values(state.meals), old = $('#find'), at = document.activeElement === old && old ? old.selectionStart : -1;
  view.innerHTML = `<header class="bar"><div><h1>${t('Φαγητά')}</h1><p class="soft">${t('{n} στη συλλογή σας', { n: all.length })}</p></div>
    <button class="icon" data-act="settings" aria-label="${t('Ρυθμίσεις')}">${I.gear}</button></header>${status()}
    <button class="primary" data-act="meal">${t('Νέο φαγητό')}</button>
    <form class="add" data-form="link" style="margin-top:10px"><input name="link" aria-label="${t('Link συνταγής')}" placeholder="${t('Ή επικόλλησε link συνταγής')}" autocomplete="off" autocapitalize="off"><button class="primary">${t('Διάβασε')}</button></form>
    <button class="plain" data-act="choose" data-k="photo">${t('Από φωτογραφία ή screenshot')}</button>
    ${finder(query, 'id="find"')}<div id="found">${results()}</div>`;
  if (at >= 0) { $('#find').focus(); $('#find').setSelectionRange(at, at); }
}
function byCat() {
  const all = Object.values(state.meals);
  return Object.entries(CATS).map(([c, label]) => {
    const ms = all.filter(m => m.cat === c).sort((a, b) => a.name.localeCompare(b.name, locale));
    return `<h2 class="cath">${tile(c)}${t(label)}</h2><div class="rows">${ms.map(mealRow).join('') || `<p class="empty">${t('Κανένα ακόμα')}</p>`}</div>`;
  }).join('');
}
const mealRow = m => `<div class="mrow"><button class="pick${m.like < 0 ? ' off' : ''}" data-act="meal" data-id="${esc(m.id)}">${esc(m.name)}${liked(m)}${m.like < 0 ? `<span class="soft">${t('Όχι ξανά')}</span>` : ''}</button>${L.safeUrl(m.url) ? `<a class="icon" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer" aria-label="${t('Άνοιξε τη συνταγή: {name}', { name: esc(m.name) })}">${link}</a>` : `<span class="nolink">${t('Χωρίς συνταγή')}</span>`}</div>`;

function renderLogin() {
  const denied = auth === 'denied', off = auth === 'offline';
  view.innerHTML = `<div class="login"><img src="icons/icon-192.png" alt="" width="88" height="88"><h1>Weekly Cooking</h1>
    <p class="soft">${denied ? t('Ο λογαριασμός {email} δεν έχει πρόσβαση σε αυτό το πρόγραμμα.', { email: esc(email) }) + ' ' + t('Ζήτησε πρόσκληση για αυτό ακριβώς το email.') : off ? t('Δεν υπάρχει σύνδεση στο internet.') : t('Συνδέσου για να βλέπετε το ίδιο πρόγραμμα.')}</p>
    ${denied || off ? `<button class="primary" data-act="again">${t('Δοκίμασε ξανά')}</button>` : ''}
    <button class="${denied || off ? 'plain' : 'primary'}" data-act="${denied || off ? 'other' : 'login'}">${denied || off ? t('Σύνδεση με άλλον λογαριασμό') : t('Σύνδεση με Google')}</button><p class="danger" id="lerr" role="alert"></p></div>`;
}

function render() {
  if (!auth) return;
  const outside = ['out', 'denied', 'offline', 'wait'].includes(auth);
  $('#tabs').hidden = outside;
  if (auth === 'wait') { view.innerHTML = `<p class="empty">${t('Φόρτωση…')}</p>`; return; }
  if (outside) { if (!$('.login')) renderLogin(); return; }
  ({ week: renderWeek, list: renderList, meals: renderMeals })[tab]();
  for (const b of document.querySelectorAll('#tabs button')) b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
  const n = list().filter(i => !i.done && !i.home).length + Object.values(state.extras).filter(e => !e.done).length;
  $('#count').textContent = n || '';
  if (shared && store && state.settings.main) { const s = shared; shared = null; addShared(s); }
}

/* ---------- Android app ---------- */
// Το Android app δηλώνει την έκδοσή του με ?apk=. Τα πρώτα APK (έως 2) δεν το έκαναν και φαίνονται μόνο από το referrer.
const android = (() => {
  const own = parseInt(new URLSearchParams(location.search).get('apk')) || 0;
  try {
    if (own) localStorage.setItem('apk', own);
    const inApp = own || document.referrer.startsWith('android-app://io.github.nkallergis.weeklycooking');
    if (inApp) sessionStorage.setItem('apk', own || localStorage.getItem('apk') || 2);
    return +sessionStorage.getItem('apk') || 0;
  } catch { return own; }
})();
// Το APK βγαίνει από το GitHub Release της ίδιας έκδοσης. Όσο δεν υπάρχει ακόμα, δεν δείχνουμε τίποτα.
let apkUrl = '';
if (android && android < APK) fetch(`https://api.github.com/repos/nkallergis/weekly-cooking/releases/tags/v${VERSION}`).then(r => r.ok ? r.json() : null)
  .then(r => { apkUrl = r?.assets?.find(a => a.name.endsWith('.apk'))?.browser_download_url || ''; if (apkUrl) render(); }).catch(() => {});
const newApk = () => apkUrl ? `<a class="recipe" href="${esc(apkUrl)}" style="margin-bottom:14px">${t('Νέα έκδοση του Android app: κατέβασέ την')}</a>` : '';

/* ---------- Κοινοποίηση συνταγής ---------- */
// Κρατιέται μέχρι να ολοκληρωθεί η σύνδεση και να φορτώσουν τα δεδομένα.
let shared = null, reading = 0;
function takeShare() {
  const s = R.readShare(location.href);
  if (!location.hash.startsWith('#share=') && !s) return;
  history.replaceState(null, '', location.pathname + (new URLSearchParams(location.search).has('emu') ? location.search : ''));
  if (s && (s.url || s.text || s.images.length)) { shared = s; render(); }
}
const AI_ERR = () => ({ key: t('Το κλειδί AI δεν έγινε δεκτό. Έλεγξέ το στις Ρυθμίσεις.'), quota: t('Τελείωσε το δωρεάν όριο του AI για την ώρα. Ξαναπροσπάθησε αργότερα.') });
const checkIt = r => r.servings || r.cat === 'sweet' ? t('Έλεγξέ την και πάτησε Αποθήκευση.') : t('Δεν έγραφε μερίδες, υπέθεσα 4. Έλεγξε τις ποσότητες.');
async function addShared(s) {
  const have = s.url && Object.values(state.meals).find(m => m.url === s.url && m.ingredients?.length);
  if (have) { delArmed = false; mealSheet(have.id); return toast(t('Την έχετε ήδη στα φαγητά σας.')); }
  const key = settings().aiKey;
  if (s.images.length && !key) return toast(t('Για να διαβάσω φωτογραφία, βάλε πρώτα κλειδί AI στις Ρυθμίσεις.'), 7000);
  let r = null, why = s.images.length ? t('Δεν μπόρεσα να διαβάσω συνταγή στη φωτογραφία. Δοκίμασε πιο κοντινή ή πιο καθαρή.') : key ? t('Δεν μπόρεσα να διαβάσω τα υλικά. Αντίγραψέ τα από τη σελίδα.') : t('Για αυτόματη ανάγνωση, βάλε κλειδί AI στις Ρυθμίσεις.');
  if (key) {
    openSheet(head(t('Διαβάζω τη συνταγή…'), esc(s.title || s.url || t('Από τη φωτογραφία'))) + `<progress class="busy" aria-label="${t('Ανάγνωση')}"></progress><p class="soft">${t('Παίρνει συνήθως μερικά δευτερόλεπτα.')}</p>`);
    const mine = reading;
    try { r = await R.readRecipe(key, s); }
    catch (e) { why = AI_ERR()[e.code] || (navigator.onLine ? t('Το AI δεν απάντησε. Ξαναπροσπάθησε σε λίγο.') : t('Δεν υπάρχει σύνδεση στο internet.')); }
    if (mine !== reading || !sheet.open) return;
  }
  delArmed = false;
  if (r) { mealSheet(null, r); return toast(checkIt(r), 6000); }
  // Χωρίς AI: ό,τι υλικά έδινε έτοιμα η σελίδα, αλλιώς μόνο όνομα και link.
  const ings = s.ings.length ? A.parseIngredients(s.ings.join('\n'), s.servings || 4, known()) : [];
  mealSheet(null, { name: s.title, cat: 'batch', note: '', url: s.url, ingredients: ings });
  toast(ings.length && !key ? t('Έλεγξε υλικά και κατηγορία και πάτησε Αποθήκευση.') : why, 7000);
}

/* ---------- Παράθυρα ---------- */
// Κάθε νέο παράθυρο ακυρώνει όποια ανάγνωση με AI έτρεχε: η απάντησή της δεν γράφει πάνω σε άλλη φόρμα.
function openSheet(html, view = '') {
  reading++; document.body.append(T); sheet.innerHTML = `<div class="sheet">${html}</div>`; sheet.dataset.view = view; awake();
  if (sheet.open) { const h = $('h1', sheet); h.tabIndex = -1; h.focus(); } else sheet.showModal();
  placeToast(); sheet.scrollTop = 0;
}
const head = (title, s = '') => `<header class="bar"><div><h1>${title}</h1>${s && `<p class="soft">${s}</p>`}</div><button class="icon" data-act="close" aria-label="${t('Κλείσιμο')}">${I.x}</button></header>`;

function daySheet(i, cat) {
  const used = L.lastUsed(state.weeks, weekId);
  const d = week()?.days?.[i];
  cat ||= state.meals[d?.meal]?.cat || (DAY_CATS.includes(settings().template[i]) ? settings().template[i] : settings().template[i] === 'mix' ? 'oven' : 'batch');
  const ms = Object.values(state.meals).filter(m => m.cat === cat).sort((a, b) => (a.like < 0) - (b.like < 0) || (used[a.id] || '').localeCompare(used[b.id] || '') || a.name.localeCompare(b.name, locale));
  openSheet(head(DAYS()[i], fmt(L.addDays(weekId, i))) + (canCook(state.meals[d?.meal]) ? `<button class="primary" data-act="cook" data-i="${i}" data-id="${esc(d.meal)}" style="margin-bottom:8px">${t('Μαγείρεψέ το')}</button>` : '') + recipe(state.meals[d?.meal]) +
    (state.meals[d?.meal] ? `<button class="plain" data-act="alt" data-i="${i}">${t('Δεν θέλω αυτό, δείξε παρόμοια')}</button>` : '') +
    (d?.kind === 'meal' || d?.kind === 'left' ? `<div class="rows"><div class="step"><span>${t('Μερίδες αυτή τη μέρα')}</span><button data-act="dpor" data-i="${i}" data-d="-1" aria-label="${t('Λιγότερες')}">−</button><b>${d.portions || settings().portions}</b><button data-act="dpor" data-i="${i}" data-d="1" aria-label="${t('Περισσότερες')}">+</button></div></div>` : '') +
    (d?.kind ? `<button class="plain" data-act="move" data-i="${i}">${t('Μετακίνηση σε άλλη μέρα')}</button>` : '') +
    finder('', `data-find="${i}"`) + `<div id="dfound"></div><div id="dcat"><div class="chips">${DAY_CATS.map(c => [c, CATS[c]]).map(([c, l]) => `<button data-act="daycat" data-i="${i}" data-c="${c}" aria-pressed="${c === cat}">${t(l)}</button>`).join('')}</div>
    <p class="soft" style="margin-bottom:8px">${CAT_TIME[cat] && t(CAT_TIME[cat])}</p>
    <div class="rows">${ms.map(m => pickRow(i, m, used)).join('')}</div></div>
    <h2>${t('Ή κάτι άλλο')}</h2><div class="rows"><button class="pick" data-act="left" data-i="${i}">${t('Περίσσευμα από το μαγειρευτό')}</button></div>
    <form class="add" data-form="free" data-i="${i}" style="margin-top:10px"><input name="text" aria-label="${t('Κάτι άλλο')}" placeholder="${t('π.χ. Έξω με φίλους')}" value="${d?.kind === 'free' ? esc(d.text) : ''}" autocomplete="off"><button class="primary">${t('Βάλε')}</button></form>
    ${d?.kind ? `<button class="plain danger" data-act="cleard" data-i="${i}">${t('Άδειασε τη μέρα')}</button>` : ''}`);
}

const pickRow = (i, m, used) => `<button class="pick" data-act="pick" data-i="${i}" data-id="${esc(m.id)}" aria-current="${week()?.days?.[i]?.meal === m.id}"><b>${esc(m.name)}${liked(m)}</b><span class="soft">${m.like < 0 ? t('Όχι ξανά') + '. ' : ''}${used[m.id] ? t('Τελευταία φορά {date}', { date: fmt(used[m.id]) }) : t('Όχι πρόσφατα')}${m.note ? '. ' + esc(m.note) : ''}</span></button>`;
function daySearch(i, v) {
  const used = L.lastUsed(state.weeks, weekId), on = !!v.trim();
  $('#dcat').hidden = on;
  $('#dfound').innerHTML = on ? `<div class="rows" style="margin-top:14px">${L.searchMeals(state.meals, v).filter(m => m.cat !== 'sweet').map(m => pickRow(i, m, used)).join('') || NONE()}</div>` : '';
}

const opts = (arr, v, label = t) => arr.map(o => `<option value="${esc(o)}"${o === v ? ' selected' : ''}>${esc(label(o))}</option>`).join('');
const ingRow = (g = { name: '', qty: '', unit: 'γρ', aisle: 'Μανάβικο' }) => `<div class="ing"><input class="n" list="known" aria-label="${t('Υλικό')}" placeholder="${t('Υλικό')}" value="${esc(g.name)}"><button type="button" class="icon" data-act="rming" aria-label="${t('Αφαίρεση υλικού')}">${I.x}</button>
  <input class="q" inputmode="decimal" aria-label="${t('Ποσότητα')}" placeholder="${t('Ποσότητα')}" value="${g.qty ? String(g.qty).replace('.', lang === 'el' ? ',' : '.') : ''}"><select class="u" aria-label="${t('Μονάδα')}">${opts(UNITS, g.unit, u => unitText(u))}</select><span></span>
  <select class="a" aria-label="${t('Τμήμα')}">${opts(AISLES, g.aisle)}</select></div>`;
const ingTitle = c => c === 'sweet' ? t('Υλικά για όλη τη δόση') : t('Υλικά για 2 μερίδες');
const known = () => { const k = { ...KNOWN }; for (const m of Object.values(state.meals)) for (const g of m.ingredients || []) k[g.name] = g.aisle; return k; };
function mealSheet(id, draft) {
  const m = draft || state.meals[id] || { name: '', cat: 'batch', note: '', ingredients: [undefined] };
  openSheet(head(id ? t('Επεξεργασία') : draft ? t('Νέα συνταγή') : t('Νέο φαγητό')) + `<form data-form="meal" data-id="${esc(id || '')}">
    <label>${t('Όνομα')}<input name="name" required value="${esc(m.name)}" autocomplete="off"></label>
    <label>${t('Κατηγορία')}<select name="cat">${Object.entries(CATS).map(([c, l]) => `<option value="${c}"${c === m.cat ? ' selected' : ''}>${t(l)}</option>`).join('')}</select></label>
    <fieldset class="seg like"><legend>${t('Πόσο σας αρέσει;')}</legend>${[[1, t('Αγαπημένο')], [0, t('Κανονικό')], [-1, t('Όχι ξανά')]].map(([v, l]) => `<label><input type="radio" name="like" value="${v}"${(m.like || 0) === v ? ' checked' : ''}><span>${l}</span></label>`).join('')}</fieldset>
    <label>${t('Σημείωση')}<textarea name="note" rows="2">${esc(m.note)}</textarea></label>
    <label>${t('Link συνταγής')}<input name="url" type="url" inputmode="url" placeholder="https://" value="${esc(m.url)}" autocomplete="off"></label>${recipe(m)}
    ${id && !L.safeUrl(m.url) ? A.activeSources(state.sources).map(s => `<a class="pick more" href="${esc(A.nameSearch(s, m.name))}" target="_blank" rel="noopener noreferrer">${link}${t('Βρες την στο {site}', { site: esc(s.domain) })}</a>`).join('') : ''}
    ${id && settings().aiKey && L.safeUrl(m.url) && (!m.steps || !m.ingredients?.length) ? `<button type="button" class="plain" data-act="reread">${t('Διάβασε με AI ό,τι λείπει')}</button>` : ''}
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
/* ---------- Διάλεξε μέρα ---------- */
const dayText = (w, i) => { const d = state.weeks[w]?.days?.[i]; return d?.kind === 'left' ? t('Περίσσευμα') : d?.kind ? state.meals[d.meal]?.name || d.text : ''; };
const dateText = (w, i) => i === 'sweet' ? t('γλυκό {date}', { date: fmt(w) }) : `${SHORT()[i]} ${fmt(L.addDays(w, i))}`;
// Οι μέρες δύο εβδομάδων ως κουμπιά. Όσες πέρασαν παραλείπονται.
function dayPicks(act, first, attrs, skip = () => false) {
  const now = L.weekOf(new Date()), today = L.iso(new Date());
  return [first, L.addDays(first, 7)].map(w => {
    const rows = DAYS().map((d, i) => L.addDays(w, i) < today && w === now || skip(w, i) ? '' : `<button class="pick" data-act="${act}" data-w="${w}" data-i="${i}" ${attrs}><b>${d} ${fmt(L.addDays(w, i))}</b><span class="soft">${esc(dayText(w, i)) || t('Κενή')}</span></button>`).join('');
    return rows && `<h2>${w === now ? t('Αυτή η εβδομάδα') : w === L.addDays(now, 7) ? t('Επόμενη εβδομάδα') : t('Εβδομάδα {date}', { date: fmt(w) })}</h2><div class="rows">${rows}</div>`;
  }).join('');
}
function placeSheet(m) {
  const now = L.weekOf(new Date()), id = `data-id="${esc(m.id)}"`;
  openSheet(head(t('Αποθηκεύτηκε'), t('Θέλεις να μπει στο πρόγραμμα;')) + (m.cat === 'sweet'
    ? `<div class="rows">${[now, L.addDays(now, 7)].map((w, n) => `<button class="pick" data-act="place" data-w="${w}" data-i="sweet" ${id}><b>${n ? t('Επόμενη εβδομάδα') : t('Αυτή η εβδομάδα')}</b><span class="soft">${esc(state.meals[state.weeks[w]?.sweet]?.name) || t('Χωρίς γλυκό')}</span></button>`).join('')}</div>`
    : dayPicks('place', now, id)) + `<button class="plain" data-act="close" style="margin-top:8px">${t('Όχι τώρα')}</button>`);
}
/* ---------- Μαγείρεμα ---------- */
const canCook = m => !!m && !!(m.steps || m.ingredients?.length);
// Η οθόνη δεν σβήνει όσο μαγειρεύεις, όπου το υποστηρίζει ο browser. Αφήνεται μόνη της όταν η εφαρμογή πάει στο παρασκήνιο.
let wake = null;
function awake() {
  const on = sheet.dataset.view === 'cook' && !document.hidden;
  if (!on) { wake?.release(); wake = null; }
  else if (!wake || wake.released) navigator.wakeLock?.request('screen').then(w => { if (sheet.dataset.view === 'cook' && (!wake || wake.released)) wake = w; else w.release(); }).catch(() => {});
}
function cookSheet(id, portions, m = state.meals[id]) {
  if (!canCook(m)) return;
  const sweet = m.cat === 'sweet', f = sweet ? 1 : portions / 2, steps = L.lines(m.steps || '');
  openSheet(head(esc(m.name), sweet ? t('Για όλη τη δόση') : tn(portions, 'Για 1 μερίδα', 'Για {n} μερίδες')) + recipe(m)
    + (m.ingredients?.length ? `<h2>${t('Υλικά')}</h2><div class="rows">${m.ingredients.map(g => `<button class="item" data-act="tick" aria-pressed="false"><span class="box"></span><span class="t">${esc(g.name)}</span><span class="q">${esc(g.qty ? [num(L.roundQty(g.qty * f, g.unit)), unitText(g.unit, g.qty * f)].filter(Boolean).join(' ') : '')}</span></button>`).join('')}</div>` : '')
    + `<h2>${t('Εκτέλεση')}</h2>${steps.length ? `<div class="rows steps">${steps.map((s, n) => `<button class="item" data-act="tick" aria-pressed="false"><b>${n + 1}</b><span class="t">${esc(s)}</span></button>`).join('')}</div>` : `<p class="soft">${L.safeUrl(m.url) ? t('Δεν έχει βήματα ακόμα. Δες τα στη συνταγή ή πρόσθεσέ τα από την επεξεργασία.') : t('Δεν έχει βήματα ακόμα. Πρόσθεσέ τα από την επεξεργασία.')}</p>`}
    ${m.note ? `<h2>${t('Σημείωση')}</h2><p>${esc(m.note)}</p>` : ''}<button class="plain" data-act="meal" data-id="${esc(id)}" style="margin-top:8px">${t('Επεξεργασία')}</button>`, 'cook');
}

// i = 0–6 για μέρα ή 'sweet' για το γλυκό της εβδομάδας
const slotMeal = i => state.meals[i === 'sweet' ? week()?.sweet : week()?.days?.[i]?.meal];
const setSlot = (i, m) => i === 'sweet' ? store.set('weeks', weekId, { sweet: m.id }) : setDay(i, L.mealDay(m));
function altSheet(i) {
  const meal = slotMeal(i); if (!meal) return;
  const planned = [...Object.values(week()?.days || {}).map(d => d.meal), week()?.sweet].filter(Boolean);
  const own = A.similarMeals(meal, state.meals, planned), srcs = A.activeSources(state.sources);
  const row = (name, attrs, url) => `<div class="alt">${L.safeUrl(url) ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)}</a>` : `<span>${esc(name)}</span>`}<button data-act="altpick" data-i="${i}" ${attrs} aria-label="${t('Βάλε: {name}', { name: esc(name) })}">${t('Βάλε')}</button></div>`;
  openSheet(head(t('Παρόμοια'), t('Αντί για {name}', { name: esc(meal.name) }))
    + (own.length ? `<h2>${t('Από τα δικά σας')}</h2><div class="rows">${own.map(m => row(m.name, `data-id="${esc(m.id)}"`, m.url)).join('')}</div>` : '')
    + srcs.map(s => `<h2>${esc(s.name)}</h2><div class="rows">${A.similarFrom(s, meal).map(r => row(r.t, `data-src="${esc(s.id)}" data-u="${esc(r.u)}"`, r.u)).join('')}<a class="pick more" href="${esc(A.searchUrl(s, meal))}" target="_blank" rel="noopener noreferrer">${link}${t('Ψάξε στο {site}', { site: esc(s.domain) })}</a></div>`).join('')
    + (srcs.length ? '' : `<p class="empty">${t('Καμία ενεργή πηγή. Ενεργοποίησε κάποια από τις Ρυθμίσεις.')}</p>`)
    + `<h2>${t('Βρήκες κάτι άλλο;')}</h2><form data-form="found" data-i="${i}"><label>${t('Όνομα')}<input name="name" required autocomplete="off"></label><label>Link<input name="url" type="url" inputmode="url" placeholder="https://" required autocomplete="off"></label><button class="primary">${t('Βάλε το στο πρόγραμμα')}</button></form>
    <button class="plain" data-act="settings" style="margin-top:8px">${t('Διαχείριση πηγών')}</button>`);
}
// Νέο φαγητό από link: μπαίνει στη συλλογή και στη θέση του παλιού, και ζητάμε τα υλικά του.
function useFound(i, name, url, cat) {
  const have = Object.values(state.meals).find(m => m.url === url);
  const m = have || { id: uid(), name, cat, note: '', url, ingredients: [] };
  if (!have) store.set('meals', m.id, m);
  setSlot(i, m);
  if (m.ingredients?.length) { sheet.close(); return; }
  delArmed = false; mealSheet(m.id); toast(t('Μπήκε. Πρόσθεσε τα υλικά για τα ψώνια.'));
}
function sweetSheet() {
  const cur = week()?.sweet;
  openSheet(head(t('Γλυκό της εβδομάδας')) + (canCook(state.meals[cur]) ? `<button class="primary" data-act="cook" data-id="${esc(cur)}" style="margin-bottom:8px">${t('Φτιάξε το')}</button>` : '') + recipe(state.meals[cur]) + (state.meals[cur] ? `<button class="plain" data-act="alt" data-i="sweet">${t('Δεν θέλω αυτό, δείξε παρόμοια')}</button>` : '') + `<div class="rows">${Object.values(state.meals).filter(m => m.cat === 'sweet').map(m => `<button class="pick" data-act="sweet" data-id="${esc(m.id)}" aria-current="${cur === m.id}"><b>${esc(m.name)}</b><span class="soft">${esc(m.note)}</span></button>`).join('') || `<p class="empty">${t('Πρόσθεσε γλυκά από τα Φαγητά.')}</p>`}</div>
    ${cur ? `<button class="plain danger" data-act="sweet" data-id="">${t('Χωρίς γλυκό')}</button>` : ''}`);
}
// Η βάση ενημερώνει την οθόνη λίγο μετά την αλλαγή, γι' αυτό περιμένουμε.
const refreshSettings = () => setTimeout(() => { if (sheet.dataset.view !== 'settings') return; const y = sheet.scrollTop; settingsSheet(); sheet.scrollTop = y; }, 60);
// Ποιοι έχουν πρόσβαση. Λείπει όσο οι κανόνες του Firestore δεν υποστηρίζουν προσκλήσεις.
function houseHtml() {
  if (!synced || !house.invites) return '';
  const rows = (o, mine) => Object.entries(o).sort((a, b) => a[1].at - b[1].at).map(([id, d]) => `<div class="mem"><span class="who">${esc(id)}${id === house.email ? `<small>${t('Εσύ')}</small>` : ''}</span>${id === house.email || (mine && d.by === id) ? '' : `<button class="icon" data-act="uninvite" data-id="${esc(id)}" aria-label="${t('Αφαίρεση: {name}', { name: esc(id) })}">${I.x}</button>`}</div>`).join('');
  const add = (k, label) => `<form class="add" data-form="invite" data-k="${k}" style="margin-top:10px"><input name="email" inputmode="email" aria-label="${label}" placeholder="Gmail" autocapitalize="off" autocomplete="off"><button class="primary">${t('Κάλεσε')}</button></form>`;
  const guests = rows(house.guests);
  return `<h2>${t('Το σπίτι σας')}</h2><p class="soft" style="margin-bottom:8px">${t('Βλέπουν και αλλάζουν το ίδιο πρόγραμμα και τα ίδια ψώνια.')}</p><div class="rows">${rows(house.members, true)}</div>${add('ours', t('Email για το σπίτι σας'))}
    ${house.admin ? `<h2>${t('Άλλα σπίτια')}</h2><p class="soft" style="margin-bottom:8px">${t('Ξεκινούν με δικό τους πρόγραμμα. Δεν βλέπουν το δικό σας, ούτε εσείς το δικό τους.')}</p>${guests ? `<div class="rows">${guests}</div>` : ''}${add('new', t('Email για νέο σπίτι'))}` : ''}`;
}
function settingsSheet() {
  const s = settings(), o = { ...Object.fromEntries(DAY_CATS.map(c => [c, t(CATS[c])])), mix: MIX(), left: t('Περίσσευμα'), none: t('Ελεύθερη μέρα') };
  const k = Look.get();
  openSheet(head(t('Ρυθμίσεις')) + `<h2 style="margin-top:0">${t('Εμφάνιση')}</h2>
    <div class="seg" role="group" aria-label="${t('Θέμα')}">${[['auto', t('Αυτόματο')], ['light', t('Φωτεινό')], ['dark', t('Σκούρο')]].map(([v, l]) => `<button data-act="look" data-theme-v="${v}" aria-pressed="${k.theme === v}">${l}</button>`).join('')}</div>
    <div class="swatches" role="group" aria-label="${t('Χρώμα')}">${Object.entries(Look.ACCENTS).map(([v, a]) => `<button data-act="look" data-accent-v="${v}" aria-pressed="${k.accent === v}" style="--s:${a.fill};--o:${a.on}"><i></i>${t(a.label)}</button>`).join('')}</div>
    <p class="soft" style="margin:14px 0 6px">${t('Γλώσσα')}</p><div class="seg" role="group" aria-label="${t('Γλώσσα')}">${[['auto', t('Αυτόματα')], ['el', 'Ελληνικά'], ['en', 'English']].map(([v, l]) => `<button data-act="lang" data-v="${v}" aria-pressed="${langChoice() === v}">${l}</button>`).join('')}</div>
    <p class="soft" style="margin-top:8px">${t('Ισχύει μόνο σε αυτό το κινητό.')}</p>
    <h2>${t('Μερίδες')}</h2><div class="rows"><div class="step"><span>${t('Μερίδες ανά γεύμα')}</span><button data-act="por" data-d="-1" aria-label="${t('Λιγότερες')}">−</button><b>${s.portions}</b><button data-act="por" data-d="1" aria-label="${t('Περισσότερες')}">+</button></div></div>
    <h2>${t('Τι τρώμε κάθε μέρα')}</h2><p class="soft" style="margin-bottom:8px">${t('Από εδώ βγαίνουν οι προτάσεις για τις κενές μέρες.')}</p>
    <div class="rows">${DAYS().map((d, i) => `<label class="tpl">${d}<select data-tpl="${i}">${Object.entries(o).map(([k, l]) => `<option value="${k}"${s.template[i] === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`).join('')}</div>
    <h2>${t('Πηγές συνταγών')}</h2><p class="soft" style="margin-bottom:8px">${t('Από εδώ βγαίνουν οι παρόμοιες συνταγές.')}</p>
    <div class="rows">${Object.values(state.sources).sort((a, b) => (a.at || 0) - (b.at || 0)).map(x => `<div class="src"><button class="sw" role="switch" aria-checked="${!!x.on}" data-act="srcon" data-id="${esc(x.id)}"><span class="t">${esc(x.name)}<small>${esc(x.domain)}${x.recipes?.length ? ', ' + tn(x.recipes.length, '1 συνταγή', '{n} συνταγές') : ', ' + t('μόνο αναζήτηση')}</small></span><i></i></button><button class="icon" data-act="srcdel" data-id="${esc(x.id)}" aria-label="${t('Αφαίρεση: {name}', { name: esc(x.name) })}">${I.x}</button></div>`).join('') || `<p class="empty">${t('Καμία πηγή')}</p>`}</div>
    <form class="add" data-form="source" style="margin-top:10px"><input name="site" aria-label="${t('Διεύθυνση νέας πηγής')}" placeholder="${t('π.χ. cookpad.com')}" inputmode="url" autocapitalize="off" autocomplete="off"><button class="primary">${t('Πρόσθεσε')}</button></form>
    <h2>${t('Ανάγνωση συνταγών με AI')}</h2><p class="soft" style="margin-bottom:8px">${t('Διαβάζει τα υλικά όταν κοινοποιείς μια συνταγή. Θέλει ένα δωρεάν κλειδί από το {link}.', { link: '<a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio</a>' })}</p>
    <form class="add" data-form="aikey"><input name="key" type="password" aria-label="${t('Κλειδί AI')}" placeholder="${s.aiKey ? t('Αποθηκευμένο ✓') : t('Επικόλλησε το κλειδί')}" autocomplete="off"><button class="primary">${t('Βάλε')}</button></form>
    ${synced ? `<h2>Google Calendar</h2><div class="rows"><button class="pick" data-act="calset"><b>${settings().cal ? esc(settings().cal.name) : t('Διάλεξε ημερολόγιο')}</b><span class="soft">${settings().cal ? t('Πάτησε για να το αλλάξεις') : t('Για να στέλνεις εκεί την εβδομάδα')}</span></button></div>` : ''}
    <h2>${t('Αντίγραφο ασφαλείας')}</h2><p class="soft">${t('Όλα τα δεδομένα σας σε ένα αρχείο, χωρίς το κλειδί AI.')}</p>
    <button class="plain" data-act="backup">${t('Κατέβασε αντίγραφο')}</button><button class="plain" data-act="choose" data-k="restore">${t('Επαναφορά από αρχείο')}</button>
    ${houseHtml()}
    <p class="soft" style="margin:18px 0 4px">${synced ? t('Το πρόγραμμα είναι κοινό για όλο το σπίτι.') : t('Τα δεδομένα μένουν μόνο σε αυτή τη συσκευή. Ο συγχρονισμός ενεργοποιείται με το Firebase.')}</p>
    <p class="soft">${t('Έκδοση {v}', { v: VERSION })}${android ? `, Android app ${android}` : ''}</p>
    ${synced ? `<button class="plain" data-act="logout">${t('Αποσύνδεση')}</button>` : ''}`, 'settings');
}

/* ---------- Ενέργειες ---------- */
let delArmed = false;
const acts = {
  // Τα πεδία αρχείων είναι μόνιμα στο index.html: η σελίδα μπορεί να ξαναγραφτεί όσο διαλέγεις φωτογραφία.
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
  settings: settingsSheet,
  close() { sheet.close(); },
  fill() {
    const days = L.fillWeek({ week: week(), template: settings().template, meals: state.meals, weeks: state.weeks, weekId });
    if (Object.keys(days).length) store.set('weeks', weekId, { days });
    else toast(t('Δεν υπάρχει κάτι να προτείνω για τις κενές μέρες.'));
  },
  swap({ i }) {
    const d = week()?.days?.[i], cat = state.meals[d?.meal]?.cat || settings().template[i];
    const exclude = Object.values(week()?.days || {}).map(x => x.meal).filter(Boolean);
    const m = L.suggest(cat, { meals: state.meals, weeks: state.weeks, weekId, exclude });
    m ? setDay(i, L.mealDay(m)) : toast(t('Δεν υπάρχει άλλο φαγητό σε αυτή την κατηγορία.'));
  },
  day({ i }) { daySheet(+i); },
  daycat({ i, c }) { daySheet(+i, c); },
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
    const r = state.sources[src]?.recipes?.find(x => x.u === u); if (r) useFound(i, r.t, r.u, r.c);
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
  sweets: sweetSheet,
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
  tick(_, b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); },
  async reread() {
    const f = $('[data-form=meal]', sheet), m = readForm(f), id = f.dataset.id; let r = null, why = t('Δεν μπόρεσα να διαβάσω τη συνταγή από το link.');
    if (!m.url) return toast(t('Γράψε πρώτα το link της συνταγής.'));
    openSheet(head(t('Διαβάζω τη συνταγή…'), esc(m.name)) + `<progress class="busy" aria-label="${t('Ανάγνωση')}"></progress>`);
    const mine = reading;
    try { r = await R.readRecipe(settings().aiKey, { ...R.fromText({ title: m.name, url: m.url }), cat: m.cat }); } catch (e) { why = AI_ERR()[e.code] || why; }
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
    if (old.settings.main?.aiKey) next.settings.main.aiKey = old.settings.main.aiKey;
    try { await store.replace(next); } catch (e) { return toast(t('Η επαναφορά απέτυχε και δεν άλλαξε τίποτα ({why}).', { why: e.name || e.message }), 7000); }
    sheet.close(); toast(t('Τα δεδομένα επανήλθαν'), 0, () => store.replace(old));
  },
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
  look({ themeV, accentV }) {
    Look.set(themeV ? { theme: themeV } : { accent: accentV });
    const k = Look.get();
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
  // Διαγραφή πρόσκλησης. Η πρόσβαση κόβεται αμέσως, τα δεδομένα του σπιτιού μένουν.
  async uninvite({ id }) {
    const old = house.members[id] || house.guests[id]; if (!old) return;
    try { await store.uninvite(id); } catch { return toast(t('Δεν έγινε. Ξαναπροσπάθησε με σύνδεση.')); }
    refreshSettings(); toast(t('Αφαιρέθηκε: {name}', { name: id }), 0, () => store.invite(id, old.home).then(refreshSettings).catch(() => toast(t('Δεν έγινε. Ξαναπροσπάθησε με σύνδεση.'))));
  },
  async other() { await store.logout(); },
  async logout() { sheet.close(); await store.logout(); },
};
document.addEventListener('click', e => {
  if (e.target === sheet) return sheet.close();
  const b = e.target.closest('[data-act],[data-tab]'); if (!b) return;
  if (b.dataset.tab) { tab = b.dataset.tab; render(); scrollTo(0, 0); return; }
  acts[b.dataset.act](b.dataset, b);
});
document.addEventListener('input', e => {
  if (e.target.id === 'find') { query = e.target.value; $('#found').innerHTML = results(); }
  if (e.target.dataset.find) daySearch(+e.target.dataset.find, e.target.value);
});
document.addEventListener('toggle', e => { if (e.target.matches('.home')) homeOpen = e.target.open; }, true);
document.addEventListener('change', e => {
  if (e.target.dataset.file) { const file = e.target.files[0]; e.target.value = ''; if (file) files[e.target.dataset.file](file); return; }
  if (e.target.dataset.tpl) { const t = [...settings().template]; t[e.target.dataset.tpl] = e.target.value; store.set('settings', 'main', { template: t }); }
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
      <p style="margin:14px 0">${synced ? t('Ό,τι έχετε τώρα θα αντικατασταθεί, σε όλα τα κινητά του σπιτιού. Το κλειδί AI μένει όπως είναι.') : t('Ό,τι έχετε τώρα θα αντικατασταθεί. Το κλειδί AI μένει όπως είναι.')}</p>${r.lost ? `<p class="danger" style="margin-bottom:14px">${tn(r.lost, '1 στοιχείο του αρχείου δεν διαβάζεται και θα λείπει.', '{n} στοιχεία του αρχείου δεν διαβάζονται και θα λείπουν.')}</p>` : ''}
      <button class="primary" data-act="restore">${t('Αντικατάστησέ τα')}</button><button class="plain" data-act="close">${t('Άκυρο')}</button>`);
  },
};
// Μικραίνει τη φωτογραφία πριν σταλεί στο AI.
async function shrink(file) {
  // Ένα πολύ μακρύ screenshot κόβεται σε κομμάτια, αλλιώς τα γράμματα δεν θα διαβάζονταν.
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
  link(f) {
    const s = R.fromText({ text: f.elements.link.value }); if (!s.url && s.text.length < 20) return toast(t('Επικόλλησε ένα link που αρχίζει με https://'));
    f.reset(); addShared(s);
  },
  aikey(f) {
    const v = f.elements.key.value.trim(); if (v && !/^[\w.-]{20,200}$/.test(v)) return toast(t('Αυτό δεν μοιάζει με κλειδί. Αντίγραψέ το ολόκληρο.'));
    store.set('settings', 'main', { aiKey: v }); f.reset(); f.elements.key.placeholder = v ? t('Αποθηκευμένο ✓') : t('Επικόλλησε το κλειδί'); toast(v ? t('Το κλειδί αποθηκεύτηκε.') : t('Το κλειδί αφαιρέθηκε.'));
  },
  source(f) {
    const domain = A.toDomain(f.elements.site.value);
    if (!domain) return toast(t('Γράψε τη διεύθυνση ενός site, π.χ. cookpad.com'));
    if (Object.values(state.sources).some(x => x.domain === domain)) return toast(t('Υπάρχει ήδη αυτή η πηγή.'));
    // Αν είναι μία από τις αρχικές που είχε αφαιρεθεί, επιστρέφει με τον κατάλογό της.
    const base = SOURCES.find(x => x.domain === domain) || { id: uid(), name: domain, domain, recipes: [] };
    store.set('sources', base.id, { ...base, on: true, at: Date.now() });
    refreshSettings();
  },
};
document.addEventListener('submit', e => { e.preventDefault(); forms[e.target.dataset.form](e.target); });
addEventListener('online', render); addEventListener('offline', render);
let day = L.iso(new Date());
// Αν άλλαξε η μέρα όσο η εφαρμογή ήταν στο παρασκήνιο, πήγαινε στην τρέχουσα εβδομάδα. Όχι με ανοιχτό παράθυρο: δουλεύει πάνω στην εβδομάδα που δείχνει.
function newDay() {
  const now = L.iso(new Date()); if (document.hidden || sheet.open || now === day) return;
  day = now; weekId = L.weekOf(new Date()); render();
}
document.addEventListener('visibilitychange', () => { awake(); newDay(); });
sheet.addEventListener('close', newDay);

// Τα σταθερά κείμενα του index.html. Τα υπόλοιπα μεταφράζονται όποτε ξαναζωγραφίζονται.
function applyLang(v) {
  setLang(v); document.documentElement.lang = lang;
  for (const x of document.querySelectorAll('[data-t]')) x.textContent = t(x.dataset.t ||= x.textContent);
}
applyLang();
// Άλλαξε η γλώσσα του κινητού όσο η εφαρμογή ήταν ανοιχτή.
addEventListener('languagechange', () => { applyLang(); $('.login')?.remove(); render(); if ($('[data-act=lang]', sheet)) settingsSheet(); });

openStore({
  onChange: render,
  onAuth(a, mail) { if (a !== 'in') { hideToast(); if (sheet.open) sheet.close(); } auth = a; calToken = null; email = mail || ''; syncError = ''; view.innerHTML = ''; render(); },
  onHouse() { if (sheet.dataset.view === 'settings' && !sheet.contains(document.activeElement?.closest('input,select'))) refreshSettings(); },
  onError(e) {
    console.error(e);
    if (e.code === 'permission-denied') { if (sheet.open) sheet.close(); auth = 'denied'; view.innerHTML = ''; return render(); }
    syncError = String(e.code || e.message);
    render();
  },
}).then(s => { store = s; render(); }).catch(e => { view.innerHTML = `<p class="empty">${t('Η εφαρμογή δεν ξεκίνησε: {why}', { why: esc(e.message) })}</p>`; });
takeShare(); addEventListener('hashchange', takeShare);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
