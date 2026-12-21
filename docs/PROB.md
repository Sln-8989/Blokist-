# BlokNavi – sanal prob (kısa başvuru)

Bütün prob kurallarının tek kaynağı bu dosyadır (3B animasyonlardaki prob yerleşimi dahil); başka dosyada prob kuralı yazılmaz, yalnız buraya işaret bırakılır. Yeni oturum buradan başlar.

## Kurallar (Sln)
- 3B animasyonlarda da prob gerçek blokta olduğu gibi konur: tarama yüzü deriye tam oturur (lineer düz, konveks kavisli, `cvx: 1`), sap deriye 90°; uzun eksen kesit düzlemini (transvers/sagital/oblik) gösterir; iğne yönü bloğun tanımlayıcı kaynağına göre (ör. PENG lateralden mediale); her blokta prob yeri literatürle karşılaştırılır; QL ve PENG'de hasta ve prob pozisyonu açıkça anlaşılır.
- Prob yeri, açısı ve LA yayılımı her blokta literatürle karşılaştırılarak doğrulanır; kaynak bu dosyaya yazılır.
- Yaklaşmak yeterli: tolerans × 1,8 içinde gerçek USG karesi görünür, iğne + LA kendiliğinden oynar; uzaklaşınca modelden kesite dönülür.
- Yakınlık %50'yi geçince prob kendiliğinden uzman pozuna oturur (bırakmayı beklemez); %35'in altına uzaklaşınca kilit açılır. Yakınlık yüzdesi ekranda görünür.
- LA damar lümenine girmez (kesitte ve 3B'de); kesit/kare penceresinde yayılım geniş gösterilir; fasya düzlemi korunur.
- Telefon: USG paneli 3B'nin hemen altında; parmak varsayılan olarak probu kaydırır ("Parmak: kamera" ile çevirme); yön tuşları basılı tutunca sürer; "Uzman pozuna götür" var.
- Kendi modelimiz (`app/anat/*.bin|json` paketleri); hasta pozisyonu ve ekstremite açıları korunur; lisans yalnız ana sitede.
- Siteye çıkış, main'e push ve birleştirme yalnız Sln'in açık onayıyla. Şu an hiçbiri yapılmadı.
- Token tasarrufu: az ekran görüntüsü, kısa rapor; 5 blokluk gruplar hâlinde ilerle.

## Mimari
- `app/sanal-prob.js` – motor; `open(key)` ile açılır. `app/sanal-prob-onizleme.html` – deneme sayfası (`?b=<blok>` ile blok seçimi).
- Model: `anat/<pkg>.json|bin` (BP3D tabanlı sadeleştirilmiş). Deri yüzeyi paket yapılarının dış zarfından (blok çerçevesinde +z) türetilir, ≈1 cm ciltaltı.
- Blok çerçevesi: paket koordinatları bloğun `up` (deri dışarı) ve `ax` (ekran sağı/uzun eksen) vektörleriyle döndürülür; motor bu çerçevede deri, prob, kesit ve yakınlık hesaplar.
- Kesit: üçgen–düzlem kesişimi → kapalı halkalar → ultrason görünümü (kas çizgili, damar anekoik + arka güçlenme, kemik parlak + gölge, sinir bal peteği).
- Uzman pozunda gerçek kare (`usg-*.jpg`, `usg-gercek.js` verisinden kopyalanan etiket/iğne/LA alanları); sinir–damar işaretleriyle ölçek/kaydırma hizası, yumuşak geçiş.
- Önizleme (özel Claude sayfası): https://claude.ai/artifact/AzDWS5UvykdGCXh1hUg5ws — kaynak `/mnt/project-files/bloknavi/sanal-prob-onizleme/` (three.js jsdelivr 0.170.0; `.bin` sunulamadığı için base64 `anat/<pkg>-bin.js`).
- Yerel dal: `sanal-prob-femoral`; yamalar `/mnt/project-files/bloknavi/*.patch`.

## Blok verisi şeması (`BLOK[key]`)
- `pkg` paket; `hide` gizlenecek parça kimlikleri; `up`, `ax` blok çerçevesi; `lat` ekran solu tarafı (−1/+1).
- `uzman {x,y,yaw,tilt}` (blok çerçevesi, m ve derece); `tol {pos mm, yaw °, tilt °}`; `start` başlangıç pozu.
- `nerve` hedef sinir kimliği, `vessel` işaret damarı kimliği (hiza ve LA sınırı için).
- Gerçek kare: `img, size, lab, needle, tip, la {cx,cy,rx,ry,rot}, art [{cx,cy,r}]` (LA'nın giremeyeceği damar lümenleri), `anchor {n, a}` (karede sinir ve damar).
- `steps` (LA evre yazıları), `src` (görüntü kaynağı), `refs` (prob pozu kaynakları).

## Femoral (fnb) – doğrulanmış
- Uzman: inguinal kıvrım, ligamentin hemen distali, transvers/kıvrıma paralel, sap dik ya da hafif kranial (+8°); karede lateralden mediale sinir, arter, ven. `uzman {x .020, y .003, yaw 0, tilt 8}`, `tol {12, 20, 15}`.
- Model notu: paketteki şematik sinir −25 mm düzeyinde pektineus üstüne düşüyor; uzman düzeyi +3 mm (sinir psoas üzerinde). Sinir iliopsoasa ≤7 mm uzaksa kas yüzüne oturtulur.
- LA: karede arter lümeni `{332,183,56}` dışı; 3B'de arter lateral duvarından 2 mm uzak.
- Kaynaklar: NYSORA femoral sinir bloğu sayfası; Ogami 2017 Clin Anat 30:413, 10.1002/ca.22852; Marhofer 1997 Anesth Analg 85:854, 10.1097/00000539-199710000-00026; kare Sonawane 2022 Cureus e21953 (CC BY 3.0).

## Blok durumu
| Blok | Durum | Not |
|---|---|---|
| fnb femoral | Önizlemede | Sln düzeltmeleri işlendi; siteye çıkış onay bekliyor |
| isb interskalen | Sırada (grup 1) | |
| ssna ön supraskapular | Sırada (grup 1) | |
| ccb kostoklaviküler | Sırada (grup 1) | |
| icb infraklaviküler | Sırada (grup 1) | |
| axb aksiller | Sırada (grup 1) | |
| pecs1, pecs2, tap, mtapa | Sırada (grup 2) | gerçek karesi doğrulanmış |
| diğerleri | Bekliyor | önce gerçek kare doğrulanmalı |

## Yeni blok ekleme adımları
1. `anat-gercek.js` girdisinden `pkg`, `hide`, `cut` (USG düzlemi), `needle`, `la` değerlerini al; `usg-gercek.js` girdisinden kare alanlarını kopyala.
2. Blok çerçevesini (`up`, `ax`) seç: `up` probun oturduğu derinin dışarı yönü, `ax` probun uzun ekseni (ekran sağı).
3. Uzman pozunu cut düzlemi ve iğne ucundan hesapla; kesitte hedef sinir + işaret damarı görüntüde mi, derinlik literatürle uyumlu mu bak.
4. Prob yerini, yönünü, eğimini ve iğne yönünü en az iki kaynakla karşılaştır (`anat3d.js` BLK `s` kaynakları + NYSORA/PubMed); `refs`'e yaz.
5. Karede damar lümenlerini (`art`) işaretle; LA evrelerini lümen dışında tut, yayılımı geniş göster.
6. Node testleri (kesit, yakınlık, çizim) + önizlemeyi aynı linkte yenile; bu tabloyu güncelle.
