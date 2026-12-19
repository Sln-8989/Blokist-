/* BlokNavi – gerçek USG görüntüsü üzerinde adım adım eğitim katmanı.
   Görüntüler açık lisanslı (CC BY) makale şekillerinden alınır; kaynak ve lisans her şeklin altında yazılır.
   Yazarların görüntüye gömdüğü etiket harfleri tarayıcıda çevredeki dokuyla doldurulur (clean), yerine iki dilli etiketler,
   iğne izi ve lokal anestezik (LA) yayılımı çizilir. Etiket yerleri yazarların kendi etiket konumlarıdır;
   iğne izi görüntüdeki gerçek iğnenin üzerindedir. LA yayılımı temsilîdir (görüntüde enjeksiyon yok). */
(function () {
  'use strict';
  function EN() { return window.BN_LANG === 'en'; }
  function w(tr, en) { return EN() ? en : tr; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* tür → renk: sinir sarı, kas gül, kemik krem, damar kırmızı, yön gri */
  var KC = { n: '#F2C744', m: '#F0A39B', b: '#EDE3C4', v: '#FF7A6B', o: '#D9E2E4' };

  var R = {
    isb: {
      img: 'usg-isb.jpg', size: [770, 449], box: [6, 6, 758, 435],
      title: ['İnterskalen blok · gerçek USG (C5–C6 düzeyi)', 'Interscalene block · real ultrasound (C5–C6 level)'],
      /* yazarların gömülü etiketleri (piksel kutuları): örtülecek */
      mask: [[62, 11, 77, 25], [656, 70, 695, 83], [444, 99, 462, 110], [314, 101, 352, 113], [516, 101, 553, 113],
        [474, 152, 483, 161], [444, 198, 462, 209], [432, 237, 450, 248], [461, 291, 479, 302], [687, 372, 710, 396], [45, 373, 62, 396]],
      lab: [
        ['m', 333, 107, 'OSK', 'MS', 'Orta skalen kas', 'Middle scalene muscle'],
        ['m', 534, 107, 'ASK', 'AS', 'Anterior skalen kas', 'Anterior scalene muscle'],
        ['m', 676, 77, 'SKM', 'SCM', 'Sternokleidomastoid kas', 'Sternocleidomastoid muscle'],
        ['n', 453, 105, 'C5', 'C5', 'C5 kökü', 'C5 root'],
        ['n', 453, 204, 'C6', 'C6', 'C6 kökü', 'C6 root'],
        ['n', 441, 243, 'C6', 'C6', 'C6 kökü (ikinci fasikül)', 'C6 root (second fascicle)'],
        ['n', 470, 297, 'C7', 'C7', 'C7 kökü', 'C7 root'],
        ['o', 54, 385, 'Lateral', 'Lateral', '', ''],
        ['o', 698, 385, 'Medial', 'Medial', '', '']
      ],
      /* gerçek iğne: lateralden (solda) düzlem içi, uç C5 ile C6 arasında */
      needle: [[22, 150], [470, 153]], tip: [478, 156],
      la: { cx: 462, cy: 172, rx: 44, ry: 62 },
      steps: [
        ['Sonoanatomi', 'Sonoanatomy',
          'Lineer prob, boyunda transvers; lateral solda, medial sağda. Kökler ASK ile OSK arasında üst üste dizilmiş yuvarlak hipoekoik yapılar ("trafik ışığı"). SKM yüzeyde, medialde.',
          'Linear probe, transverse on the neck; lateral on the left, medial on the right. The roots are stacked round hypoechoic structures between AS and MS (the "traffic light"). SCM is superficial and medial.'],
        ['İğne yolu', 'Needle path',
          'İğne lateralden mediale, düzlem içi ilerler ve OSK\'nin arka kenarından geçer. İğnenin tamamı ve ucu her an görülmelidir.',
          'The needle advances lateral to medial, in plane, through the posterior border of MS. The whole shaft and the tip must be seen at all times.'],
        ['Uç konumu', 'Tip position',
          'Hedef: uç C5 ile C6 kökleri arasında, köklere değmeden. Kaynak çalışmada enjeksiyon öncesi ≤0,5 mA\'da motor yanıt olmaması ve açılış enjeksiyon basıncının 15 psi altında kalması arandı (≥15 psi intranöral enjeksiyonu düşündürür).',
          'Target: tip between the C5 and C6 roots, without touching them. In the source study, injection required no motor response at ≤0.5 mA and an opening injection pressure below 15 psi (≥15 psi suggests intraneural injection).'],
        ['LA yayılımı', 'LA spread',
          'LA kökleri çevreleyerek ASK–OSK arasındaki olukta yayılır. Hacim arttıkça önce C5–C6, sonra C7 ve ASK önüne taşar; frenik sinir tutulumu ve hemidiyafram parezisi riski artar. Yayılım çizimi temsilîdir.',
          'LA spreads in the groove between AS and MS around the roots. With more volume it covers C5–C6, then C7, and reaches in front of AS; phrenic involvement and hemidiaphragmatic paresis become more likely. The spread drawing is illustrative.']
      ],
      src: {
        tr: 'Görüntü: Pascarella G ve ark. J Clin Med 2021;10(4):781, Şekil 3',
        en: 'Image: Pascarella G et al. J Clin Med 2021;10(4):781, Figure 3',
        url: 'https://doi.org/10.3390/jcm10040781', lic: 'CC BY 4.0', licUrl: 'https://creativecommons.org/licenses/by/4.0/'
      }
    },

    /* ESP: parasagital kesit; görüntüde gerçek iğne ve gerçek LA var. Kaynak pediatrik lomber olgu. */
    esp: {
      img: 'usg-esp.jpg', size: [750, 723], box: [0, 0, 750, 723],
      title: ['Erektör spina plan bloğu · gerçek USG (parasagital)', 'Erector spinae plane block · real ultrasound (parasagittal)'],
      mask: [[106, 213, 197, 242], [183, 288, 240, 320], [220, 366, 277, 397], [481, 235, 622, 265], [593, 153, 680, 184], [488, 191, 574, 224], [370, 266, 460, 300]],
      lab: [
        ['m', 150, 228, 'ESK', 'ESM', 'Erektör spina kası', 'Erector spinae muscle'],
        ['b', 262, 382, 'TP', 'TP', 'Transvers çıkıntı', 'Transverse process'],
        ['o', 560, 250, 'İğne', 'Needle', 'Gerçek iğne gölgesi', 'Real needle shadow'],
        ['o', 70, 690, 'Parasagital', 'Parasagittal', '', '']
      ],
      needle: [[748, 92], [352, 297]], tip: [346, 300],
      la: { cx: 268, cy: 292, rx: 74, ry: 15 },
      steps: [
        ['Sonoanatomi', 'Sonoanatomy',
          'Lineer prob parasagital, orta hattın yaklaşık 3 cm lateralinde. Transvers çıkıntı (TP) düz, parlak bir çizgi ve altında akustik gölge olarak görülür; üstünde erektör spina kası (ESK) uzanır.',
          'Linear probe parasagittal, about 3 cm from the midline. The transverse process (TP) is a flat bright line with an acoustic shadow below; erector spinae muscle (ESM) lies above it.'],
        ['İğne yolu', 'Needle path',
          'İğne düzlem içi, ESK içinden TP\'ye doğru ilerler. Bu görüntüde iğne sağ üstten girer; parlak çizgi gerçek iğnedir.',
          'The needle advances in plane through ESM towards the TP. Here it enters from the upper right; the bright line is the real needle.'],
        ['Uç konumu', 'Tip position',
          'Uç TP\'nin üst yüzüne, ESK\'nin derin fasyasının altına ulaşır. Kemik teması güvenli bir son noktadır; enjeksiyon öncesi aspirasyon yapılır.',
          'The tip reaches the top of the TP, under the deep fascia of ESM. Bone contact is a safe end point; aspirate before injecting.'],
        ['LA yayılımı', 'LA spread',
          'LA, ESK\'yi TP\'den kaldıran anekoik bir şerit olarak görülür ve kraniokaudal yönde yayılır. Bu görüntüdeki LA gerçektir; yeşil alan yalnızca yerini gösterir.',
          'LA appears as an anechoic band lifting ESM off the TP and spreads craniocaudally. The LA in this image is real; the green area only marks it.']
      ],
      src: {
        tr: 'Görüntü: Balaban O, Koçulu R, Aydın T. Cureus 2019;11(7):e5148, Şekil 1 (pediatrik lomber ESP olgusu)',
        en: 'Image: Balaban O, Koçulu R, Aydın T. Cureus 2019;11(7):e5148, Figure 1 (paediatric lumbar ESP case)',
        url: 'https://doi.org/10.7759/cureus.5148', lic: 'CC BY 3.0', licUrl: 'https://creativecommons.org/licenses/by/3.0/',
        note: ['Görüntü kırpıldı, yazarların etiketleri kaldırıldı; iğne ve LA görüntüde gerçektir, etiketler ve işaretler BlokNavi\'nin eğitim katmanıdır.',
          'The image was cropped and the authors\' labels removed; the needle and LA are real, labels and marks are a BlokNavi teaching layer.']
      }
    },

    /* TAP (lateral): yazarların etiketsiz paneli; etiket ve iğne yerleri aynı şeklin etiketli panelinden aktarıldı */
    tap: {
      img: 'usg-tap.jpg', size: [564, 534], box: [0, 0, 564, 534],
      title: ['Lateral TAP bloğu · gerçek USG (midaksiller hat)', 'Lateral TAP block · real ultrasound (mid-axillary line)'],
      mask: [],
      lab: [
        ['m', 470, 158, 'DO', 'EO', 'Dış oblik kas', 'External oblique muscle'],
        ['m', 470, 258, 'İO', 'IO', 'İç oblik kas', 'Internal oblique muscle'],
        ['m', 470, 390, 'TA', 'TA', 'Transversus abdominis kası', 'Transversus abdominis muscle'],
        ['o', 56, 510, 'Medial', 'Medial', '', ''],
        ['o', 506, 510, 'Lateral', 'Lateral', '', '']
      ],
      needle: [[2, 150], [282, 314]], tip: [288, 320],
      la: { cx: 388, cy: 336, rx: 148, ry: 15 },
      steps: [
        ['Sonoanatomi', 'Sonoanatomy',
          'Prob midaksiller hatta, kosta kenarı ile iliak krest arasında transvers. Üç kas tabakası yüzeyden derine: dış oblik (DO), iç oblik (İO), transversus abdominis (TA); altında periton.',
          'Probe transverse on the mid-axillary line between the costal margin and the iliac crest. Three muscle layers from superficial to deep: external oblique (EO), internal oblique (IO), transversus abdominis (TA); peritoneum below.'],
        ['İğne yolu', 'Needle path',
          'İğne medialden, düzlem içi ilerler; DO ve İO\'yu geçer. İğne ucu her an görülmelidir.',
          'The needle advances in plane from medial, through EO and IO. Keep the tip in view at all times.'],
        ['Uç konumu', 'Tip position',
          'Hedef İO ile TA arasındaki fasyal düzlemdir. Küçük bir test dozu kas içine değil iki kas arasına açılmalıdır.',
          'The target is the fascial plane between IO and TA. A small test dose should open between the two muscles, not inside a muscle.'],
        ['LA yayılımı', 'LA spread',
          'LA iki kas arasında mercek biçiminde yayılır ve İO\'yu yukarı iter. Lateral yaklaşım çoğunlukla T10–T12 dermatomlarını, yani göbek altı ön karın duvarını kapsar. Yayılım çizimi yazarların işaretine göre çizilmiştir.',
          'LA spreads as a lens between the two muscles and pushes IO up. The lateral approach mostly covers T10–T12, the anterior abdominal wall below the umbilicus. The spread follows the authors\' marking.']
      ],
      src: {
        tr: 'Görüntü: Tsai HC ve ark. Biomed Res Int 2017;2017:8284363, Şekil 6b',
        en: 'Image: Tsai HC et al. Biomed Res Int 2017;2017:8284363, Figure 6b',
        url: 'https://doi.org/10.1155/2017/8284363', lic: 'CC BY 4.0', licUrl: 'https://creativecommons.org/licenses/by/4.0/',
        note: ['Yazarların etiketsiz paneli kırpıldı; etiketler, iğne izi ve LA yayılımı aynı şeklin etiketli panelinden aktarılmış BlokNavi eğitim katmanıdır.',
          'The authors\' unlabelled panel was cropped; labels, needle trace and LA spread are a BlokNavi teaching layer copied from the labelled panel of the same figure.']
      }
    },

    /* ACB (proksimal, Hi-PAC düzeyi): etiketsiz üst panel; etiketler alt etiketli panelden */
    acb: {
      img: 'usg-acb.jpg', size: [570, 684], box: [0, 0, 570, 684],
      title: ['Adduktor kanal bloğu · gerçek USG (uyluk ortası)', 'Adductor canal block · real ultrasound (mid-thigh)'],
      mask: [],
      lab: [
        ['m', 170, 320, 'Sartorius', 'Sartorius', 'Sartorius kası', 'Sartorius muscle'],
        ['v', 178, 400, 'FA', 'FA', 'Femoral arter', 'Femoral artery'],
        ['n', 52, 455, 'SS', 'SN', 'Safen sinir', 'Saphenous nerve'],
        ['m', 410, 486, 'ALK', 'ALM', 'Adduktor longus kası', 'Adductor longus muscle'],
        ['m', 60, 590, 'VMK', 'VMM', 'Vastus medialis kası', 'Vastus medialis muscle'],
        ['o', 80, 30, 'Anterolateral', 'Anterolateral', '', ''],
        ['o', 480, 30, 'Posteromedial', 'Posteromedial', '', '']
      ],
      needle: [[2, 300], [118, 448]], tip: [124, 454],
      la: { cx: 150, cy: 452, rx: 92, ry: 34 },
      steps: [
        ['Sonoanatomi', 'Sonoanatomy',
          'Uyluk ortasında prob transvers. Sartorius yüzeyde, altında femoral arter (FA); lateralde vastus medialis, medialde adduktor longus. Safen sinir FA\'nın hemen lateralinde, sartoriusun altındadır.',
          'Probe transverse at mid-thigh. Sartorius is superficial with the femoral artery (FA) below it; vastus medialis lies lateral and adductor longus medial. The saphenous nerve sits just lateral to the FA under sartorius.'],
        ['İğne yolu', 'Needle path',
          'İğne anterolateralden, düzlem içi; vastus medialis üzerinden sartoriusun altına, FA\'nın lateraline yönlendirilir.',
          'The needle enters in plane from anterolateral, over vastus medialis and under sartorius, towards the lateral side of the FA.'],
        ['Uç konumu', 'Tip position',
          'Uç, sartoriusun altındaki fasyanın altında, FA\'nın lateralinde ve safen sinire komşudur. Damara girmemek için her enjeksiyondan önce aspirasyon yapılır.',
          'The tip lies under the fascia beneath sartorius, lateral to the FA and next to the saphenous nerve. Aspirate before every injection to avoid the vessel.'],
        ['LA yayılımı', 'LA spread',
          'LA FA çevresinde ve sartoriusun altında yayılır, safen siniri ve vastus medialis sinirini çevreler. Uyluk ortası bloğunda kuadriseps gücü büyük ölçüde korunur. Yayılım çizimi temsilîdir.',
          'LA spreads around the FA and under sartorius, surrounding the saphenous nerve and the nerve to vastus medialis. Quadriceps strength is largely preserved at mid-thigh. The spread drawing is illustrative.']
      ],
      src: {
        tr: 'Görüntü: Sonawane K ve ark. Cureus 2022;14(2):e21953, Şekil 9A',
        en: 'Image: Sonawane K et al. Cureus 2022;14(2):e21953, Figure 9A',
        url: 'https://doi.org/10.7759/cureus.21953', lic: 'CC BY 3.0', licUrl: 'https://creativecommons.org/licenses/by/3.0/',
        note: ['Yazarların etiketsiz paneli kırpıldı; etiketler aynı şeklin etiketli panelinden aktarıldı. İğne izi ve LA yayılımı BlokNavi\'nin temsilî eğitim katmanıdır.',
          'The authors\' unlabelled panel was cropped; labels were copied from the labelled panel of the same figure. Needle trace and LA spread are an illustrative BlokNavi teaching layer.']
      }
    },

    /* Femoral sinir (inguinal kıvrım): yazarların etiketsiz A paneli; etiketler aynı şeklin etiketli panellerinden */
    fnb: {
      img: 'usg-fnb.jpg', size: [505, 490], box: [0, 0, 505, 490],
      title: ['Femoral sinir bloğu · gerçek USG (inguinal kıvrım)', 'Femoral nerve block · real ultrasound (inguinal crease)'],
      mask: [],
      lab: [
        ['n', 196, 150, 'FS', 'FN', 'Femoral sinir', 'Femoral nerve'],
        ['v', 330, 190, 'FA', 'FA', 'Femoral arter', 'Femoral artery'],
        ['v', 455, 205, 'FV', 'FV', 'Femoral ven', 'Femoral vein'],
        ['m', 150, 365, 'İliopsoas', 'Iliopsoas', 'İliopsoas kası', 'Iliopsoas muscle'],
        ['o', 56, 466, 'Lateral', 'Lateral', '', ''],
        ['o', 450, 466, 'Medial', 'Medial', '', '']
      ],
      needle: [[0, 110], [175, 175]], tip: [180, 178],
      la: { cx: 200, cy: 188, rx: 62, ry: 22 },
      steps: [
        ['Sonoanatomi', 'Sonoanatomy',
          'Prob inguinal kıvrımda transvers. Medialden laterale: femoral ven (FV), femoral arter (FA), femoral sinir (FS). Sinir iliopsoasın üzerinde, parlak fasya iliakanın altındadır.',
          'Probe transverse at the inguinal crease. From medial to lateral: femoral vein (FV), femoral artery (FA), femoral nerve (FN). The nerve lies on iliopsoas, under the bright fascia iliaca.'],
        ['İğne yolu', 'Needle path',
          'İğne lateralden, düzlem içi ilerler ve fasya iliakayı deler.',
          'The needle advances in plane from lateral and pierces the fascia iliaca.'],
        ['Uç konumu', 'Tip position',
          'Uç sinirin lateral kenarında, fasya iliakanın altındadır; artere doğru ilerlenmez.',
          'The tip sits at the lateral edge of the nerve, under the fascia iliaca; do not advance towards the artery.'],
        ['LA yayılımı', 'LA spread',
          'LA fasya iliakanın altında siniri kaldırır ve çevreler. Yayılım çizimi temsilîdir.',
          'LA lifts and surrounds the nerve under the fascia iliaca. The spread drawing is illustrative.']
      ],
      src: {
        tr: 'Görüntü: Sonawane K ve ark. Cureus 2022;14(2):e21953, Şekil 5A',
        en: 'Image: Sonawane K et al. Cureus 2022;14(2):e21953, Figure 5A',
        url: 'https://doi.org/10.7759/cureus.21953', lic: 'CC BY 3.0', licUrl: 'https://creativecommons.org/licenses/by/3.0/',
        note: ['Yazarların etiketsiz paneli kırpılıp büyütüldü; etiketler aynı şeklin etiketli panellerinden aktarıldı. İğne izi ve LA yayılımı BlokNavi\'nin temsilî eğitim katmanıdır.',
          'The authors\' unlabelled panel was cropped and enlarged; labels were copied from the labelled panels of the same figure. Needle trace and LA spread are an illustrative BlokNavi teaching layer.']
      }
    },

    /* Fasya iliaka (infrainguinal): aynı görüntü, iğne lateral üçte birde fasya iliaka altına */
    fib: {
      img: 'usg-fnb.jpg', size: [505, 490], box: [0, 0, 505, 490],
      title: ['Fasya iliaka bloğu (infrainguinal) · gerçek USG', 'Fascia iliaca block (infrainguinal) · real ultrasound'],
      mask: [],
      lab: [
        ['n', 196, 150, 'FS', 'FN', 'Femoral sinir', 'Femoral nerve'],
        ['v', 330, 190, 'FA', 'FA', 'Femoral arter', 'Femoral artery'],
        ['m', 150, 365, 'İliopsoas', 'Iliopsoas', 'İliopsoas kası', 'Iliopsoas muscle'],
        ['o', 56, 466, 'Lateral', 'Lateral', '', ''],
        ['o', 450, 466, 'Medial', 'Medial', '', '']
      ],
      needle: [[0, 150], [105, 212]], tip: [110, 215],
      la: { cx: 150, cy: 220, rx: 130, ry: 18 },
      steps: [
        ['Sonoanatomi', 'Sonoanatomy',
          'Prob inguinal ligamentin altında transvers. Medialde femoral arter, lateralde iliopsoas ve üstünde parlak fasya iliaka çizgisi görülür.',
          'Probe transverse below the inguinal ligament. The femoral artery is medial; iliopsoas lies lateral with the bright fascia iliaca line on top.'],
        ['İğne yolu', 'Needle path',
          'İğne lateral üçte birden düzlem içi ilerler; fasya lata ve fasya iliaka geçilir.',
          'The needle advances in plane from the lateral third, through fascia lata and fascia iliaca.'],
        ['Uç konumu', 'Tip position',
          'Uç iliopsoasın üzerinde, fasya iliakanın altındadır; sinire doğrudan yaklaşılmaz.',
          'The tip lies on iliopsoas, under the fascia iliaca; the nerve itself is not approached.'],
        ['LA yayılımı', 'LA spread',
          'LA fasya iliakayı kasın üzerinden ayırır, mediale femoral sinire ve laterale yayılır. Yayılım çizimi temsilîdir.',
          'LA separates the fascia iliaca from the muscle and spreads medially to the femoral nerve and laterally. The spread drawing is illustrative.']
      ],
      src: {
        tr: 'Görüntü: Sonawane K ve ark. Cureus 2022;14(2):e21953, Şekil 5A',
        en: 'Image: Sonawane K et al. Cureus 2022;14(2):e21953, Figure 5A',
        url: 'https://doi.org/10.7759/cureus.21953', lic: 'CC BY 3.0', licUrl: 'https://creativecommons.org/licenses/by/3.0/',
        note: ['Femoral sinir bloğuyla aynı kesit kullanıldı. İğne izi ve LA yayılımı BlokNavi\'nin temsilî eğitim katmanıdır.',
          'The same section as the femoral nerve block is used. Needle trace and LA spread are an illustrative BlokNavi teaching layer.']
      }
    },

    /* Suprainguinal fasya iliaka: sagital oblik "papyon" görüntüsü; yazar çizgi ve yazıları kaldırıldı */
    sifib: {
      img: 'usg-sifib.jpg', size: [750, 646], box: [0, 0, 750, 646],
      title: ['Suprainguinal fasya iliaka bloğu · gerçek USG (sagital oblik)', 'Suprainguinal fascia iliaca block · real ultrasound (sagittal oblique)'],
      mask: [],
      lab: [
        ['m', 120, 120, 'Sartorius', 'Sartorius', 'Sartorius kası', 'Sartorius muscle'],
        ['m', 630, 110, 'İO', 'IO', 'İç oblik kas', 'Internal oblique muscle'],
        ['o', 330, 230, 'Fasya iliaka', 'Fascia iliaca', 'Fasya iliaka', 'Fascia iliaca'],
        ['m', 360, 330, 'İliakus', 'Iliacus', 'İliakus kası', 'Iliacus muscle'],
        ['o', 470, 560, 'İlium', 'Ilium', 'İliyak kemik', 'Iliac bone'],
        ['o', 60, 625, 'Kaudal', 'Caudal', '', ''],
        ['o', 680, 625, 'Kraniyal', 'Cranial', '', '']
      ],
      needle: [[20, 8], [322, 190]], tip: [328, 196],
      la: { cx: 420, cy: 212, rx: 150, ry: 20 },
      steps: [
        ['Sonoanatomi', 'Sonoanatomy',
          'Prob ASİS\'in medialinde sagital oblik. Kaudalde sartorius, kraniyalde iç oblik (İO) iliakusun üzerinde birleşir ("papyon"). Derinde iliyak kemik hattı görülür.',
          'Probe sagittal oblique, medial to the ASIS. Sartorius (caudal) and internal oblique (IO, cranial) meet over iliacus (the "bow tie"). The iliac bone line lies deep.'],
        ['İğne yolu', 'Needle path',
          'İğne kaudalden kraniyale, düzlem içi ilerler.',
          'The needle advances caudal to cranial, in plane.'],
        ['Uç konumu', 'Tip position',
          'Uç fasya iliakanın altında, iliakusun üzerindedir.',
          'The tip lies under the fascia iliaca, on iliacus.'],
        ['LA yayılımı', 'LA spread',
          'LA fasya iliakayı iliakustan ayırır ve kraniyale, iliyak fossaya doğru yayılır. Yayılım çizimi temsilîdir.',
          'LA separates the fascia iliaca from iliacus and spreads cranially into the iliac fossa. The spread drawing is illustrative.']
      ],
      src: {
        tr: 'Görüntü: Desai DJ ve ark. Cureus 2023;15(3):e36374, Şekil 2',
        en: 'Image: Desai DJ et al. Cureus 2023;15(3):e36374, Figure 2',
        url: 'https://doi.org/10.7759/cureus.36374', lic: 'CC BY 3.0', licUrl: 'https://creativecommons.org/licenses/by/3.0/',
        note: ['Yazarların çizgileri, yazıları ve iğne oku görüntüden silinip çevre dokuyla dolduruldu; etiketler, iğne izi ve LA yayılımı BlokNavi\'nin eğitim katmanıdır.',
          'The authors\' lines, text and needle arrow were removed and filled from surrounding tissue; labels, needle trace and LA spread are a BlokNavi teaching layer.']
      }
    },

    /* PENG: konveks prob, AİİS–iliopubik eminens düzlemi; yazar çizgi ve yazıları kaldırıldı */
    peng: {
      img: 'usg-peng.jpg', size: [700, 470], box: [0, 0, 700, 470],
      title: ['PENG bloğu · gerçek USG (konveks prob)', 'PENG block · real ultrasound (curved probe)'],
      mask: [],
      lab: [
        ['m', 395, 205, 'Psoas tendonu', 'Psoas tendon', 'Psoas tendonu', 'Psoas tendon'],
        ['o', 400, 330, 'İPE', 'IPE', 'İliopubik eminens', 'Iliopubic eminence'],
        ['o', 120, 250, 'AİİS', 'AIIS', 'Ön alt iliak çıkıntı', 'Anterior inferior iliac spine'],
        ['v', 565, 150, 'FA', 'FA', 'Femoral arter', 'Femoral artery'],
        ['o', 70, 445, 'Lateral', 'Lateral', '', ''],
        ['o', 630, 445, 'Medial', 'Medial', '', '']
      ],
      needle: [[130, 30], [340, 272]], tip: [345, 278],
      la: { cx: 400, cy: 282, rx: 75, ry: 16 },
      steps: [
        ['Sonoanatomi', 'Sonoanatomy',
          'Konveks prob AİİS hizasında, pubik ramusa paralel. Lateralde AİİS, medialde iliopubik eminens (İPE); aralarındaki çukurda psoas tendonu, daha medialde femoral arter (FA).',
          'Curved probe at the AIIS, parallel to the pubic ramus. AIIS laterally, iliopubic eminence (IPE) medially; the psoas tendon sits in the groove between, the femoral artery (FA) further medial.'],
        ['İğne yolu', 'Needle path',
          'İğne lateralden mediale, düzlem içi ilerler ve kemiğe dokunur.',
          'The needle advances lateral to medial, in plane, and touches bone.'],
        ['Uç konumu', 'Tip position',
          'Uç psoas tendonunun altında, iliopubik eminensin periostu üzerindedir.',
          'The tip lies beneath the psoas tendon, on the periosteum of the iliopubic eminence.'],
        ['LA yayılımı', 'LA spread',
          'LA tendonu kemikten kaldırır ve tendon ile periost arasında yayılır. Yayılım çizimi temsilîdir.',
          'LA lifts the tendon off the bone and spreads between tendon and periosteum. The spread drawing is illustrative.']
      ],
      src: {
        tr: 'Görüntü: Desai DJ ve ark. Cureus 2023;15(3):e36374, Şekil 1',
        en: 'Image: Desai DJ et al. Cureus 2023;15(3):e36374, Figure 1',
        url: 'https://doi.org/10.7759/cureus.36374', lic: 'CC BY 3.0', licUrl: 'https://creativecommons.org/licenses/by/3.0/',
        note: ['Yazarların çizgileri, yazıları ve iğne oku görüntüden silinip çevre dokuyla dolduruldu; etiketler, iğne izi ve LA yayılımı BlokNavi\'nin eğitim katmanıdır.',
          'The authors\' lines, text and needle arrow were removed and filled from surrounding tissue; labels, needle trace and LA spread are a BlokNavi teaching layer.']
      }
    },

    /* Popliteal siyatik: yazarların blok öncesi paneli (Şekil 11A) */
    pop: {
      img: 'usg-pop.jpg', size: [708, 532], box: [0, 0, 708, 532],
      title: ['Popliteal siyatik blok · gerçek USG (bifurkasyon düzeyi)', 'Popliteal sciatic block · real ultrasound (bifurcation level)'],
      mask: [],
      lab: [
        ['n', 352, 140, 'Siyatik', 'Sciatic', 'Siyatik sinir (tibial + ortak peroneal)', 'Sciatic nerve (tibial + common peroneal)'],
        ['m', 566, 90, 'BF', 'BF', 'Biseps femoris kası', 'Biceps femoris muscle'],
        ['m', 110, 190, 'ST/SM', 'ST/SM', 'Semitendinozus ve semimembranozus', 'Semitendinosus and semimembranosus'],
        ['o', 60, 505, 'Medial', 'Medial', '', ''],
        ['o', 648, 505, 'Lateral', 'Lateral', '', '']
      ],
      needle: [[706, 160], [446, 212]], tip: [440, 214],
      la: { cx: 352, cy: 210, rx: 130, ry: 85 },
      steps: [
        ['Sonoanatomi', 'Sonoanatomy',
          'Prob popliteal kirizin 5–10 cm üstünde transvers. Siyatik sinir lateralde biseps femoris (BF), medialde semitendinozus ve semimembranozus (ST/SM) arasında, yuvarlak bal peteği görünümündedir.',
          'Probe transverse 5–10 cm above the popliteal crease. The sciatic nerve appears as a round honeycomb between biceps femoris (BF) laterally and semitendinosus/semimembranosus (ST/SM) medially.'],
        ['İğne yolu', 'Needle path',
          'İğne lateralden, düzlem içi, biseps femoris içinden ilerler.',
          'The needle advances in plane from lateral, through biceps femoris.'],
        ['Uç konumu', 'Tip position',
          'Uç ortak paranöral kılıfın içinde, sinirin lateral kenarındadır; sinir içine girilmez.',
          'The tip is inside the common paraneural sheath at the lateral edge of the nerve, never inside the nerve.'],
        ['LA yayılımı', 'LA spread',
          'LA kılıf içinde siniri çevreler ve tibial ile ortak peroneal bileşenleri birbirinden ayırır. Yayılım çizimi yazarların blok sonrası paneline (Şekil 11B) göre çizilmiştir.',
          'LA surrounds the nerve inside the sheath and separates the tibial and common peroneal components. The spread follows the authors\' post-block panel (Figure 11B).']
      ],
      src: {
        tr: 'Görüntü: Sonawane K ve ark. Cureus 2022;14(2):e21953, Şekil 11A',
        en: 'Image: Sonawane K et al. Cureus 2022;14(2):e21953, Figure 11A',
        url: 'https://doi.org/10.7759/cureus.21953', lic: 'CC BY 3.0', licUrl: 'https://creativecommons.org/licenses/by/3.0/',
        note: ['Yazarların blok öncesi paneli kırpıldı ve panel numarası silindi; etiketler, iğne izi ve LA yayılımı BlokNavi\'nin eğitim katmanıdır.',
          'The authors\' pre-block panel was cropped and its panel number removed; labels, needle trace and LA spread are a BlokNavi teaching layer.']
      }
    },
    pvb: {"img":"usg-pvb.jpg","size":[706,482],"box":[0,0,706,482],"title":["Torasik paravertebral blok · gerçek USG (transvers oblik)","Thoracic paravertebral block · real ultrasound (transverse oblique)"],"mask":[],
      "lab":[["m",320,152,"Trapez","Trapezius","Trapez kası","Trapezius muscle"],["m",350,208,"RMj","RMj","Romboid majör kası","Rhomboid major muscle"],["m",60,262,"ESK","ESM","Erektör spina kasları","Erector spinae muscles"],["b",165,345,"TÇ","TP","Transvers çıkıntı","Transverse process"],["o",440,312,"Plevra","Pleura","Paryetal plevra (parlak çizgi)","Parietal pleura (bright line)"],["o",45,460,"Medial","Medial","",""],["o",600,460,"Lateral","Lateral","",""]],
      "needle":[[640,78],[318,340]],"tip":[310,346],
      "la":{"cx":282,"cy":358,"rx":58,"ry":17,"rot":-14},
      "steps":[["Sonoanatomi","Sonoanatomy","Prob transvers oblik, interkostal aralığa paralel. Medialde gölge veren transvers çıkıntı (TÇ), lateralinde parlak plevra çizgisi görülür. Paravertebral boşluğun tepesi, internal interkostal membran ile plevra arasındaki kama biçimli alandır.","Probe transverse oblique, parallel to the intercostal space. The transverse process (TP) with its shadow lies medially, the bright pleural line lateral to it. The apex of the paravertebral space is the wedge between the internal intercostal membrane and the pleura."],["İğne yolu","Needle path","İğne lateralden mediale, düzlem içi; trapez, romboid ve interkostal tabakalardan geçer. İz yazarların etiketli paneline (B) göre çizilmiştir.","The needle runs lateral to medial in plane, through trapezius, rhomboid and the intercostal layers. The trace follows the authors' labelled panel (B)."],["Uç konumu","Tip position","Uç internal interkostal membranın hemen önünde, plevranın arkasındadır. Ucu göremiyorsan ilerletme: pnömotoraks riski.","The tip lies just anterior to the internal intercostal membrane and posterior to the pleura. Never advance without seeing the tip: risk of pneumothorax."],["LA yayılımı","LA spread","LA boşluğu genişletir ve plevrayı öne (aşağı) iter; bu doğru yerin işaretidir. Yayılım çizimi temsilîdir.","LA expands the space and pushes the pleura anteriorly (downwards), the sign of a correct position. The spread drawing is illustrative."]],
      "src":{"tr":"Görüntü: Reeves MT. Clin Pract Cases Emerg Med 2025;9(3):334–339, görüntü panel A","en":"Image: Reeves MT. Clin Pract Cases Emerg Med 2025;9(3):334–339, image panel A","url":"https://doi.org/10.5811/cpcem.47070","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Yazarın etiketsiz paneli kırpıldı, gri tona çevrildi ve büyütüldü; etiketler, iğne izi ve LA yayılımı BlokNavi'nin eğitim katmanıdır.","The author's unlabelled panel was cropped, converted to greyscale and enlarged; labels, needle trace and LA spread are a BlokNavi teaching layer."]}},
    pecs1: {"img":"usg-pecs1.jpg","size":[671,514],"box":[0,0,671,514],"title":["PECS I (interpektoral) · gerçek USG, iğne görünür","PECS I (interpectoral) · real ultrasound, needle visible"],"mask":[],
      "lab":[["m",150,88,"PMj","PMj","Pektoralis majör kası","Pectoralis major muscle"],["m",230,222,"PMn","PMn","Pektoralis minör kası","Pectoralis minor muscle"],["b",80,330,"3. kosta","3rd rib","3. kaburga","3rd rib"],["b",600,372,"4. kosta","4th rib","4. kaburga","4th rib"],["o",386,470,"Plevra","Pleura","Plevra","Pleura"]],
      "needle":[[655,60],[408,190]],"tip":[402,193],
      "la":{"cx":378,"cy":170,"rx":105,"ry":20,"rot":12},
      "steps":[["Sonoanatomi","Sonoanatomy","Yüzeyden derine: pektoralis majör (PMj), pektoralis minör (PMn), 3. ve 4. kaburgalar, aralarında plevra. Hedef iki pektoral kas arasındaki fasya planıdır.","From superficial to deep: pectoralis major (PMj), pectoralis minor (PMn), the 3rd and 4th ribs with pleura between them. The target is the fascial plane between the two pectoral muscles."],["İğne yolu","Needle path","Görüntüdeki parlak eğik çizgi gerçek iğnedir; düzlem içi, pektoralis majörden geçer. Bu görüntüde 4. kaburga tarafından girilmiştir.","The bright oblique line is the real needle, in plane through pectoralis major. In this image it enters from the 4th rib side."],["Uç konumu","Tip position","Uç pektoralis majör ile minör arasındadır. Torakoakromiyal arterin pektoral dalı bu planda seyreder; Doppler ile bul ve kaçın.","The tip lies between pectoralis major and minor. The pectoral branch of the thoracoacromial artery runs in this plane; find it with Doppler and avoid it."],["LA yayılımı","LA spread","LA iki kası ayırarak plan boyunca yayılır; lateral ve medial pektoral sinirleri hedefler. Yayılım çizimi temsilîdir.","LA separates the two muscles along the plane, targeting the lateral and medial pectoral nerves. The spread drawing is illustrative."]],
      "src":{"tr":"Görüntü: Butiulca M ve ark. Medicina (Kaunas) 2025;61(8):1389, Şekil 1","en":"Image: Butiulca M et al. Medicina (Kaunas) 2025;61(8):1389, Figure 1","url":"https://doi.org/10.3390/medicina61081389","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Yazarların yazıları görüntüden silinip çevre dokuyla dolduruldu ve görüntü kırpıldı; etiketler, iğne izi ve LA yayılımı BlokNavi'nin eğitim katmanıdır.","The authors' text was removed and filled from surrounding tissue and the image cropped; labels, needle trace and LA spread are a BlokNavi teaching layer."]}},
    pecs2: {"img":"usg-pecs2.jpg","size":[628,520],"box":[0,0,628,520],"title":["PECS II (interpektoral + pektoserratus) · gerçek USG","PECS II (interpectoral + pectoserratus) · real ultrasound"],"mask":[],
      "lab":[["m",500,150,"PMj","PMj","Pektoralis majör kası","Pectoralis major muscle"],["m",440,238,"PMn","PMn","Pektoralis minör kası","Pectoralis minor muscle"],["m",60,355,"SA","SA","Serratus anterior / interkostal tabaka","Serratus anterior / intercostal layer"],["o",92,212,"1. plan","Plane 1","PECS I planı (yazarların işareti)","PECS I plane (authors' mark)"],["b",500,385,"Kosta","Rib","Kaburga ve akustik gölgesi","Rib with acoustic shadow"],["o",190,430,"Plevra","Pleura","Plevra","Pleura"]],
      "needle":[[400,0],[165,298]],"tip":[160,304],
      "la":{"cx":165,"cy":305,"rx":120,"ry":13,"rot":-4},
      "steps":[["Sonoanatomi","Sonoanatomy","Yüzeyden derine: pektoralis majör (PMj), pektoralis minör (PMn), serratus anterior (SA), kaburga ve plevra. İki hedef plan vardır: 1. plan PMj–PMn arası, 2. plan PMn–SA arası.","From superficial to deep: pectoralis major (PMj), pectoralis minor (PMn), serratus anterior (SA), rib and pleura. There are two target planes: plane 1 between PMj and PMn, plane 2 between PMn and SA."],["İğne yolu","Needle path","Tek girişle iki enjeksiyon yapılabilir. Düzlem içi iğne önce derin plana ilerler, çekilirken yüzeyel plana enjeksiyon yapılır. İğne yolu temsilîdir.","Both injections can be made through one entry point. The in-plane needle goes to the deep plane first; the superficial plane is injected on withdrawal. The needle path is illustrative."],["Uç konumu","Tip position","Uç pektoralis minörün altında, serratus anteriorun üstündedir. Plevra hemen derindedir; ucu kaburga üzerinde tutmak güvenliği artırır.","The tip is beneath pectoralis minor, on serratus anterior. Pleura lies just deep; keeping the tip over a rib adds safety."],["LA yayılımı","LA spread","LA pektoralis minörü serratustan ayırır; interkostal sinirlerin lateral kutanöz dallarını hedefler. Çizim yalnızca derin enjeksiyonu gösterir ve temsilîdir.","LA lifts pectoralis minor off serratus, targeting the lateral cutaneous branches of the intercostal nerves. The drawing shows only the deep injection and is illustrative."]],
      "src":{"tr":"Görüntü: Sara DL ve ark. Aesthetic Plast Surg 2026;50(13):5127–5134, Şekil 2","en":"Image: Sara DL et al. Aesthetic Plast Surg 2026;50(13):5127–5134, Figure 2","url":"https://doi.org/10.1007/s00266-026-05966-1","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Yazarların kırmızı işaretleri silinip çevre dokuyla dolduruldu ve görüntü kırpıldı. Hedef planlar yazarların işaretlerine göredir; kas ve kaburga etiketleri, iğne yolu ve LA yayılımı BlokNavi'nin eğitim katmanıdır.","The authors' red marks were removed and filled from surrounding tissue and the image cropped. Target planes follow the authors' marks; muscle and rib labels, needle path and LA spread are a BlokNavi teaching layer."]}},
    sap: {"img":"usg-sap.jpg","size":[674,468],"box":[0,0,674,468],"title":["Serratus anterior plan bloğu · gerçek USG (5. interkostal aralık)","Serratus anterior plane block · real ultrasound (5th intercostal space)"],"mask":[],
      "lab":[["m",625,168,"LD","LD","Latissimus dorsi kası","Latissimus dorsi muscle"],["m",455,185,"SA","SA","Serratus anterior kası","Serratus anterior muscle"],["b",346,300,"Kosta","Rib","Kaburga ve akustik gölgesi","Rib with acoustic shadow"],["m",150,280,"İK","ICM","İnterkostal kaslar","Intercostal muscles"],["o",120,385,"Plevra","Pleura","Plevra","Pleura"],["o",250,178,"Derin plan","Deep plane","Derin SAP: serratus ile kaburga arası","Deep SAP: between serratus and rib"]],
      "needle":[[340,0],[598,213]],"tip":[605,219],
      "la":{"cx":585,"cy":208,"rx":95,"ry":12,"rot":19},
      "steps":[["Sonoanatomi","Sonoanatomy","Orta aksiller hatta latissimus dorsi (LD) yüzeyde, serratus anterior (SA) kaburgaların üzerindedir. Daha derinde interkostal kaslar (İK) ve plevra görülür.","At the mid-axillary line latissimus dorsi (LD) is superficial and serratus anterior (SA) lies on the ribs. Intercostal muscles (ICM) and pleura are deeper."],["İğne yolu","Needle path","İğne düzlem içi ilerler. Burada yüzeyel plan gösterilir; derin planda uç kaburga üzerine yöneltilir. İğne yolu temsilîdir.","The needle advances in plane. The superficial plane is shown here; for the deep plane the tip is directed onto the rib. The needle path is illustrative."],["Uç konumu","Tip position","Yüzeyel SAP: uç latissimus dorsi ile serratus arasında. Derin SAP: uç serratusun altında, kaburga üzerinde. Torakodorsal arter yüzeyel planda olabilir; Doppler kullan.","Superficial SAP: tip between latissimus dorsi and serratus. Deep SAP: tip under serratus, on the rib. The thoracodorsal artery may lie in the superficial plane; use Doppler."],["LA yayılımı","LA spread","LA plan boyunca yayılır ve interkostal sinirlerin lateral kutanöz dallarını hedefler. Yayılım çizimi temsilîdir.","LA spreads along the plane, targeting the lateral cutaneous branches of the intercostal nerves. The spread drawing is illustrative."]],
      "src":{"tr":"Görüntü: Serra S ve ark. Eur J Trauma Emerg Surg 2024;50(6):3177–3188, Şekil 4","en":"Image: Serra S et al. Eur J Trauma Emerg Surg 2024;50(6):3177–3188, Figure 4","url":"https://doi.org/10.1007/s00068-024-02597-6","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Yazarların çizgileri, okları ve yıldızları silinip çevre dokuyla dolduruldu ve görüntü kırpıldı. Hastada çoklu kaburga kırığı ve amfizem vardır; sağ altta derin yapılar bu yüzden silik görünür. Etiketler, iğne yolu ve LA yayılımı BlokNavi'nin eğitim katmanıdır.","The authors' lines, arrows and stars were removed and filled from surrounding tissue and the image cropped. The patient had multiple rib fractures and emphysema, so deep structures at lower right are obscured. Labels, needle path and LA spread are a BlokNavi teaching layer."]}},
    ql1: {"img":"usg-ql1.jpg","size":[650,444],"box":[0,0,650,444],"title":["QL1 (lateral QL) · gerçek USG, iğne görünür (çocuk hasta)","QL1 (lateral QL) · real ultrasound, needle visible (child)"],"mask":[],
      "lab":[["m",300,82,"DO","EO","Dış oblik kas","External oblique muscle"],["m",70,134,"İO","IO","İç oblik kas","Internal oblique muscle"],["m",70,176,"TA","TA","Transversus abdominis kası","Transversus abdominis muscle"],["m",612,226,"QL","QL","Kuadratus lumborum kası","Quadratus lumborum muscle"],["o",45,420,"Anterior","Anterior","",""],["o",600,420,"Posterior","Posterior","",""]],
      "needle":[[0,70],[546,186]],"tip":[552,189],
      "la":{"cx":560,"cy":206,"rx":68,"ry":14,"rot":12},
      "steps":[["Sonoanatomi","Sonoanatomy","Karın yan duvarının üç kası arkaya doğru incelir: dış oblik (DO), iç oblik (İO), transversus abdominis (TA). TA'nın aponevroza dönüştüğü yerin hemen arkasında kuadratus lumborum (QL) başlar.","The three lateral wall muscles taper posteriorly: external oblique (EO), internal oblique (IO), transversus abdominis (TA). Quadratus lumborum (QL) begins just behind the point where TA becomes aponeurosis."],["İğne yolu","Needle path","Görüntüdeki parlak eğik çizgi gerçek iğnedir: önden arkaya, düzlem içi ve sığ açıyla ilerler.","The bright oblique line is the real needle: anterior to posterior, in plane and at a shallow angle."],["Uç konumu","Tip position","Uç TA aponevrozunun derininde, QL'nin anterolateral kenarında durur. Ucu QL'ye ve TA'nın bitimine göre doğrula; daha öne ve derine ilerletmek peritona yaklaştırır.","The tip rests deep to the TA aponeurosis at the anterolateral border of QL. Confirm it against QL and the end of TA; going further forward and deeper approaches the peritoneum."],["LA yayılımı","LA spread","LA QL'nin lateral kenarında, transversalis fasya ile aponevroz arasında birikir ve TAP'a doğru uzanabilir. Yayılım çizimi temsilîdir.","LA collects at the lateral border of QL between the transversalis fascia and the aponeurosis and may extend towards the TAP. The spread drawing is illustrative."]],
      "src":{"tr":"Görüntü: Zanbak Mutlu ÖP ve ark. Braz J Anesthesiol 2025;75(6):844661, Şekil 1A","en":"Image: Zanbak Mutlu ÖP et al. Braz J Anesthesiol 2025;75(6):844661, Figure 1A","url":"https://doi.org/10.1016/j.bjane.2025.844661","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Görüntü çocuk hastadandır; erişkinde QL daha derindedir. Yazarların yazıları silinip çevre dokuyla dolduruldu, görüntü kırpılıp büyütüldü. Etiketler (DO bizim eklememizdir), iğne izi ve LA yayılımı BlokNavi'nin eğitim katmanıdır.","The image is from a child; QL is deeper in adults. The authors' text was removed and filled from surrounding tissue, and the image cropped and enlarged. Labels (EO was added by us), needle trace and LA spread are a BlokNavi teaching layer."]}},
    ql2: {"img":"usg-ql2.jpg","size":[664,338],"box":[0,0,664,338],"title":["QL2 (posterior QL) · gerçek USG, konveks prob","QL2 (posterior QL) · real ultrasound, curved probe"],"mask":[],
      "lab":[["m",445,126,"DO","EO","Dış oblik kas","External oblique muscle"],["m",485,156,"İO","IO","İç oblik kas","Internal oblique muscle"],["m",530,184,"TA","TA","Transversus abdominis kası","Transversus abdominis muscle"],["m",280,190,"QL","QL","Kuadratus lumborum kası","Quadratus lumborum muscle"],["m",120,196,"ESK","ESM","Erektör spina kasları","Erector spinae muscles"],["o",60,318,"Posterior","Posterior","",""],["o",605,318,"Anterior","Anterior","",""]],
      "needle":[[166,44],[231,134]],"tip":[236,140],
      "la":{"cx":262,"cy":147,"rx":72,"ry":9,"rot":3},
      "steps":[["Sonoanatomi","Sonoanatomy","Konveks prob flankta transvers. Sağda üç karın kası, solda erektör spina (ESK), ortada koyu oval QL görülür. Hedef QL'nin arka yüzüdür.","Curved probe transverse on the flank. The three abdominal muscles lie on the right, erector spinae (ESM) on the left and the dark oval QL in between. The target is the posterior surface of QL."],["İğne yolu","Needle path","İz yazarların okuna göre çizilmiştir: düzlem içi, QL'nin arka kenarına yönelir. Önden arkaya giriş de kullanılır.","The trace follows the authors' arrow: in plane, aimed at the posterior border of QL. An anterior-to-posterior entry is also used."],["Uç konumu","Tip position","Uç QL'nin arka yüzünde, torakolomber fasyanın orta tabakasındadır; QL ile erektör spina ve latissimus dorsi arasındadır. Bu nokta yüzeyeldir ve peritondan uzaktır.","The tip lies on the posterior surface of QL in the middle layer of the thoracolumbar fascia, between QL and erector spinae and latissimus dorsi. This point is superficial and away from the peritoneum."],["LA yayılımı","LA spread","LA QL'nin arka yüzü boyunca yassı bir tabaka hâlinde yayılmalı, kasın içine dağılmamalıdır. Yayılım çizimi temsilîdir.","LA should spread as a flat layer along the posterior surface of QL, not within the muscle. The spread drawing is illustrative."]],
      "src":{"tr":"Görüntü: Kukreja P ve ark. Einstein (Sao Paulo) 2019;17(4):eAO4905, Şekil 1","en":"Image: Kukreja P et al. Einstein (Sao Paulo) 2019;17(4):eAO4905, Figure 1","url":"https://doi.org/10.31744/einstein_journal/2019ao4905","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Yazarların oku ve yazıları silinip çevre dokuyla dolduruldu, görüntü kırpıldı. ESK etiketi bizim eklememizdir; diğer etiketler ve iğne izi yazarların işaretlerinden aktarıldı. LA yayılımı BlokNavi'nin eğitim katmanıdır.","The authors' arrow and text were removed and filled from surrounding tissue, and the image cropped. The ESM label was added by us; the other labels and needle trace follow the authors' marks. LA spread is a BlokNavi teaching layer."]}},
    ql3: {"img":"usg-ql3.jpg","size":[660,552],"box":[0,0,660,552],"title":["QL3 (anterior / transmüsküler QL) · gerçek USG, yonca işareti","QL3 (anterior / transmuscular QL) · real ultrasound, shamrock sign"],"mask":[],
      "lab":[["m",262,122,"DO","EO","Dış oblik kas","External oblique muscle"],["m",170,132,"İO","IO","İç oblik kas","Internal oblique muscle"],["m",205,170,"TA","TA","Transversus abdominis kası","Transversus abdominis muscle"],["m",428,182,"LD","LD","Latissimus dorsi kası","Latissimus dorsi muscle"],["m",372,258,"QL","QL","Kuadratus lumborum kası","Quadratus lumborum muscle"],["m",285,412,"PM","PM","Psoas majör kası","Psoas major muscle"],["m",598,337,"ESK","ESM","Erektör spina kasları","Erector spinae muscles"],["b",470,420,"TÇ","TP","Transvers çıkıntı ve gölgesi","Transverse process with shadow"],["b",330,524,"VK","VB","Vertebra korpusu","Vertebral body"],["o",118,296,"Böbrek","Kidney","Böbrek (yazarların işareti)","Kidney (authors' mark)"]],
      "needle":[[619,75],[396,321]],"tip":[391,326],
      "la":{"cx":378,"cy":321,"rx":74,"ry":12,"rot":20},
      "steps":[["Sonoanatomi","Sonoanatomy","Yonca işareti: sap transvers çıkıntıdır (TÇ). Üç yaprak üstte QL, önde psoas majör (PM), arkada erektör spinadır (ESK). Böbrek önde ve yukarıda olabilir.","Shamrock sign: the stem is the transverse process (TP). The three leaves are QL on top, psoas major (PM) in front and erector spinae (ESM) behind. The kidney may lie anterior and cranial."],["İğne yolu","Needle path","İz yazarların etiketli paneline göre çizilmiştir: posteriordan, düzlem içi; QL'nin içinden geçerek ilerler.","The trace follows the authors' labelled panel: from posterior, in plane, passing through QL."],["Uç konumu","Tip position","Uç QL'nin ön fasyasını geçince durur; QL ile psoas arasındaki plandadır. Psoasın içine girme: lomber pleksus oradadır.","Stop once the tip crosses the anterior fascia of QL; it lies in the plane between QL and psoas. Do not enter psoas: the lumbar plexus lies within it."],["LA yayılımı","LA spread","LA QL ile psoası ayırmalı ve psoası derine itmelidir. Yayılım yukarıda torasik paravertebral alana ulaşabilir, ama değişkendir. Yayılım çizimi temsilîdir.","LA should separate QL from psoas and push psoas deeper. It may reach the thoracic paravertebral space cranially, but this varies. The spread drawing is illustrative."]],
      "src":{"tr":"Görüntü: Coppens S ve ark. Trials 2020;21:581, Şekil 1","en":"Image: Coppens S et al. Trials 2020;21:581, Figure 1","url":"https://doi.org/10.1186/s13063-020-04525-6","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Yazarların etiketsiz paneli kırpıldı, gri tona çevrildi ve büyütüldü; görüntü alanının dışı karartıldı. Etiketler ve iğne izi aynı şeklin etiketli panelinden aktarıldı; LA yayılımı BlokNavi'nin eğitim katmanıdır.","The authors' unlabelled panel was cropped, converted to greyscale and enlarged; the area outside the scan was blacked out. Labels and needle trace were transferred from the labelled panel of the same figure; LA spread is a BlokNavi teaching layer."]}},
    rsb: {"img":"usg-rsb.jpg","size":[650,388],"box":[0,0,650,388],"title":["Rektus kılıf bloğu · gerçek USG, iğne ve LA görünür","Rectus sheath block · real ultrasound, needle and LA visible"],"mask":[],
      "lab":[["m",190,125,"RA","RA","Rektus abdominis kası","Rectus abdominis muscle"],["o",335,322,"Arka kılıf","Post. sheath","Posterior rektus kılıfı","Posterior rectus sheath"],["o",45,366,"Lateral","Lateral","",""],["o",605,366,"Medial","Medial","",""]],
      "needle":[[600,80],[232,208]],"tip":[226,211],
      "la":{"cx":285,"cy":252,"rx":205,"ry":46,"rot":6},
      "steps":[["Sonoanatomi","Sonoanatomy","Rektus abdominis (RA) mekik biçimlidir. Altındaki parlak çizgi posterior rektus kılıfıdır; hemen derininde transversalis fasya ve periton vardır. Bu görüntü enjeksiyon sırasında alınmıştır, koyu cep LA'dır.","Rectus abdominis (RA) is spindle-shaped. The bright line beneath it is the posterior rectus sheath, with transversalis fascia and peritoneum just deep. This image was taken during injection; the dark pocket is LA."],["İğne yolu","Needle path","Parlak eğik çizgi gerçek iğnedir. Bu çalışmada medialden laterale, düzlem içi girilmiştir; lateralden mediale giriş de kullanılır.","The bright oblique line is the real needle. This study used a medial-to-lateral in-plane entry; lateral-to-medial is also used."],["Uç konumu","Tip position","Uç rektus ile arka kılıf arasında olmalıdır. Arka kılıfı geçmek iğneyi peritona yaklaştırır. Epigastrik damarları enjeksiyondan önce Doppler ile ara.","The tip should lie between rectus and the posterior sheath. Crossing the posterior sheath means approaching the peritoneum. Look for the epigastric vessels with Doppler before injecting."],["LA yayılımı","LA spread","LA kası arka kılıftan kaldırır ve koyu bir cep oluşturur. Yeşil alan bu görüntüdeki cebi yaklaşık olarak izler.","LA lifts the muscle off the posterior sheath and forms a dark pocket. The green area roughly follows the pocket in this image."]],
      "src":{"tr":"Görüntü: Ono S ve ark. Cureus 2026;18(10):e118811, Şekil 1A","en":"Image: Ono S et al. Cureus 2026;18(10):e118811, Figure 1A","url":"https://doi.org/10.7759/cureus.118811","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Yazarların özgün görüntü paneli kırpıldı. Etiketler, iğne izi ve LA alanı BlokNavi'nin eğitim katmanıdır.","The authors' original-image panel was cropped. Labels, needle trace and LA area are a BlokNavi teaching layer."]}},
    ii: {"img":"usg-ii.jpg","size":[680,321],"box":[0,0,680,321],"title":["İlioinguinal / iliohipogastrik blok · gerçek USG, sinirler görünür","Ilioinguinal / iliohypogastric block · real ultrasound, nerves visible"],"mask":[],
      "lab":[["m",300,78,"DO","EO","Dış oblik kas","External oblique muscle"],["m",238,124,"İO","IO","İç oblik kas","Internal oblique muscle"],["m",180,208,"TA","TA","Transversus abdominis kası","Transversus abdominis muscle"],["n",84,140,"İİS","IIN","İlioinguinal sinir","Ilioinguinal nerve"],["n",142,140,"İHS","IHN","İliohipogastrik sinir","Iliohypogastric nerve"],["o",74,300,"Lateral (SİAS)","Lateral (ASIS)","",""],["o",630,300,"Medial","Medial","",""]],
      "needle":[[610,72],[101,174]],"tip":[95,176],
      "la":{"cx":118,"cy":166,"rx":78,"ry":14,"rot":-9},
      "steps":[["Sonoanatomi","Sonoanatomy","Prob SİAS'ın hemen medialinde, göbeğe doğru eğik. Üç kas tabakası görülür; ilioinguinal (İİS) ve iliohipogastrik (İHS) sinirler iç oblik (İO) ile transversus abdominis (TA) arasındadır.","Probe just medial to the ASIS, angled towards the umbilicus. Three muscle layers are seen; the ilioinguinal (IIN) and iliohypogastric (IHN) nerves lie between internal oblique (IO) and transversus abdominis (TA)."],["İğne yolu","Needle path","Görüntüdeki parlak çizgi medialden laterale ilerletilmiş bir kriyoprobdur; blok iğnesi de aynı düzlem içi yolu izler.","The bright line is a cryoprobe advanced medial to lateral; a block needle follows the same in-plane path."],["Uç konumu","Tip position","Uç İO ile TA arasında, sinirlerin yanındadır. Aynı planda derin sirkumfleks iliak arterin dalı bulunabilir; Doppler ile ayırt et. Barsak TA'nın hemen altındadır.","The tip lies between IO and TA beside the nerves. A branch of the deep circumflex iliac artery may run in the same plane; tell it apart with Doppler. Bowel lies just beneath TA."],["LA yayılımı","LA spread","LA planı mercek gibi açar ve iki siniri çevreler. Yayılım çizimi temsilîdir.","LA opens the plane like a lens and surrounds both nerves. The spread drawing is illustrative."]],
      "src":{"tr":"Görüntü: Chinna-Meyyappan A ve ark. Anaesth Rep 2026;14:e70124, Şekil 1A","en":"Image: Chinna-Meyyappan A et al. Anaesth Rep 2026;14:e70124, Figure 1A","url":"https://doi.org/10.1002/anr3.70124","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Görüntü sinir bloğu değil, aynı sinirlere yapılan kriyonöroliz işlemindendir (sol taraf). Yazarların yazı ve okları silinip çevre dokuyla dolduruldu, görüntü kırpılıp büyütüldü. Etiketler yazarların işaretlerinden aktarıldı; LA yayılımı BlokNavi'nin eğitim katmanıdır.","The image is from cryoneurolysis of the same nerves, not a nerve block (left side). The authors' text and arrows were removed and filled from surrounding tissue, and the image cropped and enlarged. Labels follow the authors' marks; LA spread is a BlokNavi teaching layer."]}},
    mtapa: {"img":"usg-mtapa.jpg","size":[673,410],"box":[0,0,673,410],"title":["M-TAPA (perikondriyal) · gerçek USG","M-TAPA (perichondrial) · real ultrasound"],"mask":[],
      "lab":[["b",225,205,"10. KK","10th CC","10. kostal kıkırdak","10th costal cartilage"],["m",610,172,"DO","EO","Dış oblik kas","External oblique muscle"],["m",560,224,"İO","IO","İç oblik kas","Internal oblique muscle"],["m",520,292,"TA","TA","Transversus abdominis kası","Transversus abdominis muscle"],["o",48,388,"Kranial","Cranial","",""],["o",622,388,"Kaudal","Caudal","",""]],
      "needle":[[620,0],[314,279]],"tip":[311,282],
      "la":{"cx":318,"cy":284,"rx":78,"ry":10,"rot":-4},
      "steps":[["Sonoanatomi","Sonoanatomy","Prob kosta kenarında sagital durur. Solda koyu oval yapı 10. kostal kıkırdaktır (KK). Sağda üç karın kası üst üste dizilir: dış oblik (DO), iç oblik (İO), transversus abdominis (TA). TA kıkırdağın altına doğru devam eder.","The probe lies sagittal on the costal margin. The dark oval on the left is the 10th costal cartilage (CC). On the right the three abdominal muscles are stacked: external oblique (EO), internal oblique (IO), transversus abdominis (TA). TA continues beneath the cartilage."],["İğne yolu","Needle path","İz yazarların okuna göre çizilmiştir: kaudalden kraniyale, düzlem içi, kıkırdağın alt kenarının derinine yönelir.","The trace follows the authors' arrow: caudal to cranial, in plane, aimed deep to the lower border of the cartilage."],["Uç konumu","Tip position","Uç kıkırdağın alt yüzü ile TA arasındadır. Kıkırdağın içine girme; TA'yı geçmek periton ve karaciğere yaklaşmak demektir.","The tip lies between the undersurface of the cartilage and TA. Do not enter the cartilage; crossing TA brings the needle towards peritoneum and liver."],["LA yayılımı","LA spread","LA kıkırdağın altında yassı bir tabaka oluşturur ve TA'yı derine iter. Yayılım çizimi temsilîdir.","LA forms a flat layer beneath the cartilage and pushes TA deeper. The spread drawing is illustrative."]],
      "src":{"tr":"Görüntü: Baytar Ç ve ark. Obes Surg 2025;35(7):2461–2470, Şekil 1","en":"Image: Baytar Ç et al. Obes Surg 2025;35(7):2461–2470, Figure 1","url":"https://doi.org/10.1007/s11695-025-07908-3","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Yazarların oku ve yazıları silinip çevre dokuyla dolduruldu, görüntü kırpılıp hafif büyütüldü. Kas ve kıkırdak etiketleri ile iğne izi yazarların işaretlerinden aktarıldı; yön yazıları ve LA yayılımı BlokNavi'nin eğitim katmanıdır.","The authors' arrow and text were removed and filled from surrounding tissue; the image was cropped and slightly enlarged. Muscle and cartilage labels and the needle trace were transferred from the authors' marks; orientation text and LA spread are BlokNavi's teaching layer."]}},
    eoi: {"img":"usg-eoi.jpg","size":[660,360],"box":[0,0,660,360],"title":["EOI bloğu · gerçek USG, iğne ve LA görünür","EOI block · real ultrasound, needle and LA visible"],"mask":[],
      "lab":[["m",120,112,"DO","EO","Dış oblik kas","External oblique muscle"],["b",130,250,"Kaburga","Rib","Kaburga ve gölgesi","Rib with shadow"],["m",34,290,"İKK","ICM","İnterkostal kaslar","Intercostal muscles"],["o",48,340,"Kranial","Cranial","",""],["o",612,340,"Kaudal","Caudal","",""]],
      "needle":[[655,74],[205,191]],"tip":[198,193],
      "la":{"cx":215,"cy":160,"rx":62,"ry":24,"rot":4},
      "steps":[["Sonoanatomi","Sonoanatomy","Prob 6. kaburga üzerinde parasagitaldir. Yüzeyden derine: cilt altı doku, dış oblik (DO), kaburga (parlak kenar, altında gölge) ve yanında interkostal kaslar (İKK). Plevra interkostal kasların hemen derinindedir.","The probe is parasagittal over the 6th rib. From superficial to deep: subcutaneous tissue, external oblique (EO), rib (bright border with shadow) and intercostal muscles (ICM) beside it. Pleura lies just deep to the intercostals."],["İğne yolu","Needle path","Parlak eğik çizgi gerçek iğnedir ve bu karede kaudal taraftan girer. Makale metni sefalokaudal yön yazar; superomedialden inferolaterale giriş de yaygındır.","The bright oblique line is the real needle and in this frame it enters from the caudal side. The article text describes a cephalocaudal direction; a superomedial-to-inferolateral entry is also common."],["Uç konumu","Tip position","Uç DO'nun derininde, kaburganın üstündedir. Kaburgayı derin sınır olarak kullan: uç kaburga üzerinde kaldıkça plevradan korunur.","The tip is deep to EO and over the rib. Use the rib as a backstop: while the tip stays over the rib, the pleura is protected."],["LA yayılımı","LA spread","Koyu cep gerçek LA'dır; DO'yu kaburgadan kaldırır. Yeşil alan bu cebi yaklaşık olarak izler.","The dark pocket is real LA lifting EO off the rib. The green area roughly follows this pocket."]],
      "src":{"tr":"Görüntü: Petiz C ve ark. Cureus 2023;15(5):e39139, Şekil 1","en":"Image: Petiz C et al. Cureus 2023;15(5):e39139, Figure 1","url":"https://doi.org/10.7759/cureus.39139","lic":"CC BY 3.0","licUrl":"https://creativecommons.org/licenses/by/3.0/","note":["Yazarların yazıları silinip çevre dokuyla dolduruldu, görüntü kırpıldı. Etiketler ve yönler yazarların işaretlerinden aktarıldı; iğne izi ve LA alanı görüntüdeki iğne ile cebin üzerine çizildi.","The authors' text was removed and filled from surrounding tissue; the image was cropped. Labels and orientation were transferred from the authors' marks; the needle trace and LA area were drawn over the visible needle and pocket."]}},
    tlip: {"img":"usg-tlip.jpg","size":[699,383],"box":[0,0,699,383],"title":["TLIP bloğu · gerçek USG, L4 düzeyi, iğne görünür","TLIP block · real ultrasound, L4 level, needle visible"],"mask":[],
      "lab":[["m",130,232,"MF","MF","Multifidus kası","Multifidus muscle"],["m",430,215,"LG","LG","Longissimus kası","Longissimus muscle"],["o",48,362,"Medial","Medial","",""],["o",648,362,"Lateral","Lateral","",""]],
      "needle":[[665,76],[252,179]],"tip":[245,181],
      "la":{"cx":205,"cy":203,"rx":88,"ry":11,"rot":42},
      "steps":[["Sonoanatomi","Sonoanatomy","Prob bel düzeyinde, orta hattın hemen lateralinde transversdir. Solda (medial) multifidus (MF), sağda longissimus (LG) görülür. Aralarındaki eğik fasya çizgisi klasik TLIP hedefidir.","The probe is transverse at lumbar level just lateral to the midline. Multifidus (MF) lies on the left (medial) and longissimus (LG) on the right. The oblique fascial line between them is the classic TLIP target."],["İğne yolu","Needle path","Parlak eğik çizgi gerçek iğnedir: lateralden mediale, düzlem içi ve sığ açıyla longissimusun içinden ilerler.","The bright oblique line is the real needle: lateral to medial, in plane and at a shallow angle through longissimus."],["Uç konumu","Tip position","Bu karede uç fasyaya yaklaşmaktadır; hedef multifidusu saran parlak çizgidir. Uç transvers çıkıntıların arasından derine kaymamalıdır.","In this frame the tip is approaching the fascia; the target is the bright line around multifidus. Do not let the tip slip deep between the transverse processes."],["LA yayılımı","LA spread","LA iki kası fasya boyunca ayırmalıdır. Modifiye (lateral) TLIP'te aynı yayılım longissimus ile iliokostalis arasında aranır. Yayılım çizimi temsilîdir.","LA should separate the two muscles along the fascia. In the modified (lateral) TLIP the same spread is sought between longissimus and iliocostalis. The spread drawing is illustrative."]],
      "src":{"tr":"Görüntü: Tanimoto S ve ark. Cureus 2026;18(1):e102532, Şekil 3","en":"Image: Tanimoto S et al. Cureus 2026;18(1):e102532, Figure 3","url":"https://doi.org/10.7759/cureus.102532","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Yazarların çizgileri, üçgenleri ve yazısı silinip çevre dokuyla dolduruldu, görüntü kırpıldı. MF etiketi yazarların işaretinden aktarıldı; LG etiketi, yön yazıları, iğne izi ve LA yayılımı BlokNavi'nin eğitim katmanıdır.","The authors' outline, triangles and text were removed and filled from surrounding tissue; the image was cropped. The MF label was transferred from the authors' mark; the LG label, orientation text, needle trace and LA spread are BlokNavi's teaching layer."]}},
    tfpb: {"img":"usg-tfpb.jpg","size":[654,498],"box":[0,0,654,498],"title":["Transversalis fasya plan bloğu · gerçek USG","Transversalis fascia plane block · real ultrasound"],"mask":[],
      "lab":[["m",110,145,"DO","EO","Dış oblik kas","External oblique muscle"],["m",110,232,"İO","IO","İç oblik kas","Internal oblique muscle"],["m",250,280,"TA","TA","Transversus abdominis kası","Transversus abdominis muscle"],["o",48,476,"Anterior","Anterior","",""],["o",600,476,"Posterior","Posterior","",""]],
      "needle":[[0,0],[534,255]],"tip":[540,258],
      "la":{"cx":528,"cy":259,"rx":72,"ry":11,"rot":-18},
      "steps":[["Sonoanatomi","Sonoanatomy","Prob iliak krestin hemen üstünde transversdir. Üç kas arkaya doğru incelir: dış oblik (DO), iç oblik (İO), transversus abdominis (TA). TA'nın kuyruk gibi sivrilen arka ucu ana işarettir.","The probe is transverse just above the iliac crest. The three muscles taper posteriorly: external oblique (EO), internal oblique (IO), transversus abdominis (TA). The tail-like posterior end of TA is the key landmark."],["İğne yolu","Needle path","İz yazarların okuna göre çizilmiştir: önden arkaya, düzlem içi; TA'nın arka ucunu hedefler.","The trace follows the authors' arrow: anterior to posterior, in plane, aimed at the posterior end of TA."],["Uç konumu","Tip position","Uç TA'nın derin fasyasını geçince durur; transversalis fasya ile TA arasındadır. Daha derini retroperitoneal yağ ve peritondur.","Stop once the tip crosses the deep fascia of TA; it lies between transversalis fascia and TA. Retroperitoneal fat and peritoneum lie deeper."],["LA yayılımı","LA spread","LA TA'nın ucunun derininde toplanır ve kuadratus lumborumun ön kenarına doğru yayılır. İliohipogastrik ve ilioinguinal sinirler TAP'a girmeden önce buradadır. Yayılım çizimi temsilîdir.","LA collects deep to the tail of TA and spreads towards the anterior border of quadratus lumborum. The iliohypogastric and ilioinguinal nerves lie here before entering the TAP. The spread drawing is illustrative."]],
      "src":{"tr":"Görüntü: Bilgin S ve ark. BMC Anesthesiol 2023;23:246, Şekil 1A","en":"Image: Bilgin S et al. BMC Anesthesiol 2023;23:246, Figure 1A","url":"https://doi.org/10.1186/s12871-023-02206-w","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Yazarların oku ve yazıları silinip çevre dokuyla dolduruldu; sol üstteki kas dokusunun küçük bölümleri bu nedenle komşu dokunun kopyasıdır. Görüntü kırpılıp büyütüldü. Kas etiketleri ve iğne izi yazarların işaretlerinden aktarıldı; yön yazıları ve LA yayılımı BlokNavi'nin eğitim katmanıdır.","The authors' arrow and text were removed and filled from surrounding tissue, so small areas of muscle at upper left are copies of adjacent tissue. The image was cropped and enlarged. Muscle labels and the needle trace were transferred from the authors' marks; orientation text and LA spread are BlokNavi's teaching layer."]}},
    itp: {"img":"usg-itp.jpg","size":[673,520],"box":[0,0,673,520],"title":["ITP bloğu (retro-SKTL) · gerçek USG","ITP block (retro-SCTL) · real ultrasound"],"mask":[],
      "lab":[["m",470,125,"ESK","ESM","Erektor spina kası","Erector spinae muscle"],["b",130,262,"TÇ","TP","Üst transvers çıkıntı","Upper transverse process"],["b",628,215,"TÇ","TP","Alt transvers çıkıntı","Lower transverse process"],["o",490,332,"SKTL","SCTL","Superior kostotransvers ligaman","Superior costotransverse ligament"],["o",360,412,"Plevra","Pleura","Plevra çizgisi","Pleural line"],["o",50,498,"Kranial","Cranial","",""],["o",620,498,"Kaudal","Caudal","",""]],
      "needle":[[82,20],[368,275]],"tip":[373,280],
      "la":{"cx":415,"cy":290,"rx":70,"ry":20,"rot":14},
      "steps":[["Sonoanatomi","Sonoanatomy","Parasagital görüntü. İki yanda transvers çıkıntılar (TÇ) ve arkalarındaki gölge, arada erektor spina kasının (ESK) derininde interkostal doku görülür. Superior kostotransvers ligaman (SKTL) üst çıkıntıdan alttaki kaburga boynuna uzanır; altında parlak plevra çizgisi vardır.","Parasagittal view. Transverse processes (TP) with their shadows lie on either side; between them, deep to erector spinae (ESM), is the intertransverse tissue. The superior costotransverse ligament (SCTL) runs from the upper process to the neck of the rib below, with the bright pleural line beneath it."],["İğne yolu","Needle path","İz yazarların çizdiği iğne yoluna göredir: kraniyalden kaudale, düzlem içi, iki transvers çıkıntının arasına.","The trace follows the needle path marked by the authors: cranial to caudal, in plane, into the gap between the two transverse processes."],["Uç konumu","Tip position","Uç SKTL'nin hemen arkasında durur, ligamanı geçmez. Plevra yalnız birkaç milimetre ile 1–2 cm ötededir.","The tip stops just posterior to the SCTL and does not cross it. Pleura is only a few millimetres to 1–2 cm further on."],["LA yayılımı","LA spread","LA ligamanın arkasında intertransvers doku kompleksinde birikir ve buradan değişken ölçüde paravertebral boşluğa, dorsal ve ventral dallara ulaşır. Çizim temsilîdir.","LA collects behind the ligament in the intertransverse tissue complex and from there reaches the paravertebral space and the dorsal and ventral rami to a variable extent. The drawing is illustrative."]],
      "src":{"tr":"Görüntü: Sorrentino T ve ark. Cureus 2026;18(8):e114236, Şekil 1","en":"Image: Sorrentino T et al. Cureus 2026;18(8):e114236, Figure 1","url":"https://doi.org/10.7759/cureus.114236","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Yazarların işaretleri ve yazıları silinip çevre dokuyla dolduruldu, görüntü kırpıldı. Etiketler ve iğne izi yazarların işaretlerinden aktarıldı; LA yayılımı ve adımlar BlokNavi'nin eğitim katmanıdır.","The authors' marks and text were removed and filled from surrounding tissue; the image was cropped. Labels and needle trace were transferred from the authors' marks; LA spread and steps are BlokNavi's teaching layer."]}},
    rib: {"img":"usg-rib.jpg","size":[672,370],"box":[0,0,672,370],"title":["Romboid interkostal blok · gerçek USG, LA görünür","Rhomboid intercostal block · real ultrasound, LA visible"],"mask":[],
      "lab":[["m",430,98,"Trapez","Trapezius","Trapez kası","Trapezius muscle"],["m",400,176,"Romboid majör","Rhomboid major","Romboid majör kası","Rhomboid major muscle"],["m",215,290,"İnterkostal","Intercostal","İnterkostal kaslar","Intercostal muscles"],["b",600,245,"Kaburga","Rib","Kaburga","Rib"],["o",420,330,"Plevra","Pleura","Plevra çizgisi","Pleural line"],["o",50,352,"Kranial","Cranial","",""],["o",620,352,"Kaudal","Caudal","",""]],
      "needle":[[0,60],[146,216]],"tip":[150,220],
      "la":{"cx":200,"cy":227,"rx":115,"ry":14,"rot":-3},
      "steps":[["Sonoanatomi","Sonoanatomy","Skapulanın hemen medialinde oblik sagital görüntü. Yüzeyden derine: trapez, romboid majör, interkostal kaslar ve parlak plevra çizgisi. Sağda kaburga ve gölgesi.","Oblique sagittal view just medial to the scapula. From superficial to deep: trapezius, rhomboid major, intercostal muscles and the bright pleural line. A rib and its shadow lie on the right."],["İğne yolu","Needle path","Özgün karede iğne görünmez; iz BlokNavi'nin gösterimidir: kraniyalden kaudale, düzlem içi, trapez ve romboidin içinden.","No needle is visible in the original frame; the trace is BlokNavi's illustration: cranial to caudal, in plane, through trapezius and rhomboid."],["Uç konumu","Tip position","Uç romboid majörün derin fasyası ile interkostal kasların arasındadır. İnterkostal kası geçmek plevraya yaklaşmak demektir.","The tip lies between the deep fascia of rhomboid major and the intercostals. Crossing the intercostals brings the needle towards pleura."],["LA yayılımı","LA spread","Romboidin altındaki koyu cep gerçek LA birikimidir; renkli alan onun üzerine çizilmiştir. LA bu planda birkaç kaburga boyunca yayılır.","The dark pocket beneath rhomboid is the real LA deposit; the coloured area is drawn over it. LA spreads in this plane across several ribs."]],
      "src":{"tr":"Görüntü: Toda C ve ark. Ochsner J 2021;21(2):214–216, Şekil 2","en":"Image: Toda C et al. Ochsner J 2021;21(2):214–216, Figure 2","url":"https://doi.org/10.31486/toj.20.0020","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Görüntüdeki yazılar silinip çevre dokuyla dolduruldu, görüntü kırpıldı. Yapı adları ve yön yazarların işaretlerinden aktarıldı; iğne izi ve adımlar BlokNavi'nin eğitim katmanıdır.","Text on the image was removed and filled from surrounding tissue; the image was cropped. Structure names and orientation were transferred from the authors' marks; needle trace and steps are BlokNavi's teaching layer."]}},
    spsip: {"img":"usg-spsip.jpg","size":[664,437],"box":[0,0,664,437],"title":["SPSIP bloğu · gerçek USG","SPSIP block · real ultrasound"],"mask":[],
      "lab":[["m",130,168,"Trapez","Trapezius","Trapez kası","Trapezius muscle"],["m",130,217,"Romboid majör","Rhomboid major","Romboid majör kası","Rhomboid major muscle"],["m",545,257,"SPS","SPS","Serratus posterior superior","Serratus posterior superior"],["b",290,318,"3. kaburga","3rd rib","3. kaburga","3rd rib"],["o",120,378,"Plevra","Pleura","Plevra çizgisi","Pleural line"],["o",50,418,"Kranial","Cranial","",""],["o",612,418,"Kaudal","Caudal","",""]],
      "needle":[[623,0],[322,270]],"tip":[318,273],
      "la":{"cx":290,"cy":266,"rx":90,"ry":8,"rot":2},
      "steps":[["Sonoanatomi","Sonoanatomy","Skapulanın üst medial kenarında, 2–3. kaburga düzeyinde görüntü. Yüzeyden derine: trapez, romboid majör, ince serratus posterior superior (SPS), 3. kaburga ve plevra.","View at the upper medial border of the scapula at the 2nd–3rd ribs. From superficial to deep: trapezius, rhomboid major, the thin serratus posterior superior (SPS), the 3rd rib and pleura."],["İğne yolu","Needle path","İz yazarların gösterdiği iğneye göredir: kaudalden kraniyale, düzlem içi, 3. kaburgaya doğru.","The trace follows the needle marked by the authors: caudal to cranial, in plane, towards the 3rd rib."],["Uç konumu","Tip position","Uç kaburgaya dokunur ve SPS'nin derininde kalır. Kaburga plevra için koruyucu zemindir; kaburga aralığına yönelme.","The tip touches the rib and stays deep to SPS. The rib is a backstop protecting the pleura; do not aim between ribs."],["LA yayılımı","LA spread","LA SPS ile kaburga ve interkostal kaslar arasında ince bir tabaka olarak yukarı ve aşağı yayılır. Çizim temsilîdir.","LA spreads up and down as a thin layer between SPS and the ribs and intercostals. The drawing is illustrative."]],
      "src":{"tr":"Görüntü: Altun G ve ark. J Clin Med 2026;15(14):5629, Şekil 1","en":"Image: Altun G et al. J Clin Med 2026;15(14):5629, Figure 1","url":"https://doi.org/10.3390/jcm15145629","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Yazarların işaretleri ve yazıları silinip çevre dokuyla dolduruldu, görüntü kırpıldı. Etiketler ve iğne izi yazarların işaretlerinden aktarıldı; LA yayılımı ve adımlar BlokNavi'nin eğitim katmanıdır.","The authors' marks and text were removed and filled from surrounding tissue; the image was cropped. Labels and needle trace were transferred from the authors' marks; LA spread and steps are BlokNavi's teaching layer."]}},
    icnb: {"img":"usg-icnb.jpg","size":[702,558],"box":[0,0,702,558],"title":["İnterkostal sinir bloğu · gerçek USG, iğne görünür","Intercostal nerve block · real ultrasound, needle visible"],"mask":[],
      "lab":[["b",60,340,"Kaburga","Rib","Üstteki kaburga","Upper rib"],["m",400,285,"İnterkostal","Intercostal","İnterkostal kaslar","Intercostal muscles"],["m",120,120,"Sırt kasları","Back muscles","Yüzeyel sırt kasları","Superficial back muscles"],["o",420,466,"Plevra","Pleura","Plevra çizgisi","Pleural line"],["o",50,538,"Kranial","Cranial","",""],["o",650,538,"Kaudal","Caudal","",""]],
      "needle":[[600,137],[183,324]],"tip":[179,326],
      "la":{"cx":250,"cy":350,"rx":90,"ry":18,"rot":3},
      "steps":[["Sonoanatomi","Sonoanatomy","Kaburgalara dik görüntü. Solda kaburga ve gölgesi, ortada interkostal kaslar, altta parlak plevra çizgisi. İnterkostal damar ve sinir kaburganın alt kenarında, kısmen kemiğin gölgesinde seyreder.","View across the ribs. A rib and its shadow are on the left, the intercostal muscles in the middle and the bright pleural line below. The intercostal vessels and nerve run at the lower border of the rib, partly hidden by its shadow."],["İğne yolu","Needle path","İz gerçek iğnenin üzerindedir: kaudalden kraniyale, düzlem içi, kaburganın alt kenarına.","The trace overlies the real needle: caudal to cranial, in plane, to the lower border of the rib."],["Uç konumu","Tip position","Uç kaburganın alt kenarının hemen altında, iç ve en iç interkostal kaslar arasındadır. Plevra yalnız milimetrelerce uzaktadır; ucu her an gör.","The tip lies just below the lower border of the rib, between the internal and innermost intercostals. Pleura is only millimetres away; keep the tip in view at all times."],["LA yayılımı","LA spread","Doğru planda LA plevrayı derine iter ve kaburganın altında sinir boyunca yayılır. Çizim temsilîdir.","In the right plane LA pushes the pleura deeper and spreads along the nerve beneath the rib. The drawing is illustrative."]],
      "src":{"tr":"Görüntü: Xie N ve ark. Front Med 2026;13:1825123, Şekil 2","en":"Image: Xie N et al. Front Med 2026;13:1825123, Figure 2","url":"https://doi.org/10.3389/fmed.2026.1825123","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Yazarların işaretleri silinip çevre dokuyla dolduruldu, görüntü kırpıldı. Yön özgün karede yazılı değildir; iğnenin kaburganın alt kenarına yönelmesinden çıkarılmıştır. Etiketler yazarların işaretlerine dayanır; yön, LA yayılımı ve adımlar BlokNavi'nin eğitim katmanıdır.","The authors' marks were removed and filled from surrounding tissue; the image was cropped. Orientation is not printed on the original and was inferred from the needle aiming at the lower border of the rib. Labels are based on the authors' marks; orientation, LA spread and steps are BlokNavi's teaching layer."]}},
    rifpb: {"img":"usg-rifpb.jpg","size":[655,573],"box":[0,0,655,573],"title":["Rektointerkostal fasyal plan bloğu · gerçek USG","Recto-intercostal fascial plane block · real ultrasound"],"mask":[],
      "lab":[["m",130,215,"Rektus","Rectus","Rektus abdominis kası","Rectus abdominis muscle"],["b",510,280,"7. KK","7th CC","7. kostal kıkırdak","7th costal cartilage"],["o",50,553,"Kaudal","Caudal","",""],["o",605,553,"Kranial","Cranial","",""]],
      "needle":[[151,30],[424,186]],"tip":[429,189],
      "la":{"cx":475,"cy":178,"rx":95,"ry":10,"rot":2},
      "steps":[["Sonoanatomi","Sonoanatomy","Epigastriumda sagital görüntü. Solda kalın rektus abdominis, sağda kubbe biçimli 7. kostal kıkırdak (KK). Rektus yukarı doğru incelip kıkırdakların önüne uzanır.","Sagittal view in the epigastrium. The thick rectus abdominis is on the left and the dome-shaped 7th costal cartilage (CC) on the right. Rectus thins upwards and extends over the front of the cartilages."],["İğne yolu","Needle path","İz yazarların okuna göredir: kaudalden kraniyale, düzlem içi, rektusun içinden 7. kıkırdağın ön yüzüne.","The trace follows the authors' arrow: caudal to cranial, in plane, through rectus to the anterior surface of the 7th cartilage."],["Uç konumu","Tip position","Uç rektusun derin yüzü ile kıkırdağın arasındadır. Kıkırdağın kaudaline derine inmek periton ve karaciğere yaklaşmak demektir.","The tip lies between the deep surface of rectus and the cartilage. Going deep caudal to the cartilage brings the needle towards peritoneum and liver."],["LA yayılımı","LA spread","LA rektus ile 6–7. kıkırdaklar ve interkostal aralık arasında ince bir tabaka olarak yayılır; ön kutanöz dalları hedefler. Çizim temsilîdir.","LA spreads as a thin layer between rectus and the 6th–7th cartilages and intercostal space, targeting the anterior cutaneous branches. The drawing is illustrative."]],
      "src":{"tr":"Görüntü: Danisan HG ve ark. Surg Endosc 2026;40(7):5760–5768, Şekil 1","en":"Image: Danisan HG et al. Surg Endosc 2026;40(7):5760–5768, Figure 1","url":"https://doi.org/10.1007/s00464-026-12787-5","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Yazarların oku ve yazıları silinip çevre dokuyla dolduruldu, görüntü kırpıldı. Yön özgün karede yazılı değildir; makaledeki kaudalden kraniyale iğne tarifi ile okun yönünden çıkarılmıştır. LA yayılımı ve adımlar BlokNavi'nin eğitim katmanıdır.","The authors' arrow and text were removed and filled from surrounding tissue; the image was cropped. Orientation is not printed on the original and was inferred from the caudal-to-cranial needle described in the article and the arrow's direction. LA spread and steps are BlokNavi's teaching layer."]}},
    scb: {"img":"usg-scb.jpg","size":[702,385],"box":[0,0,702,385],"title":["Supraklaviküler blok · gerçek USG","Supraclavicular block · real ultrasound"],"mask":[],
      "lab":[["n",275,84,"ÜG","UT","Üst gövde ve dalları","Upper trunk and its divisions"],["n",285,140,"OG","MT","Orta gövde","Middle trunk"],["n",300,198,"AG","LT","Alt gövde","Lower trunk"],["v",435,188,"SA","SA","Subklavyen arter","Subclavian artery"],["b",130,215,"1. kaburga","1st rib","1. kaburga","First rib"],["o",600,262,"Plevra","Pleura","Plevra çizgisi","Pleural line"],["m",610,150,"ASK","ASM","Anterior skalen kas","Anterior scalene muscle"],["o",352,236,"Köşe cebi","Corner pocket","Köşe cebi: arter ile 1. kaburga arası","Corner pocket: between artery and first rib"],["o",50,365,"Lateral","Lateral","",""],["o",645,365,"Medial","Medial","",""]],
      "needle":[[0,95],[286,169]],"tip":[291,170],
      "la":{"cx":285,"cy":170,"rx":85,"ry":13,"rot":5},
      "steps":[["Sonoanatomi","Sonoanatomy","Supraklaviküler fossada koronal oblik görüntü. Yuvarlak koyu subklavyen arterin (SA) lateralinde pleksusun üst, orta ve alt gövdeleri üst üste dizilir. Altta 1. kaburga ve gölgesi, arterin altında ve medialinde parlak plevra çizgisi vardır.","Coronal oblique view in the supraclavicular fossa. Lateral to the round dark subclavian artery (SA), the upper, middle and lower trunks of the plexus are stacked. Below lie the first rib with its shadow and, beneath and medial to the artery, the bright pleural line."],["İğne yolu","Needle path","Özgün karede iğne yoktur; iz yazarların intertrunkal tekniğine göre çizildi: lateralden mediale, düzlem içi.","There is no needle in the original frame; the trace was drawn after the authors' intertruncal technique: lateral to medial, in plane."],["Uç konumu","Tip position","Uç orta ve alt gövdeler arasındaki plandadır. Yaygın ikinci hedef \"köşe cebi\"dir: arter, 1. kaburga ve alt gövdenin arası. Ucu hiçbir zaman kaburganın medialine, plevra üzerine geçirme.","The tip lies in the plane between the middle and lower trunks. The other common target is the \"corner pocket\" between artery, first rib and lower trunk. Never let the tip pass medial to the rib over pleura."],["LA yayılımı","LA spread","LA gövdeleri birbirinden ayırarak yayılır. Yazarlar ikinci enjeksiyonu üst ve orta gövdeler arasına yapar. Çizim temsilîdir.","LA spreads by separating the trunks from each other. The authors give a second injection between the upper and middle trunks. The drawing is illustrative."]],
      "src":{"tr":"Görüntü: Luo Q ve ark. Trials 2022;23:295, Şekil 3","en":"Image: Luo Q et al. Trials 2022;23:295, Figure 3","url":"https://doi.org/10.1186/s13063-022-06260-6","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Şeklin yazısız paneli (A) kırpılarak kullanıldı. Yapı adları yazarların işaretli panelinden (B) aktarıldı; köşe cebi etiketi, iğne izi, LA yayılımı ve adımlar BlokNavi'nin eğitim katmanıdır.","The unannotated panel (A) was cropped and used. Structure names were transferred from the authors' labelled panel (B); the corner pocket label, needle trace, LA spread and steps are BlokNavi's teaching layer."]}},
    icb: {"img":"usg-icb.jpg","size":[656,675],"box":[0,0,656,675],"title":["İnfraklaviküler blok · gerçek USG","Infraclavicular block · real ultrasound"],"mask":[],
      "lab":[["m",190,90,"P. majör","P. major","Pektoralis majör kası","Pectoralis major muscle"],["m",190,255,"P. minör","P. minor","Pektoralis minör kası","Pectoralis minor muscle"],["v",499,476,"AA","AA","Aksiller arter","Axillary artery"],["v",313,517,"AV","AV","Aksiller ven","Axillary vein"],["n",596,471,"LK","LC","Lateral kord","Lateral cord"],["n",423,443,"MK","MC","Medial kord","Medial cord"],["n",499,585,"PK","PC","Posterior kord","Posterior cord"],["o",50,655,"Kaudal","Caudal","",""],["o",604,655,"Kranial","Cranial","",""]],
      "needle":[[648,330],[529,531]],"tip":[526,536],
      "la":{"cx":495,"cy":546,"rx":95,"ry":24,"rot":0},
      "steps":[["Sonoanatomi","Sonoanatomy","Klavikulanın altında parasagital görüntü; bu karede kraniyal SAĞDADIR. Üstte pektoralis majör ve minör, altında büyük koyu aksiller ven (AV) ve onun kraniyalinde daha küçük aksiller arter (AA) görülür. Kordlar arterin çevresindedir: lateral kraniyalde, medial ven tarafında, posterior arterin derininde.","Parasagittal view below the clavicle; cranial is on the RIGHT in this frame. Pectoralis major and minor lie on top; beneath them are the large dark axillary vein (AV) and, cranial to it, the smaller axillary artery (AA). The cords surround the artery: lateral cranially, medial on the side of the vein, posterior deep to the artery."],["İğne yolu","Needle path","Özgün karede iğne yoktur; iz BlokNavi'nin gösterimidir: kraniyalden kaudale, düzlem içi, arter ile lateral kord arasından derine.","There is no needle in the original frame; the trace is BlokNavi's illustration: cranial to caudal, in plane, passing deep between the artery and the lateral cord."],["Uç konumu","Tip position","Uç arterin hemen arkasında, posterior korda komşudur. Derinde plevra vardır; ucu görmeden ilerleme.","The tip lies just behind the artery next to the posterior cord. Pleura lies deeper; do not advance without seeing the tip."],["LA yayılımı","LA spread","LA arterin arkasından iki yana U biçiminde yayılarak üç kordu sarmalıdır. Çizim temsilîdir.","LA should spread from behind the artery to both sides in a U shape and surround all three cords. The drawing is illustrative."]],
      "src":{"tr":"Görüntü: Petrov PP ve ark. J Clin Med 2026;15(17):6892, Şekil 2","en":"Image: Petrov PP et al. J Clin Med 2026;15(17):6892, Figure 2","url":"https://doi.org/10.3390/jcm15176892","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Şeklin yazısız paneli (A) kırpılarak kullanıldı. Yapı adları ve yön yazarların işaretli panelinden (B) aktarıldı; iğne izi, LA yayılımı ve adımlar BlokNavi'nin eğitim katmanıdır.","The unannotated panel (A) was cropped and used. Structure names and orientation were transferred from the authors' labelled panel (B); needle trace, LA spread and steps are BlokNavi's teaching layer."]}},
    axb: {"img":"usg-axb.jpg","size":[684,540],"box":[0,0,684,540],"title":["Aksiller blok · gerçek USG, iğne görünür","Axillary block · real ultrasound, needle visible"],"mask":[],
      "lab":[["v",343,185,"AA","AA","Aksiller arter","Axillary artery"],["n",328,100,"M","M","Median sinir","Median nerve"],["n",474,128,"U","U","Ulnar sinir","Ulnar nerve"],["n",424,200,"R","R","Radiyal sinir","Radial nerve"],["n",196,304,"MK","MC","Muskulokutan sinir","Musculocutaneous nerve"],["m",190,78,"Biseps","Biceps","Biseps kası","Biceps muscle"],["m",82,340,"KB","CB","Korakobrakiyal kas","Coracobrachialis muscle"],["o",600,168,"Konjoint tendon","Conjoint tendon","Konjoint tendon","Conjoint tendon"],["b",150,505,"Humerus","Humerus","Humerus","Humerus"],["o",632,522,"Medial","Medial","",""],["o",42,450,"Lateral","Lateral","",""]],
      "needle":[[0,92],[182,236]],"tip":[186,239],
      "la":{"cx":165,"cy":262,"rx":90,"ry":20,"rot":8},
      "steps":[["Sonoanatomi","Sonoanatomy","Aksillada enine görüntü. Aksiller arterin (AA) çevresinde median sinir üstte, ulnar sinir medialde, radiyal sinir arterin derin-medialindedir. Muskulokutan sinir ayrıdır: biseps ile korakobrakiyal arasında, arterin lateralinde. Derinde humerus.","Transverse view in the axilla. Around the axillary artery (AA), the median nerve is superficial, the ulnar nerve medial and the radial nerve deep-medial to the artery. The musculocutaneous nerve is separate: lateral to the artery between biceps and coracobrachialis. Humerus lies deep."],["İğne yolu","Needle path","İz gerçek iğnenin üzerindedir: lateralden mediale, düzlem içi, bisepsin içinden.","The trace overlies the real needle: lateral to medial, in plane, through biceps."],["Uç konumu","Tip position","Bu karede uç muskulokutan sinirin yanındadır. Sonra iğne geri çekilip yeniden yönlendirilir ve arter çevresindeki üç sinir ayrı ayrı hedeflenir.","In this frame the tip is beside the musculocutaneous nerve. The needle is then withdrawn and redirected to target the three nerves around the artery one by one."],["LA yayılımı","LA spread","Sinirin üstündeki koyu cep gerçek LA birikimidir; renkli alan onun üzerine çizilmiştir. Her sinirin çevresinde benzer bir halka amaçlanır.","The dark pocket above the nerve is the real LA deposit; the coloured area is drawn over it. Aim for a similar ring around each nerve."]],
      "src":{"tr":"Görüntü: Satapathy AR, Coventry DM. Anesthesiol Res Pract 2011;2011:173796, Şekil 2","en":"Image: Satapathy AR, Coventry DM. Anesthesiol Res Pract 2011;2011:173796, Figure 2","url":"https://doi.org/10.1155/2011/173796","lic":"CC BY 3.0","licUrl":"https://creativecommons.org/licenses/by/3.0/","note":["Görüntüdeki yazılar silinip çevre dokuyla dolduruldu, görüntü kırpılıp büyütüldü. Arter, sinir, LA ve humerus adları yazarların işaretlerinden aktarıldı; biseps, korakobrakiyal, konjoint tendon ve yön etiketleri BlokNavi'nin yorumudur. Adımlar BlokNavi'nin eğitim katmanıdır.","Text on the image was removed and filled from surrounding tissue; the image was cropped and enlarged. Artery, nerve, LA and humerus names were transferred from the authors' marks; biceps, coracobrachialis, conjoint tendon and orientation labels are BlokNavi's interpretation. Steps are BlokNavi's teaching layer."]}},
    ssn: {"img":"usg-ssn.jpg","size":[665,504],"box":[0,0,665,504],"title":["Suprascapular sinir bloğu (posterior) · gerçek USG, LA görünür","Suprascapular nerve block (posterior) · real ultrasound, LA visible"],"mask":[],
      "lab":[["m",390,92,"Trapez","Trapezius","Trapez kası","Trapezius muscle"],["m",250,255,"Supraspinatus","Supraspinatus","Supraspinatus kası","Supraspinatus muscle"],["b",120,385,"Skapula","Scapula","Skapula, fossa tabanı","Scapula, floor of the fossa"],["n",395,402,"SSS","SSN","Suprascapular sinir","Suprascapular nerve"],["o",45,484,"Medial","Medial","",""],["o",615,484,"Lateral","Lateral","",""]],
      "needle":[[0,120],[384,347]],"tip":[390,350],
      "la":{"cx":535,"cy":325,"rx":115,"ry":26,"rot":0},
      "steps":[["Sonoanatomi","Sonoanatomy","Spina skapulanın üzerinde koronal görüntü. Üstte trapez, altında supraspinatus; derinde mediale doğru yükselen parlak çizgi skapuladır. Suprascapular sinir (SSS) ve arter fossa tabanında, supraspinatusun altındadır.","Coronal view above the scapular spine. Trapezius lies on top with supraspinatus beneath; the deep bright line rising medially is the scapula. The suprascapular nerve (SSN) and artery lie on the floor of the fossa beneath supraspinatus."],["İğne yolu","Needle path","Yazarlar iğneyi medialden laterale, düzlem içi ilerletmiştir. Bu karede yalnız parlak uç seçilir; gövdenin izi temsilîdir.","The authors advanced the needle medial to lateral, in plane. Only the bright tip is visible in this frame; the shaft trace is illustrative."],["Uç konumu","Tip position","Uç supraspinatusun derin fasyasının altında, sinirin hemen üzerindedir. Çentiğin içine ve önüne ilerleme: önde toraks ve plevra vardır.","The tip is beneath the deep fascia of supraspinatus just above the nerve. Do not advance into or through the notch: thorax and pleura lie in front."],["LA yayılımı","LA spread","Ucun lateralindeki koyu alan gerçek LA birikimidir; renkli alan onun üzerine çizilmiştir. LA fossa tabanında kas ile kemik arasında yayılır.","The dark area lateral to the tip is the real LA deposit; the coloured area is drawn over it. LA spreads along the floor of the fossa between muscle and bone."]],
      "src":{"tr":"Görüntü: Toubasi A ve ark. Cureus 2023;15(11):e49670, Şekil 1","en":"Image: Toubasi A et al. Cureus 2023;15(11):e49670, Figure 1","url":"https://doi.org/10.7759/cureus.49670","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Yazarların oku ve yazıları silinip çevre dokuyla dolduruldu, görüntü kırpıldı. Yön özgün karede yazılı değildir; makaledeki medialden laterale iğne tarifi ve skapulanın eğiminden çıkarılmıştır. Skapula ve yön etiketleri, iğne gövdesi ve adımlar BlokNavi'nin eğitim katmanıdır.","The authors' arrow and text were removed and filled from surrounding tissue; the image was cropped. Orientation is not printed on the original and was inferred from the medial-to-lateral needle described in the article and the slope of the scapula. Scapula and orientation labels, needle shaft and steps are BlokNavi's teaching layer."]}},
    saphen: {"img":"usg-saphen.jpg","size":[675,504],"box":[0,0,675,504],"title":["Safen sinir bloğu · gerçek USG","Saphenous nerve block · real ultrasound"],"mask":[],
      "lab":[["m",470,325,"Sartorius","Sartorius","Sartorius kası","Sartorius muscle"],["m",110,425,"VM","VM","Vastus medialis","Vastus medialis"],["v",405,450,"FA","FA","Femoral arter","Femoral artery"],["n",318,432,"SS","SN","Safen sinir","Saphenous nerve"],["o",48,24,"Lateral","Lateral","",""],["o",628,24,"Medial","Medial","",""]],
      "needle":[[0,153],[304,383]],"tip":[308,386],
      "la":{"cx":325,"cy":400,"rx":62,"ry":15,"rot":8},
      "steps":[["Sonoanatomi","Sonoanatomy","Uyluk medialinde enine görüntü. Üstte kayık biçimli sartorius, lateralde vastus medialis (VM), sartoriusun altında yuvarlak koyu femoral arter (FA) vardır. Safen sinir (SS) arterin lateralinde, sartoriusun altındaki parlak dokudadır.","Transverse view of the medial thigh. The boat-shaped sartorius lies on top, vastus medialis (VM) laterally, and the round dark femoral artery (FA) beneath sartorius. The saphenous nerve (SN) lies lateral to the artery in the bright tissue under sartorius."],["İğne yolu","Needle path","İz yazarların çizdiği iğne yönüdür: lateralden mediale, düzlem içi. Özgün karede iğnenin kendisi yoktur.","The trace follows the needle direction drawn by the authors: lateral to medial, in plane. The needle itself is not in the original frame."],["Uç konumu","Tip position","Uç sartoriusun alt fasyasının hemen derininde, arterin lateralindedir. Arteri ve ucu birlikte gör.","The tip lies just deep to the lower fascia of sartorius, lateral to the artery. Keep artery and tip in view together."],["LA yayılımı","LA spread","LA sartoriusun altında siniri sarar ve kası arterden kaldırır. Çizim temsilîdir.","LA surrounds the nerve beneath sartorius and lifts the muscle off the artery. The drawing is illustrative."]],
      "src":{"tr":"Görüntü: Siddiqui N ve ark. Cureus 2025;17(6):e86492, Şekil 1","en":"Image: Siddiqui N et al. Cureus 2025;17(6):e86492, Figure 1","url":"https://doi.org/10.7759/cureus.86492","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Görüntü uyluk ortasında, adduktör kanal düzeyinde alınmıştır; distal uyluk safen bloğunda prob birkaç santimetre daha aşağıdadır ve arter derinleşir. Yazılar ve oklar silinip çevre dokuyla dolduruldu, görüntü kırpıldı. Yapı adları, yön ve iğne doğrultusu yazarların işaretlerinden aktarıldı; LA yayılımı ve adımlar BlokNavi'nin eğitim katmanıdır.","The image was taken at mid-thigh, at adductor canal level; for the distal thigh saphenous block the probe sits a few centimetres lower and the artery runs deeper. Text and arrows were removed and filled from surrounding tissue; the image was cropped. Structure names, orientation and needle direction were transferred from the authors' marks; LA spread and steps are BlokNavi's teaching layer."]}},
    ipack: {"img":"usg-ipack.jpg","size":[641,756],"box":[0,0,641,756],"title":["iPACK bloğu · gerçek USG, iğne ve LA görünür","iPACK block · real ultrasound, needle and LA visible"],"mask":[],
      "lab":[["v",335,466,"PA","PA","Popliteal arter","Popliteal artery"],["v",434,606,"PV","PV","Popliteal ven","Popliteal vein"],["b",80,690,"Femur","Femur","Femur, arka yüz","Femur, posterior surface"],["o",50,26,"Lateral","Lateral","",""],["o",592,26,"Medial","Medial","",""]],
      "needle":[[0,238],[182,392]],"tip":[186,395],
      "la":{"cx":240,"cy":590,"rx":195,"ry":42,"rot":48},
      "steps":[["Sonoanatomi","Sonoanatomy","Diz arkasında enine görüntü, hasta yüzüstü. Popliteal arter (PA) ortada; bu karede ven (PV) onun derininde görünür. Femur solda derindedir ve arkasında gölge bırakır. Hedef, arter ile femur arasındaki boşluktur.","Transverse view behind the knee, patient prone. The popliteal artery (PA) lies centrally; in this frame the vein (PV) appears deep to it. The femur is deep on the left and casts a shadow. The target is the space between artery and femur."],["İğne yolu","Needle path","İz gerçek iğnenin üzerindedir: düzlem içi, lateralden mediale, femura doğru eğik iner.","The trace overlies the real needle: in plane, lateral to medial, descending obliquely towards the femur."],["Uç konumu","Tip position","Uç arterin yanından geçip femurun hemen arkasındaki boşluğa yönelir. Arterin içinden ya da siniri delerek geçme; tibial ve ortak peroneal sinir yüzeyeldedir.","The tip passes beside the artery towards the space just behind the femur. Do not pass through the artery or a nerve; the tibial and common peroneal nerves are superficial."],["LA yayılımı","LA spread","Renkli alan yazarların işaretlediği gerçek LA birikimini izler: damarlar ile femur arasında, diz kapsülünün arkasında.","The coloured area follows the real LA deposit marked by the authors: between the vessels and the femur, behind the knee capsule."]],
      "src":{"tr":"Görüntü: Isik R ve ark. J Clin Med 2026;15(16):6410, Şekil 2b","en":"Image: Isik R et al. J Clin Med 2026;15(16):6410, Figure 2b","url":"https://doi.org/10.3390/jcm15166410","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Yazılar, oklar ve çizgi silinip çevre dokuyla dolduruldu, görüntü kırpılıp büyütüldü. Damar, femur, iğne ve LA yazarların işaretlerinden aktarıldı. Lateral ve medial etiketleri karede yazılı değildir; makalenin yönteminde iğnenin lateralden mediale ilerletildiği yazdığı için eklendi. Adımlar BlokNavi'nin eğitim katmanıdır.","Text, arrows and outline were removed and filled from surrounding tissue; the image was cropped and enlarged. Vessels, femur, needle and LA were transferred from the authors' marks. The lateral and medial labels are not printed on the original; they were added because the article states that the needle was advanced from lateral to medial. Steps are BlokNavi's teaching layer."]}},
    gnb: {"img":"usg-gnb.jpg","size":[642,817],"box":[0,0,642,817],"title":["Genikülar sinir bloğu (superomedial) · gerçek USG, iğne görünür","Genicular nerve block (superomedial) · real ultrasound, needle visible"],"mask":[],
      "lab":[["v",285,538,"GA","GA","Superomedial genikülar arter","Superomedial genicular artery"],["b",105,560,"Medial kondil","Medial condyle","Femur medial kondili","Medial femoral condyle"],["b",480,790,"Femur","Femur","Femur gövdesine geçiş","Transition to the femoral shaft"],["m",250,215,"VM","VM","Vastus medialis","Vastus medialis"],["o",52,70,"Distal","Distal","",""],["o",580,70,"Proksimal","Proximal","",""]],
      "needle":[[640,249],[395,475]],"tip":[391,479],
      "la":{"cx":225,"cy":415,"rx":140,"ry":36,"rot":33},
      "steps":[["Sonoanatomi","Sonoanatomy","Dizin medialinde uzun eksen görüntü; distal solda. Parlak eğri çizgi femurdur: solda medial kondil kabarır, sağda gövdeye iner. Genikülar arter (GA) kemiğin hemen üzerinde küçük koyu bir noktadır; sinir onun yanındadır ve çoğu zaman görülmez.","Long-axis view of the medial knee; distal is on the left. The bright curved line is the femur: the medial condyle bulges on the left and slopes down to the shaft on the right. The genicular artery (GA) is a small dark spot just above bone; the nerve lies beside it and is often not visible."],["İğne yolu","Needle path","İzin alt bölümü gerçek iğnenin üzerindedir; cilde uzanan kısmı doğrultusu izlenerek çizildi. Proksimalden distale, düzlem içi.","The lower part of the trace overlies the real needle; the part reaching the skin was extended along its line. Proximal to distal, in plane."],["Uç konumu","Tip position","Hedef kemiğin üzeri, arterin yanıdır. Bu karede uç kemiğe ulaşmadan görülür; hafif kemik teması hedeflenir.","The target is on bone beside the artery. In this frame the tip is seen before it reaches bone; aim for gentle bone contact."],["LA yayılımı","LA spread","LA kemiğin üzerinde birikir ve üstteki yumuşak dokuyu kaldırır. Renkli alan, kas ile kemik arasında bu tanıma uyan koyu cebin üzerine çizildi; yazarlar LA'yı bu karede ayrıca işaretlememiştir.","LA collects on the bone surface and lifts the soft tissue above it. The coloured area is drawn over the dark pocket between muscle and bone that fits this description; the authors did not mark LA separately in this frame."]],
      "src":{"tr":"Görüntü: Ramanujam V ve ark. Cureus 2023;15(9):e44550, Şekil 1A","en":"Image: Ramanujam V et al. Cureus 2023;15(9):e44550, Figure 1A","url":"https://doi.org/10.7759/cureus.44550","lic":"CC BY 3.0","licUrl":"https://creativecommons.org/licenses/by/3.0/","note":["Yazılar ve arter işareti silinip çevre dokuyla dolduruldu, görüntü kırpılıp büyütüldü. Arter, kondil, femur, iğne ve yön yazarların işaretlerinden aktarıldı; vastus medialis etiketi bölge anatomisine, LA alanı makaledeki yöntem tarifine (kemik üzerine verilen ilacın yumuşak dokuyu kaldırması) dayanan BlokNavi yorumudur. Adımlar BlokNavi'nin eğitim katmanıdır.","Text and the artery mark were removed and filled from surrounding tissue; the image was cropped and enlarged. Artery, condyle, femur, needle and orientation were transferred from the authors' marks; the vastus medialis label (from regional anatomy) and the LA area (from the article's description of injectate on bone lifting the soft tissue) are BlokNavi's interpretation. Steps are BlokNavi's teaching layer."]}},
    ankle: {"img":"usg-ankle.jpg","size":[678,440],"box":[0,0,678,440],"title":["Ayak bileği bloğu, tibial sinir · gerçek USG, iğne ve LA görünür","Ankle block, tibial nerve · real ultrasound, needle and LA visible"],"mask":[],
      "lab":[["b",150,130,"Tibia","Tibia","Tibia","Tibia"],["v",494,112,"A","A","Posterior tibial arter","Posterior tibial artery"],["v",456,122,"V","V","Posterior tibial venler","Posterior tibial veins"],["v",534,128,"V","V","",""],["n",418,168,"TS","TN","Tibial sinir","Tibial nerve"],["o",48,420,"Anterior","Anterior","",""],["o",624,420,"Posterior","Posterior","",""]],
      "needle":[[674,96],[458,181]],"tip":[453,182],
      "la":{"cx":500,"cy":211,"rx":85,"ry":19,"rot":-6},
      "steps":[["Sonoanatomi","Sonoanatomy","Ayak bileği medialinde enine görüntü; anterior solda. Tibia parlak bir yay ve altında gölge verir. Posterior tibial arter (A) iki venin (V) arasındadır; tibial sinir (TS) bu karede damarların hemen derininde, bal peteği görünümündedir.","Transverse view of the medial ankle; anterior is on the left. The tibia forms a bright arc with a shadow. The posterior tibial artery (A) lies between two veins (V); in this frame the tibial nerve (TN) lies just deep to the vessels with a honeycomb look."],["İğne yolu","Needle path","İz gerçek iğnenin üzerindedir: posteriordan anteriora, düzlem içi, cilde yakın ve yatık.","The trace overlies the real needle: posterior to anterior, in plane, shallow and flat."],["Uç konumu","Tip position","Uç sinirin hemen derininde durur; damarların altından geçmiştir.","The tip rests just deep to the nerve, having passed beneath the vessels."],["LA yayılımı","LA spread","İğnenin altındaki koyu alan yazarların işaretlediği gerçek lidokain birikimidir. Blokta siniri her yandan saran bir halka amaçlanır.","The dark area beneath the needle is the real lidocaine deposit marked by the authors. For a block, aim for a ring around the nerve on all sides."]],
      "src":{"tr":"Görüntü: Iborra Á ve ark. Front Neurol 2023;14:1135379, Şekil 1","en":"Image: Iborra Á et al. Front Neurol 2023;14:1135379, Figure 1","url":"https://doi.org/10.3389/fneur.2023.1135379","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Görüntü tarsal tünel tanısı için yapılan küçük hacimli (0,5 mL) bir enjeksiyona aittir; cerrahi blok değildir. Aynı iğne yolu (posteriordan, düzlem içi) blokta da kullanılır, ama blokta hacim daha büyüktür ve LA siniri çepeçevre sarmalıdır. Görüntü yalnız tibial siniri gösterir; diğer dört sinir İpuçları'nda ve 3B modeldedir. Yazılar ve çizgiler silinip çevre dokuyla dolduruldu, görüntü kırpıldı. Yapı adları ve yön yazarların işaretlerinden aktarıldı; adımlar BlokNavi'nin eğitim katmanıdır.","The image shows a small-volume (0.5 mL) injection for diagnosing tarsal tunnel syndrome, not a surgical block. The same needle path (from posterior, in plane) is used for the block, but the block needs a larger volume that surrounds the nerve. The image shows the tibial nerve only; the other four nerves are covered in Tips and in the 3D model. Text and lines were removed and filled from surrounding tissue; the image was cropped. Structure names and orientation were transferred from the authors' marks; steps are BlokNavi's teaching layer."]}},
    ccb: {"img":"usg-ccb.jpg","size":[662,746],"box":[0,0,662,746],"title":["Kostoklaviküler blok · gerçek USG, LA görünür","Costoclavicular block · real ultrasound, LA visible"],"mask":[],
      "lab":[["m",540,78,"PMaj","PMaj","Pektoralis majör","Pectoralis major"],["m",371,190,"Subklavius","Subclavius","Subklavius kası","Subclavius muscle"],["v",565,437,"AA","AA","Aksiller arter","Axillary artery"],["n",388,415,"LK","LC","Lateral kord","Lateral cord"],["n",205,520,"PK","PC","Posterior kord","Posterior cord"],["n",425,502,"MK","MC","Medial kord","Medial cord"],["m",109,665,"SA","SA","Serratus anterior","Serratus anterior"],["o",590,690,"Plevra","Pleura","",""],["o",48,20,"Lateral","Lateral","",""],["o",612,20,"Medial","Medial","",""]],
      "needle":[[0,262],[280,432]],"tip":[284,435],
      "la":{"cx":312,"cy":450,"rx":78,"ry":46,"rot":14},
      "steps":[["Sonoanatomi","Sonoanatomy","Klavikulanın hemen altında enine görüntü; lateral solda. Pektoralis majör (PMaj) ve altında subklavius görünür. Aksiller arter (AA) sağda yuvarlak ve koyudur. Üç kord arterin lateralinde, subklavius ile serratus anterior (SA) arasında bir arada durur: lateral kord (LK) yüzeyelde, medial kord (MK) artere yakın derinde, posterior kord (PK) en lateraldedir.","Transverse view just below the clavicle; lateral is on the left. Pectoralis major (PMaj) lies above subclavius. The axillary artery (AA) is round and dark on the right. The three cords lie together lateral to the artery, between subclavius and serratus anterior (SA): the lateral cord (LC) is superficial, the medial cord (MC) deeper and close to the artery, and the posterior cord (PC) most lateral."],["İğne yolu","Needle path","Yazarlar iğneyi lateralden mediale, düzlem içi ilerletmiştir. Görüntü enjeksiyondan sonra alındığı için iğne karede yoktur; iz temsilîdir.","The authors advanced the needle in plane from lateral to medial. The image was taken after injection, so the needle is not in the frame; the trace is illustrative."],["Uç konumu","Tip position","Hedef, kord kümesinin ortası, lateral ile posterior kord arasıdır. Arter ve plevra iğnenin ilerisindedir: ucu her an gör.","The target is the middle of the cord cluster, between the lateral and posterior cords. The artery and pleura lie ahead of the needle: keep the tip in view at all times."],["LA yayılımı","LA spread","Renkli alan yazarların işaretlediği gerçek LA birikiminin üzerindedir. LA kordları sarar ve birbirinden ayırır.","The coloured area overlies the real LA deposit marked by the authors. LA surrounds the cords and spreads them apart."]],
      "src":{"tr":"Görüntü: Reeves MT ve ark. Clin Pract Cases Emerg Med 2023;7(4):221, Görüntü 3","en":"Image: Reeves MT et al. Clin Pract Cases Emerg Med 2023;7(4):221, Image 3","url":"https://doi.org/10.5811/cpcem.59091","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Yazılar ve oklar silinip çevre dokuyla dolduruldu, görüntü kırpılıp büyütüldü. Yapı adları, yön ve LA yazarların işaretlerinden aktarıldı; iğne izi yöntem tarifine göre çizildi. Adımlar BlokNavi'nin eğitim katmanıdır.","Text and arrows were removed and filled from surrounding tissue; the image was cropped and enlarged. Structure names, orientation and LA were transferred from the authors' marks; the needle trace was drawn from the described technique. Steps are BlokNavi's teaching layer."]}},
    cpb: {"img":"usg-cpb.jpg","size":[704,407],"box":[0,0,704,407],"title":["Klavipektoral fasyal plan bloğu · gerçek USG, iğne görünür","Clavipectoral fascial plane block · real ultrasound, needle visible"],"mask":[],
      "lab":[["m",215,92,"PMaj","PMaj","Pektoralis majör","Pectoralis major"],["m",165,215,"Subklavius","Subclavius","Subklavius kası","Subclavius muscle"],["b",615,150,"Klavikula","Clavicle","Klavikula ve akustik gölgesi","Clavicle and its acoustic shadow"],["m",175,335,"İK","IC","İnterkostal kaslar","Intercostal muscles"],["o",46,18,"Kaudal","Caudal","",""],["o",654,18,"Kraniyal","Cranial","",""]],
      "needle":[[0,103],[386,187]],"tip":[392,189],
      "la":{"cx":488,"cy":122,"rx":98,"ry":15,"rot":-43},
      "steps":[["Sonoanatomi","Sonoanatomy","Klavikulanın kısa ekseninde görüntü; kaudal solda. Klavikula (sağda) parlak bir yay ve altında siyah gölge verir. Solda üstte pektoralis majör (PMaj), altında subklavius vardır. Klavipektoral fasya bu iki kasın arasından klavikulaya uzanır.","Short-axis view of the clavicle; caudal is on the left. The clavicle (right) forms a bright arc with a black shadow beneath. On the left pectoralis major (PMaj) lies above subclavius. The clavipectoral fascia runs between these two muscles to the clavicle."],["İğne yolu","Needle path","İz gerçek iğnenin üzerindedir: kaudalden kraniyale, düzlem içi, yatık açıyla.","The trace overlies the real needle: caudal to cranial, in plane, at a shallow angle."],["Uç konumu","Tip position","Uç klavipektoral fasyanın altında, klavikulanın periostuna yakındır. Klavikulanın altına ve derine kayma: subklavyen damarlar ve plevra oradadır.","The tip lies beneath the clavipectoral fascia, close to the periosteum of the clavicle. Do not slip below or deep to the clavicle: the subclavian vessels and pleura are there."],["LA yayılımı","LA spread","LA fasya ile periost arasında kemiğin yüzeyi boyunca yayılır. Çizim temsilîdir; bu karede LA görülmez.","LA spreads between fascia and periosteum along the bone surface. The drawing is illustrative; no LA is visible in this frame."]],
      "src":{"tr":"Görüntü: Kukreja P ve ark. Cureus 2020;12(7):e9072, Şekil 3","en":"Image: Kukreja P et al. Cureus 2020;12(7):e9072, Figure 3","url":"https://doi.org/10.7759/cureus.9072","lic":"CC BY 3.0","licUrl":"https://creativecommons.org/licenses/by/3.0/","note":["Oklar ve çizgi silinip çevre dokuyla dolduruldu, görüntü kırpıldı. Kas ve kemik adları aynı makalenin Şekil 2'sinden, yön ise iğnenin kaudalden kraniyale ilerletildiğini yazan yöntem bölümünden aktarıldı. LA yayılımı ve adımlar BlokNavi'nin eğitim katmanıdır.","Arrows and the line were removed and filled from surrounding tissue; the image was cropped. Muscle and bone names were transferred from Figure 2 of the same article, and orientation from the methods, which state that the needle was advanced from caudal to cranial. LA spread and steps are BlokNavi's teaching layer."]}},
    ssna: {"img":"usg-ssna.jpg","size":[702,420],"box":[0,0,702,420],"title":["Anterior suprascapular sinir bloğu · gerçek USG","Anterior suprascapular nerve block · real ultrasound"],"mask":[],
      "lab":[["v",24,214,"SkA","ScA","Subklavyen arter","Subclavian artery"],["n",70,160,"ÜGa","UTa","Üst gövde, anterior bölünme","Upper trunk, anterior division"],["n",212,158,"ÜGp","UTp","Üst gövde, posterior bölünme","Upper trunk, posterior division"],["n",325,135,"SSS","SSN","Suprascapular sinir","Suprascapular nerve"],["o",44,18,"Medial","Medial","",""],["o",656,18,"Lateral","Lateral","",""]],
      "needle":[[640,0],[356,122]],"tip":[352,124],
      "la":{"cx":325,"cy":136,"rx":60,"ry":25,"rot":0},
      "steps":[["Sonoanatomi","Sonoanatomy","Supraklaviküler fossada görüntü; medial solda. Subklavyen arter (SkA) sol kenardadır. Lateraline doğru üst gövdenin anterior (ÜGa) ve posterior (ÜGp) bölünmesi, en lateralde küçük, yuvarlak ve koyu suprascapular sinir (SSS) dizilir. Bu kare sinirin üst gövdeden ayrıldığı düzeydir. Enjeksiyon için siniri laterale, omohyoidin altına girdiği yere kadar izle.","View of the supraclavicular fossa; medial is on the left. The subclavian artery (ScA) is at the left edge. Lateral to it lie the anterior (UTa) and posterior (UTp) divisions of the upper trunk and, most laterally, the small round dark suprascapular nerve (SSN). This frame is at the level where the nerve leaves the upper trunk. For the injection, follow the nerve laterally to where it passes beneath omohyoid."],["İğne yolu","Needle path","Yazarlar iğneyi lateralden mediale, düzlem içi ilerletmiştir. Bu karede iğne yoktur; iz yalnızca yaklaşım yönünü gösterir.","The authors advanced the needle in plane from lateral to medial. There is no needle in this frame; the trace only shows the direction of approach."],["Uç konumu","Tip position","Uç sinirin lateral kenarında durur. Gerçek hedef bu kareden biraz daha lateralde, sinirin omohyoidin altına girdiği yerdir. Daha mediale ilerleme: üst gövdeye yaklaştıkça blok interskalen bloğa benzer.","The tip stops at the lateral edge of the nerve. The actual target is slightly lateral to this frame, where the nerve passes beneath omohyoid. Do not go further medially: the closer to the upper trunk, the more it behaves like an interscalene block."],["LA yayılımı","LA spread","Küçük hacim siniri çepeçevre sarar. Çizim temsilîdir; enjeksiyon omohyoidin altında yapılır.","A small volume surrounds the nerve. The drawing is illustrative; the injection is made beneath omohyoid."]],
      "src":{"tr":"Görüntü: Coşarcan SK ve ark. Cureus 2022;14(11):e31350, Şekil 1","en":"Image: Coşarcan SK et al. Cureus 2022;14(11):e31350, Figure 1","url":"https://doi.org/10.7759/cureus.31350","lic":"CC BY 3.0","licUrl":"https://creativecommons.org/licenses/by/3.0/","note":["Renkli oklar ve yazı silinip çevre dokuyla dolduruldu, görüntü kırpıldı. Arter ve sinir adları yazarların işaretlerinden aktarıldı. Medial ve lateral karede yazılı değildir; subklavyen arterin ve üst gövdenin sinire göre yerinden çıkarıldı. Yazarlar bu karede omohyoidi işaretlememiştir; kas yalnızca yöntem metninde geçer. İğne, LA ve adımlar BlokNavi'nin eğitim katmanıdır.","Coloured arrows and text were removed and filled from surrounding tissue; the image was cropped. Artery and nerve names were transferred from the authors' marks. Medial and lateral are not printed on the original; they were inferred from the position of the subclavian artery and upper trunk relative to the nerve. The authors did not mark omohyoid in this frame; the muscle is mentioned only in the methods. Needle, LA and steps are BlokNavi's teaching layer."]}},
    axn: {"img":"usg-axn.jpg","size":[674,504],"box":[0,0,674,504],"title":["Aksiller sinir bloğu · gerçek USG, iğne ve LA görünür","Axillary nerve block · real ultrasound, needle and LA visible"],"mask":[],
      "lab":[["m",200,130,"Deltoid","Deltoid","Deltoid kası","Deltoid muscle"],["n",418,298,"AS","AN","Aksiller sinir","Axillary nerve"],["v",490,315,"PSHA","PCHA","Posterior sirkumfleks humeral arter","Posterior circumflex humeral artery"],["m",330,392,"TMin","TMin","Teres minör","Teres minor"],["b",400,482,"Humerus","Humerus","Humerus boynu","Neck of the humerus"],["o",46,18,"Kraniyal","Cranial","",""],["o",628,18,"Kaudal","Caudal","",""]],
      "needle":[[36,203],[546,413]],"tip":[551,415],
      "la":{"cx":405,"cy":284,"rx":168,"ry":42,"rot":9},
      "steps":[["Sonoanatomi","Sonoanatomy","Omzun arkasında, humerusa paralel görüntü; kraniyal solda. Üstte kalın deltoid, altta parlak eğri çizgi halinde humerus vardır. Teres minör (TMin) kemiğin üzerinde, enine kesittedir. Aksiller sinir (AS) ve posterior sirkumfleks humeral arter (PSHA) deltoidin altında, yan yana geçer.","View of the posterior shoulder, parallel to the humerus; cranial is on the left. Thick deltoid lies on top and the humerus forms a bright curved line below. Teres minor (TMin) lies on the bone in cross-section. The axillary nerve (AN) and posterior circumflex humeral artery (PCHA) pass side by side beneath deltoid."],["İğne yolu","Needle path","İz gerçek iğnenin üzerindedir: düzlem içi, deltoidin içinden eğik iner.","The trace overlies the real needle: in plane, descending obliquely through deltoid."],["Uç konumu","Tip position","Bu karede uç hedef planı geçmiş, arterin derininde kemiğe yaklaşmıştır; örnek alma. Hedef daha yüzeyeldedir: deltoid ile teres minör arasındaki plan, sinirin hemen kraniyali. Uç sinire ve artere varmadan dur.","In this frame the tip has gone past the target plane and lies deep to the artery, close to bone; do not copy this. The target is more superficial: the plane between deltoid and teres minor, just cranial to the nerve. Stop before the tip reaches the nerve or artery."],["LA yayılımı","LA spread","Renkli alan yazarların işaretlediği gerçek LA birikimini izler: deltoidin altında, sinir ve arterin çevresinde.","The coloured area follows the real LA deposit marked by the authors: beneath deltoid, around the nerve and artery."]],
      "src":{"tr":"Görüntü: Toubasi A ve ark. Cureus 2023;15(11):e49670, Şekil 2","en":"Image: Toubasi A et al. Cureus 2023;15(11):e49670, Figure 2","url":"https://doi.org/10.7759/cureus.49670","lic":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0/","note":["Yazılar ve ok silinip çevre dokuyla dolduruldu, görüntü kırpıldı. Deltoid, sinir, arter, LA ve iğne yazarların işaretlerinden aktarıldı. Teres minör ve humerus karede yazılı değildir; yöntem bölümünde bu pencerede görüldükleri yazar, yerleri anatomiye göre işaretlendi. Kraniyal ve kaudal da yazılı değildir; teres minörün ve sinirin arterin kraniyalinde yer almasından çıkarıldı (Rothe 2020, doi 10.1186/s12871-020-0952-y). Adımlar BlokNavi'nin eğitim katmanıdır.","Text and the arrow were removed and filled from surrounding tissue; the image was cropped. Deltoid, nerve, artery, LA and needle were transferred from the authors' marks. Teres minor and humerus are not printed on the original; the methods state that both are seen in this window, and their positions were marked from anatomy. Cranial and caudal are not printed either; they were inferred from teres minor and the nerve lying cranial to the artery (Rothe 2020, doi 10.1186/s12871-020-0952-y). Steps are BlokNavi's teaching layer."]}}
  };

  /* İpuçları: ilk kez blok yapacak hekim için sırayla bulunacak sonografik işaretler ve adımlar. [tr, en] */
  var TIPS = {
    isb: [
      ['Lineer prob; hasta sırtüstü, baş karşı tarafa hafif dönük. Probu krikoid (C6) hizasında boyuna dik, transvers koy.', 'Linear probe; patient supine, head turned slightly away. Place the probe transverse at the level of the cricoid (C6).'],
      ['Ortada karotis arteri ve iç juguler veni bul; sternokleidomastoid (SKM) yüzeydedir.', 'Find the carotid artery and internal jugular vein; sternocleidomastoid (SCM) is superficial.'],
      ['Probu laterale kaydır: anterior ve orta skalen kaslar arasında üst üste dizilmiş 2–3 yuvarlak hipoekoik yapıyı ("trafik ışığı") bul. Bunlar C5, C6 (ve C7) kökleridir.', 'Slide laterally: between anterior and middle scalene find 2–3 stacked round hypoechoic structures (the "traffic light"). These are the C5, C6 (and C7) roots.'],
      ['Emin değilsen kökleri supraklaviküler fossaya kadar izle (subklavyen arterin lateralindeki sinir kümesi), sonra yeniden yukarı çık.', 'If unsure, trace the roots down to the supraclavicular fossa (the nerve cluster lateral to the subclavian artery), then come back up.'],
      ['Renkli Doppler ile iğne yolundaki damarları (vertebral arter, transvers servikal ve dorsal skapular arter) kontrol et.', 'Use colour Doppler to check for vessels in the needle path (vertebral, transverse cervical, dorsal scapular arteries).'],
      ['İğneyi lateralden düzlem içi, yaklaşık 20–30° sığ açıyla, orta skalen kasın içinden ilerlet; ucu her an gör.', 'Advance the needle in plane from lateral at a shallow angle of about 20–30°, through middle scalene; keep the tip in view.'],
      ['Uç C5 ile C6 kökleri arasında, kök dışında olsun. Aspirasyondan sonra 1–2 mL test dozu ver; sıvı kökleri birbirinden ayırmalı, kas içinde kaybolmamalı.', 'Place the tip between the C5 and C6 roots, outside the roots. After aspiration give a 1–2 mL test dose; fluid should separate the roots, not vanish into muscle.'],
      ['LA\'yı (genellikle 10–15 mL) 3–5 mL\'lik bölümlerle ver. Ağrı, parestezi ya da yüksek direnç varsa dur ve iğneyi geri çek.', 'Give the LA (usually 10–15 mL) in 3–5 mL aliquots. Stop and withdraw if there is pain, paraesthesia or high resistance.'],
      ['Frenik sinir bloğu ve hemidiyafram paralizisi çok sıktır: solunum rezervi düşük hastada blok seçimini yeniden düşün.', 'Phrenic block with hemidiaphragmatic paresis is very common: reconsider the block in patients with poor respiratory reserve.']
    ],
    esp: [
      ['Lineer prob (iri hastada konveks); hasta oturur ya da yan yatar. Probu orta hatta, spinöz çıkıntılar üzerinde parasagital koy.', 'Linear probe (curved in larger patients); patient sitting or lateral. Start parasagittal over the spinous processes.'],
      ['Seviyeyi say: 12. kaburgadan yukarı ya da C7/T1\'den aşağı. Hedef seviyede (ör. T5) dur.', 'Count the level up from the 12th rib or down from C7/T1. Stop at the target level (e.g. T5).'],
      ['Probu yaklaşık 3 cm laterale kaydır: yuvarlak kaburgalar ve plevra kayması görüyorsan fazla laterale gittin. Düz, kare biçimli, altı gölgeli transvers çıkıntıları (TP) bul.', 'Slide about 3 cm laterally: rounded ribs with pleural sliding mean you are too lateral. Find the flat, square transverse processes (TP) with acoustic shadows.'],
      ['TP\'nin üstündeki katmanları tanı: trapez, rhomboid majör ve TP\'ye yapışan erektör spina.', 'Identify the layers above the TP: trapezius, rhomboid major and erector spinae on the TP.'],
      ['İğneyi kraniyalden kaudale düzlem içi, yaklaşık 30–40° açıyla ilerlet ve TP\'nin arka yüzüne dokun. Kemik teması güvenlik sınırıdır.', 'Advance the needle cranial to caudal in plane at about 30–40° and touch the back of the TP. Bone contact is your safety stop.'],
      ['1–2 mL test dozu ver: sıvı erektör spina ile TP arasında kraniokaudal açılıp kası kaldırmalı. Kas içinde bulanık yayılımda ucu hafifçe ayarla.', 'Give a 1–2 mL test dose: fluid should open craniocaudally between erector spinae and the TP and lift the muscle. If it spreads within muscle, adjust the tip slightly.'],
      ['20–30 mL\'yi aspirasyonla, bölerek ver. Bilateral blokta toplam LA dozunu hesapla.', 'Give 20–30 mL in aliquots with aspiration. For bilateral blocks calculate the total LA dose.']
    ],
    tap: [
      ['Lineer prob; hasta sırtüstü. Probu midaksiller hatta, kosta kenarı ile iliak krest arasında transvers koy.', 'Linear probe; patient supine. Place the probe transverse on the mid-axillary line between the costal margin and the iliac crest.'],
      ['Yüzeyden derine üç kası tanı: dış oblik, iç oblik (genellikle en kalın) ve transversus abdominis (ince, koyu). En altta periton ve hareketli barsak görülür.', 'Identify three muscles from superficial to deep: external oblique, internal oblique (usually thickest) and transversus abdominis (thin, dark). Peritoneum and moving bowel lie beneath.'],
      ['Hedef, iç oblik ile transversus abdominis arasındaki parlak fasya çizgisidir.', 'The target is the bright fascial line between internal oblique and transversus abdominis.'],
      ['İğneyi medialden (önden) düzlem içi, yaklaşık 30° açıyla ilerlet; dış ve iç oblik fasyalarını geçerken "pop" hissini fark et.', 'Advance the needle in plane from medial (anterior) at about 30°; feel the "pops" through the external and internal oblique fasciae.'],
      ['1–2 mL hidrodiseksiyon yap: sıvı iki kas arasında mercek gibi açılmalı. Kas içinde bulanık yayılımda derinliği ayarla.', 'Hydrodissect with 1–2 mL: fluid should open as a lens between the two muscles. If it spreads inside muscle, adjust the depth.'],
      ['Taraf başına 15–20 mL ver. Ucu her an gör; periton geçilmemeli. Bilateral blokta toplam dozu hesapla.', 'Give 15–20 mL per side. Keep the tip in view; do not cross the peritoneum. For bilateral blocks calculate the total dose.']
    ],
    acb: [
      ['Lineer prob; uyluk hafif dış rotasyonda. Probu uyluk ortasında transvers koy.', 'Linear probe; thigh slightly externally rotated. Place the probe transverse at mid-thigh.'],
      ['Sartorius kasını bul (yüzeyde, mekik biçimli); altında femoral arteri Doppler ile doğrula.', 'Find sartorius (superficial, boat-shaped) and confirm the femoral artery beneath it with Doppler.'],
      ['Femoral üçgenin tepesini bul: sartoriusun medial kenarının adduktor longusun medial kenarıyla kesiştiği nokta. Adduktor kanal bunun hemen distalindedir.', 'Find the apex of the femoral triangle, where the medial border of sartorius crosses the medial border of adductor longus. The adductor canal starts just distal to it.'],
      ['Safen siniri arterin lateralinde ya da önünde küçük hiperekoik bir yapı olarak ara; görülmese de hedef arterin lateralidir.', 'Look for the saphenous nerve as a small hyperechoic dot lateral or anterior to the artery; even if unseen, the target is lateral to the artery.'],
      ['İğneyi anterolateralden düzlem içi, yaklaşık 30–45° açıyla, vastus medialis üzerinden sartoriusun altına ilerlet.', 'Advance the needle in plane from anterolateral at about 30–45°, over vastus medialis and under sartorius.'],
      ['Uç arterin lateralinde, sartoriusun altındaki fasyanın altında olsun. Aspirasyon ve test dozu sonrası arteri çevreleyen yayılım ara.', 'Put the tip lateral to the artery under the fascia beneath sartorius. After aspiration and a test dose, look for spread around the artery.'],
      ['10–20 mL ver; her enjeksiyondan önce aspirasyon yap.', 'Give 10–20 mL, aspirating before each injection.']
    ],
    fnb: [
      ['Lineer prob; hasta sırtüstü. Probu inguinal kıvrımda, ligamente paralel transvers koy.', 'Linear probe; patient supine. Place the probe transverse in the inguinal crease, parallel to the ligament.'],
      ['Femoral arteri bul (pulsatil, Doppler); medialinde basınca kapanan femoral ven bulunur.', 'Find the femoral artery (pulsatile, Doppler); the compressible femoral vein lies medial to it.'],
      ['Derin femoral arter ayrılıyorsa (iki arter görüyorsan) probu proksimale kaydır; tek arter görülen seviyede çalış.', 'If the deep femoral artery is branching off (two arteries), slide proximally and work where there is a single artery.'],
      ['Arterin 1–2 cm lateralinde, iliopsoasın üzerinde üçgen ya da oval hiperekoik femoral siniri bul; üstünde parlak fasya iliaka çizgisi vardır.', 'Find the triangular or oval hyperechoic femoral nerve 1–2 cm lateral to the artery, on iliopsoas, under the bright fascia iliaca line.'],
      ['İğneyi lateralden düzlem içi, yaklaşık 30° açıyla ilerlet ve fasya iliakayı del ("pop" hissi).', 'Advance the needle in plane from lateral at about 30° and pierce the fascia iliaca (a "pop").'],
      ['Uç sinirin lateral kenarında, fasya iliakanın altında olsun. Test dozu siniri kaldırmalı ya da çevrelemeli.', 'Put the tip at the lateral edge of the nerve, under the fascia iliaca. The test dose should lift or surround the nerve.'],
      ['10–20 mL ver. Kuadriseps güçsüzlüğü olacağını ve düşme riskini hastaya ve ekibe bildir.', 'Give 10–20 mL. Warn the patient and team about quadriceps weakness and fall risk.']
    ],
    fib: [
      ['Lineer prob; hasta sırtüstü. Probu inguinal ligamentin hemen altında transvers koy.', 'Linear probe; patient supine. Place the probe transverse just below the inguinal ligament.'],
      ['Medialde femoral arteri bul; laterale doğru iliakus kasını ve üstündeki parlak fasya iliaka çizgisini izle. Daha lateralde ve yüzeyde sartorius görülür.', 'Find the femoral artery medially; follow iliacus laterally with the bright fascia iliaca line on top. Sartorius lies further lateral and superficial.'],
      ['Hedef, lateral üçte birde fasya iliaka ile iliakus arasıdır; femoral sinire doğrudan yaklaşılmaz.', 'The target is between fascia iliaca and iliacus in the lateral third; the femoral nerve itself is not approached.'],
      ['İğneyi lateralden düzlem içi, yaklaşık 30° açıyla ilerlet; fasya lata ve fasya iliakayı geç (iki "pop").', 'Advance in plane from lateral at about 30°, through fascia lata and fascia iliaca (two "pops").'],
      ['Test dozu fasya iliakayı iliakustan ayırıp mediale ve laterale yaymalı. Kas içinde yayılırsa ucu hafif geri çek.', 'The test dose should separate fascia iliaca from iliacus and spread medially and laterally. If it spreads in muscle, withdraw slightly.'],
      ['Yüksek hacim (30–40 mL) ve düşük konsantrasyon kullan; maksimum dozu kiloya göre hesapla.', 'Use high volume (30–40 mL) and low concentration; calculate the maximum dose for weight.']
    ],
    sifib: [
      ['Lineer prob; hasta sırtüstü. Probu ASİS üzerinde sagital koy, sonra mediale ve hafif kaudale kaydır.', 'Linear probe; patient supine. Place the probe sagittal over the ASIS, then slide medially and slightly caudally.'],
      ['ASİS\'in akustik gölgesini gör; altında iliyak kemik hattı ve üstünde iliakus kası uzanır.', 'See the acoustic shadow of the ASIS; the iliac bone line runs beneath with iliacus on top.'],
      ['"Papyon" işaretini bul: sartorius (kaudalde) ile iç oblik (kraniyalde) kasları iliakusun üzerinde birleşir.', 'Find the "bow tie": sartorius (caudal) and internal oblique (cranial) meet over iliacus.'],
      ['Fasya iliaka üzerinde derin sirkumfleks iliyak arteri Doppler ile ara; hedef seviyeyi gösterir ve iğne yolundan kaçınılır.', 'Look for the deep circumflex iliac artery on the fascia iliaca with Doppler; it marks the level and should be avoided.'],
      ['İğneyi kaudalden kraniyale düzlem içi, yaklaşık 30–45° açıyla ilerlet ve fasya iliakayı del.', 'Advance the needle caudal to cranial in plane at about 30–45° and pierce the fascia iliaca.'],
      ['Test dozu fasya iliakayı iliakustan ayırıp kraniyale, iliyak fossaya doğru açmalı.', 'The test dose should separate fascia iliaca from iliacus and open cranially into the iliac fossa.'],
      ['30–40 mL düşük konsantrasyonlu LA ver; maksimum dozu hesapla.', 'Give 30–40 mL of low-concentration LA; calculate the maximum dose.']
    ],
    peng: [
      ['Konveks prob; hasta sırtüstü. Probu AİİS hizasında transvers koy, sonra pubik ramusa paralel olacak şekilde yaklaşık 45° döndür.', 'Curved probe; patient supine. Place it transverse at the AIIS, then rotate about 45° to lie parallel to the pubic ramus.'],
      ['Lateralde AİİS\'i, medialde iliopubik eminensi (İPE) gör; aralarında iliopsoas kası ve parlak psoas tendonu yer alır. Daha medialde femoral arter pulsatildir.', 'See the AIIS laterally and the iliopubic eminence (IPE) medially, with iliopsoas and the bright psoas tendon between them. The femoral artery pulsates further medially.'],
      ['Hedef, psoas tendonunun altındaki, kemik üzerindeki muskulofasyal plandır.', 'The target is the musculofascial plane beneath the psoas tendon, on bone.'],
      ['İğneyi lateralden mediale düzlem içi ilerlet ve kemiğe dokun. Dik yaklaşım konveks probla ucu kaybettirir; ucu sürekli gör.', 'Advance the needle in plane lateral to medial and touch bone. Steep angles lose the tip with a curved probe; keep it in view.'],
      ['Test dozu psoas tendonunu kemikten kaldırmalı. Femoral arter ve sinire yakınlığa dikkat.', 'The test dose should lift the psoas tendon off the bone. Mind the femoral artery and nerve nearby.'],
      ['15–20 mL ver. Fazla hacim ya da yüzeyel enjeksiyon femoral sinire yayılıp kuadriseps güçsüzlüğü yapabilir.', 'Give 15–20 mL. Larger volumes or superficial injection can reach the femoral nerve and weaken quadriceps.']
    ],
    pop: [
      ['Lineer prob; hasta yan, yüzüstü ya da bacak yükseltilmiş sırtüstü. Probu popliteal kirizde transvers koy.', 'Linear probe; patient lateral, prone or supine with the leg raised. Start transverse at the popliteal crease.'],
      ['En derindeki pulsatil popliteal arteri bul; üstünde popliteal ven. Tibial sinir venin yüzeyelinde hiperekoik yuvarlak yapıdır.', 'Find the deepest pulsatile structure, the popliteal artery, with the popliteal vein above it. The tibial nerve is the round hyperechoic structure superficial to the vein.'],
      ['Ortak peroneal siniri lateralde, biseps femorise yakın bul. İki siniri yukarı izle ve birleştikleri bifurkasyon noktasını belirle (kirizin yaklaşık 5–10 cm üstü).', 'Find the common peroneal nerve laterally near biceps femoris. Trace both nerves up to where they join, the bifurcation (about 5–10 cm above the crease).'],
      ['Sinir silik görünürse probu hafifçe kaudale eğ; anizotropi siniri parlatır.', 'If the nerve looks faint, tilt the probe slightly caudally; anisotropy brightens it.'],
      ['İğneyi lateralden düzlem içi, biseps femoris içinden ilerlet (yatay ya da sığ açı).', 'Advance the needle in plane from lateral through biceps femoris (horizontal or shallow angle).'],
      ['Uç ortak paranöral kılıfın içinde, iki sinirin arasında olsun. Test dozu iki siniri birbirinden ayırmalı; sinir içine enjeksiyon yapma.', 'Put the tip inside the common paraneural sheath, between the two nerves. The test dose should separate the nerves; never inject into a nerve.'],
      ['15–20 mL ver; aspirasyon ve düşük enjeksiyon basıncı kullan.', 'Give 15–20 mL with aspiration and low injection pressure.']
    ],
    pvb: [
      ["Lineer prob (iri hastada konveks); hasta oturur, yan ya da yüzüstü. Antikoagülasyon durumunu kontrol et: derin, bası uygulanamayan bir bloktur.","Linear probe (curved in larger patients); patient sitting, lateral or prone. Check anticoagulation: this is a deep, non-compressible block."],
      ["Seviyeyi say ve probu spinöz çıkıntının yaklaşık 2–3 cm lateraline koy; kaburgaya paralel, transvers oblik tut.","Count the level and place the probe about 2–3 cm lateral to the spinous process, transverse oblique and parallel to the rib."],
      ["Önce kaburga ve transvers çıkıntıyı (gölgeli) gör, sonra probu hafifçe kaudale kaydırarak kaburga gölgesinden çık ve interkostal aralığa gir.","First see the rib and transverse process with their shadow, then slide slightly caudally off the rib shadow into the intercostal space."],
      ["Plevrayı bul: nefesle kayan parlak çizgi. Üstündeki internal interkostal membranı ayırt et; ikisi arasındaki kama paravertebral boşluğun tepesidir.","Find the pleura, the bright line sliding with breathing. Identify the internal intercostal membrane above it; the wedge between them is the apex of the paravertebral space."],
      ["İğneyi lateralden mediale düzlem içi ilerlet. Ucu her an gör; görmüyorsan ilerletme. Transvers çıkıntının altına, foramene doğru derine gitme.","Advance the needle in plane from lateral to medial. Keep the tip in view; if you cannot see it, do not advance. Do not pass deep under the transverse process towards the foramen."],
      ["Membranı geçince dur, aspire et (kan, BOS, hava) ve 1–2 mL test dozu ver: plevra öne doğru itilmeli.","Stop once through the membrane, aspirate (blood, CSF, air) and give a 1–2 mL test dose: the pleura should be pushed anteriorly."],
      ["Tek seviyede 15–20 mL ya da çok seviyede 3–5 mL/seviye ver; bölerek ve aspirasyonla. Toplam dozu hesapla.","Give 15–20 mL at a single level, or 3–5 mL per level for multiple levels, in aliquots with aspiration. Calculate the total dose."],
      ["Sonrasında hipotansiyon, epidural yayılım ve pnömotoraks açısından izle; kuşkuda akciğer USG'si yap.","Afterwards watch for hypotension, epidural spread and pneumothorax; use lung ultrasound if in doubt."]
    ],
    pecs1: [
      ["Lineer prob; hasta sırtüstü, kol yanda ya da abdüksiyonda. Probu klavikulanın altında, orta klaviküler hatta koy.","Linear probe; patient supine, arm at the side or abducted. Place the probe below the clavicle at the mid-clavicular line."],
      ["Aksiller arter ve veni bul; 1. kaburgayı tanı ve kaburgaları sayarak 3. kaburga düzeyine in.","Find the axillary artery and vein; identify the 1st rib and count down to the 3rd rib level."],
      ["Probu hafifçe laterale çevir: üstte kalın pektoralis majör, altında ince pektoralis minör görünür.","Rotate the probe slightly laterally: the thick pectoralis major lies on top, the thinner pectoralis minor beneath."],
      ["İki kas arasındaki parlak fasyayı bul; Doppler ile torakoakromiyal arterin pektoral dalını ara. Lateral pektoral sinir çoğunlukla onun yanındadır.","Find the bright fascia between the muscles; look for the pectoral branch of the thoracoacromial artery with Doppler. The lateral pectoral nerve usually runs beside it."],
      ["İğneyi medialden laterale düzlem içi, sığ açıyla (yaklaşık 30°) pektoralis majörden geçir.","Advance the needle in plane from medial to lateral at a shallow angle (about 30°) through pectoralis major."],
      ["Aspirasyon sonrası 1–2 mL ver: iki kas birbirinden mercek gibi ayrılmalı. Kas içi yayılımda ucu ayarla.","After aspiration give 1–2 mL: the muscles should separate like a lens. If it spreads inside muscle, adjust the tip."],
      ["Yaklaşık 10 mL ver. PECS I tek başına meme cildini uyuşturmaz; kas kaynaklı ağrıyı hedefler.","Give about 10 mL. PECS I alone does not numb the skin of the breast; it targets muscular pain."]
    ],
    pecs2: [
      ["Önce PECS I görüntüsünü elde et: 3. kaburga düzeyinde pektoralis majör ve minör.","Start from the PECS I view: pectoralis major and minor at the 3rd rib level."],
      ["Probu inferolaterale, ön aksiller hatta 3.–4. kaburga üzerine kaydır.","Slide inferolaterally to the 3rd–4th rib at the anterior axillary line."],
      ["Üç kası üst üste gör: pektoralis majör, pektoralis minör ve kaburgaların üzerindeki serratus anterior. Altta plevra kayması görülür.","See three muscles stacked: pectoralis major, pectoralis minor and serratus anterior on the ribs. Pleural sliding lies beneath."],
      ["Doppler ile torakoakromiyal ve lateral torasik arter dallarını kontrol et.","Check for branches of the thoracoacromial and lateral thoracic arteries with Doppler."],
      ["İğneyi medialden laterale düzlem içi ilerlet. Ucu kaburga üzerinde tut; kaburga plevraya karşı güvenlik sınırıdır.","Advance the needle in plane from medial to lateral. Keep the tip over a rib; the rib is your safety stop against the pleura."],
      ["Derin plan (pektoralis minör–serratus arası): 1–2 mL test dozundan sonra yaklaşık 20 mL ver.","Deep plane (between pectoralis minor and serratus): after a 1–2 mL test dose give about 20 mL."],
      ["İğneyi geri çek ve yüzeyel plana (pektoralis majör–minör arası) yaklaşık 10 mL ver.","Withdraw the needle and give about 10 mL in the superficial plane (between pectoralis major and minor)."],
      ["Toplam dozu kiloya göre hesapla. Long torasik sinir tutulabilir; aksiller diseksiyonda sinir monitörizasyonu yapılacaksa cerraha bildir.","Calculate the total dose for weight. The long thoracic nerve may be blocked; tell the surgeon if it will be monitored during axillary dissection."]
    ],
    sap: [
      ["Lineer prob; hasta sırtüstü ya da yan, kol abdüksiyonda. Probu orta aksiller hatta 4.–5. kaburga üzerine koy.","Linear probe; patient supine or lateral, arm abducted. Place the probe over the 4th–5th rib at the mid-axillary line."],
      ["Kaburgaları (gölgeli) ve aralarında kayan plevrayı bul.","Find the ribs with their shadows and the sliding pleura between them."],
      ["Kaburgaların üzerindeki serratus anterioru, onun üzerinde ve arkada latissimus dorsiyi tanı.","Identify serratus anterior on the ribs and latissimus dorsi superficial and posterior to it."],
      ["Doppler ile torakodorsal arteri ara; yüzeyel planda seyreder.","Look for the thoracodorsal artery with Doppler; it runs in the superficial plane."],
      ["Planı seç: yüzeyel (latissimus–serratus arası) ya da derin (serratus–kaburga arası). Derin planda kaburga, iğne için güvenli zemindir.","Choose the plane: superficial (latissimus–serratus) or deep (serratus–rib). In the deep plane the rib is a safe backstop."],
      ["İğneyi düzlem içi, sığ açıyla (yaklaşık 30°) ilerlet ve ucu kaburga üzerinde tut; interkostal aralığa yöneltme.","Advance the needle in plane at a shallow angle (about 30°) and keep the tip over the rib; do not aim into the intercostal space."],
      ["1–2 mL ile planın açıldığını gör, sonra 20–30 mL'yi aspirasyonla bölerek ver.","Confirm with 1–2 mL that the plane opens, then give 20–30 mL in aliquots with aspiration."],
      ["Blok göğüs duvarının ön-yan kısmını kapsar; arka kaburga kırıklarında ve sternumda yetersiz kalabilir.","The block covers the anterolateral chest wall; it may be insufficient for posterior rib fractures and the sternum."]
    ],
    ql1: [
      ["Lineer ya da konveks prob (iri hastada konveks); hasta sırtüstü, blok tarafı kalça altına konan yastıkla yükseltilmiş ya da yan yatar.","Linear or curved probe (curved in larger patients); patient supine with the block side raised on a pillow under the hip, or lateral."],
      ["Probu midaksiller hatta, kosta kenarı ile iliak krest arasında transvers koy ve üç karın kasını bul: dış oblik, iç oblik, transversus abdominis.","Place the probe transverse on the mid-axillary line between the costal margin and the iliac crest and find the three muscles: external oblique, internal oblique, transversus abdominis."],
      ["Probu arkaya kaydır: transversus abdominis incelip aponevroza dönüşür. Hemen arkasında koyu, oval kuadratus lumborum belirir.","Slide posteriorly: transversus abdominis thins into its aponeurosis. The dark, oval quadratus lumborum appears just behind it."],
      ["Derindeki peritonu ve barsak hareketini tanı; üst seviyelerde böbreği de ara.","Recognise the peritoneum and moving bowel deep to it; at higher levels look for the kidney too."],
      ["İğneyi önden arkaya düzlem içi, sığ açıyla QL'nin anterolateral kenarına ilerlet.","Advance the needle in plane from anterior to posterior at a shallow angle to the anterolateral border of QL."],
      ["Aponevrozu geçince dur, aspire et ve 1–2 mL ver: sıvı QL'nin kenarında toplanmalı. Yalnızca iç oblik ile transversus arasında açılıyorsa TAP'tasın, ucu ilerlet.","Stop once through the aponeurosis, aspirate and give 1–2 mL: fluid should collect at the border of QL. If it opens only between internal oblique and transversus you are in the TAP; advance the tip."],
      ["Taraf başına 15–20 mL'yi aspirasyonla, bölerek ver. Bilateral blokta toplam dozu hesapla.","Give 15–20 mL per side in aliquots with aspiration. For bilateral blocks calculate the total dose."]
    ],
    ql2: [
      ["Konveks prob (zayıf hastada lineer); hasta yan yatar ya da blok tarafı yükseltilmiş sırtüstü.","Curved probe (linear in slim patients); patient lateral, or supine with the block side raised."],
      ["Flankta transvers başla; üç karın kasını arkaya izleyerek QL'yi bul.","Start transverse on the flank and follow the three abdominal muscles back to QL."],
      ["QL'nin arkasındaki komşularını tanı: erektör spina ve üstten örten latissimus dorsi.","Identify the neighbours behind QL: erector spinae and the overlying latissimus dorsi."],
      ["QL'nin arka yüzündeki parlak fasyayı bul. Hedef bu fasya ile QL arasıdır.","Find the bright fascia on the posterior surface of QL. The target is between this fascia and QL."],
      ["İğneyi düzlem içi ilerlet. Uç QL'nin arka yüzünde kalmalı; kasın içinden geçip öne ilerletme.","Advance the needle in plane. Keep the tip on the posterior surface of QL; do not pass through the muscle anteriorly."],
      ["1–2 mL hidrodiseksiyon yap: sıvı QL'nin arkasında yassı bir şerit oluşturmalı. Kas içinde dağılıyorsa ucu hafifçe geri çek.","Hydrodissect with 1–2 mL: fluid should form a flat strip behind QL. If it spreads within the muscle, withdraw slightly."],
      ["Taraf başına 15–20 mL'yi aspirasyonla, bölerek ver; toplam dozu hesapla.","Give 15–20 mL per side in aliquots with aspiration; calculate the total dose."]
    ],
    ql3: [
      ["Konveks prob; hasta yan yatar, blok tarafı üstte. Derin bir bloktur: antikoagülasyonu nöroaksiyel bloktaki gibi değerlendir.","Curved probe; patient lateral, block side up. This is a deep block: assess anticoagulation as for a neuraxial block."],
      ["Probu iliak krestin hemen üstünde, flankta transvers koy (yaklaşık L4 düzeyi).","Place the probe transverse on the flank just above the iliac crest (about L4)."],
      ["Yonca işaretini bul: sap transvers çıkıntı; üstte QL, önde psoas majör, arkada erektör spina.","Find the shamrock sign: the stem is the transverse process, with QL on top, psoas major in front and erector spinae behind."],
      ["Böbreğin alt kutbunu ve peritonu tanı; böbrek görünüyorsa probu kaudale kaydır. Doppler ile lomber arter dallarını ara.","Identify the lower pole of the kidney and the peritoneum; if the kidney is in view, slide caudally. Look for lumbar artery branches with Doppler."],
      ["İğneyi posteriordan düzlem içi, QL'nin içinden psoasa doğru ilerlet. Ucu her an gör.","Advance the needle in plane from posterior, through QL towards psoas. Keep the tip in view."],
      ["QL'nin ön fasyasını geçince dur. Kuadriseps seğirmesi ya da parestezi psoas içindeki lomber pleksusa yakınlığı düşündürür: geri çek.","Stop once through the anterior fascia of QL. Quadriceps twitch or paraesthesia suggests you are near the lumbar plexus in psoas: withdraw."],
      ["Aspire et ve 1–2 mL ver: QL ile psoas birbirinden ayrılmalı, psoas derine itilmeli.","Aspirate and give 1–2 mL: QL and psoas should separate, with psoas pushed deeper."],
      ["Taraf başına 15–20 mL'yi bölerek ver. Sonrasında kuadriseps gücünü kontrol et (düşme riski) ve hipotansiyonu izle.","Give 15–20 mL per side in aliquots. Afterwards check quadriceps strength (fall risk) and watch for hypotension."]
    ],
    rsb: [
      ["Lineer prob; hasta sırtüstü. Probu göbeğin hemen üstünde ya da kesi düzeyinde, orta hattın lateraline transvers koy.","Linear probe; patient supine. Place the probe transverse, lateral to the midline, just above the umbilicus or at the incision level."],
      ["Orta hatta linea albayı bul, sonra laterale kayarak mekik biçimli rektus abdominisi gör.","Find the linea alba in the midline, then slide laterally to see the spindle-shaped rectus abdominis."],
      ["Kasın altındaki iki parlak çizgiyi ayırt et: üstteki posterior rektus kılıfı, alttaki transversalis fasya ve periton.","Tell apart the two bright lines beneath the muscle: the posterior rectus sheath above, transversalis fascia and peritoneum below."],
      ["Doppler ile epigastrik damarları ara ve iğne yolunu onlardan uzak seç.","Look for the epigastric vessels with Doppler and choose a needle path away from them."],
      ["Arkuat çizginin altında (göbek ile pubis arasının yaklaşık ortası) posterior kılıf yoktur; bloğu bu düzeyin üstünde yap.","Below the arcuate line (about halfway between umbilicus and pubis) there is no posterior sheath; perform the block above this level."],
      ["İğneyi düzlem içi, sığ açıyla rektusun içinden geçirip arka yüzüne ilerlet. Arka kılıfı delme.","Advance the needle in plane at a shallow angle through rectus to its posterior surface. Do not pierce the posterior sheath."],
      ["Aspire et ve 1–2 mL ver: kas arka kılıftan mercek gibi kalkmalı. Kas içi yayılımda ucu biraz ilerlet.","Aspirate and give 1–2 mL: the muscle should lift off the posterior sheath like a lens. If it spreads within muscle, advance slightly."],
      ["Taraf başına 10–20 mL ver. Orta hat kesisi için iki taraflı gerekir; toplam dozu hesapla. Visseral ağrıyı kapsamaz.","Give 10–20 mL per side. Midline incisions need a bilateral block; calculate the total dose. It does not cover visceral pain."]
    ],
    ii: [
      ["Lineer prob; hasta sırtüstü. SİAS'ı palpe et ve probu SİAS ile göbeği birleştiren çizgiye, lateral ucu SİAS'a dayalı koy.","Linear probe; patient supine. Palpate the ASIS and place the probe on the line from the ASIS to the umbilicus, its lateral end against the ASIS."],
      ["Lateralde SİAS'ı ve gölgesini bul; medialinde üç kas tabakasını say. Dış oblik burada yalnızca aponevroz olabilir; o zaman iki kas görürsün.","Find the ASIS and its shadow laterally and count the three muscle layers medial to it. External oblique may be only aponeurosis here, so you may see two muscles."],
      ["Emin değilsen probu yukarı ve arkaya kaydırıp üç kası net gör, sonra aşağı izle.","If unsure, slide up and back until the three muscles are clear, then trace them down."],
      ["İç oblik ile transversus abdominis arasında, SİAS'a yakın iki küçük oval yapı ara: ilioinguinal ve iliohipogastrik sinirler.","Between internal oblique and transversus abdominis, close to the ASIS, look for two small oval structures: the ilioinguinal and iliohypogastric nerves."],
      ["Doppler ile aynı plandaki derin sirkumfleks iliak arter dalını sinirden ayırt et.","Use Doppler to tell the deep circumflex iliac artery branch in the same plane from a nerve."],
      ["İğneyi medialden laterale düzlem içi, sığ açıyla sinirlerin yanına ilerlet. Derinde periton ve barsak var; ucu her an gör.","Advance the needle in plane from medial to lateral at a shallow angle to the nerves. Peritoneum and bowel lie deep; keep the tip in view."],
      ["1–2 mL ile planın açıldığını gör, sonra erişkinde 10–15 mL ver. Sinirler görünmüyorsa planın açılması yeterli hedeftir.","Confirm with 1–2 mL that the plane opens, then give 10–15 mL in adults. If the nerves are not visible, opening the plane is an adequate target."],
      ["Ayağa kaldırmadan önce kuadriseps gücünü kontrol et: LA yayılımı femoral siniri geçici olarak tutabilir. Herni kesesi ağrısı için cerrahi infiltrasyon gerekebilir.","Check quadriceps strength before standing the patient: spread can temporarily block the femoral nerve. Hernia sac pain may need surgical infiltration."]
    ],
    mtapa: [
      ["Lineer prob (iri hastada konveks); hasta sırtüstü. Kosta kenarını palpe et.","Linear probe (curved in larger patients); patient supine. Palpate the costal margin."],
      ["Probu midklaviküler hatta, 9–10. kostal kıkırdak düzeyinde kosta kenarına sagital oblik koy.","Place the probe sagittal oblique on the costal margin at the midclavicular line, at the level of the 9th–10th costal cartilage."],
      ["Kıkırdağı bul: koyu, oval bir yapıdır. Kemik kaburgadan farkı, arkasında yoğun gölge olmaması ve alt yüzünün seçilebilmesidir.","Find the cartilage: a dark oval structure. Unlike bony rib it casts little shadow and its undersurface can be seen."],
      ["Kaudalde üç karın kasını say ve transversus abdominisi kıkırdağın altına kadar izle.","Count the three abdominal muscles caudally and trace transversus abdominis up beneath the cartilage."],
      ["Probun kaudal ucunu hafifçe bastırıp probu yatır; kıkırdağın alt yüzü böylece daha iyi açılır. Derindeki peritonu ve karaciğeri tanı.","Press the caudal end gently and angle the probe so the undersurface of the cartilage opens up. Recognise peritoneum and liver deep to it."],
      ["İğneyi kaudalden kraniyale düzlem içi, kıkırdağın alt kenarının derinine ilerlet. Ucu her an gör.","Advance the needle in plane from caudal to cranial, deep to the lower border of the cartilage. Keep the tip in view."],
      ["Aspire et ve 1–2 mL ver: sıvı kıkırdak ile transversus arasında açılmalı, transversus derine itilmeli.","Aspirate and give 1–2 mL: fluid should open between cartilage and transversus, pushing transversus deeper."],
      ["Taraf başına 20–30 mL'yi bölerek ver. Bilateral blokta toplam dozu kiloya göre hesapla ve gerekirse seyrelt. Visseral ağrıyı kapsamaz.","Give 20–30 mL per side in aliquots. For bilateral blocks calculate the total dose by weight and dilute if needed. It does not cover visceral pain."]
    ],
    eoi: [
      ["Lineer prob; hasta sırtüstü, kol hafif abdüksiyonda.","Linear probe; patient supine, arm slightly abducted."],
      ["6. kaburgayı bul: ksifoid düzeyinden laterale izle ya da yukarıdan say. Probu ön aksiller hattın hemen medialinde parasagital koy.","Find the 6th rib: trace laterally from the xiphoid level or count down from above. Place the probe parasagittal just medial to the anterior axillary line."],
      ["Katmanları tanı: cilt altı, dış oblik, kaburga ve interkostal kaslar, en derinde plevra.","Identify the layers: subcutaneous tissue, external oblique, rib and intercostal muscles, pleura deepest."],
      ["Kaburga üzerindeki kasın dış oblik olduğunu doğrula: medialde rektus abdominis, lateralde serratus anterior görülür.","Confirm that the muscle over the rib is external oblique: rectus abdominis appears medially and serratus anterior laterally."],
      ["İğneyi düzlem içi, sığ açıyla dış obliğin derinine ilerlet. Kaburgayı güvenlik sınırı olarak kullan, interkostal aralığa yönelme.","Advance the needle in plane at a shallow angle deep to external oblique. Use the rib as a backstop and do not aim into the intercostal space."],
      ["Aspire et ve 1–2 mL ver: dış oblik kaburgadan ve interkostal kaslardan kalkmalı. Kas içinde dağılıyorsa ucu hafifçe ilerlet.","Aspirate and give 1–2 mL: external oblique should lift off the rib and intercostals. If it spreads within the muscle, advance slightly."],
      ["Plan açıldıkça 6. kaburgadan 7. ve 8. kaburgalara doğru yayılımı izle.","As the plane opens, watch the spread from the 6th towards the 7th and 8th ribs."],
      ["Taraf başına 20–30 mL'yi bölerek ver. Bilateral blokta toplam dozu hesapla. Üst karın lateral ve ön duvarını hedefler; alt karın kesisi ve visseral ağrı için yeterli değildir.","Give 20–30 mL per side in aliquots. For bilateral blocks calculate the total dose. It targets the upper lateral and anterior abdominal wall; it is not enough for lower abdominal incisions or visceral pain."]
    ],
    tlip: [
      ["Lineer prob (derin dokuda konveks); hasta yüzüstü ya da yan yatar.","Linear probe (curved for deep tissue); patient prone or lateral."],
      ["Düzeyi say: sakrumdan yukarı sagital tarama yap ve cerrahi düzeyi, çoğu kez L3'ü işaretle.","Count the level: scan sagittally up from the sacrum and mark the surgical level, often L3."],
      ["Probu transvers çevir ve orta hattaki dikensi çıkıntıyı bul.","Turn the probe transverse and find the spinous process in the midline."],
      ["2–3 cm laterale kay. Medialden laterale multifidus, longissimus ve iliokostalisi ayırt et.","Slide 2–3 cm laterally. Tell apart multifidus, longissimus and iliocostalis from medial to lateral."],
      ["Multifidus ile longissimus arasındaki parlak eğik fasya çizgisini bul. Seçilemiyorsa hastadan beli hafifçe germesini iste ya da probu eğ.","Find the bright oblique fascial line between multifidus and longissimus. If unclear, ask the patient to extend the back slightly or tilt the probe."],
      ["İğneyi düzlem içi, lateralden mediale bu çizgiye ilerlet. İğne ucu her an görünür kalmalı; medial ve derinde nöral foramen ile spinal kanal vardır.","Advance the needle in plane from lateral to medial to this line. Keep the tip in view; the neural foramen and spinal canal lie medial and deep."],
      ["Aspire et ve 1–2 mL ver: iki kas birbirinden ayrılmalı. Modifiye TLIP'te longissimus ile iliokostalis arasını hedefle.","Aspirate and give 1–2 mL: the two muscles should separate. For the modified TLIP target the plane between longissimus and iliocostalis."],
      ["Taraf başına yaklaşık 20 mL ver. Orta hat kesisi için iki taraflı gerekir; toplam dozu hesapla. Önceki bel cerrahisi fasya planlarını bozmuş olabilir.","Give about 20 mL per side. Midline incisions need a bilateral block; calculate the total dose. Previous lumbar surgery may have disrupted the fascial planes."]
    ],
    tfpb: [
      ["Lineer prob (iri hastada konveks); hasta sırtüstü, blok tarafı kalça altına konan yastıkla yükseltilmiş ya da yan yatar.","Linear probe (curved in larger patients); patient supine with the block side raised on a pillow under the hip, or lateral."],
      ["Probu iliak krestin hemen üstüne, transvers koy ve hafifçe kaudale eğ.","Place the probe transverse just above the iliac crest and tilt it slightly caudally."],
      ["Üç karın kasını bul ve probu arkaya kaydırarak izle.","Find the three abdominal muscles and follow them by sliding posteriorly."],
      ["Transversus abdominisin kuyruk gibi sivrilip aponevroza dönüştüğü noktayı bul. Hemen arkasında kuadratus lumborum başlar.","Find where transversus abdominis tapers like a tail into its aponeurosis. Quadratus lumborum begins just behind it."],
      ["Derindeki transversalis fasyayı, retroperitoneal yağı ve hareketli peritonu tanı.","Recognise transversalis fascia, retroperitoneal fat and the moving peritoneum deep to it."],
      ["İğneyi önden arkaya düzlem içi ilerlet, transversusun sivri ucunu geç ve derin fasyasının hemen altında dur.","Advance the needle in plane from anterior to posterior, pass the tapered end of transversus and stop just beneath its deep fascia."],
      ["Aspire et ve 1–2 mL ver: sıvı transversusun derininde toplanmalı. İç oblik ile transversus arasında açılıyorsa TAP'tasın, ucu ilerlet.","Aspirate and give 1–2 mL: fluid should collect deep to transversus. If it opens between internal oblique and transversus you are in the TAP; advance the tip."],
      ["Taraf başına yaklaşık 20 mL'yi bölerek ver; bilateral blokta toplam dozu hesapla. Ayağa kaldırmadan önce kuadriseps gücünü kontrol et: yayılım femoral siniri tutabilir.","Give about 20 mL per side in aliquots; for bilateral blocks calculate the total dose. Check quadriceps strength before standing the patient: spread can reach the femoral nerve."]
    ],
    itp: [
      ["Hasta oturur, yan veya yüzüstü. İnce hastada lineer, iri hastada konveks prob seç; ameliyata uyan torakal düzeyi say.","Patient sitting, lateral or prone. Use a linear probe in slim patients, curved in larger ones; count to the thoracic level that matches the surgery."],
      ["Probu parasagital, orta hattın yaklaşık 2,5 cm lateraline koy.","Place the probe parasagittal, about 2.5 cm lateral to the midline."],
      ["Transvers çıkıntıları bul: yüzeyel, köşeli, parlak çizgi ve arkasında koyu gölge. Daha yuvarlak ve derin görüntü kaburgadır; o zaman mediale kay.","Find the transverse processes: superficial, squared bright lines with a dark shadow. A rounder, deeper line is rib; slide medially."],
      ["İki çıkıntının arasında plevrayı bul: solunumla kayan parlak çizgi. Derinliğini ölç.","Find the pleura between the two processes: a bright line sliding with breathing. Measure its depth."],
      ["Plevranın yüzeyelinde, üst çıkıntıdan alttaki kaburga boynuna uzanan SKTL'yi ara. Net seçilmezse probu hafifçe yatır; yine görünmezse plevrayla arana güvenli mesafe bırak.","Superficial to pleura, look for the SCTL running from the upper process to the neck of the rib below. If unclear, tilt the probe slightly; if still not seen, keep a safe distance from pleura."],
      ["İğneyi kraniyalden kaudale düzlem içi, iki çıkıntının arasına ilerlet. Ucu her an gör.","Advance the needle in plane from cranial to caudal into the gap between the processes. Keep the tip in view."],
      ["Ligamanın hemen arkasında dur, geçme. Aspire et, 1–2 mL ver: sıvı ligamanın arkasında birikmeli.","Stop just posterior to the ligament, do not cross it. Aspirate and give 1–2 mL: fluid should collect behind the ligament."],
      ["LA'yı bölerek ver; görüntünün kaynağı olan olguda 20 mL %0,2 ropivakain kullanılmıştır. Toplam dozu kiloya göre hesapla. Pnömotoraks, hipotansiyon ve paravertebral/epidural yayılım açısından izle.","Give LA in aliquots; the case this image comes from used 20 mL of 0.2% ropivacaine. Calculate the total dose by weight. Monitor for pneumothorax, hypotension and paravertebral/epidural spread."]
    ],
    rib: [
      ["Hasta yan, oturur veya yüzüstü. Aynı taraftaki kolu göğsün önüne al: skapula laterale kayar ve pencere açılır.","Patient lateral, sitting or prone. Bring the arm on that side across the chest: the scapula moves laterally and opens the window."],
      ["Lineer probu skapulanın medial kenarının hemen içine, T5–T6 düzeyine, oblik sagital koy.","Place a linear probe just medial to the medial border of the scapula at T5–T6, oblique sagittal."],
      ["Önce kaburgaları ve aralarındaki plevrayı bul; plevra solunumla kayar.","First find the ribs and the pleura between them; pleura slides with breathing."],
      ["Kaslar yüzeyden derine: trapez, romboid majör, interkostal kaslar. Romboidi görmüyorsan çok aşağıdasın; probu kraniyale kaydır.","Muscles from superficial to deep: trapezius, rhomboid major, intercostals. If you cannot see rhomboid you are too low; slide cranially."],
      ["Hedef plan romboidin altındaki parlak fasyadır; interkostal kasların hemen üstünde.","The target plane is the bright fascia beneath rhomboid, right on top of the intercostals."],
      ["İğneyi kraniyalden kaudale düzlem içi ilerlet. Güvenlik için bir kaburganın üzerine yönel; ucu her an gör.","Advance the needle in plane from cranial to caudal. For safety aim over a rib; keep the tip in view."],
      ["Aspire et, 1–2 mL ver: sıvı romboidi interkostallerden ayırmalı. Kas içi şişme görürsen ucu düzelt.","Aspirate and give 1–2 mL: fluid should separate rhomboid from the intercostals. If the muscle itself swells, reposition the tip."],
      ["LA'yı bölerek ver; görüntünün kaynağı olan olguda 25 mL %0,25 bupivakain kullanılmıştır. Toplam dozu kiloya göre hesapla. Bloktan sonra pnömotoraks belirtilerini izle.","Give LA in aliquots; the case this image comes from used 25 mL of 0.25% bupivacaine. Calculate the total dose by weight. Watch for signs of pneumothorax after the block."]
    ],
    spsip: [
      ["Hasta oturur, yan veya yüzüstü. Omzu öne al: skapula laterale kayar, üst medial kenar açılır.","Patient sitting, lateral or prone. Bring the shoulder forward: the scapula moves laterally and exposes its upper medial border."],
      ["Spina skapulayı elle bul ve probu önce onun üzerine koy; sonra skapulanın medial kenarına kaydırıp sagital çevir.","Palpate the scapular spine and start on it; then slide to the medial border of the scapula and turn the probe sagittal."],
      ["2. ve 3. kaburgayı bul. Yukarıdan sayarak doğrula; hedef 3. kaburganın üstüdür.","Find the 2nd and 3rd ribs. Confirm by counting from above; the target is the surface of the 3rd rib."],
      ["Kaslar yüzeyden derine: trapez, romboid, en derinde çok ince SPS. SPS kaburganın hemen üzerinde ince koyu bir şerittir.","Muscles from superficial to deep: trapezius, rhomboid, then the very thin SPS. SPS is a thin dark strip lying right on the rib."],
      ["Kaburgaların arasındaki plevrayı tanı ve derinliğini ölç.","Identify the pleura between the ribs and measure its depth."],
      ["İğneyi kaudalden kraniyale düzlem içi ilerlet ve 3. kaburgaya nazikçe dokun. Kaburga aralığına yönelme.","Advance the needle in plane from caudal to cranial and gently touch the 3rd rib. Do not aim between ribs."],
      ["Aspire et, 1–2 mL ver: sıvı SPS'yi kaburgadan kaldırmalı.","Aspirate and give 1–2 mL: fluid should lift SPS off the rib."],
      ["LA'yı bölerek ver; görüntünün kaynağı olan çalışmada 30 mL %0,25 bupivakain kullanılmıştır. Toplam dozu kiloya göre hesapla. Pnömotoraks açısından izle.","Give LA in aliquots; the trial this image comes from used 30 mL of 0.25% bupivacaine. Calculate the total dose by weight. Monitor for pneumothorax."]
    ],
    icnb: [
      ["Hasta yan, oturur veya yüzüstü. Bloklanacak aralıkları cerrahi kesiye veya drene göre belirle ve say.","Patient lateral, sitting or prone. Choose and count the spaces according to the incision or drain."],
      ["Lineer probu kaburga açısına, orta hattın 5–7 cm lateraline, kaburgalara dik koy.","Place a linear probe at the angle of the rib, 5–7 cm from the midline, across the ribs."],
      ["İki kaburgayı bul: parlak kavis ve arkasında gölge. Aralarında interkostal kaslar, altta kayan plevra çizgisi vardır.","Find two ribs: a bright curve with a shadow. Between them are the intercostal muscles and, below, the sliding pleural line."],
      ["Üstteki kaburganın alt kenarına odaklan. Damar ve sinir burada kısmen kemiğin altında saklanır; renkli Doppler ile damarı ara.","Focus on the lower border of the upper rib. Vessels and nerve are partly hidden beneath the bone here; look for the vessels with colour Doppler."],
      ["Cilt-plevra derinliğini ölç; iğnenin gidebileceği en uzak nokta budur.","Measure skin-to-pleura depth; this is the absolute limit for the needle."],
      ["İğneyi kaudalden kraniyale düzlem içi, kaburganın alt kenarının hemen altına ilerlet. Ucu görmüyorsan ilerletme.","Advance the needle in plane from caudal to cranial to just below the lower border of the rib. Do not advance if the tip is not visible."],
      ["Aspire et, 0,5–1 mL ver: plevra derine itilmelidir. Bu en iyi doğrulamadır.","Aspirate and give 0.5–1 mL: the pleura should be pushed deeper. This is the best confirmation."],
      ["Aralık başına az hacim yeter; görüntünün kaynağı olan çalışmada 3 mL %0,25 ropivakain kullanılmıştır. Kana emilim bu blokta en yüksektir: tüm aralıkların toplam dozunu hesapla, en az 30 dakika sistemik toksisite ve pnömotoraks açısından izle.","A small volume per space is enough; the trial this image comes from used 3 mL of 0.25% ropivacaine. Absorption into blood is among the highest of all blocks: add up the dose for all spaces and watch for systemic toxicity and pneumothorax for at least 30 minutes."]
    ],
    rifpb: [
      ["Hasta sırtüstü. Lineer prob seç; ksifoidi ve kosta kenarını elle bul.","Patient supine. Choose a linear probe; palpate the xiphoid and the costal margin."],
      ["Probu epigastriumda, ksifoidin 3–4 cm lateraline ve 3–4 cm kaudaline sagital koy.","Place the probe sagittal in the epigastrium, 3–4 cm lateral and 3–4 cm caudal to the xiphoid."],
      ["Rektus abdominisi bul: yüzeyel, kalın, koyu kas. Altında arka kılıf ve periton çizgisi görülür.","Find rectus abdominis: a superficial, thick, dark muscle. Beneath it lie the posterior sheath and the peritoneal line."],
      ["Probu kraniyale kaydırıp 7. kostal kıkırdağı görüntüye al: kubbe biçimli koyu yapı. Üstünde 6. kıkırdak vardır.","Slide cranially to bring in the 7th costal cartilage: a dark dome-shaped structure. The 6th cartilage lies above it."],
      ["Hedef plan rektusun derin yüzü ile kıkırdağın ön yüzü arasıdır. Superior epigastrik arteri renkli Doppler ile ara.","The target plane lies between the deep surface of rectus and the front of the cartilage. Look for the superior epigastric artery with colour Doppler."],
      ["İğneyi kaudalden kraniyale düzlem içi, 7. kıkırdağın ön yüzüne ilerlet. Kıkırdak zemin görevi görür; kaudalinde derine inme.","Advance the needle in plane from caudal to cranial to the front of the 7th cartilage. The cartilage acts as a backstop; do not go deep caudal to it."],
      ["Aspire et, 1–2 mL ver: sıvı rektusu kıkırdaktan kaldırmalı.","Aspirate and give 1–2 mL: fluid should lift rectus off the cartilage."],
      ["LA'yı bölerek ver; görüntünün kaynağı olan çalışmada taraf başına 30 mL %0,25 bupivakain kullanılmıştır. Bu hacim iki tarafta 150 mg eder: kiloya göre hesapla, gerekirse azalt veya seyrelt. Visseral ağrıyı kapsamaz.","Give LA in aliquots; the trial this image comes from used 30 mL of 0.25% bupivacaine per side. Both sides together make 150 mg: calculate by weight and reduce or dilute if needed. It does not cover visceral pain."]
    ],
    scb: [
      ["Hasta sırtüstü veya yarı oturur, baş karşı tarafa dönük, omuz aşağıda. Lineer yüksek frekanslı prob seç.","Patient supine or semi-sitting, head turned away, shoulder down. Choose a linear high-frequency probe."],
      ["Probu supraklaviküler fossaya, klavikulaya paralel koy ve görüntü düzlemini aşağıya, toraksa doğru yatır.","Place the probe in the supraclavicular fossa parallel to the clavicle and tilt the beam down towards the thorax."],
      ["Önce subklavyen arteri bul: yuvarlak, koyu, atımlı. Renkli Doppler ile doğrula.","First find the subclavian artery: round, dark and pulsating. Confirm with colour Doppler."],
      ["Arterin altındaki iki parlak çizgiyi ayırt et: 1. kaburga koyu gölge verir ve kaymaz; plevra solunumla kayar ve altı grimsidir.","Tell apart the two bright lines beneath the artery: the first rib casts a dark shadow and does not slide; pleura slides with breathing and looks greyish below."],
      ["Arterin lateralinde \"üzüm salkımı\" görünümündeki pleksusu seç. Probu hafifçe yatırarak gövdeleri netleştir; salkımın içinden geçen damarları Doppler ile ara.","Pick out the plexus lateral to the artery, like a bunch of grapes. Tilt the probe slightly to sharpen the trunks; look for vessels crossing the cluster with Doppler."],
      ["Pleksusun altında 1. kaburga kalacak şekilde görüntüyü sabitle. Kaburga plevra için koruyucu zemindir.","Hold a view with the first rib beneath the plexus. The rib is a backstop protecting the pleura."],
      ["İğneyi lateralden mediale düzlem içi ilerlet. Hedef orta ve alt gövdeler arası ya da köşe cebidir; ucu her an gör, sinirin içine girme.","Advance the needle in plane from lateral to medial. Aim between the middle and lower trunks or at the corner pocket; keep the tip in view and stay out of the nerve."],
      ["Aspire et, 1–2 mL ver: sıvı gövdeleri ayırmalı veya salkımı kaburgadan kaldırmalı. Ağrı ya da yüksek basınçta dur.","Aspirate and give 1–2 mL: fluid should separate the trunks or lift the cluster off the rib. Stop if there is pain or high pressure."],
      ["LA'yı bölerek ver; görüntünün kaynağı olan çalışmanın protokolünde toplam 24 mL %0,5 ropivakain vardır. Toplam dozu kiloya göre hesapla. Frenik sinir tutulabilir: karşı akciğeri kötü olan hastada kaçın. Pnömotoraks açısından izle.","Give LA in aliquots; the protocol of the trial this image comes from uses 24 mL of 0.5% ropivacaine in total. Calculate the total dose by weight. The phrenic nerve may be blocked: avoid in patients with poor contralateral lung function. Monitor for pneumothorax."]
    ],
    icb: [
      ["Hasta sırtüstü. Mümkünse kolu 90° dışa aç: klavikula kalkar, damar ve sinirler yüzeye yaklaşır.","Patient supine. If possible abduct the arm to 90°: the clavicle lifts and the vessels and nerves come closer to the surface."],
      ["Lineer probu klavikulanın hemen altına, korakoidin medialine, parasagital koy. İri hastada düşük frekans seç.","Place a linear probe just below the clavicle, medial to the coracoid, parasagittal. Use a lower frequency in larger patients."],
      ["Ekranda hangi yanın kraniyal olduğunu probun kenarına dokunarak doğrula. Bu görüntüde kraniyal sağdadır.","Touch one edge of the probe to confirm which side of the screen is cranial. In this image cranial is on the right."],
      ["İki kas katını bul: üstte pektoralis majör, altında pektoralis minör; aralarında parlak fasya.","Find the two muscle layers: pectoralis major on top and pectoralis minor beneath, with bright fascia between them."],
      ["Kasların altında arteri bul: yuvarlak, atımlı, bastırınca kapanmaz. Kaudalindeki büyük koyu yapı vendir; bastırınca ezilir.","Find the artery beneath the muscles: round, pulsating, not compressible. The large dark structure caudal to it is the vein, which collapses with pressure."],
      ["Kordları arterin çevresinde ara: lateral kraniyalde, posterior derininde, medial arter ile ven arasında. Üçünü birden görmek zorunda değilsin.","Look for the cords around the artery: lateral cranially, posterior deep to it, medial between artery and vein. You do not have to see all three."],
      ["Arterin derininde plevrayı ve kaburgayı tanı; derinliğini ölç.","Identify pleura and rib deep to the artery and measure their depth."],
      ["İğneyi kraniyalden, klavikulanın hemen altından düzlem içi gir; açı genellikle 45° veya daha diktir. Lateral kordu geçip arterin hemen arkasında dur.","Enter in plane from the cranial side just below the clavicle, usually at 45° or steeper. Pass the lateral cord and stop just behind the artery."],
      ["Aspire et, 1–2 mL ver: sıvı arterin arkasında yayılmalı. LA yalnız bir yanda kalıyorsa ucu yeniden konumlandır.","Aspirate and give 1–2 mL: fluid should spread behind the artery. If LA stays on one side only, reposition the tip."],
      ["LA'yı bölerek ver; hedef arterin çevresinde U biçimi yayılımdır. Genelde 20–30 mL kullanılır. Toplam dozu kiloya göre hesapla. Bölge derin ve baskı yapılması zordur: pıhtılaşma bozukluğunda dikkatli ol.","Give LA in aliquots, aiming for a U-shaped spread around the artery. 20–30 mL is commonly used. Calculate the total dose by weight. The site is deep and hard to compress: take care in patients with abnormal coagulation."]
    ],
    axb: [
      ["Hasta sırtüstü, kol 90° dışa açık, dirsek bükülü. Lineer yüksek frekanslı prob seç.","Patient supine, arm abducted to 90° with the elbow flexed. Choose a linear high-frequency probe."],
      ["Probu aksillaya, pektoralis majörün kola yapıştığı yere, kola dik koy. Az bastır: venler açık kalsın.","Place the probe in the axilla where pectoralis major meets the arm, across the arm. Press lightly so the veins stay open."],
      ["Aksiller arteri bul: yuvarlak ve atımlı. Baskıyı azaltıp artırarak çevresindeki venleri tanı; birden fazla olabilir.","Find the axillary artery: round and pulsating. Release and apply pressure to identify the surrounding veins; there may be several."],
      ["Arterin altındaki parlak eğik çizgiyi bul: konjoint tendon. Radiyal sinir bu çizginin hemen üzerindedir.","Find the bright oblique line beneath the artery: the conjoint tendon. The radial nerve lies just above it."],
      ["Median siniri arterin üst-lateralinde, ulnar siniri medialinde ara. Emin değilsen probu dirseğe doğru kaydırıp siniri izle.","Look for the median nerve superficial-lateral to the artery and the ulnar nerve medial to it. If unsure, trace the nerve towards the elbow."],
      ["Muskulokutan siniri ayrıca bul: biseps ile korakobrakiyal arasında, parlak çerçeveli oval yapı.","Find the musculocutaneous nerve separately: an oval structure with a bright rim between biceps and coracobrachialis."],
      ["İğneyi lateralden (biseps tarafından) düzlem içi ilerlet. Önce derindeki hedefleri, yani radiyal siniri bloklamak görüntüyü korur.","Advance the needle in plane from the lateral (biceps) side. Blocking the deep target first, the radial nerve, preserves the view."],
      ["Her enjeksiyondan önce aspire et ve venin baskıyla kapanmış olabileceğini unutma. 0,5–1 mL ver: yayılım görünmüyorsa uç damar içinde olabilir, dur.","Aspirate before every injection and remember that a vein may be compressed shut. Give 0.5–1 mL: if no spread is seen the tip may be in a vessel, so stop."],
      ["Dört sinirin her birini ayrı ayrı sar; sinir başına genelde 3–5 mL yeter. Toplam dozu kiloya göre hesapla. Turnike ağrısı için interkostobrakiyal siniri cilt altında ayrıca blokla.","Surround each of the four nerves separately; 3–5 mL per nerve is usually enough. Calculate the total dose by weight. For tourniquet pain, block the intercostobrachial nerve separately under the skin."]
    ],
    ssn: [
      ["Hasta oturur; el karşı omuza konur. Bu pozisyon skapulayı laterale açar. Lineer prob seç.","Patient sitting with the hand on the opposite shoulder, which moves the scapula laterally. Choose a linear probe."],
      ["Spina skapulayı elle bul; probu hemen üzerine, ona paralel koy.","Palpate the scapular spine and place the probe just above it, parallel to it."],
      ["İki kası seç: üstte ince trapez, altında kalın supraspinatus.","Pick out two muscles: thin trapezius on top and thick supraspinatus beneath."],
      ["Supraspinatusun altındaki parlak kemik çizgisini bul: fossa tabanı. Probu hafifçe öne yatırarak netleştir.","Find the bright bony line beneath supraspinatus: the floor of the fossa. Tilt the probe slightly forward to sharpen it."],
      ["Probu laterale kaydır; kemik çizgisi çukurlaşır. Renkli Doppler ile suprascapular arteri bul; sinir onun yanındadır.","Slide laterally until the bony line dips. Find the suprascapular artery with colour Doppler; the nerve lies beside it."],
      ["Kemik zeminin kesildiği yer suprascapular çentik olabilir. Oraya yönelme: önünde toraks vardır. Altında kemik gördüğün bir nokta seç.","A gap in the bony floor may be the suprascapular notch. Do not aim there: the thorax lies in front. Choose a spot with bone visible beneath it."],
      ["İğneyi medialden laterale düzlem içi, supraspinatusun içinden fossa tabanına ilerlet. Ucu her an gör.","Advance the needle in plane from medial to lateral through supraspinatus to the floor of the fossa. Keep the tip in view."],
      ["Aspire et, 1 mL ver: sıvı supraspinatusu kemikten kaldırmalı. Kas içi şişme görürsen ucu biraz ilerlet.","Aspirate and give 1 mL: fluid should lift supraspinatus off the bone. If the muscle swells, advance the tip slightly."],
      ["Genelde 5–10 mL yeter. Toplam dozu kiloya göre hesapla. Omuzun tamamını kapsamaz: aksiller sinir bloğu eklenebilir. Pnömotoraks açısından izle.","5–10 mL is usually enough. Calculate the total dose by weight. It does not cover the whole shoulder: an axillary nerve block can be added. Monitor for pneumothorax."]
    ],
    saphen: [
      ["Hasta sırtüstü; diz hafif bükülü, uyluk dışa dönük. Lineer yüksek frekanslı prob seç.","Patient supine, knee slightly flexed and thigh rotated outward. Choose a linear high-frequency probe."],
      ["Probu uyluk ortasında medialde, uyluğa dik koy. Yuvarlak, atımlı femoral arteri bul.","Place the probe on the medial mid-thigh, across the thigh. Find the round, pulsating femoral artery."],
      ["Arterin üstündeki kayık biçimli kası tanı: sartorius. Lateralindeki büyük kas vastus medialistir.","Identify the boat-shaped muscle over the artery: sartorius. The large muscle lateral to it is vastus medialis."],
      ["Probu dize doğru kaydır. Arter derine inip sartoriustan uzaklaşır; burası adduktör hiatustur. Hemen proksimalinde ya da bu düzeyde dur.","Slide the probe towards the knee. The artery dives away from sartorius at the adductor hiatus. Stop at or just proximal to this level."],
      ["Safen siniri sartoriusun hemen altında ara: küçük, parlak, yuvarlak. Yanında inen genikülar arter olabilir; renkli Doppler ile doğrula.","Look for the saphenous nerve just beneath sartorius: small, bright and round. The descending genicular artery may run beside it; confirm with colour Doppler."],
      ["Siniri seçemiyorsan sartoriusun altındaki fasya planını hedefle; blok plan bloğu olarak da çalışır.","If you cannot see the nerve, target the fascial plane beneath sartorius; the block also works as a plane block."],
      ["İğneyi lateralden mediale düzlem içi ilerlet. Ucu sartoriusun alt fasyasının altına getir, arterden uzak tut.","Advance the needle in plane from lateral to medial. Bring the tip beneath the lower fascia of sartorius and keep it away from the artery."],
      ["Aspire et, 1–2 mL ver: sıvı sartoriusu alttaki dokudan kaldırmalı.","Aspirate and give 1–2 mL: fluid should lift sartorius off the tissue beneath."],
      ["Genelde 5–10 mL yeter. Toplam dozu kiloya göre hesapla. Yüksek hacim proksimale yayılıp kuadrisepsi zayıflatabilir: ayağa kaldırmadan önce kas gücünü kontrol et.","5–10 mL is usually enough. Calculate the total dose by weight. Larger volumes can spread proximally and weaken the quadriceps: check strength before the patient stands."]
    ],
    ipack: [
      ["Hasta yüzüstü veya sırtüstü, diz hafif bükülü ve kalça dışa dönük. Hedef derinse konveks prob seç.","Patient prone, or supine with the knee slightly flexed and the hip rotated outward. Use a curved probe if the target is deep."],
      ["Probu diz kıvrımına enine koy. Popliteal arteri bul, venin baskıyla kapandığını gör.","Place the probe across the popliteal crease. Find the popliteal artery and see the vein collapse with pressure."],
      ["Arterin derinindeki parlak kemik çizgisini bul. İki yuvarlak çıkıntı görüyorsan femur kondillerindesin.","Find the bright bone line deep to the artery. Two rounded humps mean you are at the femoral condyles."],
      ["Probu biraz proksimale kaydır: kondiller kaybolur, düz femur yüzeyi görünür. Hedef düzey burasıdır.","Slide slightly proximally: the condyles disappear and the flat femoral surface appears. This is the target level."],
      ["Tibial ve ortak peroneal siniri arterin yüzeyelinde tanı. İğne yolunu onlardan uzak planla.","Identify the tibial and common peroneal nerves superficial to the artery. Plan the needle path away from them."],
      ["İğneyi düzlem içi, medialden ya da bu görüntüdeki gibi lateralden gir; arter ile kemik arasına ilerlet. Lateralden girerken ortak peroneal siniri önce gör ve yoldan uzak tut.","Enter in plane from the medial side, or from lateral as in this image; advance between artery and bone. With a lateral entry, find the common peroneal nerve first and keep it out of the path."],
      ["Medialden girdiysen ucu arterin lateral kenarını geçmeden durdur: laterale yayılım ortak peroneal siniri tutabilir.","With a medial entry, stop the tip before it passes the lateral edge of the artery: lateral spread can involve the common peroneal nerve."],
      ["Aspire et, 1–2 mL ver: sıvı arteri kemikten uzaklaştırmalı.","Aspirate and give 1–2 mL: fluid should push the artery away from bone."],
      ["İğneyi geri çekerken bölerek ver; genelde 15–20 mL kullanılır (görüntünün kaynağında %0,25 bupivakain 20 mL). Toplam dozu kiloya göre hesapla. Dizin yalnız arka ağrısını kapsar: adduktör kanal bloğu ile birleştir. Sonrasında ayak hareketini kontrol et.","Give in aliquots while withdrawing; 15–20 mL is commonly used (20 mL of 0.25% bupivacaine in the source of this image). Calculate the total dose by weight. It covers only posterior knee pain: combine it with an adductor canal block. Check foot movement afterwards."]
    ],
    gnb: [
      ["Hasta sırtüstü, dizin altına yastık koy. Lineer yüksek frekanslı prob seç.","Patient supine with a pillow under the knee. Choose a linear high-frequency probe."],
      ["Üç hedef vardır: superomedial, superolateral (femur) ve inferomedial (tibia). Bu görüntü superomedial hedeftir.","There are three targets: superomedial and superolateral (femur) and inferomedial (tibia). This image shows the superomedial target."],
      ["Probu dizin medialine, femura paralel koy. Medial epikondili elle ve ekranda bul.","Place the probe on the medial knee, parallel to the femur. Find the medial epicondyle by touch and on screen."],
      ["Probu proksimale kaydır: kemik kondilden gövdeye doğru içe kıvrılır. Hedef bu geçiş noktasıdır.","Slide proximally: the bone curves inward from condyle to shaft. This transition is the target."],
      ["Renkli Doppler aç ve kemiğin üzerindeki küçük genikülar arteri ara. Sinir onun yanındadır; arteri göremiyorsan kemik geçiş noktasını hedefle.","Turn on colour Doppler and look for the small genicular artery on bone. The nerve runs beside it; if you cannot see the artery, target the bony transition."],
      ["İğneyi düzlem içi, proksimalden distale ilerlet. Arterin yanında kemiğe nazikçe değ.","Advance the needle in plane from proximal to distal. Touch bone gently beside the artery."],
      ["Aspire et, 0,5–1 mL ver: sıvı kası kemikten kaldırmalı.","Aspirate and give 0.5–1 mL: fluid should lift the muscle off bone."],
      ["Aynı adımları superolateral ve inferomedial hedefte tekrarla. İnferolateral noktadan kaçın: ortak peroneal sinir yakındır.","Repeat at the superolateral and inferomedial targets. Avoid the inferolateral point: the common peroneal nerve is close."],
      ["Ameliyat sonrası analjezide her noktaya genelde 3–5 mL yeter (görüntünün kaynağında nokta başına %0,25 bupivakain 5 mL). Toplam dozu kiloya göre hesapla. Arter yakındır: enjeksiyon sonrası hematom açısından bak.","For postoperative analgesia 3–5 mL per point is usually enough (5 mL of 0.25% bupivacaine per point in the source of this image). Calculate the total dose by weight. The artery is close: check for haematoma afterwards."]
    ],
    ankle: [
      ["Hasta sırtüstü, bacak dışa dönük, ayak bileği yükseltilmiş. Lineer yüksek frekanslı, varsa küçük prob seç.","Patient supine, leg rotated outward, ankle raised. Choose a linear high-frequency probe, small if available."],
      ["Önce tibial siniri blokla: en büyüğüdür ve en geç tutar. Probu medial malleolün hemen üstüne enine koy, az bastır.","Block the tibial nerve first: it is the largest and slowest to take effect. Place the probe across, just above the medial malleolus, with light pressure."],
      ["Posterior tibial arteri bul: yuvarlak, atımlı, iki yanında ven. Renkli Doppler ile doğrula.","Find the posterior tibial artery: round and pulsating with a vein on each side. Confirm with colour Doppler."],
      ["Tibial siniri arterin arkasında veya derininde ara: bal peteği görünümlü. Tendonla karıştırma: başparmağı oynat, derindeki fleksör hallusis longus kayar, sinir onun yüzeyelinde yerinde kalır.","Look for the tibial nerve behind or deep to the artery, with a honeycomb look. Do not confuse it with a tendon: move the big toe; flexor hallucis longus slides deep to the nerve while the nerve stays still."],
      ["İğneyi posteriordan anteriora düzlem içi ilerlet. Aşil tendonunun önünden geç, damarların altında kal.","Advance the needle in plane from posterior to anterior. Pass in front of the Achilles tendon and stay beneath the vessels."],
      ["Aspire et, 1 mL ver; siniri çevreleyen halka görünene dek ucu yeniden konumlandır. Genelde 5–10 mL verilir.","Aspirate and give 1 mL; reposition until a ring forms around the nerve. 5–10 mL is commonly given."],
      ["Derin peroneal siniri ayak bileğinin önünde, anterior tibial arterin yanında, çoğunlukla lateralinde bul; 3–5 mL ver.","Find the deep peroneal nerve at the front of the ankle beside the anterior tibial artery, usually lateral to it; give 3–5 mL."],
      ["Yüzeyel peroneal (önde-dışta), sural (küçük safen venin yanında) ve safen (büyük safen venin yanında) sinirleri cilt altında blokla: yüzeyel peroneale 5–10 mL, diğer ikisine 3–5'er mL.","Block the superficial peroneal (anterolateral), sural (beside the small saphenous vein) and saphenous (beside the great saphenous vein) nerves under the skin: 5–10 mL for the superficial peroneal, 3–5 mL for each of the other two."],
      ["Beş sinirin hacimlerini topla ve üst doz sınırını aşma; gerekirse dilüe et. Toplam dozu kiloya göre hesapla. Adrenalin eklemekten kaçın, özellikle damar hastalığı varsa. Ayak bileği turnikesi ağrısını tam kapsamaz. His dönene dek ayağı koru.","Add up the volumes for all five nerves and stay below the maximum dose; dilute if needed. Calculate the total dose by weight. Avoid adding adrenaline, especially with vascular disease. It does not fully cover ankle tourniquet pain. Protect the foot until sensation returns."]
    ],
    ccb: [
      ["Hasta sırtüstü, kolu 90° yana aç: klavikula kalkar, kordlar yüzeye yaklaşır. Lineer yüksek frekanslı prob seç.","Patient supine with the arm abducted to 90°: the clavicle lifts and the cords come closer to the surface. Choose a linear high-frequency probe."],
      ["Probu klavikulanın orta noktasının hemen altına, ona paralel koy. Işını hafifçe kraniyale, klavikulanın arkasına yönelt.","Place the probe just below the midpoint of the clavicle, parallel to it. Tilt the beam slightly cranially, behind the clavicle."],
      ["Aksiller arteri bul: yuvarlak, atımlı. Medialindeki veni baskıyla kapat, renkli Doppler ile doğrula.","Find the axillary artery: round and pulsating. Compress the vein medial to it and confirm with colour Doppler."],
      ["Arterin üstündeki subklavius kasını, altındaki serratus anterioru ve 2. kaburgayı tanı. Parlak kayan çizgi plevradır.","Identify subclavius above the artery, and serratus anterior and the second rib below. The bright sliding line is pleura."],
      ["Arterin lateralinde bal peteği görünümlü üç kordu ara. Burada kordlar dağınık değil, kümedir.","Look lateral to the artery for three honeycomb-like cords. Here they are clustered, not scattered."],
      ["Yol üzerinde sefalik ven ve torakoakromiyal arter olabilir: girişten önce Doppler ile tara.","The cephalic vein and thoracoacromial artery may lie in the path: scan with Doppler before entry."],
      ["İğneyi lateralden mediale, düzlem içi ilerlet. Ucu lateral ile posterior kordun arasına, kümenin ortasına getir.","Advance the needle in plane from lateral to medial. Bring the tip between the lateral and posterior cords, to the middle of the cluster."],
      ["Aspire et, 1–2 mL ver: kordlar birbirinden ayrılmalı. Direnç ya da parestezi varsa iğneyi geri çek.","Aspirate and give 1–2 mL: the cords should move apart. Withdraw if there is resistance or paraesthesia."],
      ["Genelde 15–20 mL yeter (görüntünün kaynağında %0,5 ropivakain 20 mL). Toplam dozu kiloya göre hesapla. Frenik sinir tutulumu supraklaviküler bloktan azdır ama olabilir: solunumu izle.","15–20 mL is usually enough (20 mL of 0.5% ropivacaine in the source of this image). Calculate the total dose by weight. Phrenic involvement is less common than with a supraclavicular block but can occur: watch breathing."]
    ],
    cpb: [
      ["Hasta sırtüstü, baş karşı yana dönük. Lineer yüksek frekanslı prob seç; kırık varsa üzerine bastırma.","Patient supine, head turned to the opposite side. Choose a linear high-frequency probe; do not press on a fracture."],
      ["Klavikulayı elle bul. Probu kemiğe dik koy: kısa eksen görüntüsü alırsın.","Feel the clavicle. Place the probe across the bone to obtain a short-axis view."],
      ["Parlak yay ve altındaki siyah gölgeyi gör: klavikula budur.","See the bright arc with a black shadow beneath: this is the clavicle."],
      ["Kaudal tarafta pektoralis majörü, altında subklaviusu tanı. Aralarındaki parlak çizgi klavipektoral fasyadır; klavikulaya kadar izle.","On the caudal side identify pectoralis major with subclavius beneath. The bright line between them is the clavipectoral fascia; follow it to the clavicle."],
      ["Kırığı bul. Enjeksiyonu kırığın medialine ve lateraline ayrı ayrı planla, kırık hattına girme.","Find the fracture. Plan separate injections medial and lateral to it; do not enter the fracture line."],
      ["İğneyi kaudalden kraniyale, düzlem içi, yatık ilerlet. Klavikulanın ön yüzünde kemiğe nazikçe değ.","Advance the needle in plane, at a shallow angle, from caudal to cranial. Gently touch bone on the front of the clavicle."],
      ["Ucu her an gör. Klavikulanın alt kenarından derine kayma: subklavyen damarlar ve plevra yakındır.","Keep the tip in view. Do not slip deep past the lower edge of the clavicle: the subclavian vessels and pleura are close."],
      ["Aspire et, 1–2 mL ver: LA fasyayı periosttan kaldırıp kemik yüzeyi boyunca yayılmalı.","Aspirate and give 1–2 mL: LA should lift the fascia off the periosteum and spread along the bone."],
      ["Genelde her yana 10–15 mL verilir (görüntünün kaynağında %0,5 ropivakain: tek enjeksiyonda 15 mL, orta şaft kırığında her yana 10 mL). Toplam dozu kiloya göre hesapla. Cilt supraklaviküler sinirlerden duyu alır: cerrahi anestezi için yüzeyel servikal pleksus bloğu ekle.","10–15 mL is commonly given on each side (0.5% ropivacaine in the source of this image: 15 mL as a single injection, or 10 mL on each side of a mid-shaft fracture). Calculate the total dose by weight. The skin is supplied by the supraclavicular nerves: add a superficial cervical plexus block for surgical anaesthesia."]
    ],
    ssna: [
      ["Hasta sırtüstü ya da yarı oturur, baş karşı yana dönük. Lineer yüksek frekanslı prob seç.","Patient supine or semi-sitting, head turned to the opposite side. Choose a linear high-frequency probe."],
      ["Probu klavikulanın hemen üstüne, ona paralel koy. Subklavyen arteri ve lateralindeki brakiyal pleksusu bul.","Place the probe just above and parallel to the clavicle. Find the subclavian artery and the brachial plexus lateral to it."],
      ["Üst gövdeyi boyunda C5 ve C6 köklerinden aşağı izleyerek doğrula.","Confirm the upper trunk by tracing it down from the C5 and C6 roots in the neck."],
      ["Probu yavaşça distale kaydır. Üst gövdenin lateral kenarından ayrılan küçük, yuvarlak, koyu yapı suprascapular sinirdir.","Slide slowly distally. The small round dark structure leaving the lateral edge of the upper trunk is the suprascapular nerve."],
      ["Siniri laterale izle: yassı omohyoid kasının altına girer. Hedef burasıdır; üstteki kare bunun biraz medialinde alınmıştır.","Follow the nerve laterally: it passes beneath the flat omohyoid muscle. This is the target; the frame above was taken slightly medial to it."],
      ["Renkli Doppler aç: suprascapular ve transvers servikal arter sinire yakın geçebilir.","Turn on colour Doppler: the suprascapular and transverse cervical arteries may run close to the nerve."],
      ["İğneyi lateralden mediale, düzlem içi ilerlet. Ucu omohyoidin altına, sinirin yanına getir. Sinir yüzeyeldir: derine gitme, plevra altta olabilir.","Advance the needle in plane from lateral to medial. Bring the tip beneath omohyoid beside the nerve. The nerve is shallow: do not go deep, pleura may lie below."],
      ["Aspire et, 1 mL ver: LA siniri omohyoidin altında sarmalı, üst gövdeye doğru yayılmamalı.","Aspirate and give 1 mL: LA should surround the nerve beneath omohyoid without spreading towards the upper trunk."],
      ["Genelde 5 mL yeter (görüntünün kaynağında hastaların %95'inde etkili hacim, %0,5 bupivakainle yaklaşık 3 mL hesaplanmış). Toplam dozu kiloya göre hesapla. Yüksek hacim frenik siniri tutabilir: solunum yedeği azsa düşük hacimde kal. Omuz için çoğunlukla aksiller sinir bloğuyla birleştirilir.","5 mL is usually enough (the source of this image estimated a volume effective in 95% of patients of about 3 mL with 0.5% bupivacaine). Calculate the total dose by weight. Larger volumes can involve the phrenic nerve: stay low when respiratory reserve is limited. For the shoulder it is usually combined with an axillary nerve block."]
    ],
    axn: [
      ["Hasta oturur ya da yan yatar, kolu gövdenin yanında, el karşı omuza doğru. Lineer prob seç.","Patient sitting or lateral, arm at the side with the hand towards the opposite shoulder. Choose a linear probe."],
      ["Probu omzun arkasına, akromiyonun altına, humerusa paralel koy.","Place the probe on the back of the shoulder, below the acromion, parallel to the humerus."],
      ["Parlak humerus çizgisini bul. Baş yuvarlaktır, boyunda içe kıvrılır: hedef düzey boyundur.","Find the bright line of the humerus. The head is round and curves inward at the neck: the neck is the target level."],
      ["Üstteki kalın deltoidi, altındaki teres minörü ve distalindeki trisepsi tanı.","Identify thick deltoid on top, teres minor beneath and triceps distal to it."],
      ["Teres minörün alt kenarında, humerus boynunun üzerinde renkli Doppler aç: posterior sirkumfleks humeral arteri bul.","At the lower edge of teres minor, over the neck of the humerus, turn on colour Doppler and find the posterior circumflex humeral artery."],
      ["Aksiller sinir arterin hemen kraniyalindedir. Göremiyorsan arteri hedef al.","The axillary nerve lies just cranial to the artery. If you cannot see it, use the artery as the landmark."],
      ["İğneyi düzlem içi ilerlet (bu görüntüde kraniyalden). Deltoidi geç, deltoid ile teres minör arasındaki planda, sinirin hemen kraniyalinde dur. Arterin altına ilerleme; bu görüntüdeki uç fazla derindedir.","Advance the needle in plane (from cranial in this image). Pass through deltoid and stop in the plane between deltoid and teres minor, just cranial to the nerve. Do not advance beneath the artery; the tip in this image is too deep."],
      ["Aspire et, 1–2 mL ver: LA deltoidi alttaki dokudan kaldırmalı ve arterin çevresine yayılmalı.","Aspirate and give 1–2 mL: LA should lift deltoid off the tissue beneath and spread around the artery."],
      ["Genelde 5–7 mL yeter (görüntünün kaynağında %0,5 ropivakain 15 mL). 10 mL ve üzeri kuadrilateral aralıktan posterior korda yayılıp radial siniri tutabilir (Price, ASRA). Toplam dozu kiloya göre hesapla. Suprascapular blokla birleştirirken iki dozu topla. Deltoid zayıflar: hastaya kolunu kaldıramayabileceğini söyle.","5–7 mL is usually enough (15 mL of 0.5% ropivacaine in the source of this image). 10 mL or more can spread through the quadrilateral space to the posterior cord and block the radial nerve (Price, ASRA). Calculate the total dose by weight. Add both doses together when combining with a suprascapular block. Deltoid will be weak: tell the patient they may not be able to lift the arm."]
    ]
  };
  var TIPS_ALL = ['Her blokta: monitörizasyon, damar yolu ve lipid emülsiyonu hazır olsun. Her 3–5 mL\'den önce aspirasyon yap, düşük enjeksiyon basıncı kullan, ucu her an gör. Açılar ve hacimler yol göstericidir; hastaya ve kurum protokolüne göre ayarla.',
    'For every block: monitoring, IV access and lipid emulsion ready. Aspirate before every 3–5 mL, keep injection pressure low and the tip in view. Angles and volumes are a guide; adjust to the patient and your institutional protocol.'];

  var CSS = '.usgr{margin:6px 0 14px;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--surface)}' +
    '.usgr .ur-h{display:flex;align-items:center;gap:8px;padding:9px 12px;font:600 14px var(--font-head,system-ui)}' +
    '.usgr .ur-h .ur-tag{margin-left:auto;font:600 11px var(--font-body,system-ui);color:var(--rec);background:var(--rec-bg);padding:2px 8px;border-radius:99px}' +
    '.usgr svg{display:block;width:100%;height:auto;background:#000}' +
    '.usgr .ur-lab,.usgr .ur-nd,.usgr .ur-tip,.usgr .ur-la{transition:opacity .45s ease}' +
    '.usgr .ur-nd path{stroke-dasharray:460;stroke-dashoffset:460;transition:stroke-dashoffset 1.8s ease-in-out}' +
    '.usgr[data-s="1"] .ur-nd path,.usgr[data-s="2"] .ur-nd path,.usgr[data-s="3"] .ur-nd path{stroke-dashoffset:0}' +
    '.usgr .ur-nd,.usgr .ur-tip,.usgr .ur-la{opacity:0}' +
    '.usgr[data-s="1"] .ur-nd,.usgr[data-s="2"] .ur-nd,.usgr[data-s="3"] .ur-nd{opacity:1}' +
    '.usgr[data-s="2"] .ur-tip,.usgr[data-s="3"] .ur-tip{opacity:1}' +
    '.usgr .ur-tip circle.p{transform-box:fill-box;transform-origin:center;animation:urp 1.6s ease-out infinite}' +
    '@keyframes urp{0%{transform:scale(.6);opacity:.9}100%{transform:scale(2.4);opacity:0}}' +
    '.usgr .ur-la ellipse{transform-box:fill-box;transform-origin:center;transform:scale(.12);transition:transform 2.6s cubic-bezier(.2,.7,.2,1)}' +
    '.usgr[data-s="3"] .ur-la{opacity:1}.usgr[data-s="3"] .ur-la ellipse{transform:scale(1)}' +
    '.usgr.nolab .ur-lab{opacity:0}.usgr.raw .ur-lay{display:none}' +
    '.usgr .ur-c{display:flex;flex-wrap:wrap;gap:6px;padding:10px 12px 4px}' +
    '.usgr .ur-c button{min-height:36px;padding:0 12px;border-radius:18px;border:1px solid var(--line);background:var(--soft);color:var(--fg);font:500 13px var(--font-body,system-ui);cursor:pointer}' +
    '.usgr .ur-c button[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.usgr .ur-c .ur-sp{flex:1}' +
    '.usgr .ur-t{padding:4px 12px 2px;font:14px/1.5 var(--font-body,system-ui);min-height:4.5em}' +
    '.usgr .ur-t b{font-family:var(--font-head,system-ui)}' +
    '.usgr .ur-tips{margin:4px 12px 8px;padding:10px 14px;border:1px solid var(--line);border-radius:10px;background:var(--soft)}' +
    '.usgr .ur-tips ol{margin:0;padding-left:1.4em;font:14px/1.55 var(--font-body,system-ui)}.usgr .ur-tips li{margin:4px 0}' +
    '.usgr .ur-tips p{margin:8px 0 0;font-size:12.5px;color:var(--muted)}' +
    '.usgr .ur-s{padding:6px 12px 10px;font-size:12px;color:var(--muted)}.usgr .ur-s a{color:inherit}' +
    '@media (prefers-reduced-motion:reduce){.usgr *{transition:none!important;animation:none!important}}';

  function css() { if (document.getElementById('usgr-css')) return; var s = document.createElement('style'); s.id = 'usgr-css'; s.textContent = CSS; document.head.appendChild(s); }

  /* Gömülü etiketlerin yalnızca harf piksellerini bulup çevredeki dokudan içe doğru doldurur (basit inpainting).
     Etiket pikseli: kutu içinde belirgin renkli (sarı, turuncu, yeşil) ya da çok parlak beyaz piksel; kenar yumuşaması için 2 px genişletilir.
     Doldurma: bilinmeyen pikseller, bilinen komşularının ortalamasıyla katman katman doldurulur; ardından komşu dokunun
     dalgalanması kadar hafif gren eklenir ki yama düz görünmesin. Sonuç bellekte tutulur. */
  var CLEAN = {}, BUSY = {};
  function clean(k) {
    if (BUSY[k]) return; BUSY[k] = 1; var d = R[k], im = new Image();
    function show(url) {
      if (url) CLEAN[k] = url;
      document.querySelectorAll('.usgr[data-k="' + k + '"] image.ur-img').forEach(function (e) { if (url) e.setAttribute('href', url); e.removeAttribute('opacity'); });
    }
    im.onerror = function () { show(null); };
    im.onload = function () {
      try {
        var W = im.naturalWidth, H = im.naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = H;
        var g = c.getContext('2d'); g.drawImage(im, 0, 0); var D = g.getImageData(0, 0, W, H), px = D.data;
        var bad = new Uint8Array(W * H), seed = 7;
        function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; }
        d.mask.forEach(function (m) {
          var x0 = Math.max(0, m[0] - 3), y0 = Math.max(0, m[1] - 3), x1 = Math.min(W - 1, m[2] + 3), y1 = Math.min(H - 1, m[3] + 3), x, y, i, r, gg, bb, mx, mn, hit = [];
          for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
            i = (y * W + x) * 4; r = px[i]; gg = px[i + 1]; bb = px[i + 2]; mx = Math.max(r, gg, bb); mn = Math.min(r, gg, bb);
            if (mx - mn > 38 || mn > 205) hit.push(y * W + x);
          }
          hit.forEach(function (j) { var jx = j % W, jy = (j / W) | 0, ax, ay; for (ay = -2; ay <= 2; ay++) for (ax = -2; ax <= 2; ax++) { var nx = jx + ax, ny = jy + ay; if (nx >= 0 && ny >= 0 && nx < W && ny < H) bad[ny * W + nx] = 1; } });
        });
        /* komşu dokunun dalgalanmasını (gren genliği) ölç */
        var todo = [], j; for (j = 0; j < W * H; j++) if (bad[j]) todo.push(j);
        var guard = 0;
        while (todo.length && guard++ < 60) {
          var next = [], fill = [];
          todo.forEach(function (j) {
            var jx = j % W, jy = (j / W) | 0, s = [0, 0, 0], n = 0, v = 0, ax, ay;
            for (ay = -1; ay <= 1; ay++) for (ax = -1; ax <= 1; ax++) {
              var nx = jx + ax, ny = jy + ay; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; var q = ny * W + nx; if (bad[q]) continue;
              var o = q * 4; s[0] += px[o]; s[1] += px[o + 1]; s[2] += px[o + 2]; v += px[o] * px[o]; n++;
            }
            if (n >= 2) { var m0 = s[0] / n, sd = Math.sqrt(Math.max(0, v / n - m0 * m0)); fill.push([j, s[0] / n, s[1] / n, s[2] / n, Math.min(sd, 18)]); } else next.push(j);
          });
          fill.forEach(function (f) { var o = f[0] * 4, gr = rnd() * f[4] * 0.9, l = (f[1] + f[2] + f[3]) / 3 + gr; px[o] = px[o + 1] = px[o + 2] = Math.max(0, Math.min(255, l)); bad[f[0]] = 0; });
          if (!fill.length) break; todo = next;
        }
        g.putImageData(D, 0, 0); show(c.toDataURL('image/jpeg', 0.92));
      } catch (e) { show(null); }
    };
    im.src = d.img;
  }

  var N = 0;
  function chip(l) {
    var t = EN() ? l[4] : l[3], fs = 15, wd = t.length * fs * 0.62 + 12, c = KC[l[0]];
    var tip = (EN() ? l[6] : l[5]);
    return '<g class="ur-lab">' + (tip ? '<title>' + esc(tip) + '</title>' : '') +
      '<rect x="' + (l[1] - wd / 2) + '" y="' + (l[2] - 11) + '" width="' + wd + '" height="22" rx="11" fill="rgba(8,14,18,.78)" stroke="' + c + '" stroke-width="1.4"/>' +
      '<text x="' + l[1] + '" y="' + (l[2] + 5) + '" text-anchor="middle" font-size="' + fs + '" font-weight="600" font-family="Inter,system-ui,sans-serif" fill="' + c + '">' + esc(t) + '</text></g>';
  }

  function html(k) {
    var d = R[k]; if (!d) return '';
    css(); var id = 'ur' + (++N), b = d.box;
    if (!CLEAN[k] && d.mask.length) clean(k);
    var n0 = d.needle[0], n1 = d.needle[1], la = d.la, st = d.steps[0];
    var svg = '<svg viewBox="' + b.join(' ') + '" role="img" aria-label="' + esc(w(d.title[0], d.title[1])) + '">' +
      '<defs><radialGradient id="' + id + 'g"><stop offset="0" stop-color="#020604" stop-opacity=".92"/><stop offset=".7" stop-color="#03140b" stop-opacity=".75"/><stop offset="1" stop-color="#27AE60" stop-opacity=".0"/></radialGradient></defs>' +
      '<image class="ur-img" href="' + (CLEAN[k] || d.img) + '" x="0" y="0" width="' + d.size[0] + '" height="' + d.size[1] + '"' + (CLEAN[k] || !d.mask.length ? '' : ' opacity="0"') + '/>' +
      '<g class="ur-lay">' +
      '<g' + (la.rot ? ' transform="rotate(' + la.rot + ' ' + la.cx + ' ' + la.cy + ')"' : '') + '><g class="ur-la"><ellipse cx="' + la.cx + '" cy="' + la.cy + '" rx="' + la.rx + '" ry="' + la.ry + '" fill="url(#' + id + 'g)" stroke="#27AE60" stroke-width="1.5" stroke-dasharray="5 4"/></g></g>' +
      '<g class="ur-nd"><path pathLength="460" d="M' + n0.join(' ') + 'L' + n1.join(' ') + '" stroke="#6FE3F5" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".85"/></g>' +
      '<g class="ur-tip"><circle class="p" cx="' + d.tip[0] + '" cy="' + d.tip[1] + '" r="9" fill="none" stroke="#6FE3F5" stroke-width="2"/><circle cx="' + d.tip[0] + '" cy="' + d.tip[1] + '" r="4.5" fill="#6FE3F5"/></g>' +
      d.lab.map(chip).join('') + '</g></svg>';
    var btns = d.steps.map(function (s, i) { return '<button type="button" data-ur="s" data-i="' + i + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + (i + 1) + '. ' + esc(w(s[0], s[1])) + '</button>'; }).join('');
    return '<div class="usgr" data-k="' + k + '" data-s="0">' +
      '<div class="ur-h">' + esc(w(d.title[0], d.title[1])) + '<span class="ur-tag">' + w('Gerçek görüntü', 'Real image') + '</span></div>' + svg +
      '<div class="ur-c">' + btns + '<span class="ur-sp"></span>' +
      '<button type="button" data-ur="play">▶ ' + w('Oynat', 'Play') + '</button>' +
      '<button type="button" data-ur="lab" aria-pressed="true">' + w('Etiketler', 'Labels') + '</button>' +
      '<button type="button" data-ur="raw" aria-pressed="false">' + w('Yalın görüntü', 'Plain image') + '</button>' +
      (TIPS[k] ? '<button type="button" data-ur="tip" aria-expanded="false" aria-controls="' + id + 't">💡 ' + w('İpuçları', 'Tips') + '</button>' : '') + '</div>' +
      '<p class="ur-t" aria-live="polite"><b>' + esc(w(st[0], st[1])) + ':</b> ' + esc(w(st[2], st[3])) + '</p>' +
      (TIPS[k] ? '<div class="ur-tips" id="' + id + 't" hidden><ol>' + TIPS[k].map(function (t) { return '<li>' + esc(w(t[0], t[1])) + '</li>'; }).join('') + '</ol><p>' + esc(w(TIPS_ALL[0], TIPS_ALL[1])) + '</p></div>' : '') +
      '<p class="ur-s">' + esc(EN() ? d.src.en : d.src.tr) + ' · <a href="' + d.src.url + '" target="_blank" rel="noopener">' + d.src.url.replace('https://', '') + '</a> · <a href="' + d.src.licUrl + '" target="_blank" rel="noopener">' + d.src.lic + '</a>. ' +
      (d.src.note ? w(d.src.note[0], d.src.note[1]) : w('Yazarların etiketleri kaldırıldı; etiketler, iğne izi ve LA yayılımı BlokNavi\'nin eğitim katmanıdır.', 'The authors\' labels were removed; labels, needle trace and LA spread are a BlokNavi teaching layer.')) + '</p></div>';
  }

  function go(el, i) {
    var d = R[el.getAttribute('data-k')]; i = Math.max(0, Math.min(d.steps.length - 1, i));
    el.setAttribute('data-s', i);
    el.querySelectorAll('[data-ur="s"]').forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-i') === i ? 'true' : 'false'); });
    var s = d.steps[i]; el.querySelector('.ur-t').innerHTML = '<b>' + esc(w(s[0], s[1])) + ':</b> ' + esc(w(s[2], s[3]));
  }
  function stop(el) { if (el._ut) { clearInterval(el._ut); el._ut = 0; var b = el.querySelector('[data-ur="play"]'); if (b) b.textContent = '▶ ' + w('Oynat', 'Play'); } }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-ur]'); if (!b) return;
    var el = b.closest('.usgr'); if (!el) return; var a = b.getAttribute('data-ur');
    if (a === 's') { stop(el); go(el, +b.getAttribute('data-i')); }
    else if (a === 'lab' || a === 'raw') {
      var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on);
      el.classList.toggle(a === 'lab' ? 'nolab' : 'raw', a === 'lab' ? !on : on);
    } else if (a === 'tip') {
      var op = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', op); b.setAttribute('aria-pressed', op);
      var p = el.querySelector('.ur-tips'); if (p) p.hidden = !op;
    } else if (a === 'play') {
      if (el._ut) { stop(el); return; }
      var n = R[el.getAttribute('data-k')].steps.length; go(el, 0);
      b.textContent = '■ ' + w('Durdur', 'Stop');
      el._ut = setInterval(function () { var s = +el.getAttribute('data-s'); if (s >= n - 1 || !el.isConnected) { stop(el); return; } go(el, s + 1); }, 3600);
    }
  });

  window.BNUSG = { html: html, has: function (k) { return !!R[k]; } };
})();
