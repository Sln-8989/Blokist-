/* BodyParts3D (DBCLS, CC BY-SA 2.1 JP) OBJ parçalarını BlokNavi'nin hafif 3B paketine çevirir.
   Kullanım: node tools/bp3d-paket.mjs <bp3d-obj-kökü> <meshoptimizer-klasörü> <bölge> <çıktı-klasörü>
   Çıktı: <bölge>.bin (Int16 nicelenmiş konumlar + Uint16/Uint32 üçgen indisleri) ve <bölge>.json (parça listesi, ölçek, ekler).
   Koordinat: BP3D mm, Z yukarı, -X hastanın sağı, -Y ön. Çıktı metre, Y yukarı, +Z ön (kamera önden bakar).
   BodyParts3D periferik sinir, iç oblik ve transversus abdominis içermez. Bunlar burada modelin kendi kemik, kas ve
   damar ölçülerinden türetilir (sinir yolları, TAP için kas tabakaları) ve JSON'da "x" altında, şematik olarak işaretlenir. */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [, , ROOT, MOPT, REGION, OUT] = process.argv;
const { MeshoptSimplifier } = await import(pathToFileURL(path.join(MOPT, 'node_modules/meshoptimizer/index.js')).href);
await MeshoptSimplifier.ready;

/* parça: [id, BP3D dosya, grup (bone/dm/sm/ves), hedef üçgen, [tr, en], kırpma(x,y,z) → bool (isteğe bağlı)] */
const zIn = (a, b) => (x, y, z) => z >= a && z <= b;
const REGIONS = {
  /* promontoryum önü: süperior hipogastrik pleksus bloğu (intraoperatif) */
  pel: {
    center: [0, -95, 920],
    parts: [
      ['l4', 'FJ3165', 'bone', 2400, ['L4 vertebra', 'L4 vertebra']],
      ['l5', 'FJ3168', 'bone', 2400, ['L5 vertebra', 'L5 vertebra']],
      ['sac', 'FJ3393', 'bone', 3000, ['Sakrum (promontoryum)', 'Sacrum (promontory)']],
      ['dsk4', 'FJ3216', 'dm', 1200, ['L4–L5 diski', 'L4–L5 disc']],
      ['dsk5', 'FJ3217', 'dm', 1200, ['L5–S1 diski', 'L5–S1 disc']],
      ['aor', 'FJ1932', 'ves', 2400, ['Abdominal aorta', 'Abdominal aorta'], zIn(940, 1050)],
      ['ria', 'FJ3565', 'ves', 600, ['Sağ ortak iliak arter', 'Right common iliac artery']],
      ['lia', 'FJ3464', 'ves', 600, ['Sol ortak iliak arter', 'Left common iliac artery']],
      ['rea', 'FJ3567', 'ves', 600, ['Sağ dış iliak arter', 'Right external iliac artery'], zIn(850, 920)],
      ['lea', 'FJ3466', 'ves', 600, ['Sol dış iliak arter', 'Left external iliac artery'], zIn(850, 920)],
      ['rna', 'FJ3569', 'ves', 500, ['Sağ iç iliak arter', 'Right internal iliac artery'], zIn(850, 920)],
      ['lna', 'FJ3468', 'ves', 500, ['Sol iç iliak arter', 'Left internal iliac artery'], zIn(845, 920)],
      ['ivc', 'FJ3659', 'ves', 1800, ['İnferior vena kava', 'Inferior vena cava'], zIn(940, 1050)],
      ['rcv', 'FJ3566', 'ves', 700, ['Sağ ortak iliak ven', 'Right common iliac vein']],
      ['lcv2', 'FJ3465', 'ves', 800, ['Sol ortak iliak ven', 'Left common iliac vein']],
      ['rur', 'FJ3146', 'dm', 800, ['Sağ üreter', 'Right ureter'], (x, y, z) => z > 860 && z < 1035 && x > -44],
      ['lur', 'FJ3144', 'dm', 800, ['Sol üreter', 'Left ureter'], (x, y, z) => z > 860 && z < 1035 && x < 46]
    ]
  },
  /* boyun C6, sağ: stellat ganglion bloğu. Sonu ~ olan kimlikler sol modelin aynasıdır (BP3D'de sağ longus colli yok) */
  boy: {
    center: [-25, -90, 1385],
    parts: [
      ['c5', 'FJ3167', 'bone', 2000, ['C5 vertebra', 'C5 vertebra']],
      ['c6', 'FJ3170', 'bone', 2400, ['C6 vertebra (Chassaignac tüberkülü)', 'C6 vertebra (Chassaignac tubercle)']],
      ['c7', 'FJ3172', 'bone', 2000, ['C7 vertebra', 'C7 vertebra']],
      ['t1', 'FJ3158', 'bone', 1700, ['T1 vertebra', 'T1 vertebra']],
      ['r1', 'FJ3334', 'bone', 1600, ['1. kaburga', 'First rib']],
      ['lcv', 'FJ1601~', 'dm', 900, ['Longus colli', 'Longus colli']],
      ['lci', 'FJ1557~', 'dm', 700, ['Longus colli (alt oblik parça)', 'Longus colli (inferior oblique part)']],
      ['lcs', 'FJ1600~', 'dm', 700, ['Longus colli (üst oblik parça)', 'Longus colli (superior oblique part)'], (x, y, z) => z < 1445],
      ['lca', 'FJ1582', 'dm', 900, ['Longus kapitis', 'Longus capitis'], (x, y, z) => z < 1445],
      ['asc', 'FJ1592', 'dm', 1300, ['Anterior skalen kas', 'Anterior scalene muscle']],
      ['msc', 'FJ1593', 'dm', 1300, ['Orta skalen kas', 'Middle scalene muscle']],
      ['scm', 'FJ1595', 'sm', 2400, ['Sternokleidomastoid kas', 'Sternocleidomastoid muscle'], (x) => x < 4],
      ['sca', 'FJ3579', 'ves', 450, ['Subklavyen arter', 'Subclavian artery']],
      ['va', 'FJ1725', 'ves', 800, ['Vertebral arter', 'Vertebral artery']],
      ['ita', 'FJ2209', 'ves', 300, ['İnferior tiroid arter', 'Inferior thyroid artery']],
      ['cca', 'FJ3564', 'ves', 600, ['Ana karotis arter', 'Common carotid artery']],
      ['cri', 'FJ2769', 'bone', 700, ['Krikoid kıkırdak', 'Cricoid cartilage']],
      ['tra', 'FJ2541', 'dm', 900, ['Trakea', 'Trachea'], (x, y, z) => z > 1325]
    ]
  },
  /* kol ortası, sağ: seçici sinir blokları */
  kol: {
    center: [-205, -65, 1100],
    parts: [
      ['hum', 'FJ3368', 'bone', 2200, ['Humerus', 'Humerus'], zIn(1025, 1200)],
      ['trm', 'FJ1480', 'dm', 620, ['Triseps, medial baş', 'Triceps, medial head'], zIn(1025, 1200)],
      ['trs', 'FJ1477', 'dm', 1300, ['Triseps, lateral baş', 'Triceps, lateral head'], zIn(1025, 1200)],
      ['trl', 'FJ1479', 'dm', 1000, ['Triseps, uzun baş', 'Triceps, long head'], zIn(1025, 1200)],
      ['brl', 'FJ1486', 'dm', 1200, ['Brakialis', 'Brachialis'], zIn(1025, 1200)],
      ['brr', 'FJ1487', 'dm', 900, ['Brakioradialis', 'Brachioradialis'], zIn(1025, 1200)],
      ['bkl', 'FJ1478', 'dm', 900, ['Biseps, uzun baş', 'Biceps, long head'], zIn(1025, 1200)],
      ['bks', 'FJ1512', 'dm', 900, ['Biseps, kısa baş', 'Biceps, short head'], zIn(1025, 1200)],
      ['bra', 'FJ2271', 'ves', 800, ['Brakiyal arter', 'Brachial artery'], zIn(1025, 1200)],
      ['dba', 'FJ2277', 'ves', 500, ['Derin brakiyal arter', 'Deep brachial artery']]
    ]
  },
  /* önkol ortası, sağ: median, ulnar ve radial sinir blokları */
  onk: {
    center: [-238, -100, 900],
    parts: [
      ['rad', 'FJ3349', 'bone', 390, ['Radius', 'Radius']],
      ['uln', 'FJ3391', 'bone', 500, ['Ulna', 'Ulna']],
      ['brr', 'FJ1487', 'dm', 1100, ['Brakioradialis', 'Brachioradialis'], zIn(815, 985)],
      ['ecl', 'FJ1490', 'dm', 700, ['Ekstansör karpi radialis longus', 'Extensor carpi radialis longus'], zIn(815, 985)],
      ['ecb', 'FJ1489', 'dm', 700, ['Ekstansör karpi radialis brevis', 'Extensor carpi radialis brevis'], zIn(815, 985)],
      ['fcr', 'FJ1496', 'dm', 700, ['Fleksör karpi radialis', 'Flexor carpi radialis'], zIn(815, 985)],
      ['pl', 'FJ1502', 'dm', 500, ['Palmaris longus', 'Palmaris longus'], zIn(815, 985)],
      ['fds', 'FJ1475', 'dm', 1300, ['Fleksör digitorum superfisialis', 'Flexor digitorum superficialis'], zIn(815, 985)],
      ['fdr', 'FJ1499', 'dm', 800, ['Fleksör digitorum superfisialis (radial parça)', 'Flexor digitorum superficialis (radial part)'], zIn(815, 985)],
      ['fdp', 'FJ1497', 'dm', 1200, ['Fleksör digitorum profundus', 'Flexor digitorum profundus'], zIn(815, 985)],
      ['fpl', 'FJ1498', 'dm', 700, ['Fleksör pollisis longus', 'Flexor pollicis longus'], zIn(815, 985)],
      ['fcu', 'FJ1473', 'dm', 800, ['Fleksör karpi ulnaris', 'Flexor carpi ulnaris'], zIn(815, 985)],
      ['ra', 'FJ2294', 'ves', 1100, ['Radial arter', 'Radial artery'], zIn(815, 985)],
      ['ua', 'FJ2310', 'ves', 1100, ['Ulnar arter', 'Ulnar artery'], zIn(815, 985)]
    ]
  },
  /* lomber omurga: epidural ve spinal */
  lom: {
    center: [0, -55, 965],
    parts: [
      ['l2', 'FJ3159', 'bone', 2200, ['L2 vertebra', 'L2 vertebra']],
      ['l3', 'FJ3162', 'bone', 2600, ['L3 vertebra', 'L3 vertebra']],
      ['l4', 'FJ3165', 'bone', 2600, ['L4 vertebra', 'L4 vertebra']],
      ['l5', 'FJ3168', 'bone', 2200, ['L5 vertebra', 'L5 vertebra']],
      ['sac', 'FJ3393', 'bone', 2400, ['Sakrum', 'Sacrum']]
    ]
  },
  /* gluteal bölge, sağ: subgluteal siyatik sinir bloğu */
  glt: {
    center: [-85, -50, 790],
    parts: [
      ['hip', 'FJ3152', 'bone', 4200, ['Kalça kemiği (iskial tüberosite)', 'Hip bone (ischial tuberosity)'], zIn(720, 900)],
      ['fem', 'FJ3365', 'bone', 2800, ['Femur (büyük trokanter)', 'Femur (greater trochanter)'], zIn(690, 850)],
      ['sac', 'FJ3393', 'bone', 1600, ['Sakrum', 'Sacrum'], (x, y, z) => z < 900],
      ['gmx', 'FJ1418', 'sm', 3000, ['Gluteus maksimus', 'Gluteus maximus'], zIn(690, 900)],
      ['gmd', 'FJ1419', 'dm', 1600, ['Gluteus medius', 'Gluteus medius'], (x, y, z) => z < 900],
      ['pir', 'FJ1428', 'dm', 1300, ['Piriformis', 'Piriformis']],
      ['gsu', 'FJ1417', 'dm', 700, ['Gemellus superior', 'Superior gemellus']],
      ['gin', 'FJ1416', 'dm', 700, ['Gemellus inferior', 'Inferior gemellus']],
      ['oi', 'FJ1426', 'dm', 1300, ['Obturator internus', 'Obturator internus']],
      ['qf', 'FJ1432', 'dm', 900, ['Kuadratus femoris', 'Quadratus femoris']],
      ['am', 'FJ1403', 'dm', 1600, ['Adduktor magnus', 'Adductor magnus'], (x, y, z) => z > 690],
      ['bfl', 'FJ1395', 'dm', 900, ['Biseps femoris uzun başı', 'Biceps femoris long head'], (x, y, z) => z > 690],
      ['st', 'FJ1436', 'dm', 900, ['Semitendinozus', 'Semitendinosus'], (x, y, z) => z > 690],
      ['smb', 'FJ1435', 'dm', 800, ['Semimembranozus', 'Semimembranosus'], (x, y, z) => z > 690]
    ]
  },
  /* omuz, sağ: anterior suprascapular ve aksiller sinir bloğu ortak paketi */
  omz: {
    center: [-120, -65, 1310],
    parts: [
      ['clav', 'FJ3362', 'bone', 1100, ['Klavikula', 'Clavicle']],
      ['scap', 'FJ3384', 'bone', 4200, ['Skapula', 'Scapula']],
      ['hum', 'FJ3368', 'bone', 1900, ['Humerus', 'Humerus'], (x, y, z) => z > 1170],
      ['r1', 'FJ3334', 'bone', 1500, ['1. kaburga', 'First rib']],
      ['asc', 'FJ1592', 'dm', 1200, ['Anterior skalen kas', 'Anterior scalene muscle']],
      ['msc', 'FJ1593', 'dm', 1400, ['Orta skalen kas', 'Middle scalene muscle']],
      ['omo', 'FJ1586', 'sm', 2400, ['Omohyoid kas', 'Omohyoid muscle']],
      ['trt', 'FJ1554', 'sm', 1400, ['Trapez (orta lifler)', 'Trapezius (middle fibres)']],
      ['dsp', 'FJ1513', 'sm', 1600, ['Deltoid (spinal parça)', 'Deltoid (spinal part)']],
      ['dac', 'FJ1467', 'sm', 900, ['Deltoid (akromiyal parça)', 'Deltoid (acromial part)']],
      ['tmi', 'FJ1508', 'dm', 392, ['Teres minör', 'Teres minor']],
      ['tma', 'FJ1507', 'dm', 900, ['Teres majör', 'Teres major']],
      ['trl', 'FJ1479', 'dm', 1100, ['Triseps, uzun baş', 'Triceps, long head'], (x, y, z) => z > 1170],
      ['trs', 'FJ1480', 'dm', 620, ['Triseps, medial baş', 'Triceps, medial head'], (x, y, z) => z > 1170],
      ['sca', 'FJ3579', 'ves', 450, ['Subklavyen arter', 'Subclavian artery']],
      ['ssa', 'FJ2303', 'ves', 900, ['Suprascapular arter', 'Suprascapular artery']],
      ['axa', 'FJ2268', 'ves', 900, ['Aksiller arter', 'Axillary artery']],
      ['pch', 'FJ2291', 'ves', 495, ['Posterior sirkumfleks humeral arter', 'Posterior circumflex humeral artery']]
    ]
  },
  /* diz ve distal uyluk, sağ: safen, iPACK ve geniküler blok ortak paketi */
  diz: {
    center: [-65, -80, 450],
    parts: [
      ['fem', 'FJ3365', 'bone', 3000, ['Femur', 'Femur'], zIn(340, 620)],
      ['tib', 'FJ3387', 'bone', 1500, ['Tibia', 'Tibia'], zIn(270, 400)],
      ['fib', 'FJ3366', 'bone', 700, ['Fibula', 'Fibula'], zIn(270, 400)],
      ['pat', 'FJ3381', 'bone', 306, ['Patella', 'Patella']],
      ['srt', 'FJ1434', 'sm', 1800, ['Sartorius kası', 'Sartorius muscle'], zIn(270, 620)],
      ['vm', 'FJ1443', 'dm', 2400, ['Vastus medialis', 'Vastus medialis'], zIn(330, 620)],
      ['am', 'FJ1403', 'dm', 3000, ['Adduktor magnus', 'Adductor magnus'], zIn(370, 620)],
      ['gr', 'FJ1421', 'sm', 1300, ['Grasilis', 'Gracilis'], zIn(270, 620)],
      ['st', 'FJ1436', 'sm', 1300, ['Semitendinozus', 'Semitendinosus'], zIn(270, 620)],
      ['smb', 'FJ1435', 'dm', 2000, ['Semimembranozus', 'Semimembranosus'], zIn(310, 620)],
      ['bfl', 'FJ1395', 'sm', 1500, ['Biseps femoris uzun başı', 'Biceps femoris long head'], zIn(325, 620)],
      ['bfs', 'FJ1444', 'dm', 1200, ['Biseps femoris kısa başı', 'Biceps femoris short head'], zIn(325, 620)],
      ['gm', 'FJ1397', 'sm', 1300, ['Gastroknemius medial başı', 'Gastrocnemius medial head'], zIn(290, 435)],
      ['gl', 'FJ1394', 'sm', 1300, ['Gastroknemius lateral başı', 'Gastrocnemius lateral head'], zIn(290, 435)],
      ['fa', 'FJ2143', 'ves', 600, ['Femoral arter', 'Femoral artery'], zIn(460, 620)],
      ['fv', 'FJ2144', 'ves', 600, ['Femoral ven', 'Femoral vein'], zIn(475, 620)],
      ['pa', 'FJ2170', 'ves', 1600, ['Popliteal arter', 'Popliteal artery'], zIn(300, 490)],
      ['pv', 'FJ2171', 'ves', 1400, ['Popliteal ven', 'Popliteal vein'], zIn(315, 500)],
      ['dga', 'FJ2137', 'ves', 1100, ['İnen genikülar arter', 'Descending genicular artery']],
      ['smg', 'FJ2166', 'ves', 900, ['Superomedial genikülar arter', 'Superomedial genicular artery']],
      ['slg', 'FJ2162', 'ves', 800, ['Superolateral genikülar arter', 'Superolateral genicular artery']],
      ['img', 'FJ2152', 'ves', 800, ['İnferomedial genikülar arter', 'Inferomedial genicular artery']],
      ['gsv', 'FJ2145', 'ves', 900, ['Büyük safen ven', 'Great saphenous vein'], zIn(270, 620)]
    ]
  },
  /* ayak bileği, sağ */
  aya: {
    center: [-65, -70, 20],
    parts: [
      ['tib', 'FJ3387', 'bone', 1600, ['Tibia, medial malleol', 'Tibia, medial malleolus'], zIn(-10, 130)],
      ['fib', 'FJ3366', 'bone', 900, ['Fibula, lateral malleol', 'Fibula, lateral malleolus'], zIn(-30, 130)],
      ['tal', 'FJ3385', 'bone', 1100, ['Talus', 'Talus']],
      ['cal', 'FJ3360', 'bone', 1200, ['Kalkaneus', 'Calcaneus']],
      ['nav', 'FJ3308', 'bone', 400, ['Naviküler kemik', 'Navicular bone']],
      ['cub', 'FJ3364', 'bone', 400, ['Küboid kemik', 'Cuboid bone']],
      ['cn1', 'FJ3377', 'bone', 300, ['Medial kuneiform', 'Medial cuneiform']],
      ['cn2', 'FJ3370', 'bone', 250, ['İntermediyer kuneiform', 'Intermediate cuneiform']],
      ['cn3', 'FJ3373', 'bone', 250, ['Lateral kuneiform', 'Lateral cuneiform']],
      ['mt1', 'FJ3351', 'bone', 350, ['1. metatars', '1st metatarsal']],
      ['mt2', 'FJ3353', 'bone', 300, ['2. metatars', '2nd metatarsal']],
      ['mt3', 'FJ3355', 'bone', 300, ['3. metatars', '3rd metatarsal']],
      ['mt4', 'FJ3357', 'bone', 300, ['4. metatars', '4th metatarsal']],
      ['mt5', 'FJ3359', 'bone', 300, ['5. metatars', '5th metatarsal']],
      ['tp', 'FJ1440', 'dm', 1200, ['Tibialis posterior', 'Tibialis posterior'], (x, y, z) => z < 130 && y > -150],
      ['fdl', 'FJ1414', 'dm', 1200, ['Fleksör digitorum longus', 'Flexor digitorum longus'], (x, y, z) => z < 130 && y > -100],
      ['fhl', 'FJ1415', 'dm', 1200, ['Fleksör hallusis longus', 'Flexor hallucis longus'], (x, y, z) => z < 130 && y > -100],
      ['ach', 'FJ1405', 'sm', 1200, ['Aşil tendonu', 'Achilles tendon'], (x, y, z) => z < 130],
      ['ta', 'FJ1439', 'dm', 900, ['Tibialis anterior', 'Tibialis anterior'], (x, y, z) => z < 130],
      ['flo', 'FJ1410', 'dm', 800, ['Fibularis longus', 'Fibularis longus'], (x, y, z) => z < 130 && z > -45],
      ['fbr', 'FJ1409', 'dm', 800, ['Fibularis brevis', 'Fibularis brevis'], (x, y, z) => z < 130],
      ['pta', 'FJ2172', 'ves', 1500, ['Posterior tibial arter', 'Posterior tibial artery'], (x, y, z) => z < 130],
      ['ptv', 'FJ2173', 'ves', 1200, ['Posterior tibial ven', 'Posterior tibial vein'], (x, y, z) => z < 130],
      ['ata', 'FJ2130', 'ves', 800, ['Anterior tibial arter', 'Anterior tibial artery'], (x, y, z) => z < 130],
      ['dpa', 'FJ2055', 'ves', 600, ['Dorsalis pedis arteri', 'Dorsalis pedis artery']],
      ['gsv', 'FJ2145', 'ves', 800, ['Büyük safen ven', 'Great saphenous vein'], (x, y, z) => z < 130 && y > -170],
      ['ssv', 'FJ2176', 'ves', 800, ['Küçük safen ven', 'Small saphenous vein'], (x, y, z) => z < 130 && y > -130]
    ]
  },
  /* üst ekstremite, sağ: supraklaviküler, infraklaviküler, aksiller ve suprascapular blok ortak paketi */
  ust: {
    center: [-100, -75, 1310],
    parts: [
      ['clav', 'FJ3362', 'bone', 1100, ['Klavikula', 'Clavicle']],
      ['scap', 'FJ3384', 'bone', 4200, ['Skapula', 'Scapula']],
      ['hum', 'FJ3368', 'bone', 1500, ['Humerus', 'Humerus'], (x, y, z) => z > 1115],
      ['r1', 'FJ3334', 'bone', 1600, ['1. kaburga', 'First rib']],
      ['r2', 'FJ3336', 'bone', 1300, ['2. kaburga', '2nd rib']],
      ['sa', 'FJ1592', 'dm', 1300, ['Anterior skalen kas', 'Anterior scalene muscle']],
      ['sm', 'FJ1593', 'dm', 1500, ['Orta skalen kas', 'Middle scalene muscle']],
      ['scl', 'FJ1460', 'dm', 800, ['Subklavius', 'Subclavius']],
      ['pmin', 'FJ1456', 'dm', 2200, ['Pektoralis minör', 'Pectoralis minor']],
      ['pmj', 'FJ1464', 'sm', 2200, ['Pektoralis majör', 'Pectoralis major']],
      ['pmk', 'FJ1447', 'sm', 900, ['Pektoralis majör (klavikuler parça)', 'Pectoralis major (clavicular part)']],
      ['sub', 'FJ1504', 'dm', 1600, ['Subskapularis', 'Subscapularis']],
      ['ssp', 'FJ1506', 'dm', 1200, ['Supraspinatus', 'Supraspinatus']],
      ['isp', 'FJ1500', 'dm', 1200, ['İnfraspinatus', 'Infraspinatus']],
      ['trt', 'FJ1554', 'sm', 1400, ['Trapez (orta lifler)', 'Trapezius (middle fibres)']],
      ['tma', 'FJ1507', 'dm', 900, ['Teres majör', 'Teres major']],
      ['cbm', 'FJ1488', 'dm', 900, ['Korakobrakiyal kas', 'Coracobrachialis']],
      ['bks', 'FJ1512', 'dm', 1200, ['Biseps, kısa baş', 'Biceps, short head'], (x, y, z) => z > 1115],
      ['bkl', 'FJ1478', 'dm', 1000, ['Biseps, uzun baş', 'Biceps, long head'], (x, y, z) => z > 1115],
      ['trl', 'FJ1479', 'dm', 1200, ['Triseps, uzun baş', 'Triceps, long head'], (x, y, z) => z > 1115],
      ['sca', 'FJ3579', 'ves', 450, ['Subklavyen arter', 'Subclavian artery']],
      ['scv', 'FJ3587', 'ves', 400, ['Subklavyen ven', 'Subclavian vein']],
      ['axa', 'FJ2268', 'ves', 900, ['Aksiller arter', 'Axillary artery']],
      ['axv', 'FJ2269', 'ves', 900, ['Aksiller ven', 'Axillary vein']],
      ['bra', 'FJ2271', 'ves', 700, ['Aksiller–brakiyal arter', 'Axillary–brachial artery'], (x, y, z) => z > 1115],
      ['bas', 'FJ2270', 'ves', 700, ['Bazilik ven', 'Basilic vein'], (x, y, z) => z > 1115],
      ['ssa', 'FJ2303', 'ves', 800, ['Suprascapular arter', 'Suprascapular artery']]
    ]
  },
  /* sırt, sağ: romboid interkostal, SPSIP, intertransvers proses ve interkostal sinir bloğu ortak paketi */
  srt: {
    center: [-58, -22, 1285],
    parts: [
      ['t3', 'FJ3163', 'bone', 1300, ['T3 vertebra', 'T3 vertebra']],
      ['t4', 'FJ3166', 'bone', 1400, ['T4 vertebra', 'T4 vertebra']],
      ['t5', 'FJ3169', 'bone', 1900, ['T5 vertebra', 'T5 vertebra']],
      ['t6', 'FJ3171', 'bone', 1900, ['T6 vertebra', 'T6 vertebra']],
      ['t7', 'FJ3173', 'bone', 1200, ['T7 vertebra', 'T7 vertebra']],
      ['r2', 'FJ3336', 'bone', 1000, ['2. kaburga', '2nd rib'], (x, y) => y > -95],
      ['r3', 'FJ3338', 'bone', 1300, ['3. kaburga', '3rd rib'], (x, y) => y > -95],
      ['r4', 'FJ3340', 'bone', 1300, ['4. kaburga', '4th rib'], (x, y) => y > -95],
      ['r5', 'FJ3342', 'bone', 1400, ['5. kaburga', '5th rib'], (x, y) => y > -95],
      ['r6', 'FJ3344', 'bone', 1400, ['6. kaburga', '6th rib'], (x, y) => y > -95],
      ['r7', 'FJ3346', 'bone', 1100, ['7. kaburga', '7th rib'], (x, y) => y > -95],
      ['scap', 'FJ3384', 'bone', 4200, ['Skapula', 'Scapula']],
      ['ei', 'FJ1451', 'dm', 4600, ['Dış interkostal kaslar', 'External intercostal muscles'], (x, y, z) => z > 1195 && z < 1350 && y > -95],
      ['sps', 'FJ1542', 'dm', 2200, ['Serratus posterior superior', 'Serratus posterior superior']],
      ['ilc', 'FJ1528', 'dm', 1500, ['İliokostalis torasis', 'Iliocostalis thoracis'], zIn(1195, 1365)],
      ['lng', 'FJ1535', 'dm', 1800, ['Longissimus torasis', 'Longissimus thoracis'], zIn(1195, 1365)],
      ['rhm', 'FJ1536', 'sm', 1800, ['Romboid majör', 'Rhomboid major']],
      ['rmi', 'FJ1537', 'sm', 800, ['Romboid minör', 'Rhomboid minor']],
      ['trp', 'FJ1520', 'sm', 1900, ['Trapez (alt lifler)', 'Trapezius (lower fibres)'], zIn(1195, 1345)],
      ['trt', 'FJ1554', 'sm', 1300, ['Trapez (orta lifler)', 'Trapezius (middle fibres)']]
    ]
  },
  /* kosta kenarı, sağ: M-TAPA ve dış oblik interkostal (EOI) blok ortak paketi */
  kos: {
    center: [-85, -140, 1095],
    parts: [
      ['stn', 'FJ3178', 'bone', 900, ['Sternum gövdesi', 'Body of sternum'], (x, y, z) => z < 1235],
      ['xip', 'FJ3153', 'bone', 400, ['Ksifoid çıkıntı', 'Xiphoid process']],
      ['r5', 'FJ3342', 'bone', 1300, ['5. kaburga', '5th rib'], (x, y) => y < -55],
      ['r6', 'FJ3344', 'bone', 1500, ['6. kaburga', '6th rib'], (x, y) => y < -55],
      ['r7', 'FJ3346', 'bone', 1500, ['7. kaburga', '7th rib'], (x, y) => y < -55],
      ['r8', 'FJ3347', 'bone', 1500, ['8. kaburga', '8th rib'], (x, y) => y < -55],
      ['r9', 'FJ3348', 'bone', 1300, ['9. kaburga', '9th rib'], (x, y) => y < -55],
      ['r10', 'FJ3330', 'bone', 1200, ['10. kaburga', '10th rib'], (x, y) => y < -55],
      ['c5', 'FJ3341', 'bone', 700, ['5. kostal kıkırdak', '5th costal cartilage']],
      ['c6', 'FJ3343', 'bone', 900, ['6. kostal kıkırdak', '6th costal cartilage']],
      ['c7', 'FJ3345', 'bone', 1200, ['7. kostal kıkırdak', '7th costal cartilage'], (x) => x < 6],
      ['alba', 'FJ1448', 'dm', 500, ['Linea alba', 'Linea alba'], zIn(985, 1180)],
      ['ei', 'FJ1451', 'dm', 4200, ['Dış interkostal kaslar', 'External intercostal muscles'], (x, y, z) => z > 1015 && z < 1225 && y < -55],
      ['eo', 'FJ1452', 'sm', 5200, ['Dış oblik kas ve aponevrozu', 'External oblique muscle and aponeurosis'], (x, y, z) => z > 985 && y < -62]
    ]
  },
  /* bel, sağ paraspinal: TLIP */
  bel: {
    center: [-24, -45, 982],
    parts: [
      ['l1', 'FJ3157', 'bone', 1500, ['L1 vertebra', 'L1 vertebra']],
      ['l2', 'FJ3159', 'bone', 2000, ['L2 vertebra', 'L2 vertebra']],
      ['l3', 'FJ3162', 'bone', 2200, ['L3 vertebra', 'L3 vertebra']],
      ['l4', 'FJ3165', 'bone', 2000, ['L4 vertebra', 'L4 vertebra']],
      ['l5', 'FJ3168', 'bone', 1500, ['L5 vertebra', 'L5 vertebra']],
      ['pso', 'FJ1431', 'dm', 1500, ['Psoas majör', 'Psoas major'], zIn(915, 1050)],
      /* BP3D longissimusu orta hatta kadar uzanır; multifidusun yeri için medialden kırpılır */
      ['lng', 'FJ1535', 'dm', 2600, ['Longissimus', 'Longissimus'], (x, y, z) => z > 912 && z < 1052 && x < -16],
      ['ilc', 'FJ1527', 'dm', 2200, ['İliokostalis', 'Iliocostalis'], zIn(912, 1052)]
    ]
  },
  /* karın duvarı, sağ: QL 1–3, rektus kılıfı ve ilioinguinal/iliohipogastrik blok ortak paketi */
  kar: {
    center: [-70, -110, 985],
    parts: [
      ['l2', 'FJ3159', 'bone', 1600, ['L2 vertebra', 'L2 vertebra']],
      ['l3', 'FJ3162', 'bone', 1600, ['L3 vertebra', 'L3 vertebra']],
      ['l4', 'FJ3165', 'bone', 1700, ['L4 vertebra', 'L4 vertebra']],
      ['r11', 'FJ3331', 'bone', 1100, ['11. kaburga', '11th rib']],
      ['r12', 'FJ3332', 'bone', 1000, ['12. kaburga', '12th rib']],
      ['hip', 'FJ3152', 'bone', 2600, ['İliak kemik (krest ve SİAS)', 'Hip bone (iliac crest and ASIS)'], (x, y, z) => z > 845],
      ['alba', 'FJ1448', 'dm', 700, ['Linea alba', 'Linea alba'], zIn(870, 1105)],
      ['pso', 'FJ1431', 'dm', 1800, ['Psoas majör', 'Psoas major'], zIn(870, 1085)],
      ['ili', 'FJ1422', 'dm', 1300, ['İliakus', 'Iliacus'], (x, y, z) => z > 860],
      ['lng', 'FJ1535', 'dm', 1500, ['Longissimus (erektör spina)', 'Longissimus (erector spinae)'], zIn(890, 1090)],
      ['ilc', 'FJ1527', 'dm', 1300, ['İliokostalis (erektör spina)', 'Iliocostalis (erector spinae)'], zIn(890, 1090)],
      ['kid', 'FJ3147', 'dm', 1400, ['Böbrek', 'Kidney']],
      ['eo', 'FJ1452', 'sm', 4200, ['Dış oblik kas ve aponevrozu', 'External oblique muscle and aponeurosis'], zIn(872, 1105)]
    ]
  },
  /* göğüs duvarı, sağ: PECS I, PECS II ve serratus anterior planı ortak paketi */
  gog: {
    center: [-110, -130, 1240],
    parts: [
      ['r2', 'FJ3336', 'bone', 1300, ['2. kaburga', '2nd rib']],
      ['r3', 'FJ3338', 'bone', 1500, ['3. kaburga', '3rd rib']],
      ['r4', 'FJ3340', 'bone', 1600, ['4. kaburga', '4th rib']],
      ['r5', 'FJ3342', 'bone', 1600, ['5. kaburga', '5th rib']],
      ['r6', 'FJ3344', 'bone', 1600, ['6. kaburga', '6th rib']],
      ['r7', 'FJ3346', 'bone', 1500, ['7. kaburga', '7th rib']],
      ['clav', 'FJ3362', 'bone', 1000, ['Klavikula', 'Clavicle']],
      ['ic', 'FJ1454', 'dm', 5000, ['İnterkostal kaslar', 'Intercostal muscles'], (x, y, z) => z > 1130 && z < 1320 && y < -40],
      ['pmi', 'FJ1456', 'dm', 2600, ['Pektoralis minör', 'Pectoralis minor']],
      ['sa', 'FJ1459', 'dm', 5200, ['Serratus anterior', 'Serratus anterior'], zIn(1120, 1330)],
      ['pmc', 'FJ1447', 'sm', 1500, ['Pektoralis majör (klaviküler baş)', 'Pectoralis major (clavicular head)']],
      ['pms', 'FJ1464', 'sm', 2600, ['Pektoralis majör (sternokostal baş)', 'Pectoralis major (sternocostal head)']],
      ['pma', 'FJ1446', 'sm', 1000, ['Pektoralis majör (abdominal baş)', 'Pectoralis major (abdominal head)']],
      ['axa', 'FJ2268', 'ves', 700, ['Aksiller arter', 'Axillary artery']],
      ['axv', 'FJ2269', 'ves', 700, ['Aksiller ven', 'Axillary vein']],
      ['taa', 'FJ2304', 'ves', 300, ['Torakoakromiyal arter', 'Thoracoacromial artery']],
      ['tap', 'FJ2361', 'ves', 400, ['Torakoakromiyal arter, pektoral dal', 'Thoracoacromial artery, pectoral branch']],
      ['lta', 'FJ1938', 'ves', 600, ['Lateral torasik arter', 'Lateral thoracic artery']],
      ['tda', 'FJ2305', 'ves', 500, ['Torakodorsal arter', 'Thoracodorsal artery']]
    ]
  },
  isb: {
    center: [-30, -80, 1395],
    parts: [
      ['c3', 'FJ3161', 'bone', 2200, ['C3 vertebra', 'C3 vertebra']],
      ['c4', 'FJ3164', 'bone', 2200, ['C4 vertebra', 'C4 vertebra']],
      ['c5', 'FJ3167', 'bone', 2200, ['C5 vertebra', 'C5 vertebra']],
      ['c6', 'FJ3170', 'bone', 2400, ['C6 vertebra (Chassaignac tüberkülü)', 'C6 vertebra (Chassaignac tubercle)']],
      ['c7', 'FJ3172', 'bone', 2000, ['C7 vertebra', 'C7 vertebra']],
      ['t1', 'FJ3158', 'bone', 1700, ['T1 vertebra', 'T1 vertebra']],
      ['clav', 'FJ3362', 'bone', 1200, ['Klavikula', 'Clavicle']],
      ['r1', 'FJ3334', 'bone', 2400, ['1. kaburga', 'First rib']],
      ['scap', 'FJ3384', 'bone', 3500, ['Skapula', 'Scapula']],
      ['sa', 'FJ1592', 'dm', 2600, ['Anterior skalen kas', 'Anterior scalene muscle']],
      ['sm', 'FJ1593', 'dm', 3200, ['Orta skalen kas', 'Middle scalene muscle']],
      ['sp', 'FJ1594', 'dm', 2400, ['Posterior skalen kas', 'Posterior scalene muscle']],
      ['lev', 'FJ1532', 'dm', 2400, ['Levator skapula', 'Levator scapulae']],
      ['scm', 'FJ1595', 'sm', 4000, ['Sternokleidomastoid kas', 'Sternocleidomastoid muscle'], (x) => x < 4],
      ['omo', 'FJ1586', 'sm', 2400, ['Omohyoid kas', 'Omohyoid muscle']],
      ['sca', 'FJ3579', 'ves', 450, ['Subklavyen arter', 'Subclavian artery']],
      ['cca', 'FJ3564', 'ves', 800, ['Ana karotis arter', 'Common carotid artery']],
      ['ijv', 'FJ3585', 'ves', 226, ['İç juguler ven', 'Internal jugular vein']],
      ['va', 'FJ1725', 'ves', 800, ['Vertebral arter', 'Vertebral artery']]
    ]
  },
  esp: {
    parts: [
      ['t4', 'FJ3166', 'bone', 2200, ['T4 vertebra', 'T4 vertebra']],
      ['t5', 'FJ3169', 'bone', 2400, ['T5 vertebra', 'T5 vertebra']],
      ['t6', 'FJ3171', 'bone', 2200, ['T6 vertebra', 'T6 vertebra']],
      ['t7', 'FJ3173', 'bone', 2200, ['T7 vertebra', 'T7 vertebra']],
      ['r4', 'FJ3340', 'bone', 1500, ['4. kaburga', '4th rib'], (x, y) => y > -90],
      ['r5', 'FJ3342', 'bone', 1500, ['5. kaburga', '5th rib'], (x, y) => y > -90],
      ['r6', 'FJ3344', 'bone', 1500, ['6. kaburga', '6th rib'], (x, y) => y > -90],
      ['r7', 'FJ3346', 'bone', 1500, ['7. kaburga', '7th rib'], (x, y) => y > -90],
      ['ilc', 'FJ1528', 'dm', 2200, ['İliokostalis torasis', 'Iliocostalis thoracis'], zIn(1150, 1330)],
      ['lng', 'FJ1535', 'dm', 2600, ['Longissimus torasis', 'Longissimus thoracis'], zIn(1150, 1330)],
      ['spn', 'FJ1544', 'dm', 1600, ['Spinalis torasis', 'Spinalis thoracis'], zIn(1150, 1330)],
      ['ssp', 'FJ1540', 'dm', 1600, ['Semispinalis torasis', 'Semispinalis thoracis'], zIn(1150, 1330)],
      ['rhm', 'FJ1536', 'sm', 2200, ['Rhomboid majör', 'Rhomboid major'], zIn(1150, 1330)],
      ['trp', 'FJ1520', 'sm', 2600, ['Trapez (alt lifler)', 'Trapezius (lower fibres)'], zIn(1150, 1340)]
    ]
  },
  tap: {
    parts: [
      ['l1', 'FJ3157', 'bone', 2000, ['L1 vertebra', 'L1 vertebra']],
      ['l2', 'FJ3159', 'bone', 2000, ['L2 vertebra', 'L2 vertebra']],
      ['l3', 'FJ3162', 'bone', 2000, ['L3 vertebra', 'L3 vertebra']],
      ['r10', 'FJ3330', 'bone', 1400, ['10. kaburga', '10th rib']],
      ['r11', 'FJ3331', 'bone', 1200, ['11. kaburga', '11th rib']],
      ['r12', 'FJ3332', 'bone', 1000, ['12. kaburga', '12th rib']],
      ['hip', 'FJ3152', 'bone', 4000, ['İliak kemik (iliak krest)', 'Hip bone (iliac crest)'], zIn(860, 1000)],
      ['eo', 'FJ1452', 'sm', 4000, ['Dış oblik kas', 'External oblique muscle'], zIn(880, 1120)],
      ['pso', 'FJ1431', 'dm', 1800, ['Psoas majör', 'Psoas major'], zIn(900, 1100)]
    ]
  },
  acb: {
    parts: [
      ['fem', 'FJ3365', 'bone', 2500, ['Femur', 'Femur'], zIn(420, 780)],
      ['srt', 'FJ1434', 'sm', 2400, ['Sartorius kası', 'Sartorius muscle'], zIn(420, 780)],
      ['vm', 'FJ1443', 'dm', 2800, ['Vastus medialis', 'Vastus medialis'], zIn(420, 780)],
      ['vi', 'FJ1441', 'dm', 2000, ['Vastus intermedius', 'Vastus intermedius'], zIn(420, 780)],
      ['vl', 'FJ1442', 'dm', 2400, ['Vastus lateralis', 'Vastus lateralis'], zIn(420, 780)],
      ['rf', 'FJ1433', 'sm', 2000, ['Rektus femoris', 'Rectus femoris'], zIn(420, 780)],
      ['al', 'FJ1402', 'dm', 2200, ['Adduktor longus', 'Adductor longus'], zIn(420, 780)],
      ['am', 'FJ1403', 'dm', 3000, ['Adduktor magnus', 'Adductor magnus'], zIn(420, 780)],
      ['gr', 'FJ1421', 'sm', 1600, ['Grasilis', 'Gracilis'], zIn(420, 780)],
      ['fa', 'FJ2143', 'ves', 900, ['Femoral arter', 'Femoral artery'], zIn(420, 780)],
      ['fv', 'FJ2144', 'ves', 900, ['Femoral ven', 'Femoral vein'], zIn(420, 780)],
      ['gsv', 'FJ2145', 'ves', 600, ['Büyük safen ven', 'Great saphenous vein'], zIn(420, 780)]
    ]
  },
  /* kasık bölgesi: femoral sinir, fasya iliaka (infra- ve suprainguinal) ve PENG blokları bu paketi paylaşır;
     iğne ve LA her blokta anat-gercek.js içinde ayrı tanımlanır */
  ing: {
    center: [-75, -110, 830],
    parts: [
      ['hip', 'FJ3152', 'bone', 5000, ['İliak kemik (ASİS, AİİS, iliopubik eminens)', 'Hip bone (ASIS, AIIS, iliopubic eminence)'], zIn(740, 970)],
      ['fem', 'FJ3365', 'bone', 2500, ['Femur başı ve boynu', 'Femoral head and neck'], zIn(700, 840)],
      ['ili', 'FJ1422', 'dm', 2600, ['İliakus kası', 'Iliacus muscle'], zIn(700, 970)],
      ['pso', 'FJ1431', 'dm', 2600, ['Psoas majör (tendonu)', 'Psoas major (tendon)'], zIn(700, 1000)],
      ['pec', 'FJ1427', 'dm', 1800, ['Pektineus', 'Pectineus'], zIn(700, 830)],
      ['srt', 'FJ1434', 'sm', 2000, ['Sartorius kası', 'Sartorius muscle'], zIn(700, 910)],
      ['rf', 'FJ1433', 'sm', 1800, ['Rektus femoris', 'Rectus femoris'], zIn(700, 880)],
      ['tfl', 'FJ1438', 'sm', 1600, ['Tensör fasya lata', 'Tensor fasciae latae'], zIn(700, 930)],
      ['fa', 'FJ2143', 'ves', 800, ['Femoral arter', 'Femoral artery'], zIn(700, 840)],
      ['eia', 'FJ3567', 'ves', 600, ['Dış iliyak arter', 'External iliac artery']],
      ['fv', 'FJ2144', 'ves', 800, ['Femoral ven', 'Femoral vein'], zIn(700, 810)],
      ['eiv', 'FJ3568', 'ves', 600, ['Dış iliyak ven', 'External iliac vein']]
    ]
  },
  pop: {
    center: [-75, -60, 470],
    parts: [
      ['fem', 'FJ3365', 'bone', 2500, ['Femur (distal)', 'Femur (distal)'], zIn(330, 640)],
      ['tib', 'FJ3387', 'bone', 1600, ['Tibia (proksimal)', 'Tibia (proximal)'], zIn(270, 400)],
      ['fib', 'FJ3366', 'bone', 900, ['Fibula başı', 'Fibular head'], zIn(270, 400)],
      ['bfl', 'FJ1395', 'sm', 2400, ['Biseps femoris uzun başı', 'Biceps femoris long head'], zIn(330, 640)],
      ['bfs', 'FJ1444', 'dm', 1800, ['Biseps femoris kısa başı', 'Biceps femoris short head'], zIn(330, 640)],
      ['st', 'FJ1436', 'sm', 1800, ['Semitendinozus', 'Semitendinosus'], zIn(330, 640)],
      ['smb', 'FJ1435', 'dm', 2200, ['Semimembranozus', 'Semimembranosus'], zIn(330, 640)],
      ['gl', 'FJ1394', 'sm', 1600, ['Gastroknemius lateral başı', 'Gastrocnemius lateral head'], zIn(300, 430)],
      ['gm', 'FJ1397', 'sm', 1600, ['Gastroknemius medial başı', 'Gastrocnemius medial head'], zIn(300, 430)],
      ['pv', 'FJ2171', 'ves', 700, ['Popliteal ven', 'Popliteal vein'], zIn(320, 500)],
      ['fa', 'FJ2143', 'ves', 600, ['Femoral arter (adduktor hiatusa)', 'Femoral artery (to adductor hiatus)'], zIn(460, 640)]
    ]
  }
};

