import assert from 'node:assert/strict';
import * as R from './ai.js';
const enc = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const base = 'https://x.gr/app/';
let s = R.readShare(base + '#share=' + enc({ title: 'Ρεβίθια', url: 'https://a.gr/r', text: 'κ'.repeat(300), ings: ['500 γρ. ρεβίθια', 3], servings: 4 }));
assert.deepEqual([s.title, s.url, s.ings, s.servings], ['Ρεβίθια', 'https://a.gr/r', ['500 γρ. ρεβίθια'], 4]);
s = R.readShare(base + '?title=Φακές&text=' + encodeURIComponent('Δες αυτό https://a.gr/fakes.')); assert.equal(s.url, 'https://a.gr/fakes'); assert.equal(s.text, 'Δες αυτό .');
assert.equal(R.readShare(base), null); assert.equal(R.readShare(base + '#share=%%%'), null);
assert.equal(R.readShare(base + '#share=' + enc({ url: 'javascript:alert(1)' })).url, '');
const good = { found: true, name: 'Ρεβίθια', cat: 'legumes', servings: 4, note: 'x', ingredients: [{ name: 'Ρεβίθια', qty: 500, unit: 'γρ', aisle: 'Ράφι' }, { name: 'λάδι', qty: null, unit: 'κουτάλα', aisle: 'Μαγαζί' }, null] };
const sh = R.fromText({ url: 'https://a.gr/r' });
assert.deepEqual(R.cleanRecipe(good, sh).ingredients, [{ name: 'ρεβίθια', qty: 250, unit: 'γρ', aisle: 'Ράφι' }, { name: 'λάδι', qty: null, unit: '', aisle: 'Ράφι' }]);
assert.equal(R.cleanRecipe({ ...good, cat: 'sweet' }, sh).ingredients[0].qty, 500);
assert.equal(R.cleanRecipe({ found: false }, sh), null); assert.equal(R.cleanRecipe({ ...good, ingredients: [] }, sh), null);
const G = { ai: 'gemini', key: 'K' }, calls = [], reply = (st, j) => async (u, o) => { calls.push([u, JSON.parse(o.body), o.headers]); return { ok: st < 300, status: st, json: async () => j }; };
const ok = { candidates: [{ content: { parts: [{ text: 'σκέψη {', thought: true }, { text: '```json\n' + JSON.stringify(good) + '\n```' }] } }] };
assert.equal((await R.readRecipe(G, sh, reply(200, ok))).name, 'Ρεβίθια'); assert(calls[0][1].tools && calls[0][2]['x-goog-api-key'] === 'K' && !calls[0][0].includes('K='));
await R.readRecipe(G, R.fromText({ url: 'https://youtu.be/abc' }), reply(200, ok)); assert.equal(calls[1][1].contents[0].parts[0].fileData.fileUri, 'https://youtu.be/abc');
await R.readRecipe(G, R.fromText({ url: 'https://a.gr', text: 'λ'.repeat(400) }), reply(200, ok)); assert(!calls[2][1].tools);
for (const [st, code] of [[403, 'key'], [429, 'quota'], [500, 'ai']]) await assert.rejects(R.readRecipe(G, sh, reply(st, {}), async () => {}), e => e.code === code);
// επιμονή: φόρτος, όριο ενός μοντέλου, μισή απάντηση, σελίδα χωρίς συνταγή
const none = { candidates: [{ content: { parts: [{ text: '{"found":false}' }] } }] }, half = { candidates: [{ content: { parts: [{ text: '{"found":true,"ingr' }] } }] };
const run = async (share, answers) => { const log = [], waits = []; let k = 0; const f = async (u, o) => { const b = JSON.parse(o.body), a = answers[Math.min(k++, answers.length - 1)]; log.push(b.tools ? 'url' : b.contents[0].parts[0].fileData ? 'video' : 'text'); if (a === 'net') throw new TypeError('x'); const [st, j] = a; return { ok: st < 300, status: st, json: async () => j }; };
  let r, code; try { r = await R.readRecipe(G, share, f, async ms => waits.push(ms)); } catch (e) { code = e.code; } return { name: r?.name, r, code, log, waits }; };
