# BlokNavi – Plan bloklarında lokal anestezik yayılım kuralları

Bu dosya, blok kartlarındaki "yakın görünüm" (zoom) penceresinde lokal anestezik (LA) yayılımının nasıl çizileceğini kurala bağlar. Yeni bir plan bloğu çizilirken ya da mevcut bir çizim değiştirilirken önce bu dosyaya bakılır; çizim buraya uymuyorsa çizim düzeltilir. Anatomi ve 3B kuralları için docs/ANATOMI-3B.md, genel bağlam için docs/PROJE-PROFILI.md.

Kod yeri: `app/app.js` içinde `PLANE` IIFE (`function blockFig(` öncesi). Her blok bir yapılandırma nesnesidir: `t, top, nv, la, o, nd, sg, sl, so, sdot, snd, fc, ft, src`.

## 2026-12-12 · Genel çizim kuralları

### 1. Yayılım bir plan boyunca ince bir bant olarak çizilir

- LA hiçbir zaman yuvarlak bir top ya da kas içine dolmuş bir leke olarak çizilmez. Fasyal plan bloklarında ilaç iki fasya ya da kas arasındaki potansiyel aralığı açar ve o aralık boyunca ilerler.
- Üst panel, planı yüzden (en face) gösterir. Yayılım `BD(p, wu, wl)` bandıyla çizilir: `p = [x0,y0,cx,cy,x1,y1]` ikinci derece eğri olan merkez hat, `wu` ve `wl` iki yandaki yarı genişliktir. Bant uçlara doğru incelir (`max(.18, sin(πt)^.6)`).
- Bant, literatürde gösterilen yayılım yönünde uzar (kraniokaudal, mediolateral ya da kosta kenarı boyunca). Ana yön dışındaki genişlik dar tutulur.
- Bandın sınırı, plandaki anatomik sınırı geçmez (ör. TFPB'de QL lateral kenarı, M-TAPA'da kosta kenarı, QL3'te QL–psoas planı). Bu sınır gerekiyorsa kesik çizgiyle ve kısa bir etiketle (`top` içinde) gösterilir.

### 2. Üç evre

- `la` dizisi her zaman üç banttır: 1. evre (ilk hacim), 2. evre (tam hacim), 3. evre (değişken, kesik çizgili).
- Evreler iç içedir: her evre bir öncekini kapsar.
- 3. evre yalnızca kaynaklarda "değişken", "olguların bir kısmında" ya da "kadavrada tutarsız" diye geçen yayılımı gösterir.

### 3. Sinirler sarıdan yeşile döner

- Sinir rengi `#F1C40F` (sarı); LA bandı sinire ulaştığı evrede sinir `#14832A` (yeşil, bloke) olur.
- `nv` içindeki her sinirin evresi (1, 2, 3 ya da 0 = tutulmaz) aşağıdaki tablodan alınır ve kaynakla desteklenir.
- Bir sinirin çizimde tutulduğu evre, yapılandırmadaki evreyle aynı olmalıdır. Bu `tools/plan-yayilim-kontrol.js` ile denetlenir.

### 4. Kesit şeridi

- Alt şerit (y 244–300) aynı bloğun kesitidir. LA, doğru iki katman arasında ince bir mercek (`L`) olarak çizilir; kas içine taşmaz.
- Şeritteki iğne ucu (`so`, `snd`), merceğin bulunduğu planda biter.

### 5. İğne

- Çelik iğne: gövde `#DFE6EA`, kenar `#6E7F87`. Uç (`nd` içindeki son nokta) 1. evre bandının içinde olmalıdır.

### 6. Renkler

| Yapı | Renk |
|---|---|
| Sinir | `#F1C40F` |
| Bloke sinir | `#14832A` |
| LA | `#2ECC40` |
| Kas | `#C8553D` |
| Kemik | `#F2ECDD` |
| İğne | `#DFE6EA` üzerinde `#6E7F87` |

Siyah dolgu kullanılmaz; arka plan koyu olsa da yapılar kendi renkleriyle çizilir.

### 7. Alt yazı ve kaynak

- Alt yazı (`fc`) sırasıyla şunları söyler: yön (kranial, kaudal, medial, lateral), enjeksiyon planı, yayılım yönü, sinirlerin tutulma sırası, sınırlar ve tartışmalı noktalar.
- Her alt yazının İngilizcesi `app/i18n-ui.js` içinde `[TR, EN]` çifti olarak bulunur. İngilizce metinde Türkçe karakter olmaz. Denetim: `node /tmp/trtest.js "<TR>"` benzeri bir arama ile çiftin var olduğu doğrulanır.
- Kaynaklar (`src`) DOI ya da PubMed bağlantısıdır. Kadavra ya da görüntüleme çalışması tercih edilir.

### 8. Denetim

```
node tools/plan-yayilim-kontrol.js
```

Her blok için "tamam" yazmalı. "HATA" çıktısı hangi sinirin hangi evrede tutulduğunu ya da iğne ucunun 1. evre dışında kaldığını söyler.

3B prob animasyonunda (atlas katmanları açıkken) gövde plan bloklarının yayılımı aynı evre tablosundan çizilir (atlas3d.js `EVRE`, 2026-12-13). Tablo değişirse `EVRE` de güncellenir ve şu denetimler çalıştırılır:

```
node tools/igne-3b-govde.mjs
node tools/igne-3b-uzuv.mjs
```

Gövde plan bloklarında iğne ucu 1. evrenin merkezinde (≤ 3 mm), uzuv bloklarında LA yayılımının içinde ve sinirin dışında durur.

## 2026-12-12 · Blok blok kurallar

Evre tablosu (3 = değişken, 0 = tutulmaz):

| Blok | 1. evre | 2. evre | 3. evre | 0 / not |
|---|---|---|---|---|
| tap | T11 | T10, T12 | L1 | T9 = 0 |
| esp | T5 | T3, T4, T6, T7 | T2, T8 | |
| ql1 | T12 | T11, L1 | T10 | T9 = 0 |
| ql2 | T12 | T11, L1 | T10 | T9 = 0 |
| ql3 | T12, L1 | T10, T11 | T9 | |
| pecs1 | LPS | MPS | | |
| pecs2 | LPS, MPS, T5 | T3, T4, T6 | T2, T7 | |
| sap | T5 | T3, T4, T6, T7 | T2, T8, T9 | |
| rsb | T10 | T11, T12 | T7–T9 | |
| ii | İH, İİ | | T12 | |
| fib | Fem | LFKS | | Obt = 0 |
| tfpb | L1 | T12 | T11 | |
| eoi | T6, T7 | T8, T9 | T10 | T11 = 0 |
| rib | T5, T6 | T4, T7 | T3, T8, T9 | |
| mtapa | T10 | T9, T11 | T8 | T7 = 0 |
| tlip | L3 | L2, L4 | L1 | |
| rifpb | T7, T8 | T6, T9 | | |
| spsip | T3 | T2, T4 | T5–T7 | |

### tap · Posterior TAP
- Plan: internal oblik ile transversus abdominis arası, orta aksiller hat arkası.
- Yayılım: bant TAP planında, kraniokaudal ve hafif posterior; kas içine dolmaz.
- Kaynak: Carney 2011 10.1111/j.1365-2044.2011.06855.x; Rozen 2008 10.1002/ca.20621; Milan 2011 PMID 21849936; Støving 2015 10.1097/AAP.0000000000000252.

### esp · Erektör spina plan
- Plan: erektör spina kasının derin yüzü ile transvers çıkıntı arası.
- Yayılım: kraniokaudal, enjeksiyon seviyesinin ±2–3 segmenti; dorsal ramuslar tutarlı, ventral ramus ve paravertebral yayılım değişken.
- Kaynak: Ivanusic 2018 10.1097/AAP.0000000000000789; Schwartzmann 2020 10.1007/s12630-020-01613-8.

### ql1 · Lateral QL
- Plan: QL'nin lateral kenarı, transversalis fasyası yüzeyi.
- Yayılım: TAP planına doğru lateral ve kısa kraniokaudal.
- Kaynak: Elsharkawy 2019 10.1097/ALN.0000000000002524; Carney 2011 10.1111/j.1365-2044.2011.06855.x.

### ql2 · Posterior QL
- Plan: QL'nin arka yüzü ile erektör spina arası, torakolomber fasyanın orta katmanı.
- Yayılım (2026-12-12 güncellendi): dar. LA enjeksiyon bölgesinde, QL'nin arka yüzünde ince bir şerit olarak kalır; bir kısmı TAP planına geçebilir. Paravertebral alana ve sinir köklerine yayılım tutarlı değildir.
- Çizim: QL'nin arka kenarı boyunca dar BD şeridi (1. evre yalnız T12 düzeyi, 2. evre T11–L1, 3. evre T10'a kadar); T9'a uzanmaz. QL1 ve QL3'ten geniş çizilmez. Kesitte ES ile QL arasında ince dikey mercek.
- Kaynak: Balocco 2021 10.1136/rapm-2020-101554 (hastada 3B-BT: QL2 yayılımı TAP ve QL arka yüzüyle sınırlı); Carline 2016 10.1093/bja/aew224 (kadavra: QL2 TAP planı ve cilt altında kaldı, köklere ulaşmadı); Elsharkawy 2019 10.1097/ALN.0000000000002524 (derleme).

