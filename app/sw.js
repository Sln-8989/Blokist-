/* Uygulama kabuğu önbellekte tutulur (internetsiz çalışır).
   İçerik (data/*.json) önce ağdan istenir, ağ yoksa önbellekten gelir; böylece içerik güncellemesi için bu dosyayı değiştirmek gerekmez.
   index.html, app.js veya ikonlar değişince KABUK_SURUMU'nu ve index.html/KABUK içindeki ?v= değerini birlikte artırın (CDN eski dosyayı vermesin). */
var KABUK_SURUMU = 'rbr-kabuk-100';
var ICERIK = 'rbr-icerik';
var DATA = ['kaynaklar','cerrahi_bloklar','antitrombotik','komorbidite','kanit_panelleri','usg_baglantilari','dogrulama'].reduce(function (a, f) { return a.concat(['data/' + f + '.json', 'data/en/' + f + '.json']); }, []);
var KABUK = ['./', 'index.html', 'app.js?v=100', 'i18n.js?v=100', 'i18n-ui.js?v=100', 'manifest.webmanifest', 'icon.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', '../gizlilik.html'];

self.addEventListener('install', function (e) {
  e.waitUntil(Promise.all([
    caches.open(KABUK_SURUMU).then(function (c) { return c.addAll(KABUK.map(function (u) { return new Request(u, { cache: 'reload' }); })); }),
    caches.open(ICERIK).then(function (c) { return c.addAll(DATA); })
  ]).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== KABUK_SURUMU && k !== ICERIK; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.indexOf('/data/') !== -1) {
    // Önce ağ; zayıf bağlantıda 3 sn içinde yanıt gelmezse önbellekteki içerik gösterilir (ağ yanıtı gelince önbellek yine güncellenir).
    var ag = fetch(e.request).then(function (r) {
      if (r && r.ok) { var kopya = r.clone(); caches.open(ICERIK).then(function (c) { c.put(e.request, kopya); }); }
      return r;
    });
    e.respondWith(new Promise(function (resolve) {
      var bitti = false, bitir = function (r) { if (!bitti && r) { bitti = true; resolve(r); } };
      var t = setTimeout(function () { caches.match(e.request).then(bitir); }, 3000);
      ag.then(function (r) { clearTimeout(t); bitir(r); }).catch(function () {
        clearTimeout(t); caches.match(e.request).then(function (r) { bitir(r || Response.error()); });
      });
    }));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (r) {
    if (r) return r;
    return fetch(e.request).then(function (n) {
      // 3B görüntüleyici ilk açılışta indirilir, sonra internetsiz de çalışır.
      if (n && n.ok && /\/app\/(anat3d\.js|atlas3d\.js|atlas-limb\.js|atlas-style\.js|vendor\/)/.test(u.pathname)) { var k = n.clone(); caches.open(KABUK_SURUMU).then(function (c) { c.put(e.request, k); }); }
      return n;
    });
  }));
});
