/* Uygulama kabuğu önbellekte tutulur (internetsiz çalışır).
   İçerik (data/*.json) önce ağdan istenir, ağ yoksa önbellekten gelir; böylece içerik güncellemesi için bu dosyayı değiştirmek gerekmez.
   index.html, app.js veya ikonlar değişince KABUK_SURUMU'nu ve index.html/KABUK içindeki ?v= değerini birlikte artırın (CDN eski dosyayı vermesin). */
var KABUK_SURUMU = 'rbr-kabuk-149';
var ICERIK = 'rbr-icerik';
var DATA = ['kaynaklar','cerrahi_bloklar','antitrombotik','komorbidite','kanit_panelleri','usg_baglantilari','dogrulama'].reduce(function (a, f) { return a.concat(['data/' + f + '.json', 'data/en/' + f + '.json']); }, []);
var KABUK = ['./', 'index.html', 'app.js?v=132', 'usg-gercek.js?v=125', 'usg-isb.jpg', 'usg-ank-dpn.jpg', 'usg-ank-spn.jpg', 'usg-ank-saf.jpg', 'usg-ank-sur.jpg', 'usg-esp.jpg', 'usg-tap.jpg', 'usg-acb.jpg', 'usg-fnb.jpg', 'usg-sifib.jpg', 'usg-peng.jpg', 'usg-pop.jpg', 'usg-pvb.jpg', 'usg-pecs1.jpg', 'usg-pecs2.jpg', 'usg-sap.jpg', 'usg-ql1.jpg', 'usg-ql2.jpg', 'usg-ql3.jpg', 'usg-rsb.jpg', 'usg-ii.jpg', 'usg-mtapa.jpg', 'usg-ostap.jpg', 'usg-eoi.jpg', 'usg-tlip.jpg', 'usg-tfpb.jpg', 'usg-itp.jpg', 'usg-rib.jpg', 'usg-spsip.jpg', 'usg-icnb.jpg', 'usg-rifpb.jpg', 'usg-scb.jpg', 'usg-icb.jpg', 'usg-axb.jpg', 'usg-ssn.jpg', 'usg-ccb.jpg', 'usg-cpb.jpg', 'usg-ssna.jpg', 'usg-axn.jpg', 'usg-ftb.jpg', 'usg-sci.jpg', 'usg-lfcn.jpg', 'usg-lpb.jpg', 'usg-sgb.jpg', 'usg-icpb.jpg', 'usg-icpb2-sp.jpg', 'usg-fam.jpg', 'usg-uas.jpg', 'usg-epidural.jpg', 'usg-spinal.jpg', 'usg-pasc.jpg', 'usg-shp.jpg', 'usg-saphen.jpg', 'usg-ipack.jpg', 'usg-gnb.jpg', 'usg-ankle.jpg', 'anat-gercek.js', 'atlas-style.js', 'vendor/three.module.min.js', 'anat/isb.json', 'anat/isb.bin', 'anat/esp.json', 'anat/esp.bin', 'anat/tap.json', 'anat/tap.bin', 'anat/acb.json', 'anat/acb.bin', 'anat/ing.json', 'anat/ing.bin', 'anat/pop.json', 'anat/pop.bin', 'anat/pvb.json', 'anat/pvb.bin', 'anat/gog.json', 'anat/gog.bin', 'anat/kar.json', 'anat/kar.bin', 'anat/kos.json', 'anat/kos.bin', 'anat/bel.json', 'anat/bel.bin', 'anat/srt.json', 'anat/srt.bin', 'anat/ust.json', 'anat/ust.bin', 'anat/omz.json', 'anat/omz.bin', 'anat/glt.json', 'anat/glt.bin', 'anat/boy.json', 'anat/boy.bin', 'anat/kol.json', 'anat/kol.bin', 'anat/onk.json', 'anat/onk.bin', 'anat/lom.json', 'anat/lom.bin', 'anat/pel.json', 'anat/pel.bin', 'anat/diz.json', 'anat/diz.bin', 'anat/aya.json', 'anat/aya.bin', 'i18n.js?v=104', 'i18n-ui.js?v=112', 'manifest.webmanifest', 'icon.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', '../gizlilik.html'];

/* LAST dosyaları birbirinden ve zorunlu kabuktan bağımsız önbelleğe alınır.
   Kabuk ve 3B dosyalarının adresleri değişmediğinden mevcut 103 önbelleği korunur. */
