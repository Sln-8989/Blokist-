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
| Prob yerleşimi | 6 blokta var: tap, ql1, esp, peng, pecs1, pecs2 (`BLK`) |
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

## Etki alanı ilkesi (kullanıcı, 2026-12-09)

Bloğun amacı kesi yeri ve çevresindeki ağrıyı gidermektir. Bu yüzden etki alanı yalnız iğnenin girdiği bölge değildir. Bloke edilen sinirlerin anatomik seyri takip edilir ve sinirin ulaştığı tüm alan taranır. Örneğin sırttan başlayan interkostal sinir ön göğüse, sternum hizasına kadar gider.

- **Ayrım:** Hangi dalların bloke olduğu ayrı ayrı belirtilir:
  - dorsal dal (sırt),
  - ventral dal / interkostal sinirin tamamı,
  - lateral kutanöz dal,
  - ön kutanöz dal.
- **Gösterim:**
  - Tutarlı etki koyu, değişken yayılım açık renkle gösterilir.
  - Etiket yalnız boyalı alan için tek aralıktır (ör. "T7–T11").
  - Landmark'lar etiketleriyle olduğu gibi kalır.
- **Fasya bloğu ile perinöral/pleksus bloğunun yayılımı farklıdır:**
  - Fasya bloğunda (QL, TAP, ESP, PECS) LA fasya boyunca, o fasyanın ayırdığı kaslar arasında boylu boyunca açılır.
  - Pleksus bloğunda (supraklaviküler, interskalen vb.) LA kas aralarındaki pleksus/sinir demetinin çevresini sarar.
  - 2B çizimlerde ve 3B'de bu ayrım korunur.
- **Cerrahi bağlam:**
  - Blok, bir cerrahinin seçenek listesinden açıldıysa o cerrahinin kesi yeri de makette gösterilir.
  - Kesi tek taraflıysa blok o tarafa aynalanır (ör. sol meme → sol ESP).
- **Örnek:** ESP sırttan (yüzüstü/oturur) yapılır. Etkisi:
  - arkada koyu (dorsal dallar),
  - interkostal seyir boyunca yana ve öne, orta hatta kadar yarım ay (ventral dallar, değişken).

  Sırtüstü yapılan göğüs blokları (parasternal bloklar, serratus vb.) ayrı bloklardır.

### Dermatom hizası (gerçek anatomik postür)

- **Önde yüzey işaretleri:** T4 meme başı, T6 ksifoid, T10 umbilikus, L1 kasık.
- **Arkada omurga seviyeleri:**
  - C7 ≈ 1,47, T5 ≈ 1,38, skapula alt açısı (T7) ≈ 1,33, T12 ≈ 1,19.
  - İliak krista L4 hizasındadır.
  - Bantlar yandan eğimle birleşir (`DA`/`DP`, `trunkLv`).
