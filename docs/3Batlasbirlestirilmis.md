# BlokNavi – 3B atlas ile gerçekçi anatominin birleştirilmesi (3Batlasbirlestirilmis.md)

Bu işin kuralları ve yöntemi için tek kaynak bu dosyadır (Sln, 26 Ara 2026: "Buna md dosyası oluşturalım 3Batlasbirlestirilmis.md"). Prob, LA ve genel anatomi kuralları `docs/SANALPROB.md`'de kalır; burada yalnız birleştirme ve diseksiyon kuralları yazılır. Yeni oturum önce bu dosyayı, sonra SANALPROB.md'yi okur.

## İstek
Sln, 26 Ara 2026: "Sitedeki 3B atlas ile 3B gerçekçi anatomiyi birleştirip 3B gerçekçi anatomide tek tek kas kemik sinir arter ven vb diseksiyonunu isteyeceğim. Şuan bunlar 3B atlasta var, ama gerçekçi 3B boduparts anatomide çok yüzeysel şekilde var. İki grubu tüm bloklarda birleştireceğiz."
Sln, 26 Ara 2026: "3B anatomileri bu skille yap" (TypeSafe Jev; bkz. "Jev kullanımı").

## Kurallar
1. **Özgün model korunur.** Gerçekçi modeldeki (`app/anat/<paket>.json|bin`) hiçbir yapı değişmez ya da silinmez (Sln, 13 Ara 2026: "bütün yapılarımızdaki sıfırdan sürümü aynen bu yeni yapıda korunmasını istiyorum"). Atlasta olup modelde olmayan yapılar ayrı bir ek pakete (`app/anat/<paket>-ek.json|bin`) eklenir.
2. **Aynı yapı iki kez çizilmez.** Bir paketteki ek parça = BodyParts3D 4.0 ağı ∩ paket kutusu − (o yapıyı özgün paketinde taşıyan bütün paketlerin kutuları) − (o yapıyı ekinde taşıyan, alfabede önce gelen paketlerin kutuları). Böylece komşu paketten (`ctx`) gelen özgün yapı yerinde kalır, ek parça yalnız eksik kalan ucu tamamlar.
3. **Deri ve uzman pozları değişmez.** Deri yüzeyi yalnız özgün modelden türetilir; ek yapılar deriyi, prob yüksekliğini ve onaylı uzman pozlarını etkilemez.
4. **USG kesiti bütün yapılardan çıkar.** Ek yapılar canlı kesite girer (daha gerçekçi kesit). Diseksiyonda gizlenen yapı yalnız 3B görünümden kalkar, USG kesitinden kalkmaz. Kesitte yalnız ek yapılara yeni etiket eklenir, onaylı kesitlerin etiketleri değişmez. Uzman pozundaki gerçek kare değişmez.
5. **LA kuralları ek yapılar için de geçerlidir** (SANALPROB.md §2): 3B LA ek kaslara, damarlara ve kemiklere de girmez. Her grupta 3B LA yerleşimi ek yapılarla yeniden denetlenir.
6. **Hasta pozisyonu ve ekstremite açıları korunur.** Kolu açılan bloklarda (aksiller) ek yapılar kolla birlikte döner.
7. **Atlastaki bilgi kartı korunur.** Atlasın köken, yapışma, sinir, işlev ve blokla ilişkisi metinleri (`atlas-limb.js`, `atlas3d.js` INFO) ek pakete kopyalanır ve gerçekçi modelde yapıya dokununca gösterilir; hem özgün hem eklenen yapılar için.
8. **Siteye çıkış** (main'e push, yayın) yalnız Sln'in açık onayıyla. İş önce bir blokta önizlemede gösterilir, sonra 5'erli gruplarla ilerler.

## Yöntem
- Araç: `tools/atlas-ek.mjs` (`node tools/atlas-ek.mjs <bp3d4-stl-klasörü> <paket> …`).
- Kaynak: BodyParts3D 4.0 STL (DBCLS, CC BY-SA 2.1 JP; FMA kimlikli). Özgün paketler BodyParts3D 3.0 (FJ) tabanlıdır; iki sürüm birkaç mm farklı duruştadır. Her pakette ortak kemiklerle benzerlik ICP'si (ölçek + dönme + öteleme, %80 kırpılmış) yapılır, aynı dönüşüm eklenen ağlara uygulanır. Kalan hata pakette kaydedilir (`reg.err`, mm).
- Ağ işleme: paket kutusuna kırpma, kesik ağızlarını merkezden yelpazeyle kapatma (kesitte kapalı halka), köşe kümelemesiyle sadeleştirme (hedef üçgen sayısı).
- BodyParts3D'de olmayan sinir ve damarlar: şematik tüp; yol komşu kas yüzeylerinden hesaplanır (iki kas arasındaki aralığın ortası, ör. obturator sinir ön dalı AL/pektineus ile AB arasında), sonra yumuşatılır. Kaynak: atlas-limb.js NV tanımları ve Gray's Anatomy.
- Motor: `sanal-prob.js` `EKP` listesindeki paketlerin ekini ana paket ve komşu paketlerle birlikte yükler (önizlemede base64 `anat/<paket>-ek-bin.js`).

## Diseksiyon
- "Diseksiyon" düğmesi paneli açar. Katman kaydırıcısı dıştan içe soyar: hepsi → deri yok → yüzeyel kaslar yok → derin kaslar yok → yalnız kemik.
- Katman düğmeleri: deri, yüzeyel kas, derin kas, kemik, sinir, arter, ven, bağ-fasya, organ-zar; her biri ayrı açılıp kapanır.
- Yapı listesi: her yapı tek tek gösterilir/gizlenir; ada dokununca yapı vurgulanır ve bilgi kartı açılır ("Yalnız bunu göster", "Gizle"). 3B görünümde bir yapıya kısa dokunuş da onu seçer.
- Telefonda (iPhone) panel 3B görünümün hemen altında, tam genişlikte.

## Katman sınıflandırması
- `tools/atlas-katman.json`: model parçalarının diseksiyon katmanı. Adı belirsiz yapılar (kas mı, bağ mı, organ mı) Jev ile sınıflandı; arter/ven adları kodla (ad kalıbı) ayrıldı. Kas ise yüzeyel/derin ayrımı paketteki grup (`sm`/`dm`) ile yapılır.

## Jev kullanımı
- Jev 3B ağ üretmez; yalnız tipli kararlar verir. Bu işte iki yerde kullanılır: (1) katman sınıflandırması, (2) atlas yapılarının modeldeki karşılıklarını eşleştirme (eksik listesi).
- Çağrı bütçesi: Sln'in onayı en çok ~20 çağrı (26 Ara 2026, "Başla"). Aşılacaksa önce sorulur.
- 26 Ara 2026, çağrı 1: 89 belirsiz ad, jev-1.14.0, 8684 giriş belirteci. Düşük güvenli (<0,8): üreterler (organ, 0,51–0,54), dural kese (organ, 0,76), psoas tendonu (kas, 0,56); kabul edildi.

## Blok durumu
| Paket | Bloklar | Eklenen yapılar | Durum |
|---|---|---|---|
| ing | fnb, lfcn, fib, peng, sifib | adduktör brevis, adduktör longus (üst uç), obturator eksternus, gluteus minimus, gluteus medius, vastus lateralis (üst uç); obturator sinir ön ve arka dal | yapım aşamasında |