var LAST_DOSYALARI = {
  'asra-last-checklist-2020.jpg': 'image/jpeg',
  'asra-last-checklist-2020.pdf': 'application/pdf',
  'qrh-last-3-10-2023.pdf': 'application/pdf'
};

function lastTamDosya(n, mime) {
  return n && n.status === 200 && !n.headers.has('Content-Range') &&
    (n.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase() === mime;
}

function lastDosya(c, url, mime) {
  return c.match(url, { ignoreSearch: true }).catch(function () { return null; }).then(function (r) {
    if (lastTamDosya(r, mime)) return r;
    var controller = new AbortController();
    var timeout = setTimeout(function () { controller.abort(); }, 20000);
    return fetch(new Request(url, { cache: 'reload', signal: controller.signal })).then(function (n) {
      if (!lastTamDosya(n, mime)) return null;
      // Cache.put tamamlanana kadar zaman aşımı gövdenin indirilmesini de kapsar.
      return c.put(url, n.clone()).catch(function () {}).then(function () { return n; });
    }).catch(function () { return null; }).then(function (n) {
      // Ağdan alınamazsa önceki sürümün önbelleğindeki kopyayı yeni önbelleğe taşı.
      return n || caches.match(url, { ignoreSearch: true }).then(function (eski) {
        if (!lastTamDosya(eski, mime)) return null;
        return c.put(url, eski.clone()).catch(function () {}).then(function () { return eski; });
      }).catch(function () { return null; });
    }).finally(function () { clearTimeout(timeout); });
  });
}

function lastHazirla() {
  return caches.open(KABUK_SURUMU).then(function (c) {
    return Promise.all(Object.keys(LAST_DOSYALARI).map(function (name) {
      return lastDosya(c, new URL(name, self.registration.scope).href, LAST_DOSYALARI[name])
        .then(function () {});
    }));
  }).catch(function () {});
}

function lastAralik(r, header) {
  var m = /^bytes=(\d*)-(\d*)$/i.exec((header || '').trim());
  if (!m || (!m[1] && !m[2])) return r;
  return r.arrayBuffer().then(function (bytes) {
    var size = bytes.byteLength;
    var start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
    var end = m[1] && m[2] ? Math.min(size - 1, Number(m[2])) : size - 1;
    var h = new Headers(r.headers);
    h.set('Accept-Ranges', 'bytes');
    h.delete('Content-Encoding');
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= size) {
      h.set('Content-Range', 'bytes */' + size);
      h.set('Content-Length', '0');
      return new Response(null, { status: 416, headers: h });
    }
    h.set('Content-Range', 'bytes ' + start + '-' + end + '/' + size);
    h.set('Content-Length', String(end - start + 1));
    return new Response(bytes.slice(start, end + 1), { status: 206, headers: h });
  });
}

self.addEventListener('install', function (e) {
  e.waitUntil(Promise.all([
    caches.open(KABUK_SURUMU).then(function (c) { return c.addAll(KABUK.map(function (u) { return new Request(u, { cache: 'reload' }); })); }),
    caches.open(ICERIK).then(function (c) { return c.addAll(DATA); })
  ]).then(lastHazirla) // LAST dosyaları kabukla yarışıp zaman aşımına düşmesin diye sonra iner; hatası kurulumu durdurmaz.
    .then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return /^rbr-kabuk-140/.test(k) && k !== KABUK_SURUMU; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  var app = new URL(self.registration.scope);
  var lastName = u.pathname.slice(app.pathname.length);
  if (u.pathname.indexOf(app.pathname) === 0 && Object.prototype.hasOwnProperty.call(LAST_DOSYALARI, lastName)) {
    var url = new URL(lastName, app).href;
    e.respondWith(caches.open(KABUK_SURUMU).then(function (c) {
      return lastDosya(c, url, LAST_DOSYALARI[lastName]);
    }).then(function (r) {
      return r ? lastAralik(r, e.request.headers.get('Range')) :
        new Response('Kaynak çevrimdışı kullanılamıyor. / Resource unavailable offline.', {
          status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
        });
    }));
    return;
  }
  if (e.request.mode === 'navigate' && (u.pathname === app.pathname || u.pathname === app.pathname + 'index.html')) {
    e.waitUntil(lastHazirla()); // Bir kaynak ilk kurulumda alınamadıysa çevrimiçi açılışta tekrar dene.
  }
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
