// Guarda os arquivos do app para abrir rápido e funcionar sem internet.
var CACHE = 'almap-v0.5.0';
var FILES = ['./', 'index.html', 'app/style.css', 'app/app.js', 'app/contador.js', 'app/icon-192.png', 'app/logo-mark.jpg', 'manifest.webmanifest', 'dados.js', 'admin.html', 'app/admin.js', 'app/admin.css', 'app/vendas.js', 'app/vendas.css', 'app/fechamento.js'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); return r; }).catch(function () { return caches.match(e.request); }));
});