### ql3 · Transmusküler QL ("shamrock")
- Plan: QL–psoas planı, QL'nin ön yüzü.
- Yayılım: QL ön yüzünde ince kraniokaudal tabaka; önce T12–L1, sonra arkuat ligamentlerin arkasından torasik paravertebral alana (T10–T11). T9 değişken. Lateral yayılım transversalis fasyasının önünde kalır. Lumbar pleksus tutulumu çelişkili; çizilmez.
- Kaynak: Dam 2017 10.1213/ANE.0000000000001922; Sondekoppam 2018 10.1007/s12630-017-1021-y; Adhikary 2017 10.1111/anae.13647.

### pecs1 · PECS I
- Plan: pektoralis majör ile minör arası.
- Yayılım: bu plan içinde; lateral ve medial pektoral sinirler.
- Kaynak: Blanco 2011 10.1111/j.1365-2044.2011.06838.x.

### pecs2 · PECS II
- Plan: PECS I + pektoralis minör ile serratus anterior arası.
- Yayılım: aksillaya ve lateral göğüs duvarına; T3–T6 lateral kutanöz dallar.
- Kaynak: Blanco 2012 10.1016/j.redar.2012.07.003.

### sap · Serratus anterior plan
- Plan: serratus anterior yüzeyi ya da altı, orta aksiller hat.
- Yayılım: lateral göğüs duvarında kraniokaudal geniş bant.
- Kaynak: Blanco 2013 10.1111/anae.12344.

