# BlokNavi – sanal prob kuralları (SANALPROB.md)

Sanal prob ve 3B animasyonlardaki prob yerleşimi için prob, lokal anestezik (LA) ve anatomi kurallarının tek kaynağı bu dosyadır (Sln, 24 Ara 2026: "Sanalprob md dosyası oluşturalım ve prob ve lokal anestezik ve anatomi kurallarını burada toplayalım."). Başka dosyada bu kurallar yazılmaz, yalnız buraya işaret bırakılır. Yeni oturum buradan başlar.

## 1. Prob kuralları
- Prob gerçek blokta olduğu gibi konur (3B animasyonlarda da): tarama yüzü deriye tam oturur (lineer düz, konveks kavisli, `cvx: 1`), sap deriye 90°; uzun eksen kesit düzlemini (transvers/sagital/oblik) gösterir.
- İğne yönü bloğun tanımlayıcı kaynağına göredir (ör. PENG lateralden mediale); QL ve PENG'de hasta ve prob pozisyonu açıkça anlaşılır.
- Prob yeri ve açısı her blokta en az iki literatür kaynağıyla doğrulanır; kaynak bu dosyaya yazılır.
- Yaklaşmak yeterli (Sln: "uzman pozuna yaklaşmak yeterli olmalı"): tolerans × 1,8 içinde gerçek USG karesi görünür, iğne ve LA kendiliğinden oynar; uzaklaşınca modelden kesite dönülür.
- Otomatik oturma (Sln: "%50 üzeri yaklaşınca prob otomatik uzman pozunu almalı"): yakınlık %50'yi geçince prob uzman pozuna oturur, bırakmayı beklemez; %35'in altına uzaklaşınca kilit açılır. Yakınlık yüzdesi ekranda görünür.
- Döndürme ve eğme elle yapılır (Sln, 25 Ara 2026: "Döndür butonu çalışmıyor"): ⟲/⟳ Döndür, eğme düğmeleri, kaydırıcılar ve Q/E/W/S tuşları probu uzman pozuna geri çektirmez (`S.hold`); kullanıcı yakınlığı %35'in altına düşürünce ya da probu kaydırınca otomatik oturma yeniden açılır. Döndür adımı 5°. Önceki hata: her basıştan sonra prob uzman pozuna geri oturuyordu.
- Ekranı döndür (Sln, 25 Ara 2026: "Döndürlerden biri düz anatomiyi arka anatomiye döndürsün", "Ekranı döndürsün yani", "Bunu da yapıp Sanalprob md dosyasına yerleştir"): prob tuşlarının altında "⟲ Ekranı döndür: arkadan göster" düğmesi 3B görünümü 180° çevirir (önden ↔ arkadan), yumuşak geçişle; prob, kesit ve USG değişmez. Düğme etiketi bir sonraki yönü söyler; "Blok pozisyonu / Anatomik pozisyon" değişince görünüm önden başlar. Prob döndürme (⟲/⟳ Döndür) ayrı kalır, çünkü uzman pozu için gereklidir.
- Prob hareket edince anatomi bozulmaz (Sln, 24 Ara 2026: "Prob hareket ettiğinde arkadaki görüntü siyah renk alıyor"): 3B kesit bütün yarı vücudu silmez, yalnız probun çevresinde küçük bir pencere açar (uzun eksende ±2,6 cm, görüntü derinliği + 1 cm, düzlemin önünde 5 cm; `clipIntersection`).
- Telefon: başlık iki satıra kırılır, "Blok" seçici başlığın altında tam genişlikte görünür (Sln, 24 Ara 2026: "Sadece femoral blok görünüyor"). USG paneli 3B'nin hemen altında; parmak varsayılan olarak probu kaydırır ("Parmak: kamera" ile çevirme); yön tuşları anatomik adlı ve basılı tutunca sürer; "Uzman pozuna götür" var.

