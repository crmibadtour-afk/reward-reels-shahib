/* berkas: sw.js */
/* Taruh di akar situs (sejajar index.html). NAIKKAN VERSI setiap rilis frontend. */
var AWALAN = 'rr-shahib-';            // unik per app di domain github.io yang sama
var VERSI = AWALAN + '1.4.0';
var INTI = ["./", "admin.html", "assets/demo/materi-jabal.svg", "assets/demo/materi-kakbah.svg", "assets/demo/materi-keluarga.svg", "assets/demo/materi-manasik.svg", "assets/demo/materi-nabawi.svg", "assets/demo/materi-pesawat.svg", "assets/demo/reward-buku.svg", "assets/demo/reward-jaket.svg", "assets/demo/reward-kit.svg", "assets/demo/reward-koper.svg", "assets/demo/reward-mukena.svg", "assets/demo/reward-voucher-100.svg", "assets/demo/reward-voucher-1jt.svg", "assets/demo/reward-voucher-250.svg", "assets/demo/ss-1.svg", "assets/demo/ss-2.svg", "assets/demo/ss-3.svg", "assets/demo/ss-4.svg", "assets/favicon.svg", "assets/ikon/apple-touch-icon.png", "assets/ikon/ikon-192.png", "assets/ikon/ikon-512-maskable.png", "assets/ikon/ikon-512.png", "assets/ikon-maskable.svg", "assets/logo.svg", "assets/pola.svg", "assets/thumb-materi.svg", "css/admin.css?v=1.4.0", "css/member.css?v=1.4.0", "css/responsif.css?v=1.4.0", "css/tema.css?v=1.4.0", "index.html", "js/admin-aktivitas.js?v=1.4.0", "js/admin-gambar.js?v=1.4.0", "js/admin-member.js?v=1.4.0", "js/admin-poin.js?v=1.4.0", "js/admin-sistem.js?v=1.4.0", "js/admin-tier.js?v=1.4.0", "js/admin-tugas.js?v=1.4.0", "js/admin.js?v=1.4.0", "js/bantu.js?v=1.4.0", "js/config.js?v=1.4.0", "js/data.js?v=1.4.0", "js/ikon.js?v=1.4.0", "js/member.js?v=1.4.0", "js/responsif.js?v=1.4.0"];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(INTI).catch(function () { }); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf(AWALAN) === 0 && k !== VERSI; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;            // API GAS, font, CDN → langsung ke jaringan
  if (/\/manifest\.webmanifest$|\/api\//.test(url.pathname)) return;           // manifest (nama aplikasi dinamis) & fungsi server → selalu jaringan
  if (req.mode === 'navigate') {                                                   // halaman: jaringan dulu, cadangan cache saat offline
    e.respondWith(fetch(req).then(function (r) { var k = r.clone(); caches.open(VERSI).then(function (c) { c.put('index.html', k); }); return r; }).catch(function () { return caches.match('index.html'); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {                           // aset: cache dulu, segarkan di belakang
    var net = fetch(req).then(function (r) { if (r && r.ok) { var k = r.clone(); caches.open(VERSI).then(function (c) { c.put(req, k); }); } return r; }).catch(function () { return hit; });
    return hit || net;
  }));
});