/* paravertebral: ESP ile aynı omur, kaburga ve kaslar + türetilmiş plevra */
REGIONS.pvb = { parts: REGIONS.esp.parts };

function findObj(id) {
  for (const d of fs.readdirSync(ROOT)) { const f = path.join(ROOT, d, id + '.obj'); if (fs.existsSync(f)) return f; }
  throw new Error('OBJ yok: ' + id);
}
const RAW = {};
function readObj(id) {
  if (RAW[id]) return RAW[id];
  const v = [], idx = [];
  for (const line of fs.readFileSync(findObj(id), 'utf8').split('\n')) {
    if (line.startsWith('v ')) { const p = line.trim().split(/\s+/); v.push(+p[1], +p[2], +p[3]); }
    else if (line.startsWith('f ')) {
      const p = line.trim().split(/\s+/).slice(1).map(s => parseInt(s, 10) - 1);
      for (let i = 1; i + 1 < p.length; i++) idx.push(p[0], p[i], p[i + 1]);
    }
  }
  /* aynı konumdaki çift köşeleri birleştir: BP3D kas dosyalarında yüzeyler dikiş yerlerinde ayrıktır;
     birleştirince model kapalı hacim olur (kesit kapağı ve yumuşak gölgeleme için gerekli) */
  const w = new Map(), map = new Uint32Array(v.length / 3), wv = [];
  for (let k = 0; k < v.length / 3; k++) { const key = Math.round(v[k * 3] * 100) + ',' + Math.round(v[k * 3 + 1] * 100) + ',' + Math.round(v[k * 3 + 2] * 100); let n = w.get(key); if (n == null) { n = wv.length / 3; w.set(key, n); wv.push(v[k * 3], v[k * 3 + 1], v[k * 3 + 2]); } map[k] = n; }
  const wi = []; for (let t = 0; t < idx.length; t += 3) { const a = map[idx[t]], b = map[idx[t + 1]], c = map[idx[t + 2]]; if (a !== b && b !== c && a !== c) wi.push(a, b, c); }
  return (RAW[id] = { v: new Float32Array(wv), i: new Uint32Array(wi) });
}
function crop(m, keep) {
  const out = [], V = m.v, ok = (a) => keep(V[a * 3], V[a * 3 + 1], V[a * 3 + 2]);
  for (let t = 0; t < m.i.length; t += 3) { const a = m.i[t], b = m.i[t + 1], c = m.i[t + 2]; if (ok(a) && ok(b) && ok(c)) out.push(a, b, c); }
  return { v: m.v, i: new Uint32Array(out) };
}
function compact(m) {
  const map = new Int32Array(m.v.length / 3).fill(-1), v = [], i = new Uint32Array(m.i.length);
  for (let k = 0; k < m.i.length; k++) { const o = m.i[k]; if (map[o] < 0) { map[o] = v.length / 3; v.push(m.v[o * 3], m.v[o * 3 + 1], m.v[o * 3 + 2]); } i[k] = map[o]; }
  return { v: new Float32Array(v), i };
}
/* Kırpılan modelin açık kenar halkalarını, halkanın ağırlık merkezinden yelpaze üçgenlerle kapatır.
   Böylece model kapalı bir hacim olur ve tarayıcıdaki kesit kapağı (stencil tek/çift sayımı) doğru çalışır. */