### rsb · Rektus kılıfı
- Plan: rektus kası ile arka rektus kılıfı arası.
- Yayılım: kılıf içinde kraniokaudal; kılıf sınırını geçmez.
- Kaynak: Rojas 2023 10.7759/cureus.34142; Lee 2008 10.1002/ca.20636.

### ii · İlioinguinal / iliohipogastrik
- Plan: ASİS medialinde internal oblik ile transversus abdominis arası.
- Yayılım: dar, ASİS çevresinde; T12 değişken.
- Kaynak: Rozen 2008 10.1002/ca.20621; Lee 2008 10.1002/ca.20636.

### fib · Fasya iliaka
- Plan: fasya iliaka altı, iliak kas yüzeyi.
- Yayılım: kraniale ve laterale; femoral ve LFKS. Obturator tutulmaz.
- Kaynak: Vermeylen 2019 10.1136/rapm-2018-100092.

### tfpb · Transversalis fasya plan
- Plan: transversalis fasyasının TA kılıfından ayrıldığı QL lateral kenarı.
- Yayılım: T12 ve L1'in geçtiği dar üçgende posterior ve kraniokaudal; önce L1, sonra T12; T11 değişken.
- Kaynak: Hebbard 2009 10.1007/s12630-009-9110-1; Vasques 2019 10.23736/S0375-9393.18.12479-5.

### eoi · Eksternal oblik interfasyal
- Plan: eksternal oblik ile interkostal kaslar arası, 6. kosta hizası.
- Yayılım: dış oblik kasın altında kaudale; önce T6–T7, sonra T8–T9; T10 değişken; T11 dışında kalır.
- Kaynak: Elsharkawy 2021 10.1093/pm/pnab296.

### rib · Romboid interkostal
- Plan: romboid kas ile interkostal kaslar arası, skapula medial kenarı.
- Yayılım: kraniokaudal ve laterale; T3–T9.
- Kaynak: Elsharkawy 2016 10.1111/anae.13498.

### mtapa · Modifiye TAPA
- Plan: kosta kenarının alt yüzü, perikondriyal plan.
- Yayılım: kosta kenarını medial ve lateral izler, sonra TAP planına iner. T10 önce, T9 ve T11 sonra; T8 kadavrada yaklaşık dörtte bir; T7 tutulmaz. İntratorasik interkostal yayılım yoktur.
- Kaynak: Sawada 2023 10.1136/rapm-2022-104275; Tanaka 2022 10.1186/s12871-022-01652-2; Tanaka 2024 10.1186/s12871-024-02878-y.

