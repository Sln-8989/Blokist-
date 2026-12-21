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
| Prob yerleşimi | 49 blokun tamamında var (`BLK`, 2026-12-09); cerrahi listesindeki her blok satırında, önerilmeyenler dahil, 3B düğmesi var |
| Literatür | Her blokun etki alanı PubMed'de kontrol edildi; kaynaklar aşağıda ve uygulamada DOI bağlantısıyla |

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
- **Uyarı metni:** Her pencerede "Şematik maket … Hekim kararı esastır" notu bulunur. Notun sonunda içerik sürümü ve son hekim kontrolü tarihi yazar (`window.BN_META`).
- **Renk ve malzeme:** Bütün 3B pencereler tek renk sözlüğünü ve tek malzeme fabrikasını kullanır; ayrıntı aşağıda "Renk ve malzeme standardı" bölümünde. Yeni kodda renk sabiti yazılmaz, `PAL` ve `stdMat` kullanılır.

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

1. Önce PubMed'de etki yayılım alanını kontrol et (gönüllü duyu haritası, MRG/kadavra yayılımı, motor etki). Veri yoksa bunu metinde açıkça yaz.
2. `BLK` içine bir kayıt ekle (`eff`: hi/em/area/flat + d/m metinleri zorunlu). Alanlar: `pose`, `y`/`th` (gövde) veya `at` (uzuv/boyun noktası), `ax`, `nd`, `side`, `peri`, `cam`, `lm`, `lines`/`curves`, `steps{tr,en}`, `s`.
3. `app.js` içindeki `A3B` listesine anahtarı ekle.
4. `i18n` gerekmez; metinler TR/EN olarak `anat3d.js` içindedir.
5. `KABUK_SURUMU` değerini artır.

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

## Bütün bloklar: 3B kurgu ve etki alanları (2026-12-09)

Kullanıcı kuralı: önce PubMed'de etki yayılım alanı kontrol edilir, sonra 3B animasyon bu belgedeki kurallara göre kurulur (gerçek pozisyon ve masa, prob yüzü deriye tam oturur ve sap 90°, landmarklar etiketli, geniş plan → landmark → prob → iğne → LA, üstten küçük görünüm, koyu = tutarlı, açık = değişken, tek aralık etiketi, gerçek dermatom hizası, motor etki metni, TR/EN, DOI).

### Motor eklentileri

- `at`: uzuv/boyun noktası (`['l', seg, sd, t, açı]`, seg: arm, fore, thigh, leg, neck; açı 0 ön, 90 lateral, -90 medial, 180 arka). Nokta, kol abdüksiyonu ve bacak fleksiyonu uygulanmış gövdeye taşınır (`posed`).
- `ax: 'long' | 'cross'`: prob uzuv eksenine paralel ya da dik.
- `peri: 1`: pleksus/perinöral blok, LA iğne ucunda siniri saran yuvarlak bulut olarak açılır. Fasya bloklarında LA fasya boyunca yassı yayılır.
- `AR({...})` gövde, `LB(sd, bölgeler)` uzuv etki alanı yardımcılarıdır. İki taraflı bloklarda `side: 0`, `bil: 1`.
- Eklem bölgesi hedefleyen bloklarda (SSN, IPACK, genikülar) deri bloğu beklenmez; alan "Etki alanı" olarak işaretlenir ve metinde belirtilir. SGB sempatik bloktur, duyu dermatomu çizilmez.

### Blok tablosu

| Blok | Pozisyon / prob | İğne | Etki alanı (koyu / açık) | Kaynak |
|---|---|---|---|---|
| SAP | Sırtüstü, orta aksiller hat 5. kaburga, sagital | Kranial→kaudal | Lateral göğüs T3–T7 / T2–T9, ön ve arka korunur | Blanco 2013 |
| PVB | Yüzüstü, T4 parasagital | Kranial→kaudal | Arka T3–T6 / ön orta hatta kadar T2–T7; %30 karşı taraf | Pangthipampai 2025 |
| RIB | Yüzüstü, skapula medial kenarı T5–6 | Kranial→kaudal | Arka göğüs / lateral değişken (fasya) | Elsharkawy 2016 |
| SPSIP | Yüzüstü, 2.–3. kaburga | Kaudal→kranial | C3–C4 + T2–T10, arkada yoğun | Tulgar 2023 |
| M-TAPA | Sırtüstü, 10. kosta kıkırdağı, iki taraflı | Kaudal→kranial (sefalad; USG çizimiyle aynı) | Ön T7–T11 / lateral T8–T10 | Tanaka 2022, Tanaka 2024 |
| EOI | Sırtüstü, 6. kaburga ön aksiller hat | Kranial→kaudal | T6–T10 (orta hatta T6–T9) | Elsharkawy 2021 |
| RIFPB | Sırtüstü, 7.–8. kıkırdak, iki taraflı | Kranial→kaudal | Alt sternum T6–T9 | Tulgar 2023 (mektup) |
| RSB | Sırtüstü, umbilikus, iki taraflı | Lateral→medial | Orta hat T9–T11 | Lee 2008 |
| QL2 | Lateral, konveks, transvers | Ön→arka | Anterolateral karın (fasya, değişken) | Elsharkawy 2019 |
| QL3 | Lateral, konveks, shamrock | Arka→ön, QL içinden | T9–L1, QL1'i kapsar; paravertebral yayılımla arkadan öne | Dam 2017, Adhikary 2017, Lu 2019 |
| TFPB | Lateral, iliak krista üstü | Ön→arka | T12–L1 alt karın/kasık | Hebbard 2009 |
| İİ/İH | Sırtüstü, SİAS–umbilikus hattı | Medial→lateral | T12–L1 kasık, uyluk üst-iç | Lee 2008 |
| TLIP | Yüzüstü, L3, iki taraflı | Lateral→medial | Enjeksiyon çevresi, kraniale ~6,5 cm, kaudale ~3,9 cm, orta hattı kapsar | Hand 2015 |
| Epidural | Lateral, L3–4 paramedian sagital oblik | Kaudal→kranial | İki taraflı T10–L1 (doğum örneği) | Lee 2008 |
| Spinal | Lateral, L3–4 | Kaudal→kranial | İki taraflı T4 ve altı, iki bacak | Hoyle 2008 |
| İSB | Sırtüstü, boyun C6, transvers | Lateral→medial | Omuz + kol lateral C5–C6 / C4, radyal önkol; frenik parezi | Renes 2009, Kim 2019 |
| Supraklaviküler | Klavikula üstü, paralel | Lateral→medial | Kol–el C5–T1 / omuz, iç üst kol korunur | Tran 2017 |
| İnfraklaviküler | Kol 90° abdüksiyon, korakoid medial, sagital | Kranial→kaudal | Kol–el C5–T1, iç üst kol korunur | Tran 2017 |
| Kostoklaviküler | Klavikula orta altı, paralel | Lateral→medial | Kol–el C5–T1 | Sala-Blanch 2016 |
| Aksiller | Aksilla, kola dik | In-plane | Dirsek altı C6–T1 / kol | Lee 2008 |
| SSN (posterior) | Yüzüstü/oturur, supraspinöz fossa | Medial→lateral | Omuz eklemi arka-üst (eklem alanı) | Tran 2017 |
| SSN (anterior) | Supraklaviküler, omohyoid altı | Lateral→medial | Omuz eklemi; frenik tutulum daha sık | Tran 2017 |
| Aksiller sinir | Yüzüstü, kuadrangüler aralık, humerusa paralel | Kaudal→kranial | Deltoid derisi C5 + eklem | Tran 2017 |
| Klavipektoral | Klavikula üzeri, sagital | Kaudal→kranial | Klavikula ön-üst periost/kaslar (fasya) | Labandeyra 2024 |
| Stellat | Boyun C6 transvers, baş karşı tarafa | Lateral→medial, IJV ve karotis arkasından | Sempatik: baş-boyun-kol (Horner); 5 mL C4–T1 | Gofeld 2009, Narouze 2014, Bhatia 2012, Siegenthaler 2012, Samrid 2024 |
| Önkol ortası | Önkol volar, transvers | In-plane | El ve bilek C6–C8 | Lee 2008 |
| Kolda seçici | Kol orta-üst 1/3 medial, transvers | In-plane | Önkol ve el C6–C8 | Lee 2008 |
| Fasya iliaka (infrainguinal) | İnguinal ligaman altı lateral 1/3 | Lateral→medial | Ön uyluk / lateral, medial değişken (tam blok %30) | Vermeylen 2019 |
| Fasya iliaka (suprainguinal) | SİAS medial, sagital oblik | Kaudal→kranial | Ön+medial+lateral uyluk (%80), obturatora yayılım 8/10 | Vermeylen 2019 |
| Femoral | İnguinal kıvrım, arter laterali | Lateral→medial | Ön uyluk, diz önü, medial bacak L2–L4; kuadriseps | Lee 2008, Sørensen 2026 |
| Femoral üçgen | Uyluk orta-proksimal, sartorius altı | Lateral→medial | Safen L3–L4 / diz medial kadranları | Tran 2018 |
| Adduktör kanal | Uyluk distal yarı | Lateral→medial | Safen L3–L4 / diz medial | Tran 2018 |
| Safen | Distal uyluk medial, adduktör kanal distali, sartorius altı (USG çizimiyle aynı) | Lateral→medial | Medial bacak–bilek L4 | Manickam 2009 |
| Popliteal siyatik | Yüzüstü, kıvrımın 5–10 cm üstü | Lateral→medial | Diz altı arka-lateral + ayak L5–S2; medial (safen) korunur | Karmakar 2021 |
| IPACK | Yüzüstü, kondil düzeyi | Medial→lateral | Diz arka kapsülü (eklem alanı) | Govender-Davies 2024 |
| Genikülar | Diz, koronal, periost | Periosta | Diz ön kapsülü 4 kadran (eklem alanı) | Tran 2018 |
| Ayak bileği | Medial malleol arkası (+ diğer 4 sinir) | In-plane | Ayağın tamamı L4–S1 | Delbos 2019 |
| LFKS | SİAS medial-inferior, sartorius üstü | In-plane | Uyluk orta-lateral şerit / geniş değişken alan | Gupta 2017 |

