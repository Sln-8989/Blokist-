# BlokNavi – 3B anatomi ve prob yerleşimi

Kod: `app/anat3d.js` (three.js r170, `app/vendor/`, MIT). Pencere ilk açıldığında yüklenir, sonra service worker önbelleğinden internetsiz çalışır.

## Kullanıcı istekleri (Selin Hacımurtazaoğlu, 2026-12-09)

1. Her cerrahide ilgili organ, dermatom, miyotom ve innervasyonu gösteren anatomi.
2. Tüm cerrahilerde cerrahi kesi yerleri gösterilecek.
3. Her blokta prob yerleşimi animasyonu: makette nereye, hangi pozisyonda, hangi açıyla ve hangi landmark noktalarına konacağı.
4. QL ve PENG'de hasta pozisyonu ve prob pozisyonu açıkça anlaşılmalı.
5. Üslup: 3B, döndürülebilir maket. Dil: Türkçe ve İngilizce.
6. Görsel referans Anatomy Learning 3D atlas uygulamasıdır. Bu ticari bir uygulama olduğu için modelleri kopyalanmaz; konum ve şekil karşılaştırması için kullanılır.
7. Her blokta etki alanı (dermatom) ve miyotom / motor etki gösterilir; kaynakta dermatomal olmayan alan (TAP) düz renkle, dermatomal olanlar bantla boyanır.
8. İğne yönü her blokta kendi tanımlayıcı kaynağına göredir (ör. PENG lateralden mediale).
9. Prob gerçek blokta olduğu gibi konur: tarama yüzü (lineerde düz, konvekste kavisli) deriye tam oturur, sap deri yüzeyine 90°; uzun eksen kesit düzlemini (transvers/sagital/oblik) gösterir. Konveks prob için `cvx: 1`.
10. Animasyonda OpenMontage çekim dili, arayüzde UI/UX Pro Max kuralları uygulanır.

## Kapsam ve durum

| Kısım | Durum |
|---|---|
| Kesi ve dermatom | 28 cerrahinin tamamında var (`INC`, `PX`) |
| Ayrıntılı innervasyon metni | 3 cerrahide var: cs, tha, breast_major (`PROC`) |
| Prob yerleşimi | 5 blokta var: tap, ql1, esp, peng, pecs (`BLK`) |
| Kalan bloklar | Yaklaşık 75 blok, aynı kalıpla eklenecek |

## Tasarım kuralları

- **Koordinatlar:** Maket boyu yaklaşık 1,75. +z ön, +x hastanın solu. Sağ taraf için gövdede th<0, uzuvlarda sd=-1 kullanılır.
- **Nokta tanımları:** `['s',y,th]` gövde, `['l',seg,sd,t,ang]` uzuv, `['f',sd,u,ang]` ayak, `'br'` meme yüzeyi.
- **Dermatom:**
  - Lee 2008 haritasından basitleştirilir (`trunkLv` ve parça işlevleri).
  - Kesi dermatomları maketteki en yakın deri noktasından otomatik hesaplanır.
- **Miyotom:** ISNCSCI anahtar kasları.
- **Blok animasyonu (16 sn):**
  1. 0–3 sn: geniş plan. Masa ve hastanın tamamı görünür, pozisyon yazısı ekrandadır.
  2. 3–6 sn: bölgeye yaklaşma ve landmark'lar.
  3. 6–10 sn: prob yerleşir; PENG'de 45° döndürme, PECS'te kaydırma.
  4. 10–16 sn: in-plane iğne ilerlemesi ve lokal anestezik yayılımı.
  - Sağ üst köşedeki küçük görünüm probu tepeden gösterir (kranial yukarıda).
- **Arayüz:**
  - Düğmeler en az 44 px, yazılar en az 13 px.
  - Hareket azaltma tercihine uyulur; açıklama satırı `aria-live` ile okunur.
  - Etiketler birbirinin üstüne binmez; vücudun arkasında kalan etiketler gizlenir.
- **Uyarı metni:** Her pencerede "Şematik maket … Hekim kararı esastır" notu bulunur.

## Kaynaklar (PubMed'de doğrulandı)

- Lee 2008, dermatomlar: 10.1002/ca.20636
- Hoyle ve Yentis 2015, sezaryende T4: 10.1111/anae.12927
- Short 2018, kalça kapsülü: 10.1097/AAP.0000000000000701
- Tomlinson 2021, kalça kapsülü: 10.1038/s41598-021-84345-z
- Woodworth 2017, meme: 10.1097/AAP.0000000000000641
- Hebbard 2007, TAP: PMID 18020088
- Elsharkawy 2019, QL: 10.1097/ALN.0000000000002524
- Forero 2016, ESP: 10.1097/AAP.0000000000000451
- Girón-Arango 2018, PENG: 10.1097/AAP.0000000000000847
- Blanco 2012, PECS II: 10.1016/j.redar.2012.07.003
- Støving 2015, TAP duyusal alan ve motor etki: 10.1097/AAP.0000000000000252
- Lu 2019, transmusküler QL dermatomları: 10.23736/S0375-9393.19.13656-5
- Zhang 2020, ESP T5 duyusal alan: 10.1186/s12871-020-01002-0
- Sørenstua 2023, ESP MRG yayılımı: 10.1136/rapm-2022-104012
- ISNCSCI (ASIA)

Not: `PX` içindeki kısa kutanöz sinir notları standart anatomi bilgisidir. Kullanıcı ilk kontrol eden hekim olarak bunları gözden geçirir.

## Yeni blok ekleme

1. `BLK` içine bir kayıt ekle (`eff`: hi/em/area/flat + d/m metinleri zorunlu). Alanlar: `pose`, `y`/`th`, `ax`, `nd`, `side`, `cam`, `lm`, `lines`/`curves`, `steps{tr,en}`, `s`.
2. `app.js` içindeki `A3B` listesine anahtarı ekle.
3. `i18n` gerekmez; metinler TR/EN olarak `anat3d.js` içindedir.
4. `KABUK_SURUMU` değerini artır.