### tlip · Torakolomber interfasyal
- Plan: multifidus ile longissimus arası.
- Yayılım: bu plan boyunca kraniale (yaklaşık 6,5 cm) kaudale göre (yaklaşık 3,9 cm) daha çok; önce L3, sonra L2 ve L4 dorsal dalları; L1 değişken.
- Kaynak: Hand 2015 10.1007/s12630-015-0431-y.

### rifpb · Rektus interkostal fasyal plan
- Plan: fasyal plan bloğu. Ksifoidin lateralinde rectus abdominis ile 6.–7. kosta kıkırdakları arasındaki fasya planı.
- Yayılım (2026-12-12 güncellendi): plan boyunca, rektusun arka yüzünde kraniokaudal ince tabaka. Hedef T6–T9 torakoabdominal sinirlerin ön ve yan kutanöz dalları: önce T7–T8, sonra T6 ve T9.
- Çizim: yuvarlak leke değil, ksifoid kenarına paralel dar BD şeridi (1. evre T7–T8 arası, 2. evre T6–T9); kesitte rektus ile kosta kıkırdağı arasında ince yatay mercek.
- Kaynak: Tulgar 2023 10.1016/j.jclinane.2023.111163 (ilk tarif, kadavra); Çiftçi 2024 10.1213/XAA.0000000000001794 (15 olgu, T6–T9 hedefi); Danışan 2026 10.1007/s00464-026-12787-5 (laparoskopik kolesistektomi RKÇ).

### spsip · Serratus posterior süperior interfasyal
- Plan: skapulanın üst medialinde serratus posterior superior ile kaburga arası, T2–T3.
- Yayılım: kraniokaudal; önce T3, sonra T2 ve T4; T5–T7 değişken. Servikal köklere yayılım bildirilmiş ama tutarsız; çizilmez.
- Kaynak: Tulgar 2023 10.7759/cureus.34582.

## 2026-12-12 · Sinir ve pleksus blokları (perinöral / perivasküler yayılım)

Plan blokları dışındaki bloklar da aynı yakın görünüm penceresini kullanır. Yapılandırmada `pn:1` işareti vardır; başlık "yakın görünüm: perinöral yayılım" olur.

### Genel kurallar

1. **Yayılım bir halkadır, bant değil.** Perinöral enjeksiyonda LA siniri çepeçevre sarar ("doughnut"). Üst panel bu nedenle kısa eksen kesittir; sinir kesitte bir nokta (`PN(l,x,y,evre,kesik)`), LA iğne ucundan başlayan iç içe üç halka ya da blobdur (`B`).
2. **Bölme sınırı aşılmaz.** LA, sinirin bulunduğu kılıfın ya da bölmenin içinde kalır: ortak skalen kılıf (ISB), aksiller arter çevresi (ICB, aksiller), kostoklavikular aralığın derin bölmesi (CCB, septum lateral korda geçişi sınırlar), fasya iliaka altı (femoral), adduktor kanal, ortak paranöral kılıf (popliteal), subgluteal aralık (subgluteal), fleksör retinakulum altı (tibial). Bölme dışındaki sinir 0 ya da 3. evre olur.
3. **Damarlar LA'nın üstünde çizilir.** Arter ve ven `ov` katmanındadır (`AR` kırmızı daire, `VN` mavi elips); LA damarın içine boyanmış gibi görünmez.
4. **Evreler.** 1. evre: iğne ucunun hemen yanındaki sinir(ler), ilk birkaç mL. 2. evre: tam hacimde aynı bölmedeki diğer sinirler. 3. evre: kaynaklarda "değişken" geçen sinir (kesik çizgi). 0: kaynakta ayrı enjeksiyon gerektiği yazan sinir.
5. **Alt şerit uzun eksendir.** Sinir (ya da arter) y 272'de yatay çizgidir; LA bu çizgi boyunca mercek (`LS`) olarak uzar. Yön kaynaktaki yayılıma uyar (ör. popliteal: proksimale; adduktor: proksimal ve distale).
6. **İğne.** İğne yolu sinir dairelerini kesmez, arter ve ven kesitlerini delmez; uç sinir dairesinin içinde olmaz (intranöral enjeksiyon çizilmez). İğne hedefe öndeki bir sinirin içinden geçerek ulaşmaz, sinirlerin arasından ya da yanından geçer. `tools/plan-yayilim-kontrol.js` 2026-12-12'den beri bunu her pn bloğu için ölçer (segment–daire uzaklığı ≥ sinir yarıçapı); uç her zaman 1. evre blobunun içinde ve en az bir 1. evre sinirinin yanındadır. Kaynakta tarif edilen uç yeri kullanılır (ICB saat 6, aksiller saat 12, SCB köşe cebi, popliteal subparanöral).
7. **Denetim.** `tools/plan-yayilim-kontrol.js`, `pn:1` bloklarında ek olarak (a) 1. evrede tutulan en az bir sinir olduğunu, (b) şeritte iğne ucunun 1. evre merceğinin içinde olduğunu denetler.

