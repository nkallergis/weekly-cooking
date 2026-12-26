// Κανόνες πρόσβασης, κατευθείαν στον εξομοιωτή: ποιος βλέπει ποιο σπίτι και ποιος καλεί ποιον.
const assert = require('assert'), D = 'http://127.0.0.1:8080/v1/projects/demo-rules/databases/(default)/documents';
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const token = (email, ok = true) => email === 'owner' ? 'owner' : `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: email, user_id: email, email, email_verified: ok, iss: 'https://securetoken.google.com/demo-rules', aud: 'demo-rules', iat: 1, exp: 4e9, auth_time: 1, firebase: { sign_in_provider: 'google.com', identities: {} } })}.`;
const val = v => typeof v === 'number' ? { integerValue: String(v) } : { stringValue: v };
const call = async (who, method, path, body) => (await fetch(D + path, { method, headers: { ...(who && { Authorization: 'Bearer ' + (who.raw || token(who)) }), 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) })).status;
const doc = d => ({ fields: Object.fromEntries(Object.entries(d).map(([k, v]) => [k, val(v)])) });
const add = (who, email, home, more = {}) => call(who, 'POST', '/people?documentId=' + encodeURIComponent(email), doc({ home, by: who, at: 1, ...more }));
const find = (who, field, v) => call(who, 'POST', ':runQuery', { structuredQuery: { from: [{ collectionId: 'people' }], ...(field && { where: { fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: val(v) } } }) } });
const yes = async (p, m) => assert.equal(await p, 200, m), no = async (p, m) => assert.equal(await p, 403, m);
(async () => {
  await fetch(D.replace('/v1/', '/emulator/v1/'), { method: 'DELETE', headers: { Authorization: 'Bearer owner' } });
  const A = 'a@example.com', B = 'b@example.com', C = 'c@example.com', E = 'e@example.com', X = 'x@example.com', H = 'A1b2C3d4E5f6G7h8I9j0', H2 = 'Z1b2C3d4E5f6G7h8I9j0', put = (w, h) => call(w, 'PATCH', `/homes/${h}/meals/m`, doc({ name: 'x' })), get = (w, h) => call(w, 'GET', `/homes/${h}/meals/m`);
  // το πρώτο σπίτι δουλεύει χωρίς κανένα έγγραφο people
  await yes(put(A, 'home')); await yes(get(B, 'home')); await yes(get('A@Example.com', 'home'), 'κεφαλαία');
  for (const w of [X, null, { raw: token(A, false) }]) { await no(get(w, 'home'), 'ξένος'); await no(put(w, 'home')); }
  // νέο σπίτι: μόνο από διαχειριστή
  await no(add(X, X, H), 'αυτοπρόσκληση'); await no(add(X, X, 'home')); await yes(add(A, C, H));
  await yes(put(C, H)); await no(get(C, 'home'), 'το νέο σπίτι δεν βλέπει το πρώτο'); await no(get(A, H), 'ούτε το πρώτο το νέο'); await no(get(X, H));
  // μέλος καλεί στο σπίτι του, όχι αλλού
  await yes(add(C, E, H)); await yes(get(E, H)); await no(add(C, X, H2), 'μέλος ανοίγει νέο σπίτι'); await no(add(C, X, 'home'), 'μέλος καλεί σε ξένο σπίτι');
  // κανείς δεν μετακινεί όποιον έχει σπίτι, ούτε τον εαυτό του
  assert.equal(await add(A, C, H2), 409); await no(call(A, 'PATCH', '/people/' + C, doc({ home: H2, by: A, at: 1 }))); await no(call(C, 'PATCH', '/people/' + C, doc({ home: 'home', by: C, at: 1 })));
  // άκυρα έγγραφα
  await no(add(A, 'K@example.com', H2), 'κεφαλαία'); await no(add(A, 'σκέτο', H2)); await no(add(A, 'k@example.com', '../home')); await no(add(A, 'k@example.com', H2, { x: 1 })); await no(add(A, 'k@example.com', H2, { by: B }), 'ψεύτικος αποστολέας'); await no(add(A, A, H2), 'διαχειριστής έξω από το σπίτι του');
  // ποιος βλέπει ποιον
  const adm = w => call(w, 'GET', '/admin/check'); assert.equal(await adm(A), 404); for (const w of [C, X, null, { raw: token(A, false) }]) await no(adm(w)); await no(call(A, 'PATCH', '/admin/check', doc({ a: 1 })));
  await yes(find(C, 'home', H)); await yes(find(A, 'by', A)); await no(find(C, 'home', 'home')); await no(find(X, 'home', H)); await no(find(C, 'by', A)); await no(find(C)); await no(find(A)); await yes(call(C, 'GET', '/people/' + C)); await no(call(X, 'GET', '/people/' + C));
  // αφαίρεση: από μέλος του ίδιου σπιτιού ή από όποιον τον κάλεσε· η πρόσβαση κόβεται αμέσως
  await no(call(X, 'DELETE', '/people/' + E)); await no(call(C, 'DELETE', '/people/' + C), 'ο εαυτός του'); await no(call(B, 'DELETE', '/people/' + C)); await yes(call(C, 'DELETE', '/people/' + E)); await no(get(E, H)); await yes(call(A, 'DELETE', '/people/' + C)); await no(get(C, H));
  // οτιδήποτε άλλο μένει κλειστό
  await no(call(A, 'GET', '/other/x')); await no(call(A, 'PATCH', '/other/x', doc({ a: 1 })));
  console.log('rules ok');
})().catch(e => { console.error(e); process.exit(1); });
