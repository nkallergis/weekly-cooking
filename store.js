import config from './firebase-config.js';
import { MEALS, TEMPLATE, SEED } from './seed.js';
import { SOURCES } from './sources.js';
import { COLS } from './backup.js';
import { upgrades, upgradeIds } from './upgrade.js';

const emu = location.hostname === 'localhost' && new URLSearchParams(location.search).has('emu');
export const synced = emu || !!config.apiKey;
export const state = { meals: {}, weeks: {}, extras: {}, settings: {}, sources: {} };
export const settings = () => ({ portions: 2, template: TEMPLATE, ...(state.settings.main || {}) });

const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const merge = (a, b) => { const o = { ...(isObj(a) ? a : {}) }; for (const k in b) o[k] = isObj(b[k]) ? merge(o[k], b[k]) : b[k]; return o; };

/* ---------- Τοπική αποθήκευση (χωρίς Firebase) ---------- */
function localStore({ onChange, onAuth }) {
  const KEY = 'cooking-v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const save = () => { localStorage.setItem(KEY, JSON.stringify(state)); onChange(); };
  const data = load();
  if (data) Object.assign(state, data);
  const s = state.settings.main;
  const seed = s ? s.seed || 1 : 0;
  if (seed < 3) state.sources = Object.fromEntries(SOURCES.map(x => [x.id, x]));
  if (seed < SEED) {
    // Μόνο ό,τι λείπει: δεν πειράζουμε φαγητά που έχουν ήδη αλλάξει.
    for (const m of MEALS) if (!state.meals[m.id] && (!s || (seed < 2 && m.url))) state.meals[m.id] = m;
    if (s) for (const [id, p] of upgrades(state.meals)) state.meals[id] = { ...state.meals[id], ...p };
    const old = !s || s.template?.join() === 'batch,oven,left,legumes,pasta,eggs,wok';
    state.settings.main = { portions: 2, ...s, template: old ? TEMPLATE : s.template, seed: SEED };
    localStorage.setItem(KEY, JSON.stringify(state));
  }
  addEventListener('storage', e => { if (e.key === KEY) { Object.assign(state, load() || {}); onChange(); } });
  onAuth('local');
  return {
    set(col, id, d) { state[col][id] = merge(state[col][id], d); save(); },
    del(col, id) { delete state[col][id]; save(); },
    // Πρώτα στον δίσκο: αν δεν χωράει, δεν αλλάζει τίποτα.
    async replace(data) { localStorage.setItem(KEY, JSON.stringify(data)); for (const c of COLS) state[c] = data[c]; onChange(); },
  };
}

/* ---------- Firestore: ζωντανός συγχρονισμός + offline ---------- */
async function cloudStore({ onChange, onAuth, onError }) {
  const F = await import('./vendor/firebase.js');
  const app = F.initializeApp(emu ? { apiKey: 'demo', projectId: 'demo-cooking' } : config);
  const auth = F.initializeAuth(app, { persistence: [F.indexedDBLocalPersistence, F.browserLocalPersistence], popupRedirectResolver: F.browserPopupRedirectResolver });
  const db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
  if (emu) { F.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); F.connectFirestoreEmulator(db, '127.0.0.1', 8080); }
  const col = c => F.collection(db, 'homes', 'home', c);
  let unsub = [];

  async function seedIfNew() {
    // Ρωτάμε τον server, όχι την cache, ώστε να μην ξαναγραφτούν αρχικά δεδομένα πάνω στα δικά σας.
    let snap;
    try { snap = await F.getDocFromServer(F.doc(col('settings'), 'main')); }
    catch (e) { if (e.code === 'permission-denied') onError(e); return; }
    const b = F.writeBatch(db);
    if (snap.exists()) {
      if ((snap.data().seed || 1) >= SEED) return;
      let docs; try { docs = await Promise.all(upgradeIds.map(id => F.getDocFromServer(F.doc(col('meals'), id)))); }
      catch { return; } // χωρίς σήμα: θα ξαναδοκιμάσει στο επόμενο άνοιγμα
      for (const [id, p] of upgrades(Object.fromEntries(docs.filter(d => d.exists()).map(d => [d.id, d.data()])))) b.update(F.doc(col('meals'), id), p);
      b.set(F.doc(col('settings'), 'main'), { seed: SEED }, { merge: true });
      return b.commit().catch(e => console.error(e));
    }
    for (const m of MEALS) b.set(F.doc(col('meals'), m.id), m);
    for (const x of SOURCES) b.set(F.doc(col('sources'), x.id), x);
    b.set(F.doc(col('settings'), 'main'), { portions: 2, template: TEMPLATE, seed: SEED });
    await b.commit().catch(onError);
  }
  F.onAuthStateChanged(auth, user => {
    unsub.forEach(f => f()); unsub = [];
    for (const c of COLS) state[c] = {};
    onAuth(user ? 'in' : 'out', user?.email);
    if (!user) return;
    unsub = COLS.map(c => F.onSnapshot(col(c), s => {
      state[c] = Object.fromEntries(s.docs.map(d => [d.id, d.data()])); onChange();
    }, onError));
    seedIfNew();
  });
  return {
    // Δεν περιμένουμε τον server: η αλλαγή φαίνεται αμέσως και στέλνεται μόλις υπάρξει δίκτυο.
    set(c, id, d) { F.setDoc(F.doc(col(c), id), d, { merge: true }).catch(onError); },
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
    logout: () => F.signOut(auth),
  };
}
export const openStore = cb => synced ? cloudStore(cb) : Promise.resolve(localStore(cb));
