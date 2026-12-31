// Αποστολή της εβδομάδας στο Google Calendar. Χωρίς DOM.
// Κάθε καταχώριση φέρει κρυφή ετικέτα με την εβδομάδα και τη μέρα της. Αγγίζουμε μόνο όσες την έχουν.
import { addDays, leftoverSource, safeUrl } from './logic.js';
import { locale } from './lang.js';
import { FOOD_LANGS } from './foods.js';

// Μπαίνει μπροστά από κάθε τίτλο. Κενό = τίποτα.
export const PREFIX = 'Food:';
export const cleanPrefix = s => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, 30);
// Το link δείχνει στη μέρα, όχι στο φαγητό: αν αλλάξει το πρόγραμμα, ανοίγει το καινούργιο. app = η διεύθυνση της εφαρμογής.
export function weekEvents({ week, weekId, meals, prefix = '', app = '', food = 'el' }) {
  const left = food === 'el' ? 'Περίσσευμα' : FOOD_LANGS[food].left;
  const out = [];
  for (let i = 0; i < 7; i++) {
    const d = week?.days?.[i]; if (!d?.kind) continue;
    let name = '', url = '', cook = '';
    const day = addDays(weekId, i);
    if (d.kind === 'left') {
      const src = week.days[leftoverSource(week, i, meals)];
      name = src ? `${meals[src.meal]?.name || src.text} (${left.toLowerCase()})` : left;
    } else { const m = meals[d.meal]; name = m?.name || d.text; url = safeUrl(m?.url) || ''; if (m && app) cook = `${app}?cook=${day}`; }
    if (name) out.push({ day, name: prefix ? `${prefix} ${name}` : name, url, cook, ...(food !== 'el' && { food }) });
  }
  return out;
}
// Αλλάζει όποτε αυτό που θα στέλναμε διαφέρει από αυτό που στάλθηκε.
export const signature = (calId, events) => JSON.stringify([calId, ...events.map(e => [e.day, e.name, e.url, e.cook])]);
// Απλό κείμενο: κάθε εφαρμογή ημερολογίου κάνει μόνη της τα links πατήσιμα. Στη γλώσσα του σπιτιού, και στα ελληνικά δίγλωσσο, γιατί το διαβάζουν όλοι.
export function details(e) {
  const food = e.food || 'el';
  const { cook, recipe } = FOOD_LANGS[food], says = food === 'el' ? ['Μαγείρεψέ το / Cook it', 'Συνταγή / Recipe'] : [cook, recipe[0].toUpperCase() + recipe.slice(1)];
  return [e.cook && `🍳 ${says[0]}:\n${e.cook}`, e.url && `${says[1]}:\n${e.url}`].filter(Boolean).join('\n\n');
}

export function calendarApi(token, fetchFn = (...a) => fetch(...a)) {
  return async (method, path, body) => {
    const r = await fetchFn('https://www.googleapis.com/calendar/v3/' + path, {
      method, headers: { Authorization: 'Bearer ' + token, ...(body && { 'Content-Type': 'application/json' }) }, body: body && JSON.stringify(body),
    });
    if (r.status === 204) return null;
    const j = await r.json().catch(() => ({}));
    if (r.ok) return j;
    const reasons = [...(j.error?.errors || []), ...(j.error?.details || [])].map(x => x.reason);
    const code = reasons.some(x => x === 'accessNotConfigured' || x === 'SERVICE_DISABLED') ? 'api-off'
      : reasons.some(x => x === 'insufficientPermissions' || x === 'ACCESS_TOKEN_SCOPE_INSUFFICIENT') ? 'scope'
      : r.status === 401 ? 'token' : r.status === 403 || r.status === 404 ? 'access' : 'other';
    throw Object.assign(new Error(j.error?.message || 'HTTP ' + r.status), { code, status: r.status });
  };
}
async function all(api, path) {
  const out = []; let page = '';
  do { const j = await api('GET', path + (page && '&pageToken=' + encodeURIComponent(page))); out.push(...(j.items || [])); page = j.nextPageToken || ''; } while (page);
  return out;
}
export const writableCalendars = async api => (await all(api, 'users/me/calendarList?minAccessRole=writer&maxResults=250'))
  .map(c => ({ id: c.id, name: c.summaryOverride || c.summary, primary: !!c.primary }))
  .sort((a, b) => a.primary - b.primary || a.name.localeCompare(b.name, locale));

export async function syncWeek(api, calId, weekId, events) {
  const base = `calendars/${encodeURIComponent(calId)}/events`;
  const have = await all(api, `${base}?maxResults=250&privateExtendedProperty=${encodeURIComponent('titrome=' + weekId)}`);
  const left = new Map(), n = { added: 0, changed: 0, removed: 0 };
  const remove = async e => {
    try { await api('DELETE', `${base}/${e.id}?sendUpdates=none`); n.removed++; }
    catch (x) { if (x.status !== 404 && x.status !== 410) throw x; }
  };
  for (const e of have) {
    const day = e.extendedProperties?.private?.titromeDay;
    if (!day || left.has(day)) await remove(e); else left.set(day, e);
  }
  for (const x of events) {
    const { day, name } = x;
    const e = left.get(day); left.delete(day);
    const description = details(x), dates = { start: { date: day }, end: { date: addDays(day, 1) } };
    if (!e) {
      await api('POST', `${base}?sendUpdates=none`, { summary: name, description, ...dates, transparency: 'transparent',
        reminders: { useDefault: false, overrides: [] }, extendedProperties: { private: { titrome: weekId, titromeDay: day } } });
      n.added++;
    } else if (e.summary !== name || (e.description || '') !== description || e.start?.date !== day) {
      await api('PATCH', `${base}/${e.id}?sendUpdates=none`, { summary: name, description,
        start: { date: day, dateTime: null, timeZone: null }, end: { date: dates.end.date, dateTime: null, timeZone: null } });
      n.changed++;
    }
  }
  for (const e of left.values()) await remove(e);
  return n;
}