### Ek kaynaklar (PubMed)

- Blanco 2013 — 10.1111/anae.12344 · Pangthipampai 2025 — 10.1016/j.jclinane.2024.111718 · Elsharkawy 2016 — 10.1111/anae.13498 · Tulgar 2023 — 10.7759/cureus.34582 · Tanaka 2024 — 10.1186/s12871-024-02878-y · Elsharkawy 2021 — 10.1093/pm/pnab296 · Tulgar 2023b — 10.1016/j.jclinane.2023.111163 · Hebbard 2009 — 10.1007/s12630-009-9110-1 · Hand 2015 — 10.1007/s12630-015-0431-y · Dam 2017 — 10.1213/ANE.0000000000001922 · Adhikary 2017 — 10.1111/anae.13647
- Renes 2009 — 10.1097/AAP.0b013e3181b49256 · Kim 2019 — 10.1097/ALN.0000000000002841 · Tran 2017 — 10.1097/AAP.0000000000000529 · Sala-Blanch 2016 — 10.1097/AAP.0000000000000393 · Labandeyra 2024 — 10.1016/j.jclinane.2024.111469 · Narouze 2014 — 10.1007/s11916-014-0424-5 · Gofeld 2009 — 10.1097/AAP.0b013e3181b494de · Bhatia 2012 — 10.1007/s12630-012-9779-4 · Siegenthaler 2012 — 10.1097/AAP.0b013e31823d40fe · Samrid 2024 — 10.1007/s00276-024-03533-4 · Narouze 2007 — PMID 17987096 · Mangalgiri 2014 — 10.1007/s12070-013-0683-1 · Vermeylen 2019 — 10.1136/rapm-2018-100092 · Sørensen 2026 — 10.1136/rapm-2025-106557 · Tran 2018 — 10.1097/AAP.0000000000000778 · Delbos 2019 — 10.1016/j.bpa.2019.05.002 · Karmakar 2021 — 10.1136/rapm-2020-101709 · Govender-Davies 2024 — 10.5115/acb.23.274 · Gupta 2017 — PMID 28853117

### Bilinen sınırlamalar

- RSB, QL2, RIB, RIFPB, TFPB, aksiller, önkol ve kol blokları için gönüllü duyu haritası bulunamadı; alan sinir anatomisine (Lee 2008 dermatomları) ve tanımlayıcı bildirimlere dayanır, metinde belirtilir.
- IPACK kaynağı yenidoğan kadavra pilot çalışmasıdır; erişkin verisi bulunduğunda güncellenmelidir.
- Epidural/spinal seviyesi doza ve pozisyona bağlıdır; şekil tipik bir örnektir.

## Tam tarama ve Orta batın (2026-12-09, ikinci geçiş)

Kullanıcı: "Çoğu blokta 3B yok, olanların bazılarında etki alanı yok; tüm bloklardan yeniden geç. Orta batın sekmesi yok mu? Kolesistektomi, apendektomi ekle."