function closeLoops(m) {
  const cnt = new Map(), key = (a, b) => a < b ? a + ',' + b : b + ',' + a;
  for (let t = 0; t < m.i.length; t += 3) for (let e = 0; e < 3; e++) { const a = m.i[t + e], b = m.i[t + (e + 1) % 3], k = key(a, b); const c = cnt.get(k); if (c) c.n++; else cnt.set(k, { n: 1, a, b }); }
  const next = new Map(); for (const { n, a, b } of cnt.values()) if (n === 1) { (next.get(a) || next.set(a, []).get(a)).push(b); (next.get(b) || next.set(b, []).get(b)).push(a); }
  const used = new Set(), v = Array.from(m.v), idx = Array.from(m.i); let loops = 0;
  for (const s of next.keys()) {
    if (used.has(s)) continue; const loop = [s]; used.add(s); let prev = -1, cur = s;
    for (;;) { const nb = (next.get(cur) || []).find(x => x !== prev && !used.has(x)); if (nb == null) break; loop.push(nb); used.add(nb); prev = cur; cur = nb; }
    if (loop.length < 3) continue;
    const c = [0, 0, 0]; for (const p of loop) for (let a = 0; a < 3; a++) c[a] += m.v[p * 3 + a] / loop.length;
    const ci = v.length / 3; v.push(...c);
    for (let k = 0; k < loop.length; k++) idx.push(ci, loop[k], loop[(k + 1) % loop.length]);
    loops++;
  }
  return { v: new Float32Array(v), i: new Uint32Array(idx), loops };
}
function verts(id, keep) { const m = readObj(id), r = []; for (let k = 0; k < m.v.length; k += 3) { const p = [m.v[k], m.v[k + 1], m.v[k + 2]]; if (!keep || keep(...p)) r.push(p); } return r; }
const add = (a, b) => a.map((v, i) => v + b[i]);
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/* ---- bölgeye özgü türetilmiş yapılar (mm) ---- */
const X = { nerves: [], meshes: [], needle: null, la: null, focus: null };