### Evre tablosu

| Blok | 1. evre | 2. evre | 3. evre | 0 / not |
|---|---|---|---|---|
| isb · İnterskalen | C5, C6 | C7, frenik sinir | C8 (değişken) | – |
| scb · Supraklavikular | alt trunkus | orta, üst trunkus | suprasküler, frenik sinir | – |
| icb · İnfraklavikular | posterior kord | lateral, medial kord | – | – |
| ccb · Kostoklavikular | posterior, medial kord | – | lateral kord (septum) | frenik sinir tutulmaz |
| axb · Aksiller | median, ulnar | radial | – | muskulokutanöz (ayrı enjeksiyon) |
| fnb · Femoral | femoral sinir | – | lateral femoral kutanöz | obturator |
| acb · Adduktor kanal | safen sinir | – | vastus medialis siniri | – |
| pop · Popliteal siyatik | tibial, ortak peroneal | – | – | – |
| sci · Subgluteal siyatik | siyatik sinir | – | arka femoral kutanöz | – |
| ankle · Tibial sinir | tibial sinir | – | – | – |

### isb · İnterskalen
- Yer: C6 düzeyi, skalen kaslar arası ortak kılıf; iğne lateralden scalenus medius içinden, uç C5–C6 arası.
- Yayılım: kökleri halka gibi sarar; tam hacimde C7 ve scalenus anterior önüne taşıp frenik sinir. C8 çoğu kez korunur. Frenik tutulumu hacme bağlı: 10 mL ile hemidiyafram parezisi belirgin azalır.
- Kaynak: Renes 2009 10.1097/AAP.0b013e3181b49256.

### scb · Supraklavikular
- Yer: birinci kaburga üstü, pleksus subklavian arterin lateral ve üstünde; iğne lateralden trunkusların altından ilerler ve hiçbir trunkusu delmez; uç köşe cebinde (arter–kaburga birleşimi), alt trunkusun altında.
- Yayılım: önce alt trunkus, sonra orta ve üst trunkus; suprasküler ve frenik sinir hacme bağlı, değişken. Ulnar korunması köşe cebinde de tamamen kalkmaz.
- Kaynak: Diwan 2025 10.4103/jmu.jmu_1_24; Jo 2021 10.4097/kja.21028; Trivedi 2023 10.4103/ija.ija_45_23.

### icb · İnfraklavikular (lateral sagital)
- Yer: korakoidin medialinde parasagital kesit, pectoralis minor altı; uç aksiller arterin arkası (saat 6).
- Yayılım: arterin arkasında ve iki yanında U şekli; önce posterior kord, sonra lateral ve medial kord. U yayılımı başarıyı gösterir.
- Kaynak: Dingemans 2007 10.1213/01.ane.0000226101.63736.20.

### ccb · Kostoklavikular
- Yer: klavikula ortasının altı; üç kord arterin lateralinde sıkı küme, lateral kord yüzeyde. İğne lateralden lateral kord ile posterior kordun arasından geçer, hiçbir korda değmez; uç septumun hemen derininde, üç kordun ortasında (Li 2017).
- Yayılım: önce posterior ve medial kord; septum nedeniyle lateral kord değişken (3. evre). Kadavrada kraniale supraklavikular pleksus ve suprasküler sinire ulaşır, frenik sinire ulaşmaz.
- Kaynak: Li 2017 10.1097/AAP.0000000000000566; Monzó 2021 10.1002/ca.23665; Koyyalamudi 2021 10.1136/rapm-2020-101585; Lee 2020 10.1097/MD.0000000000022739.

