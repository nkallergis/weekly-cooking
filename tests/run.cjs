// Τρέχει όλες τις δοκιμές μαζί: node run.cjs  (ή μόνο μία: node run.cjs share)
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const root = path.join(__dirname, '..'), bin = path.join(__dirname, 'node_modules', '.bin');
const TYPES = { '.svg': 'image/svg+xml', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
const run = (name, cmd, args) => new Promise(done => {
  let out = '';
  const p = spawn(cmd, args, { cwd: __dirname, env: { ...process.env, PORT: process.env.PORT || '8123', PATH: bin + path.delimiter + process.env.PATH } });
  const t = setTimeout(() => p.kill(), 120e3);
  for (const s of [p.stdout, p.stderr]) s.on('data', d => { out += d; });
  const end = ok => { clearTimeout(t); console.log(`${ok ? '✓' : '✗'} ${name}`); if (!ok) console.log(out.slice(-3000)); done(ok); };
  p.on('error', e => { out += e.message; end(false); }); p.on('close', c => end(c === 0));
});
fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'test.rules'), fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8').replace("'EMAIL_1', 'EMAIL_2'", "'a@example.com', 'b@example.com'"));
const node = (n, ...args) => () => run([n, ...args].join(' '), process.execPath, [n + '.cjs', ...args]);
const all = { timer: node('timer'), home: node('home'), fridge: node('fridge'), today: node('today'), steps: node('steps'), intro: node('intro'), pause: node('pause'), filter: node('filter'), themes: node('themes'), swipe: node('swipe'), discover: node('discover'), callink: node('callink'), ais: node('ais'), foodlang: node('foodlang'), features: node('features'), alternatives: node('alternatives'), look: node('look'), share: node('share'), safety: node('safety'), planning: node('planning'), shopping: node('shopping'), cooking: node('cooking'), backup: node('backup'), lang: node('lang', 'light'), 'lang-dark': node('lang', 'dark'),
  sync: () => run('sync', 'firebase', ['emulators:exec', '--project', 'demo-cooking', 'node rules.cjs && node sync.cjs && node homes.cjs']) };
for (const f of ['test', 'test-alt', 'test-cal', 'test-ai', 'test-backup', 'test-lang', 'test-fridge', 'test-today', 'test-timer', 'test-discover', 'test-foods', 'test-avoid']) all[f] = () => run(f, process.execPath, [path.join(root, f + '.mjs')]);
const pick = process.argv.slice(2), SLOW = ['sync', 'lang', 'cooking', 'shopping', 'backup'];
if (pick.includes('screenshots')) all.screenshots = node('screenshots'); // μόνο αν ζητηθεί: ξαναγράφει τις εικόνες του README
server.listen(process.env.PORT || 8123, async () => {
  // Όχι όλες μαζί: με πολλούς browsers ταυτόχρονα, τα όρια χρόνου λήγουν χωρίς να φταίει η εφαρμογή. Πρώτα οι πιο αργές.
  const todo = Object.keys(all).filter(n => !pick.length || pick.includes(n)).sort((a, b) => SLOW.includes(b) - SLOW.includes(a)), ok = [];
  await Promise.all(Array.from({ length: Math.max(4, Math.min(8, require('os').cpus().length * 2)) }, async () => { while (todo.length) ok.push(await all[todo.shift()]()); }));
  server.close(); process.exit(ok.every(Boolean) ? 0 : 1);
}).on('error', e => { console.error(e.message); process.exit(1); });