function lateralTip(id) { /* sağ transvers çıkıntının en lateral noktası */
  let best = null; for (const p of verts(id)) if (!best || p[0] < best[0]) best = p; return best;
}
function ribLowerPath(id, n, yMin) { /* kaburganın alt kenarı (kostal oluk), arkadan öne */
  const vs = verts(id, (x, y) => y > yMin), bins = [];
  const cx = 0, cy = -60;
  for (const p of vs) { const a = Math.atan2(p[1] - cy, p[0] - cx); const b = Math.floor((a + Math.PI) / (2 * Math.PI) * 90); (bins[b] = bins[b] || []).push(p); }
  const pts = [];
  bins.forEach(arr => { if (!arr || arr.length < 6) return; const c = [0, 0, 0]; let zmin = 1e9; for (const p of arr) { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; zmin = Math.min(zmin, p[2]); } pts.push([c[0] / arr.length, c[1] / arr.length, zmin + 2.5]); });
  pts.sort((a, b) => b[1] - a[1]); /* arka (y büyük) → ön */
  const step = Math.max(1, Math.floor(pts.length / n)); return pts.filter((_, i) => i % step === 0);
}

if (REGION === 'esp' || REGION === 'pvb' || REGION === 'srt') {
  const tip = lateralTip('FJ3169'); /* T5 transvers çıkıntı ucu */
  const tip6 = lateralTip('FJ3171');
  X.focus = tip;
  const mk = (vid, rib, z0, tr, en) => {
    const t = lateralTip(vid);
    const F = [t[0] + 17, t[1] - 18, t[2] - 9]; /* intervertebral foramen yaklaşık */
    const rp = ribLowerPath(rib, 14, -150).filter(p => p[0] < t[0] + 6);
    X.nerves.push(['v' + vid, 1.4, [tr + ' (interkostal sinir)', en + ' (intercostal nerve)'], [F, ...rp.slice(0, 12)]]);
    X.nerves.push(['d' + vid, 1.1, [tr + ' dorsal dal', en + ' dorsal ramus'], [F, [F[0] - 4, F[1] + 12, F[2] - 2], [t[0] + 6, t[1] + 14, t[2] - 6], [t[0] - 2, t[1] + 30, t[2] - 10], [t[0] - 10, t[1] + 42, t[2] - 14]]]);
  };
  mk('FJ3169', 'FJ3342', 0, 'T5 spinal sinir', 'T5 spinal nerve');
  mk('FJ3171', 'FJ3344', 0, 'T6 spinal sinir', 'T6 spinal nerve');
  if (REGION === 'srt') { mk('FJ3163', 'FJ3338', 0, 'T3 spinal sinir', 'T3 spinal nerve'); mk('FJ3166', 'FJ3340', 0, 'T4 spinal sinir', 'T4 spinal nerve'); }
  /* iğne: parasagital düzlemde, kraniyalden kaudale; uç T5 TP'nin arka yüzünde */
  const nt = [tip[0] + 4, tip[1] + 5, tip[2]];
  X.needle = { from: [nt[0], nt[1] + 42, nt[2] + 48], tip: nt };
  X.la = { at: [tip[0] + 5, tip[1] + 7, tip[2] - 8], r: [16, 6, 42] }; /* mm: x (lateral), y (ön-arka), z (kraniokaudal) */
  void tip6;
}

if (REGION === 'acb') {
  /* femoral arter merkez hattı (z dilimleri) */
  const fa = verts('FJ2143'), axis = [];
  for (let z = 760; z >= 440; z -= 20) { const s = fa.filter(p => Math.abs(p[2] - z) < 6); if (s.length) axis.push([s.reduce((a, p) => a + p[0], 0) / s.length, s.reduce((a, p) => a + p[1], 0) / s.length, z]); }
  const at = (z) => { let b = axis[0]; for (const p of axis) if (Math.abs(p[2] - z) < Math.abs(b[2] - z)) b = p; return b; };
  /* safen sinir: arterin lateralinden önüne, kanal sonunda mediale geçer */
  const sn = axis.map(p => { const t = (760 - p[2]) / 320; const off = t < 0.5 ? lerp([-7, -3, 0], [-1, -8, 0], t * 2) : lerp([-1, -8, 0], [7, -6, 0], (t - 0.5) * 2); return add(p, off); });
  X.nerves.push(['sn', 1.3, ['Safen sinir', 'Saphenous nerve'], sn]);
  X.nerves.push(['nvm', 1.2, ['Vastus medialis siniri', 'Nerve to vastus medialis'], [add(at(760), [-11, -2, 0]), add(at(700), [-15, -1, 0]), add(at(640), [-21, 0, 0]), add(at(580), [-27, 2, 0])]]);
  const c = at(600); X.focus = c;
  const nt = add(c, [-8, -3, 0]);
  X.needle = { from: add(nt, [-48, -36, 0]), tip: nt };
  X.la = { at: add(c, [-3, -2, 0]), r: [11, 10, 30] };
}

if (REGION === 'tap') {
  /* dış oblik kasın iç yüzeyinden ışın yöntemiyle iç oblik ve transversus abdominis tabakaları (şematik) */
  const eo = verts('FJ1452', zIn(880, 1120)), C = [0, -100];
  const TH0 = 130, TH1 = 262, DT = 4, Z0 = 900, Z1 = 1090, DZ = 6;
  const nT = Math.floor((TH1 - TH0) / DT) + 1, nZ = Math.floor((Z1 - Z0) / DZ) + 1, rin = [];
  const ang = (p) => { let a = Math.atan2(p[1] - C[1], p[0] - C[0]) * 180 / Math.PI; if (a < 0) a += 360; return a; };
  const cells = new Map();
  for (const p of eo) { const a = ang(p), ti = Math.round((a - TH0) / DT), zi = Math.round((p[2] - Z0) / DZ); if (ti < 0 || ti >= nT || zi < 0 || zi >= nZ) continue; const r = Math.hypot(p[0] - C[0], p[1] - C[1]); const k = zi * nT + ti; if (!cells.has(k) || cells.get(k) > r) cells.set(k, r); }
  for (let zi = 0; zi < nZ; zi++) { rin[zi] = []; for (let ti = 0; ti < nT; ti++) rin[zi][ti] = cells.has(zi * nT + ti) ? cells.get(zi * nT + ti) : NaN; }
  /* boşlukları komşu ortalamasıyla doldur, sonra yumuşat */
  for (let it = 0; it < 6; it++) for (let zi = 0; zi < nZ; zi++) for (let ti = 0; ti < nT; ti++) if (isNaN(rin[zi][ti])) { let s = 0, n = 0; for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const v = rin[zi + a] && rin[zi + a][ti + b]; if (v > 0) { s += v; n++; } } if (n >= 2) rin[zi][ti] = s / n; }
  for (let it = 0; it < 3; it++) { const c2 = rin.map(r => r.slice()); for (let zi = 1; zi < nZ - 1; zi++) for (let ti = 1; ti < nT - 1; ti++) { const v = [c2[zi][ti], c2[zi + 1][ti], c2[zi - 1][ti], c2[zi][ti + 1], c2[zi][ti - 1]].filter(x => x > 0); if (v.length >= 3) rin[zi][ti] = v.reduce((a, b) => a + b, 0) / v.length; } }
  const P = (ti, zi, d) => { const a = (TH0 + ti * DT) * Math.PI / 180, r = rin[zi][ti] - d; return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a), Z0 + zi * DZ]; };
  const P2 = (thDeg, z, d) => { const tf = (thDeg - TH0) / DT, zf = (z - Z0) / DZ, ti = Math.max(0, Math.min(nT - 2, Math.floor(tf))), zi = Math.max(0, Math.min(nZ - 2, Math.floor(zf))), u = tf - ti, w = zf - zi; const r = (1 - u) * (1 - w) * rin[zi][ti] + u * (1 - w) * rin[zi][ti + 1] + (1 - u) * w * rin[zi + 1][ti] + u * w * rin[zi + 1][ti + 1]; const a = thDeg * Math.PI / 180; return [C[0] + (r - d) * Math.cos(a), C[1] + (r - d) * Math.sin(a), z]; };
  const slab = (id, name, d0, d1, okCell) => { /* iki yüzeyli kapalı tabaka */
    const v = [], idx = [], vi = {}, key = (ti, zi, s) => s + ':' + zi + ':' + ti;
    const put = (ti, zi, s) => { const k = key(ti, zi, s); if (vi[k] == null) { vi[k] = v.length / 3; v.push(...P(ti, zi, s ? d1 : d0)); } return vi[k]; };
    const good = (ti, zi) => rin[zi][ti] > 0 && okCell(TH0 + ti * DT, Z0 + zi * DZ);
    for (let zi = 0; zi < nZ - 1; zi++) for (let ti = 0; ti < nT - 1; ti++) {
      if (!(good(ti, zi) && good(ti + 1, zi) && good(ti, zi + 1) && good(ti + 1, zi + 1))) continue;
      for (const s of [0, 1]) { const a = put(ti, zi, s), b = put(ti + 1, zi, s), c = put(ti + 1, zi + 1, s), e = put(ti, zi + 1, s); if (s) idx.push(a, b, c, a, c, e); else idx.push(a, c, b, a, e, c); }
    }
    /* yan duvarlar: iki yüzeyin açık kenarlarını birleştirerek tabakayı kapalı hacim yap */
    const ec = new Map(), ek = (p, q) => p < q ? p + '|' + q : q + '|' + p, inv = {}; for (const k in vi) inv[vi[k]] = k;
    const n0 = idx.length; for (let t = 0; t < n0; t += 3) { if (!inv[idx[t]].startsWith('0:')) continue; for (let e = 0; e < 3; e++) { const p = idx[t + e], q = idx[t + (e + 1) % 3], k = ek(p, q); ec.set(k, (ec.get(k) || 0) + 1); } }
    for (const [k, n] of ec) { if (n !== 1) continue; const [p, q] = k.split('|').map(Number), p1 = vi['1' + inv[p].slice(1)], q1 = vi['1' + inv[q].slice(1)]; idx.push(p, q, q1, p, q1, p1); }
    X.meshes.push({ id, g: 'dm', name, v: new Float32Array(v), i: new Uint32Array(idx) });
  };
  /* İO: krestten kostal kenara; TA biraz daha geniş */
  slab('io', ['İç oblik kas (şematik)', 'Internal oblique muscle (schematic)'], 1.5, 9.5, (th, z) => z > 935 && z < 1075 && th < 252);
  slab('ta', ['Transversus abdominis (şematik)', 'Transversus abdominis (schematic)'], 12, 17, (th, z) => z > 925 && z < 1085);
  const D = 10.8; /* TAP düzlemi */
  const nerve = (id, tr, en, z0) => { const pts = []; for (let th = 150; th <= 250; th += 10) pts.push(P2(th, z0 - (th - 150) * 0.28, D)); X.nerves.push([id, 1.2, [tr, en], pts]); };
  nerve('t10', 'T10 interkostal sinir', 'T10 intercostal nerve', 1060);
  nerve('t11', 'T11 interkostal sinir', 'T11 intercostal nerve', 1034);
  nerve('t12', 'Subkostal sinir (T12)', 'Subcostal nerve (T12)', 1008);
  nerve('ih', 'İliohipogastrik sinir (L1)', 'Iliohypogastric nerve (L1)', 982);
  const tip = P2(186, 1000, D); X.focus = tip;
  X.needle = { from: P2(222, 1000, -38), tip };
  /* LA: TAP düzleminde mercek biçimli yama */
  const v = [], idx = [], A = 168, B = 210, Za = 972, Zb = 1028, n = 14;
  for (let s = 0; s < 2; s++) for (let j = 0; j <= n; j++) for (let k = 0; k <= n; k++) {
    const th = A + (B - A) * k / n, z = Za + (Zb - Za) * j / n, e = Math.max(0, 1 - Math.pow(2 * k / n - 1, 2) - Math.pow(2 * j / n - 1, 2) * 0.9);
    v.push(...P2(th, z, D + (s ? -1 : 1) * (0.3 + 2.6 * Math.sqrt(e))));
  }
  const g = (s, j, k) => s * (n + 1) * (n + 1) + j * (n + 1) + k;
  for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) { idx.push(g(0, j, k), g(0, j, k + 1), g(0, j + 1, k + 1), g(0, j, k), g(0, j + 1, k + 1), g(0, j + 1, k)); idx.push(g(1, j, k), g(1, j + 1, k + 1), g(1, j, k + 1), g(1, j, k), g(1, j + 1, k), g(1, j + 1, k + 1)); }
  X.meshes.push({ id: 'la', g: 'blk', name: ['Lokal anestezik (temsilî)', 'Local anaesthetic (illustrative)'], v: new Float32Array(v), i: new Uint32Array(idx) });
  X.la = { mesh: 'la' };
}

if (REGION === 'ing') {
  /* Ölçülen işaretler (mm): ASİS [-130,-139,896], AİİS [-121,-121,874], iliopubik eminens [-51,-115,804];
     femoral arter z820 [-48,-120], iliopsoas ön yüzü z820 x-60..-70 y≈-113. Femoral sinir psoas-iliakus oluğunda,
     fasya iliakanın altında, arterin ~1,5 cm lateralinde iner. */
  X.nerves.push(['fn', 2.2, ['Femoral sinir (L2–L4)', 'Femoral nerve (L2–L4)'],
    [[-74, -84, 950], [-77, -100, 915], [-79, -110, 880], [-74, -116, 850], [-64, -120, 820], [-60, -123, 795]]]);
  X.nerves.push(['sap', 1.2, ['Safen sinir', 'Saphenous nerve'], [[-60, -123, 795], [-57, -129, 770], [-55, -131, 740], [-52, -129, 710]]]);
  X.nerves.push(['fnm', 1.3, ['Femoral sinir kas dalları', 'Femoral nerve muscular branches'], [[-60, -123, 795], [-70, -126, 772], [-82, -127, 748], [-92, -124, 720]]]);
  X.nerves.push(['fnc', 1.0, ['Ön femoral kutanöz dallar', 'Anterior femoral cutaneous branches'], [[-61, -124, 792], [-70, -134, 772], [-82, -139, 748], [-92, -141, 722]]]);
  X.nerves.push(['lfcn', 1.2, ['Lateral femoral kutanöz sinir', 'Lateral femoral cutaneous nerve'],
    [[-62, -70, 965], [-88, -92, 940], [-110, -114, 914], [-122, -134, 898], [-124, -142, 878], [-127, -142, 845], [-130, -140, 815]]]);
  /* eklem dalları: femoral sinirden ve medialden (aksesuar obturator/obturator) ön kapsüle, AİİS ile iliopubik eminens arası */
  X.nerves.push(['afn', 0.8, ['Femoral sinirin eklem dalları (şematik)', 'Articular branches of femoral nerve (schematic)'], [[-76, -114, 862], [-86, -112, 848], [-93, -107, 836], [-96, -103, 826]]]);
  X.nerves.push(['aon', 0.8, ['Aksesuar obturator / obturator eklem dalları (şematik)', 'Accessory obturator / obturator articular branches (schematic)'], [[-46, -104, 860], [-52, -110, 838], [-62, -112, 824], [-72, -109, 818]]]);
}

