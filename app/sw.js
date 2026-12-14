/* Uygulama kabuğu önbellekte tutulur (internetsiz çalışır).
   İçerik (data/*.json) önce ağdan istenir, ağ yoksa önbellekten gelir; böylece içerik güncellemesi için bu dosyayı değiştirmek gerekmez.
   index.html, app.js veya ikonlar değişince KABUK_SURUMU'nu ve index.html/KABUK içindeki ?v= değerini birlikte artırın (CDN eski dosyayı vermesin). */
var KABUK_SURUMU = 'rbr-kabuk-103';
var ICERIK = 'rbr-icerik';
var DATA = ['kaynaklar','cerrahi_bloklar','antitrombotik','komorbidite','kanit_panelleri','usg_baglantilari','dogrulama'].reduce(function (a, f) { return a.concat(['data/' + f + '.json', 'data/en/' + f + '.json']); }, []);
var KABUK = ['./', 'index.html', 'app.js?v=103', 'i18n.js?v=103', 'i18n-ui.js?v=103', 'manifest.webmanifest', 'icon.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', '../gizlilik.html', 'asra-last-checklist-2020.jpg', 'asra-last-checklist-2020.pdf', 'qrh-last-3-10-2023.pdf'];

self.addEventListener('install', function (e) {
  e.waitUntil(Promise.all([
    caches.open(KABUK_SURUMU).then(function (c) { return c.addAll(KABUK.map(function (u) { return new Request(u, { cache: 'reload' }); })); }),
    caches.open(ICERIK).then(function (c) { return c.addAll(DATA); })
  ]).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return /^rbr-kabuk-/.test(k) && k !== KABUK_SURUMU; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.indexOf('/data/') !== -1) {
    // HTTP hataları da bağlantı kesintisi gibi ele alınır; geçerli kayıt varsa onu göster.
    var onceki = caches.open(ICERIK).then(function (c) { return c.match(e.request); }).catch(function () { return null; });
    var guncelle;
    var ag = fetch(e.request).then(function (r) {
      if (!r || !r.ok) return onceki.then(function (k) { return k && k.ok ? k : (r || Response.error()); });
      var kopya = r.clone();
      guncelle = caches.open(ICERIK).then(function (c) { return c.put(e.request, kopya); }).catch(function () {});
      return r;
    }).catch(function () {
      return onceki.then(function (k) { return k && k.ok ? k : Response.error(); });
    });
    // 3 sn'de kayıt gösterilmiş olsa bile başarılı ağ yanıtının önbelleğe yazılması tamamlanır.
    e.waitUntil(ag.then(function () { return guncelle; }));
    e.respondWith(new Promise(function (resolve) {
      var t = setTimeout(function () { onceki.then(function (k) { if (k && k.ok) resolve(k); }); }, 3000);
      ag.then(function (r) { clearTimeout(t); resolve(r); });
    }));
    return;
  }
  e.respondWith(caches.open(KABUK_SURUMU).then(function (c) {
    return c.match(e.request, { ignoreSearch: true }).then(function (r) {
      if (r) return r;
      return fetch(e.request).then(function (n) {
        // Yalnız bu sürümün başarılı 3B dosyaları ilk açılışta kaydedilir.
        if (n && n.ok && /\/app\/(anat3d\.js|atlas3d\.js|atlas-limb\.js|atlas-style\.js|vendor\/)/.test(u.pathname)) {
          return c.put(e.request, n.clone()).catch(function () {}).then(function () { return n; });
        }
        return n;
      });
    });
  }));
});