## 2. Lokal anestezik kuralları
- LA arter, ven ve kas içine yayılmaz (Sln: "Lokal anestezik arter içine yayılmamalı"; 24 Ara 2026: "Lokal anestezik arter ven ve kas içine yayılmayacak"). Bütün bloklarda:
  - Gerçek karede `art` listesindeki arter ve ven lümenleri kırpılır (karede görünen her damar listeye girer).
  - Gerçek karede LA plan boyunca uzar ama kalınlığı çizilen `ry`'yi hiç aşmaz (kas içine kabarmaz); kompartmanı ölçülmüş blokta `laIn` ayrıca kırpar.
  - 3B'de LA elipsoidi damar duvarını kesmez (Sln, 24 Ara 2026: "Lokal anestezik hala arter ven içine giriyor", "Pecs2 yi tekrar kontrol et"). Denetim LA ağının kendi eksenlerinde yapılır (L uzun eksen, E düzlem normali, D derinlik); damar yüzeyi ≤0,8 mm aralıkla örneklenir, böylece ince tabaka köşeler arasından damarı kesemez. Çakışan eksende daraltılır.
  - LA merkezi düzlem içinde ±15 mm kaydırılarak damar ve kas dışında kalan en geniş yayılım seçilir; iğne ucu LA'nın içinde kalır. Kas için yalnız fasya düzlemine dik kalınlık 1 mm'ye kadar incelir (`laThin`, varsayılan D; interskalende L). Hesap animasyon başında bir kez yapılır.
  - PECS II: modelde lateral torasik arter derin planın (PMn–SA) tam içinden geçer (anatomik olarak da serratus üzerinde seyreder). LA arterin yanına, 15 mm kaydırılarak yayılır; lümene girmez. Önceki hata: denetim yanlış eksenlerde ve yalnız köşelerde yapıldığı için ince LA tabakası arteri kesiyordu.
  - 3B LA merkezi arterin içinden başlamaz: `la3rel` uzman kesitinde arter merkezine göre konum verir (icb saat 6'da +8,5 mm; axb arterin derininde +8 mm).
  - **3B'de LA kasa ve kemiğe (kıkırdak dahil) girmez, kemik ve plevradan pay bırakır, bütün bloklarda (kural; Sln, 24 Ara 2026: "Evet, çıkar", "Bu kuralı md dosyasına ekle").** Kas ve kemik yüzeyi damar gibi ≤0,8 mm aralıkla örneklenir. Önce fasya düzlemine dik kalınlık 1 mm'ye kadar incelir; yetmezse düzlem içi eksen de daralır (`laMusStrict` varsayılan açık, kapatılmaz). Bedeli ince şerit olsa bile LA kasa girmez.
  - Yeni blok eklenince ya da model değişince 3B yerleşim (`la3fix`) yeniden hesaplanır ve t23/t24 testinde damar, kemik ve kas değerlerinin üçü de ≥1 (değmiyor) olmalıdır.
- LA bloğun fasya kompartmanından taşmaz (Sln, 24 Ara 2026: "Lokal anestezik femoral kılıfın dışına taşıyor", "Usg görüntüsünde"): gerçek karede `laIn` çokgeni LA'yı kırpar. Femoral: üstte fasya iliaka, altta iliopsoas yüzü, medialde arter; LA siniri sarar, lateralde ince bant olarak fasya altında ilerler (elips ≈33° eğik).
- Yayılım kesit/kare penceresinde geniş ve evreli gösterilir (test dozu → açılma → hedefi sarma); fasya düzlemi korunur.
- Birden çok enjeksiyon gerekiyorsa her biri ayrı gösterilir (`tip2`, `la2`; ör. aksiller: önce MK, sonra arterin derini saat 6'da M, U, R'yi sarar).
- LA yayılımı her blokta literatürle karşılaştırılır; kaynak bu dosyaya yazılır.

## 3. Anatomi kuralları
- Kendi modelimiz kullanılır (`app/anat/*.bin|json`, BodyParts3D tabanlı); lisans yalnız ana sitede.
- Açılış görünümü anatomik pozisyondur (Sln, 24 Ara 2026: "Anatomi ilk açıldığında insan anatomik pozisyonunda açılsın", "Bunu md dosyasına ekle"): beden ayakta, yüz öne, kranial yukarı; kamera önden, hafif yukarıdan, prob hedefi ortada. Kullanıcı sonra serbestçe çevirir (aşağıdan bakış dahil). "Blok pozisyonu" düğmesi (Sln, 24 Ara 2026: "Düğme eklensin") modeli sırtüstü hasta pozisyonuna (ön yüz yukarı) çevirir; düğme "Anatomik pozisyon" olur ve geri döndürür. Kamera her iki pozisyonda da probun karşısına alınır. Blok pozisyonu sitedeki 3B anlatımın hasta pozisyonunu izler: aksiller, infraklaviküler ve kostoklavikülerde kol ~83° abdüksiyonda, interskalen ve supraklavikülerde kol yanda; bu bloklarda kol 3B'de görünür ama kesite girmez (Sln, 26 Ara 2026: "Kol açısı korunmamış", ayrıntı: 3Banatomibirleştirilmis.md kural 9). Bu kural bütün bloklarda geçerlidir, aksiller dahil: açılışta kol yanda (addüksiyonda) durur. Aksillerde kolun ~83° abdüksiyonu yalnız "Blok pozisyonu" düğmesiyle gelir; düğme kolu açılmış modeli yükler, "Anatomik pozisyon" kolu yana geri indirir (Sln, 26 Ara 2026: "Anatomi düz anatomik pozisyonda başlayacaktı", "Md dosyasına bunu işlemedin mi"; bkz. "Kol abdüksiyonu").
- Hasta pozisyonu ve ekstremite açıları korunur (aksillerde kol ~83° abdüksiyon; motor kolu omuzdan döndürür, bkz. "Kol abdüksiyonu"). Sln, 24 Ara 2026: "Kol biraz daha açık pozisyonda olmalı aksillerde özellikle"; zamanlama: "Cumadan sonra" (25 Ara 08:00 TR sonrası).
- Kesitteki dizilim literatüre ve gerçek kareye uyar. Paketteki yapı yerinde değilse: sinirler arter çevresinde yeniden çizilir (`rel`), damar bütün olarak kaydırılır, yerinde olmayan kas şematik bant olur (`bands`); bu her blokta bu dosyaya yazılır.
- Kesitte yalnız o düzeyde bulunan yapılar etiketlenir; distal dallar kord düzeyinde gösterilmez, aynı kısaltma iki yapıya verilmez.
- Gerçek kare bloğa ve etiketlerine uymalı; uymazsa raporlanır.
- Geniş anatomi alanı (Sln, 23 Ara 2026: "Daha geniş bir anatomi alanı göstermesi ve orada prob oynayabilmek gerekiyor"; 24 Ara: "Alan güzel genişlemiş"): her blok ana paketin yanına komşu paketleri (`ctx`) yükler; prob bütün alanda gezer, kesit her yerde modelden çıkar. Kamera başta geniş açar (r 0,46 m), yakınlaştırma 0,12–1,4 m.

## 4. Çalışma kuralları
- Siteye çıkış, main'e push ve birleştirme yalnız Sln'in açık onayıyla. Şu an hiçbiri yapılmadı.
- Token tasarrufu: az ekran görüntüsü, kısa rapor; 5 blokluk gruplar hâlinde ilerle.

## Mimari
- `app/sanal-prob.js` – motor; `open(key)` ile açılır, başlıktaki seçiciyle blok değişir. `app/sanal-prob-onizleme.html` – deneme sayfası.
- Model: `anat/<pkg>.json|bin` (BP3D tabanlı sadeleştirilmiş). Deri yüzeyi paket yapılarının dış zarfından (blok çerçevesinde +z) türetilir, ≈1 cm ciltaltı.
- Blok çerçevesi: z' = `up` (deri dışı), y' = `pn` (USG düzlemi normali, z''ye dik bileşeni), x' = y'×z'; iğnenin girdiği taraf gerçek karedekiyle aynı olacak biçimde x'/y' işareti seçilir. Deri normali hedefin üstünde `up`tan >12° saparsa çerçeve gerçek deri normaline göre bir kez yenilenir. Motor bu çerçevede deri, prob, kesit ve yakınlık hesaplar; 3B'de paket gerçek duruşunda gösterilir.
- Uzman pozu `uzman` yazılmamışsa çözülür: prob hedefin (`tgt`) üstünde, düzlem normali `pn` olacak döndürme/eğim (eğim literatürle sabitse `tiltFix`).
- LA: karede `art` lümenleri kırpılır; 3B'de elipsoit hiçbir damar köşesini içine almayacak kadar küçültülür.
- Yön tuşları anatomik (önce kranial–kaudal, medial–lateral; deri üstünde görünmüyorsa ön–arka).
- Kesit: üçgen–düzlem kesişimi → kapalı halkalar → ultrason görünümü (kas çizgili, damar anekoik + arka güçlenme, kemik parlak + gölge, sinir bal peteği).
- Uzman pozunda gerçek kare (`usg-*.jpg`, `usg-gercek.js` verisinden kopyalanan etiket/iğne/LA alanları); sinir–damar işaretleriyle ölçek/kaydırma hizası, yumuşak geçiş.
- Önizleme (özel Claude sayfası): https://claude.ai/artifact/AzDWS5UvykdGCXh1hUg5ws — kaynak `/mnt/project-files/bloknavi/sanal-prob-onizleme/` (three.js jsdelivr 0.170.0; `.bin` sunulamadığı için base64 `anat/<pkg>-bin.js`).
- Yerel dal: `sanal-prob-femoral`; yamalar `/mnt/project-files/bloknavi/*.patch`.

## Blok verisi şeması (`BLOK[key]`)
- `pkg` paket; `ctx` komşu paketler (aynı kimlikli yapının yalnız ana paket kutusu dışındaki üçgenleri eklenir; `ALIAS` farklı adları eşler: asc=sa, msc=sm); `hide` kullanılmayan parçalar (deri, kesit ve 3B'den çıkar); `up`, `pn` çerçeve; `tiltFix` sabit eğim; `nerves` (paket sinir içermiyorsa, BP3D mm).
- `uzman {x,y,yaw,tilt}` (blok çerçevesi, m ve derece); `tol {pos mm, yaw °, tilt °}`; `start` başlangıç pozu.
- `tgt` hedef, `tip3` iğne ucu, `la3 {at, r}` 3B LA (BP3D mm, `anat-gercek.js`'ten); `nerve` hedef sinir; `anchors [[kimlik,[x,y]],…]` iki yapı ↔ karedeki yeri (hiza için).
- Gerçek kare: `img` (`img2` maskesi temizlenmiş kopya), `size, box, lab, needle, tip, la {cx,cy,rx,ry,rot}`, `art [[cx,cy,r]]` (LA'nın giremeyeceği damar lümenleri; karedeki koyu lümenden otomatik ölçüldü), `laIn [[x,y],…]` (LA'nın kalacağı fasya kompartmanı), `laThin` (3B'de fasya düzlemine dik eksen: 0 x', 2 z'), `la3rel {art, at:[s,t]}` (3B LA merkezi arter merkezine göre, mm).
- `ev` (iğne/LA evre yazıları; yoksa genel), `src` (görüntü kaynağı), `refs` (prob pozu kaynakları), `fi` (femoral'e özgü fasya iliaka ve siniri kasa oturtma).

## Femoral (fnb) – doğrulanmış
- Uzman: inguinal kıvrım, ligamentin hemen distali, transvers/kıvrıma paralel, sap dik ya da hafif kranial (+8°); karede lateralden mediale sinir, arter, ven. `uzman {x .020, y .003, yaw 0, tilt 8}`, `tol {12, 20, 15}`.
- Model notu: paketteki şematik sinir −25 mm düzeyinde pektineus üstüne düşüyor; uzman düzeyi +3 mm (sinir psoas üzerinde). Sinir iliopsoasa ≤7 mm uzaksa kas yüzüne oturtulur.
- LA: karede arter lümeni `{332,183,56}` dışı; 3B'de arter lateral duvarından 2 mm uzak.
- Kaynaklar: NYSORA femoral sinir bloğu sayfası; Ogami 2017 Clin Anat 30:413, 10.1002/ca.22852; Marhofer 1997 Anesth Analg 85:854, 10.1097/00000539-199710000-00026; kare Sonawane 2022 Cureus e21953 (CC BY 3.0).

## Grup 1 – üst ekstremite (21 Ara 2026, önizlemede)
Uzman pozları çözücüyle hesaplandı (blok çerçevesinde). Kaynaklar `anat3d.js` BLK `s` listesindeki PubMed'de doğrulanmış çalışmalardır.
| Blok | Uzman pozu (prob, düzlem) | Kesitte uzmanda | Kaynak |
|---|---|---|---|
| isb | C6, lateral boyun, transvers (oblik aksiyel), deriye dik (`tiltFix 0`); iğne lateralden | C5–C6 kökleri ön ve orta skalen arasında, 1,8–2,3 cm; frenik ön skalen üstünde | Renes 2009 10.1097/AAP.0b013e3181b49256; Kim 2019 10.1097/ALN.0000000000002841 |
| ssna | supraklaviküler fossa, koronal, ışın kaudale (+10°); iğne lateralden | SSS omohyoid altında, ~2,2 cm | Auyong 2018 10.1097/ALN.0000000000002208; Tran 2017 10.1097/AAP.0000000000000529 |
| ccb | klavikula altı, klavikulaya paralel, ışın kraniale (`tiltFix 20`); iğne lateralden | aksiller arter ~2,3 cm, kordlar lateralinde, ven medialde | Li 2017 10.1097/AAP.0000000000000566; Sala-Blanch 2016 10.1097/AAP.0000000000000393 |
| icb | korakoidin medial–kaudali, parasagital (düzlem artere dik, ışın dik); iğne kranialden | aksiller arter ~2,7 cm; üstte P. majör ve P. minör (şematik bant), LK kranialde, MK arter–ven arasında, PK derinde (saat 6), AV kaudalde | Dingemans 2007 10.1213/01.ane.0000226101.63736.20; Tran 2017; Sauter 2006 |
| axb | aksilla, kol uzun eksenine dik; sol = lateral (biseps), sağ = medial (triseps); iğne lateralden | brakiyal arter ~2,2 cm; M lateral-yüzeyel, U medial-yüzeyel, R posteromedial, MK lateralde korakobrakialiste, BV medial-yüzeyel; LA önce MK, sonra arterin derini (saat 6) | Gili 2019 10.1002/ca.23225; Retzl 2001; Bernucci 2012; NYSORA |
Not: `ust` paketinde kol gövde yanında (addüksiyonda); 3B atlas animasyonundaki 90° abdüksiyon burada yok. Kostoklaviküler ve infraklavikülerde modelin derisi kraniale ~45° bakıyor; yön tuşları bu deriye göre etiketlenir.

### Grup 1 düzeltmesi (21 Ara 2026, Sln: "Aksiler ve infraklaviküler usg görüntülerinde hata var")
- axb: kesit ayna görüntüsüydü (triseps lateralde). İğne ucu (tip3) ön tarafa alındı; sol = biseps.
- axb: paket sinirleri şematik ve sırası yanlış. `rel` ile M/U/R/MK arterin çevresine gerçek kare ve literatür konumunda yeniden çizildi; bazilik ven medial-yüzeyele kaydırıldı.
- axb: LA yalnız MK çevresindeydi. İkinci enjeksiyon eklendi (`tip2`, `la2`): arterin derini, M/U/R'yi sarar; lümene girmez.
- icb: uzman pozu klavikulanın üstüne düşüyordu (deri normali 44° kraniale). `upFixed` + `skinAll` (gizli omuz parçaları deriye katılır), hedef kord düzeyine alındı, düzlem artere dik, ışın dik (`tiltFix 0`).
- icb: kesitte distal dallar (mn, mcn) ve çift "MK" vardı: dallar gizlendi; kordlar `rel` ile (LK kranial, MK arter–ven arası, PK saat 6), ven kaudale kaydırıldı.
- icb: modelde pektoral kaslar arterin önüne düşmüyor (BodyParts3D duruşu). `bands`: P. majör 3–12 mm, P. minör 14–19 mm şematik bant; yalnız o kaslar kesitteyken.
- Yeni şema alanları: `rel {art, nv{id:[s,t,r]}, ves{id:[s,t]}}` (mm, uzman kesitinde arter merkezine göre), `bands`, `skinAll`, `tip2`, `la2`.
- Kol açısı: paket kolu addüksiyonda; Sln kuralı (aksillerde ~83° abdüksiyon) modelde yok, kesit buna göre yeniden düzenlendi. Kolu döndürmek ayrı iş.

### Komşu paketler (`ctx`, 23 Ara 2026)
| Blok | ana | ctx | prob alanı (deri kutusu) |
|---|---|---|---|
| fnb | ing | pel, acb | 22 × 63 cm (kasıktan diz üstüne) |
| isb | isb | omz | 19 × 39 cm |
| ssna | omz | isb | 22 × 17 cm |
| ccb, icb, axb | ust | isb, kol | 23–35 × 46–50 cm |
Uzman pozu ve uzman kesiti değişmedi (t15 ile denetlendi). Önizlemede ek paketler `anat/pel|acb|kol-bin.js`.

## Grup 2 – göğüs ve karın duvarı (24 Ara 2026, önizlemede)
| Blok | Prob (literatür) | Uzman kesiti / LA | Kaynak (en az 2) |
|---|---|---|---|
| pecs1 | klavikulanın lateral üçte biri altında parasagital, 3. kaburga; iğne kaudalden (4. kaburga tarafı) | PMj altında PMn; LA PMj–PMn arası yassı tabaka, lateral pektoral sinir bu planda | Blanco 2011 Anaesthesia 10.1111/j.1365-2044.2011.06838.x; Blanco 2012 Rev Esp Anestesiol Reanim 10.1016/j.redar.2012.07.003 |
| pecs2 | ön aksiller hat, 3.–4. kaburga, parasagital-oblik | iki enjeksiyon: önce derin PMn–SA, çekilirken yüzeyel PMj–PMn; iki tabaka aksillaya doğru | Blanco 2012 10.1016/j.redar.2012.07.003; Blanco 2011 |
| tap | midaksiller hat, kosta kenarı–iliak krest arası transvers; iğne medialden | DO, İO, TA üst üste; LA İO–TA arası mercek | Hebbard 2007 Anaesth Intensive Care PMID 18020088; Tsai 2017 Biomed Res Int 10.1155/2017/8284363 |
| mtapa | 10. kostal kıkırdakta kosta kenarında sagital; iğne kaudalden kraniyale | LA kıkırdağın alt yüzü ile TA arasında, kosta kenarı boyunca; TA derinine geçmez | Tulgar 2019 J Clin Anesth 10.1016/j.jclinane.2019.01.003; Baytar 2025 Obes Surg 10.1007/s11695-025-07908-3 |
- Yeni şema alanları: `sag: 1` (USG düzlemi kranio-kaudal ekseni içerir ve deriye diktir; normal = kranial × up), `flat: 1` (fasya planı bloğu: LA plan boyunca uzar, kalınlığı çizilen ry'yi aşmaz), `names` (bloğa özel kısa adlar; ör. göğüste sa = serratus anterior).
- Model notu: gog paketinde PMj kalın (~2,5 cm), gerçek karede ~1,3 cm; kesit oranları kareye birebir uymaz, uzman pozunda gerçek kare esastır. TAP ve M-TAPA'da İO ve TA BodyParts3D'de yok, paketteki şematik katmanlardır.

### LA düzeltmeleri (24 Ara 2026, Sln: "Lokal anestezik arter ven ve kas içine yayılmayacak. Düzeltmeleri md dosyasına ekle")
| Blok | Önce | Şimdi |
|---|---|---|
| Hepsi | karede LA kalınlığı evrelerle 1,3 kat büyüyordu; 3B'de yalnız damar denetleniyordu | karede kalınlık `ry`'yi aşmaz; 3B'de damar ve kas birlikte denetlenir |
| isb | 44 × 62 px blob skalen kaslara taşıyordu | 26 × 50 px, kökler çevresinde oluk içinde; 3B'de ASK–OSK arası ince tabaka |
| ssna | 60 × 25 px | 60 × 14 px, plan içinde |
| ccb | 78 × 46 px kas dokusuna taşıyordu | 66 × 30 px, kordların çevresinde |
| icb | 3B LA merkezi arterin yanında başlıyordu | 3B merkezi arterin saat 6'sında, ince tabaka |
| axb | 3B LA merkezi arterin içindeydi; ikinci LA 78 × 30 px | 3B merkezi arterin derininde; ikinci LA 70 × 18 px |
| pecs1 | 105 × 20 px | 105 × 14 px, PMj–PMn arası |
| pecs2, tap, mtapa | zaten ince bant | değişmedi; 3B'de ince tabaka |
Sınır: modelde komşu kasların yüzeyleri birbirine değer; 3B'de LA bu yüzden ~1 mm ince bir tabaka olarak görünür.

### 10 blokta LA denetimi (24 Ara 2026, Sln: "Tüm bloklarda lokal anesteziği kontrol et")
- Gerçek kare: her karede koyu (anekoik) alanlar otomatik bulundu, LA'nın üstüne bindiği her alan tek tek incelendi.
  - ccb: LA'nın altındaki koyu oval yazarların görüntüsündeki gerçek LA'dır (kare "LA görünür"); damar değil, doğru yerde.
  - icb: LA arterin saat 6'sında, ven ve arter dairesinin dışında.
  - pecs1: planın ikiye ayrıldığı yerdeki küçük koyu oval torakoakromiyal arterin pektoral dalı olabilir; dışarıda bırakıldı (`art` üç daire, 470–540 px).
  - tap: LA'nın altındaki koyu bant İO–TA düzleminin kendisi; damar değil.
- Damar daireleri tek tek kırpılır. Önceki hata: üst üste binen iki daire (ör. femoral FA ile FV) birbirini sıfırlıyor, aradaki kesişimde LA görünebiliyordu.
- Modelden kesite geçişte LA çizilmez: iğne ve LA yalnız gerçek kare belirginken (geçiş %50'nin üstünde) görünür. Önceki hata: geçiş sırasında karedeki LA modelden kesitteki damarların üstüne düşebiliyordu.
- 3B: 10 blokta LA, bütün evrelerde (en büyük boy dahil) damar yüzeyinden uzak; en yakın değerler femoral 1,17, PECS II 1,14 (1 = değme).

### İnfraklaviküler LA düzeltmesi (24 Ara 2026, Sln: "Infraklavikular blok kontrol et")
- Gerçek kare: ven dairesi küçüktü (80 px), lümen karede ölçüldü (~104 px); LA venin kraniyal-alt kenarına giriyordu. Daireler `art [[487,470,55],[310,508,104]]`; LA bölmesi `laIn` arterin arkası ve kordlar (x 448–628). LA artık venin ve arterin dışında.
- 3B: kemik artık denetleniyor (yoğun örnekleme, önce kalınlık sonra düzlem içi daralma); LA skapulaya giriyordu. Kas için `laMusStrict: true` (icb): kalınlık 1 mm'ye inince düzlem içi eksen de daralır; LA pektoralis minöre giriyordu.
- Derinlik kaydırması ±4 mm'ye çıktı; arama yalnız LA'nın ulaşabileceği küredeki noktalarla yapılır (telefonda hız).
- 3B'de femoral, interskalen, aksiller, PECS II, TAP ve M-TAPA'da LA kasa ~1 mm giriyordu. Sln: "Evet, çıkar" (24 Ara 2026).
  - Kas kuralı artık bütün bloklarda katı (`laMusStrict` varsayılan açık; `false` ile kapatılır): kalınlık 1 mm'ye inince düzlem içi eksen de daralır.
  - Merkez araması genişledi: L ±2/5/10/15, E ±3/6, D ±1–4 mm; ince eksende ±3 mm'ye kadar kayma serbest (iğne ucu yine LA'nın yanında).
  - Arama telefonda 2–13 sn sürdüğü için yerleşim önceden hesaplanıp bloğa yazıldı: `la3fix {off:[L,E,D mm], fit:[...]}`. Çalışırken arama yapılmaz; `la3fix` yoksa `laBest`. Model ya da blok değişirse `la3fix` yeniden hesaplanmalı (t23/t24 testleri).
  - Sonuç (en büyük boy, mm): femoral 9,6×5,5×2,1; interskalen 1×20×7,9; SSNA 15×6×9; kostoklaviküler 17×6×1; infraklaviküler 16×12×1; aksiller 4×14×0,8; PECS I 31×28×4,6; PECS II 4×25×1; TAP 19×14×1; M-TAPA 21×13×1. Hepsi damar, kemik ve kas yüzeyinin dışında.
  - Bedeli: femoral, aksiller ve PECS II'de 3B LA ince bir şerit; modelde kaslar arasındaki boşluk dar.

## Grup 3 – supraklaviküler, serratus anterior, rektus kılıf (24 Ara 2026, önizlemede)
Sln: "Sıradaki bloklar". Kaynaklar PubMed'de doğrulandı.

| Blok | Prob ve iğne | Kaynak | Gerçek kare |
|---|---|---|---|
| scb supraklaviküler | Supraklaviküler fossada koronal oblik, klavikulaya paralel; iğne lateralden mediale düzlem içi; tek enjeksiyon gövdeler arasına, köşe cebine girilmez (Sln, 29 Ara 2026) | Techasuk 2014 Anesth Analg 10.1213/ANE.0000000000000224; Yazer 2015 RAPM 10.1097/AAP.0000000000000193 | Luo 2022 Trials, Şekil 3 |
| sap serratus anterior | Orta aksiller hatta 5. kaburga üzerinde sagital; yüzeyel plan LD–SA | Blanco 2013 Anaesthesia 10.1111/anae.12344; Mayes 2016 Anaesthesia 10.1111/anae.13549 | Serra 2024 Eur J Trauma Emerg Surg, Şekil 4 |
| rsb rektus kılıf | Göbek üstünde rektusun lateral kenarına transvers; LA rektus ile arka kılıf arasına | Willschke 2006 Br J Anaesth 10.1093/bja/ael143; Dolan 2009 RAPM 10.1097/AAP.0b013e31819a3f67 | Ono 2026 Cureus, Şekil 1A (enjeksiyon sırasında, koyu cep gerçek LA) |

- scb: subklavyen arter lümeni karede ölçüldü `art [448,192,62]`; ikinci enjeksiyon köşe cebine (`tip2`, `la2`). Modelde arter bu düzeyde daha çok laterale uzanır, bu yüzden model kesitinde arter yuvarlak değil eğik görünür; prob yönü literatüre göre seçildi (lateral solda, medial sağda, kare ile aynı).
- Literatür kontrolü (29 Ara 2026, Sln: "Literatürden tekrar kontrol sağla"):
  - scb: Tran 2011 ve Kang 2018 köşe cebini birincil hedef alır; önizlemede önce gövdeler arası, sonra köşe cebi vardı (kaynaklara ters). Önce sıra kaynaklara göre çevrildi, sonra Sln kararı (29 Ara 2026): "İğne köşe cebine hiç girmesin sadece ikinci yere gelsin". Şimdi tek enjeksiyon gövdelerin arasına (nöral küme); `tip2`/`la2` yok, iğne köşe cebine girmez; LA artere ve plevraya girmez. Kaynaklar küme içi enjeksiyon: Techasuk 2014 (Anesth Analg 10.1213/ANE.0000000000000224), Yazer 2015 (RAPM 10.1097/AAP.0000000000000193). Gerçek kare (Luo 2022) de intertrunkal teknik. 3B anatomi (anat3d) ve diseksiyon (anat-gercek) adım metinleri aynı kurala göre düzeltildi; diseksiyon iğne ucu zaten kümedeydi.
  - sap: Blanco 2013 tam metni: prob sagital, orta aksiller hatta 5. kosta; iğne süperoanteriordan posteroinferiora, 4. kostayı geçip 5. kostaya; yüzeyel enjeksiyon LD–SA arası, torakodorsal arter yer işareti; derinlik 1–2 cm. Önizleme ile uyumlu.
  - rsb: Willschke 2006 tam metni: transvers prob göbeğin iki yanında, LA rektus ile posterior kılıf arasına; Dolan 2009 özeti aynı hedef. ASRA–ESRA terim uzlaşısı (El-Boghdadly 2021, 10.1136/rapm-2020-102451) aynı hedefleri tanımlar. Önizleme ile uyumlu.
- Sln düzeltmeleri (29 Ara 2026: "Serratus anterior atlasına ve prob görüntüsüne omuz kol ekle, rektus kılıfta lokal anestezik kılıf dışına yayılıyor biraz daralt"):
  - sap: `ctx: ['ust','kol','omz']`, `show3`, `skinMain` ve tam kas eki (TAM_BLK): omuz kuşağı, kol kemikleri ve bütün omuz/kol kasları 3B'de çizilir; kesite, deriye ve LA hesabına girmez (kesit kimlikleri ve 3B LA öncekiyle aynı, onaylı kare değişmedi). Göğüs paketinde 'sa' serratustur: tam ekteki bütün serratus (sra) çizilir, paketteki parça 3B'de gizlenir. Açılış anatomik pozisyonda (kol yanda, prob yeri kolun altında kalır); Blok pozisyonu kolu 83° açar (`abd`, `tid: 'sa'` hedef sabit, `fixPkg: 1` göğüs paketi, kesit ve LA yerinde kalır; yalnız kol, omuz ve tam kas eki döner).
  - rsb: karede `laIn` gerçek LA cebinin sınırı (rektusun arka yüzü ile posterior kılıf arası, x 42–498); LA kılıfın derinine, rektusa ve epigastrik damara geçmez. `la` 175×40 (önce 212×46). 3B'de LA lateral-medial yarı boyu 19,9 → 12,9 mm (rektusun iki kenarına ~10 mm pay), merkez 2 mm ortaya; LA rektusun arka yüzünde (kas 1,04).
- Sln, 29 Ara 2026: "Üçü de doğru" (grup 3 onaylandı: supraklaviküler tek enjeksiyon gövdeler arasına, serratus omuz-kol ve blok pozisyonu, rektus kılıf LA kılıf içinde; siteye çıkış onayı değil).
- sap: `ctx` yok. Modelde kol gövdenin yanında olduğu için kol paketi (`ust`) yüklenince prob orta aksiller hatta kolun üstüne oturuyordu.
- rsb: LA karedeki gerçek koyu cebe oturtuldu (x 50–480); medialde rektusun arkasındaki küçük koyu oval epigastrik damar olabilir, dışarıda bırakıldı `art [554,262,14]`. Modelde epigastrik arter kasın arkasında, LA 3B'de ona değmez.
- 3B LA (mm, en büyük boy): scb 18,5×6,8×4,4; sap 11,3×9,6×1; rsb 19,9×7,6×0,9. Üçü de damar, kemik ve kas dışında.
- Motor değişikliği (bütün bloklar): kemik ve kas daralmasında düzlem içi iki eksen birlikte küçülür (en-boy oranı korunur); plevra (`pl`) kemik gibi engeldir. `la3fix` 13 blok için yeniden hesaplandı; hepsi t24'te ≥1.

### M-TAPA düzeltmesi (24 Ara 2026, Sln: "Mtapa prob yeri ve kemiğe yayılımı düzelt. Kemiğe yayılım olmamalı.")
- Prob yeri: Tanaka 2022 (BMC Anesthesiol 10.1186/s12871-022-01652-2, tam metin) ve Tulgar 2019: 10. kostal kıkırdak, 9.–10. kıkırdak arasındaki çentikle bulunur; lineer prob kıkırdağın üzerinde sagital, kıkırdağın alt yüzünü görecek şekilde derine açılı; iğne kaudalden düzlem içi; LA 10. kıkırdak ile TA arasına, kıkırdağın alt yüzüne.
- Eski hedef kıkırdağın ~10 mm kaudalinde İO–TA arasındaydı (TAP planı) ve 3B LA 15 mm daha kaudale kayıyordu. Yeni hedef `[-108.2,-146.4,1047.9]`: kesitte 10. kıkırdak (19–26 mm) ile TA (30 mm) arası, 9. kıkırdak kraniyalde görünür.
- `laShiftMax: 5`: 3B LA merkezi hedeften en çok 5 mm kayar (kıkırdak altındaki tünelden TAP planına kaçmaz).
- Kemik ve plevrada güvenlik payı (bütün bloklar): LA yüzeye değmez, ~%10 uzak kalır (t24'te kemik ≥1,10). 13 blokta `la3fix` yeniden hesaplandı.
- Gerçek kare: `laIn` LA'yı kıkırdağın (koyu oval x 150–300, y 150–265) altı ile TA arasında tutar; kıkırdağa ve soldaki kemik gölgesine girmez.
- Kaynaklar artık Tulgar 2019 + Tanaka 2022 (gerçek kare Baytar 2025, değişmedi).

### M-TAPA midklaviküler hat (24 Ara 2026, Sln: "Prob çok lateral de kalıyor. Midklavikular hatta olmalı literatürden kontrol et")
- Literatür: NCT06078475 protokolü probu "midklaviküler hattın kostokondral açıdaki kostal kıkırdakla kesiştiği yere" sagital koyar. Bilge 2022 (BMC Anesthesiol 10.1186/s12871-022-01866-4) ve Ökmen 2025 (Korean J Anesthesiol 10.4097/kja.24563) kostokondral açıda, 10. kostal kıkırdak düzeyinde sagital, derine açılı prob ve kıkırdağın alt yüzü ile TA arasına enjeksiyon tarif eder; hat adı vermezler. Hat adını açıkça veren hakemli makale bulunamadı.
- Model sınırı: BodyParts3D'de 10. kıkırdak midklaviküler hattın (klavikula ortası, x ≈ −77,5) 26–46 mm lateralinde biter; midklaviküler hatta kosta kenarını 8. (ve 7.) kıkırdak yapar.
- Yeni hedef `[-82.6,-188.3,1103.4]`: midklaviküler hatta, kesitte 8. kıkırdağın alt-iç yüzü (24 mm) ile TA (32 mm) arası, 28 mm derinlik; T7 interkostal sinir hemen kaudalde. Model kesitinde kıkırdak "8. KK" adıyla görünür; gerçek kare (Baytar 2025) 10. KK etiketini korur.
- 3B LA 11,8×7,5×1 mm; damar, kemik ve kas dışında (kemik 1,17).

### M-TAPA: LA kıkırdağa hiç yayılmaz (24 Ara 2026, Sln: "10.KK a lokal anestezik hiç yayılmamalı iğneyi biraz geri al")
- Gerçek kare: iğne ~30 px geri alındı (uç `[339,262]`); `laIn` sol sınırı x 345, yani kıkırdağın alt-kaudal köşesinden (x ≈ 330) kaudalde. LA bütün evrelerde x 345–454, y 265–297; kıkırdağın altına ve üstüne geçmez.
- 3B: hedef 3 mm kaudale alındı `[-82.5,-188.0,1100.5]`; `laBoneLim: 2.2` (kıkırdağa daha geniş pay), `laNoCranial: 1` (LA merkezi kıkırdağa doğru kaymaz). LA 9,6×6,1×1 mm, kıkırdağa uzaklık 1,58 (1 = değme).
- Sln, 24 Ara 2026: "Doğru görünüyor" (M-TAPA onaylandı; siteye çıkış onayı değil).
- Kural (bütün bloklar için geçerli kalıp): blokta LA'nın dokunmaması gereken kemik/kıkırdak varsa karede `laIn` ile, 3B'de `laBoneLim` ve `laNoCranial` benzeri sınırla tutulur.

## Grup 4 – LFKS, femoral üçgen, iPACK (24 Ara 2026, önizlemede)

| Blok | Paket | Prob | Kaynaklar (PubMed) | Gerçek kare | 3B LA (mm) |
|---|---|---|---|---|---|
| lfcn | ing (+pel) | SİAS'ın hemen altında enine; iğne lateralden düzlem içi | Hurdle 2007 (10.1016/j.apmr.2007.07.013); Hara 2011 (10.1177/0310057X1103900111) | Zhu 2012 BMC Musculoskelet Disord, Şekil 2 | 10.8×23.1×5.9 |
| ftb | acb | uyluk ortası, üçgen apeksinin hemen proksimali (sartorius FA'yı örtmeye başlarken), enine; iğne anterolateralden | Wong 2017 (10.1097/AAP.0000000000000539); Song 2020 J Anesth (10.1007/s00540-020-02813-8) | Sonawane 2022 Cureus, Şekil 9A | 2.8×27.7×1.5 |
| ipack | diz | diz arkası, kondillerin hemen üstünde enine; hedef popliteal arter ile femur arası | Tran 2019 (10.1136/rapm-2018-100355); Govender-Davies 2024 (10.5115/acb.23.274) | Isik 2026 J Clin Med, Şekil 2b | 12.5×8.8×1.0 |

- LFKS sinir modelde kasların hemen üstünde; gerçekte deri altı yağın içindeki tünelde. Bu yüzden `skinAdd: 7` (mm) deriyi yükseltir; yeni alan yalnız bu blok için.
- Femoral üçgen: FA lümeni karede ölçüldü (~52 px), LA arterin lateralinde safen sinir çevresinde kalır.
- Femoral üçgen düzeltmesi (24 Ara): ilk hedefte (z 627) sartorius FA'yı örtmüyor, model kesitinde safen sinir deri altında arterin üstünde çıkıyordu. Hedef 60 mm distale (z 567), sartoriusun FA'yı örtmeye başladığı düzeye, FA'nın lateraline ve sartoriusun derinine alındı; safen sinir sartoriusun derin yüzünde, arterin anterolateralinde. 3B LA 2.8×27.7×1.5 mm (dar bölme).
- iPACK: PA ve derindeki geniş PV lümenleri `art` ile dışlandı; iğne ucu arter ile femur arasına uzatıldı, LA arter ile kapsül arasında.
- t24 16/16 OK; t13 hatasız; lint 0 hata.

## Grup 5 – adduktor kanal, popliteal siyatik, fasya iliaka (24 Ara 2026, önizlemede)

| Blok | Paket | Prob | Kaynaklar (PubMed) | Gerçek kare | 3B LA (mm) |
|---|---|---|---|---|---|
| acb | acb | proksimal adduktor kanal (femoral üçgen apeksinin hemen distali), enine; iğne anterolateralden | Manickam 2009 (10.1097/aap.0b013e3181bfbf84); Jæger 2013 (10.1097/AAP.0000000000000015) | Sonawane 2022 Cureus, Şekil 5D | 5.4×10.5×1.1 |
| pop | diz | yüzüstü, popliteal kırışığın ~9–10 cm üstü, bifurkasyon düzeyi, enine; iğne lateralden BF içinden | Perlas 2013 (10.1097/AAP.0b013e31828db12f); Karmakar 2021 (10.1136/rapm-2020-101709) | Pascarella 2025 J Clin Med 14:6301, Şekil 2 (CC BY 4.0) | 4.4×11.8×1.0 |
| fib | ing (+pel, acb) | inguinal ligamentin hemen altında enine; iğne lateral üçte birden, fasya iliakanın altına, iliakus üzerine | Dolan 2008 (10.1016/j.rapm.2008.03.008); Vermeylen 2019 (10.1136/rapm-2018-100092) | Sonawane 2022 Cureus, Şekil 5A (femoral blokla aynı kesit) | 14.7×13.3×1.0 |

- Adduktor kanal hedefi (z 530) femoral üçgen hedefinin (z 567) 37 mm distalinde. Prob yeri kontrolü (24 Ara, Sln: "Prob yerlerini de son 3 ünü tekrar kontrol et"): modelde diz eklemi ~z 375, yani hedef eklemin ~15 cm proksimali (Manickam 2009: 12,7 ± 2,2 cm). z 500 denendi; orada modelin vastus medialis yüzeyi arteri ve safen siniri içine aldığı için 530'da kalındı.
- Adduktor kanal düzeltmesi (24–25 Ara, Sln: "Addıktör usg sini de daha iyi bir görselle değiştir", "Prob yerini de daha yukarı al"): hedef z 530'dan z 550'ye (proksimal adduktor kanal, femoral üçgen hedefinin 17 mm distali) alındı; kare Sonawane 2022 Şekil 5D'nin etiketsiz paneliyle değişti (FA, FV, sartorius, vastoadduktor membran net; panel küçük olduğu için 2 kat büyütüldü, "D." harfi silindi, etiketler eş panelden aktarıldı). FA (~40 px) ve FV (~62 px) `art` ile dışlandı.
- Fasya iliaka prob yeri kontrolü: hedef x -96, SİAS (~x -140) ile pubik tüberkül arasındaki inguinal ligamentin lateral üçte biri ile orta üçte biri birleşiminde, ligamentin hemen altında (Dalens/Dolan tekniği).
- Popliteal prob yeri kontrolü: bifurkasyon z 480, popliteal kırışık ~z 385–390, yani ~9–10 cm proksimal (literatür 5–10 cm).
- Popliteal düzeltmesi (24 Ara, Sln: "Popliteal siyatik usg si çok kötü hiçbirşey görünmüyor. Başka bir usg bul."): kare Pascarella 2025 J Clin Med Şekil 2'nin USG paneliyle değişti (CC BY 4.0; panel kırpıldı, CPN/TN/PA ve Lat/Med yazıları silindi). Karede lateral solda; OPS ve TS ortak kılıf içinde, PA derinde medialde; PA (~68 px) ve sinirin medialindeki koyu alan (olası PV) `art` ile dışlandı.
- Popliteal literatür kontrolü (29 Ara 2026): Perlas 2013 RCT, bifurkasyon düzeyinde ortak paranöral kılıfın içine tek enjeksiyon (kılıf dışı iki enjeksiyona göre %30 daha hızlı başlangıç); Karmakar 2021 derlemesi, bifurkasyonda ya da distalinde subparanöral enjeksiyon. Önizleme ile uyumlu: prob bifurkasyon düzeyinde enine, uç ortak kılıfın içinde, LA tibial ve ortak peroneal siniri birlikte sarar, PA ve olası PV dışlanır.
- Popliteal iğne düzeltmesi (29 Ara 2026, Sln: "İğne yolunu kontrol et. Sinirlerin arasında kılıfın içine girmeli literatürden kontrol et"): Tran 2013 RCT'de (Anesth Analg 10.1213/ANE.0b013e31828a73be) bifurkasyon grubunda enjeksiyon kılıfın içinde, tibial ve peroneal dalların arasına yapılır; Perlas 2013 kılıf içi tek enjeksiyon. Karede uç iki sinirin arasında `[422,432]`, iğne lateralden `[0,200]` ile ortak peroneal sinirin üstünden geçer. 3B'de bifurkasyon prob düzleminin 15 mm proksimaline alındı (sci z 495'te biter; düzlemde tib L +0,7, cpn L −4,8 mm, aradaki boşluk ~1,9 mm); uç `tip3 [-72.5,-56.5,480]` boşlukta, iğne merkez hattı sinir yüzeylerine en az 0,86 mm (cpn) uzakta; `la3fix` yeniden hesaplandı (LA damar, kemik ve kas dışında). Gerçek kare sayfasındaki (usg-gercek, usg-pop.jpg) eski görüntü bölünmemiş siyatiği gösterir; orada uç sinirin lateral kenarında kaldı.
- Popliteal iğne 3 mm geri (29 Ara 2026, Sln: "İğneyi 3mm geri çek"): karede uç iğne yolu boyunca ~38 px geri `[389,414]` (karede ~12,6 px/mm, model derinliğinden), kılıfın içinde iki sinirin arasındaki boşluğun hemen yüzeyelinde; 3B'de `tip3 [-74.2,-54.0,480]` (iğne yolu boyunca 3 mm), ortak peroneal sinirin yüzeyinden 1,8 mm uzakta. LA yeri değişmedi (damar, kemik, kas dışı; t24 OK).
- Popliteal iğne yolu doğrudan ortadan (29 Ara 2026, Sln: "İğne sinirin içinden geçerek ortaya geliyor öyle olmamalı. İğne direkt ortadan girsin be 3 mm daha geri alalım."): iğne artık dik açıyla doğrudan tibial ile ortak peroneal sinirin arasındaki boşluğa iner, hiçbir sinirin içinden ya da üstünden geçmez. Karede giriş `[330,0]`, uç `[413,366]`: boşluğun merkezinden iğne yolu boyunca 6 mm (3 + 3 mm) geride, kılıfın yüzeyel duvarında. 3B'de giriş kesit düzleminde `nIn3 [-9.85, 2]` (mm; motor alanı, yoksa eski 26 mm lateral giriş), `tip3 [-73.6,-51.8,480]`; iğne–sinir mesafesi CPN 5,7 mm, tibial 7,7 mm. LA yeri değişmedi (damar, kemik, kas dışı; t24 OK).
- Popliteal iğne 1 mm ileri (29 Ara 2026, Sln: "1mm iğneyi ilerlet"): aynı dik yolda uç karede `[416,378]`, 3B'de `tip3 [-73.4,-52.8,480]`; boşluğun merkezinden 5 mm geride. LA yeri değişmedi.
- Popliteal sinir yolu: modelde siyatik sinir biseps femoris kası içinden geçiyordu. Bu blokta `nerves` ile BF ile SM arasındaki yağ aralığına (4,8 mm medial, 3,2 mm derin) kaydırıldı; tibial ve ortak peroneal dallar dize doğru eski yoluna döner. Diğer bloklar (iPACK) paketin kendi yolunu kullanır.
- Fasya iliaka: kare ve kompartman sınırı (laIn) femoral sinir bloğundan; LA arterin lateralinde, fasyanın altında.
- t24 19/19 OK; t13 hatasız; lint 0 hata.

## Grup 6 – ESP, paravertebral, EOI, PENG, QL2 (25 Ara 2026, önizlemede)
Sln: "Diğer bloklara geçelim", "Sanalprob md dosyası kurallarına göre oluştur"; aksiller kol açısı: "En son kol açısına bakacağız". Kaynaklar PubMed'de doğrulandı.

| Blok | Prob / iğne | LA | Kaynaklar |
|---|---|---|---|
| esp | yüzüstü; lineer, orta hattın ~3 cm lateralinde parasagital, T5 TÇ ucu; iğne kranialden kaudale | ESK ile TÇ arası, kraniokaudal; kasa ve plevraya girmez | Forero 2016 10.1097/AAP.0000000000000451; Ivanusic 2018 10.1097/AAP.0000000000000789 |
| pvb | T5–T6 transvers, TÇ ucu ve plevra birlikte; iğne lateralden mediale | TÇ lateralinde boşluğun tepesi, plevrayı iter; plevraya girmez | Karmakar 2001 10.1097/00000542-200109000-00033; Krediet 2015 10.1097/ALN.0000000000000747 |
| eoi | sırtüstü; 6. kaburga üzerinde, ön aksiller–midklaviküler hat arası parasagital oblik; iğne düzlem içi (karede kaudalden) | DO derininde, kaburga/İKK üstünde | Elsharkawy 2021 Pain Med 10.1093/pm/pnab296; Turunç 2024 Obes Surg 10.1007/s11695-024-07454-4 |
| peng | sırtüstü; konveks, AİİS hizasında pubik ramusa paralel (pn 0,7/0,7); iğne lateralden mediale | psoas tendonu ile İPE periostu arası; FA'ya girmez | Girón-Arango 2018 10.1097/AAP.0000000000000847; Short 2018 10.1097/AAP.0000000000000701 |
| ql2 | lateral dekübitus; konveks, posterior aksiller hatta transvers; iğne düzlem içi | QL arka yüzü, torakolomber fasya; kasa girmez | Blanco 2015 10.1097/EJA.0000000000000299; Elsharkawy 2019 10.1097/ALN.0000000000002524 |

- Kareler: esp yeni kare usg-esp2.jpg (De Haan 2019 Cureus Şekil 1, T4 parasagital, CC BY; etiketler silindi; eski pediatrik lomber kare bırakıldı). pvb Reeves 2025, eoi Petiz 2023, peng Desai 2023, ql2 Kukreja 2019 (usg-gercek.js'deki temizlenmiş kareler).
- Motor: `cvx: 1` olan blokta (peng, ql2) kesit yelpaze biçiminde kırpılır (konveks prob).
- 3B LA: 24/24 blokta damar, kemik ve kas değerleri ≥1 (t24).
- PENG'de model hedefi psoas altında, kalça kemiği yüzeyinde (prob ekseninde kemik 30,8 mm, hedef 29,5 mm).

### Grup 6 düzeltmeleri (25 Ara 2026, Sln: "1.Esp de daha geniş anatomi görülmeli 2. Kalan blokların EOİ prob çok lateralde, peng usg karesi hatalı farklı bir usg görüntüsü lazım. QLB blok lokal anestezik yayılımı fasial plan boyunca olacak QL kas çevresine yayılım ince hat şeklinde olmalı.")
- ESP (ve paravertebral): komşu paket olarak `ust` ve `gog` eklendi; 3B'de skapula, latissimus, serratus ve göğüs duvarı da görünür.
- EOI: hedef x −114'ten −100'e alındı (midklaviküler hattın, x ≈ −77,5, ~22 mm lateralinde; ön aksiller hat ile midklaviküler hat arası, Elsharkawy 2021). Kesitte DO 10–15 mm, 6. kaburga 23 mm, hedef 21 mm (DO ile kaburga arası).
- PENG: yeni gerçek kare usg-peng2.jpg (Muawad 2026 Cureus Şekil 1; pediatrik olgu, lineer prob; PT, İPE, AİİS etiketleri silindi). Kare damar içermez (art boş); LA psoas tendonu ile İPE periostu arasında, `laIn` bu aralığı kırpar. Model konveks yelpaze olarak kalır (Girón-Arango 2018 konveks prob).
- QL2: LA fasya planı boyunca ince hat: karede ry 3 (çizimde ~4 px), `laIn` QL arka yüzündeki fasya bandı; 3B'de la3 r [24,6,1,5], kalınlık 1 mm (t23: kas 1,01).
- PENG (ikinci düzeltme, Sln: "Yetişkin karesi ara"): kare usg-peng3.jpg oldu (Tang 2023 BMC Anesthesiol Şekil 1; yaşlı kalça kırığı olgusu, konveks prob; etiketler ve oklar silindi). Muawad 2026 pediatrik karesi kaldırıldı. Gerçek iğne lateralden mediale görünür; çizilen iğne onun üstünden gider, LA psoas tendonu ile İPE arasındaki gerçek LA cebine oturur; FA art olarak işaretli.
- Serratus anterior plan (Sln: "Serratus anterior plan bloğu için de başka usg karesi ara"): kare usg-sap2.jpg oldu (Pais 2025 Cureus Şekil 1; lineer prob, sagital, solda kraniyal; LD, SA, 4. ve 5. kaburga). Çizilen iğne gerçek kateterin üstünden gider; LA LD–SA planında ince tabaka (`laIn`); karedeki yuvarlak karanlık alan damar olabileceği için art ile dışarıda bırakıldı.
- QL2 iğnesi (Sln: "QLB blokta iğne kas içine kadar giriyor iğneyi biraz geri çek kasa girmeyecek şekilde"): uç QL'nin arka fasyasının üstünde durur; karede ~15 px, 3B'de ~2 mm geri çekildi.
- PENG iğne yönü (Sln: "Peng blokta iğne tendonla kemik arasına ilerleyecek. Yanlış yöne ilerliyor. Kontrol et."): Tang karesi model kesitiyle aynı yöne yatay çevrildi (lateral solda, AİİS; medial sağda, İPE). İğne lateralden girer, ucu psoas tendonunun altında, tendon ile İPE periostu arasındadır; 3B iğne de lateralden gelir. Kural: karede lateral tarafı model kesitinin lateral tarafıyla aynı olmalı, yoksa 3B iğne ters yönden girer.
- QL2 LA şekli (Sln: "QL blokta lokal anestezik yayılması hilal şeklinde olacak."): karede LA, QL'nin arka-yan kenarını saran hilaldir (`laIn` hilal çokgeni); kasın içine girmez. 3B'de 1 mm'lik ince tabaka olarak kalır.
- Kare yazıları (Sln: "Usg karelerinin sol üst köşesindeki kendine not düştüğün cümleleri sil."): adım metinleri (`ev`) veri olarak durur ama hiçbir karenin üstüne yazılmaz.
- Bütün denetimler: t24 24/24, t13 hatasız, lint 0 hata.

## Blok durumu
| Blok | Durum | Not |
|---|---|---|
| fnb femoral | Önizlemede | Sln düzeltmeleri işlendi; siteye çıkış onay bekliyor |
| isb interskalen | Önizlemede (grup 1) | kare maskeleri temizlendi (`usg-isb-temiz.jpg`) |
| ssna ön supraskapular | Önizlemede (grup 1) | |
| ccb kostoklaviküler | Önizlemede (grup 1) | |
| icb infraklaviküler | Önizlemede (grup 1) | |
| axb aksiller | Önizlemede (grup 1) | |
| pecs1, pecs2, tap, mtapa | Önizlemede (grup 2) | gerçek karesi doğrulanmış |
| scb, sap, rsb | Önizlemede (grup 3) | gerçek karesi ve kaynakları doğrulandı |
| lfcn, ftb, ipack | Önizlemede (grup 4), Sln: "Sorun yok" (24 Ara) | gerçek karesi ve kaynakları doğrulandı |
| acb, pop, fib | Önizlemede (grup 5); acb Sln "Doğru görünüyor" (25 Ara) | gerçek karesi ve kaynakları doğrulandı |
| esp, pvb, eoi, peng, ql2 | Önizlemede (grup 6) | gerçek karesi ve kaynakları doğrulandı |
| diğerleri | Bekliyor | önce gerçek kare doğrulanmalı |

## Yeni blok ekleme adımları
1. `anat-gercek.js` girdisinden `pkg`, `hide`, `needle.tip`, `la`, `target` değerlerini al (oradaki `cut` görsel kesittir, USG düzlemi olmayabilir); `usg-gercek.js` girdisinden kare alanlarını kopyala; maske varsa kareyi temizle (`img2`).
2. `up` (probun oturduğu deri) ve `pn` (literatürdeki USG düzleminin normali) yaz; eğim literatürde sabitse `tiltFix`.
3. Çözücünün bulduğu uzman pozunda kesitte hedef + işaret yapılar görüntüde mi, derinlik ve komşuluk literatürle uyumlu mu bak (Node testi: `t12`). İki `anchors` yapısını seç.
4. Prob yerini, yönünü, eğimini ve iğne yönünü en az iki kaynakla karşılaştır (`anat3d.js` BLK `s` kaynakları + NYSORA/PubMed); `refs`'e yaz.
5. Karede damar lümenlerini (`art`) işaretle; LA evrelerini lümen dışında tut, yayılımı geniş göster.
6. Node testleri (kesit, yakınlık, çizim) + önizlemeyi aynı linkte yenile; bu tabloyu güncelle.

### Adduktor kanal: ven görünmeyen kare (25 Ara 2026)
- Sln: "Ven değil sadece arterin ve sinirlerin göründüğü usg bul" (blok: adduktor kanal).
- Yeni kare usg-acb3.jpg (615×695): Sonawane 2022 Cureus Şekil 9C (CC BY), etiketsiz panel. Etiketler eş panelden aktarıldı: Sartorius, FA, SS, ALK, AMK, VMK. FV etiketi ve ven dairesi kaldırıldı.
- FA yaklaşık 124×88 px elips; art iki daireyle [[165,505,44],[220,505,44]]. LA FA'nın lateralinde, sartorius altında safen sinir çevresinde (cx100 cy462 rx45 ry14). İğne sol üstten sartorius içinden iner, ucu LA içinde FA lateralinde (Sln "İğne nerede" sonrası iğne uzatıldı, önceki kısa iğne parlak fasyada seçilmiyordu). chk: LA'ya değen koyu leke yok.
- Prob yeri değişmedi (z 550). 3B model kesitinde FV anatomik olarak durur; kural yalnız gerçek USG karesi içindir.

## Grup 7 (25 Ara 2026, Sln: "Devam edelim")
Gerçek kareler BlokNavi'nin doğrulanmış USG katmanından (usg-gercek.js) alındı; her blok için 2 kaynak PubMed'de doğrulandı.

| Blok | Paket | Prob | Hedef (3B) | Kare | Kaynaklar |
|---|---|---|---|---|---|
| QL1 | kar | orta aksiller hat, transvers | TA aponevrozunun derini, QL'nin anterolateral kenarı | Zanbak Mutlu 2025 Şekil 1A (çocuk) | Blanco 2015; Elsharkawy 2019 |
| QL3 | kar | posterior aksiller hat, L4, yonca işareti | QL ile psoas arasındaki plan | Coppens 2020 Şekil 1 | Dam 2017; Hansen 2019 |
| Transversalis fasya plan | kar | iliak krista üstü, transvers | TA'nın arka ucu, TA ile transversalis fasya arası | Bilgin 2023 Şekil 1A | Chin 2012; Chin 2017 |
| İlioinguinal / iliohipogastrik | kar | SİAS medialinde, göbeğe eğik | İO ile TA arası, SİAS'ın ~16 mm medialinde | Chinna-Meyyappan 2026 Şekil 1A | Willschke 2005; Eichenberger 2006 |
| Suprainguinal fasya iliaka | ing (+kar) | SİAS medialinde sagital oblik | fasya iliakanın altı, iliakus yüzeyi | Desai 2023 Şekil 2 | Hebbard 2011; Desmet 2017 |

- 3B iğnenin giriş yönü vücut koordinatlarında denetlendi (nd.mjs): QL3 arkadan, ilioinguinal medialden, suprainguinal FİB kaudalden, PENG lateralden girer.
- QL3 karesinde LA, QL'nin alt (ön) kenarındaki QL–psoas planına alındı (`laIn`); QL kasının içine taşmaz.
- Denetimler: t24 29/29, t13 hatasız, lint 0 hata.

### Grup 7 düzeltmeleri (25 Ara 2026)
- Sln: "QL1 hilal şeklinde / QL3 TA ve QL altına yayılan koltuk değneği şeklinde / TFPB iğneyi geri çek kılıf içinde iğne kalsın / SFIPB başka bir usg karesi bul".
- **QL1:** LA, QL'nin anterolateral kenarını saran hilal (laIn hilal çokgeni).
- **QL3:** LA, QL ile psoas arasından başlayıp TA ve QL'nin altına uzanan koltuk değneği biçimi.
- **TFPB:** iğne geri çekildi; uç TA'nın derin fasyasının (kılıfın) içinde kalır, LA onun derininde.
- **SFİB:** yeni kare Lim JY, Chan CH. Cureus 2024;16(7):e65732, Şekil 1 (CC BY 4.0, 81 yaş). Papyon işareti (sartorius kaudalde, iç oblik kraniyalde), DSİA, iliakus ve ilium net; kaudal solda, model kesitiyle aynı yön. İğne kaudalden, uç fasya iliakanın altında; LA fasya iliaka ile iliakus arasında kraniyale ince şerit, DSİA'ya girmez. Desai 2023 karesi kaldırıldı.

### TFPB literatür kontrolü (29 Ara 2026)
- Sln: "TFPB blokta sanal prob yerleşimini kontrol et".
- Kaynaklar (PubMed, tam metin): Fouad 2021 Korean J Pain 10.3344/kjp.2021.34.2.201 (prob orta aksiller hatta iliak kristanın hemen üstünde transvers; iğne probun önünden düzlem içi, üç lateral karın kasını geçerek posterolaterale; uç TA ile transversalis fasya arasında); Abdelbaser 2023 BMC Anesthesiol 10.1186/s12871-023-02043-x (LA TA'nın arka kuyruğunu saran derin aponevroz ile transversalis fasya arasına, QL'nin lateral ucu görüntüde).
- Prob yeri ve açısı, iğne yönü ve 3B uç/LA literatürle uyumlu: 3B'de uç TA'nın derin yüzünün 0,4 mm altında, TA'nın arka ucunun ~10 mm önünde; LA TA ile periton arasında, kas/damar/kemik dışı.
- Sapma USG karesindeydi: uç [478,228] TA'nın yüzeyel (İO–TA) parlak çizgisindeydi, LA derin çizgiyi ikiye bölüyordu. Uç TA'nın derin parlak çizgisinin alt kenarına `[450,271]` alındı (iğne TA kuyruğunu geçer); LA bu çizginin hemen derininde ince mercek, `laIn` ile TA–transversalis fasya planında tutulur.

### TAP iğnesi 1 mm ileri (29 Ara 2026)
- Sln: "TAP blokta iğneyi 1 mm ilerlet". Uç aynı yolda 1 mm ileride: karede `[300,327]` (~13 px/mm), 3B'de `tip3 [-104.0,-112.3,1000]`. Uç hâlâ İO ile TA arasındaki planda, TA'nın 1 mm üstünde; kasa girmez. LA yeri değişmedi (t24 OK).

- Sln: "1mm daha ilerlet" (29 Ara 2026). Uç aynı yolda 1 mm daha ileride (toplam 2 mm): karede `[312,334]`, İO ile TA arasındaki parlak fasya çizgisinde; 3B'de `tip3 [-103.3,-111.6,1000]`, uç TA'nın yüzeyine değiyor, kasın içine girmiyor. LA yeri değişmedi.

## Uygulama ipuçları (25 Ara 2026)
- Sln: "Uygulama İpuçları da tüm bu Sanalprob md dosyasındaki prob animasyonu altında yer alsın".
- Kural: her sanal prob bloğunda, USG animasyon panelinin altında katlanabilir "Uygulama ipuçları" listesi gösterilir. Liste BlokNavi'deki gerçek USG kartının İpuçları ile aynı kaynaktır (`usg-gercek.js` → `window.BNUSG.tips(key)`), ayrı kopya tutulmaz. Altında her blok için ortak güvenlik notu (TIPS_ALL) yer alır.
- Yeni blok eklenirken `usg-gercek.js` TIPS içinde o bloğun ipuçları da olmalı; yoksa bölüm görünmez.

### Sln düzeltmeleri, ikinci tur (25 Ara 2026)
- Sln: "QL3 blokta probu konveks prob göster ve iğne TA ile QL kas arasına gelsin. SFIPB ta iğne fascia iliacaya doğru gelsin. İpuçları md dosyasında da sekme şeklinde olsun. Basılınca açılsın."
- **Konveks prob (3B):** `cvx: 1` olan blokta 3B prob da konveks çizilir: kavisli 5 cm yüz, yelpaze ışın. Bugün PENG, QL1, QL2 ve QL3'te geçerli. Lineer bloklarda düz prob kalır.
- **QL3:** iğne ucu TA ile QL kasının birleştiği yerde (kare ve 3B); LA buradan koltuk değneği biçiminde TA ve QL'nin altına yayılır. 3B LA yeniden yerleştirildi (laBest, damar/kemik/kas dışı).
- **SFİB:** iğne kaudalden sığ açıyla doğrudan fasya iliakaya yönelir; uç fasyanın hemen altında.
- **İpuçları sekmesi:** "Uygulama ipuçları" animasyonun altında kapalı bir sekmedir; basınca açılır, yeniden basınca kapanır (ok işareti döner). Bütün bloklarda böyledir.

### Sln düzeltmeleri, üçüncü tur (25 Ara 2026)
- Sln: "QL3te iğne biraz ileri gidecek kas içinde kalmış. SFIPB da çizdiğim doğrulta gelecek" (SFİB için ekran görüntüsüne doğrultuyu çizdi).
- **QL3:** karede iğne aynı doğrultuda biraz ilerletildi; uç kasın dışında, TA ile QL arasındaki boşlukta, LA'nın başlangıcında.
- **SFİB:** iğne Sln'in çizdiği doğrultuda: kaudalden sığ açıyla, sartoriusun altından ve DSİA'nın altından fasya iliaka boyunca ilerler; uç fasyanın hemen altında. LA uçtan başlayıp fasya iliakanın altında kraniyale uzanır, karedeki koyu yapıya girmez.
- Genel kural: kullanıcı ekran görüntüsüne doğrultu çizdiyse iğne o çizginin açısı ve bitiş noktasıyla çizilir.

## Grup 8: gövde blokları (25 Ara 2026)
- Sln grup 8 için "Gövde" seçti. Kareler BlokNavi'nin doğrulanmış gerçek USG katmanından (usg-gercek.js), hepsi CC BY 4.0; iğne izi ve LA çizimi oradaki eğitim katmanıyla aynı.

| Blok | Paket | Prob / iğne | 3B hedef | Kaynaklar |
|---|---|---|---|---|
| TLIP | kar | L3 transvers, lateralden mediale | MF (modelde medial kas kitlesi `lng`) ile LG (`ilc`) arası fasya | Hand 2015 10.1007/s12630-015-0431-y; Ahiskalioglu 2017 10.1016/j.jclinane.2017.04.015 |
| ITP | pvb | T5–T6 parasagital, kraniyalden kaudale | TÇ arka sınırı ile plevranın orta noktası, SKTL'nin arkası | Costache 2017 10.1111/anae.14004; Nielsen 2024 10.1136/rapm-2023-104972 |
| SPSIP | pvb | skapula üst medial kenarı sagital, kaudalden kraniyale | kaburganın arka yüzü, SPS'nin derini | Tulgar 2023 10.7759/cureus.34582; Ciftci 2023 10.23736/S0375-9393.23.17432-3 |
| İnterkostal | pvb | kaburga açısı (orta hattın ~6 cm lateralinde) sagital, kaudalden kraniyale | üstteki kaburganın alt kenarının hemen altı, plevranın 2 mm arkası | Zinboonyahgoon 2019 10.1186/s12871-019-0762-2; Lee 2019 10.1002/jum.14758 |
| RIFPB | kos | ksifoidin 4 cm lateralinde sagital, kaudalden kraniyale | rektusun derin yüzü ile 7. kostal kıkırdağın ön yüzü arası | Tulgar 2023 10.1016/j.jclinane.2023.111163; Danisan 2026 10.1007/s00464-026-12787-5 |

- Model notları: modelde 3. kaburga yok; SPS 2–5. kaburgalara yapıştığı için SPSIP 3B hedefi 4. kaburgadadır (gerçek kare 3. kaburga). Modelde multifidus ayrı parça değil; kar paketinde medial kas kitlesi (`lng`) MF, lateral kitle (`ilc`) LG olarak adlandırıldı.
- Plevra pvb paketinde kas sınıfındadır; LA ondan da en az 1 mm uzak tutulur (3B LA 5/5 temiz).
- 3B iğne giriş tarafı karedekiyle aynı: TLIP lateralden, ITP kraniyalden, SPSIP/interkostal/RIFPB kaudalden.

### Grup 8 düzeltmeleri (25 Ara 2026)
- **RIFPB:** Sln: "RFIPB hilal şeklinde yayılacak". LA 7. kıkırdağın kubbesini saran hilal: rektusun derin yüzü ile kıkırdağın ön yüzü arasında, uçlara doğru incelir (laIn hilal poligonu).
- **ITP:** Sln: "ITP yayılımı yay şeklinde daha kavisli olacak", "ITP açılımını kaynaklardan kontrol et". Kaynaklar: Costache 2017 (10.1111/anae.14004), Cho 2022 mikro-BT (10.1016/j.jclinane.2022.110646), Pangthipampai 2025 MRI (10.1016/j.jclinane.2024.111718). LA SKTL'nin arkasındaki (retro-SKTL) boşlukta toplanır; parasagital görüntüde iki TÇ arasında SKTL'yi öne iten, ortada en derin, TÇ uçlarına doğru incelen bir yay çizer. Oradan kostotransvers foramen ve kostotransvers boşluk yoluyla paravertebral, interkostal ve epidural alana geçer. Çizimde LA plevraya ve TÇ kemiğine girmez. İğne ucu yayın orta-kraniyal kısmında.
- **ITP iğne:** Sln: "ITP de iğneyi çek geri kılıfın içinde duracak şekilde", sonra iki kez "Biraz daha geri al". İğne ucu üç kez geri çekildi; uç yayın kraniyal ucunun üstünde, ESK ile yay arasında, LA ucun altında küçük bir birikimle yaya bağlanır; uç retro-SKTL yayının içinde durur, SKTL'ye ve plevraya ilerlemez. Yay ortada biraz kalınlaştırıldı ki uç LA'nın içinde kalsın.

## Grup 9: alt ekstremite blokları (25 Ara 2026)
Sln grup 8'i onayladı ("Doğru görünüyor", "İlerleyelim"). Grup 9 = subgluteal siyatik, lomber pleksus (Shamrock), safen, superomedial genikülar, ayak bileği (tibial sinir). Kareler BlokNavi usg-gercek.js'teki doğrulanmış CC BY karelerdir.

| Blok | Paket | Prob | İğne yönü | Hedef | Kaynaklar |
|---|---|---|---|---|---|
| sci | glt | BT–İT arası enine, yüzüstü | lateralden mediale | siyatiğin lateral kenarı, subgluteal boşluk | Karmakar 2007 (10.1093/bja/ael364); Danisan 2022 (10.1016/j.jvir.2021.10.018) |
| lpb | kar | iliak krest üstü, konveks, yan yatış | arkadan öne (ES, QL içinden) | psoasın arka kısmı, TÇ önü | Strid 2017 (10.1093/bja/aew464); Sauter 2015 (10.1097/EJA.0000000000000265) |
| saphen | acb | uyluk ortası medial, enine | lateralden (VM üzerinden) | sartorius altı, FA lateralinde safen sinir | Krombach 2007 (10.1016/j.rapm.2007.04.006); Manickam 2009 (10.1097/aap.0b013e3181bfbf84) |
| gnb | diz | diz medialinde femura paralel (sag) | proksimalden distale | femur gövde–kondil geçişinde kemik yüzeyi, GA yanı | Kim 2019 Pain Physician (PMID 30921977); Kolakkanni 2023 (10.1186/s12891-023-06761-8) |
| ankle | aya | medial malleol üstü, enine | arkadan öne | tibial sinir, posterior tibial arterin arkası | Redborg 2009 (10.1097/AAP.0b013e3181a343a2); Benimeli-Fenollar 2025 (10.3390/clinpract15120227) |

- **Genikülar:** Karedeki gerçek iğne kemiğe varmadan bitiyordu; çizimde iğne aynı doğrultuda kemik yüzeyine, GA'nın hemen proksimaline uzatıldı. LA kemik yüzeyinde VM altında ince bant (laIn), kemiğe ve GA lümenine girmez.
- **Ayak bileği:** LA tibial siniri sarar; posterior tibial arter ve iki ven art dairesiyle dışlanır.
- **Safen:** FA lümeni (koyu atımlı alan) art dairesiyle dışlanır. Uyluk ortası düzeyi (z 600), adduktor kanal bloğundan (z 550) biraz proksimal.
- **3B:** Beş bloğun 3B LA'sı damar/kemik/kas dışında (t23 OK), iğne giriş yönleri doğru (nd.mjs). Lomber pleksusta model pleksus siniri içermez; hedef psoasın arka kısmıdır.
- **Önizleme paketi kuralı:** Yeni bir blok önizlemede olmayan bir model paketini (pkg veya ctx) kullanıyorsa, önizleme klasörüne `anat/<pkg>.json` ve `anat/<pkg>-bin.js` (bin dosyasının base64 hali) eklenir ve index.html'e script etiketi konur. Grup 9'da glt (kalça) ve aya (ayak bileği) eksikti; subgluteal siyatik ve ayak bileği bloğu "Model yüklenemedi" verdi (Sln: "Önizlemede yüklenmiyor"). Yayından önce bütün blokların paketleri ve kareleri önizleme klasöründe denetlenir.
- **Ayak bileği düzeltmesi (Sln 25 Ara 2026: "Ayak bileği probu hareket etmiyor, usgde iğne damarlar içinden geçiyor onu düzelt"; sonra "İğneyi biraz geri çek sinire giriyor": uç sinirin dışında, arka kenarında durur):** Karedeki gerçek iğne damarların hemen yanından geçiyordu; kopyada (usg-ankle-sp.jpg) silindi, BlokNavi'nin kendi karesi (usg-ankle.jpg) değişmedi. Çizilen iğne arkadan, damarların derininden sinirin arka-derin kenarına gelir; damar lümenleri art daireleriyle dışlanır.
- **Yana bakan derideki bloklarda başlangıç görünüşü:** Anatomik görünüşte kamera önden bakıyordu; deri yüzeyi yana (medial/lateral) bakan bloklarda deri kenardan görüldüğü için parmakla prob kaydırılamıyordu. Bu bloklarda kamera, hasta dik (anatomik pozisyon) dururken o yana döner (anatTh). Etkilenen bloklar: ayak bileği, genikülar, lomber pleksus, lateral TAP, QL2. Arka yüzdeki bloklar önden açılır; arka için "Ekranı döndür".

## Grup 10: omuz, boyun ve önkol blokları (26 Ara 2026)
Sln grup 9'u onayladı ("Doğru görünüyor", "İlerleyelim"). Grup 10 = suprascapular (posterior), klavipektoral fasyal plan, aksiller sinir, stellat ganglion (C6), önkol ortası radial sinir. Kareler BlokNavi usg-gercek.js'teki doğrulanmış CC BY karelerdir. Önizlemeye boy (boyun) ve onk (önkol) paketleri eklendi.

| Blok | Paket | Prob | İğne yönü | Hedef | Kaynaklar |
|---|---|---|---|---|---|
| ssn | ust (+omz) | supraspinöz fossa, spinaya paralel | medialden laterale | fossa tabanı, supraspinatus altı, sinir yanı | Chan 2011 (10.1097/AAP.0b013e3182204ec0); Saravanan 2022 (10.4103/sja.sja_782_21) |
| cpb | ust | klavikula ortasında, kemiğe dik (sag) | kaudalden kraniyale | klavikulanın ön yüzü, PMaj ile kemik arası | Labandeyra 2024 (10.1136/rapm-2023-104785); Metinyurt 2021 (10.1016/j.jclinane.2021.110197) |
| axn | omz (+ust) | omuz arkası, humerusa paralel (sag) | kraniyalden kaudale | dörtgen boşluk, sinirin kraniyal kenarı | Chong 2026 (10.1136/rapm-2026-107774); Saravanan 2022 |
| sgb | boy (+isb) | C6, boyun önü, enine | lateralden mediale, karotisin arkasından | longus colli ön yüzü, prevertebral fasya altı | Gofeld 2009 (10.1097/AAP.0b013e3181b494de); Narouze 2014 (10.1007/s11916-014-0424-5) |
| fam | onk (+kol) | önkol ortası radial taraf, enine | lateralden | yüzeyel radial sinir, brakioradialis altı | McCartney 2007 (10.1016/j.rapm.2007.02.011); Liebmann 2006 (10.1016/j.annemergmed.2006.04.014) |

- **Aksiller sinir:** Karedeki iğne sinirin altından humerusa kadar iniyordu; çizimde uç sinirin kraniyal kenarında durur (BlokNavi ipucu: sinirin hemen kraniyalinde dur, arterin altına ilerleme). LA PSHA lümenine girmez.
- **Stellat:** İJV ve karotis lümenleri art daireleriyle dışlanır; iğne karotisin arkasından geçer.
- **Radial:** Radial arter lümeni dışlanır.
- **3B:** Beş bloğun 3B LA'sı damar/kemik/kas dışında (t23 OK), iğne giriş yönleri doğru (nd.mjs). Önizleme yükleme testi (pv) beş blokta hatasız.

### Grup 10 düzeltmeleri (26 Ara 2026, Sln)
- Sln: "Supraskapular ve klaviprktoral blokta iğneyi 1 cm geri çek. C6 stellat blok için başka usg karesi seç".
- Supraskapular (ssn): çizili iğne ~1 cm (≈72 px) geri; uç [328,313], LA {485,332,140,24,8}.
- Klavipektoral (cpb): çizili iğne ~1 cm (≈116 px) geri; uç [279,164], LA {340,172,72,11,8}. Karedeki gerçek iğnenin yeni uçtan ötesi silindi: `usg-cpb-sp.jpg` (asıl `usg-cpb.jpg` değişmedi).
- Stellat (sgb): yeni kare Dadali S ve ark. Medicina 2026;62(9):1784, Şekil 2A (CC BY 4.0; PMC13609291). Yazılar ve kesik ok silindi, alttaki yön yazıları kırpıldı, görüntü yatay çevrildi ki lateral solda, iğne soldan gelsin: `usg-sgb2.jpg` (720×485). İğne lateralden mediale düzlem içi, karotisin derininden; uç longus collinin önünde, prevertebral fasyanın altında [185,250]; LA {222,262,62,13,6}; art: karotis [240,180,46], İJV [118,175,22].
- Kural: çizili iğne geri çekilince karedeki gerçek iğnenin uçtan ötesi bir kopyada silinir; asıl dosya korunur.

### Romboid interkostal blok (rib, 26 Ara 2026)
- Sln "İlerleyelim" (grup 10 düzeltmeleri onaylandıktan sonra).
- Paket pvb (ctx esp, ust, gog), sag. Prob skapulanın medial kenarının hemen medialinde, T5–T6 düzeyinde oblik sagital; up [0,0,-1], pn [1,0,0].
- tgt [-60,-3.5,1240] (6. kaburganın arka yüzü ile romboid majör arası), tip3 [-60,-3.5,1242] (iğne kraniyalden kaudale). la3fix off [-2,-3,-1], fit [.2542,.2542,.3247]; LA kemik, kas ve plevra dışında. Modelde interkostal kas yok; LA romboid ile kaburga arasındaki ince planda kalır.
- Kare: Toda C ve ark. Ochsner J 2021, Şekil 2 (CC BY 4.0), mevcut usg-rib.jpg; koyu cep gerçek LA. İğne [[0,60],[146,216]], uç [150,220], LA {200,227,115,14,-3}.
- Kaynaklar: Elsharkawy 2016 Anaesthesia 10.1111/anae.13498; Elsharkawy 2018 Reg Anesth Pain Med 10.1097/AAP.0000000000000824.
- Önizleme: usg-rib.jpg eklendi; pvb paketi zaten vardı.

### Grup 11 (26 Ara 2026): eksik 5 blok
- Sln: "Kalan 5 blok nerede", "50 blok var". BlokNavi'deki 50 bloğun 5'i sanal probda yoktu: uas, epidural, spinal, pasc, shp. Kol açısından önce eklendi; kol açısı yine en sonda.

| Blok | Paket | Prob ve iğne | Hedef / LA | Kaynaklar |
|---|---|---|---|---|
| uas (kol ortası radial) | kol (ctx ust) | posterolateral enine; iğne lateralden | tgt [-213.5,-49.6,1096], la3fix [-2,6,-4]/[.729,.729,.2165] | Foxall 2007 10.1016/j.rapm.2007.02.006; Balaban 2019 10.7759/cureus.3949 |
| epidural | lom, sag, cvx | paramedian sagital oblik; iğne kaudalden | tgt [-1.5,-61,972] (flavum–dura arası), la3fix [0,3,-1]/[.2288,.2288,.4329] | Karmakar 2009 10.1093/bja/aep079; Grau 2001 10.1053/rapm.2001.19633 |
| spinal | lom, sag, cvx | aynı; iğne kaudalden | tgt [-1,-67.3,973] (intratekal), la3fix [0,0,0]/[.2824,.2824,.2165] | Chin 2011 10.1097/ALN.0b013e31821a8ad4; Perlas 2016 10.1097/AAP.0000000000000184 |
| pasc | acb | uyluk ön-medial enine; iğne lateralden | tgt [-53.5,-130,645] (sartorius derini), la3fix [0,6,-1]/[.4437,.85,.4437]; karede LA {280,500,120,50,8}, art FA [112,464,34] | Pascarella 2022 10.1002/anr3.12165; Atalay 2023 10.23736/S0375-9393.22.16943-9 |
| shp | pel, cvx | orta hat enine; iğne yandan | tgt [0,-98.5,904] (L5 önü), la3fix [2,0,-4]/[1,1,1]; art İA [287,452,34], [606,516,34] | Mishra 2008 10.1177/0310057X0803600518; Plancarte 1990 10.1097/00000542-199008000-00008 |

- Notlar: epidural 3B hedef L3–L4, gerçek kare L5–S1. Spinal ve epidural 3B LA'sı küçük görünür (modelde epidural ve intratekal aralık dar; dura kas gibi dışlanıyor). Pel paketinde karın ön duvarı yok; 3B görünüm intraoperatif yaklaşıma benzer, gerçek kare perkütan.
- Önizleme: lom paketi (lom.json, lom-bin.js, script etiketi) ve 5 kare eklendi; usg-ipuclari.js 50 blok.
- PASC düzeltmesi (Sln, 26 Ara: "Pasc ta iğneyi 2 cm geri çek"): karede iğne ~2 cm (≈272 px) geri, uç [424,340], LA {380,362,120,28,12} sartoriusun derin yüzü boyunca. 3B'de iğne yolu kısa (hedef derinliği ~18 mm) olduğundan uç ~5 mm geri: tgt [-56.3,-134.2,645], la3fix [0,6,3]/[.522,1,.2316].
- PASC ikinci düzeltme (Sln, 26 Ara: "Fazla geride 1 cm ilerlet"): karede iğne ~1 cm (≈136 px) ileri, uç [307,409], LA {300,425,130,30,10} sartoriusun derininde. 3B uç [-54.9,-132.1,645], la3fix [2,3,2]/[.522,1,.3206].


### Kol abdüksiyonu (26 Ara 2026)
- Sln: "Kol biraz daha açık pozisyonda olmalı aksillerde özellikle", "En son kol açısına bakacağız"; grup 11 onaylandıktan sonra yapıldı.
- Açılış her zaman anatomik pozisyondur, kol yanda. Abdüksiyon yalnız blok pozisyonunda: `.b-pos` tıklanınca blok `open(key, host, { pos: 'blok' })` ile yeniden yüklenir ve `abdClone(key)` kolu açılmış kopyayı verir; geri dönüşte özgün blok yüklenir.
- Blok alanı `abd: { piv, deg, w, la3fix }` (axb: piv [-164,-79,1317] humerus başı merkezi, deg 83, w [-135,-165]). Kopyada (`abdOn`) motor kolu ön-arka eksen etrafında döndürür (prep içinde, köşe başına):
  - Sert parçalar tam döner: hum, cbm, bks, bkl, trl, trm, trs, brl, brr, bra, bas, dba, dsp, dac.
  - Sabit kalır: skapula, klavikula, kaburgalar, plevra, skalenler, subklavius, trapez, supra/infraspinatus, pektoralis minör, subklavyen damarlar, omohyoid.
  - Ara yapılar (aksiller arter/ven, pektoralis majör, teres majör, subskapularis, sinirler) ham x'e göre yumuşak geçişle döner (x > -135 mm: 0, x < -165 mm: tam).
  - Kopyanın blok alanları (tgt, tip3, la3.at, up, pn) aynı açıyla bir kez döndürülür; veri dosyada addüksiyon koordinatında kalır.
- axb la3fix: anatomik pozisyonda off [2,0,4], fit [.2542,.1561,.059]; blok pozisyonunda `abd.la3fix` off [2,0,4], fit [.2288,.1653,.059]. Gerçek USG karesi değişmedi.
- Denetim (26 Ara 2026): bütün bloklar `S.pos = 'anat'` ile açılır; bu kuralı bozan yalnız aksiller bloktu (kol açık başlıyordu), düzeltildi.
- Kontrol: önden nokta bulutu görünümünde kol yatay (abdview.py); t24 50/50, t13 hata 0, önizleme snap %100.

### Üst ekstremitede geniş anatomi (26 Ara 2026)
- Sln: "İnterskalen ve üst ekstremite bloklarında anatomiyi daha geniş tut".
- Komşu paketler genişletildi ve ilk kamera uzaklığı 0,46 m yerine 0,62 m (`camR`):

| Blok | ana | ctx (yeni) |
|---|---|---|
| isb | isb | omz, boy, ust |
| ssna | omz | isb, boy, ust |
| ccb, icb, axb | ust | isb, kol, omz, gog |
| scb | ust | isb, kol, omz, boy |
| ssn | ust | omz, isb, kol |
| cpb | ust | isb, omz, gog |
| axn | omz | ust, isb, kol |
| fam | onk | kol, ust |
| uas | kol | ust, onk, omz |

- Uzman pozları değişmedi (11 blokta önce/sonra aynı). Yeni komşu yapılar yüzünden iki blokta 3B LA yeniden hesaplandı: ssna la3fix [0,3,1]/[1,1,.3206], icb [-5,-6,3]/[.4437,.7225,.4437]. t24 50/50, önizleme 11 blokta snap %100.


## OSTAP, 51. blok (27 Ara 2026)
Sln: "Ostap ı yapılan güncel RCT lerde hangi cerrahilerde çalışılmışsa o cerrahilere ekleyelim ve sanal prob md ve 3Banatomi geliştirilmiş md ve şematik çizimlerden oluşan bütünsel şablonunu hazırlayalım." Bütün şablon: docs/OSTAP-SABLON.md.
- Gerçek kare Huang 2020 Sci Rep Şekil 2G (CC BY 4.0, subkostal TAP iç nokta, LA verilmiş); yön etiketleri BlokNavi yorumu (sol kaudolateral, sağ kraniomedial).
- Prob kosta kenarına paralel oblik (pn [-0.66,0.75,0]); iğne kraniomedialden; uç ve LA rektus abdominis ile transversus abdominis arasında; LA damar, kemik ve kas dışında (t23 OK).
- Kaynaklar: Hebbard 2008, Hebbard 2010 (teknik), Huang 2020 (kare).
- Yeni kural: bir bloğun cerrahi kart maddesi kendi `src` listesini taşıyabilir; varsa kartın PROSPECT kaynakları o maddede gösterilmez. Kısaltmalı blok adları (OSTAP) genel adın (TAP) eşleşmesine düşmez.
- OSTAP iğnesi (Sln, 27 Ara 2026: "Ostap iğnesini 2cm ilerlet çok geride kalmış"): karede iğne karedeki gerçek iğnenin ucuna kadar ilerletildi (uç [82,302], ~211 px ≈ 1,4 cm; tam 2 cm kare kenarını aşar), LA {305,336,222,62,-6}. 3B'de uç değişmedi: iğne 3B'de dik iner ve rektus–transversus planı ~4 mm ince, ilerletmek periton ve karaciğere girer.

## 52. blok – servikal pleksus (scp; 31 Ara 2026, Sln: "Servikal pleksus bloğu: Nerveblox'un 12 bölgesinden BlokNavi'de olmayan tek bölge bu.")
- Sınıflama hedef kompartmana göre (Kim 2018 10.4097/kja.d.18.00143): yüzeyel = deri altı / yatırım fasyasının hemen altı; ara = derin servikal fasyanın yüzeyel (yatırım) yaprağı ile prevertebral fasya arası (C2–C4 kompartmanı); derin = prevertebral fasya altı (BlokNavi'de yok). Sanal prob ara yaklaşımı gösterir; yüzeyel blok metinlerde ve ipuçlarında.
- Prob: C4 (tiroid kıkırdağı üst kenarı), SKM'nin arka kenarının orta noktası, enine; `pkg boy`, `ctx isb` (levator skapula, C3–C4). Model deri normali burada tam laterale baktığı için `up [-0.82, 0, 0.57]` ve `upFixed` (prob SKM'nin arka yarısının üstünde, ışın mediale; gerçek karede SKM yüzeyde).
- Hedef `tgt [-42, -83, 1418]`: SKM'nin derin yüzü ile orta skalen/levator skapula arasındaki plan (modelde aralık 2–4 mm). İğne lateralden mediale. LA `laShiftMax 5` (plandan kaçmasın); t23 benzeri denetim: damar 5,1, kemik 5,0, kas 1,3 (≥1); `la3fix { off [-5,-3,-4], fit [0.6561, 0.6561, 0.3247] }` → 3B LA ≈ 7 × 11 × 0,8 mm ince tabaka.
- Sinirler paket dışı, şematik (BP3D mm): punctum nervosumdan küçük oksipital, büyük aurikular, transvers servikal, supraklaviküler; frenik anterior skalenin önünde prevertebral fasyanın derininde.
- Gerçek kare: Han JU ve ark. J Pers Med 2023;13(7):1080, Şekil 1A (CC BY 4.0), `usg-scp.jpg` 492×470; yazılar ve iğne ok başları silindi, yatay çevrildi (lateral solda, iğne soldan). Karedeki iğne gerçek; LA karede yok, temsilî; karotis lümeni `art`, LA `laIn` ile SKM fasyası ile derin kaslar arasında.
- LA yayılımı literatürü: Seidel 2015 (kadavra, kraniokaudal, prevertebral lamina geçirgen değil) 10.1007/s00101-015-0018-6; Pandit 2003 (yüzeyel, yatırım fasyası altı) 10.1093/bja/aeg250; Opperer 2022 (diyafram hareketi yüzeyel 4,34, ara 3,86, derin 2,04 cm) 10.1136/rapm-2021-102851.
- 1 Oca 2027 birleştirme (Sln "Evet, birleştir"): gerçek kare Rössel 2019 Şekil 2B (usg-icpb.jpg gerçek kare sayfası, usg-icpb2.jpg sanal prob; CC BY, fasya çizgileri yazarların), Han 2023 karesi kaldırıldı; laIn yok, la elipsi ve karotis/İJV dışlaması paketten. Yüzeyel servikal pleksus bloğu (scpb) ayrı kart: şema, USG benzetimi, animasyon, 3B prob yerleşimi, gerçekçi bölge; sanal probu yok. 3B yüz-boyun-omuz eki (boy-ek) yalnız scp bloğunda.
- 1 Oca 2027, Sln: "İğneyi 1 mm geri çek" (servikal pleksus, ara): karede uç iğne yolu boyunca ~17 px (513 px / 30 mm) geri, uç [197,148]; yeşil iğne işaretinin yeni uçtan ötesi usg-icpb2-sp.jpg kopyasında silindi (asıl dosya korunur). 3B tip3 [-43.15,-82.1,1418] (iğne boyu 28,7 → 27,6 mm). LA yeri değişmedi: damar 5,1, kemik 5,0, kas 1,3 mm (≥1).
