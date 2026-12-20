/* Service worker: app shell cache-first, content (data/*.json) network-first so updates arrive. */
var VERSION = 'apd01-v1.1.0';
var SHELL = [
  './', 'index.html', 'css/styles.css', 'manifest.webmanifest',
  'js/config.js', 'js/md.js', 'js/store.js', 'js/data.js', 'js/views.js', 'js/quiz.js', 'js/level.js', 'js/app.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
  'data/object-dev.json', 'data/work-queues.json', 'data/exceptions-logging.json', 'data/credentials-security.json',
  'data/apis.json', 'data/expressions-code.json', 'data/solution-design.json'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () { /* optional file */ }); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  var url = new URL(req.url);
  var isData = url.pathname.indexOf('/data/') !== -1;
  if (isData) {
    // network-first, ignore the ?v= query when caching
    var key = url.origin + url.pathname;
    e.respondWith(fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(VERSION).then(function (c) { c.put(key, copy); });
      return res;
    }).catch(function () { return caches.match(key); }));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {
    return hit || fetch(req).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return res;
    });
  }).catch(function () { return caches.match('index.html'); }));
});
