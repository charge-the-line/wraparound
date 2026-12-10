// Wraparound offline helper. Bump CACHE together with APP_VERSION in index.html so phones pick up a new version.
const CACHE = 'wraparound-v0.10.1';
const CORE = ['index.html', 'wa-lib.js', 'preconnect-core.js', 'manifest.json', 'icon-192.png', 'icon-512.png',
  'fonts/atkinson-hyperlegible-latin-400-normal.woff2', 'fonts/atkinson-hyperlegible-latin-700-normal.woff2',
  'fonts/saira-condensed-latin-500-normal.woff2', 'fonts/saira-condensed-latin-600-normal.woff2', 'fonts/saira-condensed-latin-700-normal.woff2',
  'content/catalog.json', 'content/case-fqhc/profile.json', 'content/sources.json', 'content/glossary.json'];
// How long to wait for the network before serving the saved copy.
const NET_WAIT = 3500;
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
// The page asks the worker its version after a new worker takes control (the shared core shows the "new version" bar).
self.addEventListener('message', e => { if (e.data && e.data.type === 'pc-version?' && e.source) e.source.postMessage({ type: 'pc-version', v: CACHE }); });
self.addEventListener('activate', e => {
  // Shared-domain rule: delete only Wraparound's own old caches. Every Preconnect module keeps its own.
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('wraparound-v') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Network first with a short wait, then the saved copy. Good answers refresh the saved copy; bad ones are never saved.
function netFirst(req, key) {
  let real = null;
  // Ask the server every time (no-cache revalidates); the browser's own HTTP cache must never hide a content fix.
  const net = fetch(req.url, { cache: 'no-cache' }).then(r => { real = r; if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(key, copy)); return r; } return null; }).catch(() => null);
  const wait = new Promise(res => setTimeout(res, NET_WAIT, null));
  return Promise.race([net, wait]).then(r => r || caches.match(key).then(hit => hit || net.then(x => x || real || Response.error())));
}
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Only this folder. Other sites and the rest of the domain are left alone.
  const scope = new URL('./', self.location).pathname;
  if (url.origin !== self.location.origin || !url.pathname.startsWith(scope)) return;
  if (req.mode === 'navigate') { e.respondWith(netFirst(req, 'index.html')); return; }
  // Fonts and icons never change under one version: saved copy first.
  if (/\.(woff2|png)$/.test(url.pathname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; })));
    return;
  }
  // Code and content: newest when online, saved copy when not.
  e.respondWith(netFirst(req, req));
});
