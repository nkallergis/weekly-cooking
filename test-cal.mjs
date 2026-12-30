import assert from 'node:assert/strict';
import { MEALS } from './seed.js';
import * as C from './calendar.js';
const meals = Object.fromEntries(MEALS.map(m => [m.id, m])), weekId = '2026-12-26';
const D = id => ({ kind: 'meal', meal: id, text: meals[id].name });
const week = { days: { 0: D('kokkinisto'), 2: { kind: 'left', meal: null, text: '' }, 3: { kind: 'free', meal: null, text: 'Έξω' }, 5: D('fakes') } };
const ev = C.weekEvents({ week, weekId, meals });
assert.deepEqual(ev.map(e => [e.day, e.name]), [['2026-12-26', 'Κοκκινιστό μοσχάρι'], ['2026-12-28', 'Κοκκινιστό μοσχάρι (περίσσευμα)'], ['2026-12-29', 'Έξω'], ['2026-12-31', meals.fakes.name]]);
assert.deepEqual(C.weekEvents({ week, weekId, meals, prefix: 'Food:' }).map(e => e.name).slice(1, 3), ['Food: Κοκκινιστό μοσχάρι (περίσσευμα)', 'Food: Έξω']);
assert.notEqual(C.signature('c', ev), C.signature('c', C.weekEvents({ week, weekId, meals, prefix: 'Food:' })));
assert.deepEqual([' Food:  x ', '', null, 'α'.repeat(40)].map(C.cleanPrefix), ['Food: x', '', '', 'α'.repeat(30)]);
// link ανά μέρα, μόνο όπου υπάρχει φαγητό για μαγείρεμα
const app = 'https://x.io/w/', linked = C.weekEvents({ week, weekId, meals, app });
assert.deepEqual(linked.map(e => e.cook), [app + '?cook=2026-12-26', '', '', app + '?cook=2026-12-31']);
assert.notEqual(C.signature('c', ev), C.signature('c', linked));
assert.equal(C.details({ cook: 'A', url: 'B' }), '🍳 Μαγείρεψέ το / Cook it:\nA\n\nΣυνταγή / Recipe:\nB'); assert.equal(C.details({ cook: '', url: '' }), '');
// Μικρό ψεύτικο ημερολόγιο, με μία ξένη καταχώριση που δεν πρέπει να αλλάξει
let seq = 0; const db = new Map([['foreign', { id: 'foreign', summary: 'Οδοντίατρος', start: { date: '2026-12-26' } }]]);
const res = (status, j) => ({ status, ok: status < 300, json: async () => j });
const api = C.calendarApi('T', async (u, o) => {
  const url = new URL(u), id = url.pathname.split('/events/')[1]; assert.equal(o.headers.Authorization, 'Bearer T');
  assert(url.pathname.startsWith('/calendar/v3/calendars/fam%40x/events'));
  if (o.method === 'GET') { const [k, v] = url.searchParams.get('privateExtendedProperty').split('='); const a = [...db.values()].filter(e => e.extendedProperties?.private?.[k] === v);
    const p = +url.searchParams.get('pageToken') || 0; return res(200, { items: a.slice(p, p + 2), nextPageToken: a.length > p + 2 ? String(p + 2) : undefined }); }
  if (o.method === 'POST') { const e = { id: 'e' + ++seq, ...JSON.parse(o.body) }; db.set(e.id, e); return res(200, e); }
  if (o.method === 'PATCH') { Object.assign(db.get(id), JSON.parse(o.body)); return res(200, db.get(id)); }
  db.delete(id); return res(204);
});
const go = e => C.syncWeek(api, 'fam@x', weekId, e);
assert.deepEqual(await go(ev), { added: 4, changed: 0, removed: 0 });
assert.deepEqual(await go(ev), { added: 0, changed: 0, removed: 0 });
const e1 = db.get('e1'); assert.deepEqual([e1.start, e1.end, e1.reminders, e1.transparency], [{ date: '2026-12-26' }, { date: '2026-12-27' }, { useDefault: false, overrides: [] }, 'transparent']);
assert.deepEqual(await go(linked), { added: 0, changed: 2, removed: 0 }); assert(db.get('e1').description.includes('?cook=2026-12-26')); assert.deepEqual(await go(linked), { added: 0, changed: 0, removed: 0 });
db.set('dup', { ...e1, id: 'dup' });
week.days[0] = D('spetsofai'); delete week.days[5]; week.days[6] = D('kagianas' in meals ? 'kagianas' : 'garides');
assert.deepEqual(await go(C.weekEvents({ week, weekId, meals })), { added: 1, changed: 2, removed: 2 });
await go([]); assert.deepEqual([...db.keys()], ['foreign']); assert.equal(db.get('foreign').summary, 'Οδοντίατρος');
const err = async (s, j) => { try { await C.calendarApi('T', async () => res(s, j))('GET', 'x'); } catch (e) { return e.code; } };
assert.equal(await err(403, { error: { errors: [{ reason: 'accessNotConfigured' }] } }), 'api-off');
assert.equal(await err(403, { error: { errors: [{ reason: 'insufficientPermissions' }] } }), 'scope');
assert.equal(await err(401, {}), 'token'); assert.equal(await err(404, {}), 'access');
console.log('calendar ok');
