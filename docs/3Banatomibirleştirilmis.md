# BlokNavi – 3B anatominin birleştirilmesi (3Banatomibirleştirilmis.md)

Sitedeki 3B atlas ile sanal probdaki gerçekçi 3B anatominin birleştirilmesi ve diseksiyonun kuralları için tek kaynak bu dosyadır (Sln, 26 Ara 2026: "3Banatomibirleştirilmis.md dosyasına kuralları yeniden yazalım"). Prob, LA ve genel anatomi kuralları `docs/SANALPROB.md`'de kalır; burada yalnız birleştirme ve diseksiyon kuralları yazılır. Yeni oturum önce bu dosyayı, sonra SANALPROB.md'yi okur. Eski ad (`3Batlasbirlestirilmis.md`) yalnız buraya işaret eder.

## İstek
- Sln, 26 Ara 2026: "Sitedeki 3B atlas ile 3B gerçekçi anatomiyi birleştirip 3B gerçekçi anatomide tek tek kas kemik sinir arter ven vb diseksiyonunu isteyeceğim. Şuan bunlar 3B atlasta var, ama gerçekçi 3B boduparts anatomide çok yüzeysel şekilde var. İki grubu tüm bloklarda birleştireceğiz."
- Sln, 26 Ara 2026: "3B anatomileri bu skille yap" (TypeSafe Jev; bkz. "Jev kullanımı").

## Kurallar
1. **Özgün model korunur.** Gerçekçi modeldeki (`app/anat/<paket>.json|bin`) hiçbir yapı değişmez ya da silinmez (Sln, 13 Ara 2026: "bütün yapılarımızdaki sıfırdan sürümü aynen bu yeni yapıda korunmasını istiyorum"). Atlasta olup modelde olmayan yapılar ayrı ek pakete (`app/anat/<paket>-ek.json|bin`) eklenir.
2. **Aynı yapı iki kez çizilmez.** Bir paketteki ek parça = BodyParts3D 4.0 ağı ∩ paket kutusu − (o yapıyı özgün paketinde taşıyan bütün paketlerin kutuları) − (o yapıyı ekinde taşıyan, alfabede önce gelen paketlerin kutuları). Komşu paketten gelen özgün yapı yerinde kalır, ek parça yalnız eksik ucu tamamlar.
3. **Fasyalar 3B anatomide vardır** (Sln, 26 Ara 2026: "Fasyaları da 3Banatomiye ekle"). Her blokta:
   - **Derin fasya:** kasların dış zarfının 1,5 mm üstünde ince, yarı saydam tabaka (uylukta fasya lata, kolda brakiyal fasya). Motor her blokta modelden kendisi üretir.
   - **Bloğun kendi fasyaları:** bloğun dayandığı fasya düzlemleri ek pakette ayrı yapı olarak yer alır (ör. femoral bölgede fasya iliaka ve inguinal ligaman). Fasya, kasın dışa bakan yüzeyinden 1–1,5 mm uzakta ince tabaka olarak üretilir; bağlar şerit/tüp olarak çizilir.
   - Fasya ve bağlar diseksiyonda "Bağ ve fasya" katmanındadır. Katman kaydırıcısında derin fasya yüzeyel kaslarla birlikte, derin fasyalar (fasya iliaka gibi) derin kaslarla birlikte kalkar.
   - Fasyalar canlı USG kesitine girmez (kesitteki fasya çizgileri mevcut kurallarla çizilir) ve LA denetiminde engel sayılmaz (LA fasya düzleminde yayılır).