if (REGION === 'pop') {
  /* Ölçülen kesitler (mm): biseps femoris lateralde x≈-100, semitendinozus/semimembranozus medialde x≈-45;
     popliteal ven z470 [-78,-78]. Siyatik sinir venin arkasında (+y), iki kas grubunun arasında; bifurkasyon z≈470. */
  X.nerves.push(['sci', 2.6, ['Siyatik sinir', 'Sciatic nerve'], [[-70, -46, 640], [-71, -48, 600], [-72, -50, 560], [-74, -53, 520], [-75, -55, 480]]]);
  X.nerves.push(['tib', 2.0, ['Tibial sinir', 'Tibial nerve'], [[-75, -55, 480], [-77, -55, 450], [-80, -51, 415], [-80, -46, 385], [-78, -42, 350], [-76, -44, 320]]]);
  X.nerves.push(['cpn', 1.6, ['Ortak peroneal sinir', 'Common peroneal nerve'], [[-75, -55, 480], [-84, -53, 455], [-95, -50, 425], [-103, -49, 395], [-111, -53, 368], [-116, -61, 345]]]);
  const tip = [-84, -54, 470]; X.focus = tip;
  X.needle = { from: [-142, -32, 470], tip };
  X.la = { at: [-76, -55, 472], r: [12, 10, 30] };
}

/* polar yüzey ızgarası: C çevresinde verilen parçaların en iç (min) ya da en dış (max) yarıçapı */
function polar(pts, C, TH0, TH1, Z0, Z1, mode, DT = 4, DZ = 5) {
  const nT = Math.round((TH1 - TH0) / DT) + 1, nZ = Math.round((Z1 - Z0) / DZ) + 1, r = Array.from({ length: nZ }, () => Array(nT).fill(NaN));
  for (const p of pts) {
    let a = Math.atan2(p[1] - C[1], p[0] - C[0]) * 180 / Math.PI; if (a < 0) a += 360;
    const ti = Math.round((a - TH0) / DT), zi = Math.round((p[2] - Z0) / DZ); if (ti < 0 || ti >= nT || zi < 0 || zi >= nZ) continue;
    const d = Math.hypot(p[0] - C[0], p[1] - C[1]), o = r[zi][ti]; if (isNaN(o) || (mode === 'min' ? d < o : d > o)) r[zi][ti] = d;
  }
  const nb = (g, z, t) => [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([a, b]) => g[z + a] && g[z + a][t + b]).filter(v => v > 0);
  for (let it = 0; it < 40; it++) { const g = r.map(x => x.slice()); for (let z = 0; z < nZ; z++) for (let t = 0; t < nT; t++) if (isNaN(r[z][t])) { const v = nb(g, z, t); if (v.length) r[z][t] = v.reduce((a, b) => a + b, 0) / v.length; } }
  for (let it = 0; it < 3; it++) { const g = r.map(x => x.slice()); for (let z = 0; z < nZ; z++) for (let t = 0; t < nT; t++) { const v = nb(g, z, t); const m = v.reduce((a, b) => a + b, 0) / v.length; r[z][t] = (g[z][t] + m) / 2; } }
  return (th, z, d) => { const tf = Math.max(0, Math.min(nT - 1.001, (th - TH0) / DT)), zf = Math.max(0, Math.min(nZ - 1.001, (z - Z0) / DZ)), t = Math.floor(tf), k = Math.floor(zf), u = tf - t, w = zf - k;
    const q = (1 - u) * (1 - w) * r[k][t] + u * (1 - w) * r[k][t + 1] + (1 - u) * w * r[k + 1][t] + u * w * r[k + 1][t + 1] + d, a = th * Math.PI / 180; return [C[0] + q * Math.cos(a), C[1] + q * Math.sin(a), z]; };
}
/* S yüzeyi üzerinde kapalı tabaka: h(u,v) yarı kalınlık, u,v ∈ [0,1] */
function sheet(S, A, B, Za, Zb, mid, h, nu = 22, nv = 22) {
  const v = [], idx = [], g = (s, j, k) => s * (nv + 1) * (nu + 1) + j * (nu + 1) + k;
  for (let s = 0; s < 2; s++) for (let j = 0; j <= nv; j++) for (let k = 0; k <= nu; k++) v.push(...S(A + (B - A) * k / nu, Za + (Zb - Za) * j / nv, mid + (s ? -1 : 1) * h(k / nu, j / nv)));
  for (let j = 0; j < nv; j++) for (let k = 0; k < nu; k++) { idx.push(g(0, j, k), g(0, j, k + 1), g(0, j + 1, k + 1), g(0, j, k), g(0, j + 1, k + 1), g(0, j + 1, k)); idx.push(g(1, j, k), g(1, j + 1, k + 1), g(1, j, k + 1), g(1, j, k), g(1, j + 1, k), g(1, j + 1, k + 1)); }
  const wall = (a, b) => idx.push(g(0, ...a), g(1, ...a), g(1, ...b), g(0, ...a), g(1, ...b), g(0, ...b));
  for (let k = 0; k < nu; k++) { wall([0, k + 1], [0, k]); wall([nv, k], [nv, k + 1]); }
  for (let j = 0; j < nv; j++) { wall([j, 0], [j + 1, 0]); wall([j + 1, nu], [j, nu]); }
  return { v, i: idx };
}
const joinM = (...m) => { const v = [], i = []; for (const a of m) { const o = v.length / 3; v.push(...a.v); i.push(...a.i.map(n => n + o)); } return { v: new Float32Array(v), i: new Uint32Array(i) }; };
/* LA tabakası: kare ızgara elipse eşlenir, kalınlık kenara doğru incelir */
const pool = (S, A, B, Za, Zb, mid, t) => {
  const ca = (A + B) / 2, cz = (Za + Zb) / 2, ra = (B - A) / 2, rz = (Zb - Za) / 2;
  return sheet((a, z, d) => { const x = (a - ca) / ra, y = (z - cz) / rz; return S(ca + ra * x * Math.sqrt(1 - y * y / 2), cz + rz * y * Math.sqrt(1 - x * x / 2), d); }, A, B, Za, Zb, mid,
    (u, v) => { const x = 2 * u - 1, y = 2 * v - 1; return 0.15 + t * Math.sqrt(Math.max(0, 1 - (x * x + y * y - x * x * y * y))); }, 28, 28);
};
const LAN = ['Lokal anestezik (temsilî)', 'Local anaesthetic (illustrative)'];

if (REGION === 'pvb') {
  /* plevra: kaburga, interkostal kas ve omur iç yüzeyinin hemen içinden geçen şematik tabaka */
  const C = [-60, -95], zk = (x, y, z) => z > 1175 && z < 1305 && x < -6;
  const P = polar(['FJ3338', 'FJ3340', 'FJ3342', 'FJ3344', 'FJ3346', 'FJ1455', 'FJ3166', 'FJ3169', 'FJ3171', 'FJ3173'].flatMap(id => verts(id, zk)), C, 36, 160, 1185, 1295, 'min');
  X.meshes.push({ id: 'pleura', g: 'dm', name: ['Paryetal plevra (şematik)', 'Parietal pleura (schematic)'], ...joinM(sheet(P, 40, 156, 1188, 1292, -2.2, () => 0.6, 30, 26)) });
  const t = X.focus, th = Math.atan2(t[1] - 17 - C[1], t[0] + 6 - C[0]) * 180 / Math.PI, z = t[2] - 12;
  const tip = P(th, z, 2.2); X.focus = tip; console.log('TP ucu', t, 'PVB uç', tip, 'açı', th);
  X.needle = { from: [tip[0] - 46, tip[1] + 58, z - 4], tip };
  X.meshes.push({ id: 'la', g: 'blk', name: LAN, ...joinM(pool(P, th - 16, th + 17, z - 24, z + 24, 2.2, 3.6)) });
  X.la = { mesh: 'la' };
}