### axb · Aksiller (perivasküler)
- Yer: aksiller arter çevresi; median yüzey-lateral, ulnar yüzey-medial, radial arterin arkasında. Muskulokutanöz korakobrakiyal içinde, ayrı bölmede.
- Yayılım: saat 12'den arteri sarar; önce median ve ulnar, sonra radial. Muskulokutanöz 0 (ayrı enjeksiyon).
- Kaynak: Cho 2015 10.3349/ymj.2015.56.3.838.

### fnb · Femoral sinir
- Yer: inguinal kıvrım; sinir fasya iliaka altında, arterin lateralinde, iliopsoas üstünde. Arter ve ven fasya iliakanın üstünde ayrı kılıfta. Uç sinirin lateralinde, sinir halkasının dışında.
- Yayılım: siniri sarar, fasya iliaka altında laterale; lateral femoral kutanöz değişken; obturator 0 (LA lomber pleksusa nadiren ulaşır).
- Kaynak: Capdevila 1998 10.1097/00000539-199805000-00025.

### acb · Adduktor kanal
- Yer: uyluk ortası; tavan sartorius ve vastoadduktor membran. Uç arterin lateralinde, safen sinirin derininde ve yanında; iğne safen sinirin altından geçer.
- Yayılım: kanalı doldurur, arteri sarar; önce safen; vastus medialis siniri değişken. Uzun eksende proksimale femoral üçgen, distale popliteal fossa.
- Kaynak: Andersen 2015 10.1111/aas.12451; Goffin 2016 10.1213/ANE.0000000000001441.

### pop · Popliteal siyatik (subparanöral)
- Yer: siyatik sinirin ayrıldığı düzey; tibial ve ortak peroneal sinir ortak paranöral kılıfta. Uç iki sinir arasında, kılıfın altında.
- Yayılım: iki siniri birlikte sarar, kılıf içinde ağırlıkla proksimale. Kılıf dışına taşma çizilmez.
- Kaynak: Karmakar 2021 10.1136/rapm-2020-101709; Büttner 2019 10.1515/med-2019-0034.

### sci · Subgluteal siyatik
- Yer: gluteal kıvrımın hemen üstü; sinir gluteus maximus altında, büyük trokanter ile iskial tüberosite arasında. Uç sinirin lateralinde, subgluteal aralıkta.
- Yayılım: aralıkta siniri sarar, mediolateral. Arka femoral kutanöz derin fasya üstünde: değişken (yaklaşık üçte iki).
- Kaynak: Johnson 2018 10.1002/jum.14429; Ota 2009 10.1213/ane.0b013e31818fc252.

### ankle · Ayak bileği, tibial sinir
- Yer: medial malleol arkası; sinir fleksör retinakulum altında, arka tibial damarların arkasında, FDL ile FHL arasında. Uç sinirin arkasında.
- Yayılım: halka; nörovasküler demet boyunca proksimal ve distal. Dalların ayrılma düzeyi değişken.
- Kaynak: Delbos 2019 10.1016/j.bpa.2019.05.002.

## 2026-12-12 · İğne–sinir kesişimi düzeltmesi
- Kullanıcı CCB ve SCB yakın görünümlerinde iğnenin hedefe öndeki sinirin içinden geçerek ulaştığını gösterdi. Denetim aracına kesişim ölçümü eklenince FNB'de iğne ucunun femoral sinir halkasının içinde, ACB'de iğnenin safen sinirin içinden geçtiği de bulundu.
- Düzeltme: SCB'de trunkus kümesi lateral ve yukarı alındı, iğne trunkusların altından köşe cebine gelir; CCB'de iğne lateral ile posterior kordun arasından üç kordun ortasına gelir; FNB'de uç sinir halkasının lateraline, ACB'de iğne safen sinirin altından geçecek şekilde yeniden çizildi. Evreler değişmedi.
- 3B prob animasyonlarında aynı kontrol `tools/igne-sinir-3b.mjs` ile yapılır: pleksus atlası katmanındaki sinir, arter ve ven tüplerine iğne yolunun uzaklığı ölçülür (isb, scb, icb, ccb, ssn, ssna, axn).
- 3B: scb, ccb, icb, ssna, ssn ve axn'de iğne ucu pleksus atlasındaki LA yayılım merkezinde durur (`tg`); prob hedefi tarama düzlemine alacak şekilde döndürülür ve eğilir, iğne hiçbir sinir, arter, ven, kemik ya da plevraya girmez (dal `pleksus-kol-takibi`, ANATOMI-3B.md). ssn ve axn için dal `ssn-aksiller-3b`.