- **Kontrol:** Torakal bir bant (ör. ESP'de T11) lombere ya da sakruma inmemeli. Lomber dermatomlar (L2 ve altı) yalnız arkada ve uylukta bulunur; karnın önü L1'de biter.
- **Kural:** Her blokta ve cerrahide boyanan alan bu gerçek hizaya göre çevrelenir.
  - Tutarlı etki koyu, değişken yayılım açık renktedir.
  - Bağlamdaki cerrahinin kesi yeri gösterilir.
- **PENG (literatür):** Enjektat ağırlıkla iliopsoas kompartmanında kalır; kapsüle yayılım az, obturator sinir genellikle etkilenmez. Femoral sinir hacme bağlı olarak tutulabilir (kadavra: 20 mL'de yarısı, 30 mL'de hepsi). Bu nedenle açık alan ön uyluk ve safen alanıdır. Motor koruma 20–30 mL'de garanti değildir.
- **QL3 (transmusküler, literatür):**
  - **Görüntü:** Prob flankta, iliak krista üzerinde, posterior aksiller hatta transvers konur. Görüntüde yonca (shamrock) işareti görülür.
  - **İğne:** Posteriordan QL'yi geçer; ucu QL ile psoas arasındaki fasyalar arası plandadır.
  - **Yayılım (Dam 2017):** Enjektat bu planda kraniale, arkuat ligamanların arkasından torasik paravertebral alana ve interkostal aralıklara uzanır. Somatik sinirleri ve torasik sempatik zinciri sarar.
  - **Etkilenen sinirler:** Diyaframın altında subkostal, iliohipogastrik ve ilioinguinal sinirler her olguda boyanır. Genitofemoral ve LFKS değişken, lomber pleksus boyanmaz. Adhikary 2017 çalışmasında lomber paravertebral yayılım %63, lomber pleksus üst dalları %70 bulunmuştur; çalışmalar arasında fark vardır.
  - **2B çizim (kullanıcı, 2026-12-09):**
    - Shamrock birebir taklit edilir (Børglum yaklaşımı; Dam 2017 ve Wang 2023 şekil tarifi, PMC10506336 Şekil 3). Ayrı `QLS()` geometrisi kullanılır:
      - Prob flankta, posterior aksiller hatta transvers konur; ışın mediale yönelir.
      - Görüntüde üst deri (lateral), sol anterior, sağ posterior tarafıdır.
      - Transvers çıkıntı omur gövdesinden yüzeye doğru uzanan sapı oluşturur.
      - QL sapın ucunda (anterolateralde), psoas önde, ESK arkada yer alır; böbrek ve periton anterolateraldedir.
      - Karın duvarı kasları (EO, İO, TA) aponevrozla QL'nin lateral ucuna doğru incelir.
    - İğne posteriordan latissimusun altından QL'yi geçer; ucu QL ile psoas arasındadır.
    - LA, transvers çıkıntı ucunun önünde QL–psoas arasında kama biçiminde başlar. QL'nin alt (ön) yüzünün tamamını medialden lateral kenarına kadar boşluk bırakmadan sarar (kas boyunca yayılım) ve transversalis fasya boyunca öne uzanır.
    - Böylece QL3, QL1'in kapsadığı alanı da içerir.
    - Dayanak: Adhikary 2017 çalışmasında enjektat olguların %50'sinde laterale, transversus abdominise yayılmıştır.
  - **3B için kural:** Etki alanı ipsilateral torakolomber dermatomlarda gösterilir; transmusküler QL'de duyu alanı L2'de T9–L1'dir (Lu 2019). Paravertebral yayılım nedeniyle bu alan arkadan öne, orta hatta kadar uzanabilir.
- **Derin hedefli blokların izdüşümü:** PENG gibi bloklarda cilt anestezisi beklenmez. Hedef yapının (anterior kalça kapsülü) cilde izdüşümü koyu boyanır; olası dal yayılımı açık renktedir.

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
- Blanco 2011, PECS I: 10.1111/j.1365-2044.2011.06838.x
- Blanco 2012, PECS II: 10.1016/j.redar.2012.07.003
- Støving 2015, TAP duyusal alan ve motor etki: 10.1097/AAP.0000000000000252
- Lu 2019, transmusküler QL dermatomları: 10.23736/S0375-9393.19.13656-5
- Zhang 2020, ESP T5 duyusal alan: 10.1186/s12871-020-01002-0
- Chin ve El-Boghdadly 2021, ESP mekanizması: 10.1007/s12630-020-01875-2
- Sørenstua 2023, ESP MRG yayılımı: 10.1136/rapm-2022-104012
- Kim 2023, PENG hacim–yayılım (kadavra): 10.1213/ANE.0000000000006364
- Diwan 2024, PENG ± SIFI (kadavra): 10.1007/s00540-024-03333-5
- Balocco 2025, PENG 3B BT: 10.1136/rapm-2024-105459
- Gautier 2026, PENG anatomik temel: 10.1136/rapm-2026-107853
- Dam 2017, transmusküler QL yayılım yolu: 10.1213/ANE.0000000000001922
- Adhikary 2017, transmusküler QL BT/diseksiyon: 10.1111/anae.13647
- ISNCSCI (ASIA)

Not: `PX` içindeki kısa kutanöz sinir notları standart anatomi bilgisidir. Kullanıcı ilk kontrol eden hekim olarak bunları gözden geçirir.

## Yeni blok ekleme

1. `BLK` içine bir kayıt ekle (`eff`: hi/em/area/flat + d/m metinleri zorunlu). Alanlar: `pose`, `y`/`th`, `ax`, `nd`, `side`, `cam`, `lm`, `lines`/`curves`, `steps{tr,en}`, `s`.
2. `app.js` içindeki `A3B` listesine anahtarı ekle.
3. `i18n` gerekmez; metinler TR/EN olarak `anat3d.js` içindedir.
4. `KABUK_SURUMU` değerini artır.

## PECS I ve PECS II ayrımı (2026-12-09)

- **PECS I (`pecs1`):**
  - Prob klavikula lateral 1/3'ü altında, 3. kaburga düzeyinde konur.
  - LA pektoralis majör ile minör arasına (interpektoral) verilir.
  - Hedef medial ve lateral pektoral sinirlerdir. Bunlar cildi innerve etmez, bu yüzden dermatom boyanmaz; pektoralis majör izdüşümü koyu gösterilir.
- **PECS II (`pecs2`):**
  - PECS I'e ek olarak 3.–4. kaburgada, pektoralis minör ile serratus anterior arasına ikinci enjeksiyon yapılır.
  - Etki alanı lateral kutanöz dallar T2–T6 ve aksilladır.
- **2B çizimler ayrıdır** (CZ `pecs1`, `pecs2`). "İnterpektoral + pektoserratus" seçeneği iki çizimi birlikte gösterir.

## QL bloğunun diğer cerrahilerde isteğe bağlı seçenek olması (2026-12-09)

QL, PROSPECT dışı meta-analiz ve randomize çalışmalara dayanarak "isteğe bağlı" olarak eklendi:

| Cerrahi | Bulgu | Kaynak |
|---|---|---|
| Laparoskopik kolesistektomi | Ağ meta-analizi: en etkili bloklar arasında | 10.4097/kja.22366 |
| Laparoskopik histerektomi | Meta-analiz: klinik yarar sınırlı | 10.1016/j.jmig.2025.03.012 |
| Açık kolorektal | Meta-analiz: hareketle ağrı azalır | 10.2147/JPR.S542830 |
| Laparoskopik kolorektal | Meta-analiz: QL, TAP'tan iyi; PROSPECT gövde blokları için tutarsız demiştir | 10.1007/s10151-026-03405-6 |
| Robotik/laparoskopik prostatektomi | RCT'ler çelişkili | 10.5114/ait/210670; 10.17179/excli2021-4615 |
| İnguinal herni | Meta-analiz: QL, TAP'tan daha çok ağrı azaltabilir | 10.1002/wjs.12064 |

- Sezaryen ve açık histerektomide QL zaten vardı.
- Total kalça artroplastisinde PROSPECT QL'yi önermediği için o kayıt "önerilmez" olarak kalır.