if (REGION === 'srt') {
  const C = [-60, -95], zk = (x, y, z) => z > 1185 && z < 1350 && x < -6, r1 = (p) => p.map(v => +v.toFixed(1)), mesh = (id, g, name, ...m) => X.meshes.push({ id, g, name, ...joinM(...m) });
  X.needle = null; X.la = null;
  /* plevra (pvb ile aynı yöntem), romboidin ve serratus posterior superiorun derin yüzleri */
  const P = polar(['FJ3336', 'FJ3338', 'FJ3340', 'FJ3342', 'FJ3344', 'FJ3346', 'FJ1455', 'FJ3163', 'FJ3166', 'FJ3169', 'FJ3171', 'FJ3173'].flatMap(id => verts(id, zk)), C, 36, 160, 1195, 1335, 'min');
  mesh('pleura', 'dm', ['Paryetal plevra (şematik)', 'Parietal pleura (schematic)'], sheet(P, 40, 152, 1198, 1332, -2.2, () => 0.6, 30, 30));
  const RH = polar(verts('FJ1536'), C, 70, 116, 1200, 1345, 'min'), SP = polar(verts('FJ1542'), C, 70, 130, 1270, 1365, 'min');
  mesh('la1', 'blk', LAN, pool(RH, 81, 101, 1216, 1288, -1.6, 2));
  mesh('la2', 'blk', LAN, pool(SP, 76, 102, 1290, 1344, -1.2, 2));
  /* superior kostotransvers ligaman: T5 transvers çıkıntısının alt kenarından 6. kaburga boynunun üst kenarına */
  const L = (x, z, d) => [x, -25.5 - 5 * (1274 - z) / 13 + d, z];
  mesh('sctl', 'dm', ['Superior kostotransvers ligaman (şematik)', 'Superior costotransverse ligament (schematic)'], sheet(L, -41, -23, 1260.5, 1275, 0, () => 0.55, 14, 12));
  mesh('la3', 'blk', LAN, pool(L, -43, -21, 1256, 1277, 3.6, 2.7));
  /* interkostal sinir bloğu: 5. kaburganın alt kenarı boyunca, plevranın hemen dışında */
  const low = [[-50, 1272], [-58, 1269], [-65, 1266], [-72, 1263], [-80, 1260], [-88, 1256]], zl = (x) => { const i = Math.max(0, Math.min(low.length - 2, low.findIndex(p => p[0] <= x) - 1)), [a, b] = [low[i], low[i + 1]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
  const K = (th, v, d) => P(th, zl(P(th, 1262, 0)[0]) + v, d);
  mesh('la4', 'blk', LAN, pool(K, 76, 104, -11, 3, 2, 2.1));
  console.log(JSON.stringify({ rib: r1(RH(86, 1252, -1.6)), spsip: r1(SP(83, 1325, -1.2)), itp: r1(L(-32, 1267, 3.6)), icnb: r1(K(86, -4, 2)), plevra: r1(P(86, 1262, 0)) }));
}

if (REGION === 'ust') {
  X.needle = null; X.la = null;
  /* sinirler modelin arter, kaburga ve kas konumlarına göre (mm); bölünmeler çizilmez */
  const N = (id, r, tr, en, ...p) => X.nerves.push([id, r, [tr, en], p]);
  N('c5', 1.9, 'C5 kökü', 'C5 root', [-30, -80, 1404], [-35, -83, 1398], [-43, -84, 1388], [-50, -86, 1377]);
  N('c6', 2.1, 'C6 kökü', 'C6 root', [-31, -80, 1393], [-37, -84, 1387], [-44, -85, 1380], [-50, -86, 1377]);
  N('c7', 2.2, 'C7 kökü', 'C7 root', [-33, -79, 1381], [-39, -84, 1376], [-48, -87, 1365]);
  N('c8', 2.1, 'C8 kökü', 'C8 root', [-36, -78, 1369], [-43, -84, 1364], [-51, -89, 1355.5]);
  N('t1', 1.9, 'T1 kökü', 'T1 root', [-40, -76, 1358], [-46, -84, 1358], [-51, -89, 1355.5]);
  N('ut', 2.7, 'Üst gövde (C5–C6)', 'Upper trunk (C5–C6)', [-50, -86, 1377], [-60, -92, 1360], [-72, -91, 1349], [-80, -89.5, 1340]);
  N('mt', 2.3, 'Orta gövde (C7)', 'Middle trunk (C7)', [-48, -87, 1365], [-60, -90.5, 1354], [-72, -86, 1344], [-80, -83, 1336]);
  N('lt', 2.4, 'Alt gövde (C8–T1)', 'Lower trunk (C8–T1)', [-51, -89, 1355.5], [-60, -92, 1348.7], [-72, -87.5, 1338], [-80, -84, 1329.5]);
  N('lc', 2.4, 'Lateral kord', 'Lateral cord', [-80, -89.5, 1340], [-92, -85.5, 1329.5], [-102, -92, 1332.8], [-112, -97, 1329]);
  N('pc', 2.4, 'Posterior kord', 'Posterior cord', [-80, -83, 1336], [-92, -79, 1327], [-102, -81.5, 1322], [-112, -84.5, 1318]);
  N('mc', 2.3, 'Medial kord', 'Medial cord', [-80, -84, 1329.5], [-92, -78.5, 1320.5], [-102, -87, 1315.5], [-112, -98, 1314.5]);
  N('mcn', 1.6, 'Muskulokutan sinir', 'Musculocutaneous nerve', [-102, -92, 1332.8], [-112, -97, 1329], [-126, -100, 1323.5], [-138, -98.5, 1311], [-148, -95, 1290], [-157, -82, 1262], [-168, -75, 1235], [-176, -70, 1215], [-186, -80, 1180], [-195, -88, 1120]);
  N('mn', 2.1, 'Median sinir', 'Median nerve', [-102, -92, 1332.8], [-112, -97, 1329], [-126, -97.5, 1322], [-141, -94.5, 1304], [-150.5, -88.5, 1266], [-168.5, -83.5, 1215], [-182, -83.5, 1168], [-186, -90, 1120]);
  N('un', 1.9, 'Ulnar sinir', 'Ulnar nerve', [-112, -98, 1314.5], [-126, -97, 1309.5], [-133, -95, 1298], [-140.5, -81, 1265], [-156.5, -78.5, 1215], [-171, -71, 1168], [-176, -72, 1120]);
  N('rn', 2.2, 'Radiyal sinir', 'Radial nerve', [-112, -84.5, 1318], [-126, -85.5, 1309], [-134, -81, 1298], [-145.5, -74.5, 1265], [-160.5, -66.5, 1215], [-174, -60, 1182], [-189, -52, 1148]);
  N('ssn', 1.4, 'Suprascapular sinir', 'Suprascapular nerve', [-66, -91.5, 1354], [-74, -85, 1353], [-82, -77, 1351], [-90, -66, 1346], [-98, -60, 1337], [-105, -57.5, 1322.8], [-109, -51, 1320], [-117, -45, 1315.8], [-125, -40, 1319.6]);
  /* plevra kubbesi: 1. kaburganın iç kenarının altında, arkaya doğru yükselir */
  const D = (a, t, d) => { const q = t * Math.PI / 2, k = Math.sin(q), x = -36 + (22 + d) * k * Math.cos(a), y = -99 + (25 + d) * k * Math.sin(a); return [x, y, 1306 + (33 + d) * Math.cos(q) + (y + 99) * 0.45]; };
  X.meshes.push({ id: 'pleura', g: 'dm', name: ['Plevra kubbesi (şematik)', 'Cupula of the pleura (schematic)'], ...joinM(sheet(D, 0, 2 * Math.PI, 0.02, 1, 0, () => 0.5, 40, 18)) });
}

if (REGION === 'diz') {
  X.needle = null; X.la = null;
  /* safen sinir: kas ve damar kesitleri arasındaki boşluktan geçen, ölçümle bulunmuş hat (mm) */
  const N = (id, r, tr, en, ...p) => X.nerves.push([id, r, [tr, en], p]);
  N('sn', 1.4, 'Safen sinir', 'Saphenous nerve', [-39.5, -133, 620], [-38.5, -128, 600], [-35, -116.5, 580], [-37, -112.5, 560], [-39, -112, 540], [-41, -111, 520], [-39, -107, 500], [-36, -102, 480], [-34, -97, 460], [-32, -92, 440], [-32, -88, 420], [-29.5, -80, 395], [-25, -70, 370], [-27, -62, 345]);
  N('sci', 2.6, 'Siyatik sinir', 'Sciatic nerve', [-71, -48, 610], [-72, -50, 560], [-74, -53, 520], [-75, -55, 480]);
  N('tib', 2, 'Tibial sinir', 'Tibial nerve', [-75, -55, 480], [-77, -55, 450], [-80, -51, 415], [-80, -46, 385], [-78, -42, 350], [-76, -44, 310]);
  N('cpn', 1.6, 'Ortak peroneal sinir', 'Common peroneal nerve', [-75, -55, 480], [-84, -53, 455], [-95, -50, 425], [-103, -49, 395], [-111, -53, 368], [-116, -61, 345]);
  /* genikülar sinirler: modelin aynı adlı arterlerinin hemen proksimalinde / yanında */
  N('smn', 0.9, 'Superomedial genikülar sinir', 'Superomedial genicular nerve', [-77, -55, 450], [-70, -64, 436], [-60, -71, 430], [-50, -73, 427], [-46, -80, 424], [-42, -86, 418], [-38, -92, 408], [-40, -98, 397]);
  N('sln', 0.9, 'Superolateral genikülar sinir', 'Superolateral genicular nerve', [-86, -64, 432], [-95, -70, 424], [-104, -71, 418], [-110, -76, 411], [-113, -84, 404], [-110, -93, 397]);
  N('imn', 0.9, 'İnferomedial genikülar sinir', 'Inferomedial genicular nerve', [-78, -46, 365], [-70, -57, 350], [-57, -60, 341], [-47, -67, 341], [-43, -80, 341], [-45, -91, 341], [-52, -100, 346]);
}

if (REGION === 'aya') {
  X.needle = null; X.la = null;
  const N = (id, r, tr, en, ...p) => X.nerves.push([id, r, [tr, en], p]);
  N('tn', 2, 'Tibial sinir', 'Tibial nerve', [-67.5, -59.5, 120], [-67, -57, 90], [-62, -53, 60], [-61, -52, 40], [-60, -51, 30], [-56, -50, 20], [-53, -50, 10], [-50, -50, 0], [-48, -50, -12]);
  /* diğer dört sinir: komşu damarın yanında (derin peroneal, sural, safen) ya da cilt altında (yüzeyel peroneal), şematik */
  N('dpn', 1, 'Derin peroneal sinir', 'Deep peroneal nerve', [-91, -87, 125], [-91.5, -90, 100], [-86, -95, 60], [-81, -97.5, 40], [-76, -97, 20], [-74, -99, 8], [-76, -112, -2]);
  N('spn', 1, 'Yüzeyel peroneal sinir', 'Superficial peroneal nerve', [-109, -74, 125], [-107, -82, 80], [-102, -93, 40], [-97, -101, 15], [-93, -115, 0], [-91, -132, -12]);
  N('sun', 1.1, 'Sural sinir', 'Sural nerve', [-84, -22, 125], [-84, -26, 100], [-84, -32, 60], [-85, -40, 20], [-88, -44, 0], [-92, -50, -20], [-97, -62, -34]);
  N('sn', 1, 'Safen sinir', 'Saphenous nerve', [-56, -88, 125], [-57, -87, 100], [-57, -87, 60], [-57, -89, 40], [-58, -96, 20], [-62, -107, 6], [-67, -121, -6]);
}

/* kapalı boru: P merkez yolu (mm), R yarıçap */
function boru(P, R, nu = 18, sub = 5, RY = R) {
  const Q = []; for (let k = 0; k < P.length - 1; k++) for (let j = 0; j < sub; j++) { /* Catmull-Rom */
    const a = P[Math.max(0, k - 1)], b = P[k], c = P[k + 1], d = P[Math.min(P.length - 1, k + 2)], t = j / sub;
    Q.push(b.map((_, i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t))); }
  Q.push(P[P.length - 1]);
  const v = [], i = [], n = Q.length;
  for (const q of Q) for (let u = 0; u < nu; u++) { const a = u / nu * 2 * Math.PI; v.push(q[0] + R * Math.cos(a), q[1] + RY * Math.sin(a), q[2]); }
  const up = P[P.length - 1][2] > P[0][2], tri = (a, b, c) => up ? i.push(a, b, c) : i.push(a, c, b);
  for (let k = 0; k < n - 1; k++) for (let u = 0; u < nu; u++) { const a = k * nu + u, b = k * nu + (u + 1) % nu; tri(a, b, a + nu); tri(b, b + nu, a + nu); }
  for (const [k, f] of [[0, 1], [n - 1, 0]]) { const c = v.length / 3; v.push(...Q[k]); for (let u = 0; u < nu; u++) { const a = k * nu + u, b = k * nu + (u + 1) % nu; f ? tri(c, b, a) : tri(c, a, b); } }
  return { v: new Float32Array(v), i: new Uint32Array(i) };
}

/* sartoriusun üst-dış yüzünde, fasya lata kıvrımında */
const IFC = [[-97, -139, 760], [-95, -140, 735], [-91, -141.5, 700], [-84, -143, 670], [-78, -143.5, 645], [-73, -145.5, 625], [-66, -145, 600], [-60, -143, 575]];

/* elipsoid (mm): c merkez, r yarıçaplar */
function elips(c, r, nu = 24, nv = 14) {
  const v = [], i = [];
  for (let j = 0; j <= nv; j++) for (let k = 0; k < nu; k++) { const t = Math.PI * j / nv, f = 2 * Math.PI * k / nu; v.push(c[0] + r[0] * Math.sin(t) * Math.cos(f), c[1] + r[1] * Math.sin(t) * Math.sin(f), c[2] + r[2] * Math.cos(t)); }
  for (let j = 0; j < nv; j++) for (let k = 0; k < nu; k++) { const a = j * nu + k, b = j * nu + (k + 1) % nu; if (j) i.push(a, a + nu, b); if (j < nv - 1) i.push(b, a + nu, b + nu); }
  return { v: new Float32Array(v), i: new Uint32Array(i) };
}

if (REGION === 'acb') {
  X.nerves.push(['ifc', 1, ['İntermedier femoral kutanöz sinir', 'Intermediate femoral cutaneous nerve'], IFC]);
  X.meshes.push({ id: 'la1', g: 'blk', name: LAN, ...joinM(elips([-55.5, -129.6, 645], [6, 3, 22]), elips([-66, -132, 645], [7, 1.7, 20]), elips([-78, -143, 645], [8, 2, 20])) });
}

if (REGION === 'pel') {
  /* pleksus aort çatalının önünden iner, L5 ve promontoryumun önünde, sol ortak iliak venin önünden geçer; altta iki hipogastrik sinire ayrılır (mm) */
  const G = [[3, -134.5, 972], [4, -134, 960], [4, -131, 950], [3, -125, 941], [2, -115.5, 931], [1, -109, 921], [0, -101.5, 911], [0, -97, 902], [0, -91, 892]];
  const P = (dx, w, f) => G.map(([x, y, z], k) => [x + dx + w * Math.sin(k * 1.5 + f), y, z]);
  const N = ['Süperior hipogastrik pleksus (şematik)', 'Superior hypogastric plexus (schematic)'];
  X.nerves.push(['shp', 1.1, N, P(0, 2.2, 0)], ['shp2', 0.9, N, P(-2.5, 1.6, 2)], ['shp3', 0.9, N, P(2.5, 1.6, 4)]);
  X.nerves.push(['hr', 1.1, ['Sağ hipogastrik sinir (şematik)', 'Right hypogastric nerve (schematic)'], [[0, -91, 892], [-9, -86, 881], [-18, -80, 868], [-24, -74, 855]]]);
  X.nerves.push(['hl', 1.1, ['Sol hipogastrik sinir (şematik)', 'Left hypogastric nerve (schematic)'], [[0, -91, 892], [8, -87, 881], [15, -82, 868], [20, -76, 855]]]);
}

if (REGION === 'boy') {
  /* BP3D'de C7 üstünde karotis ve juguler gövdesi yok; üst parçalar şematik */
  X.meshes.push({ id: 'ccu', g: 'ves', name: ['Ana karotis arter (üst parça, şematik)', 'Common carotid artery (upper part, schematic)'], ...boru([[-17, -111.5, 1365], [-20.5, -106.5, 1376], [-23, -101.5, 1385], [-24, -99, 1394], [-25, -98, 1410], [-26, -98, 1428]], 3.3) });
  X.meshes.push({ id: 'ijv', g: 'ves', name: ['İç juguler ven (şematik)', 'Internal jugular vein (schematic)'], ...boru([[-24, -117, 1342], [-25, -114, 1358], [-27, -109.5, 1372], [-30, -103.6, 1382], [-31.4, -98.9, 1394], [-32.4, -96, 1410], [-33, -94.6, 1428]], 3.6, 18, 5, 2.3) });
  X.nerves.push(['sym', 1.3, ['Servikal sempatik zincir', 'Cervical sympathetic chain'], [[-19, -93, 1428], [-18.5, -94, 1404], [-17.5, -94.2, 1393], [-18, -91.5, 1376], [-19.5, -86.5, 1363], [-20, -84, 1356]]]);
  X.nerves.push(['sg', 3.2, ['Stellat ganglion', 'Stellate ganglion'], [[-20, -84.5, 1358], [-20.3, -83.5, 1354], [-20.8, -82.5, 1349]]]);
  X.nerves.push(['phr', 1, ['Frenik sinir', 'Phrenic nerve'], [[-33, -86, 1425], [-33, -88, 1410], [-33, -92.5, 1394], [-35.5, -95.5, 1378], [-39, -97, 1364], [-40, -101, 1354], [-38, -105, 1345]]]);
}

if (REGION === 'kol') {
  X.nerves.push(['rn', 2.3, ['Radial sinir', 'Radial nerve'], [[-184, -64, 1195], [-189, -56, 1175], [-191.5, -52, 1160], [-195, -49.5, 1140], [-198.5, -48.5, 1120], [-204, -49.5, 1108], [-210, -50.5, 1096], [-218, -50, 1085], [-227, -49.5, 1072], [-240, -56, 1060], [-243.5, -63, 1048], [-239, -71.5, 1035]]]);
  X.nerves.push(['mn', 2, ['Median sinir', 'Median nerve'], [[-183, -80.5, 1195], [-177.5, -80.5, 1180], [-174, -76, 1165], [-174.5, -79, 1135], [-176.5, -86, 1120], [-183, -89, 1105], [-190, -91, 1085], [-194, -90.5, 1060], [-197, -91, 1035]]]);
  X.nerves.push(['un', 2, ['Ulnar sinir', 'Ulnar nerve'], [[-175.5, -71.5, 1195], [-174, -71, 1175], [-174, -69, 1150], [-173, -68, 1125], [-172, -65, 1095], [-174, -59, 1065], [-178, -54, 1040]]]);
  X.nerves.push(['mc', 1.5, ['Muskulokutanöz sinir', 'Musculocutaneous nerve'], [[-192, -88, 1195], [-198, -79.3, 1165], [-204, -76, 1140], [-204.5, -75.6, 1120], [-207, -76.2, 1100], [-210, -81.2, 1080], [-216, -88.5, 1060], [-221, -93, 1035]]]);
}

if (REGION === 'onk') {
  X.nerves.push(['srn', 1.5, ['Radial sinir (yüzeyel dal)', 'Radial nerve (superficial branch)'], [[-256.5, -83, 975], [-259, -86, 955], [-262, -89, 935], [-263, -91, 918], [-264, -94, 900], [-267, -98.5, 880], [-269, -102, 860], [-271, -103, 835]]]);
  X.nerves.push(['mn', 2, ['Median sinir', 'Median nerve'], [[-227, -91.5, 975], [-233.5, -93, 955], [-238, -98.3, 935], [-238, -108, 918], [-238.5, -113.5, 900], [-238, -116.8, 880], [-238.5, -118.3, 860], [-243, -120.5, 835]]]);
  X.nerves.push(['un', 1.8, ['Ulnar sinir', 'Ulnar nerve'], [[-209, -89, 975], [-211, -94, 955], [-212, -96.2, 935], [-212.5, -95.3, 918], [-215, -101.5, 900], [-222.5, -106.5, 880], [-227.5, -114, 860], [-232, -119.5, 835]]]);
}

if (REGION === 'lom') {
  const D = [[-0.8, -73, 1022], [-0.8, -72.5, 1000], [-0.8, -70, 985], [-0.8, -67, 970], [-0.8, -62.5, 957], [-0.8, -58.5, 945], [-0.8, -54, 935], [-0.8, -49, 925], [-0.8, -46.5, 914]];
  X.meshes.push({ id: 'dura', g: 'dm', name: ['Dural kese (şematik)', 'Dural sac (schematic)'], ...boru(D, 5.5) });
  /* ligamentum flavum: laminalar arası, orta hatta arkaya açılan V */
  const V = [], I = [];
  for (const [za, ya, zb, yb] of [[1005, -66, 993, -66], [979, -61, 964, -58], [957, -51, 935, -47], [930, -43, 907, -38]]) {
    const n = 12, o = V.length / 3, g = (q, j, k) => o + q * (n + 1) * (n + 1) + j * (n + 1) + k;
    for (const q of [-1.2, 1.2]) for (let j = 0; j <= n; j++) for (let k = 0; k <= n; k++) { const x = -10 + 20 * k / n, t = j / n; V.push(x - 0.8, ya + (yb - ya) * t + 2 * (1 - Math.abs(x) / 10) + q, za + (zb - za) * t); }
    const w = (a, b) => I.push(g(0, ...a), g(1, ...a), g(1, ...b), g(0, ...a), g(1, ...b), g(0, ...b));
    for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) { I.push(g(0, j, k), g(0, j + 1, k + 1), g(0, j, k + 1), g(0, j, k), g(0, j + 1, k), g(0, j + 1, k + 1)); I.push(g(1, j, k), g(1, j, k + 1), g(1, j + 1, k + 1), g(1, j, k), g(1, j + 1, k + 1), g(1, j + 1, k)); }
    for (let k = 0; k < n; k++) { w([0, k], [0, k + 1]); w([n, k + 1], [n, k]); w([k + 1, 0], [k, 0]); w([k, n], [k + 1, n]); }
  }
  X.meshes.push({ id: 'lf', g: 'dm', name: ['Ligamentum flavum (şematik)', 'Ligamentum flavum (schematic)'], v: new Float32Array(V), i: new Uint32Array(I) });
  [[-2.6, -1.6], [2.4, -1.8], [-1, -3.2], [1.2, -2.8], [-3.2, 0.6], [3, 0.5]].forEach(([a, b], k) => X.nerves.push(['ce' + k, 0.55, ['Kauda ekuina', 'Cauda equina'], D.map(p => [p[0] + a, p[1] + b, p[2]])]));
}

if (REGION === 'glt') {
  X.needle = null; X.la = null;
  /* siyatik sinir: piriformisin alt kenarından çıkar, gemelluslar ve kuadratus femorisin arkasından, gluteus maksimusun önünden iner (mm) */
  X.nerves.push(['sci', 3.4, ['Siyatik sinir', 'Sciatic nerve'], [[-50, -52, 858], [-57, -46.5, 842], [-66, -37, 824], [-77, -31, 808], [-86, -33, 795], [-91, -36.5, 780], [-92.5, -40, 765], [-91, -46, 750], [-88, -54, 735], [-83, -63, 715], [-78, -66.5, 692]].map(p => p)]);
}

if (REGION === 'omz') {
  X.needle = null; X.la = null;
  /* gövdeler omohyoidin arkasından iner, altından laterale geçer; suprascapular sinir kasın altında çentiğe uzanır (mm) */
  const N = (id, r, tr, en, ...p) => X.nerves.push([id, r, [tr, en], p]);
  N('ut', 2.4, 'Üst gövde (C5–C6)', 'Upper trunk (C5–C6)', [-48, -83, 1374], [-54, -79, 1361], [-60, -79.5, 1351], [-67, -84, 1344.5], [-74, -88, 1340.5], [-82, -89.5, 1337]);
  N('mt', 2.2, 'Orta gövde (C7)', 'Middle trunk (C7)', [-47, -84, 1362], [-54, -82, 1354], [-61, -86, 1346.5], [-70, -90, 1339], [-82, -86, 1333]);
  N('lt', 2.1, 'Alt gövde (C8–T1)', 'Lower trunk (C8–T1)', [-50, -89, 1355], [-58, -94, 1348.5], [-68, -95, 1341], [-82, -92, 1331]);
  N('ssn', 1.5, 'Suprascapular sinir', 'Suprascapular nerve', [-59, -78.5, 1353], [-66, -75, 1347], [-74, -69.5, 1344], [-82, -64, 1341.5], [-90, -60, 1337], [-98, -59.5, 1330], [-105, -57.5, 1322.8], [-109, -51, 1320], [-117, -45, 1315.8], [-125, -40, 1319.6]);
  N('pc', 2.2, 'Posterior kord', 'Posterior cord', [-82, -86, 1333], [-92, -79, 1327], [-102, -81.5, 1322], [-112, -84.5, 1318]);
  N('axn', 1.8, 'Aksiller sinir', 'Axillary nerve', [-112, -84.5, 1318], [-126, -84, 1307], [-140, -83, 1297.5], [-149, -76, 1293], [-156, -69, 1291.5], [-162, -64.5, 1290.5], [-168, -62, 1290.5], [-174, -60.5, 1291.5], [-180, -61, 1293.5], [-186, -64, 1297], [-191, -68, 1300]);
}

if (REGION === 'gog') {
  /* Kesitlerden ölçülen planlar, C çevresinde polar yüzeyler: pektoralis minör dış yüzü (PECS I), serratus/kaburga dış yüzü (PECS II),
     serratus dış yüzü (yüzeyel SAP). Latissimus dorsi BodyParts3D'de yok: serratusun üstünde şematik tabaka. */
  const C = [-60, -95], all = (ids, keep) => ids.flatMap(id => verts(id, keep));
  const PMI = polar(all(['FJ1456']), C, 196, 256, 1195, 1305, 'max');
  const CW = polar(all(['FJ1459', 'FJ3336', 'FJ3338', 'FJ3340', 'FJ3342', 'FJ1454']), C, 176, 256, 1180, 1300, 'max');
  const SA = polar(all(['FJ1459']), C, 108, 216, 1120, 1320, 'max');
  const p1 = PMI(232, 1252, 1.6), p2 = CW(214, 1232, 1.8), p3 = SA(182, 1206, 1.8);
  X.focus = p1;
  X.meshes.push({ id: 'lat', g: 'sm', name: ['Latissimus dorsi (şematik)', 'Latissimus dorsi (schematic)'], ...joinM(sheet(SA, 116, 184, 1126, 1246, 8, () => 3.6, 24, 24)) });
  X.meshes.push({ id: 'la1', g: 'blk', name: LAN, ...joinM(pool(PMI, 212, 250, 1226, 1282, 1.6, 2.8)) });
  X.meshes.push({ id: 'la2', g: 'blk', name: LAN, ...joinM(pool(PMI, 216, 246, 1234, 1274, 1.6, 2.4), pool(CW, 190, 232, 1202, 1264, 1.8, 3)) });
  X.meshes.push({ id: 'la3', g: 'blk', name: LAN, ...joinM(pool(SA, 154, 212, 1166, 1246, 1.8, 2.8)) });
  /* sinirler */
  X.nerves.push(['lpn', 1.3, ['Lateral pektoral sinir', 'Lateral pectoral nerve'], [[-122, -92, 1312], [-120, -112, 1304], PMI(214, 1290, 2), PMI(222, 1272, 1.6), PMI(230, 1252, 1.6), PMI(238, 1234, 1.6)]]);
  X.nerves.push(['mpn', 1.1, ['Medial pektoral sinir', 'Medial pectoral nerve'], [[-130, -92, 1304], [-118, -110, 1290], CW(206, 1274, 2), PMI(212, 1256, -5), PMI(216, 1242, 1.4), PMI(222, 1226, 1.6)]]);
  X.nerves.push(['ltn', 1.2, ['Long torasik sinir', 'Long thoracic nerve'], [SA(170, 1312, 1.4), SA(170, 1280, 1.4), SA(171, 1250, 1.4), SA(172, 1220, 1.4), SA(174, 1190, 1.4), SA(176, 1160, 1.4)]]);
  X.nerves.push(['tdn', 1.1, ['Torakodorsal sinir', 'Thoracodorsal nerve'], [[-134, -84, 1290], [-135, -78, 1265], SA(158, 1240, 3.4), SA(154, 1210, 3.6), SA(152, 1180, 3.8)]]);
  for (const [n, rib, a] of [[3, 'FJ3338', 190], [4, 'FJ3340', 187], [5, 'FJ3342', 184], [6, 'FJ3344', 182]]) {
    /* interkostal sinir kaburganın alt kenarında; orta aksiller hatta lateral kutanöz dal serratusu delip öne ve arkaya ayrılır */
    const rv = verts(rib), path = [];
    for (let th = 120; th <= 236; th += 12) { const q = rv.filter(p => { let t = Math.atan2(p[1] - C[1], p[0] - C[0]) * 180 / Math.PI; if (t < 0) t += 360; return Math.abs(t - th) < 5; }); if (q.length < 4) continue; const z = Math.min(...q.map(p => p[2])), c = q.reduce((s, p) => [s[0] + p[0] / q.length, s[1] + p[1] / q.length], [0, 0]); path.push([c[0], c[1], z - 1.5]); }
    X.nerves.push(['ic' + n, 1.1, ['T' + n + ' interkostal sinir', 'T' + n + ' intercostal nerve'], path]);
    const s0 = path.reduce((b, p) => { let t = Math.atan2(p[1] - C[1], p[0] - C[0]) * 180 / Math.PI; if (t < 0) t += 360; return !b || Math.abs(t - a) < b.d ? { p, d: Math.abs(t - a) } : b; }, null).p;
    X.nerves.push(['lc' + n, 0.9, ['T' + n + ' lateral kutanöz dal', 'T' + n + ' lateral cutaneous branch'], [s0, SA(a + 1, s0[2] - 5, -3), SA(a + 4, s0[2] - 9, 2), SA(a + 12, s0[2] - 13, 5), SA(a + 24, s0[2] - 18, 7)]]);
  }
  console.log('PECS I', p1, 'PECS II', p2, 'SAP', p3);
}

if (REGION === 'kar') {
  /* BodyParts3D'de iç oblik, transversus, rektus, kuadratus lumborum ve latissimus yok. Kesitlerden ölçülen komşuluklara göre türetildi:
     P = dış obliğin iç yüzü (C çevresinde polar; 180 = lateral, 270 = orta hat), Q = QL'nin eliptik yüzeyi (90 = arka, 180 = lateral, 270 = ön). */
  const C = [0, -100], P = polar(verts('FJ1452', (x, y, z) => z > 875 && z < 1112), C, 144, 264, 880, 1105, 'min'), mix = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
  const taper = (th) => mix(0.3, 1, (th - 150) / 18);
  /* IO/TA alt kenarı iliak kresti izler */
  const zl = (th) => th < 178 ? 962 : th < 200 ? mix(962, 905, (th - 178) / 22) : mix(905, 886, (th - 200) / 15);
  const layer = (th, v, d) => P(th, zl(th) + (1092 - zl(th)) * v, d * taper(th));
  const edge = (u) => Math.min(1, 0.15 + 5 * Math.min(u, 1 - u));
  const mesh = (id, g, tr, en, ...m) => X.meshes.push({ id, g, name: [tr, en], ...joinM(...m) });
  mesh('io', 'dm', 'İç oblik kas (şematik)', 'Internal oblique muscle (schematic)', sheet(layer, 153, 236, 0, 1, -5.3, (u) => 3.9 * edge(u), 36, 30));
  mesh('ta', 'dm', 'Transversus abdominis (şematik)', 'Transversus abdominis (schematic)', sheet(layer, 152, 238, 0, 1, -14.6, (u) => 2.4 * edge(u), 36, 30));
  /* rektus: tendinöz kesişmelerde incelir */
  const inter = (z) => [965, 1015, 1065].reduce((m, c) => m - 0.42 * Math.exp(-Math.pow((z - c) / 3.2, 2)), 1);
  mesh('ra', 'dm', 'Rektus abdominis (şematik)', 'Rectus abdominis (schematic)', sheet(P, 236, 263, 882, 1100, -6.4, (u, v) => (0.4 + 4.6 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * u - 1), 3)), 0.5)) * inter(882 + 218 * v), 22, 80));
  mesh('prs', 'dm', 'Posterior rektus kılıfı (şematik)', 'Posterior rectus sheath (schematic)', sheet(P, 235, 264, 908, 1100, -15.6, () => 0.5, 22, 30));
  /* QL: iliak krestten 12. kaburgaya */
  const K = [[944, -63, -56, 17, 6], [965, -62, -58, 17, 6.6], [990, -61, -57, 16, 6.8], [1020, -59, -52, 14, 6], [1046, -57, -44, 11.5, 4.4]];
  const at = (z) => { let i = 0; while (i < K.length - 2 && z > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], t = (z - a[0]) / (b[0] - a[0]); return a.map((v, k) => v + (b[k] - v) * t); };
  const Q = (phi, z, d) => { const [, x, y, rx, ry] = at(z), a = phi * Math.PI / 180, e = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.8), nx = Math.cos(a) / rx, ny = Math.sin(a) / ry, L = Math.hypot(nx, ny), px = rx * e(Math.cos(a)); return [x + px + d * nx / L, y + ry * e(Math.sin(a)) - px * 0.22 + d * ny / L, z]; };
  const qv = [], qi = [], nu = 36, nv = 26;
  for (let j = 0; j <= nv; j++) for (let k = 0; k < nu; k++) qv.push(...Q(k * 360 / nu, 944 + 102 * j / nv, 0));
  for (let j = 0; j < nv; j++) for (let k = 0; k < nu; k++) { const a = j * nu + k, b = j * nu + (k + 1) % nu; qi.push(a, b, b + nu, a, b + nu, a + nu); }
  for (const [j, f] of [[0, 1], [nv, 0]]) { const c = qv.length / 3, m = at(944 + 102 * j / nv); qv.push(m[1], m[2], 944 + 102 * j / nv); for (let k = 0; k < nu; k++) { const a = j * nu + k, b = j * nu + (k + 1) % nu; f ? qi.push(c, b, a) : qi.push(c, a, b); } }
  mesh('ql', 'dm', 'Kuadratus lumborum (şematik)', 'Quadratus lumborum (schematic)', { v: qv, i: qi });
  const LD = (u, z, d) => { const t = (z - 965) / 120, A = [-30, -12], B = [-70, -8], E = [mix(-90, -122, t), mix(-38, -62, t)], w = 1 - u, p = [0, 1].map(k => w * w * A[k] + 2 * u * w * B[k] + u * u * E[k]), g = [0, 1].map(k => 2 * w * (B[k] - A[k]) + 2 * u * (E[k] - B[k])), L = Math.hypot(...g); return [p[0] - d * -g[1] / L, p[1] - d * g[0] / L, z]; };
  mesh('lat', 'sm', 'Latissimus dorsi (şematik)', 'Latissimus dorsi (schematic)', sheet(LD, 0, 1, 965, 1088, 0, (u) => 0.4 + 2.2 * edge(u), 24, 20));
  /* inferior epigastrik arter: arkuat çizginin altında rektusun arkasında, üstünde kılıfın içinde */
  const tube = (pts, r) => { const v = [], i = [], n = 10, q = []; for (let k = 0; k < pts.length - 1; k++) for (let t = 0; t < 6; t++) { const g = (j) => pts[Math.max(0, Math.min(pts.length - 1, j))], a = g(k - 1), b = g(k), c = g(k + 1), e = g(k + 2), u = t / 6; q.push(b.map((_, m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - e[m]) * u * u + (3 * b[m] - a[m] - 3 * c[m] + e[m]) * u * u * u))); } q.push(pts[pts.length - 1]);
    q.forEach((p, k) => { for (let a = 0; a < n; a++) { const t = a * 2 * Math.PI / n; v.push(p[0] + r * Math.cos(t), p[1] + r * Math.sin(t), p[2]); } if (k) for (let a = 0; a < n; a++) { const o = (k - 1) * n, b = (a + 1) % n; i.push(o + a, o + b, o + n + b, o + a, o + n + b, o + n + a); } }); return { v, i }; };
  mesh('iea', 'ves', 'İnferior epigastrik arter (şematik yol)', 'Inferior epigastric artery (schematic course)', tube([P(234, 882, -18), P(239, 900, -16.5), P(243, 920, -13.4), P(246, 945, -13.2), P(247, 975, -13), P(247, 1010, -12.6), P(248, 1040, -10)], 1.3));
  /* sinirler */
  const D = -10.4, nrv = (id, r, tr, en, pts) => X.nerves.push([id, r, [tr, en], pts]);
  const ant = (z) => [P(236, z + 4, -12.4), P(243, z + 2, -13), P(250, z, -12.6), P(254, z - 1, -7), P(256, z - 2, 2)];
  const seg = (a, b, za, zb) => { const r = []; for (let th = a; th <= b; th += 10) r.push(P(th, za + (zb - za) * (th - a) / (b - a), D * taper(th))); return r; };
  nrv('t9', 1.1, 'T9 ön dal', 'T9 anterior ramus', [...seg(172, 232, 1058, 1018), ...ant(1012)]);
  nrv('t10', 1.1, 'T10 ön dal', 'T10 anterior ramus', [...seg(160, 230, 1038, 978), ...ant(972)]);
  nrv('t11', 1.1, 'T11 ön dal', 'T11 anterior ramus', [...seg(158, 228, 1016, 946), ...ant(938)]);
  nrv('t12', 1.2, 'Subkostal sinir (T12)', 'Subcostal nerve (T12)', [[-36, -74, 1042], Q(268, 1026, 1.4), Q(222, 1014, 1.6), ...seg(160, 230, 1000, 916), ...ant(910)]);
  nrv('ih', 1.3, 'İliohipogastrik sinir (L1)', 'Iliohypogastric nerve (L1)', [[-38, -80, 1018], Q(272, 1002, 1.4), Q(222, 990, 1.6), P(160, 980, D * 0.7), P(172, 968, D), P(184, 950, D), P(196, 932, D), P(206, 918, D), P(216, 908, -6), P(226, 901, 1), P(238, 894, 3)]);
  nrv('ii', 1.3, 'İlioinguinal sinir (L1)', 'Ilioinguinal nerve (L1)', [[-40, -82, 1004], Q(272, 984, 1.4), Q(222, 974, 1.6), P(162, 969, D * 0.7), P(174, 960, D), P(186, 940, D), P(197, 922, D), P(205, 909, D), P(213, 898, -7), P(222, 888, 0)]);
  /* LA yamaları ve hedefler */
  const la = (id, ...m) => mesh(id, 'blk', ...LAN, ...m);
  la('la1', pool(Q, 162, 238, 962, 1018, 1.8, 2.6));
  la('la2', pool(Q, 78, 162, 962, 1018, 1.8, 2.6));
  la('la3', pool(Q, 226, 318, 962, 1018, 1.9, 2.6));
  la('la4', pool(P, 237, 260, 962, 1030, -13.2, 2));
  la('la5', pool(P, 194, 220, 900, 934, D, 2.6));
  /* TFPB: transversusun arka ucundan itibaren, TA'nın derininde */
  const dT = (th) => -(14.6 * taper(th) + 4.4), TF = (th, z, d) => P(th, z, dT(th) + d);
  la('la6', pool(TF, 148, 169, 960, 1008, 0, 2.3));
  X.focus = Q(200, 990, 1.8);
  console.log('tfpb', JSON.stringify([P(188, 990, 36), TF(155, 987, 0)].map(p => p.map(v => +v.toFixed(1)))));
  const r1 = (p) => p.map(v => +v.toFixed(1));
  console.log(JSON.stringify({ ql1: [r1(P(184, 992, 38)), r1(Q(196, 990, 1.8))], ql2: [[-132, -24, 992], r1(Q(128, 990, 1.8))], ql3: [[-104, 2, 992], r1(Q(266, 990, 1.9))], rsb: [r1(P(264, 996, 34)), r1(P(246, 992, -13))], ii: [r1(P(226, 922, 34)), r1(P(206, 914, D))] }));
}