const long = R.fromText({ url: 'https://a.gr', text: 'λ'.repeat(400) });
let t = await run(sh, [[429, {}], [503, {}], [200, ok]]); assert.equal(t.name, 'Ρεβίθια'); assert.equal(t.waits.length, 0);
t = await run(sh, ['net', [500, {}], [503, {}], [200, ok]]); assert.equal(t.name, 'Ρεβίθια'); assert.equal(t.waits.length, 1);
t = await run(sh, [[200, half], [200, ok]]); assert.equal(t.name, 'Ρεβίθια');
t = await run(long, [[200, none], [200, ok]]); assert.deepEqual([t.name, t.log], ['Ρεβίθια', ['text', 'url']]);
t = await run(long, [[200, none]]); assert.deepEqual([t.r, t.code, t.log], [null, undefined, ['text', 'url']]);
t = await run(sh, [[503, {}]]); assert.deepEqual([t.code, t.log.length], ['ai', 6]);
t = await run(sh, [[429, {}]]); assert.deepEqual([t.code, t.log.length], ['quota', 3]);
t = await run(long, [[403, {}]]); assert.deepEqual([t.code, t.log.length], ['key', 1]);
t = await run(R.fromText({ url: 'https://youtu.be/a', text: 'λ'.repeat(400) }), [[400, {}], [400, {}], [400, {}], [200, ok]]); assert.deepEqual([t.name, t.log.at(-1), t.log[0]], ['Ρεβίθια', 'text', 'video']);
let n = 0; await R.readRecipe(G, sh, async (...a) => reply(n++ ? 200 : 404, n > 1 ? ok : {})(...a)); assert.equal(n, 2);
// εικόνα και βήματα
const im = R.readShare(base + '#share=' + enc({ image: 'QUJD' })); assert.deepEqual(im.images, ['QUJD']); for (const image of ['x"y', 5, 'data:image/png;base64,QUJD', 'A'.repeat(4e6)]) assert.deepEqual(R.fromText({ image }).images, []);
const cs = []; await R.readRecipe(G, im, async (u, o) => { cs.push(JSON.parse(o.body)); return { ok: true, status: 200, json: async () => ok }; }); assert.deepEqual(cs[0].contents[0].parts[0], { inlineData: { mimeType: 'image/jpeg', data: 'QUJD' } }); assert(!cs[0].tools);
assert.equal(R.cleanRecipe({ ...good, steps: ['  Βράσε\n το ', '', 5, null, 'Σέρβιρε'] }, sh).steps, 'Βράσε το\nΣέρβιρε'); assert.equal(R.cleanRecipe({ ...good, steps: 'x' }, sh).steps, ''); assert.equal(R.cleanRecipe(good, sh).steps, '');
assert.equal(R.cleanRecipe({ ...good, cat: 'batch' }, { ...sh, cat: 'sweet' }).ingredients[0].qty, R.cleanRecipe({ ...good, cat: 'sweet' }, sh).ingredients[0].qty); assert.equal(R.cleanRecipe({ ...good, cat: 'constructor' }, sh).cat, 'batch');
// κάθε κλειδί πάει μόνο στην εταιρεία του
const X = 'x'.repeat(30); assert.deepEqual(['AIza' + X, 'sk-ant-api03-' + X, 'sk-proj-' + X, 'sk-ant-admin01-' + X, 'sk-ant-oat01-' + X, 'sk-admin-' + X, 'x', 'sk-ant-api03-' + X + ' y'].map(R.ownerOf), ['gemini', 'claude', 'openai', '', '', '', '', '']);
{ // Κλειδιά στο κινητό: ανά λογαριασμό, και μεταφορά από τις παλιές κοινές ρυθμίσεις
  const box = {}; globalThis.localStorage = { getItem: k => box[k] ?? null, setItem: (k, v) => { box[k] = v; }, removeItem: k => { delete box[k]; } };
  const use = (m, s) => R.chosen(m, s), none = { ai: 'gemini', key: '', food: 'el' };
  assert.deepEqual([use({}, {}), use(R.mine('a'), {}), use({ ai: 'constructor' }, {}), use({ ai: 'claude', keys: { gemini: 'g' } }, {}), use({ ai: 'claude', keys: { claude: 'c' } }, { food: 'de', ai: 'openai', aiKey: 'x' })], [none, none, none, { ...none, ai: 'claude' }, { ai: 'claude', key: 'c', food: 'de' }]);
  R.adopt('a', { aiKey: 'g', aiKeys: { claude: 'c', openai: '', evil: 'e' }, ai: 'claude' }); assert.deepEqual(R.mine('a'), { who: 'a', ai: 'claude', keys: { gemini: 'g', claude: 'c' } });
  R.saveMine('a', { ai: 'gemini', keys: { gemini: 'mine' } }); R.adopt('a', { aiKey: 'g2', aiKeys: { openai: 'o' }, ai: 'openai' }); assert.deepEqual(R.mine('a'), { who: 'a', ai: 'gemini', keys: { gemini: 'mine', claude: 'c', openai: 'o' } }); // τα δικά μου δεν αλλάζουν
  assert.deepEqual(R.mine('b').keys, {}); R.saveMine('b', { keys: { claude: 'b' } }); assert(!box['cooking-ai'].includes('mine')); box['cooking-ai'] = '{'; assert.deepEqual(R.mine('b').keys, {}); R.saveMine('b', { ai: 'claude' }); R.forget(); assert.deepEqual(box, {});
}
const go = async (ai, share, answers) => { const log = []; let k = 0, r, code; try { r = await R.readRecipe({ ai, key: 'K' }, share, async (u, o) => { log.push({ u, h: o.headers, b: JSON.parse(o.body) }); const [st, j] = answers[Math.min(k++, answers.length - 1)]; return { ok: st < 300, status: st, json: async () => j }; }, async () => {}); } catch (e) { code = e.code; } return { name: r?.name, code, log }; };
const J = JSON.stringify(good), fetched = { type: 'web_fetch_tool_result', content: { type: 'web_fetch_result', url: sh.url } }, txt = { type: 'text', text: J };
let g = await go('claude', sh, [[200, { stop_reason: 'pause_turn', content: [fetched] }], [200, { stop_reason: 'end_turn', content: [{ type: 'text', text: 'Διαβάζω. ' }, txt] }]]);
assert.equal(g.name, 'Ρεβίθια'); assert.equal(g.log.length, 2); assert.equal(g.log[0].u, 'https://api.anthropic.com/v1/messages'); assert.equal(g.log[0].h['x-api-key'], 'K'); assert.equal(g.log[0].h['anthropic-dangerous-direct-browser-access'], 'true'); assert.equal(g.log[0].b.tools[0].name, 'web_fetch'); assert.deepEqual(g.log[1].b.messages[1], { role: 'assistant', content: [fetched] });
// δεν άνοιξε η σελίδα: ό,τι κι αν γράφει, δεν μπαίνει
assert.equal((await go('claude', sh, [[200, { content: [{ type: 'web_fetch_tool_result', content: { type: 'web_fetch_tool_result_error', error_code: 'url_not_allowed' } }, txt] }]])).code, 'site');
g = await go('claude', long, [[200, { content: [txt] }]]); assert.equal(g.name, 'Ρεβίθια'); assert(!g.log[0].b.tools);
g = await go('claude', im, [[200, { content: [txt] }]]); assert.deepEqual(g.log[0].b.messages[0].content[0].source, { type: 'base64', media_type: 'image/jpeg', data: 'QUJD' });
const say = (action, annotations = []) => ({ output: [{ type: 'web_search_call', action }, { type: 'message', content: [{ type: 'output_text', text: J, annotations }] }] });
g = await go('openai', sh, [[404, {}], [200, say({ type: 'open_page', url: 'https://www.a.gr/r/?utm_source=openai' })]]);
assert.equal(g.name, 'Ρεβίθια'); assert.equal(g.log[1].u, 'https://api.openai.com/v1/responses'); assert.equal(g.log[1].h.Authorization, 'Bearer K'); assert.notEqual(g.log[0].b.model, g.log[1].b.model); assert.equal(g.log[1].b.store, false); assert.deepEqual(g.log[1].b.tools[0].filters.allowed_domains, ['a.gr']);
assert.equal((await go('openai', sh, [[200, say({ type: 'search', sources: [{ url: 'https://a.gr/alli' }] })]])).code, 'site');
g = await go('openai', im, [[200, say({})]]); assert.equal(g.log[0].b.input[0].content[1].image_url, 'data:image/jpeg;base64,QUJD');
for (const ai of ['claude', 'openai']) {
  assert.equal((await go(ai, R.fromText({ url: 'https://youtu.be/abc' }), [[200, {}]])).code, 'video');
  for (const [st, j, code] of [[401, {}, 'key'], [429, {}, 'quota'], [529, {}, 'ai'], [402, {}, 'credit'], [400, { error: { type: 'invalid_request_error', message: 'Your credit balance is too low to access the Anthropic API.' } }, 'credit'], [429, { error: { code: 'insufficient_quota' } }, 'credit'], [400, { error: { type: 'invalid_request_error', message: 'You have reached your specified API usage limits.' } }, 'credit'], [429, { error: { code: 'enforced_spend_limit_reached' } }, 'credit']]) assert.equal((await go(ai, sh, [[st, j]])).code, code, ai + st);
}
// γλώσσα σπιτιού: το AI γράφει σε αυτήν, τα κλειδιά μένουν ελληνικά, τα γερμανικά ουσιαστικά κρατούν το κεφαλαίο
for (const [food, want, name] of [['el', 'ελληνικά', 'zwiebeln'], ['de', 'γερμανικά', 'Zwiebeln'], ['fr', 'γαλλικά', 'zwiebeln']]) {
  let body; const r = await R.readRecipe({ ai: 'claude', key: 'K', food }, long, async (u, o) => { body = JSON.parse(o.body); return { ok: true, status: 200, json: async () => ({ content: [{ type: 'text', text: JSON.stringify({ ...good, ingredients: [{ name: 'Zwiebeln', qty: 4, unit: 'τεμ', aisle: 'Μανάβικο' }] }) }] }) }; });
  assert(body.system.includes('στα ' + want)); assert.equal(body.system.includes('Μετάφρασε'), food !== 'el'); assert.equal(r.ingredients[0].name, name); assert.equal(r.ingredients[0].aisle, 'Μανάβικο');
}
console.log('ai ok');
