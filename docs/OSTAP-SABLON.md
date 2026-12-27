# OSTAP (oblik subkostal TAP) – bütünsel blok şablonu (51. blok)

Sln (27 Ara 2026): "Ostap ı yapılan güncel RCT lerde hangi cerrahilerde çalışılmışsa o cerrahilere ekleyelim ve sanal prob md ve 3Banatomi geliştirilmiş md ve şematik çizimlerden oluşan bütünsel şablonunu hazırlayalım." "Sadece geliştirici hekimin kararı yazma, yapılan çalışmaları kaynak olarak ekleyelim. Prospectte yok, güncel RCT ler esas alınmıştır diyelim." "Ana ekrandaki 50 blok kelimesini 51 blok olarak güncelleyelim."

Bu dosya yeni bir bloğun uygulamaya eklenmesinde izlenen şablondur; OSTAP örnek olarak doldurulmuştur. Kurallar üç kaynaktan gelir: SANALPROB.md (prob, LA, anatomi), 3Banatomibirleştirilmis.md (3B atlas, diseksiyon, akademik dil, tam anatomik şekil) ve şematik çizim kuralları (YAYILIM-KURALLARI.md).

## 1. Literatür ve kanıt
- Teknik: Hebbard 2008 Anesth Analg (10.1213/ane.0b013e318161a88f); Hebbard 2010 Reg Anesth Pain Med (10.1097/AAP.0b013e3181e66702). Her blokta en az 2 PubMed doğrulamalı kaynak.
- Kanıt yalnız yayımlanmış çalışmalara dayanır; "geliştirici hekimin kararı" yazılmaz. PROSPECT'te olmayan yerlerde not: "PROSPECT'te yok, güncel randomize çalışmalar esas alınmıştır".
- OSTAP'ın çalışıldığı cerrahiler (PubMed ile eşleştirildi, 27 Ara 2026):
  - Laparoskopik kolesistektomi: Ibrahim 2020, Bilge 2023, Altıparmak 2019, Ertaş 2025, Çömez 2024; meta-analiz Saleem 2025.
  - Laparoskopik histerektomi / jinekoloji: Korkmaz Toker 2019, Suzuka 2024, Cebeci 2026.
  - Açık karaciğer rezeksiyonu: Guo 2018, Wang 2026, Huang 2020; canlı donör Şahin 2025 (PROSPECT 2021'de OSTAP önerilir).
  - Açık radikal gastrektomi: Liu 2019, Mamasaliev 2026.
  - Laparoskopik sleeve gastrektomi: Pinto 2026 (salinle fark yok).
  - Kartı olmayanlar: açık sublay ağ ile herni onarımı (Keller 2025), acil orta hat laparotomi (Amin 2026). Laparoskopik inguinal herni kartı başka işte (Alver 2026).
- Kaynak kimlikleri `ostap_*` (data/kaynaklar.json PRO, TR+EN). Kanıt paneli: kanit_panelleri.json NEWB "Oblik subkostal TAP (OSTAP)".

## 2. Cerrahi kartları (data/cerrahi_bloklar.json, TR+EN aynı sırada)
- Madde adı bloğun kısaltmasını taşır ("Oblik subkostal TAP (OSTAP) bloğu ..."), böylece USGRX doğru anahtarı bulur.
- Maddenin kendi kaynakları `src` alanındadır; `src` varsa kartın PROSPECT kaynakları o maddede "Öneri kaynağı" olarak gösterilmez (app.js refsHtml).
- Durum: PROSPECT'te olmayan blok kanıta göre "İsteğe bağlı" (opt); tek olumsuz çalışma "Değerlendirilmedi" (na); PROSPECT önerisi varsa "Önerilir" (rec, açık karaciğer rezeksiyonu).
- Ad eşleşmesi (USGRX): `ostap` = /OSTAP|blik subkostal TAP|ubkostal TAP/i, `tap` OSTAP ve "oblik subkostal" adlarını yakalamaz. Böylece OSTAP maddesinin altına TAP ve PROSPECT TAP kaynakları karışmaz.

## 3. Blok sayfası ve şematik çizimler (app/app.js)
- ANIM2.ostap: kosta kenarına paralel oblik şematik kesit (cilt, subkutan, rektus abdominis, transversus abdominis, karaciğer/periton; LA iki kas arasında; iğne kraniomedialden).
- C.ostap (yakın görünüm): önden, kranial üstte, medial (ksifoid, linea alba) solda; kosta kenarı, linea semilunaris; sinirler T7–T9 1. evre, T10–T11 2. evre, T12 değişken; LA şeridi kosta kenarının altında kaudolaterale uzanır; altta oblik kesit. tools/plan-yayilim-kontrol.js ile denetlenir.
- USGS.ostap (USG benzetimi), katalog girdisi, GERC, A3B, ATLB, ANAME, sw.js önbelleği.

## 4. Gerçek USG karesi (app/usg-gercek.js, app/usg-ostap.jpg)
- Yalnız CC BY: Huang H ve ark. Sci Rep 2020;10:14892, Şekil 2G (CC BY 4.0). NC/ND lisanslı kareler (BMC 2025–26 OSTAP makaleleri) reddedildi.
- Harf etiketleri silindi, kare kırpılıp büyütüldü; yön yazıları (sol kaudolateral, sağ kraniomedial) tekniğe göre BlokNavi yorumudur ve src notunda yazar.
- Karedeki gerçek iğne korunur, çizilen iğne onun üstüne oturur; LA karedeki koyu cebe (RA ile TA arası).
- Adımlar (Sonoanatomi, İğne yolu, Uç konumu, LA yayılımı) ve Uygulama ipuçları (TIPS); doz çalışmalardaki gibi (taraf başına 20–25 mL %0,25 bupivakain), toplam doz kiloya göre.

## 5. Sanal prob (app/sanal-prob.js, kurallar SANALPROB.md)
- Paket kos, bağlam kar ve tap; rau gizli. Prob kosta kenarına paralel oblik: up [0,0,1], pn [-0.66,0.75,0] (modelde kosta kenarı ~41° eğimli). Hedef [-66,-197.5,1095]: kosta kenarının ~1 cm altında RA'nın arkası.
- İğne kraniomedialden (ksifoid yanından) kaudolaterale; uç RA ile TA arasında.
- 3B LA: laBest sonrası damar 6,4 mm, kemik 1,6 mm, kas 1,1 mm uzak (t23 OK); la3fix kayıtlı.
- Testler: t23 (LA), t24 (51 OK), t13 (hata yok), nd (iğne yönü), pv6 (önizleme), eslint 0 hata.

## 6. 3B anatomi, atlas ve diseksiyon (anat3d.js, atlas3d.js, anat-gercek.js; kurallar 3Banatomibirleştirilmis.md)
- anat3d: sırtüstü, prob y 1,155 m, th -26°, eksen kosta kenarı boyunca ksifoide (ax 'line', axTo [1,20, 0]); tg atlas LA merkezinde; etki T7–T11 (koyu, iki taraflı), T12–L1 değişken; motor etki yok. tools/igne-3b-govde.mjs: sinir, damar, kemik dışı, derinlik 17 mm.
- atlas3d: LA planı th [-40, -12], y [1,125, 1,185], derinlik 17 mm; dermatom evreleri T7–T9 / T10–T11 / T6, T12; LAYK 'abd'.
- anat-gercek (diseksiyon): kosta kenarına paralel oblik kesit (USG düzlemi), etiketler RA, TA, İO, DO, 7.–8. kostal kıkırdak, ksifoid, T8–T9; eksternal oblik yarı saydam.
- Akademik dil (kural 14–16): kosta, membran, periton; yapılar bölge sınırında kesilmez. Abdominal duvar fasya ve ligamanlarının ayrıntısı 3B atlas işinin gövde grubunda (kos paketi) eklenir.

## 7. Ana ekran
- index.html ve en/index.html: açıklama "animasyonlu 51 blok / 51 blocks animated", sayaç `<data value="51">51</data>`.

## 8. Yayın
- Yerel dal, önizleme Claude sayfasında (ostap.html, ostap-prob.html). Siteye çıkış yalnız Sln'in açık onayıyla.