if (REGION === 'kos') {
  /* BodyParts3D'de 8–10. kostal kıkırdaklar, iç oblik, transversus ve rektus yok. P = dış obliğin iç yüzü, W = göğüs duvarının dış yüzü. */
  const C = [0, -100], all = (ids, keep) => ids.flatMap(id => verts(id, keep)), mix = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
  const P = polar(verts('FJ1452', (x, y, z) => z > 980 && z < 1185), C, 160, 266, 985, 1180, 'min');
  const W = polar(all(['FJ3342', 'FJ3344', 'FJ3346', 'FJ3347', 'FJ3348', 'FJ3330', 'FJ3341', 'FJ3343', 'FJ3345', 'FJ1451'], (x, y, z) => x < 0), C, 160, 250, 1030, 1215, 'max');
  const mesh = (id, g, tr, en, ...m) => X.meshes.push({ id, g, name: [tr, en], ...joinM(...m) });
  const ang = (p) => { const a = Math.atan2(p[1] - C[1], p[0] - C[0]) * 180 / Math.PI; return a < 0 ? a + 360 : a; };
  const tip = (id) => { const v = verts(id), m = v.reduce((b, p) => p[1] < b[1] ? p : b), q = v.filter(p => Math.hypot(p[0] - m[0], p[1] - m[1], p[2] - m[2]) < 7); return q.reduce((s, p) => s.map((x, i) => x + p[i] / q.length), [0, 0, 0]); };
  const T8 = tip('FJ3347'), T9 = tip('FJ3348'), T10 = tip('FJ3330');
  console.log('uçlar', [T8, T9, T10].map(p => [p.map(Math.round).join(), Math.round(ang(p))].join(' @')).join(' | '));
  /* kıkırdak: yol boyunca oval kesit (yarıçap yüzeye dik a, yüzey boyunca b) */
  const bar = (pts, a, b) => { const v = [], i = [], n = 14, q = []; for (let k = 0; k < pts.length - 1; k++) for (let t = 0; t < 8; t++) { const g = (j) => pts[Math.max(0, Math.min(pts.length - 1, j))], p0 = g(k - 1), p1 = g(k), p2 = g(k + 1), p3 = g(k + 2), u = t / 8; q.push(p1.map((_, m) => 0.5 * (2 * p1[m] + (p2[m] - p0[m]) * u + (2 * p0[m] - 5 * p1[m] + 4 * p2[m] - p3[m]) * u * u + (3 * p1[m] - p0[m] - 3 * p2[m] + p3[m]) * u * u * u))); } q.push(pts[pts.length - 1]);
    q.forEach((p, k) => { const A = q[Math.max(0, k - 1)], B = q[Math.min(q.length - 1, k + 1)], t = B.map((x, m) => x - A[m]), L = Math.hypot(...t) || 1, th = ang(p) * Math.PI / 180; let N = [Math.cos(th), Math.sin(th), 0]; const d = N.reduce((s, x, m) => s + x * t[m] / L, 0); N = N.map((x, m) => x - d * t[m] / L); const l = Math.hypot(...N); N = N.map(x => x / l); const S = [0, 1, 2].map(m => (t[(m + 1) % 3] * N[(m + 2) % 3] - t[(m + 2) % 3] * N[(m + 1) % 3]) / L), f = k === 0 || k === q.length - 1 ? 0.55 : 1;
      for (let e = 0; e < n; e++) { const w = e * 2 * Math.PI / n; v.push(...p.map((x, m) => x + f * (a * Math.cos(w) * N[m] + b * Math.sin(w) * S[m]))); } if (k) for (let e = 0; e < n; e++) { const o = (k - 1) * n, c = (e + 1) % n; i.push(o + e, o + n + c, o + c, o + e, o + n + e, o + n + c); } });
    for (const [o, f, p] of [[0, 0, q[0]], [(q.length - 1) * n, 1, q[q.length - 1]]]) { const c = v.length / 3; v.push(...p); for (let e = 0; e < n; e++) { const k = (e + 1) % n; f ? i.push(c, o + e, o + k) : i.push(c, o + k, o + e); } } return { v, i }; };
  const K = -6;
  mesh('c8', 'bone', '8. kostal kıkırdak (şematik)', '8th costal cartilage (schematic)', bar([T8, P(ang(T8) + 5, T8[2] + 3, K), P(219, 1094, K), P(226, 1106, K), P(234, 1119, K)], 3.8, 6));
  mesh('c9', 'bone', '9. kostal kıkırdak (şematik)', '9th costal cartilage (schematic)', bar([T9, P(ang(T9) + 5, T9[2] + 3, K), P(209, 1069, K), P(215, 1082, K), P(221, 1093, K)], 3.7, 5.6));
  mesh('c10', 'bone', '10. kostal kıkırdak (şematik)', '10th costal cartilage (schematic)', bar([T10, P(ang(T10) + 5, T10[2] + 3, K), P(200, 1044, K), P(206, 1057, K), P(211, 1068, K)], 3.6, 5.2));
  /* kosta kenarının alt sınırı */
  const M = [[160, 1012], [186, 1019], [193, 1027], [200, 1037], [206, 1050], [211, 1061], [219, 1086], [226, 1098], [234, 1111], [246, 1132], [264, 1150]];
  const zm = (th) => { let i = 0; while (i < M.length - 2 && th > M[i + 1][0]) i++; return mix(M[i][1], M[i + 1][1], (th - M[i][0]) / (M[i + 1][0] - M[i][0])); };
  const edge = (u) => Math.min(1, 0.15 + 5 * Math.min(u, 1 - u));
  const lay = (up) => (th, v, d) => P(th, 988 + (zm(th) + up - 988) * v, d);
  mesh('io', 'dm', 'İç oblik kas (şematik)', 'Internal oblique muscle (schematic)', sheet(lay(0), 166, 236, 0, 1, -5.3, (u) => 3.7 * edge(u), 40, 26));
  mesh('ta', 'dm', 'Transversus abdominis (şematik)', 'Transversus abdominis (schematic)', sheet(lay(22), 164, 238, 0, 1, -16.6, (u, v) => 2.3 * edge(u) * Math.min(1, 0.2 + 4 * (1 - v)), 40, 34));
  mesh('ra', 'dm', 'Rektus abdominis (şematik)', 'Rectus abdominis (schematic)', sheet(lay(-2), 236, 263, 0, 1, -6.4, (u) => 0.4 + 4.4 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * u - 1), 3)), 0.5), 22, 40));
  /* sinirler: kaburganın alt kenarı, sonra kıkırdağın derininden iç oblik-transversus planına */
  const D = -11.6, nrv = (id, r, tr, en, pts) => X.nerves.push([id, r, [tr, en], pts]);
  const low = (rib, to) => { const rv = verts(rib), o = []; for (let th = 166; th <= to; th += 8) { const q = rv.filter(p => Math.abs(ang(p) - th) < 4); if (q.length < 4) continue; const z = Math.min(...q.map(p => p[2])), r = q.reduce((s, p) => s + Math.hypot(p[0] - C[0], p[1] - C[1]), 0) / q.length - 2, a = th * Math.PI / 180; o.push([C[0] + r * Math.cos(a), C[1] + r * Math.sin(a), z - 1.5]); } return o; };
  const lc = (n, rib, a) => { const q = low(rib, 240), s = q.reduce((b, p) => Math.abs(ang(p) - a) < Math.abs(ang(b) - a) ? p : b); nrv('lc' + n, 0.9, 'T' + n + ' lateral kutanöz dal', 'T' + n + ' lateral cutaneous branch', [s, W(a + 2, s[2] - 5, 0.5), W(a + 8, s[2] - 9, 1.6), W(a + 18, s[2] - 13, 1.8), W(a + 28, s[2] - 17, 2.6)]); };
  nrv('ic6', 1, 'T6 interkostal sinir', 'T6 intercostal nerve', low('FJ3344', 212));
  nrv('ic7', 1.1, 'T7 interkostal sinir', 'T7 intercostal nerve', [...low('FJ3346', 206), P(218, 1104, D), P(227, 1100, D), P(236, 1096, D)]);
  nrv('ic8', 1.1, 'T8 interkostal sinir', 'T8 intercostal nerve', [...low('FJ3347', ang(T8) - 6), P(ang(T8) + 5, T8[2] - 3, D), P(220, 1066, D), P(230, 1058, D), P(237, 1054, D)]);
  nrv('ic9', 1.1, 'T9 interkostal sinir', 'T9 intercostal nerve', [...low('FJ3348', ang(T9) - 6), P(ang(T9) + 5, T9[2] - 3, D), P(212, 1038, D), P(224, 1026, D), P(237, 1018, D)]);
  nrv('ic10', 1.1, 'T10 interkostal sinir', 'T10 intercostal nerve', [...low('FJ3330', ang(T10) - 6), P(ang(T10) + 5, T10[2] - 4, D), P(208, 1006, D), P(222, 998, D), P(236, 993, D)]);
  lc(6, 'FJ3344', 188); lc(7, 'FJ3346', 186); lc(8, 'FJ3347', 184);
  mesh('la1', 'blk', ...LAN, pool(P, 190, 218, 1026, 1068, D, 2));
  mesh('la2', 'blk', ...LAN, pool(W, 198, 226, 1122, 1180, 1.8, 2.6));
  /* RIFPB: rektusun 5–7. kıkırdaklara uzanan üst ucu ve kıkırdakların ön yüzü üzerindeki LA tabakası */
  const CF = polar(all(['FJ3341', 'FJ3343', 'FJ3345'], (x) => x < 4), C, 232, 270, 1100, 1200, 'max');
  mesh('rau', 'dm', 'Rektus abdominis, kıkırdaklar önünde (şematik)', 'Rectus abdominis over the cartilages (schematic)', sheet((th, v, d) => { const z0 = zm(th) - 4; return CF(th, z0 + (1176 - z0) * v, d); }, 238, 263, 0, 1, 4.2, (u, v) => 0.3 + 1.5 * edge(u) * Math.min(1, 4 * (1 - v)), 22, 26));
  mesh('la3', 'blk', ...LAN, pool(CF, 240, 262, 1112, 1170, 1.2, 1.7));
  X.focus = P(202, 1046, D);
  console.log('rifpb', JSON.stringify([CF(251, 1134, 1.2)].map(p => p.map(v => +v.toFixed(1)))));
  const r1 = (p) => p.map(v => +v.toFixed(1));
  console.log(JSON.stringify({ mtapa: [r1(P(202, 1002, 34)), r1(P(203, 1043, D))], eoi: [r1(W(213, 1104, 30)), r1(W(212, 1150, 1.8))], p: r1(P(212, 1150, 0)) }));
}

