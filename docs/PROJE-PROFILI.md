# Proje profili — BlokNavi (Rejyonel Blok Rehberi)

- Repo / varsayılan dal / görünürlük: Sln-8989/Blokist- · main · public
- Canlı adres(ler): https://www.bloknavi.com/ (tanıtım) · https://www.bloknavi.com/app/ (uygulama)
- Yayın: GitHub Pages, özel alan adı `CNAME` = www.bloknavi.com; main'e gelen değişiklik otomatik yayınlanır.
- Yığın: derleme yok, salt statik PWA. Kök `index.html` (tanıtım), `gizlilik.html`, eski kök service worker'ı kaldıran `sw.js`. Uygulama `app/`: `index.html`, `app.js`, `sw.js`, `manifest.webmanifest`, `icon.png`.
- Test: otomatik test yok. Yerel sunucu + Playwright duman testi: tanıtım sayfası, /app/ açılışı, tüm kesi yeri/yaklaşım/cerrahi kombinasyonları, kaynak bağlantıları, çevrimdışı açılış, zayıf bağlantı (veri isteği takılınca ≤3 sn'de önbellekten içerik).
- Veri katmanı ve içerik: `app/data/*.json` (kaynaklar, cerrahi_bloklar, antitrombotik, komorbidite, kanit_panelleri, usg_baglantilari, dogrulama), her biri `{_meta, data}`; `_meta` sürüm, tarih, hazırlayan, kontrol eden, kontrol tarihi, durum, değişiklik notu taşır.
- Sayfalar / sekmeler: Karar rehberi, Dozlar, Güvenlik, Doğrulama kaydı (alt gezinme), kanıt panelleri (Gürkan, PENG, TFPB, FIB, kardiyak, yeni nesil bloklar), USG görüntü bağlantıları.
- Blok kartı: öneri düzeyi, kanıt düzeyi, gerekçe, **kaynaklar** (öneri kaynağı = cerrahinin kılavuzu + adı blokla eşleşen ek kaynaklar; bu blokla ilgili literatür = kanıt panelleri ve USG bağlantılarından, önce cerrahiyle ilgili güçlü/orta kanıt), animasyon düğmesi.
- Ortak stil ve tasarım dili: `app/index.html` içi CSS değişkenli tema (`--bg`, `--surface`, `--fg`, `--muted`, `--accent` #0B6E7F; öneri düzeyleri `--rec`/`--opt`/`--no`/`--na`), açık ve koyu tema, sistem yazı tipleri; okunacak en küçük yazı 13 px, dokunma alanı ≥44 px.
- Önbellek / sürüm: `app/sw.js` kabuk önbelleği; `index.html`, `app.js` veya ikonlar değişince `KABUK_SURUMU` (rbr-kabuk-N) artırılır. JSON ağdan önce, 3 sn zaman aşımıyla önbellek yedeği. Yeni sürüm kurulunca "Yeni sürüm hazır · Yenile" bildirimi.
- Çevrimdışı sınır: tanıtım sayfası ve gizlilik sayfası uygulama kapsamı (/app/) dışında; çevrimdışıyken bu bağlantılar not gösterir.
- Kaynak ve içerik kaydı: `app/data/kaynaklar.json` + "Doğrulama kaydı" sekmesi.
- Projeye özgü kurallar: kullanıcı hazırlayan ilk hekimdir, ikinci kontrol uygulamayı kullanan hekimdir; kaynakça uygulamada kalır, rakip analizi ve referans veri seti uygulama dışında; blok çizimleri tek tip anatomik eskiz üslubunda, iğne/LA animasyonu USG üzerinde; içerik 6 ayda bir ve kılavuz yenilendiğinde güncellenir; ad "BlokNavi – Rejyonel Blok Rehberi".

## 3B anatomi modülü (2026-12-09)
- Ayrıntılar, kullanıcı istekleri, kaynaklar ve genişletme adımları: `docs/ANATOMI-3B.md`.
- Kod `app/anat3d.js`; cerrahi düğmeleri `A3P`, blok düğmeleri `A3B` (app.js). three.js `app/vendor/`.
- Kural: her cerrahide kesi yeri gösterilir; blok animasyonları geniş plan → yaklaşma → prob → iğne sırasıyla, üstten küçük görünümle.

## 2026-12-11 kararları
- Uygulama ilk açılışta boş gelir (kesi yeri, cerrahi, ilaç, kreatinin klirensi "Seçiniz"). "Örnek vakayı aç" düğmesi örnek değerleri yükler (total diz artroplastisi, düşük doz rivaroksaban, KrKl 30–49); "Yeni vaka" her şeyi temizler. Klirens seçilmeden böbreğe bağlı ilaç seçilirse sürenin normal böbrek fonksiyonu için olduğu uyarısı çıkar.
- Sezaryen fasyal blok notu: "eşit etkili" yerine PROSPECT 2026 (sınırlı kanıtla benzer etkinlik, üstünlük kanıtlanmadı) + Tan 2020 (intratekal morfinle ek yarar yok) + Ferguson 2024 (QL, TAP'a göre sınırlı ağrı avantajı, opioid benzer).
- Tanıtım sayfası: ACB 3B + USG görseli ilk ekranda; masaüstünde CTA'nın yanında iki sütun, mobilde CTA'nın altında.

## 2026-12-28 yayın kuralı: tarihler ve lisanslar
- Her yayından (main'e push) önce `node tools/yayin-tarihleri.mjs` çalıştırılır. Betik doğrulama kaydı içerikten eskiyse durur (önce yayının satırı `app/data/dogrulama.json` ve `app/data/en/dogrulama.json`'a eklenir), TR/EN sürüm-tarih eşliğini denetler, `lisanslar.html`'yi yeniden üretir ve `sitemap.xml`'de değişen sayfaların `lastmod` değerini yayın günü yapar.
- Yayından sonra `.github/workflows/indexnow.yml` (GitHub Actions) canlı site haritası güncellenince değişen adresleri IndexNow ile Bing/Yandex'e bildirir (`tools/indexnow.mjs --degisen`; anahtar dosyası kökte). Elle çalıştırma bütün adresleri gönderir. Google IndexNow kullanmaz; Google için Search Console site haritası.
- Altbilgi (TR, EN, uygulama): Gizlilik politikası · Kullanım koşulları (`kullanim-kosullari.html`) · Lisanslar (`lisanslar.html`). Yeni sayfa eklenince `tools/yayin-tarihleri.mjs` içindeki SAYFALAR listesine yazılır.
- `lisanslar.html` elle düzenlenmez; yeni gerçek USG görüntüsü veya üçüncü taraf içerik eklenince `tools/lisanslar-uret.mjs` güncellenir.
- ASRA LAST (2020) ve QRH 3-10 (2023) PDF'leri yayıncı izniyle (ASRA: eğitim/klinik amaçla ücretsiz, telif ibaresi korunarak; QRH: CC BY-NC-SA 4.0) değiştirilmeden sunulur; dosyalar düzenlenmez.

## 2026-12-28 ziyaret sayacı (Cloudflare Web Analytics, Sln seçimi)
- Jeton `tools/sayac.json`; `tools/sayac-ekle.mjs` betiği bütün sayfalara `<!-- sayac -->` bloğunu ekler (jeton boşsa kaldırır). `yayin-tarihleri.mjs` statik sayfalardan sonra çağırır.
- Gizlilik metni (TR/EN) sayacı, Cloudflare'i (ABD) ve KVKK m. 9 aktarımını anlatır. Sayaç kaldırılırsa metin de değişmeli.

## 2026-12-29 güvenlik (CSP)
- Her sayfada CSP meta etiketi var (tools/guvenlik-ekle.mjs, yayin-tarihleri.mjs çağırır). Satır içi betik değişirse yayından önce yayin-tarihleri.mjs şart; ayrıntı docs/GUVENLIK.md.

## 2026-12-31 güven katmanı (HEALTH-AI)
- Statik blok/cerrahi sayfaları (tools/seo-sayfalar.mjs): her seçeneğin altında "Öneri kaynağı" (uygulamadaki refsHtml ile aynı seçim), öneri listesinin başında "Son karar hekimindir" notu, cerrahi kartında ve sayfa sonunda "Hata bildir" (info@bloknavi.com e-posta taslağı, dış servis yok).
- Sürüm günlüğü: /surum-gunlugu/ ve /en/changelog/, app/data/(en/)*.json `_meta`'sından üretilir (not alanındaki "X.Y.Z (tarih): metin" parçaları); elle yazılmaz. Sürüm notunu bu biçimde yazın ki günlükte görünsün. Bağlantı: statik sayfa altbilgisi ve sürüm satırı, ana sayfa TR/EN altbilgisi, uygulama altbilgisi.
- Uygulama: blok seçeneklerinin başında aynı "Son karar hekimindir" notu (app.js renderBlock).