- Tarama: tarayıcıda 31 cerrahinin her blok satırı açılıp 3B düğmesi sayıldı. Eksikler giderildi: SHP, interkostal sinir bloğu, ITP, lomber pleksus (psoas), siyatik (subgluteal), epidural ve spinal satırları, distal radius pleksus bloğu, femoral + siyatik, amputasyonda rejyonel anestezi. Artık 3B düğmesi olmayan satırlar yalnız blok olmayanlar (infiltrasyon, IV lidokain, adjuvanlar, WALANT).
- Önerilmeyen ve değerlendirilmeyen bloklarda da animasyon ve 3B açılır; öneri düzeyi etiketi değişmez.
- Etki alanı görünürlüğü: etki alanı kameraya bakmıyorsa (ör. lateralden yapılan TFPB'de öndeki T12–L1, arkadan yapılan epiduralde öndeki bant) animasyon sonunda kamera otomatik olarak alana döner (`autoEnd`).
- Telefonda eski sürüm: GitHub Pages CDN eski `app.js` verebildiği için betikler `?v=` sürümüyle yükleniyor; `KABUK_SURUMU` ile birlikte artırılır.
- Yeni bölge: "Orta batın (kolesistektomi, apendektomi)". Laparoskopik kolesistektomi hem Orta batın hem Üst batın altında listelenir (`reg2`).
- Laparoskopik apendektomi (PROSPECT özeti yok): port yeri/intraperitoneal LA önerilir (Hamill 2017 kapsam derlemesi, 10.1007/s00464-016-5274-2); TAP isteğe bağlı (Ammeter 2026 meta-analiz, 4 RCT, 10.1007/s00464-026-12683-y; düşük kesinlik); QL/ESP değerlendirilmedi. 3B kesi: umbilikus, suprapubik, sol alt kadran portları, iki taraflı dermatom.

### Yeni bloklar

| Blok | Pozisyon / prob | Etki alanı | Kaynak |
|---|---|---|---|
| SHP (intraoperatif) | Cerrahi, sakral promontoryum; prob yok | Visseral (pelvik) ağrı, alt karına yansıyan bölge | Salem 2023, 10.3390/medicina59050893 |
| İnterkostal | Lateral, kaburga açısı, sagital | Her seviyede arkadan ön orta hatta bant; paravertebral sızma | Ohgoshi 2018, 10.1186/s40981-018-0204-z |
| ITP | Yüzüstü, transvers çıkıntılar arası | PVB benzeri, daha değişken | Pangthipampai 2025 |
| Lomber pleksus (Shamrock) | Lateral, konveks, L4 | Femoral + LFKS + obturator, L1–L4; ED50 20,4 mL | Sauter 2015, 10.1097/EJA.0000000000000265 |
| Siyatik (subgluteal) | Yüzüstü, trokanter–tüberosite | Diz altı (safen hariç) + ayak; uyluk arkası değişken | He 2023, 10.1186/s12871-023-02332-5 |

## Ön yüz dermatom hizası düzeltmesi ve orta hat kesisinde iki taraflı blok (2026-12-09)

- Kullanıcı isteği: umbilikus T10 olmalı. Ön yüz sınırları (`DA`) bir bant aşağı kaydırıldı: T2 1,37 · T3 1,32 · T4 1,27 · T5 1,23 · T6 1,19 · T7 1,15 · T8 1,11 · T9 1,065 · T10 1,015 · T11 0,97 · T12 0,93 · L1 0,89. Artık meme başı T4, ksifoid T6, umbilikus T10, kasık L1 bandındadır (Lee 2008 yüzey işaretleri). Arka yüz (`DP`) değişmedi. Tüm cerrahi ve blok boyamaları bu haritayı kullanır.
- Blok bir cerrahiden açıldığında kesi orta hattaysa (sezaryen Pfannenstiel, orta hat laparotomi) karın duvarı blokları (TAP, QL1–3, TFPB, İİ/İH, ESP, EOI) iki taraflı gösterilir (`BILOK`, `bilSpec`); metne "iki tarafa da yapılır" notu eklenir. Yan kesilerde blok kesi tarafına aynalanır (önceki kural).
- Sezaryende TFPB hem ayrı satır (isteğe bağlı; Dost 2025 ve Tutar 2025 meta-analizleri) hem fasiyal plan blokları satırında 3B ile açılır; Pfannenstiel kesisi ve iki taraflı T12–L1 etkisiyle.

## Kolesistektomi ve apendektomi ayrıntılı 3B; TFPB tekniği (2026-12-11)

- Laparoskopik kolesistektomi ve apendektomi artık ayrıntılı `PROC` kaydıyla açılır (sezaryen gibi): port yerleri ve dermatomlar, organ (visseral) innervasyon ve yansıyan ağrı, miyotom; organlar 3B'de gösterilir (karaciğer + safra kesesi; çekum + apendiks).
- Port yerleri ayrı ayrı işaretlenir: kolesistektomi umbilikal (T10), epigastrik (T7), sağ subkostal ×2 (T8–T9); apendektomi umbilikal (T10), suprapubik (T12–L1), sol alt kadran (T11–T12).
- Kolesistektomide TFPB önerilmez/eklenmedi: etki alanı T12–L1, üst port yerlerine ulaşmaz; kolesistektomide TFPB çalışması bulunamadı.
- Apendektomiye TFPB isteğe bağlı eklendi: tek RCT (çocuk, cerrah eşliğinde; Caglar 2025, 10.1007/s11845-025-04088-y) ve alt karın meta-analizi (Nair 2023, 10.4103/ija.ija_43_23).
- TFPB tekniği (kullanıcı kuralı): iğne ucu transversus abdominis kasının iyice ucuna, kasın sonlanıp aponeuroza döndüğü noktaya getirilir; LA kasın bittiği yerden itibaren TA aponeurozu ile transversalis fasya arasına verilir. 2B çizim, USG görünümü, metinler ve 3B adımları buna göre güncellendi. Kadavra: transversalis fasya 0,1–0,2 mm; LA büyük olasılıkla retroperitoneal aralıktan fasyayı geçerek T12–L1'e ulaşır (Vasques 2019, 10.23736/S0375-9393.18.12479-5).
- Kamera: animasyon sonunda prob ve etki alanı birlikte görünür (yarı yol açısı; TFPB, epidural ve spinalde sabit son kamera).

## 3B atlas (Anatomy Learning benzeri yapı) – karın duvarı pilotu (2026-12-11)

Kullanıcı isteği: Anatomy Learning (anatomylearning.com) gibi katman katman diseksiyon, kas işlevi, kompartman/plan, sinir seyri ve kesitsel anatomi. Karar: telif nedeniyle onların model ve çizimleri kullanılmaz; açık lisanslı model (Z-Anatomy/BodyParts3D, CC BY-SA) yerine **kendi şematik modelimiz** geliştirilir. Pilot bölge: karın duvarı.

- Dosya: `app/atlas3d.js` (`openAtlas('abdwall', blok)`), gövde yüzeyi `anat3d.js` içindeki `surf()` ile ortak (`export` edildi). Uygulamada: karın bölgesi cerrahilerinde "3B atlas: karın duvarı katmanları, kaslar ve sinirler", TAP, RSB, TFPB, QL1–3, İİ/İH, M-TAPA ve EOI blok çizimlerinde "3B atlas: karın duvarı katmanları" düğmesi.
- Katmanlar (yüzeyden derine, ofset m): deri, yağ 0,004, dış oblik 0,009 (kas −150°…−17°, medialde aponeuroz), rektus 0,0125 (−13°…−2°, 3 tendinöz kesi), iç oblik 0,0145, transversus abdominis 0,0195 (kas −126°…−22°; arkada −126°'de kas biter, aponeuroz TLF'ye), transversalis fasya 0,0225, periton 0,0255; arkada erector spinae ve QL. Arkada katmanlar kaburgalar boyunca yukarı uzanır.
- Kas lifleri yönüyle çizilir (DO aşağı-içe, İO yukarı-içe, TA yatay, rektus dikey). Bir yapıya dokununca başlangıç, yapışma, sinir, işlev, lif yönü ve blokla ilişkisi açılır; "İşlevi göster" lifleri kasılma dalgasıyla vurgular.
- Diseksiyon kaydırıcısı katmanları sırayla kaldırır (deri bandı kesilir, baş-göğüs-pelvis bağlam olarak kalır); her katman ayrıca açılıp kapanır. Ön/yan/arka/eğik görünüm.
- Sinirler: T7–T12 interkostal/subkostal (TAP planında, lateral ve ön kutanöz dallarıyla), iliohipogastrik ve ilioinguinal (L1). Kemik işaretleri: kosta kenarı, iliak krista, SİAS, inguinal ligaman, omurga. Arterler: derin inferior epigastrik, derin sirkumfleks iliak.
- Blok planları (yeşil LA): TAP, rektus kılıf, TFPB (TA kas ucundan itibaren TA aponeurozu–TF arası), QL1–3, İİ/İH; "3B prob yerleşimini aç" ile blok animasyonuna geçilir.
- Enine kesit: kosta kenarı altı (T8), umbilikus (T10), iliak krista üstü; aynı katman verisinden SVG olarak çizilir, seçili bloğun LA planı yeşil, TAP planındaki sinirler sarı.
- Kaynaklar: Rozen 2008 (10.1002/ca.20621; sinirler TAP planında geniş bağlantı yapar, umbilikus her zaman T10, rektus T6–L1), Chin 2017 (10.1097/AAP.0000000000000545; karın duvarı blokları), Vasques 2019 (transversalis fasya); kas yapışma ve işlevleri: Gray's Anatomy for Students (standart anatomi).
- Sınırlama: eklem animasyonu karın duvarında yoktur (gövde fleksiyonu mankende gösterilmez; işlev lif vurgusu ve metinle verilir). Sonraki bölgeler: alt ekstremite (kompartmanlar, femoral/safen/siyatik seyri, diz/kalça eklem hareketi), üst ekstremite (brakiyal pleksus), göğüs duvarı.

## Orta batın cerrahileri (2026-12-11)

- Açık: açık apendektomi (sağ TAP; Niraj 2009 RCT, 10.1093/bja/aep175), umbilikal/küçük ventral herni (RSB veya infiltrasyon; Zhen 2022 meta-analiz, 10.1097/MD.0000000000030391), pankreatikoduodenektomi (yara kateteri epidurale alternatif, torasik epidural seçenek; ERAS 2019, 10.1007/s00268-020-05462-w; üst batında da listelenir).
- Kapalı: laparoskopik kolesistektomi, laparoskopik apendektomi, laparoskopik sleeve gastrektomi (iki taraflı TAP ve port yeri infiltrasyonu önerilir; PROSPECT 2025, 10.1097/EJA.0000000000002296; üst batında da listelenir).
- Açık kolesistektomi eklenmedi: güncel pratikte nadir, özgün randomize kanıt değerlendirilmedi.
- 3B: her cerrahinin kesi/port yeri ayrı (INC), anatomi notu (PX); orta hat kesilerinde dermatom ve bloklar iki taraflı (MIDP). Hepsinde "3B atlas: karın duvarı" düğmesi.
- 2026-12-11: Açık kolesistektomi (sağ subkostal/Kocher; Orta batın açık ve Üst batın): subkostal TAP ve T7–T11 interkostal blok (Swati 2020 RCT, 10.4103/aer.AER_100_20), torasik epidural ve iki taraflı ESP (Sakae 2020 RCT, 10.1016/j.bjan.2019.12.009; ESP epidurale göre daha az etkili), tek taraflı PVB (Paleczny 2009 RCT, PMID 19697826). 3B: sağ subkostal kesi, T7–T10; bloklar sağa aynalanır.

## Tam blok taraması (2026-12-11)

- 49 blok (A3B): her birinde 2B USG görünümü + etiketli çizim + iğne/LA animasyonu (CZ) ve 3B prob animasyonu (BLK) var. Eksik 2B çizimler eklendi: interkostal sinir bloğu, ITP, lomber pleksus (Shamrock), subgluteal siyatik, SHP (intraoperatif şematik; USG ile yapılmaz). EN metinleri eklendi.
- 3B: 49 bloğun tamamı tarayıcıda açılıp animasyon sonu karesi kontrol edildi (hata yok; prob, iğne, LA ve etki alanı görünür). Uzuv bloklarında son kamera dönüşü kapatıldı (prob görüşte kalır); ayak bileği kamerası mediale alındı.
- Denetim betiği mantığı: `A3B` anahtarları ↔ `CZDATA*` anahtarları eşleşmeli; her anahtar için `open('b', k)` hatasız açılmalı.

## 2026-12-11 · PASC bloğu, IPACK pozisyonu, Kaynaklar düğmesi
- **PASC (parasartoryal kompartman) bloğu** eklendi: TKA'da isteğe bağlı madde, 2B CZ çizimi (`pasc`), 3B BLK (`pasc`), USGRX eşlemesi. Teknik Pascarella 2022 (doi 10.1002/anr3.12165) tam metninden: prob SİAS–patella tabanı orta noktası, kraniale kaydırma, lateralden tek giriş; intrakanaler (≤10 mL) → subsartoryal (10 mL) → suprasartoryal (10 mL, İFKS). Kanıt düzeyi zayıf (teknik tanım, kadavra, olgu serisi, derleme).
- **IPACK pozisyonu:** literatürde iki pozisyon tanımlı — sırtüstü, kalça abdüksiyon + dış rotasyon, diz fleksiyonda ("kurbağa bacak") veya yüzüstü, diz ekstansiyonda (WFUMB Ultrasound Open 2026, doi 10.1016/j.wfumbo.2026.100111). "Yüzüstü + diz fleksiyonda + addüksiyon" tarifi kaynaklarda bulunamadı. 3B animasyonda tek bacak fleksiyonlu sırtüstü kurbağa bacak pozu kullanıldı.
- Yeni BLK seçeneği `kneeFlex: {sd, abd, hip, rot, knee}` (radyan): yalnız o taraftaki bacak döner; `camDist` kamera uzaklığını ayarlar.
- Popliteal siyatik blok yüzüstü, diz ekstansiyonda bırakıldı (standart; lateral veya sırtüstü bacak yükseltilmiş alternatifler adımlarda yazılı).
- Genikülar ve IPACK 2B çizimleri gözden geçirildi; değişiklik gerekmedi.
- Ana "Dayanak kaynaklar" listesi tek "Kaynaklar (n)" düğmesine bağlandı; tıklanınca liste yerinde aşağı açılır (aria-expanded). Blok içi kaynaklar değişmedi.

## 2026-12-11 · Kaynak listeleri katlanır
- Hiçbir yerde uzun kaynak listesi açık durmaz; ortak `.srcbtn` "Kaynaklar (n)" düğmesi (aria-expanded, ≥44 px) listeyi yerinde açar/kapatır.
- Uygulandığı yerler: cerrahi başlığındaki kaynak dizisi (`#procsrc`), her blok maddesinin kaynakları (`refs-<key>`), "Dayanak kaynaklar" paneli, kaynak/literatür panelleri (p-img, p-png, p-fib, p-crd, p-tfb, p-new, p-grk, p-orig): başlık ve açıklama paragrafı görünür kalır, gerisi düğmenin altına alınır (`foldPanel`, MutationObserver ile yeniden çizimde de korunur; 6'dan az bağlantılı panelde düğme çıkmaz).

## 2026-12-11 · Ekstremite 3B atlasları (`app/atlas-limb.js`)
- İki bölge: **alt ekstremite** (inguinal ligaman altı → ayak bileği; uyluk, diz, bacak) ve **üst ekstremite** (aksilla → bilek; kol, önkol). Sağ uzuv, anatomik pozisyon.
- Veri modeli: her yapı uzuv ekseni boyunca anahtar kesitlerle tanımlı. Kas = halka dilimi `[y, açı merkezi, yarı genişlik°, iç oran, dış oran]`; kemik/sinir/damar = çubuk `[y, açı, merkezden oran, yarıçap m]`. Açı 0 ön, +90 lateral, −90 medial, ±180 arka; oranlar kas zarfına (deri − `env`) göre. Kesitler yüklemede y'ye göre sıralanır; ±180'i geçen yollarda açılar sürekli yazılır (ör. 200, −240).
- 3B model ve enine kesit SVG'si aynı veriden çizilir (alt: 7 düzey, üst: 5 düzey). Kesitte sinir/arter etiketleri yanlara çakışmasız dizilir.
- Katmanlar: deri, yağ, derin fasya, yüzeyel kaslar, derin kaslar (diseksiyon kaydırıcısı bu sırayla soyar), sinirler, damarlar, kemik. Varsayılan: deri ve yağ kaldırılmış.
- Bilgi paneli: başlangıç, yapışma, sinir, işlev (Gray's Anatomy for Students), blokla ilişkisi; "İşlevi göster" kası vurgular.
- Blok LA yerleri: alt — fnb, fib, lfcn, ftb, pasc, acb, pop, ipack, gnb, saphen, ankle; üst — axb, uas, fam. Kaynak olarak ilgili BLK'nın `s` listesi gösterilir (anat3d.js `BLK` dışa aktarıldı); "3B prob yerleşimini aç" ilgili bloğa gider.
- Uygulamada: bu blokların figüründe "3B atlas: alt/üst ekstremite katmanları" düğmesi; `limb` ve `ue` bölgesi cerrahilerinin panelinde atlas düğmesi. sw.js çalışma zamanı önbelleğine `atlas-limb.js` eklendi.
- Kapsam dışı (henüz): kalça eklemi (PENG), gluteal bölge (subgluteal siyatik), boyun–klavikula düzeyi brakiyal pleksus (interskalen, supraklaviküler, infraklaviküler, kostoklaviküler), omuz (supraskapular, aksiller sinir).

## 2026-12-11 · Eksik atlaslar ve literatür karşılaştırması
- `atlas-limb.js`'e iki bölge eklendi: **kalça ve gluteal** (`hip`: PENG, subgluteal siyatik, suprainguinal fasya iliaka, femoral, LFKS) ve **brakiyal pleksus yolu ve omuz** (`plexus`: interskalen, supraklaviküler, kostoklaviküler, infraklaviküler, aksiller, ön/arka supraskapular, aksiller sinir).
- Pleksus atlası düzleştirilmiş yoldur (uzun eksen = köklerden aksillaya seyir; kesitte üst = yüzeyel). `open: 75` ile deri/yağ yalnız yüzeyel yarıda çizilir. Kemik ve plevra halka dilimi olarak (`g: 'bone'`, `col`) desteklenir; kemik çubuklarına kesit kısaltması (`ab`) eklendi.
- Literatür karşılaştırması `docs/ATLAS-LITERATUR.md`'de. Düzeltmeler: kostoklaviküler kord dizilimi (Sala-Blanch 2016), ayak bileğinde derin peroneal sinir arterin lateraline, safen sinir kanalda arterin anterolateraline, infrainguinal FİB metni (Vermeylen 2019), supraskapular sinir "%70" ifadesi kaldırıldı.
- anat3d.js SRC'ye eklendi: kang18, tran11, li17, dinge07, diwan22, karmak07, auyong18 (ilgili BLK `s` listelerine).

## 2026-12-11 · Bölünmüş ekran (3B + USG) ve gövde içi atlas katmanları
- Kullanıcının paylaştığı konsept videodaki "3B Anatomi & Ultrason" ekranı esas alındı; seçimleri: bölünmüş ekran + atlas katmanları blok yerinde, USG tarafında mevcut şematik çizim.
- Blok 3B görünümü (`anat3d.js`): `.a3d-sp` içinde solda 3B, sağda (dar ekranda altta) `.a3d-us` USG paneli. İçerik `window.BN_usg(key)` (app.js → `czUs(CZ[key])`). Panelin CSS animasyonları duraklatılır ve 16 sn 3B döngüsüne bağlanır: iğne T 10–12.2 sn ↔ USG 0–2.28 sn; LA T 12.4–13.9 ↔ 2.4–4.44 sn; sonra son kare. "USG" düğmesi paneli açar/kapatır.
- "Atlas katmanları" düğmesi: gövde yarı saydam (opaklık 0.28), atlas yapıları gövde içinde. Karın duvarı blokları `atlas3d.js` `buildAbdLayers()` (gövde koordinatlarında, iki taraf); ekstremite blokları `atlas-limb.js` `buildInBody(reg, sd, limbPt, segDef)`: atlas y → segment oranı (uyluk 0.41, bacak 0.405, kol 0.28, önkol 0.25 m; kalça bölgesi uyluk ekseninin yukarı uzantısı), yarıçap gövde yüzeyine ölçeklenir. Üst ve alt parçalar ilgili segment ağına bağlanır; diz/kol fleksiyonu ve pozlarla birlikte hareket eder.
- Blok → bölge haritası `LAYK` (anat3d.js). Brakiyal pleksus blokları için gövde içi katman yok (düzleştirilmiş şema); ayrı atlas açılır.

## 2026-12-11 · PASC USG animasyonu: ardışık iki iğne
- CZ verisine `seq: [[nd, la], [nd, la]]` alanı eklendi (çok noktalı bloklar için). USG animasyonunda (6 sn) 1. iğne %0–28, 1. LA %30–46, 2. iğne %50–74, 2. LA %76–90; son karede iki iğne ve iki LA alanı birlikte görünür. Şematik çizimde ikisi birden statik çizilir. 3B paneldeki USG, `seq` varsa T 10–14.2 sn boyunca doğrusal ilerler.
- PASC: 1. iğne lateralden femoral arterin lateraline (intrakanaler/subsartoryal), 2. iğne aynı girişten sartoriusun üstüne İFKS çevresine (suprasartoryal). Suprasartoryal LA alanı görünür olacak şekilde büyütüldü.

## 2026-12-11 · Gövde blokları, TFPB prob yeri, PASC
- **Gövde duvarı atlası** (`atlas3d.js`): göğüs ve sırt katmanları eklendi (latissimus, trapez, romboid, torasik erector spinae, pektoralis majör/minör, serratus anterior, interkostal kaslar, plevra, kaburgalar, T2–T7 interkostal sinirler, transvers çıkıntılar). Blok LA yerleri: esp, pvb, itp, rib, spsip, icnb, sap, pecs1, pecs2, tlip, rifpb, mtapa, eoi. Başlık "gövde duvarı (göğüs, sırt, karın)". Bu bloklarda 3B görünümde "Atlas katmanları" ve uygulamada atlas düğmesi var.
- Gövde içi katmanı olmayanlar: nöraksiyel (epidural, spinal), lomber pleksus (lpb), süperior hipogastrik pleksus (shp), stellat ganglion (sgb), servikal/brakiyal pleksus düzeyleri (ayrı pleksus atlası).
- **TFPB prob yeri** literatüre göre öne alındı: prob iliak kristanın hemen üstünde orta aksiller hatta transvers (Tan & Chin 2024, ASRA Pain Medicine News, doi 10.52211/asra050124.008); görüntü posteriora kaydırılarak TA'nın arka ucu izlenir. BLK th −115 → −97, y 1.07 → 1.055; çizgi "orta aksiller hat".
- 3B kapanışta WebGL bağlamı `forceContextLoss()` ile bırakılıyor (iOS'ta çok sayıda görünüm açıldıktan sonra yeni bağlam açılamaması riskine karşı). Dar ekranda 3B alanı büyütüldü (USG paneli ≤30vh, adım yazısı 3 satır).
- **PASC 3B**: `nd2: [ileri, derinlik]` ile ikinci iğne (T 13.2–14.4) ve ikinci LA (T 14.4–15.4).
- **PASC USG**: sartorius fasya kılıfı (yüzeyel ve derin fasya çizgileri) çizildi; LA iğne ucundan başlayıp fasya boyunca yayılır (`transform-origin` iğne ucu, yatay yayılım). Suprasartoryal LA fasya lata katlantısında ince mercek şeklinde.

## 2026-12-11 · Kalan bloklara gövde içi anatomi (`atlas3d.js` `buildDeepLayers(kind)`)
- `spine` (epidural, spinal): T2–S2 vertebra cisimleri, diskler, spinöz çıkıntılar, laminalar, transvers çıkıntılar, ligamentum flavum, epidural aralık (yağ), dura/tekal kese (S2'de biter), medulla spinalis (konus L1), kauda ekuina, spinal sinir kökleri, erector spinae.
- `lpb`: omurga + psoas majör, kuadratus lumborum, L1–L4 kökleri psoas içine, femoral sinir (psoas lateralinden), obturator sinir (medialden), LFKS.
- `shp`: omurga + aorta (L4 bifurkasyon), VCİ, ana iliak arter/venler, L5–S1 önünde süperior hipogastrik pleksus ağı, hipogastrik sinirler, sakral promontoryum.
- `neck` (sgb): C6–T1 vertebra cisimleri ve transvers çıkıntılar, longus colli, servikal sempatik zincir, stellat (C7–T1) ve orta servikal (C6) ganglion, ana karotis, İJV, vertebral arter, tiroid, trakea, özofagus (sola deviye), SKM.
- Koordinatlar gövde gövdesine göre (x + sol, z + ön); vertebra cismi z = −0.30·rz(y), kanal 3 cm arkasında. Şematik boyutlar; standart anatomi.
- Böylece A3B listesindeki tüm blokların 3B görünümünde "Atlas katmanları" vardır; yalnız brakiyal pleksus düzeyleri (isb, scb, icb, ccb, ssn, ssna, axn) gövde içi katman yerine ayrı pleksus atlasına yönlenir.

## 2026-12-11 · Derin modellerin literatür karşılaştırması ve modele uygun LA animasyonu
- Ayrıntı `docs/ATLAS-LITERATUR.md` "Gövde içi derin modeller". Düzeltmeler: dural kese S2'ye, SHP orta hattın soluna.
- `atlas3d.js` `buildSpread(kind, key, side, y)` ve `atlas-limb.js` `buildSpreadInBody(reg, sd, key, limbPt, segDef)`: 6 aşamalı LA nesneleri (derinlik testi kapalı, her zaman görünür). `anat3d.js` katmanlar açıkken aşamaları zamana göre gösterir ve genel LA küresini gizler.

## 2026-12-11 · Brakiyal pleksus blokları için gövde içi model (`buildDeepLayers('plexus')`)
- Boyun modeli (C6–T1, longus colli, karotis, İJV, tiroid, trakea, özofagus, SKM) + iki tarafta: anterior/orta skalen, frenik sinir (ASK önünde), 1. kaburga, plevra kubbesi, klavikula, subklavius, pektoralis majör/minör, korakoid, humerus başı, skapula (supraspinöz fossa), spina–akromiyon, supraspinatus, subklavyen→aksiller arter ve ven.
- Pleksus üç yol olarak: C5–C6 → üst gövde → lateral kord; C7 → orta gövde → posterior kord; C8–T1 → alt gövde → medial kord. İnterskalende kökler skalenler arasında üst üste; supraklavikülerde arterin lateralinde küme, alt gövde arter–kaburga köşesinde; kostoklavikülerde arterin lateralinde LC yüzeyel, MC onun derininde, PC en lateralde (Sala-Blanch 2016); infraklavikülerde arterin çevresinde. Supraskapular sinir (üst gövde → omohyoid altı → çentik → fossa) ve aksiller sinir (posterior kord → kuadrilateral aralık).
- LAYK: isb, scb, ccb, icb, ssn, ssna, axn → 'plexus'. LA yayılımı: isb kökler çevresi; scb küme + köşe cebi; ccb kord kümesi; icb arterin arkası; ssna omohyoid altı; ssn fossa tabanı; axn kuadrilateral aralık.
- Not: ccb/icb'de kol abdüksiyondadır; 2026-12-12'den beri aksilla distali kolla birlikte döner (aşağıdaki "pleksus kolla birlikte" bölümü).

## 2026-12-12 · Renk ve malzeme standardı

Tek kaynak: `app/anat3d.js` içindeki `PAL` (renk sözlüğü), `stdMat(renk, opaklık, ek)` (malzeme), `stdLights(sahne)` (ışık) ve `lmKind(ad)` (yüzey işaretinin dokusu). `atlas3d.js` ve `atlas-limb.js` bunları içe aktarır.

| Doku | Renk | Pürüzlülük | Not |
|---|---|---|---|
| Sinir (sempatik zincir ve ganglionlar dahil) | sarı `0xf1c40f` | 0,40 | Medulla spinalis açık sarı `0xf3e6a0` |
| Arter | kırmızı `0xc0392b` | 0,35 | Yüzey işareti etiketi kırmızı zeminli |
| Ven | mavi `0x3867c8` | 0,35 | Büyük safen ven işareti artık mavi |
| Lokal anestezik | yeşil `0x3fd07a` | 0,40 | Tek parlayan (emissive `0x0d5a2a`) doku; mavi LA venlerle karışır |
| Fasya | beyaz-gri `0xf4f4f0` | 0,50 | Aponeuroz `0xf3eee4` (0,45) |
| Bağ (ligamentum flavum, inguinal ligaman) | gri-bej `0xd9d2bd` | 0,55 | Eskiden sarıydı, sinirle karışıyordu |
| Kemik | fildişi `0xf2ead8` | 0,55 | Disk açık mavi-gri `0x9fc3d6` |
| Kas | kırmızı-kahve `0xa8413a` | 0,70 | Katmanları ayırmak için `0x8e3530`–`0xcf6b5c` arası tonlar |
| Yağ | sarımsı `0xf0cf7a` | 0,80 | Epidural yağ dahil |
| BOS / dura | açık mavi `0x6fb7e0` | 0,30 | |
| Plevra, periton | pembe `0xe7b3b3` | 0,45 | Yarı saydam |
| Cilt | `0xe7c3a6` | 0,75 | Dermatom boyaması köşe rengiyle |
| Kesi | koyu kırmızı `0xb3121f` | 0,40 | Bütün kesiler aynı renk |
| Etki alanı / hedef | camgöbeği `0x19c9e0` | – | Kalça kapsülü izdüşümü dahil |
| Yüzey hattı (aksiller hatlar, orta hat, T4 hedef hattı) | açık camgöbeği `0x9fe0ea` | 0,45 | |
| Kemik ve bağ yüzey işaretleri | fildişi-beyaz `0xfffaf0` | 0,45 | Hafif parlama ile cilt üzerinde seçilir |

- Yüzey işaretinin rengi adından gelir (`lmKind`): "arter" kırmızı, "ven" mavi, "sinir/genikülar" sarı, Sartorius/SKM/Pektoralis kas rengi, "ligaman" bağ rengi, umbilikus/aksilla/kıvrım/hat yüzey rengi, diğerleri kemik işareti. `BLK` verisinde renk (`c`) ya da `red` yazmak gerekmez.
- Organlar kendi doğal tonlarında kalır; mesane sarı değil soluk pembe `0xe0b4a8` (sarı sinirle karışmasın).
- Masa, prob ve iğne araç rengindedir, sözlüğün dışındadır.
- 2B: eskiz çizimlerinde sinir sarı petek deseni (`#pnv`), LA yeşil `#2ECC40`; tema değişkeni `--t-la` açık temada `#27AE60`, koyu temada `#3FD07A`. USG şeması gri tonlu kalır (gerçek görüntüye benzesin diye; LA anekoik siyah).

## 2026-12-12 · Karın blokları: 3B prob yerleşimi 2B karın görseliyle eşitlendi

Kullanıcının onayladığı karın bölgesi görseli (katmanlı anatomi, literatüre göre düzeltilmiş prob yerleri) 3B animasyona uyarlandı.

- **İİ/İH:** Prob artık transvers değil, uzun ekseni SİAS–umbilikus hattı boyuncadır (Willschke 2005, Eichenberger 2006); SİAS'in yaklaşık 2 cm medialinde. Yeni eksen türü `ax: 'line', axTo: [y, th]`: uzun eksen prob yerinden verilen yüzey noktasına giden hat boyuncadır. İğne medialden laterale (SİAS'a doğru).
- **Rektus kılıf:** Prob orta hattın 10° lateraline, rektus kasının üzerine alındı (önceden 22°, rektusun lateral kenarının dışındaydı). İğne lateralden mediale.
- **TAP:** Atlas katmanlarındaki LA alanı prob seviyesine (kosta kenarı ile iliak krista ortası) taşındı; önceden probun yaklaşık 5 cm altındaydı.
- Değişmeyenler: M-TAPA (10. kosta kıkırdağı, sagital), RIFPB (7.–8. kıkırdak, parasagital), EOI (6. kaburga, ön aksiller hat–midklaviküler hat arası) 2B ile aynı yerdedir.

## 2026-12-12 · Alt ekstremite 2B görsel ↔ 3B ↔ USG uyumu
- **PASC** 3B prob yeri uyluk 0.45 → 0.30: teknikte prob femoral üçgen apeksinden kraniale kaydırılır, bu yüzden FTB'nin (0.42) proksimalinde olmalı (Pascarella 2022). atlas-limb LA aralıkları buna göre: FTB diz üstü 0.23–0.27 m, PASC 0.26–0.30 m; femoral üçgen kesit seviyesi 0.31 → 0.27.
- atlas-limb safen BL'si distal uyluğa (0.08–0.13 m, sartorius altı) taşındı; tibia ve büyük safen ven açıklamalarındaki "diz altı safen blok" ifadesi kaldırıldı.
- **Safen** 3B blok diz altından distal uyluğa taşındı (uyluk 0.76, sartorius altı, inen genikülar arter yanı, iğne lateral→medial). Uygulamadaki USG çizimi ve metin zaten distal uyluk yaklaşımını gösteriyordu. Kaynak Manickam 2009 (doi 10.1097/AAP.0b013e3181bfbf84; sinir dizin ~12.7 cm proksimalinde, sartorius altında).
- Diğer 11 alt ekstremite bloğunda USG iğne yönü ile 3B adımları uyumlu bulundu.
- 3B Kaynaklar kutusu bilgi panelinin en üstünde açılır (önceden metnin sonunda açılıyor ve görünmüyordu).

## 2026-12-12 · Göğüs 2B görsel ↔ 3B ↔ USG uyumu
Prob yükseklikleri gövde kaburga modeline göre (`y = 1.45 − (n−2)·0.034 − 0.065·(180−|th|)/168`) hedef kaburgaya oturtuldu.
- **PECS I:** y 1.375 → 1.36 (3. kaburga, klavikula altı); "3. kaburga" işareti 1.362.
- **PECS II:** ikinci prob yeri (`slide`) y 1.30 → 1.335, th 62 (4. kaburga, ön aksiller hat); işaret aynı yere. Atlas LA aralığı th 46–68, y 1.30–1.36 (pektoralis minör ile serratus arası).
- **SAP:** y 1.27 → 1.31 (5. kaburga, orta aksiller hat; Blanco 2013). Atlas LA y 1.27–1.35.
- **İKSB:** th −140 → −158, y 1.29: kaburga açısı, orta hattın 5–7 cm lateralı, erektör spinanın lateral kenarı (Ohgoshi 2018). Atlas LA th −163…−153.
- İğne yönleri USG çizimleriyle aynı: PECS medialden laterale, SAP kranialden kaudale (`nd: 1`), İKSB kaudalden kraniale (`nd: -1`).

## 2026-12-12 · Üst ekstremite 2B görsel ↔ 3B ↔ USG uyumu

- `nd` kuralı (axisFor): iğne `p + ax*nd*0.11` noktasından başlar, yani `nd +1` iğnenin eksenin + ucundan geldiği anlamına gelir. `tr`: + uç ön orta hatta (gövde önünde mediale); `sag`: + uç kraniyal; `long`: + uç distal; `cross` = n × a.
- İğne yönleri 2B görsel, literatür ve USG çizimiyle eşlendi: scb −1 (lateralden mediale), icb +1 (kraniyalden), ccb −1, axb −1 (biseps tarafı), ssn −1 ve ssna −1 (medialden laterale), axn +1 (kaudalden kraniyale), fam −1 (radyal taraftan), uas +1 (medialden; USG ile aynı).
- Adımlar: scb'de önce köşe cebi, sonra küme içi; ccb'de yaklaşık 20 mL; uas'ta median/ulnar kolun orta–üst, radyal/MC orta–alt 1/3'te (Zhu 2018).
- Kaynaklar: `gili19` (axb), `zhu18` (uas), `bao18` (fam) eklendi; doğrulanamayan `diwan22` çıkarıldı (icb artık tran17 + dinge07).
- USG düzeltmesi: posterior suprascapular (ssn) statik ve animasyonlu çizimde iğne artık soldan (medial) giriyor; TR/EN açıklama "medialden laterale" olarak güncellendi.

## 2026-12-12 · Sırt / nöroaksiyel 2B görsel ↔ 3B ↔ USG uyumu
- 3B iğne yönleri 2B görselle aynı bulundu: spinal ve epidural kaudalden (`sag`, `nd −1`); ESP, PVB, İTP, RIB kraniyalden kaudale (`nd +1`); SPSIP kaudalden kraniyale (`nd −1`); TLIP lateralden (`tr`, `nd +1`); lomber pleksus (Shamrock) posteriordan (`tr`, `nd −1`).
- **USG spinal / epidural:** iğne artık sağdan (kaudal) giriyor (`nd:[292,30,…]`); önceden kraniyal taraftan giriyordu. Açıklamalara "kaudalden, sefale açılanarak" eklendi (TR/EN).
- **USG PVB:** transvers interkostal görünüm parasagitale çevrildi (o:KR, iğne kraniyalden, LA SKTL ile plevra arasında, plevra aşağı itiliyor); başlık, açıklama ve EN metni güncellendi. 2B ve 3B'deki parasagital yaklaşımla aynı (Krediet 2015).
- Kaynaklar: `broad00` ve `chin11` (spinal), `karmak09` ve `chin11r` (epidural), `krediet15` (PVB), `ahisk17` (TLIP), `strid17` (lomber pleksus) eklendi.
- Eski `USGS` sözlüğündeki spinal/epidural/PVB girdileri yalnızca yedek; `CZ` verisi öncelikli olduğu için değiştirilmedi.
- **Kaynaklar düğmesi (telefon):** USG çizimi eklenince dar ekranda 3B + USG alanı 70vh'yi kaplıyor, bilgi paneli neredeyse sıfır yüksekliğe sıkışıyordu; Kaynaklar kutusu açılsa da görünmüyordu. 700 px altında artık tüm katman kayar, bilgi paneli en az 45vh, düğmeye basınca kutu görünür alana kaydırılır.
## 2026-12-12 · Boyun (stellat) 2B görsel ↔ 3B ↔ USG uyumu
- **Stellat ganglion** C7–T1 düzeyine, 1. kosta boynunun önüne taşındı (`buildDeepLayers('neck')`); sempatik zincir longus colli üzerinde C6'dan ganglionuna iner (Samrid 2024, Gofeld 2009).
- **Vertebral arter** C7'de ganglionun önünden geçip C6 transvers foramenine girer (Narouze 2007).
- **Tiroid** lob yüksekliği düzeltildi, isthmus 2.–4. trakeal halka düzeyine eklendi (Mangalgiri 2014). C6 kesitinde tiroid karotisin medial ve yüzeyinde.
- Yalnızca `neck` modeline: 1. kosta, subklavyen arter ve yarı saydam plevra kubbesi (ganglionun altında ve önünde).
- `sgb` adımları (TR/EN) yeniden yazıldı: baş karşı tarafa, Doppler ile vertebral ve inferior tiroid arterleri, iğne IJV ve karotisin arkasından, 5 mL LA C4–T1 yayılır. Kaynaklar: `gofeld09`, `narouze14`, `bhatia12` (C6'da özofagus %50 trakea lateralinde), `siegent12`, `samrid24`.
- USG `CZ.sgb` zaten tiroidi medial-yüzeyel, karotisi lateralde gösteriyordu; değişmedi.

## 2026-12-12 · Nöraksiyel (spinal, epidural) prob–iğne konumu literatürle düzeltildi (dal `noraksiyel-iğne`)
- Kaynaklar: Karmakar 2009 (10.1093/bja/aep079; gerçek zamanlı paramedian epidural, iğne in-plane, salinle direnç kaybı), Conroy 2013 (10.1155/2013/525818; konveks prob paramedian sagital, 10–15° mediale eğik; iğne probun kaudal ucundan in-plane, interlaminar aralığa; cilt girişi prob izinin dışında), Chin 2011 (10.1097/ALN.0b013e31821a8ad4; rutinde ön tarama + işaretleme, gerçek zamanlı değil).
- Yön (kaudal → sefale, paramedian, hafif mediale) zaten doğruydu. Düzeltilenler:
  - 2B/USG: iğne çizgisi kaudal lamina köşesini kesiyordu; giriş noktası mediale alındı (spinal `nd:[226,30,139,160]`, epidural `nd:[237,30,152,134]`), çizgi laminanın üstünden geçer.
  - 3B: uç 1,8 cm derinde, kas içinde ve ~33° yatıktı. `spec.nt = [uç y, z ofseti, cilt giriş y]` eklendi: spinal uç L3–4'te BOS içinde (y 1.0933), epidural uç L2–3'te ligamentum flavum/epidural aralıkta (y 1.1218); açı ~50° ve ~44°, lamina ve spinöz çıkıntılara çarpmaz.
  - Metinler: "gerçek zamanlı değil" ifadesi 3B ile çelişiyordu; artık iki yöntem ayrı anlatılır (rutinde ön tarama; gerçek zamanlı yöntemde iğne probun kaudal ucundan in-plane). Prob eğimi (10–15° mediale) eklendi. EN çevirileri eklendi.

## 2026-12-12 · Atlas açılmama ve katman uyumu denetimi
- Gövde duvarı atlası (20 blok) açılmıyordu: `fibLines` `abdLayers` içinde tanımlı, `buildAtlas` içinde kullanılıyordu. Artık `abdLayers` döndürüyor.
- Prob animasyonunda "Atlas katmanları": diz ve dirsekte üst ve alt parçalar arasındaki boşluk en çok 0,3 cm (17 ekstremite bloğu). Gövde, kalça, omurga ve boyun katmanlarında gövde dışına taşan parça yok.
- Pleksus katmanında skapula (supraspinöz fossa) ters açıyla döndürülmüştü; lateral ucu arkaya kıvrılıp omuzdan 4,4 cm dışarı taşıyordu. Dönüş yönü düzeltildi (lateral uç öne, toraks eğimine uyar), fossa 2 cm öne alındı, supraspinatus fossanın arkasına kondu; SSN yayılımı ve supraskapular sinir fossa tabanına çekildi. Taşma 1,2 %'den 0,4 %'e indi.
- Bilinen sınır (2026-12-12'de giderildi): ccb ve icb'de kol kaldırılmışken pleksus katmanı kola eşlik etmiyordu.

## 2026-12-12 · ccb/icb: pleksus kolla birlikte
- `atlas3d.js` `armWarp(v, arm, nv)`: `anat3d.js` kolu kaldırdığında (spec.armUp, armFlex yok) pleksus katmanı ve LA yayılımı aynı omuz pivotu çevresinde (x 0,19·s, y 1,43; rotation.z 1,45·s) döner. Ağırlık yumuşak geçişlidir: korakoid düzeyinde (|x| ≤ 0,165) 0, humerus başı ve aksillada (|x| ≥ 0,19) 1. Böylece aksiller arter, ven, kordların distal ucu, humerus başı ve pektoral kasların lateral uçları kolla gider; kostoklaviküler kordlar ve korakoid yerinde kalır.
- Sinir, arter, ven ve LA infraklaviküler düzeyde (|x| 0,11→0,15) 7 mm yüzeyelleşir: 90° abdüksiyonda arter–cilt mesafesi 32'den 25 mm'ye iner, korakoid ve plevraya göre konumu değişmez (Ruíz 2009, 10.1213/ane.0b013e31818c94da); pleksus cilde yaklaşır, plevradan uzaklaşır (Wang 2007, Acta Anaesthesiol Taiwan, PMID 17424754). Klavikula sefalade yer değiştirir ve kostoklaviküler aralık daralır (Zaragoza-Lemus 2015, 10.1016/j.circir.2015.04.018; LaBan 2011, 10.1097/PHM.0b013e31821a70ff); klavikula modeli bu turda değişmedi.
- `buildDeepLayers(kind, arm)` ve `buildSpread(kind, key, side, yc0, arm)` isteğe bağlı `arm = { s: armUp }` alır; yalnız kolu kalkık taraf etkilenir. isb, scb, ssn, ssna, axn değişmez.
- Sayısal denetim: icb LA (-0,150; 1,396; 0,024→0,031), kord ucu (-0,19; 1,378)→(-0,242; 1,424), humerus başı (-0,200; 1,429); korakoid, ccb LA ve karşı taraf değişmedi.

- İğne denetimi (`tools/igne-sinir-3b.mjs`): kol kalkınca sinirler 7 mm yüzeyelleştiği için icb'de 1,8 cm derinde biten iğne bir kordun içinden geçiyordu. `spec.tdp` (uç derinliği, varsayılan 0,018 m) eklendi; icb'de 0,024 m: iğne kordların arasından geçer, ucu arterin hemen yanında durur. (Sonra yerini `tg` aldı: aşağıdaki "iğne ucu LA hedefinde" bölümü.)

## 2026-12-12 · Pleksus blokları: iğne ucu LA hedefinde
- Sorun: iğne ucu sabit derinlikte (1,8 cm; icb'de 2,4 cm) bitiyordu, atlas katmanındaki LA yayılım merkezine (2,2–4,2 cm) ulaşmıyordu. Uç yalnızca uzatılırsa scb, ccb ve icb'de iğne bir trunkus ya da kordun içinden geçiyordu.
- `anat3d.js` yeni alanlar: `rot` (prob normal etrafında döner, °), `tg` (uç hedefi, gövde koordinatı), `ent` (iğne girişinin prob ekseni boyunca uzaklığı, varsayılan 0,11 m). `tg` varsa prob, hedefi tarama düzlemine alacak kadar eğilir ve uç hedefte durur; `tdp` kullanılmaz.
- scb: prob supraklaviküler fossada klavikulaya paralel (`rot -20`: lateral ucu yukarıda, klavikulanın seyri), ~8° kaudale eğik; uç köşe cebinde (arter–1. kaburga birleşimi, alt trunkusun altında; Tran 2011). İğne lateralden, ~30°.
- ccb: prob konumu aynı, ~5° kraniale eğik (Li 2017); uç üç kordun ortasında. İğne lateralden, ~43°.
- icb: prob korakoidin medialinde parasagital, ~25° eğimle demet arkaya (AP) bakar; model yüzeyi bu düzeyde lateral eğimli olduğu için eğim gerekir. Uç arterin arkasında (saat 6; Dingemans 2007), iğne kranialden ~26°, lateral kord ile arter arasından geçer.
- ssna (yeni kemik denetimi klavikulaya değdiğini gösterdi): prob supraklaviküler fossanın lateraline (th -67), uç supraskapular sinirin yanında LA merkezinde.
- Atlas LA merkezleri uçla eşlendi: scb köşe cebi (-0,079; 1,447; 0,025), icb (-0,150; 1,396; 0,023, kol kalkınca 0,030).
- Denetim (`tools/igne-sinir-3b.mjs`): sinir, arter, ven ve kemik tüpleri, plevra kubbesi; `tg` olan bloklarda uç LA merkezine ≤ 3 mm. 7/7 tamam; en yakın geçiş: sinir 1,1–1,8 mm, arter 0,9 mm (icb).
- Kalan: ssn (arka yaklaşım) ve axn sonraki bölümde çözüldü.

## 2026-12-12 · Arka supraskapular (ssn) ve aksiller sinir (axn): uç LA hedefinde

- Sorun: iki blokta da uç sabit derinlikte bitiyordu, LA merkezine 3–4 cm uzaktı. ssn'de iğne skapula plağının içinden geçiyordu; pleksus katmanında supraspinöz fossa tabanı ciltten 1 cm'den yüzeyeldi ve supraskapular sinir fossa tabanından 8 mm yukarıda kas içinde duruyordu. axn'de anlatımda geçen posterior sirkumfleks humeral arter (PCHA) modelde yoktu.
- Anatomi (atlas3d.js, pleksus katmanı):
  - Skapula plağı kendi normali boyunca 1,5 cm derine alındı (merkez -0.105, 1.43, -0.048); spina skapula yerinde bırakıldı, böylece spina subkutan bir sırt, fossa tabanı ciltten ~1,8 cm derinde (Harmon 2007; Tran 2017). Supraspinatus fossayı dolduracak şekilde kalınlaştırıldı.
  - Supraskapular sinir: üst kenardaki çentikten fossa tabanına iner, tabanda (plak yüzeyinin 1,8 mm üstünde) spinoglenoid çentiğe, oradan infraspinöz fossaya gider.
  - PCHA aksiller sinirin 5 mm kaudalinde, ona paralel eklendi (Rothe 2014).
  - LA: ssn'de fossa tabanında sinir boyunca üç küçük birikim (çentik ile spinoglenoid çentik arası); axn'de sinir ile arterin arasında, ikisini saran tek birikim.
- Prob ve iğne (anat3d.js):
  - ssn: y 1.446, th -131, rot 20 (prob spina skapulaya paralel, sapma ~3°), giriş medialden (nd -1), ent 0.12; uç fossa tabanında sinirin 2,5 mm yanında, iğnenin cilde açısı ~30°, derinlik 1,8 cm.
  - axn: kolda uzun eksende (sagital), at ['l','arm',-1,0.16,207.5], kaudalden kraniale (nd 1), ent 0.12; prob eğimi ~6°, uç sinir ile PCHA arasında (sinire 2,9 mm, artere 4,3 mm), açı ~30°, derinlik 1,7 cm.
- Denetim: tools/igne-sinir-3b.mjs artık kemik küre ve plakları da (humerus başı, korakoid, skapula) sayıyor; eski ssn yolunu skapula plağının içinden geçtiği için yakaladı. Yeni yollarla 7/7 tamam, en yakın yapıya en az 1 mm boşluk.
- Kalan sınır: pleksus katmanında humerus gövdesi ve deltoid yok; aksiller sinir humerus boynundan ~1,7 cm geride duruyor (gerçekte kemiğe yakın).


## 2026-12-13 · Tüm bloklarda uç LA hedefinde; gövde plan bloklarında 3B yayılım evrelere göre (dal `bloklar-3b-tamam`)

- Gövde plan blokları (atlas3d.js):
  - 3B yayılım (atlas katmanları açıkken 6 evre) docs/YAYILIM-KURALLARI.md "Blok blok kurallar" evre tablosuna (EVRE) göre çizilir. 1. evre segmentleri enjeksiyon düzeyinde (spec.y) merkezlenir, diğer segmentler dizindeki sıraya göre yerel segment yüksekliği (anat3d segBand, T4–T11 ortalaması) kadar kaydırılır. Bant BLOCKS[k].off derinliğinde, th aralığında; 1–2. evrede çekirdek, 4. evreden sonra 3. evre segmentleri de.
  - Periton ve transversalis fasya arkada (th < -118) derinleşir (post 0,018 m, -140'ta tam): QL artık periton yüzeyinin derininde kalmıyor; QL1 hedefi periton önünde.
  - BLOCKS: pvb off 0,031 (plevranın 2 mm yüzeyelinde), itp off 0,028 (PVB'nin arkasında).
- Gövde plan bloklarında prob ve uç (anat3d.js): her blokta `tg` = evre merkezi (atlas3d `evreCenter(k, side, y)`, plan derinliğinde, BLOCKS th aralığının ortası). Sagital problarda th BLOCKS ortasına çekildi. Ayarlar: rsb y 1,045 (epigastrik arterden uzak), ql2 th -141 (iğne peritonun arkasından), ql1 tg eklendi.
- Uzuv blokları (hip, leg, arm):
  - Yeni alan `tgL`: uç hedefi segment dinlenme uzayında (atlas-limb `laCenterInBody`, LA sektörünün merkezi). anat3d, atlas katmanının bağlandığı segment matrisiyle pozlar; 4. öğe `'lo'` ise alt segment (önkol, bacak: fam, ankle). Sinir çevresi bloklarda merkez sinirin kendisi olduğundan uç, merkezden proba doğru sinirin ve kemiğin dışına (0–6,5 mm) çekildi.
  - Prob düzeyi LA sektörünün düzeyine taşındı (uzun eksende segment oranı tt ya da y): sci 0,061, axb 0,036, fam 0,48, uas 0,393, fib 0,049, fnb -0,024, ftb 0,39, pasc 0,317, acb 0,573, saphen 0,744, pop 0,683, ipack 0,878, gnb 0,835, ankle 0,815, lfcn -0,122; peng y 0,937. sifib prob yerinde (y 0,945), iğne kraniale ilerler.
  - `mirrorSpec` artık `tg` ve `tgL`'yi de aynalar (karşı taraf kesisinde uç doğru tarafta).
- Denetim:
  - `node tools/igne-3b-govde.mjs`: gövde katmanları (abd, spine, lpb, shp, neck); sinir, arter, ven, kemik tüpleri, kemik cisimleri, plevra/periton yüzeyi; plan bloklarında uç evre merkezine ≤ 3 mm. 26/26 tamam (sgb dahil, `at` desteklenir).
  - `node tools/igne-3b-uzuv.mjs`: uzuv katmanları (atlas-limb buildInBody); sinir, arter, ven tüpleri, kemik çubukları; uç LA yayılımının içinde ve bir LA merkezine ≤ 8 mm. 17/17 tamam. Pozlu segmentlerde (kol kalkık, ipack diz fleksiyonda) iğne ve katman aynı matrisle pozlandığı için denetim dinlenme uzayında yapılır.
  - `node tools/igne-sinir-3b.mjs` 7/7, `node tools/plan-yayilim-kontrol.js` 27/27.
- Kalan sınır: peng ve sifib probu gövde yüzeyinde (y/th); kalça katmanı uyluk matrisiyle bağlı, denetim sırtüstü düz bacakta birim dönüşüm varsayar.

- Karın plan bloklarında (EVRE tablosundaki bloklar) evreli 3B yayılım artık katmanlar kapalıyken de animasyonda gösterilir; eski yassı LA diski bu bloklarda çizilmez (`S.sprPre`). Katmanlar açılınca aynı yayılım kullanılır, ikinci kopya kurulmaz.
- 2026-12-13 (v98): Evreli/aşamalı 3B yayılım artık tüm bloklarda (karın, nöraksiyel, pleksus, boyun, LPB, SHP, uzuv) blok açılınca kurulur ve katmanlar kapalıyken de animasyonda gösterilir; eski yassı LA diski yalnız yayılım tanımı olmayan bloklarda kalır. Atlas katmanları düğmesi yalnız kas/sinir/damar/kemik katmanlarını açıp kapatır, yayılımın ikinci kopyasını kurmaz.

## 2026-12-13 · Atlas görünümü (örnek: gövde duvarı atlası)

Kullanıcı isteği: 3B görselleri klasik tıp atlası görünümüne taşımak. Modül: `app/atlas-style.js` (`setAtlasLook`, `leaderLayout`, `ATLAS_CSS`).

- Renkler değişmez; `PAL` aynen kullanılır (sinir sarı, arter kırmızı, ven mavi, LA yeşil).
- Zemin kâğıt rengi `0xf5efe2`; ışık soldan-üstten (atlas geleneği), ACES ton eşleme, pozlama 1,1.
- Mürekkep çizgi `0x2a1c14`: tüp (sinir, damar), küre ve deride ince ters yüz kabuk; kesilmiş kas/fasya yamalarında serbest kenar ve 32° üstü kıvrım çizgisi. LA ve LA grubu çizgisiz kalır.
- Etiketler iki yan sütunda, serif yazı, kılavuz çizgisi ve uç noktasıyla; çakışma dikey aralıkla (18 px) açılır.
- Araç çubuğunda "Atlas görünümü" düğmesiyle eski görünüme dönülür; tercih `localStorage` `bn-atlas` anahtarında tüm pencereler için saklanır (varsayılan açık).
- v99 (kullanıcı onayı 2026-12-13): blok pencereleri (anat3d.js; deri, LA, etki alanı ve saydam katmanlar kontursuz, etiketler yerinde ama kutusuz), gövde duvarı atlası (atlas3d.js) ve ekstremite atlası (atlas-limb.js; etiketler yan sütunda). PIP yakın görünüm koyu zeminde kalır.

- v100 (2026-12-13): Blok penceresinde "Atlas katmanları" ile sonradan yüklenen derin katmanlar da konturlanır (`inkAdd` in atlas-style.js); prob yakın görünümü (PIP) atlas açıkken kâğıt zeminle çizilir, çerçeve kahverengi. LA yayılımları konturlanmaz.

## 2026-12-21 · Sanal prob denemesi: femoral sinir bloğu (dal `sanal-prob-femoral`, yayında değil)
- Kod `app/sanal-prob.js` (`open('fnb')`), deneme sayfası `app/sanal-prob-onizleme.html`. Uygulamaya düğme bağlanmadı; mevcut prob animasyonu, PIP ve evreli LA yayılımı değişmedi.
- Model: `anat/ing` kasık paketi. Paket deri içermediği için deri yüzeyi yapıların ön zarfından türetilir (≈1 cm ciltaltı).
- Kullanıcı probu kaydırır (sürükle / ok tuşları), döndürür (Q/E, kaydırıcı) ve eğer (W/S, kaydırıcı). Prob düzleminde modelden canlı kesit ultrason görünümünde çizilir: kas çizgili, damar anekoik + arka güçlenme, kemik parlak + gölge, sinir bal peteği, fasya lata ve fasya iliaka çizgisi. Ekran solu lateral; işaret noktası lateral uçta.
- Uzman pozu: inguinal kıvrım, inguinal ligamentin hemen distali, transvers (kıvrıma paralel), sap deriye dik ya da hafif kranial (+8°); görüntüde lateralden mediale sinir, arter, ven. Tolerans ±12 mm, döndürme ±20°, eğim ±15°; toleransın 1,8 katı içinde bırakılan prob uzman pozuna yumuşakça yakalanır. Telefonda parmak varsayılan olarak probu kaydırır ("Parmak: kamera" ile çevirme), yön tuşları basılı tutunca sürer, "Uzman pozuna götür" düğmesi var. Pozda görüntü gerçek kareye (`usg-fnb.jpg`) yumuşak geçer; sinir ve arter işaretleri kareye ölçek/kaydırma ile hizalanır. Uzaklaşınca kesite döner. Uzman pozunda "İğne ve LA": düzlem içi lateralden mediale iğne, LA 3 evrede (test dozu → kaldırma → çevreleme), geniş yayılım.
- Kaynak: NYSORA, Ultrasound-guided femoral nerve block (prob transvers kıvrımda, sinir 2–4 cm, hafif kranial/kaudal eğme siniri belirginleştirir, derin femoral arter ayrılmadan proksimal, iğne düzlem içi lateral→medial); Ogami 2017 Clin Anat 30:413, 10.1002/ca.22852 (lateral→medial düzlem içi standart, distal sınır ilk femoral arter dalı); Marhofer 1997 Anesth Analg 85:854, 10.1097/00000539-199710000-00026.
- Model sınırlaması: paketin şematik femoral sinir yolu −25 mm düzeyinde pektineus üstüne düşüyor; uzman düzeyi bu yüzden +3 mm'ye (sinir psoas üzerinde) alındı. Kesitte sinir iliopsoasa ≤7 mm uzaktaysa kas yüzüne oturtulur.
- 2026-12-21 (kullanıcı): LA femoral artere taşmaz. Gerçek karede LA'nın medial kenarı arter duvarının lateralinde sabit, yayılım laterale açılır, arter lümeni kırpılır; 3B'de LA'nın medial kenarı arterin lateral duvarından 2 mm uzakta kalır. Yaklaşmak yeterlidir: toleransın 1,8 katı içinde gerçek kare görünür ve iğne/LA kendiliğinden oynar; yakınlık %50'yi geçince prob kendiliğinden uzman pozuna oturur (%35'in altına uzaklaşana dek yeniden çekilmez). Yakınlık yüzdesi kesit penceresinde ve çubukta gösterilir.