if (REGION === 'bel') {
  /* multifidus BodyParts3D'de yok: dikensi çıkıntı, lamina ve longissimus arasındaki boşluğu dolduran şematik gövde */
  const A = (z) => [-10.2, z < 945 ? -40.5 : -42.5], v = [], idx = [], nu = 32, nv = 30, Z0 = 914, Z1 = 1050;
  const S = (a, z, d) => { const [x, y] = A(z), c = Math.cos(a), s = Math.sin(a), e = (t, p) => Math.sign(t) * Math.pow(Math.abs(t), p), px = (5.6 + d) * e(c, 0.75), py = (10 + d) * e(s, 0.8); return [x + px + py * 0.16, y + py, z]; };
  for (let j = 0; j <= nv; j++) for (let k = 0; k < nu; k++) v.push(...S(k * 2 * Math.PI / nu, Z0 + (Z1 - Z0) * j / nv, 0));
  for (let j = 0; j < nv; j++) for (let k = 0; k < nu; k++) { const a = j * nu + k, b = j * nu + (k + 1) % nu; idx.push(a, b, b + nu, a, b + nu, a + nu); }
  for (const [j, f] of [[0, 1], [nv, 0]]) { const c = v.length / 3, z = Z0 + (Z1 - Z0) * j / nv; v.push(...A(z), z); for (let k = 0; k < nu; k++) { const a = j * nu + k, b = j * nu + (k + 1) % nu; f ? idx.push(c, b, a) : idx.push(c, a, b); } }
  X.meshes.push({ id: 'mf', g: 'dm', name: ['Multifidus (şematik)', 'Multifidus (schematic)'], ...joinM({ v, i: idx }) });
  /* multifidus-longissimus aralığı: t 0 = derin (lamina), 1 = yüzeyel */
  const G = (t, z, d) => [-18.6 + 3.2 * t - d, -51.5 + 19 * t, z];
  X.meshes.push({ id: 'la1', g: 'blk', name: LAN, ...joinM(pool(G, 0.04, 1.02, 956, 1010, 0, 1.9)) });
  for (const [n, zf] of [[1, 1016], [2, 987], [3, 958]]) {
    X.nerves.push(['dr' + n, 1.1, ['L' + n + ' dorsal ramus', 'L' + n + ' dorsal ramus'], [[-19, -78, zf + 1], [-25, -69, zf - 2], [-27, -60, zf - 6], [-24, -54, zf - 10]]]);
    X.nerves.push(['mb' + n, 0.9, ['L' + n + ' medial dal', 'L' + n + ' medial branch'], [[-24, -54, zf - 10], [-19.5, -51, zf - 13], G(0.35, zf - 16, 0), G(0.7, zf - 20, 0), [-13, -32, zf - 25]]]);
    X.nerves.push(['lb' + n, 0.9, ['L' + n + ' lateral dal', 'L' + n + ' lateral branch'], [[-24, -54, zf - 10], [-30, -50, zf - 13], [-35, -40, zf - 17], [-37, -30.5, zf - 21], [-42, -24, zf - 27]]]);
  }
  X.focus = G(0.5, 983, 0);
}

/* ---- paketleme ---- */
const R = REGIONS[REGION]; if (!R) throw new Error('bölge yok');
const center = R.center || X.focus.map(v => Math.round(v));
const [cx, cy, cz] = center;
const T = (p) => [(p[0] - cx) / 1000, (p[2] - cz) / 1000, -(p[1] - cy) / 1000];
const meshes = [];
let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
const pushMesh = (id, grp, name, m, sch) => {
  const o = new Float32Array(m.v.length);
  for (let k = 0; k < m.v.length; k += 3) { const t = T([m.v[k], m.v[k + 1], m.v[k + 2]]); for (let a = 0; a < 3; a++) { o[k + a] = t[a]; lo[a] = Math.min(lo[a], t[a]); hi[a] = Math.max(hi[a], t[a]); } }
  meshes.push({ id, grp, name, v: o, i: m.i, sch });
};
for (const [id, fj, grp, tgt, name, keep] of R.parts) {
  const mir = fj.endsWith('~'); let m = readObj(mir ? fj.slice(0, -1) : fj);
  if (mir) m = { v: m.v.map((c, k) => k % 3 ? c : -c), i: m.i.slice().reverse() };
  /* srt: modelin skapulası serratus posterior superiorla örtüşüyor; 3 mm arkaya alınır */
  if (REGION === 'srt' && id === 'scap') for (let k = 1; k < m.v.length; k += 3) m.v[k] += 3;
  let closed = 0;
  if (keep) { m = compact(crop(m, keep)); const r = closeLoops(m); m = r; closed = r.loops; }
  m = compact(m);
  const tris0 = m.i.length / 3;
  if (tris0 > tgt) { const [si] = MeshoptSimplifier.simplify(m.i, m.v, 3, tgt * 3, 0.02, ['LockBorder']); m = compact({ v: m.v, i: si }); }
  pushMesh(id, grp, name, m);
  console.log(`${id.padEnd(5)} ${fj} üçgen ${tris0} → ${m.i.length / 3}`);
}
for (const d of X.meshes) { pushMesh(d.id, d.g, d.name, d, 1); console.log(`${d.id.padEnd(5)} türetilmiş üçgen ${d.i.length / 3}`); }

const span = hi.map((h, a) => h - lo[a]);
const parts = [], chunks = []; let off = 0;
for (const m of meshes) {
  const n = m.v.length / 3, q = new Int16Array(n * 3);
  for (let k = 0; k < m.v.length; k++) { const a = k % 3; q[k] = Math.round(((m.v[k] - lo[a]) / span[a]) * 65534 - 32767); }
  const big = n > 65535, ib = big ? new Uint32Array(m.i) : new Uint16Array(m.i);
  const pad = (b) => { const r = (4 - (b.byteLength % 4)) % 4; const bb = Buffer.from(b.buffer, b.byteOffset, b.byteLength); return r ? Buffer.concat([bb, Buffer.alloc(r)]) : bb; };
  const pb = pad(q), xb = pad(ib);
  const p = { id: m.id, g: m.grp, n: m.name, vo: off, vc: n, io: off + pb.length, ic: m.i.length, i32: big ? 1 : 0 }; if (m.sch) p.s = 1;
  parts.push(p); chunks.push(pb, xb); off += pb.length + xb.length;
}
const r4 = (p) => p.map(v => +v.toFixed(4));
const x = {};
if (X.nerves.length) x.nerves = X.nerves.map(([id, r, n, pts]) => [id, r / 1000, n, pts.map(p => r4(T(p)))]);
if (X.needle) x.needle = { from: r4(T(X.needle.from)), tip: r4(T(X.needle.tip)) };
if (X.la) x.la = X.la.mesh ? { mesh: X.la.mesh } : { at: r4(T(X.la.at)), r: [X.la.r[0] / 1000, X.la.r[2] / 1000, X.la.r[1] / 1000] };
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, REGION + '.bin'), Buffer.concat(chunks));
fs.writeFileSync(path.join(OUT, REGION + '.json'), JSON.stringify({
  v: 1, c: center, lo, span, parts, x,
  lic: 'BodyParts3D © The Database Center for Life Science (DBCLS), CC BY-SA 2.1 JP; BlokNavi tarafından sadeleştirildi.'
}));
console.log('paket', REGION, (off / 1024).toFixed(0) + ' KB', 'merkez', center.join(','));
