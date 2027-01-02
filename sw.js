/* Keeps the app working with no signal. Pages load from the network first so updates arrive, then fall back to the saved copy. */
// The test copy keeps its own saved files, apart from the real app.
var P = /-test\//.test(self.location.pathname) ? "ghctest-" : "ghc-";
var V = P + "1.12.0";
// The turning views are large and rarely change, so they keep their own cache across app updates.
var VIEWS = P + "views-1.3.0", FIRST = ["house360-00.bin?v=1.3.0", "house360-spin.bin?v=1.3.0"];
var CORE = ["index.html", "schedule.js?v=1.11.0", "inside.js?v=1.9.0", "sample.js?v=1.0.0", "store.js?v=1.8.0", "share.js?v=1.8.0", "tour.js?v=1.11.0", "render.js?v=1.11.0", "plans.js?v=1.8.0", "pdf-4.10.38.min.mjs", "pdf-worker-4.10.38.min.mjs", "render-kitchen-base.webp", "render-kitchen-light.webp", "render-kitchen-shine.webp", "render-kitchen-wood.webp", "render-kitchen-vein.webp", "render-kitchen-fleck.webp", "render-kitchen-parts.png", "render-kitchen-parts2.png", "render-kitchen-plain.jpg", "house360-plain.jpg", "render-look-1.jpg", "render-look-2.jpg", "render-look-3.jpg", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "barlow-latin-400-normal.woff2", "barlow-latin-600-normal.woff2", "barlow-semi-condensed-latin-700-normal.woff2"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(CORE.map(function (u) { return new Request(u, { cache: "reload" }); })); }).then(function () { return caches.open(VIEWS); }).then(function (c) { return Promise.all(FIRST.map(function (u) { return c.match(u).then(function (m) { return m || c.add(u); }); })); }).then(function () { return self.skipWaiting(); }));
});
// Other apps share this web address, so only this app's own old copies are removed.
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf(P) === 0 && k !== V && k !== VIEWS; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function keep(key, x) { if (x && x.ok) { var cp = x.clone(); caches.open(V).then(function (c) { c.put(key, cp); }); } return x; }
self.addEventListener("fetch", function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== self.location.origin || u.searchParams.has("chk")) return;
  if (r.mode === "navigate") {
    var wait = new Promise(function (_, no) { setTimeout(no, 4000); });
    e.respondWith(Promise.race([fetch(r, { cache: "no-cache" }).then(function (x) { return keep("index.html", x); }), wait]).catch(function () { return caches.match("index.html"); }));
    return;
  }
  if (u.pathname.slice(-4) === ".bin") {
    e.respondWith(caches.open(VIEWS).then(function (c) { return c.match(r).then(function (m) { return m || fetch(r).then(function (x) { if (x.ok) c.put(r, x.clone()); return x; }); }); }));
    return;
  }
  e.respondWith(caches.open(V).then(function (c) { return c.match(r); }).then(function (m) { return m || fetch(r).then(function (x) { return keep(r, x); }); }));
});