4. **Diseksiyon açıldığında USG ve prob kapanır** (Sln, 26 Ara 2026: "Diseksiyon açıldığında usg ve prob kapansın"). USG paneli, prob ve uzman pozu gölgesi, iğne, 3B LA, prob tuşları ve kaydırıcılar gizlenir; 3B kesit penceresi kalkar ve anatomi bütün görünür; parmakla sürükleme kamerayı çevirir. Diseksiyon kapanınca hepsi eski hâline döner.
5. **Anatomi parmakla 360° döner** (Sln, 26 Ara 2026: "Anatomiyi parmakla döndürebilelim", "360 derece"). Her yöne sınırsız döner; üstten ve alttan geçerek takla atar (kutup açısı sınırı yok, kameranın yukarı yönü dönüşle birlikte değişir). Telefonda: diseksiyonda tek parmak döndürür; normal görünümde tek parmak probu kaydırır, iki parmakla sürükleme döndürür (ya da "Parmak: kamera" seçilince tek parmak); iki parmakla kıstırma yakınlaştırır. İkinci parmak değince başlamış prob kaydırması geri alınır. Masaüstünde fare ve tekerlek.
6. **Deri ve uzman pozları değişmez.** Deri yüzeyi yalnız özgün modelden türetilir; ek yapılar deriyi, prob yüksekliğini ve onaylı uzman pozlarını etkilemez.
7. **USG kesiti.** Ek kas, kemik, sinir ve damarlar canlı kesite girer (daha gerçekçi kesit); diseksiyonda gizlenen yapı yalnız 3B görünümden kalkar. Kesitte yalnız ek yapılara yeni etiket eklenir, onaylı kesitlerin etiketleri değişmez. Uzman pozundaki gerçek kare değişmez.
8. **LA kuralları ek yapılar için de geçerlidir** (SANALPROB.md §2): 3B LA ek kaslara, damarlara ve kemiklere girmez. Her grupta 3B LA yerleşimi ek yapılarla yeniden denetlenir; ek yapı yeni çakışma getirmemelidir.
9. **Hasta pozisyonu ve ekstremite açıları korunur** (Sln, 26 Ara 2026: "Kol açısı korunmamış"; "İnterskalen, infraklavikuler"; "Supraklavikular da düzelt"). Açılış her blokta anatomik pozisyondur (kol yanda). "Blok pozisyonu" sitedeki 3B anlatımdaki hasta pozisyonunu alır: aksiller, infraklaviküler ve kostoklavikülerde kol ~83° abdüksiyonda; interskalen ve supraklavikülerde kol yanda. Kol kemik ve kasları bu bloklarda 3B'de her zaman görünür (`show3`); USG kesitine, LA engel hesabına ve deriye girmez, böylece onaylı kareler değişmez. İnfraklaviküler ve kostoklavikülerde hedef kolun dışında kaldığı için hedef, prob ve LA dönmez (`abd.tw: 0`); kolla dönemeyen sinir ve damar uçları aksillada biter (`abd.cut`). Kolu açılan bloklarda ek yapılar kolla birlikte döner.
10. **Atlas bilgi kartı korunur.** Atlasın köken, yapışma, sinir, işlev ve blokla ilişkisi metinleri (`atlas-limb.js`, `atlas3d.js` INFO) ek pakete kopyalanır; gerçekçi modelde yapıya dokununca gösterilir. Atlasta metni olmayan fasya ve bağların metni araçta (`EXTRA_INFO`) standart anatomiden yazılır.
12. **Fasyaların adı yazılır** (Sln, 26 Ara 2026: "Femoral ve alt ekstremitede fasya adları yazmıyor. Örneğin fascia lata"; "Tüm fasialara bak adları belirle ve yaz"). Diseksiyonda "Etiketler" açıkken bölgedeki her fasya ve bağın adı 3B'de yazılır (uzak bölgedekiler yazılmaz). Derin fasya bölgesel adıyla anılır (uyluk: fasya lata, bacak: krural fasya, kol: brakiyal fasya, önkol: antebrakiyal fasya, boyun: derin servikal fasyanın yüzeyel yaprağı, göğüs: pektoral fasya, sırt ve bel: torakolomber fasya; `FASN`). Her bloğun hedef fasyal düzlemi (50 blok, `BFAS`) adıyla listelenir; bilgi kartı deriden hedefe fasya katmanlarını sayar. Düzlem gerçek ağ olarak varsa (femoralde fasya iliaka, adduktor kanalda vastoadduktör membran) o kullanılır; yoksa LA merkezinden, probun uzun ve kısa ekseni boyunca şematik ince bir yaprak çizilir ve kartta "şematik" yazar. Paketlerden gelen yarı İngilizce adlar Türkçeleştirilir (Arka rektus kılıfı). Etiketler üst üste binmez (Sln, 26 Ara 2026: "Yazılar çakışıyor"): 3B'de adın parantezsiz kısa biçimi yazılır; çakışan etiket aşağı ya da yukarı kaydırılır ve ince bir çizgiyle yapısındaki noktaya bağlanır; yer kalmazsa yazılmaz (ad listede ve kartta durur). Canlı USG kesitindeki model etiketleri de aynı biçimde kaydırılır; uzman pozundaki gerçek karenin onaylı etiketleri değişmez.
11. **Çalışma sırası ve yayın.** Yöntem önce bir blokta önizlemede gösterilir, sonra 5'erli gruplarla ilerlenir; her grup Sln'e sorulur. Siteye çıkış (main'e push, yayın) yalnız Sln'in açık onayıyla. Telefonda (iPhone) çalışmalıdır.

## Diseksiyon (arayüz)
- Alttaki "Diseksiyon" düğmesi paneli açar (masaüstünde 3B'nin yanında, telefonda 3B'nin hemen altında, tam genişlikte).
- Katman kaydırıcısı dıştan içe soyar: hepsi → deri yok → derin fasya ve yüzeyel kaslar yok → derin kaslar ve derin fasyalar yok → yalnız kemik.
- Katman düğmeleri: deri, yüzeyel kas, derin kas, bağ ve fasya, organ ve zar, sinir, arter, ven, kemik; her biri ayrı açılıp kapanır.
- Yapı listesi: her yapı tek tek gösterilir/gizlenir. Ada ya da 3B'de yapıya kısa dokunuş yapıyı vurgular ve bilgi kartını açar ("Yalnız bunu göster", "Gizle", "Seçimi kaldır"). "Sıfırla" her şeyi geri getirir.

## Yöntem (araç)
- `tools/atlas-ek.mjs` (`node tools/atlas-ek.mjs <bp3d4-stl-klasörü> <paket> …`).
- Kaynak: BodyParts3D 4.0 STL (DBCLS, CC BY-SA 2.1 JP; FMA kimlikli; GitHub aynası Kevin-Mattheus-Moerman/BodyParts3D). Özgün paketler BodyParts3D 3.0 (FJ) tabanlıdır; iki sürüm birkaç mm farklı duruştadır. Her pakette ortak kemiklerle benzerlik ICP'si (ölçek + dönme + öteleme, %80 kırpılmış) yapılır; aynı dönüşüm eklenen ağlara uygulanır; kalan hata pakette (`reg.err`, mm). Femoral (ing): 2,3 mm.
- Ağ işleme: paket kutusuna kırpma, kesik ağızlarını yelpazeyle kapatma, köşe kümelemesiyle sadeleştirme.
- BodyParts3D'de olmayan sinir ve damarlar: şematik tüp; yol komşu kas yüzeylerinden hesaplanır (ör. obturator sinir ön dalı pektineus/AL ile AB arasında, arka dal AB'nin arkasında), sonra yumuşatılır. Kaynak: atlas-limb.js NV ve Gray's Anatomy.
- Motor: `sanal-prob.js` `EKP` listesindeki paketlerin ekini ana ve komşu paketlerle birlikte yükler (önizlemede base64 `anat/<paket>-ek-bin.js`).

