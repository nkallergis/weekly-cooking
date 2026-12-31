import config from './firebase-config.js';
import { starters, stepsIn, TEMPLATE, SEED } from './seed.js';
import { foodOf, guessFood } from './foods.js';
import { bare } from './sources.js';
import { COLS } from './backup.js';
import { upgrades, upgradeIds } from './upgrade.js';

const emu = location.hostname === 'localhost' && new URLSearchParams(location.search).has('emu');
export const synced = emu || !!config.apiKey;
export const state = { meals: {}, weeks: {}, extras: {}, settings: {}, sources: {} };
// Who I am and who shares the home. guests = people I invited to a home of their own (admins only).
export const house = { email: '', home: '', admin: false, members: {}, guests: {} };
export const settings = () => ({ portions: 2, template: TEMPLATE, ...(state.settings.main || {}) });

const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const merge = (a, b) => { const o = { ...(isObj(a) ? a : {}) }; for (const k in b) o[k] = isObj(b[k]) ? merge(o[k], b[k]) : b[k]; return o; };

/* ---------- Local storage (without Firebase) ---------- */
async function localStore({ onChange, onAuth }) {
  const KEY = 'cooking-v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const save = () => { localStorage.setItem(KEY, JSON.stringify(state)); onChange(); };
  const data = load();
  if (data) Object.assign(state, data);
  const s = state.settings.main;
  const seed = s ? s.seed || 1 : 0;
  if (s && seed < 3) state.sources = Object.fromEntries(bare().map(x => [x.id, x]));
  if (seed < SEED) {
    // Only what's missing: we don't touch meals that have already been changed.
    const food = s ? foodOf(s) : guessFood(), steps = await stepsIn(food).catch(() => ({}));
    for (const m of starters(food, steps)) if (!state.meals[m.id] && (!s || (seed < 2 && m.url))) state.meals[m.id] = m;
    if (s) for (const [id, p] of upgrades(state.meals, food, steps)) state.meals[id] = { ...state.meals[id], ...p };
    const old = !s || s.template?.join() === 'batch,oven,left,legumes,pasta,eggs,wok';
    state.settings.main = { portions: 2, food, ...(!s && { intro: 0 }), ...s, template: old ? TEMPLATE : s.template, seed: SEED };
    localStorage.setItem(KEY, JSON.stringify(state));
  }
  addEventListener('storage', e => { if (e.key === KEY) { Object.assign(state, load() || {}); onChange(); } });
  onAuth('local');
  return {
    set(col, id, d) { state[col][id] = merge(state[col][id], d); save(); },
    unset(col, id, keys) { for (const k of keys) delete state[col][id][k]; save(); },
    del(col, id) { delete state[col][id]; save(); },
    // To disk first: if it doesn't fit, nothing changes.
    async replace(data) { localStorage.setItem(KEY, JSON.stringify(data)); for (const c of COLS) state[c] = data[c]; onChange(); },
  };
}

