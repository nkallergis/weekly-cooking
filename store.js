import config from './firebase-config.js';
import { starters, stepsIn, TEMPLATE, SEED } from './seed.js';
import { foodOf, guessFood } from './foods.js';
import { bare } from './sources.js';
import { COLS } from './backup.js';
import { upgrades, upgradeIds } from './upgrade.js';

const emu = location.hostname === 'localhost' && new URLSearchParams(location.search).has('emu');
export const synced = emu || !!config.apiKey;
export const state = { meals: {}, weeks: {}, extras: {}, settings: {}, sources: {} };
// Ποιος είμαι και ποιοι μοιραζόμαστε το σπίτι. guests = όσοι κάλεσα σε δικό τους σπίτι (μόνο οι διαχειριστές).
export const house = { email: '', home: '', admin: false, members: {}, guests: {} };
export const settings = () => ({ portions: 2, template: TEMPLATE, ...(state.settings.main || {}) });

const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const merge = (a, b) => { const o = { ...(isObj(a) ? a : {}) }; for (const k in b) o[k] = isObj(b[k]) ? merge(o[k], b[k]) : b[k]; return o; };

/* ---------- Τοπική αποθήκευση (χωρίς Firebase) ---------- */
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
    // Μόνο ό,τι λείπει: δεν πειράζουμε φαγητά που έχουν ήδη αλλάξει.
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
    // Πρώτα στον δίσκο: αν δεν χωράει, δεν αλλάζει τίποτα.
    async replace(data) { localStorage.setItem(KEY, JSON.stringify(data)); for (const c of COLS) state[c] = data[c]; onChange(); },
  };
}