## Katman sınıflandırması ve Jev kullanımı
- `tools/atlas-katman.json`: model parçalarının diseksiyon katmanı. Adı belirsiz yapılar (kas, bağ, organ) Jev ile, arter/ven adları kodla (ad kalıbı) sınıflandı. Kaslarda yüzeyel/derin ayrımı paketteki gruptur (`sm`/`dm`).
- Jev 3B ağ üretmez; yalnız tipli kararlar verir. Bu işte (1) katman sınıflandırması, (2) atlas yapılarının modeldeki karşılıklarını eşleştirme için kullanılır.
- Bütçe: Sln'in onayı en çok ~20 çağrı (26 Ara 2026, "Başla"); aşılacaksa önce sorulur. Çağrı 1 (26 Ara): 89 belirsiz ad, jev-1.14.0, 8684 giriş belirteci; düşük güvenli (<0,8) üreterler, dural kese, psoas tendonu kabul edildi.

## Blok durumu
| Paket | Bloklar | Atlastan eklenenler | Durum |
|---|---|---|---|
| ing | fnb (pilot), lfcn, fib, peng, sifib | adduktör brevis, adduktör longus ve vastus lateralis üst uçları, obturator eksternus, gluteus minimus, gluteus medius; obturator sinir ön/arka dal; fasya iliaka, inguinal ligaman; derin fasya (motor) | femoral önizlemede; Sln düzeltmeleri (USG/prob kapanır, fasyalar, 360° parmakla döndürme) uygulandı |
| acb | acb, ftb, saphen, pasc | adduktör brevis; obturator sinir ön/arka dal (uylukta); vastoadduktör membran (kanal tavanı); derin fasya (motor) | grup 1: acb önizlemede (ftb, saphen, pasc aynı paketi kullanır) |
| kar | sifib çevresi (rsb, ql1–3, tfpb, ii, tlip, lpb sonraki gruplarda) | yalnız bilgi kartları ve katmanlar (atlas3d INFO) | grup 1: yalnız bilgi |

Kayıt notu: uyluk (acb) femur cismi tek başına ICP'de eksen boyunca kayıyor; kasık dönüşümüyle başlanıp femur + ortak kaslarla (sartorius, vastuslar, RF, AL, AM, grasilis) kaydedildi, kalan hata 3,6 mm (kas şekilleri iki sürümde farklı). Bölge merkezinde komşu dönüşümden >20 mm uzaklaşan sonuç reddedilir.
