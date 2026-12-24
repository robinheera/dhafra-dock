/* Dhafra Dock: keeps a copy of the app so it opens with a weak signal in the desert. */
var CACHE = 'dhafra-dock-v17';
var FILES = ['./', 'index.html', 'two-phones.html', 'app.css', 'app.js', 'i18n.js', 'names.js', 'poster.js', 'scene.js', 'cloud.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'fonts/changa-latin.woff2', 'fonts/changa-arabic.woff2', 'fonts/rubik-latin.woff2', 'fonts/rubik-arabic.woff2'];
// Firebase's own files: each version has its own address and never changes. Same version as in cloud.js.
var LIBRARY = 'https://www.gstatic.com/firebasejs/';
var FIREBASE = ['app', 'auth', 'firestore'].map(function (n) { return LIBRARY + '10.12.2/firebase-' + n + '.js'; });
var WAIT = 3000;                                       // after 3 seconds of weak signal, use the saved copy
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); }))
      .then(function () { return c.addAll(FIREBASE).catch(function () {}); });
  }).catch(function () {}));
  self.skipWaiting();
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('dhafra-dock-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }));
});
function keep(req, res) {
  if (!res.ok) return Promise.resolve();
  var copy = res.clone();
  return caches.open(CACHE).then(function (c) { return c.put(req, copy); }).catch(function () {});
}
function saved(req) {   // the saved copy of this file, or of the same page with another ?ending
  return caches.match(req).then(function (hit) { return hit || caches.match(req, { ignoreSearch: true }); });
}
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  if (req.url.indexOf(LIBRARY) === 0) {
    e.respondWith(caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) { e.waitUntil(keep(req, res)); return res; });
    }));
    return;
  }
  if (new URL(req.url).origin !== self.location.origin) return;
  // the newest file when the signal is good; the saved one when it is weak or gone
  var fresh = fetch(req), stored = fresh.then(function (res) { return keep(req, res); }).catch(function () {});
  e.waitUntil(stored);
  var late = new Promise(function (done) { setTimeout(done, WAIT); }).then(function () { return saved(req); }).then(function (hit) { return hit || fresh; });
  e.respondWith(Promise.race([
    fresh.then(function (res) { return res.clone(); }),
    late
  ]).catch(function () {
    return saved(req).then(function (hit) { return hit || (req.mode === 'navigate' ? caches.match('index.html') : Response.error()); });
  }));
});