/* ---------- Firestore: ζωντανός συγχρονισμός + offline ---------- */
async function cloudStore({ onChange, onAuth, onError, onHouse }) {
  const F = await import('./vendor/firebase.js');
  const app = F.initializeApp(emu ? { apiKey: 'demo', projectId: 'demo-cooking' } : config);
  const auth = F.initializeAuth(app, { persistence: [F.indexedDBLocalPersistence, F.browserLocalPersistence], popupRedirectResolver: F.browserPopupRedirectResolver });
  const db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
  if (emu) { F.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); F.connectFirestoreEmulator(db, '127.0.0.1', 8080); }
  const col = c => F.collection(db, 'homes', house.home, c), people = F.collection(db, 'people');
  let unsub = [];

  // Σε ποιο σπίτι ανήκει ο λογαριασμός; Χωρίς σήμα μένει ό,τι ίσχυε την τελευταία φορά.
  async function findHome(user) {
    const email = user.email.toLowerCase(), key = 'home:' + user.uid;
    const own = F.doc(people, email), read = async ref => { const d = await F.getDocFromServer(ref); return d.exists() ? d.data() : {}; };
    // Άρνηση = null. Οτιδήποτε άλλο σημαίνει ότι δεν πήραμε απάντηση, και πάει στο catch.
    const ask = ref => read(ref).catch(e => { if (e.code === 'permission-denied') return null; throw e; });
    try {
      const [admin, me] = await Promise.all([ask(F.doc(db, 'admin', 'check')), ask(own)]);
      let home = admin ? 'home' : me?.home || '';
      // Ισχύουν ακόμα οι παλιοί κανόνες, χωρίς προσκλήσεις: ό,τι επιτρεπόταν συνεχίζει να δουλεύει.
      if (!home && !me && await ask(F.doc(db, 'homes', 'home', 'settings', 'main'))) home = 'home';
      if (admin && !me.home) await F.setDoc(own, { home, by: email, at: Date.now() }); // για να φαίνεται στα μέλη
      home ? localStorage.setItem(key, home) : localStorage.removeItem(key);
      return { email, home, admin: !!admin, invites: !!(home && me) };
    } catch (e) { console.error(e); return { email, home: localStorage.getItem(key) || '', offline: true }; }
  }
  async function seedIfNew() {
    // Ρωτάμε τον server, όχι την cache, ώστε να μην ξαναγραφτούν αρχικά δεδομένα πάνω στα δικά σας.
    let snap;
    try { snap = await F.getDocFromServer(F.doc(col('settings'), 'main')); }
    catch (e) { if (e.code === 'permission-denied') onError(e); return; }
    const b = F.writeBatch(db);
    if (snap.exists()) {
      if ((snap.data().seed || 1) >= SEED) return;
      const food = foodOf(snap.data());
      let docs, steps; try { steps = await stepsIn(food); docs = await Promise.all(upgradeIds.map(id => F.getDocFromServer(F.doc(col('meals'), id)))); }
      catch { return; } // χωρίς σήμα: θα ξαναδοκιμάσει στο επόμενο άνοιγμα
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
    // Με γνωστό σπίτι ξεκινάμε αμέσως, και ο έλεγχος γίνεται παράλληλα.
    const last = localStorage.getItem('home:' + user.uid);
    if (last) { house.home = last; listen(user); }
    const me = await findHome(user); if (mine !== turn) return;
    if (!me.home) { clear(); return me.offline ? onAuth('offline', user.email) : onAuth('denied', user.email); }
    const moved = me.home !== house.home;
    Object.assign(house, me);
    if (moved || !last) { clear(); listen(user); }
    if (me.invites) {
      const watch = (k, q) => unsub.push(F.onSnapshot(q, s => { house[k] = Object.fromEntries(s.docs.map(d => [d.id, d.data()]).filter(([, d]) => k === 'members' || d.home !== house.home)); onHouse(); }, e => console.error(e)));
      // Οι ανοιχτές ακροάσεις δεν κόβονται αμέσως από τους κανόνες, γι' αυτό παρακολουθούμε τη δική μας πρόσκληση.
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
    // Δεν περιμένουμε τον server: η αλλαγή φαίνεται αμέσως και στέλνεται μόλις υπάρξει δίκτυο.
    set(c, id, d) { F.setDoc(F.doc(col(c), id), d, { merge: true }).catch(onError); },
    unset(c, id, keys) { F.setDoc(F.doc(col(c), id), Object.fromEntries(keys.map(k => [k, F.deleteField()])), { merge: true }).catch(onError); },
    del(c, id) { F.deleteDoc(F.doc(col(c), id)).catch(onError); },
    // Επαναφορά αντιγράφου: πρώτα γράφονται όλα και μετά σβήνονται όσα δεν υπάρχουν σε αυτό.
    async replace(data) {
      const ops = [...COLS.flatMap(c => Object.entries(data[c]).map(([id, d]) => b => b.set(F.doc(col(c), id), d))),
        ...COLS.flatMap(c => Object.keys(state[c]).filter(id => !data[c][id]).map(id => b => b.delete(F.doc(col(c), id))))];
      // Ετοιμάζονται όλες οι ομάδες πριν σταλεί η πρώτη, ώστε ένα λάθος στα δεδομένα να μην αφήσει μισή επαναφορά.
      const batches = []; for (let i = 0; i < ops.length; i += 400) { const b = F.writeBatch(db); ops.slice(i, i + 400).forEach(f => f(b)); batches.push(b); }
      for (const b of batches) b.commit().catch(onError);
    },
    login() {
      // Στον τοπικό εξομοιωτή δεν υπάρχει παράθυρο της Google· ο λογαριασμός δίνεται στη διεύθυνση.
      if (emu) { const email = new URLSearchParams(location.search).get('emu'); return F.signInWithCredential(auth, F.GoogleAuthProvider.credential(JSON.stringify({ sub: email, email, email_verified: true }))); }
      const g = new F.GoogleAuthProvider(); g.setCustomParameters({ prompt: 'select_account' });
      return F.signInWithPopup(auth, g);
    },
    // Προσωρινή άδεια της Google (περίπου μία ώρα) για το ημερολόγιο. Μένει μόνο στη μνήμη.
    async calendarToken() {
      if (emu) return 'emu';
      const g = new F.GoogleAuthProvider();
      g.addScope('https://www.googleapis.com/auth/calendar.events'); g.addScope('https://www.googleapis.com/auth/calendar.calendarlist.readonly');
      g.setCustomParameters({ login_hint: auth.currentUser.email });
      return F.GoogleAuthProvider.credentialFromResult(await F.reauthenticateWithPopup(auth.currentUser, g))?.accessToken;
    },
    // Πρόσκληση με email, στο σπίτι μας ή σε καινούργιο. Απορρίπτεται αν ο άλλος έχει ήδη σπίτι.
    invite: (email, home = house.home) => F.setDoc(F.doc(people, email), { home, by: house.email, at: Date.now() }),
    newHome: () => F.doc(people).id,
    uninvite: email => F.deleteDoc(F.doc(people, email)),
    logout: () => F.signOut(auth),
  };
}
export const openStore = cb => synced ? cloudStore(cb) : localStore(cb);
