/* BlokNavi – gerçekçi 3B anatomi görünümü (BodyParts3D tabanlı).
   Kemik, kas ve damarlar BodyParts3D'nin gerçek insan verisinden üretilmiş modelleridir
   (© DBCLS, CC BY-SA 2.1 JP; tools/bp3d-paket.mjs ile sadeleştirildi, app/anat/<bölge>.bin|json).
   BodyParts3D periferik sinirleri içermez: brakiyal pleksus kökleri/gövdeleri ve frenik sinir, aynı modeldeki
   skalen kaslar, transvers çıkıntılar, 1. kosta ve subklavyen arterden ölçülen işaret noktalarına göre çizilmiş
   şematik yollardır (koordinatlar BP3D mm). İğne ve LA yayılımı eğitim amaçlı temsildir. */
import * as THREE from './vendor/three.module.min.js';
import { setAtlasLook, leaderLayout, ATLAS_CSS, atlasPref, saveAtlasPref } from './atlas-style.js';

var EN = window.BN_LANG === 'en';
function w(tr, en) { return EN ? en : tr; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

/* malzeme renkleri: atlas tarzı, doğal tonlar */
var MAT = {
  bone: { c: 0xE9DFC6, r: 0.62, m: 0.0, cc: 0.15 },
  dm: { c: 0xA83E38, r: 0.48, m: 0.0, cc: 0.35, sh: 0.6 },
  sm: { c: 0xBF5A4E, r: 0.5, m: 0.0, cc: 0.35, sh: 0.6 },
  art: { c: 0xC8262E, r: 0.32, m: 0.0, cc: 0.6 },
  ven: { c: 0x3A5FA6, r: 0.34, m: 0.0, cc: 0.6 },
  nv: { c: 0xF0CF5A, r: 0.4, m: 0.0, cc: 0.4, em: 0x3a2a00 },
  pl: { c: 0x8FC7D6, r: 0.35, m: 0.0, cc: 0.5 },
  fas: { c: 0xDCD6C6, r: 0.4, m: 0.0, cc: 0.4 },
  org: { c: 0x8A4A42, r: 0.4, m: 0.0, cc: 0.5 },
  la: { c: 0x27AE60, r: 0.2, m: 0.0, cc: 0.2 }
};
var VEN = { ijv: 1, scv: 1, bas: 1, ptv: 1, ssv: 1, ivc: 1, rcv: 1, lcv2: 1 };

var GROUPS = [
  ['bone', 'Kemik', 'Bone'], ['dm', 'Derin kaslar', 'Deep muscles'], ['sm', 'Yüzeyel kaslar', 'Superficial muscles'],
  ['ves', 'Damarlar', 'Vessels'], ['nv', 'Sinirler', 'Nerves'], ['blk', 'İğne ve LA', 'Needle and LA']
];

/* ---- bölge: interskalen ---- */
var REG = {
  isb: {
    title: ['Gerçekçi 3B anatomi: interskalen bölge (sağ)', 'Realistic 3D anatomy: interscalene region (right)'],
    target: [-38, -84, 1388], cam: [-0.2, 0.06, 0.12], dist: 0.3,
    level: 1391, /* C6 transvers çıkıntı düzeyi (mm, BP3D z) */
    cut: { n: [0, -1, 0], d: -0.004, tr: 'C6 kesiti (USG düzlemi)', en: 'C6 section (ultrasound plane)' },
    note: ['Sinirler, iğne ve LA bu modeldeki kas ve kemik işaretlerine göre çizilmiş şematik eklemelerdir.', 'Nerves, needle and LA are schematic additions placed on this model\'s muscle and bone landmarks.'],
    /* sinir yolları: [id, grup, yarıçap mm, ad, noktalar (BP3D mm: x, y, z)] */
    nerves: [
      ['c5', 2.0, ['C5 kökü', 'C5 root'], [[-24, -74, 1410], [-30, -80, 1404], [-35, -83, 1398], [-43, -84, 1388], [-52, -85, 1376]]],
      ['c6', 2.2, ['C6 kökü', 'C6 root'], [[-25, -74, 1398], [-31, -80, 1393], [-37, -84, 1387], [-45, -85, 1378], [-53, -85, 1371]]],
      ['c7', 2.3, ['C7 kökü', 'C7 root'], [[-27, -72, 1386], [-33, -79, 1381], [-39, -84, 1376], [-48, -86, 1366], [-58, -87, 1357]]],
      ['c8', 2.3, ['C8 kökü', 'C8 root'], [[-30, -70, 1373], [-36, -78, 1369], [-43, -84, 1364], [-52, -86, 1355], [-60, -88, 1349]]],
      ['t1', 2.0, ['T1 kökü', 'T1 root'], [[-33, -67, 1356], [-40, -76, 1352], [-47, -83, 1350], [-55, -86, 1347], [-61, -88, 1346]]],
      ['ut', 3.0, ['Üst gövde (C5–C6)', 'Upper trunk (C5–C6)'], [[-52, -85, 1374], [-62, -87, 1362], [-75, -89, 1348], [-90, -92, 1335], [-104, -94, 1326]]],
      ['mt', 2.6, ['Orta gövde (C7)', 'Middle trunk (C7)'], [[-58, -87, 1357], [-68, -89, 1348], [-80, -91, 1338], [-95, -94, 1328], [-108, -96, 1320]]],
      ['lt', 2.8, ['Alt gövde (C8–T1)', 'Lower trunk (C8–T1)'], [[-60, -88, 1348], [-70, -90, 1342], [-82, -92, 1334], [-96, -95, 1324], [-110, -98, 1314]]],
      ['phr', 1.2, ['Frenik sinir (C3–C5)', 'Phrenic nerve (C3–C5)'], [[-33, -86, 1425], [-33, -89, 1410], [-31, -93, 1395], [-31, -97, 1378], [-30, -99, 1360], [-26, -101, 1340]]],
      ['dsn', 1.0, ['Dorsal skapular sinir (C5)', 'Dorsal scapular nerve (C5)'], [[-35, -80, 1403], [-42, -78, 1400], [-50, -74, 1394], [-58, -70, 1384]]]
    ],
    /* blok: iğne lateral-posteriordan düzlem içi, OSK içinden; uç C5–C6 arası */
    needle: { from: [-102, -64, 1393], tip: [-40, -84, 1392] },
    la: { at: [-41, -84, 1390], r: [7, 13, 6] },
    labels: [['sa'], ['sm'], ['scm'], ['c6'], ['sca'], ['cca'], ['clav'], ['n:c5'], ['n:c7'], ['n:ut'], ['n:phr']],
    steps: [
      ['Anatomi', 'Anatomy', 'Kökler C6 düzeyinde anterior ve orta skalen kaslar arasındaki oluktan çıkar. Frenik sinir anterior skalenin ön yüzünde iner. Vertebral arter C6 transvers foramenine girer.',
        'At C6 the roots leave through the groove between the anterior and middle scalene muscles. The phrenic nerve descends on the front of anterior scalene. The vertebral artery enters the C6 transverse foramen.'],
      ['İğne', 'Needle', 'İğne lateralden mediale, düzlem içi; orta skalen kas içinden geçer, uç C5 ile C6 kökleri arasında durur.',
        'The needle goes lateral to medial, in plane, through the middle scalene muscle; the tip stops between the C5 and C6 roots.'],
      ['LA yayılımı', 'LA spread', 'LA skalen oluk boyunca yukarı-aşağı yayılır ve C5–C6 köklerini çevreler. Fazla hacim anterior skalenin önüne taşarak frenik siniri tutabilir.',
        'LA spreads up and down the interscalene groove around the C5–C6 roots. Larger volumes reach in front of anterior scalene and can involve the phrenic nerve.']
    ]
  },

  /* Aşağıdaki bölgelerde sinir, iğne ve LA paket JSON'undaki "x" alanından gelir (tools/bp3d-paket.mjs, metre). */
  esp: {
    title: ['Gerçekçi 3B anatomi: erektör spina plan bloğu (T5, sağ)', 'Realistic 3D anatomy: erector spinae plane block (T5, right)'],
    cam: [-0.12, 0.06, -0.16], dist: 0.34,
    cut: { n: [1, 0, 0], d: 0.004, tr: 'Parasagital kesit (USG düzlemi)', en: 'Parasagittal section (ultrasound plane)' },
    labels: [['t5'], ['r5'], ['lng'], ['ilc'], ['trp'], ['rhm'], ['n:vFJ3169'], ['n:dFJ3169']],
    steps: [
      ['Anatomi', 'Anatomy', 'T5 transvers çıkıntısının (TP) arkasında erektör spina kasları (iliokostalis, longissimus, spinalis) uzanır; üstlerinde rhomboid majör ve trapez vardır. Spinal sinir foramenden çıkınca dorsal dal arkaya, ventral dal (interkostal sinir) kostanın alt kenarına gider.',
        'Behind the T5 transverse process (TP) lie the erector spinae muscles (iliocostalis, longissimus, spinalis), covered by rhomboid major and trapezius. After the foramen the spinal nerve gives a dorsal ramus backwards and a ventral ramus (intercostal nerve) along the lower border of the rib.'],
      ['İğne', 'Needle', 'Prob parasagital, orta hattın yaklaşık 3 cm lateralinde. İğne kraniyalden kaudale düzlem içi ilerler; trapez, rhomboid ve erektör spinayı geçip TP\'nin arka yüzüne değer.',
        'Probe parasagittal, about 3 cm from the midline. The needle advances cranial to caudal in plane, through trapezius, rhomboid and erector spinae, to touch the back of the TP.'],
      ['LA yayılımı', 'LA spread', 'LA erektör spina ile TP arasında kraniokaudal yayılır; dorsal dalları ve kısmen ventral dalları etkiler. Yayılımın paravertebral alana ulaşması değişkendir.',
        'LA spreads craniocaudally between erector spinae and the TP, reaching the dorsal rami and in part the ventral rami. How much reaches the paravertebral space varies.']
    ],
    note: ['Sinir yolları, iğne ve LA bu modelin T5–T6 vertebra ve kosta ölçülerine göre çizilmiş şematik eklemelerdir.',
      'Nerve paths, needle and LA are schematic additions placed on this model\'s T5–T6 vertebra and rib landmarks.']
  },
  tap: {
    title: ['Gerçekçi 3B anatomi: lateral TAP bloğu (sağ)', 'Realistic 3D anatomy: lateral TAP block (right)'],
    cam: [-0.2, 0.04, 0.1], dist: 0.34,
    cut: { n: [0, -1, 0], d: 0.0, tr: 'Transvers kesit (USG düzlemi)', en: 'Transverse section (ultrasound plane)' },
    labels: [['eo'], ['io'], ['ta'], ['hip'], ['r11'], ['n:t10'], ['n:t12'], ['n:ih']],
    steps: [
      ['Anatomi', 'Anatomy', 'Karın yan duvarı üç kas tabakasıdır: eksternal oblik, internal oblik ve transversus abdominis. T10–L1 sinirleri internal oblik ile transversus abdominis arasındaki düzlemde (TAP) öne doğru ilerler.',
        'The lateral abdominal wall has three muscle layers: external oblique, internal oblique and transversus abdominis. The T10–L1 nerves run forward in the plane between internal oblique and transversus abdominis (the TAP).'],
      ['İğne', 'Needle', 'Prob midaksiller hatta, kosta kenarı ile iliak krest arasında transvers. İğne önden (medialden) düzlem içi ilerler, eksternal ve internal obliği geçer.',
        'Probe transverse on the mid-axillary line between the costal margin and the iliac crest. The needle advances in plane from the front (medial), through external and internal oblique.'],
      ['LA yayılımı', 'LA spread', 'LA internal oblik ile transversus abdominis arasında mercek biçiminde yayılır ve bu düzlemdeki sinirleri kaplar. Lateral yaklaşım çoğunlukla T10–T12\'yi kapsar.',
        'LA spreads as a lens between internal oblique and transversus abdominis and bathes the nerves in this plane. The lateral approach mostly covers T10–T12.']
    ],
    note: ['BodyParts3D internal oblik ve transversus abdominis içermez: bu iki kas, modelin eksternal oblik kasının iç yüzeyinden türetilmiş şematik tabakalardır. Sinirler, iğne ve LA da şematiktir.',
      'BodyParts3D has no internal oblique or transversus abdominis: these two are schematic layers derived from the inner surface of the model\'s external oblique. Nerves, needle and LA are schematic too.']
  },
  acb: {
    title: ['Gerçekçi 3B anatomi: adduktör kanal bloğu (sağ uyluk)', 'Realistic 3D anatomy: adductor canal block (right thigh)'],
    hide: ['n:ifc'],
    cam: [0.13, 0.05, 0.16], dist: 0.46,
    cut: { n: [0, -1, 0], d: 0.0, tr: 'Uyluk ortası kesiti (USG düzlemi)', en: 'Mid-thigh section (ultrasound plane)' },
    labels: [['srt'], ['fa'], ['fv'], ['vm'], ['al'], ['fem'], ['n:sn'], ['n:nvm']],
    steps: [
      ['Anatomi', 'Anatomy', 'Adduktör kanal uyluk ortasında sartoriusun altındadır: lateralde vastus medialis, medialde ve arkada adduktör longus ve magnus. İçinde femoral arter ve ven, safen sinir ve vastus medialis siniri bulunur.',
        'The adductor canal lies under sartorius at mid-thigh, with vastus medialis laterally and adductor longus and magnus medially and behind. It holds the femoral artery and vein, the saphenous nerve and the nerve to vastus medialis.'],
      ['İğne', 'Needle', 'Prob uyluk ortasında transvers. İğne anterolateralden düzlem içi, sartoriusun altına ve femoral arterin lateraline ilerler.',
        'Probe transverse at mid-thigh. The needle advances in plane from anterolateral, under sartorius to the lateral side of the femoral artery.'],
      ['LA yayılımı', 'LA spread', 'LA sartorius altında femoral arteri çevreler ve kanal boyunca yayılır; safen siniri ve vastus medialis sinirini kapsar.',
        'LA surrounds the femoral artery under sartorius and spreads along the canal, covering the saphenous nerve and the nerve to vastus medialis.']
    ],
    note: ['Safen sinir, vastus medialis siniri, iğne ve LA bu modelin femoral arter hattına göre çizilmiş şematik eklemelerdir.',
      'Saphenous nerve, nerve to vastus medialis, needle and LA are schematic additions placed along this model\'s femoral artery.']
  },

  /* Kasık blokları "ing" paketini paylaşır (pkg); sinirler paketten, iğne ve LA buradan (BP3D mm) gelir. */
  fnb: {
    pkg: 'ing',
    title: ['Gerçekçi 3B anatomi: femoral sinir bloğu (sağ kasık)', 'Realistic 3D anatomy: femoral nerve block (right groin)'],
    cam: [-0.1, 0.1, 0.2], dist: 0.46,
    cut: { n: [0, -1, 0], d: -0.025, tr: 'İnguinal kıvrım kesiti (USG düzlemi)', en: 'Inguinal crease section (ultrasound plane)' },
    needle: { from: [-118, -150, 805], tip: [-68, -121, 805] },
    la: { at: [-62, -121, 806], r: [9, 5, 16] },
    labels: [['fa'], ['fv'], ['ili'], ['pso'], ['srt'], ['n:fn'], ['n:lfcn'], ['n:sap']],
    steps: [
      ['Anatomi', 'Anatomy', 'İnguinal kıvrımda femoral sinir, femoral arterin lateralinde, iliopsoasın üzerinde ve fasya iliakanın altındadır. Medialden laterale sıra: femoral ven, arter, sinir.',
        'At the inguinal crease the femoral nerve lies lateral to the femoral artery, on iliopsoas and under the fascia iliaca. From medial to lateral: femoral vein, artery, nerve.'],
      ['İğne', 'Needle', 'Prob inguinal kıvrımda transvers. İğne lateralden mediale düzlem içi ilerler, fasya iliakayı geçip sinirin lateral kenarına ulaşır.',
        'Probe transverse at the inguinal crease. The needle advances lateral to medial in plane, through the fascia iliaca to the lateral edge of the nerve.'],
      ['LA yayılımı', 'LA spread', 'LA fasya iliakanın altında siniri çevreler; arterin derinine ve sinirin üstüne yayılması beklenir.',
        'LA surrounds the nerve under the fascia iliaca, spreading deep to the artery and over the nerve.']
    ],
    note: ['Sinirler, iğne ve LA bu modelin iliopsoas, femoral arter ve kemik işaretlerine göre çizilmiş şematik eklemelerdir.',
      'Nerves, needle and LA are schematic additions placed on this model\'s iliopsoas, femoral artery and bony landmarks.']
  },
  fib: {
    pkg: 'ing',
    title: ['Gerçekçi 3B anatomi: fasya iliaka bloğu, infrainguinal (sağ)', 'Realistic 3D anatomy: fascia iliaca block, infrainguinal (right)'],
    cam: [-0.12, 0.1, 0.2], dist: 0.46,
    cut: { n: [0, -1, 0], d: -0.03, tr: 'İnguinal transvers kesit (USG düzlemi)', en: 'Inguinal transverse section (ultrasound plane)' },
    needle: { from: [-140, -150, 800], tip: [-96, -117, 800] },
    la: { at: [-86, -117, 806], r: [24, 4, 26] },
    labels: [['ili'], ['srt'], ['fa'], ['hip'], ['n:fn'], ['n:lfcn']],
    steps: [
      ['Anatomi', 'Anatomy', 'Fasya iliaka iliakus kasını örter. Femoral sinir bu fasyanın altında medialde, lateral femoral kutanöz sinir lateralde ASİS\'e yakın seyreder.',
        'The fascia iliaca covers iliacus. Under it the femoral nerve runs medially and the lateral femoral cutaneous nerve laterally, near the ASIS.'],
      ['İğne', 'Needle', 'Prob inguinal ligamentin hemen altında transvers. İğne lateral üçte birden düzlem içi ilerler, fasya iliakayı geçer ve iliakusun üzerinde durur.',
        'Probe transverse just below the inguinal ligament. The needle enters in plane from the lateral third, passes the fascia iliaca and stops on iliacus.'],
      ['LA yayılımı', 'LA spread', 'LA fasya iliaka ile iliakus arasında mediale (femoral sinir) ve laterale (lateral femoral kutanöz sinir) yayılır. Obturator sinire ulaşması güvenilir değildir.',
        'LA spreads between fascia iliaca and iliacus medially (femoral nerve) and laterally (lateral femoral cutaneous nerve). Reaching the obturator nerve is unreliable.']
    ],
    note: ['Sinirler, iğne ve LA bu modelin iliakus ve kemik işaretlerine göre çizilmiş şematik eklemelerdir; fasya iliaka ayrı çizilmemiştir.',
      'Nerves, needle and LA are schematic additions placed on this model\'s iliacus and bony landmarks; the fascia iliaca itself is not drawn.']
  },
  sifib: {
    pkg: 'ing',
    title: ['Gerçekçi 3B anatomi: suprainguinal fasya iliaka bloğu (sağ)', 'Realistic 3D anatomy: suprainguinal fascia iliaca block (right)'],
    cam: [-0.15, 0.05, 0.2], dist: 0.46,
    cut: { n: [1, 0, 0], d: 0.035, tr: 'Sagital oblik kesit (USG düzlemi)', en: 'Sagittal oblique section (ultrasound plane)' },
    needle: { from: [-112, -152, 790], tip: [-110, -121, 884] },
    la: { at: [-104, -114, 906], r: [20, 4, 36] },
    labels: [['ili'], ['srt'], ['hip'], ['tfl'], ['n:fn'], ['n:lfcn']],
    steps: [
      ['Anatomi', 'Anatomy', 'ASİS\'in medialinde, inguinal ligamentin üstünde iliakus kasını fasya iliaka örter. Sagital oblik görüntüde sartorius ve internal oblik kasın birleştiği "papyon" işareti görülür.',
        'Medial to the ASIS and above the inguinal ligament, iliacus is covered by the fascia iliaca. The sagittal oblique view shows the "bow tie" where sartorius and internal oblique meet.'],
      ['İğne', 'Needle', 'Prob ASİS\'in medialinde sagital oblik. İğne kaudalden kraniyale düzlem içi ilerler ve fasya iliakayı inguinal ligamentin üstünde deler.',
        'Probe sagittal oblique, medial to the ASIS. The needle advances caudal to cranial in plane and pierces the fascia iliaca above the inguinal ligament.'],
      ['LA yayılımı', 'LA spread', 'LA fasya iliakanın altında iliyak fossaya, kraniyale doğru yayılır; femoral ve lateral femoral kutanöz sinirlere infrainguinal yaklaşımdan daha güvenilir ulaşır.',
        'LA spreads cranially under the fascia iliaca into the iliac fossa and reaches the femoral and lateral femoral cutaneous nerves more reliably than the infrainguinal approach.']
    ],
    note: ['BodyParts3D inguinal ligament ve internal oblik kası içermez; sinirler, iğne ve LA şematiktir.',
      'BodyParts3D has no inguinal ligament or internal oblique here; nerves, needle and LA are schematic.']
  },
  peng: {
    pkg: 'ing',
    title: ['Gerçekçi 3B anatomi: PENG bloğu (sağ kalça)', 'Realistic 3D anatomy: PENG block (right hip)'],
    cam: [-0.12, 0.12, 0.2], dist: 0.44,
    cut: { n: [0, -1, 0], d: -0.015, tr: 'Transvers oblik kesit (USG düzlemi)', en: 'Transverse oblique section (ultrasound plane)' },
    needle: { from: [-150, -150, 818], tip: [-70, -112, 817] },
    la: { at: [-68, -110, 820], r: [15, 4, 12] },
    labels: [['pso'], ['hip'], ['fa'], ['fem'], ['n:fn'], ['n:afn'], ['n:aon']],
    steps: [
      ['Anatomi', 'Anatomy', 'Kalça ön kapsülü femoral, aksesuar obturator ve obturator sinirlerin eklem dallarıyla innerve olur. Bu dallar psoas tendonu ile pubik ramus arasında, AİİS ile iliopubik eminens arasından geçer.',
        'The anterior hip capsule is supplied by articular branches of the femoral, accessory obturator and obturator nerves. They pass between the psoas tendon and the pubic ramus, between the AIIS and the iliopubic eminence.'],
      ['İğne', 'Needle', 'Konveks prob AİİS hizasında, pubik ramusa paralel. İğne lateralden mediale düzlem içi, psoas tendonunun altına, iliopubik eminens üzerine ilerler.',
        'Curved probe at the level of the AIIS, parallel to the pubic ramus. The needle advances lateral to medial in plane to the plane beneath the psoas tendon, on the iliopubic eminence.'],
      ['LA yayılımı', 'LA spread', 'LA psoas tendonu ile periost arasında yayılır ve eklem dallarını kapsar; femoral sinirin motor liflerini büyük ölçüde korur.',
        'LA spreads between the psoas tendon and the periosteum and covers the articular branches, largely sparing the motor fibres of the femoral nerve.']
    ],
    note: ['Eklem dalları, sinirler, iğne ve LA bu modelin kemik işaretlerine göre çizilmiş şematik eklemelerdir.',
      'Articular branches, nerves, needle and LA are schematic additions placed on this model\'s bony landmarks.']
  },
  pop: {
    title: ['Gerçekçi 3B anatomi: popliteal siyatik blok (sağ diz arkası)', 'Realistic 3D anatomy: popliteal sciatic block (right knee)'],
    cam: [-0.1, 0.06, -0.2], dist: 0.5,
    cut: { n: [0, -1, 0], d: 0.0, tr: 'Bifurkasyon düzeyi kesiti (USG düzlemi)', en: 'Section at the bifurcation (ultrasound plane)' },
    labels: [['bfl'], ['smb'], ['st'], ['pv'], ['fem'], ['n:sci'], ['n:tib'], ['n:cpn']],
    steps: [
      ['Anatomi', 'Anatomy', 'Popliteal fossanın üst kısmında siyatik sinir lateralde biseps femoris, medialde semitendinozus ve semimembranozus arasındadır; popliteal damarların arkasında ve yüzeyelinde yer alır. Krizin 5–10 cm üstünde tibial ve ortak peroneal sinire ayrılır.',
        'In the upper popliteal fossa the sciatic nerve lies between biceps femoris laterally and semitendinosus and semimembranosus medially, behind and superficial to the popliteal vessels. It divides into the tibial and common peroneal nerves 5–10 cm above the crease.'],
      ['İğne', 'Needle', 'Prob popliteal fossada transvers. İğne lateralden düzlem içi, biseps femoris içinden geçerek sinirin lateral kenarına ilerler.',
        'Probe transverse in the popliteal fossa. The needle advances in plane from lateral, through biceps femoris, to the lateral edge of the nerve.'],
      ['LA yayılımı', 'LA spread', 'LA bifurkasyon düzeyinde ortak paranöral kılıfın içinde tibial ve ortak peroneal sinirleri birlikte çevreler ve kılıf boyunca yukarı-aşağı yayılır.',
        'At the bifurcation LA surrounds the tibial and common peroneal nerves together inside the common paraneural sheath and spreads up and down along it.']
    ],
    note: ['Sinirler, iğne ve LA bu modelin hamstring kasları ve popliteal ven hattına göre çizilmiş şematik eklemelerdir. BodyParts3D bu düzeyde popliteal arter içermez.',
      'Nerves, needle and LA are schematic additions placed between this model\'s hamstrings and along the popliteal vein. BodyParts3D has no popliteal artery at this level.']
  },
  pvb: {"title":["Gerçekçi 3B anatomi: torasik paravertebral blok (T5–T6, sağ)","Realistic 3D anatomy: thoracic paravertebral block (T5–T6, right)"],
    "cam":[-0.16,0.1,-0.18],"dist":0.34,
    "cut":{"n":[0,-1,0],"d":0.001,"tr":"Transvers kesit (USG düzlemi)","en":"Transverse section (ultrasound plane)"},
    "labels":[["t5"],["r5"],["r6"],["lng"],["trp"],["pleura"],["n:vFJ3169"],["n:dFJ3169"]],
    "steps":[["Anatomi","Anatomy","Paravertebral boşluk kama biçimlidir: medialde omur cismi ve foramen, önde-yanda paryetal plevra, arkada transvers çıkıntı ve superior kostotransvers bağ bulunur. Spinal sinir burada ventral ve dorsal dallarına ayrılır.","The paravertebral space is a wedge: vertebral body and foramen medially, parietal pleura anterolaterally, transverse process and superior costotransverse ligament posteriorly. The spinal nerve divides here into ventral and dorsal rami."],["İğne","Needle","İğne lateralden mediale, düzlem içi; kaslardan geçip transvers çıkıntının lateralinden boşluğun tepesine girer. Plevra hemen önündedir.","The needle runs lateral to medial in plane, through the muscles and past the transverse process into the apex of the space. The pleura lies immediately in front."],["LA yayılımı","LA spread","LA plevrayı öne iter, spinal siniri çevreler ve komşu seviyelere yukarı-aşağı yayılabilir. Epidural ve interkostal yayılım değişkendir.","LA pushes the pleura forward, surrounds the spinal nerve and may spread to adjacent levels. Epidural and intercostal spread vary."]],
    "note":["Plevra, sinir yolları, iğne ve LA bu modelin omur ve kosta ölçülerinden türetilmiş şematik eklemelerdir. Superior kostotransvers bağ ve sempatik zincir modelde yoktur.","Pleura, nerve paths, needle and LA are schematic additions derived from this model's vertebrae and ribs. The superior costotransverse ligament and sympathetic chain are not modelled."]},
  pecs1: {"pkg":"gog","title":["Gerçekçi 3B anatomi: PECS I (interpektoral plan, sağ)","Realistic 3D anatomy: PECS I (interpectoral plane, right)"],
    "cam":[-0.12,0.05,0.2],"dist":0.46,
    "cut":{"n":[0,-1,0],"d":0.012,"tr":"Transvers kesit (3. kosta düzeyi)","en":"Transverse section (3rd rib level)"},
    "needle":{"from":[-72,-216,1288],"tip":[-105.2,-152.8,1252]},"la":{"mesh":"la1"},
    "labels":[["pms"],["pmi"],["r3"],["clav"],["axa"],["tap"],["n:lpn"],["n:mpn"]],
    "steps":[["Anatomi","Anatomy","Pektoralis minör, pektoralis majörün altındadır. Lateral pektoral sinir torakoakromiyal arterin pektoral dalıyla birlikte iki kas arasında seyreder; medial pektoral sinir çoğunlukla pektoralis minörü deler.","Pectoralis minor lies beneath pectoralis major. The lateral pectoral nerve runs between the muscles with the pectoral branch of the thoracoacromial artery; the medial pectoral nerve usually pierces pectoralis minor."],["İğne","Needle","İğne medialden laterale, düzlem içi; pektoralis majörden geçip iki kas arasındaki plana ulaşır.","The needle runs medial to lateral in plane, through pectoralis major to the plane between the muscles."],["LA yayılımı","LA spread","LA pektoralis minörün ön yüzünde yassı bir tabaka hâlinde yayılır ve pektoral sinirleri etkiler.","LA spreads as a flat layer on the front of pectoralis minor and reaches the pectoral nerves."]],
    "note":["Sinirler, latissimus dorsi, iğne ve LA bu modelin kas ve kosta yüzeylerine göre çizilmiş şematik eklemelerdir.","Nerves, latissimus dorsi, needle and LA are schematic additions placed on this model's muscle and rib surfaces."]},
  pecs2: {"pkg":"gog","title":["Gerçekçi 3B anatomi: PECS II (pektoserratus planı, sağ)","Realistic 3D anatomy: PECS II (pectoserratus plane, right)"],
    "cam":[-0.18,0.04,0.16],"dist":0.46,
    "cut":{"n":[0,-1,0],"d":-0.008,"tr":"Transvers kesit (4. kosta düzeyi)","en":"Transverse section (4th rib level)"},
    "needle":{"from":[-92,-222,1276],"tip":[-114,-131.4,1232]},"la":{"mesh":"la2"},
    "labels":[["pms"],["pmi"],["sa"],["r4"],["lta"],["n:lpn"],["n:lc4"],["n:ltn"]],
    "steps":[["Anatomi","Anatomy","Pektoralis minörün altında serratus anterior ve kostalar yer alır. İnterkostal sinirlerin lateral kutanöz dalları orta aksiller hat çevresinde serratusu delip yüzeye çıkar; long torasik sinir serratusun üzerinde iner.","Serratus anterior and the ribs lie beneath pectoralis minor. The lateral cutaneous branches of the intercostal nerves pierce serratus near the mid-axillary line; the long thoracic nerve descends on serratus."],["İğne","Needle","İğne iki pektoral kası geçip pektoralis minörün altına, 3.–4. kosta düzeyine ulaşır.","The needle passes both pectoral muscles to reach beneath pectoralis minor at the 3rd–4th rib."],["LA yayılımı","LA spread","İki tabaka görülür: yüzeyde iki pektoral kas arası, derinde pektoralis minör ile serratus arası. Derin tabaka laterale, aksillaya doğru yayılır.","Two layers are shown: between the pectoral muscles and, deeper, between pectoralis minor and serratus. The deep layer spreads laterally towards the axilla."]],
    "note":["Sinirler, latissimus dorsi, iğne ve LA bu modelin kas ve kosta yüzeylerine göre çizilmiş şematik eklemelerdir.","Nerves, latissimus dorsi, needle and LA are schematic additions placed on this model's muscle and rib surfaces."]},
  sap: {"pkg":"gog","title":["Gerçekçi 3B anatomi: serratus anterior planı (5. kosta, sağ)","Realistic 3D anatomy: serratus anterior plane (5th rib, right)"],
    "cam":[-0.24,0.05,0.07],"dist":0.46,
    "cut":{"n":[0,-1,0],"d":-0.034,"tr":"Transvers kesit (5. kosta düzeyi)","en":"Transverse section (5th rib level)"},
    "needle":{"from":[-176,-150,1212],"tip":[-143.9,-97.9,1206]},"la":{"mesh":"la3"},
    "labels":[["sa"],["lat"],["r5"],["tda"],["pms"],["n:ltn"],["n:lc5"],["n:ic5"]],
    "steps":[["Anatomi","Anatomy","Serratus anterior kostaların dış yüzünü örter; arkada üzerini latissimus dorsi kapatır. Long torasik sinir ve interkostal sinirlerin lateral kutanöz dalları bu bölgededir.","Serratus anterior covers the outer surface of the ribs and is overlapped posteriorly by latissimus dorsi. The long thoracic nerve and the lateral cutaneous branches of the intercostal nerves lie here."],["İğne","Needle","İğne önden arkaya, düzlem içi; serratusun yüzeyine ulaşır. Derin yaklaşımda uç serratusu geçip kostaya dayanır.","The needle runs anterior to posterior in plane to the surface of serratus. For the deep approach the tip passes serratus and rests on the rib."],["LA yayılımı","LA spread","Yüzeyel planda LA serratus üzerinde geniş yayılır ve birkaç seviyenin lateral kutanöz dallarını tutabilir.","In the superficial plane LA spreads widely over serratus and can reach the lateral cutaneous branches of several levels."]],
    "note":["Sinirler, latissimus dorsi, iğne ve LA bu modelin kas ve kosta yüzeylerine göre çizilmiş şematik eklemelerdir.","Nerves, latissimus dorsi, needle and LA are schematic additions placed on this model's muscle and rib surfaces."]},
  ql1: {"pkg":"kar","ghost":["io","ta"],"title":["Gerçekçi 3B anatomi: QL1 (lateral QL, sağ)","Realistic 3D anatomy: QL1 (lateral QL, right)"],
    "cam":[-0.24,0.06,0.02],"dist":0.44,
    "cut":{"n":[0,-1,0],"d":0.007,"tr":"Transvers kesit (USG düzlemi)","en":"Transverse section (ultrasound plane)"},
    "needle":{"from":[-151.8,-110.6,992],"tip":[-78,-57,990]},"la":{"mesh":"la1"},
    "labels":[["ql"],["eo"],["io"],["ta"],["hip"],["r12"],["n:ih"],["n:t12"]],
    "steps":[["Anatomi","Anatomy","Kuadratus lumborum iliak krestten 12. kostaya uzanır. Önünde psoas majör ve böbrek, arkasında erektör spina, lateralinde karın yan duvarı kasları vardır. Subkostal, iliohipogastrik ve ilioinguinal sinirler ön yüzünü çaprazlar.","Quadratus lumborum runs from the iliac crest to the 12th rib. Psoas major and the kidney lie in front, erector spinae behind and the lateral wall muscles laterally. The subcostal, iliohypogastric and ilioinguinal nerves cross its anterior surface."],["İğne","Needle","İğne önden arkaya, düzlem içi; üç karın kasını eğik geçer ve transversus aponevrozunun derininde QL'nin lateral kenarına ulaşır.","The needle runs anterior to posterior in plane, crosses the three wall muscles obliquely and reaches the lateral border of QL deep to the transversus aponeurosis."],["LA yayılımı","LA spread","LA QL'nin anterolateral kenarında toplanır ve karın duvarı sinirlerini TAP'a girmeden önce etkiler.","LA collects at the anterolateral border of QL and reaches the abdominal wall nerves before they enter the TAP."]],
    "note":["Kuadratus lumborum, internal oblik, transversus abdominis, latissimus dorsi, sinirler, iğne ve LA BodyParts3D'de yoktur; modelin kemik ve kas sınırlarına göre türetilmiş şematik eklemelerdir.","BodyParts3D has no quadratus lumborum, internal oblique, transversus abdominis or latissimus dorsi. These, the nerves, needle and LA are schematic additions derived from the model's bone and muscle borders."]},
  ql2: {"pkg":"kar","ghost":["io","ta"],"title":["Gerçekçi 3B anatomi: QL2 (posterior QL, sağ)","Realistic 3D anatomy: QL2 (posterior QL, right)"],
    "cam":[-0.18,0.07,-0.16],"dist":0.44,
    "cut":{"n":[0,-1,0],"d":0.007,"tr":"Transvers kesit (USG düzlemi)","en":"Transverse section (ultrasound plane)"},
    "needle":{"from":[-132,-24,992],"tip":[-72.4,-47.3,990]},"la":{"mesh":"la2"},
    "labels":[["ql"],["lat"],["ilc"],["lng"],["hip"],["r12"],["l3"],["n:t12"]],
    "steps":[["Anatomi","Anatomy","Kuadratus lumborum iliak krestten 12. kostaya uzanır. Önünde psoas majör ve böbrek, arkasında erektör spina, lateralinde karın yan duvarı kasları vardır. Subkostal, iliohipogastrik ve ilioinguinal sinirler ön yüzünü çaprazlar.","Quadratus lumborum runs from the iliac crest to the 12th rib. Psoas major and the kidney lie in front, erector spinae behind and the lateral wall muscles laterally. The subcostal, iliohypogastric and ilioinguinal nerves cross its anterior surface."],["İğne","Needle","İğne düzlem içi, latissimus dorsinin altından QL'nin arka yüzüne ulaşır; kasın içine girmez.","The needle runs in plane beneath latissimus dorsi to the posterior surface of QL, without entering the muscle."],["LA yayılımı","LA spread","LA QL ile erektör spina arasında, torakolomber fasyanın orta tabakası boyunca yayılır.","LA spreads between QL and erector spinae along the middle layer of the thoracolumbar fascia."]],
    "note":["Kuadratus lumborum, internal oblik, transversus abdominis, latissimus dorsi, sinirler, iğne ve LA BodyParts3D'de yoktur; modelin kemik ve kas sınırlarına göre türetilmiş şematik eklemelerdir.","BodyParts3D has no quadratus lumborum, internal oblique, transversus abdominis or latissimus dorsi. These, the nerves, needle and LA are schematic additions derived from the model's bone and muscle borders."]},
  ql3: {"pkg":"kar","ghost":["io","ta","ql"],"title":["Gerçekçi 3B anatomi: QL3 (anterior QL, sağ)","Realistic 3D anatomy: QL3 (anterior QL, right)"],
    "cam":[-0.22,0.08,-0.07],"dist":0.46,
    "cut":{"n":[0,-1,0],"d":0.007,"tr":"Transvers kesit (USG düzlemi)","en":"Transverse section (ultrasound plane)"},
    "needle":{"from":[-104,2,992],"tip":[-63,-65.3,990]},"la":{"mesh":"la3"},
    "labels":[["ql"],["pso"],["kid"],["ilc"],["l3"],["l4"],["hip"],["n:ih"]],
    "steps":[["Anatomi","Anatomy","Kuadratus lumborum iliak krestten 12. kostaya uzanır. Önünde psoas majör ve böbrek, arkasında erektör spina, lateralinde karın yan duvarı kasları vardır. Subkostal, iliohipogastrik ve ilioinguinal sinirler ön yüzünü çaprazlar.","Quadratus lumborum runs from the iliac crest to the 12th rib. Psoas major and the kidney lie in front, erector spinae behind and the lateral wall muscles laterally. The subcostal, iliohypogastric and ilioinguinal nerves cross its anterior surface."],["İğne","Needle","İğne posteriordan girer, QL'yi boydan boya geçer ve ön fasyasının hemen dışında durur. Kesit görünümü yonca dizilimini gösterir.","The needle enters from posterior, passes right through QL and stops just beyond its anterior fascia. The section view shows the shamrock arrangement."],["LA yayılımı","LA spread","LA QL ile psoas arasında yayılır ve bu yüzü çaprazlayan subkostal, iliohipogastrik ve ilioinguinal sinirlere ulaşır. Lomber pleksusa yayılım bacakta güçsüzlük yapabilir.","LA spreads between QL and psoas and reaches the subcostal, iliohypogastric and ilioinguinal nerves crossing this surface. Spread to the lumbar plexus can weaken the leg."]],
    "note":["Kuadratus lumborum, internal oblik, transversus abdominis, latissimus dorsi, sinirler, iğne ve LA BodyParts3D'de yoktur; modelin kemik ve kas sınırlarına göre türetilmiş şematik eklemelerdir.","BodyParts3D has no quadratus lumborum, internal oblique, transversus abdominis or latissimus dorsi. These, the nerves, needle and LA are schematic additions derived from the model's bone and muscle borders."]},
  rsb: {"pkg":"kar","ghost":["ra","io"],"title":["Gerçekçi 3B anatomi: rektus kılıf bloğu (göbek üstü, sağ)","Realistic 3D anatomy: rectus sheath block (above the umbilicus, right)"],
    "cam":[-0.06,0.05,0.24],"dist":0.44,
    "cut":{"n":[0,-1,0],"d":0.008,"tr":"Transvers kesit (USG düzlemi)","en":"Transverse section (ultrasound plane)"},
    "needle":{"from":[-14,-233.4,996],"tip":[-38.7,-186.8,992]},"la":{"mesh":"la4"},
    "labels":[["ra"],["prs"],["alba"],["eo"],["ta"],["iea"],["n:t10"],["n:t9"]],
    "steps":[["Anatomi","Anatomy","Rektus abdominis ön ve arka kılıf arasında uzanır. Torakoabdominal sinirler lateralden kılıfa girer, kasın arkasında ilerler ve kası delip cilde çıkar. Arka kılıf arkuat çizgide biter; epigastrik damarlar kasın arkasındadır.","Rectus abdominis lies between the anterior and posterior sheaths. The thoracoabdominal nerves enter the sheath laterally, run behind the muscle and pierce it to reach the skin. The posterior sheath ends at the arcuate line; the epigastric vessels lie behind the muscle."],["İğne","Needle","İğne düzlem içi, ön kılıfı ve rektusu geçip kasın arka yüzünde durur. Burada medial giriş gösterilmiştir.","The needle runs in plane through the anterior sheath and rectus and stops at the back of the muscle. A medial entry is shown."],["LA yayılımı","LA spread","LA rektus ile arka kılıf arasında yukarı-aşağı yayılır ve birkaç seviyenin ön kutanöz dallarını tutar.","LA spreads up and down between rectus and the posterior sheath and reaches the anterior cutaneous branches of several levels."]],
    "note":["Rektus abdominis, arka kılıf, internal oblik, transversus abdominis, epigastrik arter yolu, sinirler, iğne ve LA modelin eksternal oblik ve linea alba yüzeylerinden türetilmiş şematik eklemelerdir.","Rectus abdominis, posterior sheath, internal oblique, transversus abdominis, the epigastric artery course, nerves, needle and LA are schematic additions derived from the model's external oblique and linea alba surfaces."]},
  ii: {"pkg":"kar","ghost":["io"],"title":["Gerçekçi 3B anatomi: ilioinguinal / iliohipogastrik blok (sağ)","Realistic 3D anatomy: ilioinguinal / iliohypogastric block (right)"],
    "cam":[-0.14,0.04,0.2],"dist":0.42,
    "cut":{"n":[0,-1,0],"d":-0.071,"tr":"Transvers kesit (SİAS düzeyi)","en":"Transverse section (ASIS level)"},
    "needle":{"from":[-97.5,-201,922],"tip":[-100.7,-149.1,914]},"la":{"mesh":"la5"},
    "labels":[["hip"],["eo"],["io"],["ta"],["ra"],["n:ih"],["n:ii"],["n:t12"]],
    "steps":[["Anatomi","Anatomy","İliohipogastrik ve ilioinguinal sinirler (L1) psoasın lateralinden çıkar, QL'nin önünden geçer ve iliak krest üzerinde transversus abdominisi deler. SİAS'ın medialinde internal oblik ile transversus arasında seyreder, sonra internal obliği delerler.","The iliohypogastric and ilioinguinal nerves (L1) emerge lateral to psoas, cross in front of QL and pierce transversus abdominis above the iliac crest. Medial to the ASIS they run between internal oblique and transversus, then pierce internal oblique."],["İğne","Needle","İğne SİAS'ın medialinden, düzlem içi; eksternal ve internal obliği geçip sinirlerin bulunduğu plana ulaşır. Periton transversusun hemen altındadır.","The needle enters medial to the ASIS in plane, through external and internal oblique to the plane of the nerves. Peritoneum lies just beneath transversus."],["LA yayılımı","LA spread","LA internal oblik ile transversus arasında iki siniri birlikte çevreler.","LA surrounds both nerves together between internal oblique and transversus."]],
    "note":["Rektus abdominis, arka kılıf, internal oblik, transversus abdominis, epigastrik arter yolu, sinirler, iğne ve LA modelin eksternal oblik ve linea alba yüzeylerinden türetilmiş şematik eklemelerdir.","Rectus abdominis, posterior sheath, internal oblique, transversus abdominis, the epigastric artery course, nerves, needle and LA are schematic additions derived from the model's external oblique and linea alba surfaces."]},
  mtapa: {"pkg":"kos","hide":["rau"],"ghost":["io"],"title":["Gerçekçi 3B anatomi: M-TAPA (perikondriyal, sağ)","Realistic 3D anatomy: M-TAPA (perichondrial, right)"],
    "cam":[-0.2,-0.04,0.22],"dist":0.42,
    "cut":{"n":[-0.375,0,-0.927],"d":-0.0053,"tr":"Sagital oblik kesit (USG düzlemi)","en":"Sagittal oblique section (ultrasound plane)"},
    "needle":{"from":[-139.3,-156.3,1002],"tip":[-107.4,-145.6,1043]},"la":{"mesh":"la1"},
    "labels":[["c10"],["c9"],["r10"],["eo"],["io"],["ta"],["n:ic8"],["n:ic9"]],
    "steps":[["Anatomi","Anatomy","Torakoabdominal sinirler (T7–T11) interkostal aralıktan çıkınca kostal kıkırdakların derininden geçer ve internal oblik ile transversus abdominis arasına girer. Transversus kıkırdakların iç yüzünden başlar.","After leaving the intercostal spaces the thoracoabdominal nerves (T7–T11) pass deep to the costal cartilages and enter the plane between internal oblique and transversus abdominis. Transversus arises from the inner surface of the cartilages."],["İğne","Needle","İğne kaudalden kraniyale, düzlem içi; karın kaslarını eğik geçip 10. kostal kıkırdağın alt yüzünün derinine ulaşır.","The needle runs caudal to cranial in plane, crosses the abdominal muscles obliquely and reaches a point deep to the undersurface of the 10th costal cartilage."],["LA yayılımı","LA spread","LA kıkırdak ile transversus arasında kosta kenarı boyunca yayılır ve birkaç torakoabdominal siniri birlikte etkiler.","LA spreads along the costal margin between cartilage and transversus and reaches several thoracoabdominal nerves together."]],
    "note":["8–10. kostal kıkırdaklar, internal oblik, transversus abdominis, rektus abdominis, sinirler, iğne ve LA BodyParts3D'de yoktur; modelin kosta ve eksternal oblik yüzeylerine göre türetilmiş şematik eklemelerdir.","BodyParts3D has no 8th–10th costal cartilages, internal oblique, transversus abdominis or rectus abdominis. These, the nerves, needle and LA are schematic additions derived from the model's rib and external oblique surfaces."]},
  ostap: {"pkg":"kos","hide":["rau"],"ghost":["eo"],"title":["Gerçekçi 3B anatomi: oblik subkostal TAP (OSTAP, sağ)","Realistic 3D anatomy: oblique subcostal TAP (OSTAP, right)"],
    "cam":[-0.12,-0.06,0.24],"dist":0.4,
    "cut":{"n":[0.66,-0.75,0],"d":-0.0115,"tr":"Kosta kenarına paralel oblik kesit (USG düzlemi)","en":"Oblique section parallel to the costal margin (ultrasound plane)"},
    "needle":{"from":[-44,-240,1114],"tip":[-64,-197.5,1096.5]},"la":{"at":[-68,-197.5,1092],"r":[17,12,2]},
    "labels":[["ra"],["ta"],["io"],["eo"],["c7"],["c8"],["xip"],["n:ic8"],["n:ic9"]],
    "steps":[["Anatomi","Anatomy","Torakoabdominal sinirler (T7–T11) kosta kenarının derininden çıkarak internal oblik ile transversus abdominis arasına girer ve medialde rektus kılıfına, rektus abdominisin arkasına ulaşır. Ksifoidin hemen altında transversus abdominis rektusun arkasında uzanır.","The thoracoabdominal nerves (T7–T11) emerge deep to the costal margin, enter the plane between internal oblique and transversus abdominis and medially reach the rectus sheath behind rectus abdominis. Just below the xiphoid, transversus abdominis lies behind rectus."],["İğne","Needle","İğne ksifoidin yanından, kosta kenarına paralel ve düzlem içi girer; rektus abdominisi geçip rektus ile transversus abdominis arasında durur.","The needle enters beside the xiphoid, in plane and parallel to the costal margin; it passes through rectus abdominis and stops between rectus and transversus abdominis."],["LA yayılımı","LA spread","LA rektus ile transversus abdominis arasında açılır; hidrodiseksiyonla kosta kenarı boyunca kaudolaterale, internal oblik ile transversus arasındaki plana uzatılır.","LA opens between rectus and transversus abdominis; with hydrodissection it is extended caudolaterally along the costal margin into the plane between internal oblique and transversus."]],
    "note":["8–10. kostal kıkırdaklar, internal oblik, transversus abdominis, rektus abdominis, sinirler, iğne ve LA BodyParts3D'de yoktur; modelin kosta ve eksternal oblik kas yüzeylerine göre türetilmiş şematik eklemelerdir.","BodyParts3D has no 8th–10th costal cartilages, internal oblique, transversus abdominis or rectus abdominis. These, the nerves, needle and LA are schematic additions derived from the model's rib and external oblique surfaces."]},
  eoi: {"pkg":"kos","hide":["rau"],"title":["Gerçekçi 3B anatomi: eksternal oblik interkostal (EOI) blok (sağ)","Realistic 3D anatomy: external oblique intercostal (EOI) block (right)"],
    "cam":[-0.2,0.06,0.22],"dist":0.42,
    "cut":{"n":[-0.53,0,-0.848],"d":0.0109,"tr":"Parasagital kesit (USG düzlemi)","en":"Parasagittal section (ultrasound plane)"},
    "needle":{"from":[-137,-189,1104],"tip":[-114.2,-171.3,1150]},"la":{"mesh":"la2"},
    "labels":[["r6"],["r7"],["r8"],["c7"],["eo"],["ei"],["n:lc7"],["n:ic7"]],
    "steps":[["Anatomi","Anatomy","Eksternal oblik alt kostaların dış yüzünden başlar. İnterkostal sinirlerin lateral kutanöz dalları orta aksiller hat yakınında interkostal kasları deler ve eksternal obliğin derininde öne ilerler.","External oblique arises from the outer surface of the lower ribs. The lateral cutaneous branches of the intercostal nerves pierce the intercostals near the mid-axillary line and run forward deep to external oblique."],["İğne","Needle","İğne USG örneğindeki gibi kaudal taraftan, düzlem içi girer ve 6. kostanın üzerinde durur. Kosta ucu plevradan korur.","As in the ultrasound example the needle enters in plane from the caudal side and stops over the 6th rib. The rib shields the pleura from the tip."],["LA yayılımı","LA spread","LA eksternal oblik ile kosta ve interkostal kaslar arasında yayılır; lateral dallara, değişken ölçüde ön dallara ulaşır.","LA spreads between external oblique and the ribs and intercostals, reaching the lateral branches and, variably, the anterior branches."]],
    "note":["8–10. kostal kıkırdaklar, internal oblik, transversus abdominis, rektus abdominis, sinirler, iğne ve LA BodyParts3D'de yoktur; modelin kosta ve eksternal oblik yüzeylerine göre türetilmiş şematik eklemelerdir.","BodyParts3D has no 8th–10th costal cartilages, internal oblique, transversus abdominis or rectus abdominis. These, the nerves, needle and LA are schematic additions derived from the model's rib and external oblique surfaces."]},
  tlip: {"pkg":"bel","ghost":["lng","ilc"],"title":["Gerçekçi 3B anatomi: TLIP bloğu (L3, sağ)","Realistic 3D anatomy: TLIP block (L3, right)"],
    "cam":[-0.12,0.1,-0.2],"dist":0.28,
    "cut":{"n":[0,-1,0],"d":0.003,"tr":"Transvers kesit (USG düzlemi)","en":"Transverse section (ultrasound plane)"},
    "needle":{"from":[-70,-2,985],"tip":[-17.2,-41.5,983]},"la":{"mesh":"la1"},
    "labels":[["mf"],["lng"],["ilc"],["l3"],["l4"],["pso"],["n:mb2"],["n:lb2"]],
    "steps":[["Anatomi","Anatomy","Lomber dorsal ramuslar transvers çıkıntının tabanından arkaya döner. Medial dal multifidusa, lateral dal longissimus ve iliokostalise gider; dalların uçları paraspinal kaslar, faset eklemler ve orta hat cildine ulaşır.","The lumbar dorsal rami turn back at the base of the transverse process. The medial branch goes to multifidus, the lateral branch to longissimus and iliocostalis; their endings reach the paraspinal muscles, facet joints and midline skin."],["İğne","Needle","İğne lateralden mediale, düzlem içi; iliokostalis ile longissimusu geçip multifidusun yanındaki fasyada durur. Spinal kanal medial ve derindedir.","The needle runs lateral to medial in plane through iliocostalis and longissimus and stops at the fascia beside multifidus. The spinal canal is medial and deep."],["LA yayılımı","LA spread","LA multifidus ile longissimus arasında yukarı-aşağı yayılır ve dorsal ramus dallarını tutar. Modifiye TLIP'te LA longissimus ile iliokostalis arasına verilir.","LA spreads up and down between multifidus and longissimus and reaches the dorsal ramus branches. In the modified TLIP, LA is given between longissimus and iliocostalis."]],
    "note":["Multifidus, dorsal ramuslar, iğne ve LA BodyParts3D'de yoktur; şematik eklemelerdir. Modelin longissimusu, multifidusa yer açmak için medialden kırpılmıştır.","Multifidus, the dorsal rami, needle and LA are not in BodyParts3D; they are schematic additions. The model's longissimus was trimmed medially to make room for multifidus."]},
  tfpb: {"pkg":"kar","ghost":["io","ta"],"title":["Gerçekçi 3B anatomi: transversalis fasya plan bloğu (sağ)","Realistic 3D anatomy: transversalis fascia plane block (right)"],
    "cam":[-0.24,0.06,0.02],"dist":0.44,
    "cut":{"n":[0,-1,0],"d":0.004,"tr":"Transvers kesit (USG düzlemi)","en":"Transverse section (ultrasound plane)"},
    "needle":{"from":[-148.7,-120.9,990],"tip":[-75.5,-64.8,987]},"la":{"mesh":"la6"},
    "labels":[["ta"],["io"],["eo"],["ql"],["hip"],["r12"],["n:ih"],["n:ii"]],
    "steps":[["Anatomi","Anatomy","Subkostal, iliohipogastrik ve ilioinguinal sinirler kuadratus lumborumun önünden geçer, transversalis fasya ile transversus abdominis arasında öne ilerler ve sonra transversusu delerek TAP'a girer.","The subcostal, iliohypogastric and ilioinguinal nerves cross in front of quadratus lumborum, run forward between transversalis fascia and transversus abdominis, then pierce transversus to enter the TAP."],["İğne","Needle","İğne önden arkaya, düzlem içi; üç kası eğik geçer ve transversusun arka ucunun derininde durur.","The needle runs anterior to posterior in plane, crosses the three muscles obliquely and stops deep to the posterior end of transversus."],["LA yayılımı","LA spread","LA transversusun derininde, sinirler TAP'a girmeden önce yayılır ve kuadratus lumborumun ön kenarına uzanabilir.","LA spreads deep to transversus before the nerves enter the TAP and may extend to the anterior border of quadratus lumborum."]],
    "note":["Kuadratus lumborum, internal oblik, transversus abdominis, latissimus dorsi, sinirler, iğne ve LA BodyParts3D'de yoktur; modelin kemik ve kas sınırlarına göre türetilmiş şematik eklemelerdir.","BodyParts3D has no quadratus lumborum, internal oblique, transversus abdominis or latissimus dorsi. These, the nerves, needle and LA are schematic additions derived from the model's bone and muscle borders."]},
  itp: {"pkg":"srt","ghost":["lng","ilc","sps","scap"],"title":["Gerçekçi 3B anatomi: ITP bloğu (T5–T6, sağ)","Realistic 3D anatomy: ITP block (T5–T6, right)"],
    "cam":[-0.12,0.08,-0.2],"dist":0.28,
    "cut":{"n":[1,0,0],"d":-0.0245,"tr":"Sagital kesit (USG düzlemi)","en":"Sagittal section (ultrasound plane)","la":1},
    "needle":{"from":[-32,40,1298],"tip":[-32,-24.6,1267]},"la":{"mesh":"la3"},
    "labels":[["t5"],["t6"],["r6"],["sctl"],["lng"],["pleura"],["n:vFJ3169"],["n:dFJ3169"]],
    "steps":[["Anatomi","Anatomy","İntertransvers doku kompleksi iki transvers çıkıntı arasındadır. Önünde superior kostotransvers ligaman, onun önünde paravertebral boşluk ve plevra bulunur. Dorsal ramus bu dokunun içinden arkaya geçer.","The intertransverse tissue complex lies between two transverse processes. In front of it is the superior costotransverse ligament, then the paravertebral space and pleura. The dorsal ramus passes back through this tissue."],["İğne","Needle","İğne kraniyalden kaudale, düzlem içi; iki transvers çıkıntı arasında ligamanın arkasında durur.","The needle runs cranial to caudal in plane and stops posterior to the ligament between two transverse processes."],["LA yayılımı","LA spread","LA ligamanın arkasında birikir; ligamandaki aralıklardan ve medialden paravertebral boşluğa geçebilir. Yayılım kişiden kişiye değişir.","LA collects behind the ligament and can pass into the paravertebral space through gaps in the ligament and medially. Spread varies between people."]],
    "note":["Plevra, superior kostotransvers ligaman, sinirler, iğne ve LA BodyParts3D'de yoktur; modelin omur, kosta ve kas yüzeylerine göre türetilmiş şematik eklemelerdir. Skapula modelde nötr konumdadır; kol öne alınınca laterale kayar. Kaslarla örtüşmemesi için 3 mm arkaya alınmıştır.","Pleura, superior costotransverse ligament, nerves, needle and LA are not in BodyParts3D; they are schematic additions derived from the model's vertebrae, ribs and muscles. The scapula is in neutral position; it moves laterally when the arm is brought forward. It was shifted 3 mm posteriorly to avoid overlapping the muscles."]},
  rib: {"pkg":"srt","title":["Gerçekçi 3B anatomi: romboid interkostal blok (sağ)","Realistic 3D anatomy: rhomboid intercostal block (right)"],
    "cam":[-0.12,0.05,-0.22],"dist":0.42,
    "cut":{"n":[1,0,0],"d":-0.0025,"tr":"Sagital kesit (USG düzlemi)","en":"Sagittal section (ultrasound plane)","la":1},
    "needle":{"from":[-53,40,1298],"tip":[-53.6,-3.7,1252]},"la":{"mesh":"la1"},
    "labels":[["rhm"],["trp"],["scap"],["r5"],["r6"],["ei"],["ilc"],["t5"]],
    "steps":[["Anatomi","Anatomy","Romboid majör T2–T5 dikensi çıkıntılarından skapulanın medial kenarına uzanır. Derininde kostalar ve interkostal kaslar vardır; interkostal sinirlerin lateral kutanöz dallarına giden yol bu plana komşudur.","Rhomboid major runs from the T2–T5 spinous processes to the medial border of the scapula. Deep to it lie the ribs and intercostals; this plane neighbours the route to the lateral cutaneous branches of the intercostal nerves."],["İğne","Needle","İğne kraniyalden kaudale, düzlem içi; trapez ve romboidi geçip interkostal kasların üzerinde durur.","The needle runs cranial to caudal in plane through trapezius and rhomboid and stops on the intercostal muscles."],["LA yayılımı","LA spread","LA romboidin altında yukarı, aşağı ve skapulanın altına doğru yayılır; erektor spina altına da uzanabilir.","LA spreads up, down and laterally beneath the scapula in the plane under rhomboid, and may extend beneath erector spinae."]],
    "note":["Plevra, superior kostotransvers ligaman, sinirler, iğne ve LA BodyParts3D'de yoktur; modelin omur, kosta ve kas yüzeylerine göre türetilmiş şematik eklemelerdir. Skapula modelde nötr konumdadır; kol öne alınınca laterale kayar. Kaslarla örtüşmemesi için 3 mm arkaya alınmıştır.","Pleura, superior costotransverse ligament, nerves, needle and LA are not in BodyParts3D; they are schematic additions derived from the model's vertebrae, ribs and muscles. The scapula is in neutral position; it moves laterally when the arm is brought forward. It was shifted 3 mm posteriorly to avoid overlapping the muscles."]},
  spsip: {"pkg":"srt","ghost":["sps"],"title":["Gerçekçi 3B anatomi: SPSIP bloğu (3. kosta, sağ)","Realistic 3D anatomy: SPSIP block (3rd rib, right)"],
    "target":[-66,-25,1296],"cam":[-0.1,0.09,-0.22],"dist":0.42,
    "cut":{"n":[1,0,0],"d":-0.0045,"tr":"Sagital kesit (USG düzlemi)","en":"Sagittal section (ultrasound plane)","la":1},
    "needle":{"from":[-49,30,1262],"tip":[-51.9,-29.2,1325]},"la":{"mesh":"la2"},
    "labels":[["sps"],["r2"],["r3"],["r4"],["rhm"],["scap"],["t3"]],
    "steps":[["Anatomi","Anatomy","Serratus posterior superior alt servikal ve üst torakal dikensi çıkıntılardan 2–5. kostalara uzanan ince bir kastır. Romboidlerin derininde, kostaların ve interkostal kasların hemen üzerindedir.","Serratus posterior superior is a thin muscle running from the lower cervical and upper thoracic spinous processes to ribs 2–5. It lies deep to the rhomboids, directly on the ribs and intercostals."],["İğne","Needle","İğne kaudalden kraniyale, düzlem içi; trapez ve romboidi geçip 3. kostaya dokunur.","The needle runs caudal to cranial in plane through trapezius and rhomboid and touches the 3rd rib."],["LA yayılımı","LA spread","LA kas ile kostalar arasında üst torakal düzeylere yayılır; boyun ve omuz arkasına uzanabilir.","LA spreads between the muscle and ribs across the upper thoracic levels and may extend towards the neck and back of the shoulder."]],
    "note":["Plevra, superior kostotransvers ligaman, sinirler, iğne ve LA BodyParts3D'de yoktur; modelin omur, kosta ve kas yüzeylerine göre türetilmiş şematik eklemelerdir. Skapula modelde nötr konumdadır; kol öne alınınca laterale kayar. Kaslarla örtüşmemesi için 3 mm arkaya alınmıştır.","Pleura, superior costotransverse ligament, nerves, needle and LA are not in BodyParts3D; they are schematic additions derived from the model's vertebrae, ribs and muscles. The scapula is in neutral position; it moves laterally when the arm is brought forward. It was shifted 3 mm posteriorly to avoid overlapping the muscles."]},
  icnb: {"pkg":"srt","ghost":["ilc","sps","scap"],"title":["Gerçekçi 3B anatomi: interkostal sinir bloğu (5. aralık, sağ)","Realistic 3D anatomy: intercostal nerve block (5th space, right)"],
    "cam":[-0.14,-0.02,-0.2],"dist":0.32,
    "cut":{"n":[1,0,0],"d":-0.0015,"tr":"Sagital kesit (USG düzlemi)","en":"Sagittal section (ultrasound plane)","la":1},
    "needle":{"from":[-54,38,1226],"tip":[-54.9,-22.1,1266.2]},"la":{"mesh":"la4"},
    "labels":[["r5"],["r6"],["ei"],["pleura"],["ilc"],["t5"],["n:vFJ3169"]],
    "steps":[["Anatomi","Anatomy","İnterkostal sinir, ven ve arterin altında, üstteki kostanın alt kenarı boyunca seyreder. Kosta açısında internal ve innermost interkostal kasların arasındadır; plevra hemen derinindedir.","The intercostal nerve runs below the vein and artery along the lower border of the upper rib. At the angle of the rib it lies between the internal and innermost intercostals, with pleura immediately deep."],["İğne","Needle","İğne kaudalden kraniyale, düzlem içi; 5. kostanın alt kenarının hemen altında durur.","The needle runs caudal to cranial in plane and stops just below the lower border of the 5th rib."],["LA yayılımı","LA spread","LA kostanın altında sinir boyunca yayılır ve plevrayı derine iter. Fazla hacim komşu aralıklara ve paravertebral boşluğa ulaşabilir.","LA spreads along the nerve beneath the rib and pushes the pleura deeper. Larger volumes may reach neighbouring spaces and the paravertebral space."]],
    "note":["Plevra, superior kostotransvers ligaman, sinirler, iğne ve LA BodyParts3D'de yoktur; modelin omur, kosta ve kas yüzeylerine göre türetilmiş şematik eklemelerdir. Skapula modelde nötr konumdadır; kol öne alınınca laterale kayar. Kaslarla örtüşmemesi için 3 mm arkaya alınmıştır.","Pleura, superior costotransverse ligament, nerves, needle and LA are not in BodyParts3D; they are schematic additions derived from the model's vertebrae, ribs and muscles. The scapula is in neutral position; it moves laterally when the arm is brought forward. It was shifted 3 mm posteriorly to avoid overlapping the muscles."]},
  rifpb: {"pkg":"kos","ghost":["rau","ra"],"title":["Gerçekçi 3B anatomi: rektointerkostal fasyal plan bloğu (sağ)","Realistic 3D anatomy: recto-intercostal fascial plane block (right)"],
    "cam":[-0.16,-0.02,0.24],"dist":0.42,
    "cut":{"n":[1,0,0],"d":-0.0445,"tr":"Sagital kesit (USG düzlemi)","en":"Sagittal section (ultrasound plane)","la":1},
    "needle":{"from":[-42,-242,1088],"tip":[-39.1,-213.4,1134]},"la":{"mesh":"la3"},
    "labels":[["c6"],["c7"],["c5"],["ra"],["xip"],["stn"],["eo"]],
    "steps":[["Anatomi","Anatomy","Rektus abdominis 5–7. kostal kıkırdakların ön yüzüne tutunur. İnterkostal sinirlerin ön kutanöz dalları epigastriumda bu bölgeden geçerek yüzeyelleşir.","Rectus abdominis attaches to the front of the 5th–7th costal cartilages. The anterior cutaneous branches of the intercostal nerves pass through this region to reach the epigastric surface."],["İğne","Needle","İğne kaudalden kraniyale, düzlem içi; rektusu geçip 7. kıkırdağın ön yüzünde durur.","The needle runs caudal to cranial in plane through rectus and stops on the front of the 7th cartilage."],["LA yayılımı","LA spread","LA rektusun altında 6–7. kıkırdakların ve aradaki interkostal kasın önüne yayılır.","LA spreads beneath rectus over the front of the 6th–7th cartilages and the intercostal muscle between them."]],
    "note":["8–10. kostal kıkırdaklar, internal oblik, transversus abdominis, rektus abdominis, sinirler, iğne ve LA BodyParts3D'de yoktur; modelin kosta, kıkırdak ve eksternal oblik yüzeylerine göre türetilmiş şematik eklemelerdir.","BodyParts3D has no 8th–10th costal cartilages, internal oblique, transversus abdominis or rectus abdominis. These, the nerves, needle and LA are schematic additions derived from the model's rib, cartilage and external oblique surfaces."]},
  scb: {"pkg":"ust","hide":["hum","bra","bas","cbm","bks","bkl","trl","tma","isp","ssp","sub","trt","pmj","pmk","pmin","axv","ssa"],"title":["Gerçekçi 3B anatomi: supraklaviküler blok (sağ)","Realistic 3D anatomy: supraclavicular block (right)"],
    "cam":[-0.2,0.12,0.06],"dist":0.26,"target":[-58,-94,1348],
    "cut":{"n":[1,0,0],"d":-0.04,"tr":"Sagital kesit (artere dik)","en":"Sagittal section (across the artery)"},
    "needle":{"from":[-62,-44,1374],"tip":[-60,-96.5,1342.6]},"la":{"at":[-61,-92.5,1349],"r":[12,10,6.5]},
    "labels":[["sca"],["r1"],["clav"],["sa"],["sm"],["pleura"],["n:ut"],["n:mt"],["n:lt"]],
    "steps":[["Anatomi","Anatomy","Pleksusun üç gövdesi 1. kostanın üzerinde, subklavyen arterin arka-lateralinde toplanır. Arter anterior skalenin arkasından geçer. Plevra kubbesi kostanın hemen medialinde ve altındadır.","The three trunks of the plexus gather on the first rib, posterolateral to the subclavian artery. The artery passes behind anterior scalene. The cupula of the pleura lies just medial to and below the rib."],["İğne","Needle","İğne lateralden mediale, düzlem içi ilerleyip gövdelerin arasında (nöral küme) durur; arter, kosta ve alt gövde arasındaki köşe cebine girmez.","The needle goes lateral to medial, in plane, and stops between the trunks (neural cluster); it does not enter the corner pocket between artery, rib and lower trunk."],["LA yayılımı","LA spread","LA gövdeleri sarar ve kostadan kaldırır. Medialde anterior skalenin önüne geçen LA frenik siniri tutabilir.","LA surrounds the trunks and lifts them off the rib. LA reaching the front of anterior scalene can involve the phrenic nerve."]],
    "note":["Pleksus, sinirler, plevra kubbesi, iğne ve LA BodyParts3D'de yoktur; modelin damar, kemik ve kaslarına göre türetilmiş şematik eklemelerdir. Pleksusun gövde–kord bölünmeleri çizilmemiştir. Kol modelde gövdenin yanındadır.","The plexus, nerves, cupula of the pleura, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's vessels, bones and muscles. The divisions between trunks and cords are not drawn. The arm is at the side in the model."]},
  icb: {"pkg":"ust","hide":["hum","bra","bas","cbm","bks","bkl","trl","tma","isp","ssp","trt","sa","sm","ssa","sca","scv"],"ghost":["pmin"],"title":["Gerçekçi 3B anatomi: infraklaviküler blok (sağ)","Realistic 3D anatomy: infraclavicular block (right)"],
    "cam":[-0.2,0.07,0.13],"dist":0.3,
    "cut":{"n":[1,0,0],"d":0.012,"tr":"Sagital kesit (artere dik)","en":"Sagittal section (across the artery)"},
    "needle":{"from":[-112,-119.5,1374],"tip":[-112,-85.5,1324]},"la":{"at":[-112,-88,1320],"r":[14,9,9]},
    "labels":[["axa"],["axv"],["clav"],["pmin"],["pmj"],["scap"],["n:lc"],["n:mc"],["n:pc"]],
    "steps":[["Anatomi","Anatomy","Klavikulanın altında pleksus üç kord halinde aksiller arteri çevreler: lateral kord kraniyalde, posterior kord arterin arkasında, medial kord arter ile ven arasında. Pektoralis majör ve minör önlerini örter.","Below the clavicle the plexus surrounds the axillary artery as three cords: the lateral cord cranially, the posterior cord behind the artery and the medial cord between artery and vein. Pectoralis major and minor cover them in front."],["İğne","Needle","İğne kraniyalden kaudale, düzlem içi; klavikulanın önünden geçip arterin arkasında durur.","The needle runs cranial to caudal in plane, passes in front of the clavicle and stops behind the artery."],["LA yayılımı","LA spread","LA arterin arkasından iki yana yayılıp üç kordu sarar.","LA spreads from behind the artery to both sides and surrounds the three cords."]],
    "note":["Pleksus, sinirler, plevra kubbesi, iğne ve LA BodyParts3D'de yoktur; modelin damar, kemik ve kaslarına göre türetilmiş şematik eklemelerdir. Pleksusun gövde–kord bölünmeleri çizilmemiştir. Kol modelde gövdenin yanındadır; kol 90° açılınca klavikula kalkar ve kordların arterle ilişkisi değişir.","The plexus, nerves, cupula of the pleura, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's vessels, bones and muscles. The divisions between trunks and cords are not drawn. The arm is at the side in the model; abducting it to 90° lifts the clavicle and changes how the cords relate to the artery."]},
  axb: {"pkg":"ust","hide":["r1","r2","sa","sm","scl","pleura","trt","ssp","isp","ssa","sca","scv","pmj","pmk","pmin"],"ghost":["bks","cbm"],"title":["Gerçekçi 3B anatomi: aksiller blok (sağ)","Realistic 3D anatomy: axillary block (right)"],
    "cam":[0.02,0.09,0.22],"dist":0.24,
    "cut":{"n":[0,-1,0],"d":-0.095,"tr":"Enine kesit (USG düzlemi)","en":"Transverse section (ultrasound plane)"},
    "needle":{"from":[-205,-97,1215],"tip":[-162.5,-69.8,1215]},"la":{"at":[-163,-75,1215],"r":[11,17,11]},
    "labels":[["bra"],["bas"],["hum"],["cbm"],["bks"],["trl"],["n:mn"],["n:un"],["n:rn"],["n:mcn"]],
    "steps":[["Anatomi","Anatomy","Aksillada median, ulnar ve radial sinir arterin çevresindedir. Muskulokutan sinir daha yukarıda ayrılır ve korakobrakiyal kasın içinden geçer; bu yüzden ayrı bloklanır.","In the axilla the median, ulnar and radial nerves surround the artery. The musculocutaneous nerve leaves higher up and passes through coracobrachialis, so it is blocked separately."],["İğne","Needle","İğne biseps tarafından, düzlem içi; arterin arkasına, radial sinire ilerler.","The needle comes from the biceps side, in plane, and passes behind the artery to the radial nerve."],["LA yayılımı","LA spread","LA önce radial sinirin, sonra ulnar ve median sinirin çevresini sarar. Muskulokutan sinire ayrı enjeksiyon yapılır.","LA surrounds the radial nerve first, then the ulnar and median nerves. The musculocutaneous nerve receives its own injection."]],
    "note":["Pleksus, sinirler, plevra kubbesi, iğne ve LA BodyParts3D'de yoktur; modelin damar, kemik ve kaslarına göre türetilmiş şematik eklemelerdir. Pleksusun gövde–kord bölünmeleri çizilmemiştir. Kol modelde gövdenin yanındadır; blok kol 90° açıkken yapılır.","The plexus, nerves, cupula of the pleura, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's vessels, bones and muscles. The divisions between trunks and cords are not drawn. The arm is at the side in the model; the block is done with the arm abducted to 90°."]},
  ssn: {"pkg":"ust","hide":["r1","r2","sa","sm","scl","pleura","pmj","pmk","pmin","cbm","bks","bkl","trl","tma","bra","bas","axa","axv","sca","scv","sub"],"ghost":["ssp"],"title":["Gerçekçi 3B anatomi: supraskapular sinir bloğu (posterior, sağ)","Realistic 3D anatomy: suprascapular nerve block (posterior, right)"],
    "cam":[-0.03,0.13,-0.2],"dist":0.3,
    "cut":{"n":[0,0,1],"d":0.028,"tr":"Koronal kesit (USG düzlemi)","en":"Coronal section (ultrasound plane)"},
    "needle":{"from":[-62,-47,1353],"tip":[-109,-47,1319]},"la":{"at":[-113,-46.5,1319.5],"r":[14,4.5,8]},
    "labels":[["ssa"],["scap"],["ssp"],["trt"],["clav"],["isp"],["n:ssn"]],
    "steps":[["Anatomi","Anatomy","Supraskapular sinir üst gövdeden ayrılır, çentikten (üst transvers ligamanın altından) geçip supraspinöz fossaya girer; arter çoğunlukla ligamanın üstünden geçer. Sinir fossa tabanında supraspinatusun altında laterale ilerler.","The suprascapular nerve leaves the upper trunk, passes through the notch beneath the superior transverse ligament and enters the supraspinous fossa; the artery usually passes above the ligament. The nerve runs laterally on the floor of the fossa beneath supraspinatus."],["İğne","Needle","İğne medialden laterale, düzlem içi; trapez ve supraspinatusu geçip fossa tabanında, kemiğin üzerinde durur.","The needle runs medial to lateral in plane through trapezius and supraspinatus and stops on the floor of the fossa, over bone."],["LA yayılımı","LA spread","LA supraspinatus ile kemik arasında fossa tabanı boyunca yayılır.","LA spreads along the floor of the fossa between supraspinatus and bone."]],
    "note":["Pleksus, sinirler, plevra kubbesi, iğne ve LA BodyParts3D'de yoktur; modelin damar, kemik ve kaslarına göre türetilmiş şematik eklemelerdir. Pleksusun gövde–kord bölünmeleri çizilmemiştir. Üst transvers skapular ligaman gösterilmemiştir.","The plexus, nerves, cupula of the pleura, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's vessels, bones and muscles. The divisions between trunks and cords are not drawn. The superior transverse scapular ligament is not shown."]},
  saphen: {"pkg":"diz","hide":["gm","gl","slg","smg","img","n:smn","n:sln","n:imn"],"title":["Gerçekçi 3B anatomi: safen sinir bloğu (distal uyluk, sağ)","Realistic 3D anatomy: saphenous nerve block (distal thigh, right)"],
    "cam":[0.14,0.12,0.16],"dist":0.38,"target":[-45,-102,490],
    "cut":{"n":[0,-1,0],"d":0.05,"tr":"Enine kesit (USG düzlemi)","en":"Transverse section (ultrasound plane)"},
    "needle":{"from":[-68,-165,500],"tip":[-40.5,-109.5,500]},"la":{"at":[-39,-107,500],"r":[7,22,6]},
    "labels":[["srt"],["vm"],["fa"],["dga"],["gsv"],["gr"],["am"],["fem"],["n:sn"]],
    "steps":[["Anatomi","Anatomy","Safen sinir femoral arterle birlikte sartoriusun altında iner. Adduktör hiatusta arter arkaya, dizin arkasına geçer; sinir ise sartoriusun altında medialde kalır ve inen genikülar artere komşu ilerler. Dizin altında büyük safen venle birlikte bacağın medialine iner.","The saphenous nerve descends with the femoral artery beneath sartorius. At the adductor hiatus the artery passes behind the knee, while the nerve stays medially beneath sartorius near the descending genicular artery. Below the knee it runs down the medial leg with the great saphenous vein."],["İğne","Needle","İğne lateralden mediale, düzlem içi; vastus medialisin içinden geçip sartoriusun altında, sinirin yanında durur.","The needle runs lateral to medial in plane, passes through vastus medialis and stops beneath sartorius beside the nerve."],["LA yayılımı","LA spread","LA sartoriusun altındaki planda siniri sarar ve plan boyunca yukarı-aşağı yayılır.","LA surrounds the nerve in the plane beneath sartorius and spreads up and down along it."]],
    "note":["Sinirler, iğne ve LA BodyParts3D'de yoktur; modelin damar, kemik ve kaslarına göre çizilmiş şematik eklemelerdir. Bacak modelde düzdür.","The nerves, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's vessels, bones and muscles. The leg is straight in the model."]},
  ipack: {"pkg":"diz","hide":["pat","dga","img","n:sln","n:imn","slg","n:sn"],"ghost":["smb","am","bfs"],"title":["Gerçekçi 3B anatomi: iPACK bloğu (sağ diz arkası)","Realistic 3D anatomy: iPACK block (back of the right knee)"],
    "cam":[0.06,0.13,-0.2],"dist":0.38,"target":[-68,-68,435],
    "cut":{"n":[0,-1,0],"d":-0.015,"tr":"Enine kesit (USG düzlemi)","en":"Transverse section (ultrasound plane)"},
    "needle":{"from":[-3,-67,437],"tip":[-75,-76,435]},"la":{"at":[-72,-76,435],"r":[17,12,3.6]},
    "labels":[["pa"],["pv"],["fem"],["smb"],["gm"],["bfl"],["n:tib"],["n:cpn"],["smg"]],
    "steps":[["Anatomi","Anatomy","Popliteal arter femurun arka yüzüne çok yakındır. Diz kapsülünün arkasına giden ince sinir dalları bu dar boşluktan geçer. Tibial ve ortak peroneal sinir damarların yüzeyelindedir.","The popliteal artery lies very close to the posterior femur. The fine branches to the posterior knee capsule pass through this narrow space. The tibial and common peroneal nerves are superficial to the vessels."],["İğne","Needle","İğne medialden, düzlem içi; femurun arka yüzüne paralel ilerleyip arter ile kemik arasında durur.","The needle comes from the medial side in plane, parallel to the posterior femur, and stops between artery and bone."],["LA yayılımı","LA spread","LA arter ile femur arasında yassı bir tabaka halinde yayılır; ana sinir gövdeleri korunur.","LA spreads as a flat layer between artery and femur; the main nerve trunks are spared."]],
    "note":["Sinirler, iğne ve LA BodyParts3D'de yoktur; modelin damar, kemik ve kaslarına göre çizilmiş şematik eklemelerdir. İğne burada medialden çizildi; gerçek USG görüntüsünde lateralden girer. Diz kapsülü ve kapsüle giden ince dallar gösterilmemiştir.","The nerves, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's vessels, bones and muscles. The needle is drawn from the medial side here; in the real ultrasound image it enters from lateral. The knee capsule and its fine branches are not shown."]},
  gnb: {"pkg":"diz","hide":["st","bfl","bfs","gm","gl","fa","fv","n:sci","n:cpn","n:sn","gsv","am"],"ghost":["srt","gr","smb","vm"],"title":["Gerçekçi 3B anatomi: genikülar sinir bloğu (superomedial, sağ)","Realistic 3D anatomy: genicular nerve block (superomedial, right)"],
    "cam":[0.2,0.06,0.14],"dist":0.34,"target":[-58,-85,410],
    "cut":{"n":[0,0,-1],"d":0.004,"tr":"Koronal kesit (USG düzlemi)","en":"Coronal section (ultrasound plane)"},
    "needle":{"from":[-4,-84,474],"tip":[-48,-84,424.5]},"la":{"at":[-44.5,-84,425],"r":[4.5,13,10]},
    "labels":[["smg"],["dga"],["img"],["fem"],["tib"],["pat"],["vm"],["n:smn"],["n:imn"]],
    "steps":[["Anatomi","Anatomy","Genikülar sinirler aynı adlı arterlerle birlikte kemiğe yapışık ilerler. Superomedial dal femur gövdesinin medial kondile genişlediği yerde, inferomedial dal tibianın medialindedir; superolateral dal karşı yandadır.","The genicular nerves run on bone with the arteries of the same name. The superomedial branch lies where the femoral shaft widens into the medial condyle, the inferomedial branch on the medial tibia, and the superolateral branch on the opposite side."],["İğne","Needle","İğne proksimalden distale, düzlem içi; superomedial arterin yanında femura değer.","The needle runs proximal to distal in plane and touches the femur beside the superomedial artery."],["LA yayılımı","LA spread","LA kas ile kemik arasında küçük bir birikim oluşturur. Aynı işlem superolateral ve inferomedial noktada yinelenir.","LA forms a small deposit between muscle and bone. The same is repeated at the superolateral and inferomedial points."]],
    "note":["Sinirler, iğne ve LA BodyParts3D'de yoktur; modelin damar, kemik ve kaslarına göre çizilmiş şematik eklemelerdir. Genikülar sinirlerin çıkış yeri kişiden kişiye değişir. Yan bağlar gösterilmemiştir.","The nerves, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's vessels, bones and muscles. The origin of the genicular nerves varies between people. The collateral ligaments are not shown."]},
  ankle: {"pkg":"aya","hide":[],"title":["Gerçekçi 3B anatomi: ayak bileği bloğu, tibial sinir (sağ)","Realistic 3D anatomy: ankle block, tibial nerve (right)"],
    "cam":[0.2,0.13,-0.08],"dist":0.34,"target":[-62,-68,15],
    "cut":{"n":[0,-1,0],"d":-0.005,"tr":"Enine kesit (USG düzlemi)","en":"Transverse section (ultrasound plane)"},
    "needle":{"from":[-30,-8,20],"tip":[-53,-47.4,15]},"la":{"at":[-54.5,-50,15],"r":[6,13,5.5]},
    "labels":[["pta"],["ptv"],["tib"],["ach"],["fhl"],["fdl"],["cal"],["n:tn"],["n:sn"],["gsv"]],
    "steps":[["Anatomi","Anatomy","Medial malleolün arkasında önden arkaya tibialis posterior, fleksör digitorum longus, posterior tibial damarlar, tibial sinir ve fleksör hallusis longus dizilir. Modeli döndürünce önde derin ve yüzeyel peroneal, dışta sural, içte safen sinir görülür.","Behind the medial malleolus, from front to back, lie tibialis posterior, flexor digitorum longus, the posterior tibial vessels, the tibial nerve and flexor hallucis longus. Rotate the model to see the deep and superficial peroneal nerves in front, the sural nerve laterally and the saphenous nerve medially."],["İğne","Needle","İğne posteriordan anteriora, düzlem içi; Aşil tendonunun medialinden geçip tibial sinirin yanında durur.","The needle runs posterior to anterior in plane, passes medial to the Achilles tendon and stops beside the tibial nerve."],["LA yayılımı","LA spread","LA tibial siniri halka halinde sarar. Diğer dört sinir kendi yerlerinde ayrıca bloklanır.","LA surrounds the tibial nerve in a ring. The other four nerves are blocked separately at their own sites."]],
    "note":["Sinirler, iğne ve LA BodyParts3D'de yoktur; modelin damar, kemik ve kaslarına göre çizilmiş şematik eklemelerdir. Fleksör retinakulum, ekstansör tendonların bir bölümü ve ayak parmakları gösterilmemiştir.","The nerves, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's vessels, bones and muscles. The flexor retinaculum, some extensor tendons and the toes are not shown."]},
  ccb: {"pkg":"ust","hide":["hum","bra","bas","cbm","bks","bkl","trl","tma","isp","ssp","trt","sa","sm","ssa","sub","sca","scv"],"ghost":["pmin","pmk"],"title":["Gerçekçi 3B anatomi: kostoklaviküler blok (sağ)","Realistic 3D anatomy: costoclavicular block (right)"],
    "cam":[-0.2,0.06,0.14],"dist":0.26,"target":[-92,-92,1328],
    "cut":{"n":[1,0,0],"d":-0.008,"tr":"Sagital kesit (kordlara dik)","en":"Sagittal section (across the cords)"},
    "needle":{"from":[-137,-114,1354],"tip":[-93,-82.5,1328.5]},"la":{"at":[-92,-82,1325.5],"r":[11,7,8]},
    "labels":[["clav"],["scl"],["axa"],["axv"],["r2"],["pmj"],["n:lc"],["n:pc"],["n:mc"]],
    "steps":[["Anatomi","Anatomy","Pleksus klavikulanın arkasından geçerken üç kord aksiller arterin lateralinde bir araya gelir. Önlerinde subklavius ve klavikula, arkalarında serratus anteriorun üst lifleri ve 2. kosta vardır.","As the plexus passes behind the clavicle, the three cords gather lateral to the axillary artery. Subclavius and the clavicle lie in front; the upper slips of serratus anterior and the second rib lie behind."],["İğne","Needle","İğne lateralden mediale, klavikulanın hemen altından ilerler ve kordların arasında durur.","The needle runs lateral to medial just below the clavicle and stops between the cords."],["LA yayılımı","LA spread","LA üç kordu birlikte sarar; kordlar yakın olduğu için tek enjeksiyon yeterli olabilir.","LA surrounds all three cords; because they lie close together, a single injection may be enough."]],
    "note":["Pleksus, sinirler, iğne ve LA BodyParts3D'de yoktur; modelin damar, kemik ve kaslarına göre çizilmiş şematik eklemelerdir. Kol modelde gövdenin yanındadır; blok kol 90° açıkken yapılır, bu durumda klavikula kalkar ve boşluk genişler. Serratus anterior gösterilmemiştir.","The plexus, nerves, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's vessels, bones and muscles. The arm is at the side in the model; the block is done with the arm abducted to 90°, which lifts the clavicle and widens the space. Serratus anterior is not shown."]},
  cpb: {"pkg":"ust","hide":["hum","bra","bas","cbm","bks","bkl","trl","tma","isp","ssp","trt","sa","sm","ssa","sub"],"ghost":["pmin"],"title":["Gerçekçi 3B anatomi: klavipektoral fasyal plan bloğu (sağ)","Realistic 3D anatomy: clavipectoral fascial plane block (right)"],
    "cam":[-0.2,0.05,0.16],"dist":0.28,"target":[-75,-118,1325],
    "cut":{"n":[1,0,0],"d":-0.025,"tr":"Sagital kesit (USG düzlemi)","en":"Sagittal section (ultrasound plane)"},
    "needle":{"from":[-75.5,-163,1291],"tip":[-75.5,-126,1330]},"la":{"at":[-75,-123.5,1334],"r":[15,8.5,4.5]},
    "labels":[["clav"],["scl"],["pmk"],["pmj"],["sca"],["scv"],["r1"],["pleura"],["n:lc"]],
    "steps":[["Anatomi","Anatomy","Klavipektoral fasya pektoralis majörün derininde uzanır, subklaviusu sarar ve klavikulaya tutunur. Subklavyen damarlar ve pleksus klavikulanın hemen arkasındadır.","The clavipectoral fascia lies deep to pectoralis major, encloses subclavius and attaches to the clavicle. The subclavian vessels and plexus are just behind the clavicle."],["İğne","Needle","İğne kaudalden kraniyale, düzlem içi; pektoralis majörü geçip klavikulanın ön yüzünde kemiğe değer.","The needle runs caudal to cranial in plane, passes through pectoralis major and touches bone on the front of the clavicle."],["LA yayılımı","LA spread","LA fasya ile periost arasında klavikulanın ön yüzü boyunca yayılır. Kırıkta medial ve lateralde iki ayrı enjeksiyon yapılır.","LA spreads between fascia and periosteum along the front of the clavicle. With a fracture, two separate injections are given, medial and lateral to it."]],
    "note":["Pleksus, sinirler, iğne ve LA BodyParts3D'de yoktur; modelin damar, kemik ve kaslarına göre çizilmiş şematik eklemelerdir. Klavipektoral fasyanın kendisi ve supraklaviküler sinirler gösterilmemiştir.","The plexus, nerves, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's vessels, bones and muscles. The clavipectoral fascia itself and the supraclavicular nerves are not shown."]},
  ssna: {"pkg":"omz","hide":["hum","dsp","dac","tmi","tma","trl","trs","pch","axa","n:axn","n:pc"],"ghost":["omo","trt"],"title":["Gerçekçi 3B anatomi: anterior supraskapular sinir bloğu (sağ)","Realistic 3D anatomy: anterior suprascapular nerve block (right)"],
    "cam":[-0.08,0.2,0.14],"dist":0.27,"target":[-76,-76,1345],
    "cut":{"n":[0,0,-1],"d":0.004,"tr":"Koronal kesit","en":"Coronal section"},
    "needle":{"from":[-114,-50,1378],"tip":[-77.5,-67.5,1346]},"la":{"at":[-75,-69,1344.5],"r":[10,4,7]},
    "labels":[["omo"],["clav"],["scap"],["sca"],["ssa"],["r1"],["msc"],["n:ut"],["n:ssn",[-66,-75,1347]]],
    "steps":[["Anatomi","Anatomy","Supraskapular sinir üst gövdeden ayrılır, omohyoidin alt karnının altından laterale ve arkaya geçer, skapula çentiğine girer. Posterior bloktaki hedef çentiğin ötesidir; anterior blokta sinir daha proksimalde, omohyoidin altında yakalanır.","The suprascapular nerve leaves the upper trunk, passes laterally and backwards beneath the inferior belly of omohyoid and enters the scapular notch. The posterior block targets it beyond the notch; the anterior block reaches it more proximally, beneath omohyoid."],["İğne","Needle","İğne lateralden mediale, klavikulanın üstünden girer ve omohyoidin altında, sinirin yanında durur.","The needle enters above the clavicle from lateral to medial and stops beneath omohyoid beside the nerve."],["LA yayılımı","LA spread","Küçük hacim siniri kasın altında sarar. Hacim artarsa LA üst gövdeye ve frenik sinire ulaşabilir.","A small volume surrounds the nerve beneath the muscle. Larger volumes can reach the upper trunk and the phrenic nerve."]],
    "note":["Pleksus, sinirler, iğne ve LA BodyParts3D'de yoktur; modelin damar, kemik ve kaslarına göre çizilmiş şematik eklemelerdir. Altındaki sinir görünsün diye omohyoid saydam gösterilmiştir. Frenik sinir ve üst transvers skapular ligaman gösterilmemiştir.","The plexus, nerves, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's vessels, bones and muscles. Omohyoid is shown translucent so that the nerve beneath is visible. The phrenic nerve and superior transverse scapular ligament are not shown."]},
  axn: {"pkg":"omz","hide":["clav","r1","asc","msc","omo","trt","sca","ssa","n:ut","n:mt","n:lt","n:ssn"],"ghost":["dsp","dac"],"title":["Gerçekçi 3B anatomi: aksiller sinir bloğu (posterior, sağ)","Realistic 3D anatomy: axillary nerve block (posterior, right)"],
    "cam":[-0.12,0.07,-0.22],"dist":0.32,"target":[-168,-55,1285],
    "cut":{"n":[1,0,0],"d":0.06,"tr":"Sagital kesit (USG düzlemi)","en":"Sagittal section (ultrasound plane)"},
    "needle":{"from":[-181,2,1324],"tip":[-180.5,-57.5,1293]},"la":{"at":[-179,-57,1291],"r":[10,11,4.5]},
    "labels":[["hum"],["tmi"],["tma"],["trl"],["scap"],["pch"],["dsp"],["axa"],["n:axn",[-186,-64,1297]]],
    "steps":[["Anatomi","Anatomy","Aksiller sinir posterior korddan ayrılır ve posterior sirkumfleks humeral arterle birlikte kuadrilateral aralıktan arkaya geçer. Aralığın üstünde teres minör, altında teres majör, medialinde trisepsin uzun başı, lateralinde humerus boynu vardır.","The axillary nerve leaves the posterior cord and passes backwards through the quadrilateral space with the posterior circumflex humeral artery. Teres minor lies above, teres major below, the long head of triceps medially and the neck of the humerus laterally."],["İğne","Needle","İğne arkadan, düzlem içi; deltoidi geçip teres minörün alt kenarında, sinire ve artere varmadan durur.","The needle comes from behind in plane, passes through deltoid and stops at the lower edge of teres minor, before reaching the nerve and artery."],["LA yayılımı","LA spread","LA deltoidin altında, humerus boynunun çevresinde sinir ve arteri sarar.","LA surrounds the nerve and artery beneath deltoid, around the neck of the humerus."]],
    "note":["Pleksus, sinirler, iğne ve LA BodyParts3D'de yoktur; modelin damar, kemik ve kaslarına göre çizilmiş şematik eklemelerdir. Deltoid saydam gösterilmiştir. Arter modelde teres minörün alt kenarına çok yakındır; kişiden kişiye değişir.","The plexus, nerves, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's vessels, bones and muscles. Deltoid is shown translucent. In the model the artery runs very close to the lower edge of teres minor; this varies between people."]},
  ftb: {"pkg":"acb","hide":["gsv","n:ifc"],"ghost":["srt"],"title":["Gerçekçi 3B anatomi: femoral üçgen bloğu (sağ uyluk)","Realistic 3D anatomy: femoral triangle block (right thigh)"],
    "cam":[-0.02,0.1,0.2],"dist":0.36,"target":[-62,-125,628],
    "cut":{"n":[0,-1,0],"d":0.026,"tr":"Enine kesit (USG düzlemi)","en":"Transverse section (ultrasound plane)"},
    "needle":{"from":[-104,-167,628],"tip":[-54.5,-129,627]},"la":{"at":[-53,-129,627],"r":[8.5,26,4.5]},
    "labels":[["srt"],["fa"],["fv"],["vm"],["al"],["rf"],["gr"],["n:sn"],["n:nvm"]],
    "steps":[["Anatomi","Anatomy","Femoral üçgen inguinal ligamanla başlar, sartoriusun medial kenarının adduktör longusun medial kenarıyla buluştuğu apekste biter. Apeksin hemen üstünde safen sinir ve vastus medialis siniri sartoriusun altında, femoral arterin lateralindedir.","The femoral triangle begins at the inguinal ligament and ends at the apex, where the medial border of sartorius meets the medial border of adductor longus. Just above the apex the saphenous nerve and nerve to vastus medialis lie beneath sartorius, lateral to the femoral artery."],["İğne","Needle","Prob apeksin 2–3 cm proksimalinde enine durur. İğne anterolateralden düzlem içi, sartoriusun altına ve arterin lateraline ilerler.","The probe lies transversely 2–3 cm proximal to the apex. The needle advances in plane from anterolateral, beneath sartorius to the lateral side of the artery."],["LA yayılımı","LA spread","LA sartorius altında, arterin lateralinde uzunlamasına yayılır. Fazla proksimale çıkarsa femoral sinirin kas dallarına ulaşabilir.","LA spreads lengthwise beneath sartorius, lateral to the artery. If it travels too far proximally it can reach the muscular branches of the femoral nerve."]],
    "note":["Sinirler, iğne ve LA BodyParts3D'de yoktur; modelin damar, kemik ve kaslarına göre çizilmiş şematik eklemelerdir. Sartorius saydam gösterilmiştir. Modelde sartorius arterin biraz lateralinde kalır; gerçekte bu düzeyde arteri örter.","The nerves, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's vessels, bones and muscles. Sartorius is shown translucent. In the model it sits slightly lateral to the artery; in life it covers the artery at this level."]},
  sci: {"pkg":"glt","ghost":["gmx"],"title":["Gerçekçi 3B anatomi: subgluteal siyatik sinir bloğu (sağ)","Realistic 3D anatomy: subgluteal sciatic nerve block (right)"],
    "cam":[-0.06,0.04,-0.24],"dist":0.42,"target":[-85,-40,785],
    "cut":{"n":[0,-1,0],"d":-0.023,"tr":"Enine kesit (USG düzlemi)","en":"Transverse section (ultrasound plane)"},
    "needle":{"from":[-166,-8,769],"tip":[-97.5,-38,768]},"la":{"at":[-92,-39.5,766],"r":[11,17,4.5]},
    "labels":[["fem",[-138,-55,795]],["hip",[-66,-33,775]],["gmx"],["qf"],["pir"],["gin"],["sac"],["bfl"],["n:sci",[-86,-33,797]]],
    "steps":[["Anatomi","Anatomy","Siyatik sinir pelvisten çıkar, piriformisin alt kenarında görünür. Gemelluslar ve kuadratus femorisin arkasından, gluteus maksimusun önünden iner. Büyük trokanter lateralinde, iskial tüberosite medialindedir.","The sciatic nerve leaves the pelvis and appears at the lower border of piriformis. It descends behind the gemelli and quadratus femoris and in front of gluteus maximus. The greater trochanter is lateral and the ischial tuberosity medial."],["İğne","Needle","İğne lateralden mediale, düzlem içi; gluteus maksimusu geçer ve sinirin lateral kenarında durur.","The needle runs lateral to medial in plane, passes through gluteus maximus and stops at the lateral edge of the nerve."],["LA yayılımı","LA spread","LA iki kas arasındaki planda sinirin çevresine ve boyunca yayılır.","LA spreads around and along the nerve in the plane between the two muscles."]],
    "note":["Sinirler, iğne ve LA BodyParts3D'de yoktur; modelin damar, kemik ve kaslarına göre çizilmiş şematik eklemelerdir. Gluteus maksimus saydam gösterilmiştir. Posterior femoral kutanöz sinir ve inferior gluteal damarlar gösterilmemiştir; sinirin medialindedirler.","The nerves, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's vessels, bones and muscles. Gluteus maximus is shown translucent. The posterior femoral cutaneous nerve and inferior gluteal vessels are not shown; they lie medial to the nerve."]},
  lfcn: {"pkg":"ing","hide":["eia","eiv","n:afn","n:aon","n:fnm","n:fnc","n:sap"],"title":["Gerçekçi 3B anatomi: lateral femoral kutanöz sinir bloğu (sağ)","Realistic 3D anatomy: lateral femoral cutaneous nerve block (right)"],
    "cam":[-0.12,0.06,0.2],"dist":0.36,"target":[-115,-125,850],
    "cut":{"n":[0,-1,0],"d":0.018,"tr":"Enine kesit (USG düzlemi)","en":"Transverse section (ultrasound plane)"},
    "needle":{"from":[-172,-155,850],"tip":[-130.5,-142.5,848.5]},"la":{"at":[-127,-141.5,847],"r":[7,15,3.8]},
    "labels":[["hip",[-130,-138,895]],["tfl"],["srt"],["rf"],["ili"],["fa"],["n:fn"],["n:lfcn",[-128.5,-141,830]]],
    "steps":[["Anatomi","Anatomy","LFKS iliakusun üzerinden geçer, SİAS'ın hemen medialinde inguinal ligamanın altından uyluğa çıkar. Sonra fasya latanın katları arasında, sartorius ile tensör fasya lata arasındaki tünelde iner.","The LFCN crosses iliacus and enters the thigh beneath the inguinal ligament just medial to the ASIS. It then descends within the layers of fascia lata, in the tunnel between sartorius and tensor fasciae latae."],["İğne","Needle","İğne SİAS'ın altında lateralden mediale, düzlem içi ve çok yatık ilerler.","The needle advances below the ASIS from lateral to medial, in plane and at a very shallow angle."],["LA yayılımı","LA spread","Küçük hacim iki kas arasındaki tüneli doldurur ve siniri sarar.","A small volume fills the tunnel between the two muscles and surrounds the nerve."]],
    "note":["Sinirler, iğne ve LA BodyParts3D'de yoktur; modelin damar, kemik ve kaslarına göre çizilmiş şematik eklemelerdir. Fasya lata, inguinal ligaman ve yağ dolu tünel çizilmemiştir. Modelde sinir kaslardan birkaç milimetre yüzeyeldedir.","The nerves, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's vessels, bones and muscles. Fascia lata, the inguinal ligament and the fat-filled tunnel are not drawn. In the model the nerve lies a few millimetres superficial to the muscles."]},
  lpb: {"pkg":"kar","hide":["alba","ra","prs","iea","r11","lat"],"ghost":["pso","ql","ilc","eo","io","ta"],"title":["Gerçekçi 3B anatomi: lomber pleksus bloğu, Shamrock (sağ)","Realistic 3D anatomy: lumbar plexus block, Shamrock (right)"],
    "cam":[-0.2,0.1,-0.17],"dist":0.4,"target":[-50,-70,972],
    "cut":{"n":[0,-1,0],"d":0,"tr":"Enine kesit (USG düzlemi)","en":"Transverse section (ultrasound plane)"},
    "nerves":[["l2n",1.8,["L2 kökü","L2 root"],[[-20,-76,1018],[-28,-77,1010],[-37,-78.5,999],[-45,-80,986]]],["l3n",2,["L3 kökü","L3 root"],[[-21,-74,984],[-32,-76,978],[-43,-79,970],[-50,-80.5,962]]],["l4n",1.9,["L4 kökü","L4 root"],[[-23,-72,950],[-36,-74,943],[-50,-78,935],[-60,-80,926]]],["fn",2.4,["Femoral sinir","Femoral nerve"],[[-45,-80,986],[-50,-80.5,962],[-56,-80,940],[-64,-81,918],[-72,-87,900],[-76,-93,882]]],["obt",1.4,["Obturator sinir","Obturator nerve"],[[-32,-76,978],[-38,-79,958],[-38,-82,930],[-37,-82,902],[-40,-80,880]]],["lfc",1.2,["Lateral femoral kutanöz sinir","Lateral femoral cutaneous nerve"],[[-37,-78.5,999],[-52,-80,978],[-66,-77,954],[-82,-78,930],[-98,-102,908],[-110,-121,893]]]],
    "needle":{"from":[-80,4,988],"tip":[-49.5,-75.5,985.5]},"la":{"at":[-47,-79.5,983],"r":[9,17,6.5]},
    "labels":[["pso"],["ql"],["l3"],["l4"],["lng"],["kid"],["hip"],["n:fn",[-53,-80.3,951]],["n:obt",[-38,-80,948]]],
    "steps":[["Anatomi","Anatomy","L2–L4 kökleri foramenlerden çıkar ve psoas majörün arka bölümünde birleşir. Femoral sinir psoasın lateral, obturator sinir medial kenarından; lateral femoral kutanöz sinir lateralden ayrılır. Önde böbreğin alt ucu ve periton vardır.","The L2–L4 roots leave the foramina and join in the posterior part of psoas major. The femoral nerve leaves psoas laterally, the obturator nerve medially and the lateral femoral cutaneous nerve laterally. The lower pole of the kidney and the peritoneum lie in front."],["İğne","Needle","Prob böğürde, iğne arkadadır. İğne erektör spinanın lateralinden, kuadratus lumborumun içinden geçip psoasın arka bölümünde durur.","The probe is on the flank and the needle enters from behind. It passes lateral to erector spinae, through quadratus lumborum, and stops in the posterior part of psoas."],["LA yayılımı","LA spread","LA psoasın içinde köklerin çevresinde yayılır. Mediale giderse foramenden epidural boşluğa ulaşabilir.","LA spreads within psoas around the roots. If it tracks medially it can reach the epidural space through the foramen."]],
    "note":["Sinirler, iğne ve LA BodyParts3D'de yoktur; modelin damar, kemik ve kaslarına göre çizilmiş şematik eklemelerdir. Kuadratus lumborum, internal oblik ve transversus abdominis de şematiktir. Psoas, kuadratus lumborum, iliokostalis ve karın yan duvarı kasları saydam gösterilmiştir. Büyük damarlar gösterilmemiştir; aort ve vena kava omur cisminin önündedir.","The nerves, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's vessels, bones and muscles. Quadratus lumborum, internal oblique and transversus abdominis are schematic too. Psoas, quadratus lumborum, iliocostalis and the lateral abdominal wall muscles are shown translucent. The great vessels are not shown; the aorta and vena cava lie in front of the vertebral bodies."]},
  sgb: {"pkg":"boy","title":["Gerçekçi 3B anatomi: stellat ganglion bloğu (sağ, C6)","Realistic 3D anatomy: stellate ganglion block (right, C6)"],
    "cam":[-0.14,0.05,0.2],"dist":0.24,"target":[-24,-92,1385],
    "cut":{"n":[0,-1,0],"d":0.008,"tr":"Enine kesit (USG düzlemi)","en":"Transverse section (ultrasound plane)"},
    "needle":{"from":[-80,-99,1394],"tip":[-20.5,-94.6,1393]},"la":{"at":[-18,-94.2,1388],"r":[7,15,2.2]},
    "labels":[["c6",[-28,-86,1392]],["c7"],["lcv",[-9,-92,1388]],["asc"],["ccu",[-25,-99,1412]],["ijv",[-32.5,-97,1412]],["scm"],["cri"],["r1"],["n:sg"],["n:sym",[-18.8,-93.6,1418]],["n:phr"]],
    "steps":[["Anatomi","Anatomy","Servikal sempatik zincir longus collinin önünde, prevertebral fasyanın altında iner. Stellat ganglion C7 transvers çıkıntısı ile 1. kosta boynunun önündedir. Önünde karotis ve juguler ven, medialinde trakea ve özofagus vardır.","The cervical sympathetic chain descends in front of longus colli beneath the prevertebral fascia. The stellate ganglion lies in front of the C7 transverse process and the neck of the first rib. The carotid and jugular vein are in front; the trachea and oesophagus are medial."],["İğne","Needle","İğne C6 düzeyinde lateralden, düzlem içi; juguler ven ile karotisin derininden, anterior skalenin önünden geçer.","At C6 the needle enters in plane from lateral and passes deep to the jugular vein and carotid, in front of anterior scalene."],["LA yayılımı","LA spread","LA longus collinin önünde aşağı yayılır ve C7–T1'deki gangliona ulaşır. Laterale taşarsa frenik siniri, mediale taşarsa rekürren laringeal siniri tutabilir.","LA tracks down in front of longus colli to the ganglion at C7–T1. If it spreads laterally it can reach the phrenic nerve; medially, the recurrent laryngeal nerve."]],
    "note":["Sinirler, iğne ve LA BodyParts3D'de yoktur; modelin damar, kemik ve kaslarına göre çizilmiş şematik eklemelerdir. C6 düzeyindeki karotis ve juguler ven de şematiktir; model bu damarları C7'nin üstünde içermez. Longus colli sol modelin aynasıdır. Tiroid, özofagus ve rekürren laringeal sinir gösterilmemiştir.","The nerves, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's vessels, bones and muscles. The carotid and jugular vein at C6 are schematic too; the model lacks them above C7. Longus colli is a mirror image of the left model. The thyroid, oesophagus and recurrent laryngeal nerve are not shown."]},
  scp: {"pkg": "isb", "ghost": ["scm"], "title": ["Gerçekçi 3B anatomi: servikal pleksus bloğu (sağ, C4, ara yaklaşım)", "Realistic 3D anatomy: cervical plexus block (right, C4, intermediate approach)"], "cam": [-0.2, 0.05, 0.12], "dist": 0.26, "target": [-42, -84, 1420], "cut": {"n": [0, -1, 0], "d": 0.023, "tr": "Enine kesit (USG düzlemi, C4)", "en": "Transverse section (ultrasound plane, C4)"}, "nerves": [["sct", 1.4, ["Servikal pleksus (C2–C4 ön dalları)", "Cervical plexus (C2–C4 anterior rami)"], [[-26, -78, 1425], [-33, -80, 1421], [-41, -84, 1420], [-46, -87, 1418]]], ["gan", 1.0, ["Büyük aurikular sinir (C2–C3)", "Great auricular nerve (C2–C3)"], [[-46, -87, 1420], [-49, -91, 1432], [-50, -95, 1450], [-50, -97, 1470], [-49, -96, 1495]]], ["lon", 0.8, ["Küçük oksipital sinir (C2)", "Lesser occipital nerve (C2)"], [[-46, -86, 1422], [-48, -81, 1440], [-50, -73, 1460], [-48, -63, 1485]]], ["tcn", 0.8, ["Transvers servikal sinir (C2–C3)", "Transverse cervical nerve (C2–C3)"], [[-46, -88, 1417], [-48, -97, 1416], [-43, -108, 1414], [-33, -115, 1412], [-20, -118, 1410]]], ["scn", 1.0, ["Supraklaviküler sinirler (C3–C4)", "Supraclavicular nerves (C3–C4)"], [[-46, -87, 1415], [-52, -89, 1398], [-60, -96, 1378], [-70, -106, 1360]]], ["phr", 1.0, ["Frenik sinir (C3–C5)", "Phrenic nerve (C3–C5)"], [[-31, -88, 1430], [-31, -89, 1418], [-31, -93, 1395], [-31, -97, 1378]]]], "needle": {"from": [-96, -72, 1418], "tip": [-42.5, -83, 1418]}, "la": {"at": [-43, -83.5, 1418], "r": [5, 14, 3]}, "labels": [["scm"], ["lev"], ["sm"], ["sa"], ["c4", [-24, -70, 1418]], ["c3"], ["omo"], ["n:sct", [-44, -85, 1419]], ["n:gan"], ["n:lon"], ["n:tcn"], ["n:scn"], ["n:phr"]], "steps": [["Anatomi", "Anatomy", "C2–C4 spinal sinirlerinin ön dalları servikal pleksusu oluşturur. Duyusal (süperfisyal) dallar sternokleidomastoid kasın (SKM) arka kenarının orta noktasında (punctum nervosum) yüzeyelleşir: küçük oksipital ve büyük aurikular sinir yukarı, transvers servikal sinir öne, supraklaviküler sinirler aşağı seyreder. Bu dallar SKM'nin derininde, derin servikal fasyanın yüzeyel (yatırım) yaprağı ile prevertebral fasya arasındaki kompartmandadır. Frenik sinir prevertebral fasyanın derininde, anterior skalenin önündedir.", "The anterior rami of the C2–C4 spinal nerves form the cervical plexus. The sensory (superficial) branches emerge at the midpoint of the posterior border of sternocleidomastoid (SCM), the punctum nervosum: the lesser occipital and great auricular nerves run upward, the transverse cervical nerve forward and the supraclavicular nerves downward. These branches lie deep to the SCM, in the compartment between the investing layer of the deep cervical fascia and the prevertebral fascia. The phrenic nerve lies deep to the prevertebral fascia, in front of anterior scalene."], ["İğne", "Needle", "Prob C4 düzeyinde SKM'nin arka kenarının orta noktasında enine durur. İğne lateralden, düzlem içi ilerler ve SKM'nin derin yüzü ile prevertebral fasyanın örttüğü levator skapula ve orta skalen arasındaki planda durur (ara blok). Prevertebral fasya geçilmez.", "The probe lies transversely at the midpoint of the posterior border of the SCM at C4. The needle advances in plane from lateral and stops in the plane between the deep surface of the SCM and levator scapulae and middle scalene, which are covered by the prevertebral fascia (intermediate block). The prevertebral fascia is not crossed."], ["LA yayılımı", "LA spread", "En olası yayılım bu planda kraniokaudal yöndedir ve süperfisyal dalları sarar. Daha az olası olarak yatırım fasyasını geçerek deri altına yayılır. Kadavrada prevertebral fasya boya geçirmemiştir; bu nedenle frenik sinir ve derin servikal pleksus çoğunlukla korunur.", "The most likely spread is craniocaudal within this plane, surrounding the superficial branches. Less likely, it crosses the investing fascia into the subcutaneous tissue. In cadavers the prevertebral fascia did not let dye through, so the phrenic nerve and the deep cervical plexus are usually spared."]], "note": ["Sinirler, iğne ve LA BodyParts3D'de yoktur; modelin kas, kemik ve damarlarına göre çizilmiş şematik eklemelerdir. Bu pakette karotis ve internal juguler ven C4 düzeyinde yer almaz; karotis kesitte medialde olmalıdır. SKM yarı saydam gösterilmiştir. Platisma ve eksternal juguler ven gösterilmemiştir.", "The nerves, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's muscles, bones and vessels. In this package the carotid and internal jugular vein do not extend to C4; in the section the carotid would lie medially. The SCM is shown translucent. The platysma and external jugular vein are not shown."]},
  scpb: {"pkg": "boy", "title": ["Gerçekçi 3B anatomi: yüzeyel servikal pleksus bloğu (sağ, C4–C5)", "Realistic 3D anatomy: superficial cervical plexus block (right, C4–C5)"], "cam": [-0.2, 0.05, 0.16], "dist": 0.22, "target": [-38, -90, 1420], "cut": {"n": [0, -1, 0], "d": 0.035, "tr": "Enine kesit (USG düzlemi)", "en": "Transverse section (ultrasound plane)"}, "needle": {"from": [-80, -80, 1421], "tip": [-49.5, -88, 1420]}, "la": {"at": [-50, -89, 1420], "r": [6, 12, 1.8]}, "nerves": [["cps", 1.2, ["Servikal pleksus yüzeyel dalları (şematik)", "Superficial cervical plexus branches (schematic)"], [[-28, -80, 1445], [-36, -82, 1432], [-42, -85, 1423], [-47, -89, 1418], [-49, -95, 1414], [-47, -103, 1410]]], ["scl", 0.9, ["Supraklaviküler sinirler (şematik)", "Supraclavicular nerves (schematic)"], [[-47, -89, 1418], [-51, -86, 1404], [-56, -82, 1388], [-60, -80, 1372]]], ["phr", 1.0, ["Frenik sinir", "Phrenic nerve"], [[-33, -86, 1425], [-33, -88, 1410], [-33, -92.5, 1394], [-35.5, -95.5, 1378]]]], "labels": [["scm"], ["ijv", [-33, -96, 1425]], ["ccu", [-26, -98, 1425]], ["msc", [-32, -78, 1428]], ["asc"], ["lca"], ["c5"], ["n:cps", [-47, -92, 1416]], ["n:scl"], ["n:phr"]], "steps": [["Anatomi", "Anatomy", "Servikal pleksusun yüzeyel (duyusal) dalları C2–C4 köklerinden çıkar, sternokleidomastoid kasın (SKM) arka kenarında yüzeye yaklaşır ve boyun, kulak çevresi ve klavikula üstü deriye dağılır. Derinlerinde orta skalen ve prevertebral fasya, medialde internal juguler ven ve karotis vardır.", "The superficial (sensory) branches of the cervical plexus arise from the C2–C4 roots, approach the surface at the posterior border of the sternocleidomastoid (SCM) and supply the skin of the neck, around the ear and above the clavicle. Deep to them are the middle scalene and prevertebral fascia; medially lie the internal jugular vein and carotid."], ["İğne", "Needle", "İğne lateralden, düzlem içi ve yüzeyel ilerler; uç SKM arka kenarında deri altında durur.", "The needle advances in plane from lateral and superficially; the tip stops subcutaneously at the posterior border of the SCM."], ["LA yayılımı", "LA spread", "LA yüzeyel servikal fasyanın üstünde, SKM arka kenarında deri altına verilir ve yüzeyel dallara (küçük oksipital, büyük aurikuler, transvers servikal ve supraklaviküler sinirler) ulaşır. Tiroid cerrahisinde iki taraflı yapılır.", "LA is injected subcutaneously at the posterior border of the SCM, superficial to the superficial cervical fascia, and reaches the superficial branches (lesser occipital, great auricular, transverse cervical and supraclavicular nerves). In thyroid surgery it is performed bilaterally."]], "note": ["Sinirler, iğne ve LA BodyParts3D'de yoktur; modelin kas, damar ve kemiklerine göre çizilmiş şematik eklemelerdir. Model C4 ve üstündeki omurları içermez; kesit C5'in üst sınırında alındı. Yüzeyel servikal fasya ve prevertebral fasya modelde ayrı katman olarak yoktur; konumları SKM'nin derin yüzü ve orta skalenin üstü olarak gösterildi. Trapez ve levator skapula gösterilmemiştir.", "The nerves, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's muscles, vessels and bones. The model lacks the vertebrae at C4 and above; the section is taken at the upper border of C5. The superficial cervical fascia and prevertebral fascia are not separate layers in the model; their positions are shown as the deep surface of the SCM and the surface of the middle scalene. Trapezius and levator scapulae are not shown."]},
  fam: {"pkg":"onk","ghost":["fcr","pl","fds","fdr","brr"],"title":["Gerçekçi 3B anatomi: önkol ortası sinir blokları (sağ)","Realistic 3D anatomy: mid-forearm nerve blocks (right)"],
    "cam":[-0.1,0.05,0.22],"dist":0.32,"target":[-238,-102,900],
    "cut":{"n":[0,-1,0],"d":0,"tr":"Enine kesit (USG düzlemi)","en":"Transverse section (ultrasound plane)"},
    "needle":{"from":[-312,-103,901],"tip":[-267,-95.5,900]},"la":{"at":[-264,-95,900],"r":[4.5,14,4]},
    "labels":[["rad",[-262,-93,832]],["uln"],["ra",[-263,-100,880]],["ua",[-215,-102,922]],["brr"],["fcu"],["fdp"],["n:mn",[-238,-116.8,880]],["n:un",[-227,-113.5,861]],["n:srn",[-268,-101.5,862]]],
    "steps":[["Anatomi","Anatomy","Median sinir yüzeyel ve derin fleksör kasların arasında iner. Ulnar sinir ulnar arterin medialinde, fleksör karpi ulnarisin altındadır. Radial sinirin yüzeyel dalı radial arterin lateralinde, brakioradialisin altındadır.","The median nerve runs between the superficial and deep flexor muscles. The ulnar nerve lies medial to the ulnar artery beneath flexor carpi ulnaris. The superficial branch of the radial nerve lies lateral to the radial artery beneath brachioradialis."],["İğne","Needle","Örnek olarak radial sinir gösterilmiştir: iğne lateralden, düzlem içi ilerler. Her sinir için iğne yeniden yönlendirilir.","The radial nerve is shown as an example: the needle advances in plane from lateral. It is redirected for each nerve."],["LA yayılımı","LA spread","Küçük hacim her sinirin çevresinde ayrı ayrı yayılır.","A small volume spreads around each nerve separately."]],
    "note":["Sinirler, iğne ve LA BodyParts3D'de yoktur; modelin damar, kemik ve kaslarına göre çizilmiş şematik eklemelerdir. Yüzeyel fleksörler ve brakioradialis saydam gösterilmiştir. Yalnız radial sinirin iğne ve LA'sı çizilmiştir.","The nerves, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's vessels, bones and muscles. The superficial flexors and brachioradialis are shown translucent. Needle and LA are drawn for the radial nerve only."]},
  uas: {"pkg":"kol","ghost":["trs","trl"],"title":["Gerçekçi 3B anatomi: kolda seçici sinir blokları (sağ)","Realistic 3D anatomy: selective nerve blocks in the arm (right)"],
    "cam":[-0.2,0.05,-0.16],"dist":0.34,"target":[-206,-65,1105],
    "cut":{"n":[0,-1,0],"d":-0.004,"tr":"Enine kesit (USG düzlemi)","en":"Transverse section (ultrasound plane)"},
    "needle":{"from":[-270,-36,1097],"tip":[-213.5,-49.6,1096]},"la":{"at":[-209.5,-50.4,1096],"r":[7,15,3.6]},
    "labels":[["hum",[-206,-62,1030]],["trs"],["trl"],["brl"],["bkl"],["brr"],["bra",[-187,-83,1122]],["n:rn",[-198.5,-48.5,1120]],["n:mn",[-190,-90.8,1100]],["n:un",[-172.5,-66,1100]],["n:mc",[-205,-75.8,1112]]],
    "steps":[["Anatomi","Anatomy","Radial sinir humerusun arkasından, trisepsin medial ve lateral başları arasından laterale döner. Median sinir brakiyal arterin yanındadır. Ulnar sinir medialde arterden uzaklaşır. Muskulokutanöz sinir biseps ile brakialis arasındadır.","The radial nerve winds laterally behind the humerus between the medial and lateral heads of triceps. The median nerve lies beside the brachial artery. The ulnar nerve moves away from the artery medially. The musculocutaneous nerve runs between biceps and brachialis."],["İğne","Needle","Örnek olarak radial sinir gösterilmiştir: iğne lateralden, düzlem içi, kemiğin hemen arkasına ilerler.","The radial nerve is shown as an example: the needle advances in plane from lateral to just behind the bone."],["LA yayılımı","LA spread","LA humerusun arkasında radial sinirin çevresinde yayılır. Diğer sinirler için ayrı enjeksiyon gerekir.","LA spreads around the radial nerve behind the humerus. The other nerves need separate injections."]],
    "note":["Sinirler, iğne ve LA BodyParts3D'de yoktur; modelin damar, kemik ve kaslarına göre çizilmiş şematik eklemelerdir. Trisepsin lateral ve uzun başı saydam gösterilmiştir. Yalnız radial sinirin iğne ve LA'sı çizilmiştir.","The nerves, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's vessels, bones and muscles. The lateral and long heads of triceps are shown translucent. Needle and LA are drawn for the radial nerve only."]},
  epidural: {"pkg":"lom","title":["Gerçekçi 3B anatomi: lomber epidural (L3–L4)","Realistic 3D anatomy: lumbar epidural (L3–L4)"],
    "cam":[-0.2,0.06,-0.2],"dist":0.34,"target":[0,-50,968],
    "cut":{"n":[1,0,0],"d":0.0052,"tr":"Sagital kesit (USG düzlemine yakın)","en":"Sagittal section (close to the ultrasound plane)","la":1},
    "needle":{"from":[-20,12,953],"tip":[-5,-60.4,971]},"la":{"at":[-1.5,-61,972],"r":[5.5,15,1.5]},
    "labels":[["l3",[0,-33,977]],["l4",[-1,-29,957]],["l5",[0,-21,931]],["sac"],["lf",[-6,-57.5,967]],["dura",[-1,-67,985]],["n:ce0"]],
    "steps":[["Anatomi","Anatomy","Ligamentum flavum komşu laminaları birleştirir. Hemen önünde, duranın dışında ince epidural aralık vardır. Dural kese içinde BOS ve kauda ekuina bulunur.","The ligamentum flavum joins neighbouring laminae. Just in front of it, outside the dura, is the thin epidural space. The dural sac contains CSF and the cauda equina."],["İğne","Needle","Paramedian yol: iğne orta hattın yanından, hafif kraniyale ve mediale, iki lamina arasına ilerler.","Paramedian path: the needle advances from beside the midline, slightly cephalad and medially, between two laminae."],["LA yayılımı","LA spread","LA duranın dışında yukarı ve aşağı yayılır, kökleri foramenlere doğru sarar.","LA spreads up and down outside the dura and bathes the roots towards the foramina."]],
    "note":["Sinirler, iğne ve LA BodyParts3D'de yoktur; modelin damar, kemik ve kaslarına göre çizilmiş şematik eklemelerdir. Dural kese ve ligamentum flavum da şematiktir. Epidural aralık gerçekte birkaç milimetredir. Sırt kasları, interspinöz bağlar ve epidural damarlar gösterilmemiştir.","The nerves, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's vessels, bones and muscles. The dural sac and ligamentum flavum are schematic too. The epidural space is only a few millimetres deep in life. The back muscles, interspinous ligaments and epidural vessels are not shown."]},
  spinal: {"pkg":"lom","ghost":["dura"],"title":["Gerçekçi 3B anatomi: spinal girişim (L3–L4)","Realistic 3D anatomy: spinal puncture (L3–L4)"],
    "cam":[-0.2,0.06,-0.2],"dist":0.34,"target":[0,-50,968],
    "cut":{"n":[1,0,0],"d":0.0052,"tr":"Sagital kesit (USG düzlemine yakın)","en":"Sagittal section (close to the ultrasound plane)","la":1},
    "needle":{"from":[-20,12,953],"tip":[-3.7,-65.8,972.3]},"la":{"at":[-1,-67.3,973],"r":[4,13,4]},
    "labels":[["l3",[0,-33,977]],["l4",[-1,-29,957]],["l5",[0,-21,931]],["sac"],["lf",[-6,-57.5,967]],["dura",[-1,-67,985]],["n:ce0"]],
    "steps":[["Anatomi","Anatomy","Medulla spinalis erişkinde çoğu zaman L1–L2 düzeyinde biter. Altında dural kesede BOS içinde kauda ekuina kökleri yüzer.","In adults the spinal cord usually ends at L1–L2. Below it the cauda equina roots float in CSF within the dural sac."],["İğne","Needle","Paramedian yol: iğne iki lamina arasından ligamentum flavumu, epidural aralığı ve durayı sırayla geçer.","Paramedian path: the needle passes between two laminae through the ligamentum flavum, epidural space and dura in turn."],["LA yayılımı","LA spread","İlaç dural kesenin içinde BOS ile karışır. Yayılımı doz, barisite ve hasta pozisyonu belirler.","The drug mixes with CSF inside the dural sac. Dose, baricity and patient position determine its spread."]],
    "note":["Sinirler, iğne ve LA BodyParts3D'de yoktur; modelin damar, kemik ve kaslarına göre çizilmiş şematik eklemelerdir. Dural kese ve ligamentum flavum da şematiktir. Epidural aralık gerçekte birkaç milimetredir. Sırt kasları, interspinöz bağlar ve epidural damarlar gösterilmemiştir.","The nerves, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's vessels, bones and muscles. The dural sac and ligamentum flavum are schematic too. The epidural space is only a few millimetres deep in life. The back muscles, interspinous ligaments and epidural vessels are not shown."]},
  pasc: {"pkg":"acb","hide":["gsv"],"ghost":["srt"],"title":["Gerçekçi 3B anatomi: parasartoryal kompartman bloğu (sağ uyluk)","Realistic 3D anatomy: para-sartorial compartments block (right thigh)"],
    "cam":[-0.06,0.1,0.2],"dist":0.34,"target":[-68,-128,645],
    "cut":{"n":[0,-1,0],"d":0.045,"tr":"Enine kesit (USG düzlemi)","en":"Transverse section (ultrasound plane)"},
    "needle":{"from":[-112,-165.5,645],"tip":[-53.5,-130,645]},"la":{"mesh":"la1"},
    "labels":[["srt",[-60,-140,628]],["fa",[-46,-137,665]],["fv"],["vm"],["al"],["rf"],["gr"],["n:sn"],["n:ifc",[-92,-142,705]]],
    "steps":[["Anatomi","Anatomy","Sartorius femoral arterin ve safen sinirin üstünü örter. İntermedier femoral kutanöz sinir ise kasın üstünde, superolateral kenarındadır. Diz ön yüzünün duyusu bu iki katmandaki sinirlerden gelir.","Sartorius covers the femoral artery and saphenous nerve. The intermediate femoral cutaneous nerve lies above the muscle at its superolateral edge. Nerves in both layers supply the skin over the front of the knee."],["İğne","Needle","İğne anterolateralden düzlem içi girer, önce en derindeki hedefe, arterin lateraline iner. Geri çekilirken sartoriusun altında ve üstünde birer kez durur.","The needle enters in plane from anterolateral and first reaches the deepest target, lateral to the artery. While being withdrawn it stops once beneath and once above sartorius."],["LA yayılımı","LA spread","Üç ayrı birikim: arterin lateralinde, sartoriusun altında ve üstünde. Kanal içine verilen fazla hacim yukarı çıkıp femoral siniri tutabilir.","Three separate depots: lateral to the artery, beneath sartorius and above it. Too much volume in the canal can track upwards to the femoral nerve."]],
    "note":["Sinirler, iğne ve LA BodyParts3D'de yoktur; modelin damar, kemik ve kaslarına göre çizilmiş şematik eklemelerdir. Sartorius saydam gösterilmiştir; modelde arterin biraz lateralinde kalır, gerçekte onu örter. Fasya lata gösterilmemiştir. Üç LA alanı birbirinden ayırt edilsin diye sınırlı çizilmiştir.","The nerves, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's vessels, bones and muscles. Sartorius is shown translucent; in the model it sits slightly lateral to the artery, whereas in life it covers it. Fascia lata is not shown. The three LA areas are drawn small so that they can be told apart."]},
  shp: {"pkg":"pel","title":["Gerçekçi 3B anatomi: süperior hipogastrik pleksus bloğu (intraoperatif)","Realistic 3D anatomy: superior hypogastric plexus block (intraoperative)"],
    "cam":[-0.1,0.07,0.24],"dist":0.27,"target":[0,-100,914],
    "cut":{"n":[1,0,0],"d":0.0005,"tr":"Orta hat sagital kesit","en":"Midline sagittal section","la":1},
    "needle":{"from":[-7,-162,924],"tip":[-1.5,-100.5,905],"name":["İğne (cerrah, açık karında)","Needle (surgeon, open abdomen)"]},"la":{"at":[0,-98.5,904],"r":[13,12,4.5]},
    "labels":[["l5",[-14,-97,925]],["sac",[-22,-62,888]],["dsk5",[-15,-84,905]],["aor",[7,-131,985]],["ria",[-16,-123,937]],["lia",[16,-118,934]],["ivc",[-10,-127,970]],["lcv2",[14,-96,917]],["rur"],["lur"],["n:shp",[2,-117,932]],["n:hr",[-18,-80,868]],["n:hl",[15,-82,868]]],
    "steps":[["Anatomi","Anatomy","Pleksus aort çatalının önünden iner, L5 ve promontoryumun önünde retroperitoneal dokudadır. Altta sağ ve sol hipogastrik sinire ayrılır. Uterusun duyu ve sempatik liflerinin bir bölümünü taşır.","The plexus descends in front of the aortic bifurcation and lies in the retroperitoneal tissue in front of L5 and the promontory. Below, it divides into the right and left hypogastric nerves. It carries part of the sensory and sympathetic supply of the uterus."],["İğne","Needle","Cerrah açık karında, promontoryumun önünde peritonun hemen altına girer. Sol ortak iliak ven hedefin hemen üstünden çaprazlar; üreterler dışta kalır.","With the abdomen open the surgeon enters just beneath the peritoneum in front of the promontory. The left common iliac vein crosses just above the target; the ureters stay lateral."],["LA yayılımı","LA spread","LA promontoryumun önünde iki yana yayılır ve pleksusu sarar.","LA spreads to both sides in front of the promontory and surrounds the plexus."]],
    "note":["Sinirler, iğne ve LA BodyParts3D'de yoktur; modelin damar, kemik ve kaslarına göre çizilmiş şematik eklemelerdir. Damarlar, kemikler ve üreterler modelin kendisidir. Periton, median sakral damarlar, internal iliak venler, barsak ve uterus gösterilmemiştir. Model erkek bedenidir. Çatal düzeyi ve sol ortak iliak venin yeri kişiden kişiye değişir.","The nerves, needle and LA are not in BodyParts3D; they are schematic additions placed on the model's vessels, bones and muscles. The vessels, bones and ureters are from the model itself. The peritoneum, median sacral vessels, internal iliac veins, bowel and uterus are not shown. The model is a male body. The level of the bifurcation and the position of the left common iliac vein vary between people."]}
};

var CSS = '#agr{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;background:#0d161a;color:#E5EEF0;font-family:var(--font-body,system-ui)}' +
  '#agr .ag-h{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid #22343b}' +
  '#agr .ag-h h2{margin:0;font:600 15px var(--font-head,system-ui);flex:1}' +
  /* tıp atlası görünümü: kâğıt zemin, mürekkep kontur, serif etiketler ve kılavuz çizgileri (atlas-style.js ile ortak) */
  '#agr.atl{background:#f5efe2;color:#1d1410}#agr.atl .ag-h,#agr.atl .ag-b{border-color:#d9cdb5}' +
  '#agr.atl .ag-x,#agr.atl .ag-r button{background:#fffaf0;border-color:#cbbd9f;color:#1d1410}' +
  '#agr.atl .ag-r button[aria-pressed="true"]{background:#2a1c14;color:#f5efe2;border-color:#2a1c14}' +
  '#agr.atl .ag-r b,#agr.atl .ag-s{color:#6b5a48}#agr.atl .ag-i{background:#fffaf0;border-color:#cbbd9f;color:#1d1410}' +
  '#agr.atl .ag-h h2{font-family:Georgia,"Times New Roman",serif}' +
  '#agr .ag-v.atl-on .ag-l{background:none;border:0;border-radius:0;padding:0 2px;color:#1d1410!important;font:600 12.5px/16px Georgia,"Times New Roman",serif;text-shadow:0 0 3px #f5efe2,0 0 3px #f5efe2,0 0 2px #f5efe2}' +
  '#agr .ag-v.atl-on .ag-l::after{display:none}#agr .ag-v.atl-on .ag-l.nv{color:#5a4600!important}#agr .ag-v.atl-on .ag-l.v{color:#7a1010!important}' +
  '#agr .ag-x{min-width:44px;min-height:40px;border-radius:20px;border:1px solid #2c444c;background:#15242b;color:inherit;font-size:15px;cursor:pointer}' +
  '#agr .ag-v{position:relative;flex:1;min-height:0;overflow:hidden;touch-action:none}' +
  '#agr canvas{display:block;width:100%;height:100%;cursor:grab}' +
  '#agr .ag-l{position:absolute;left:0;top:0;pointer-events:none;font:600 11.5px var(--font-body,system-ui);white-space:nowrap;padding:2px 7px;border-radius:9px;background:rgba(9,16,19,.78);border:1px solid rgba(255,255,255,.18);transform:translate(-50%,-140%);transition:opacity .2s}' +
  '#agr .ag-l::after{content:"";position:absolute;left:50%;top:100%;width:1px;height:9px;background:rgba(255,255,255,.45)}' +
  '#agr .ag-b{padding:8px 12px 10px;border-top:1px solid #22343b;display:flex;flex-direction:column;gap:7px}' +
  '#agr .ag-r{display:flex;flex-wrap:wrap;gap:6px;align-items:center}' +
  '#agr .ag-r b{font:600 11px var(--font-body,system-ui);color:#9AADB4;text-transform:uppercase;letter-spacing:.06em;margin-right:4px}' +
  '#agr .ag-r button{min-height:34px;padding:0 12px;border-radius:17px;border:1px solid #2c444c;background:#15242b;color:#E5EEF0;font:500 13px var(--font-body,system-ui);cursor:pointer}' +
  '#agr .ag-r button[aria-pressed="true"]{background:#4FC1D4;color:#06222A;border-color:#4FC1D4}' +
  '#agr .ag-t{margin:0;font:14px/1.45 var(--font-body,system-ui);min-height:2.9em}' +
  '#agr .ag-i{position:absolute;left:12px;top:10px;font:600 13px var(--font-body,system-ui);background:rgba(9,16,19,.85);border:1px solid #2c444c;border-radius:10px;padding:6px 10px;max-width:70%;pointer-events:none}' +
  '#agr .ag-i:empty{display:none}' +
  '#agr .ag-s{margin:0;font-size:11.5px;color:#9AADB4}#agr .ag-s a{color:inherit}' +
  '#agr .ag-load{position:absolute;inset:0;display:grid;place-items:center;color:#9AADB4;font-size:14px}';

var S = null;

export function open(key, source) {
  var R = REG[key]; if (!R) return Promise.reject(new Error('bölge yok'));
  close();
  if (!document.getElementById('agr-css')) { var st = document.createElement('style'); st.id = 'agr-css'; st.textContent = CSS + ATLAS_CSS; document.head.appendChild(st); }
  var ov = document.createElement('div'); ov.id = 'agr'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'agr-t');
  ov.innerHTML = '<div class="ag-h"><h2 id="agr-t">' + esc(w(R.title[0], R.title[1])) + '</h2><button type="button" class="ag-x" aria-label="' + w('Kapat', 'Close') + '">✕</button></div>' +
    '<div class="ag-v"><canvas aria-label="' + esc(w(R.title[0], R.title[1])) + '"></canvas><div class="ag-i" aria-live="polite"></div><div class="ag-load">' + w('Model yükleniyor…', 'Loading model…') + '</div></div>' +
    '<div class="ag-b"><div class="ag-r"><b>' + w('Katmanlar', 'Layers') + '</b>' + GROUPS.map(function (g) { return '<button type="button" data-g="' + g[0] + '" aria-pressed="true">' + w(g[1], g[2]) + '</button>'; }).join('') +
    '<button type="button" data-c="cut" aria-pressed="false">' + esc(w(R.cut.tr, R.cut.en)) + '</button>' +
    '<button type="button" data-c="atl" aria-pressed="false">' + w('Atlas görünümü', 'Atlas style') + '</button>' +
    '<button type="button" data-c="lab" aria-pressed="true">' + w('Etiketler', 'Labels') + '</button>' +
    '<button type="button" data-c="rot" aria-pressed="false">' + w('Döndür', 'Rotate') + '</button></div>' +
    '<div class="ag-r"><b>' + w('Adımlar', 'Steps') + '</b>' + R.steps.map(function (s, i) { return '<button type="button" data-s="' + i + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + (i + 1) + '. ' + w(s[0], s[1]) + '</button>'; }).join('') + '</div>' +
    '<p class="ag-t"></p>' +
    '<p class="ag-s">' + w('Kemik, kas ve damarlar: BodyParts3D, © DBCLS, ', 'Bones, muscles and vessels: BodyParts3D, © DBCLS, ') +
    '<a href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en" target="_blank" rel="noopener">CC BY-SA 2.1 JP</a>' +
    w(', sadeleştirildi. ', ', simplified. ') + esc(w(R.note[0], R.note[1])) + w(' Döndürmek için sürükleyin, yakınlaştırmak için kaydırın; bir yapıya dokunursanız adı görünür.', ' Drag to rotate, scroll to zoom; tap a structure to see its name.') + '</p></div>';
  document.body.appendChild(ov);
  var prevOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
  S = { ov: ov, R: R, source: source, prevOverflow: prevOverflow, groups: {}, meshes: [], labels: [], step: 0, raf: 0 };
  ov.querySelector('.ag-x').onclick = close;
  S.onkey = function (e) { if (e.key === 'Escape') close(); }; document.addEventListener('keydown', S.onkey);
  ov.querySelector('.ag-x').focus();
  return Promise.all([fetch('anat/' + (R.pkg || key) + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }), fetch('anat/' + (R.pkg || key) + '.bin').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })])
    .then(function (a) { build(a[0], a[1]); })
    .catch(function (e) { close(); throw e; });
}