/* ---------- Firestore: live sync + offline ---------- */
async function cloudStore({ onChange, onAuth, onError, onHouse }) {
  const F = await import('./vendor/firebase.js');
  const app = F.initializeApp(emu ? { apiKey: 'demo', projectId: 'demo-cooking' } : config);
  const auth = F.initializeAuth(app, { persistence: [F.indexedDBLocalPersistence, F.browserLocalPersistence], popupRedirectResolver: F.browserPopupRedirectResolver });
  const db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
  if (emu) { F.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); F.connectFirestoreEmulator(db, '127.0.0.1', 8080); }
  const col = c => F.collection(db, 'homes', house.home, c), people = F.collection(db, 'people');
  let unsub = [];

  // Which home does the account belong to? Without a signal, whatever applied last time stays.
  async function findHome(user) {
    const email = user.email.toLowerCase(), key = 'home:' + user.uid;
    const own = F.doc(people, email), read = async ref => { const d = await F.getDocFromServer(ref); return d.exists() ? d.data() : {}; };
    // Refusal = null. Anything else means we got no answer, and goes to the catch.
    const ask = ref => read(ref).catch(e => { if (e.code === 'permission-denied') return null; throw e; });
    try {
      const [admin, me] = await Promise.all([ask(F.doc(db, 'admin', 'check')), ask(own)]);
      let home = admin ? 'home' : me?.home || '';
      // The old rules are still in force, without invitations: whatever was allowed keeps working.
      if (!home && !me && await ask(F.doc(db, 'homes', 'home', 'settings', 'main'))) home = 'home';
      if (admin && !me.home) await F.setDoc(own, { home, by: email, at: Date.now() }); // so members can see it
      home ? localStorage.setItem(key, home) : localStorage.removeItem(key);
      return { email, home, admin: !!admin, invites: !!(home && me) };
    } catch (e) { console.error(e); return { email, home: localStorage.getItem(key) || '', offline: true }; }
  }
  async function seedIfNew() {
    // We ask the server, not the cache, so starter data isn't written again over yours.
    let snap;
    try { snap = await F.getDocFromServer(F.doc(col('settings'), 'main')); }
    catch (e) { if (e.code === 'permission-denied') onError(e); return; }
    const b = F.writeBatch(db);
    if (snap.exists()) {
      if ((snap.data().seed || 1) >= SEED) return;
      const food = foodOf(snap.data());
      let docs, steps; try { steps = await stepsIn(food); docs = await Promise.all(upgradeIds.map(id => F.getDocFromServer(F.doc(col('meals'), id)))); }
      catch { return; } // no signal: it will try again at the next launch
      for (const [id, p] of upgrades(Object.fromEntries(docs.filter(d => d.exists()).map(d => [d.id, d.data()])), food, steps)) b.update(F.doc(col('meals'), id), p);
      b.set(F.doc(col('settings'), 'main'), { seed: SEED }, { merge: true });
      return b.commit().catch(e => console.error(e));
    }
    const food = guessFood(), steps = await stepsIn(food).catch(() => ({}));
    for (const m of starters(food, steps)) b.set(F.doc(col('meals'), m.id), m);
    b.set(F.doc(col('settings'), 'main'), { portions: 2, food, template: TEMPLATE, seed: SEED, intro: 0 });
    await b.commit().catch(onError);
  }
  let turn = 0;
  const clear = () => { unsub.forEach(f => f()); unsub = []; for (const c of COLS) state[c] = {}; };
  F.onAuthStateChanged(auth, async user => {
    const mine = ++turn;
    clear();
    Object.assign(house, { email: user?.email.toLowerCase() || '', home: '', admin: false, invites: false, members: {}, guests: {} });
    if (!user) return onAuth('out');
    onAuth('wait', user.email);
    // With a known home we start right away, and the check runs in parallel.
    const last = localStorage.getItem('home:' + user.uid);
    if (last) { house.home = last; listen(user); }
    const me = await findHome(user); if (mine !== turn) return;
    if (!me.home) { clear(); return me.offline ? onAuth('offline', user.email) : onAuth('denied', user.email); }
    const moved = me.home !== house.home;
    Object.assign(house, me);
    if (moved || !last) { clear(); listen(user); }
    if (me.invites) {
      const watch = (k, q) => unsub.push(F.onSnapshot(q, s => { house[k] = Object.fromEntries(s.docs.map(d => [d.id, d.data()]).filter(([, d]) => k === 'members' || d.home !== house.home)); onHouse(); }, e => console.error(e)));
      // Open listeners aren't cut immediately by the rules, so we watch our own invitation.
      if (!me.admin) unsub.push(F.onSnapshot(F.doc(people, me.email), d => { if (d.exists() || d.metadata.fromCache || mine !== turn) return; localStorage.removeItem('home:' + user.uid); clear(); onAuth('denied', user.email); }, e => console.error(e)));
      watch('members', F.query(people, F.where('home', '==', house.home)));
      if (me.admin) watch('guests', F.query(people, F.where('by', '==', house.email)));
    }
    onChange();
  });
  function listen(user) {
    onAuth('in', user.email);
    unsub = COLS.map(c => F.onSnapshot(col(c), s => {
      state[c] = Object.fromEntries(s.docs.map(d => [d.id, d.data()])); onChange();
    }, onError));
    seedIfNew();
  }
  return {
    // We don't wait for the server: the change shows at once and is sent as soon as there's a network.
    set(c, id, d) { F.setDoc(F.doc(col(c), id), d, { merge: true }).catch(onError); },
    unset(c, id, keys) { F.setDoc(F.doc(col(c), id), Object.fromEntries(keys.map(k => [k, F.deleteField()])), { merge: true }).catch(onError); },
    del(c, id) { F.deleteDoc(F.doc(col(c), id)).catch(onError); },
    // Restoring a backup: first everything is written, then whatever isn't in it is deleted.
    async replace(data) {
      const ops = [...COLS.flatMap(c => Object.entries(data[c]).map(([id, d]) => b => b.set(F.doc(col(c), id), d))),
        ...COLS.flatMap(c => Object.keys(state[c]).filter(id => !data[c][id]).map(id => b => b.delete(F.doc(col(c), id))))];
      // All the batches are prepared before the first is sent, so an error in the data can't leave half a restore.
      const batches = []; for (let i = 0; i < ops.length; i += 400) { const b = F.writeBatch(db); ops.slice(i, i + 400).forEach(f => f(b)); batches.push(b); }
      for (const b of batches) b.commit().catch(onError);
    },
    login() {
      // The local emulator has no Google window; the account is given in the address.
      if (emu) { const email = new URLSearchParams(location.search).get('emu'); return F.signInWithCredential(auth, F.GoogleAuthProvider.credential(JSON.stringify({ sub: email, email, email_verified: true }))); }
      const g = new F.GoogleAuthProvider(); g.setCustomParameters({ prompt: 'select_account' });
      return F.signInWithPopup(auth, g);
    },
    // Temporary permission from Google (about one hour) for the calendar. It stays in memory only.
    async calendarToken() {
      if (emu) return 'emu';
      const g = new F.GoogleAuthProvider();
      g.addScope('https://www.googleapis.com/auth/calendar.events'); g.addScope('https://www.googleapis.com/auth/calendar.calendarlist.readonly');
      g.setCustomParameters({ login_hint: auth.currentUser.email });
      return F.GoogleAuthProvider.credentialFromResult(await F.reauthenticateWithPopup(auth.currentUser, g))?.accessToken;
    },
    // Invitation by email, to our home or a new one. Rejected if the other person already has a home.
    invite: (email, home = house.home) => F.setDoc(F.doc(people, email), { home, by: house.email, at: Date.now() }),
    newHome: () => F.doc(people).id,
    uninvite: email => F.deleteDoc(F.doc(people, email)),
    logout: () => F.signOut(auth),
  };
}
export const openStore = cb => synced ? cloudStore(cb) : localStore(cb);
