/* Service worker: the app opens and shows every word with no internet.
   - On install it saves everything in FILES.
   - The page, words.js and pictures.js come from the network first (3 second limit), so new words show up on the next
     launch. Offline or slow, the saved copy is used, and a slow answer still updates that copy for next time.
   - Everything else (fonts, icons) is saved-copy first, so it appears instantly.
   After changing a font, an icon or the manifest: bump CACHE. New words, drawings or page changes need no bump.
   Other apps on the same site have their own caches: only names starting with "vocab-" are ever touched here. */
var CACHE = 'vocab-v1';
var FILES = [
  './',
  'words.js',
  'pictures.js',
  'manifest.webmanifest',
  'icon.svg',
  'icons/favicon-32.png',
  'icons/favicon-48.png',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-192.png',
  'icons/maskable-512.png',
  'fonts/fredoka.woff2',
  'fonts/nunito.woff2',
  'fonts/noto-nastaliq-urdu.woff2'
];
var TIMEOUT_MS = 3000;
var ROOT = new URL('./', self.location).pathname;      /* the app's own folder, wherever it is hosted */
var FRESH = [ROOT, ROOT + 'words.js', ROOT + 'pictures.js'];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      /* 'no-cache' checks each file with the server, so a new version never saves an old file from the browser's own cache */
      return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'no-cache' }); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k.indexOf('vocab-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

/* Network first: key is the address the copy is saved under */
function freshFirst(e, key) {
  var saved = function () { return caches.open(CACHE).then(function (c) { return c.match(key); }); };
  var network = fetch(e.request.mode === 'navigate' ? e.request : new Request(e.request, { cache: 'no-cache' })).then(function (res) {
    if (!res || !res.ok) return saved().then(function (hit) { return hit || res; });
    var copy = res.clone();
    return caches.open(CACHE).then(function (c) { return c.put(key, copy); }).catch(function () {}).then(function () { return res; });
  });
  e.waitUntil(network.catch(function () {}));          /* keeps saving even after the slow answer below has been used */
  var answer = network.catch(function () { return saved().then(function (hit) { return hit || Response.error(); }); });
  var slow = new Promise(function (resolve) {
    setTimeout(function () { saved().then(function (hit) { if (hit) resolve(hit); }); }, TIMEOUT_MS);
  });
  e.respondWith(Promise.race([answer, slow]));
}

function savedFirst(e) {
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(e.request, { ignoreSearch: true }).then(function (hit) { return hit || fetch(e.request); });
  }));
}

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin || url.pathname.indexOf(ROOT) !== 0) return;     /* analytics and the rest of the site: not ours */
  if (url.pathname === ROOT || url.pathname === ROOT + 'index.html') { freshFirst(e, ROOT); return; }
  if (e.request.mode === 'navigate') return;
  if (FRESH.indexOf(url.pathname) !== -1) freshFirst(e, url.pathname);
  else savedFirst(e);
});