export function close() {
  if (!S) return; cancelAnimationFrame(S.raf); document.removeEventListener('keydown', S.onkey);
  if (S.ro) S.ro.disconnect();
  if (S.renderer) { S.renderer.dispose(); S.scene.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
  S.ov.remove(); document.body.style.overflow = S.prevOverflow;
  var src = S.source; S = null; if (src && src.isConnected) src.focus();
}

function mm(p, c) { return new THREE.Vector3((p[0] - c[0]) / 1000, (p[2] - c[2]) / 1000, -(p[1] - c[1]) / 1000); }

function material(kind, opts) {
  var d = MAT[kind], o = Object.assign({ color: d.c, roughness: d.r, metalness: d.m, clearcoat: d.cc || 0, clearcoatRoughness: 0.5, side: THREE.DoubleSide }, opts || {});
  if (d.sh) { o.sheen = d.sh; o.sheenColor = new THREE.Color(0xffd0c8); o.sheenRoughness = 0.6; }
  if (d.em) o.emissive = new THREE.Color(d.em);
  return new THREE.MeshPhysicalMaterial(o);
}

function build(J, buf) {
  var R = S.R, ov = S.ov, view = ov.querySelector('.ag-v'), canvas = ov.querySelector('canvas');
  ov.querySelector('.ag-load').remove();
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false, stencil: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.localClippingEnabled = true;
  renderer.setClearColor(0x0d161a);
  var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.005, 5);
  S.renderer = renderer; S.scene = scene; S.cam = cam;

  /* ışık: yumuşak ortam + ana ışık + arka kenar ışığı (atlas fotoğrafı görünümü) */
  scene.add(new THREE.HemisphereLight(0xfff4ea, 0x283238, 0.9));
  var key = new THREE.DirectionalLight(0xffffff, 2.1); key.position.set(-0.6, 0.9, 0.8); scene.add(key);
  var fill = new THREE.DirectionalLight(0xcfe6ff, 0.6); fill.position.set(0.8, 0.2, 0.6); scene.add(fill);
  var rim = new THREE.DirectionalLight(0xffffff, 1.1); rim.position.set(0.2, 0.4, -1); scene.add(rim);

  var c = J.c, root = new THREE.Group(); scene.add(root);
  var XX = J.x || {};
  S.cut = new THREE.Plane(new THREE.Vector3().fromArray(R.cut.n), R.cut.d);
  GROUPS.forEach(function (g) { var gr = new THREE.Group(); gr.name = g[0]; S.groups[g[0]] = gr; root.add(gr); });
  var byId = {};
  J.parts.forEach(function (p) {
    if ((R.hide || []).indexOf(p.id) > -1) return; /* ortak pakette bu bloğa ait olmayan parça */
    var q = new Int16Array(buf, p.vo, p.vc * 3), pos = new Float32Array(p.vc * 3);
    for (var k = 0; k < q.length; k++) { var a = k % 3; pos[k] = J.lo[a] + ((q[k] + 32767) / 65534) * J.span[a]; }
    var idx = p.i32 ? new Uint32Array(buf, p.io, p.ic) : new Uint16Array(buf, p.io, p.ic);
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals();
    var kind = p.g === 'ves' ? (VEN[p.id] || /^(fv|gsv|eiv|pv|axv)$/.test(p.id) ? 'ven' : 'art') : p.g === 'blk' ? 'la' : p.id === 'pleura' || p.id === 'dura' ? 'pl' : p.id === 'lf' || p.id === 'alba' || p.id === 'prs' || /^dsk|^[rl]ur$/.test(p.id) ? 'fas' : p.id === 'kid' ? 'org' : p.g;
    /* R.ghost: bu blokta hedefi örten kaslar yarı saydam çizilir */
    var gh = (R.ghost || []).indexOf(p.id) > -1, op = gh ? { transparent: true, opacity: 0.28, depthWrite: false } : p.g === 'sm' ? { transparent: true, opacity: 0.35, depthWrite: false } : p.g === 'blk' ? { transparent: true, opacity: 0.55, depthWrite: false } : p.s ? { transparent: true, opacity: 0.82 } : null;
    if (p.g === 'blk') { g.computeBoundingBox(); var ctr = g.boundingBox.getCenter(new THREE.Vector3()); g.translate(-ctr.x, -ctr.y, -ctr.z); }
    var m = new THREE.Mesh(g, material(kind, op)); m.userData = { id: p.id, name: p.n, kind: kind }; if (p.g === 'sm' || p.g === 'blk' || gh) m.renderOrder = 2;
    if (p.g === 'blk') m.position.copy(ctr);
    S.groups[p.g].add(m); S.meshes.push(m); byId[p.id] = m;
  });
  /* sinirler */
  var NV = R.nerves ? R.nerves.map(function (n) { return [n[0], n[1] / 1000, n[2], n[3].map(function (p) { return mm(p, c); })]; }) : (XX.nerves || []).map(function (n) { return [n[0], n[1], n[2], n[3].map(function (p) { return new THREE.Vector3().fromArray(p); })]; });
  NV.forEach(function (n) {
    if ((R.hide || []).indexOf('n:' + n[0]) > -1) return;
    var pts = n[3];
    var tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, n[1], 12, false);
    var m = new THREE.Mesh(tg, material('nv')); m.userData = { id: 'n:' + n[0], name: n[2], kind: 'nv', mid: pts[Math.floor(pts.length / 2)] };
    S.groups.nv.add(m); S.meshes.push(m); byId['n:' + n[0]] = m;
    [pts[0], pts[pts.length - 1]].forEach(function (e) { var s = new THREE.Mesh(new THREE.SphereGeometry(n[1], 12, 8), m.material); s.position.copy(e); S.groups.nv.add(s); });
  });
  /* iğne + LA */
  var nf = R.needle ? mm(R.needle.from, c) : new THREE.Vector3().fromArray(XX.needle.from), nt = R.needle ? mm(R.needle.tip, c) : new THREE.Vector3().fromArray(XX.needle.tip), dir = nt.clone().sub(nf), len = dir.length();
  var ng = new THREE.CylinderGeometry(0.00055, 0.00055, 1, 10); ng.translate(0, 0.5, 0); ng.rotateX(Math.PI / 2);
  var needle = new THREE.Mesh(ng, new THREE.MeshPhysicalMaterial({ color: 0xd8dde2, metalness: 1, roughness: 0.22 }));
  needle.position.copy(nf); needle.lookAt(nt); needle.userData = { id: 'needle', name: (R.needle && R.needle.name) || ['İğne (düzlem içi)', 'Needle (in plane)'], kind: 'blk', len: len };
  var hub = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0016, 0.012, 16), new THREE.MeshPhysicalMaterial({ color: 0x2f7fd6, roughness: 0.4 }));
  hub.geometry.rotateX(Math.PI / 2); hub.position.copy(nf).addScaledVector(dir.clone().normalize(), -0.006); hub.lookAt(nt);
  var la, LAD = R.la || XX.la;
  /* ortak pakette yalnız bu bloğun LA yaması kalır */
  J.parts.forEach(function (p) { var o = byId[p.id]; if (p.g === 'blk' && o && p.id !== LAD.mesh) { S.groups.blk.remove(o); S.meshes = S.meshes.filter(function (x) { return x !== o; }); o.geometry.dispose(); o.material.dispose(); } });
  if (LAD.mesh) { la = byId[LAD.mesh]; la.userData.kind = 'blk'; la.userData.r = [1, 1, 1]; }
  else {
    la = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.MeshPhysicalMaterial({ color: MAT.la.c, transparent: true, opacity: 0.42, roughness: 0.15, transmission: 0, depthWrite: false }));
    la.position.copy(R.la ? mm(R.la.at, c) : new THREE.Vector3().fromArray(LAD.at)); la.userData = { id: 'la', name: ['Lokal anestezik (temsilî)', 'Local anaesthetic (illustrative)'], kind: 'blk', r: R.la ? R.la.r.map(function (v) { return v / 1000; }) : LAD.r };
    S.groups.blk.add(la); S.meshes.push(la);
  }
  S.groups.blk.add(needle, hub); S.meshes.push(needle); S.needle = needle; S.hub = hub; S.la = la;

  /* etiketler */
  R.labels.forEach(function (l) {
    var m = byId[l[0]]; if (!m) return;
    var el = document.createElement('div'); el.className = 'ag-l'; el.textContent = w(m.userData.name[0], m.userData.name[1]);
    var col = { bone: '#EDE3C4', dm: '#F0A39B', sm: '#F0A39B', art: '#FF8A80', ven: '#8DB2FF', nv: '#F2C744' }[m.userData.kind] || '#fff'; el.style.color = col; if (m.userData.kind === 'nv') el.classList.add('nv'); if (m.userData.kind === 'art' || m.userData.kind === 'ven') el.classList.add('v');
    view.appendChild(el);
    var anchor;
    if (m.userData.mid) anchor = m.userData.mid.clone();
    else { m.geometry.computeBoundingBox(); anchor = m.geometry.boundingBox.getCenter(new THREE.Vector3()); }
    /* kas/kemik: etiket, yapının C6 düzeyine yakın yüzey noktasında */
    if (!m.userData.mid && R.level) { var pa = m.geometry.attributes.position, best = null, bd = 1e9, lv = (R.level - c[2]) / 1000; for (var i = 0; i < pa.count; i += 3) { var x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i); var dd = Math.abs(y - lv) * 2 + Math.abs(y - anchor.y) * 0.3 - z * 0.6 + x * 0.6; if (dd < bd) { bd = dd; best = new THREE.Vector3(x, y, z); } } if (best) anchor = best; }
    else if (!m.userData.mid) { /* odak (iğne ucu) yakınında, kameraya bakan yüzey noktası */ var pb = m.geometry.attributes.position, cd = new THREE.Vector3().fromArray(R.cam).normalize(), bb = null, bs = 1e9, q = new THREE.Vector3(); for (var j = 0; j < pb.count; j += 2) { q.set(pb.getX(j), pb.getY(j), pb.getZ(j)).add(m.position); var sc = q.distanceTo(nt) - 0.5 * q.clone().sub(nt).dot(cd); if (sc < bs) { bs = sc; bb = q.clone(); } } if (bb) anchor = bb; }
    /* istege bagli sabit nokta: [id, [x, y, z]] mm */ if (l[1]) anchor = mm(l[1], c);
    S.labels.push({ el: el, p: anchor, m: m });
  });

  /* kamera ve yörünge */
  var target = R.target ? mm(R.target, c) : nt.clone(), sph = new THREE.Spherical().setFromVector3(new THREE.Vector3().fromArray(R.cam)); sph.radius = R.dist;
  S.target = target; S.sph = sph;
  function place() { cam.position.copy(target).add(new THREE.Vector3().setFromSpherical(sph)); cam.lookAt(target); }
  place();
  var drag = null, pts = {}, moved = 0;
  canvas.addEventListener('pointerdown', function (e) { canvas.setPointerCapture(e.pointerId); pts[e.pointerId] = [e.clientX, e.clientY]; drag = [e.clientX, e.clientY]; moved = 0; S.auto = false; setBtn('rot', false); canvas.style.cursor = 'grabbing'; });
  canvas.addEventListener('pointermove', function (e) {
    if (!pts[e.pointerId]) return; var ids = Object.keys(pts);
    if (ids.length === 2) { var o = ids.map(function (k) { return pts[k]; }); var d0 = Math.hypot(o[0][0] - o[1][0], o[0][1] - o[1][1]); pts[e.pointerId] = [e.clientX, e.clientY]; o = ids.map(function (k) { return pts[k]; }); var d1 = Math.hypot(o[0][0] - o[1][0], o[0][1] - o[1][1]); zoom(d0 / Math.max(1, d1)); moved += 10; return; }
    var dx = e.clientX - drag[0], dy = e.clientY - drag[1]; drag = [e.clientX, e.clientY]; pts[e.pointerId] = drag; moved += Math.abs(dx) + Math.abs(dy);
    sph.theta -= dx * 0.008; sph.phi = Math.max(0.15, Math.min(Math.PI - 0.15, sph.phi - dy * 0.008)); place();
  });
  function up(e) { delete pts[e.pointerId]; canvas.style.cursor = 'grab'; if (moved < 5 && e.type === 'pointerup') pick(e); }
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  function zoom(f) { sph.radius = Math.max(0.06, Math.min(0.6, sph.radius * f)); place(); }
  canvas.addEventListener('wheel', function (e) { e.preventDefault(); zoom(Math.exp(e.deltaY * 0.0012)); }, { passive: false });

  /* Kesit kapakları: modeller yalnız yüzeyden oluştuğu için kesilince içi boş görünür. Her kapalı yapı için
     stencil tamponunda tek/çift sayım (Invert) yapılır; kesit düzlemindeki nokta yapının içindeyse sayı tektir ve
     o noktaya yapının kesit renginde opak bir düzlem çizilir, ardından stencil sıfırlanır. Sarım yönünden bağımsızdır. */
  var CAPC = { bone: 0xD9CBA6, dm: 0x8E2F2A, sm: 0x9E3B33, art: 0xB01E26, ven: 0x2F4E8C };
  function makeCaps() {
    S.caps = []; var big = new THREE.PlaneGeometry(1.2, 1.2), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), S.cut.normal.clone().negate()), at = S.cut.coplanarPoint(new THREE.Vector3()), ord = 20;
    S.meshes.forEach(function (m) {
      /* R.cut.la: LA da kesilir ve kesit yüzeyi yeşil gösterilir (hedef plan LA'nın arkasında kalmasın) */
      var isLa = S.R.cut.la && m === la, col = isLa ? 0x2FA866 : CAPC[m.userData.kind]; if (col == null) return;
      var sm = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false, depthWrite: false, depthTest: false, clippingPlanes: [S.cut],
        stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.InvertStencilOp, stencilZFail: THREE.InvertStencilOp, stencilFail: THREE.InvertStencilOp });
      var st = new THREE.Mesh(m.geometry, sm); st.renderOrder = ord++; st.position.copy(m.position); st.raycast = function () {};
      var shade = new THREE.Color(col); if (m.userData.kind === 'dm' || m.userData.kind === 'sm') shade.offsetHSL(((ord * 7) % 5 - 2) * 0.008, 0, ((ord * 3) % 7 - 3) * 0.035);
      var cm = new THREE.MeshStandardMaterial({ color: shade, roughness: 0.85, metalness: 0, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
        stencilWrite: true, stencilRef: 0, stencilFunc: THREE.NotEqualStencilFunc, stencilFail: THREE.ZeroStencilOp, stencilZFail: THREE.ZeroStencilOp, stencilZPass: THREE.ZeroStencilOp });
      var cap = new THREE.Mesh(big, cm); cap.renderOrder = ord++; cap.position.copy(at); cap.quaternion.copy(q); cap.raycast = function () {};
      if (isLa) { st.position.set(0, 0, 0); m.add(st); m.parent.add(cap); } else m.parent.add(st, cap);
      S.caps.push(st, cap);
    });
  }

  /* ---- Tıp atlası görünümü ----
     Kas: ana eksen boyunca ince lif çizgileri (her kasın köşe dağılımından bulunan ana eksen, PCA).
     Kemik: hafif noktalama (gravür dokusu). Kapalı her yapıya ters yüz kabukla mürekkep kontur.
     Işık, zemin ve kılavuzlu etiketler atlas-style.js'den gelir; böylece diğer 3B atlas pencereleriyle aynı görünür. */
  var INK = 0x2a1c14;
  function texture(m) {
    var kind = m.userData.kind, mode = kind === 'dm' || kind === 'sm' ? 1 : kind === 'bone' ? 2 : 0; if (!mode) return;
    var pa = m.geometry.attributes.position, n = pa.count, c = new THREE.Vector3(), q = new THREE.Vector3(), i;
    for (i = 0; i < n; i++) c.add(q.fromBufferAttribute(pa, i)); c.divideScalar(n);
    var C = [0, 0, 0, 0, 0, 0];
    for (i = 0; i < n; i++) { q.fromBufferAttribute(pa, i).sub(c); C[0] += q.x * q.x; C[1] += q.x * q.y; C[2] += q.x * q.z; C[3] += q.y * q.y; C[4] += q.y * q.z; C[5] += q.z * q.z; }
    var a = new THREE.Vector3(0.3, 1, 0.2).normalize();
    for (i = 0; i < 16; i++) a.set(C[0] * a.x + C[1] * a.y + C[2] * a.z, C[1] * a.x + C[3] * a.y + C[4] * a.z, C[2] * a.x + C[4] * a.y + C[5] * a.z).normalize();
    var b = new THREE.Vector3().crossVectors(a, Math.abs(a.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)).normalize(), d = new THREE.Vector3().crossVectors(a, b);
    var U = { uFa: { value: a }, uFb: { value: b }, uFc: { value: d }, uFib: { value: 0 }, uMode: { value: mode } };
    m.userData.fib = U;
    m.material.onBeforeCompile = function (sh) {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFp = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFp;\nuniform vec3 uFa, uFb, uFc;\nuniform float uFib, uMode;\nfloat bnHash(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }')
        .replace('#include <color_fragment>', '#include <color_fragment>\nif (uFib > 0.5) {\n  if (uMode < 1.5) {\n    float u = dot(vFp, uFb) * 5600.0 + 1.3 * sin(dot(vFp, uFa) * 700.0 + dot(vFp, uFc) * 900.0);\n    float v = dot(vFp, uFc) * 4100.0 + 0.9 * sin(dot(vFp, uFa) * 520.0);\n    float s = 0.55 * (0.5 + 0.5 * sin(u)) + 0.45 * (0.5 + 0.5 * sin(v + 1.7));\n    diffuseColor.rgb *= mix(0.62, 1.18, s * s);\n  } else {\n    float h = bnHash(floor(vFp * 2600.0));\n    diffuseColor.rgb *= 0.9 + 0.12 * h;\n  }\n}');
    };
    m.material.customProgramCacheKey = function () { return 'bnfib'; };
    m.material.needsUpdate = true;
  }
  function inkAll() {
    var list = [];
    S.meshes.forEach(function (m) {
      var k = m.userData.kind; if (k === 'blk' || k === 'la' || m.material.transparent) return;
      var tube = m.geometry.type === 'TubeGeometry', wd = tube ? 0.00045 : k === 'bone' ? 0.0006 : 0.0007, sm = m.material;
      var mat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, transparent: !!sm.transparent, opacity: sm.transparent ? Math.min(1, sm.opacity + 0.1) : 1, depthWrite: !sm.transparent });
      mat.onBeforeCompile = function (sh) { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * ' + wd.toFixed(5) + ';'); };
      mat.customProgramCacheKey = function () { return 'bnhull' + wd; };
      var h = new THREE.Mesh(m.geometry, mat); h.renderOrder = m.renderOrder; h.userData.atl = 1; h.raycast = function () {}; h.visible = false;
      m.add(h); m.userData.hull = h; list.push(h);
    });
    return list;
  }
  function syncClip() { S.meshes.forEach(function (m) { var h = m.userData.hull; if (h) { h.material.clippingPlanes = m.material.clippingPlanes; h.material.needsUpdate = true; } }); }
  S.meshes.forEach(texture);
  function setLook(on) {
    if (!S.atlInk) S.atlInk = inkAll();
    setAtlasLook(S, renderer, scene, root, view, on);
    if (!on) scene.background = new THREE.Color(0x0d161a);
    S.meshes.forEach(function (m) {
      if (m.userData.fib) m.userData.fib.uFib.value = on ? 1 : 0;
      var mt = m.material; if (!mt.color) return; if (!m.userData.c0) m.userData.c0 = { c: mt.color.clone(), o: mt.opacity };
      mt.color.copy(m.userData.c0.c); if (on && (m.userData.kind === 'dm' || m.userData.kind === 'sm')) mt.color.offsetHSL(0, 0.04, 0.07);
      /* yüzeyel kaslar atlasta daha soluk ve açık: altındaki yapılar gölgelenmeden görünsün */
      if (m.userData.kind === 'sm' && mt.transparent) { mt.opacity = on ? 0.22 : m.userData.c0.o; if (on) mt.color.offsetHSL(0, -0.1, 0.12); }
    });
    ov.classList.toggle('atl', !!on); setBtn('atl', on);
    if (!on) S.labels.forEach(function (L) { L.el.style.transform = ''; });
  }

  var ray = new THREE.Raycaster(), info = ov.querySelector('.ag-i'), sel = null;
  function pick(e) {
    var r = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), cam);
    var vis = S.meshes.filter(function (m) { return m.visible && m.parent.visible; });
    var hits = ray.intersectObjects(vis, false).filter(function (h) { return !S.cutOn || S.cut.distanceToPoint(h.point) >= 0; });
    if (sel) { sel.material.emissive.setHex(sel.userData.kind === 'nv' ? 0x3a2a00 : 0); sel = null; }
    if (!hits.length) { info.textContent = ''; return; }
    sel = hits[0].object; sel.material.emissive.setHex(0x2a5560); info.textContent = w(sel.userData.name[0], sel.userData.name[1]);
  }

  /* düğmeler */
  function setBtn(c2, on) { var b = ov.querySelector('[data-c="' + c2 + '"]'); if (b) b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  ov.querySelector('.ag-b').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.g) { var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); S.groups[b.dataset.g].visible = on; }
    else if (b.dataset.c === 'cut') { S.cutOn = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', S.cutOn); S.meshes.forEach(function (m) { m.material.clippingPlanes = S.cutOn && (m.userData.kind !== 'blk' || (S.R.cut.la && m === la)) ? [S.cut] : null; m.material.needsUpdate = true; }); if (S.cutOn && !S.caps) makeCaps(); (S.caps || []).forEach(function (o) { o.visible = S.cutOn; }); syncClip(); if (S.cutOn) { var cdir = S.cut.normal.clone().negate().addScaledVector(new THREE.Vector3().fromArray(R.cam).normalize(), 0.45).normalize(); var rr = sph.radius; sph.setFromVector3(cdir); sph.radius = rr; sph.phi = Math.max(0.15, Math.min(Math.PI - 0.15, sph.phi)); place(); } }
    else if (b.dataset.c === 'atl') { var ao = !S.atl; setLook(ao); saveAtlasPref(ao); }
    else if (b.dataset.c === 'lab') { S.labOn = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', S.labOn); }
    else if (b.dataset.c === 'rot') { S.auto = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', S.auto); }
    else if (b.dataset.s) step(+b.dataset.s);
  });
  S.labOn = true;
  setLook(atlasPref());

  function step(i) {
    S.step = i; S.t0 = performance.now();
    ov.querySelectorAll('[data-s]').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.s === i ? 'true' : 'false'); });
    var s = R.steps[i]; ov.querySelector('.ag-t').innerHTML = '<b>' + esc(w(s[0], s[1])) + ':</b> ' + esc(w(s[2], s[3]));
  }
  step(0);

  function resize() { var r = view.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / Math.max(1, r.height); cam.updateProjectionMatrix(); }
  S.ro = new ResizeObserver(resize); S.ro.observe(view); resize();
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, v = new THREE.Vector3();
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function loop(now) {
    S.raf = requestAnimationFrame(loop);
    var t = reduce ? 1 : (now - (S.t0 || now)) / 2200;
    /* iğne ilerlemesi ve LA büyümesi adımlara göre */
    var nl = S.step === 0 ? 0 : (S.step === 1 ? ease(t) : 1);
    needle.visible = hub.visible = nl > 0.001; needle.scale.set(1, 1, Math.max(0.001, nl * needle.userData.len));
    var lg = S.step === 2 ? ease(t) : 0; la.visible = lg > 0.001; la.scale.set(la.userData.r[0] * lg, la.userData.r[1] * lg, la.userData.r[2] * lg);
    if (S.auto) { sph.theta += 0.004; place(); }
    renderer.render(scene, cam);
    var r = canvas.getBoundingClientRect();
    var items = [];
    S.labels.forEach(function (L) {
      var show = S.labOn && L.m.visible && L.m.parent.visible && !(S.cutOn && S.cut.distanceToPoint(L.p) < 0);
      v.copy(L.p).project(cam); if (v.z > 1) show = false;
      L.el.style.opacity = show ? 1 : 0;
      var sx = (v.x + 1) / 2 * r.width, sy = (1 - v.y) / 2 * r.height;
      if (show && S.atl) items.push({ x: sx, y: sy, d: L.el, o: L });
      else if (show) L.el.style.transform = 'translate(' + sx + 'px,' + sy + 'px) translate(-50%,-140%)';
    });
    if (S.atl) leaderLayout(S, items, r.width, r.height);
  }
  S.raf = requestAnimationFrame(loop);
}
