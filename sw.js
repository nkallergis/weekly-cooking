// Network first (up to 3″), otherwise the saved copy — it opens without a signal too.
const CACHE = 'cooking-shell';
const FILES = ['./', 'index.html', 'style.css', 'theme.js', 'themes/egg.svg', 'themes/paper.svg', 'themes/neon.svg', 'themes/sunset.svg', 'themes/aegean.svg', 'themes/olive.svg', 'themes/retro.svg', 'app.js', 'art.js', 'logic.js', 'version.js', 'seed.js', 'sources.js', 'alternatives.js', 'calendar.js', 'ai.js', 'fridge.js', 'today.js', 'discover.js', 'avoid.js', 'sources-en.js', 'sources-fr.js', 'sources-de.js', 'sources-es.js', 'sources-pt.js', 'sources-it.js', 'backup.js', 'upgrade.js', 'lang.js', 'foods.js', 'steps-el.js', 'steps-en.js', 'steps-fr.js', 'steps-de.js', 'steps-es.js', 'steps-pt.js', 'steps-it.js', 'lang-en.js', 'seed-en.js', 'lang-fr.js', 'seed-fr.js', 'lang-de.js', 'seed-de.js', 'lang-es.js', 'seed-es.js', 'lang-pt.js', 'seed-pt.js', 'lang-it.js', 'seed-it.js', 'store.js', 'firebase-config.js', 'vendor/firebase.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/favicon.svg', 'fonts/greek.woff2', 'fonts/latin.woff2', 'fonts/title-greek.woff2', 'fonts/title-latin.woff2', 'timer.js'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const net = fetch(e.request).then(async r => { if (r.ok) (await caches.open(CACHE)).put(u.search ? u.pathname : e.request, r.clone()); return r; });
  e.waitUntil(net.catch(() => {}));
  const cached = () => caches.match(e.request, { ignoreSearch: true });
  e.respondWith(Promise.race([net, new Promise(r => setTimeout(r, 3000))]).catch(() => null).then(async r => r || (await cached()) || net));
});
