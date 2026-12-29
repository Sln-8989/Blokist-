# BlokNavi site güvenliği

Son gözden geçirme: 29 Aralık 2026.

## Durum
- Yayın: GitHub Pages (www.bloknavi.com, CNAME → sln-8989.github.io). DNS ve alan adı: Natro.
- HTTP → HTTPS yönlendirmesi var (bloknavi.com ve http → https://www.bloknavi.com/).
- Kullanıcı girişi, veritabanı, sunucu kodu yok. Formlar yalnız tarayıcıda hesap yapar; hiçbir yere veri gönderilmez.
- Tek dış betik: Cloudflare Web Analytics (tools/sayac.json; jeton gizli değildir).

## Kodla yapılanlar
- `tools/guvenlik-ekle.mjs`: her HTML sayfasının başına İçerik Güvenliği Politikası (CSP) ve Referrer-Policy `<meta>` etiketi yazar.
  Satır içi betiklerin SHA-256 özetleri politikaya eklenir. `tools/yayin-tarihleri.mjs` bunu her yayında çağırır.
- Kural: satır içi `<script>` değiştirildiyse veya yeni sayfa eklendiyse yayından önce `node tools/yayin-tarihleri.mjs` çalışmalı;
  yoksa o betik tarayıcıda engellenir. Denetim: `node tools/guvenlik-ekle.mjs --denetle`.
- Yeni bir dış servis (CDN, yazı tipi, analiz) eklenirse `tools/guvenlik-ekle.mjs` içindeki izinli adreslere de eklenmeli.

## GitHub Pages'in izin vermedikleri
GitHub Pages özel başlık eklemeye izin vermez. Bu yüzden şunlar şu an verilemiyor:
- HSTS (Strict-Transport-Security), X-Frame-Options / frame-ancestors (tıklama tuzağı koruması), X-Content-Type-Options, Permissions-Policy.
Bunlar için seçenek: alan adının DNS'ini Cloudflare'e taşıyıp siteyi Cloudflare üzerinden sunmak (ücretsiz plan; "Response Header Transform Rules"),
ya da siteyi Cloudflare Pages'e taşıyıp `_headers` dosyası kullanmak. İkisi de hesap tarafında karar ve iş ister.
