/* BlokNavi – sanal prob (deneme, femoral sinir bloğu).
   Kullanıcı probu kasık modelinde kaydırır, döndürür ve eğer; prob düzleminde modelden canlı kesit çıkar
   (ultrason görünümünde). Prob literatürdeki uzman pozuna yaklaşınca görüntü o bloğun gerçek USG karesine geçer.
   Model: uygulamadaki "ing" kasık paketi (anat/ing.json|bin). Deri yüzeyi paketteki yapıların ön zarfından türetilir.
   Uzman pozu (fnb): inguinal kıvrım, transvers / kıvrıma paralel, femoral arterin lateralinde sinir görülür,
   derin femoral arter ayrılmadan proksimalde; iğne düzlem içi lateralden mediale.
   Kaynak: NYSORA, Ultrasound-guided femoral nerve block; Ogami 2017 Clin Anat 30:413 (10.1002/ca.22852);
   Marhofer 1997 Anesth Analg 85:854 (10.1097/00000539-199710000-00026). */
import * as THREE from './vendor/three.module.min.js';
import { HEDEF, FL, BLK_FL, HEDEF_FL, HEDEF_KAY } from './sanal-fasya.js';

var EN = window.BN_LANG === 'en';
function w(tr, en) { return EN ? en : tr; }

/* ---------- blok tanımı ----------
   Ortak alanlar docs/SANALPROB.md'deki şemadadır. Koordinatlar: paket yerel çerçevesi (m; +x hastanın solu, +y kranial, +z ön)
   ya da BP3D mm (anat-gercek.js ile aynı; mm() ile çevrilir). up: probun oturduğu derinin dışa yönü; pn: USG düzleminin normali. */
/* adım metinleri (ev) veri olarak tutulur; Sln 25 Ara 2026 isteğiyle karenin üstüne yazılmaz */
// eslint-disable-next-line no-unused-vars
var GEN_EV = [
  [0, 3000, ['İğne düzlem içi hedefe ilerler.', 'The needle advances in plane to the target.']],
  [3000, 5200, ['1. Test dozu: LA hedefte görünür.', '1. Test dose: LA appears at the target.']],
  [5200, 7800, ['2. LA fasya düzleminde açılır.', '2. LA opens along the fascial plane.']],
  [7800, 11000, ['3. LA hedefi geniş çevreler; damar lümenine girmez.', '3. LA surrounds the target widely; it does not enter a vessel lumen.']]
];
/* sürüm etiketi: telefonda eski dosyanın önbellekten gelip gelmediği başlıktan görülür */
var SVP_SURUM = '27.12 yazısız';
var BLOK = {
  fnb: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 24 Ara 2026): merkez kayması L,E,D mm ve eksen ölçekleri */
    la3fix: { off: [2.0,-6.0,2.0], fit: [0.5220,0.1969,0.2725] },
    pkg: 'ing', ctx: ['pel', 'acb'], name: ['Femoral sinir bloğu', 'Femoral nerve block'],
    title: ['Sanal prob · Femoral sinir bloğu (sağ kasık)', 'Virtual probe · Femoral nerve block (right groin)'],
    up: [0, 0, 1], pn: [0, 1, 0],
    uzman: { x: 0.020, y: 0.003, yaw: 0, tilt: 8 }, /* inguinal ligamentin hemen distali; sinir iliopsoas üzerinde */
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 40, fi: 1, dedupe: [['eia', 'fa'], ['eiv', 'fv']],
    nerve: 'n:fn', anchors: [['n:fn', [196, 150]], ['fa', [330, 190]]],
    img: 'usg-fnb.jpg', size: [505, 490], box: [0, 0, 505, 490],
    lab: [['n', 196, 150, 'FS', 'FN'], ['v', 330, 190, 'FA', 'FA'], ['ve', 455, 205, 'FV', 'FV'], ['m', 150, 365, 'İliopsoas', 'Iliopsoas'], ['o', 56, 466, 'Lateral', 'Lateral'], ['o', 450, 466, 'Medial', 'Medial']],
    needle: [[0, 110], [175, 175]], tip: [180, 178], la: { cx: 190, cy: 172, rx: 62, ry: 20, rot: 33 },
    /* kompartman: üstte fasya iliaka, altta iliopsoas yüzü, medialde arter; lateralde ince, sinirin çevresinde kalın (gerçek karedeki parlak bandın alt sınırından ölçüldü) */
    laIn: [[60, 98], [140, 126], [196, 134], [250, 168], [262, 190], [262, 250], [200, 210], [140, 162], [60, 114]],
    art: [[332, 183, 56], [440, 205, 52]],
    ev: [[0, 3000, ['İğne lateralden düzlem içi ilerler, fasya iliakayı deler.', 'The needle advances in plane from lateral and pierces the fascia iliaca.']],
      [3000, 5200, ['1. Test dozu: LA fasya iliakanın altında, sinirin lateral kenarında görünür.', '1. Test dose: LA appears under the fascia iliaca at the lateral edge of the nerve.']],
      [5200, 7800, ['2. LA fasya iliaka ile iliopsoas arasında açılır, siniri kaldırır.', '2. LA opens between fascia iliaca and iliopsoas, lifting the nerve.']],
      [7800, 11000, ['3. LA fasya iliakanın altında siniri çevreler ve arterin lateralinde kalır; arter lümenine geçmez.', '3. LA surrounds the nerve under the fascia iliaca and stays lateral to the artery; it does not enter the lumen.']]],
    src: ['Gerçek kare: Sonawane K ve ark. Cureus 2022;14(2):e21953, Şekil 5A. İğne ve LA çizimi temsilîdir.', 'Real frame: Sonawane K et al. Cureus 2022;14(2):e21953, Figure 5A. Needle and LA drawing are illustrative.']
  },
  isb: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 24 Ara 2026): merkez kayması L,E,D mm ve eksen ölçekleri */
    la3fix: { off: [2.0,0.0,-4.0], fit: [0.0928,0.9000,0.9000] },
    show3: 1, /* kol kemik ve kasları 3B'de görünür (kesite girmez) */
    pkg: 'isb', ctx: ['omz', 'boy', 'ust'], camR: 0.62, laThin: 0, name: ['İnterskalen blok', 'Interscalene block'],
    title: ['Sanal prob · İnterskalen blok (sağ, C6)', 'Virtual probe · Interscalene block (right, C6)'],
    up: [-0.857, 0, 0.514], pn: [0, 1, 0], tiltFix: 0, /* prob deriye dik, oblik aksiyel */ tgt: [-38, -84, 1388], tip3: [-40, -84, 1392], la3: { at: [-41, -84, 1390], r: [7, 13, 6] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 30, nerve: 'n:c6', anchors: [['n:c5', [453, 105]], ['n:c7', [470, 297]]],
    nerves: [["c5",2,[[-24,-74,1410],[-30,-80,1404],[-35,-83,1398],[-43,-84,1388],[-52,-85,1376]]],["c6",2.2,[[-25,-74,1398],[-31,-80,1393],[-37,-84,1387],[-45,-85,1378],[-53,-85,1371]]],["c7",2.3,[[-27,-72,1386],[-33,-79,1381],[-39,-84,1376],[-48,-86,1366],[-58,-87,1357]]],["c8",2.3,[[-30,-70,1373],[-36,-78,1369],[-43,-84,1364],[-52,-86,1355],[-60,-88,1349]]],["t1",2,[[-33,-67,1356],[-40,-76,1352],[-47,-83,1350],[-55,-86,1347],[-61,-88,1346]]],["ut",3,[[-52,-85,1374],[-62,-87,1362],[-75,-89,1348],[-90,-92,1335],[-104,-94,1326]]],["mt",2.6,[[-58,-87,1357],[-68,-89,1348],[-80,-91,1338],[-95,-94,1328],[-108,-96,1320]]],["lt",2.8,[[-60,-88,1348],[-70,-90,1342],[-82,-92,1334],[-96,-95,1324],[-110,-98,1314]]],["phr",1.2,[[-33,-86,1425],[-33,-89,1410],[-31,-93,1395],[-31,-97,1378],[-30,-99,1360],[-26,-101,1340]]],["dsn",1,[[-35,-80,1403],[-42,-78,1400],[-50,-74,1394],[-58,-70,1384]]]],
    img: 'usg-isb.jpg', img2: 'usg-isb-temiz.jpg', /* yazarların gömülü etiketleri usg-gercek.js maskeleriyle temizlendi */ size: [770, 449], box: [6, 6, 758, 435], lab: [["m", 333, 107, "OSK", "MS"], ["m", 534, 107, "ASK", "AS"], ["m", 676, 77, "SKM", "SCM"], ["n", 453, 105, "C5", "C5"], ["n", 453, 204, "C6", "C6"], ["n", 441, 243, "C6", "C6"], ["n", 470, 297, "C7", "C7"], ["o", 54, 385, "Lateral", "Lateral"], ["o", 698, 385, "Medial", "Medial"]],
    needle: [[22, 150], [470, 153]], tip: [478, 156], la: {"cx": 462, "cy": 172, "rx": 26, "ry": 50}, art: [],
    ev: [[0, 3000, ['İğne lateralden düzlem içi, orta skalen içinden ilerler.', 'The needle advances in plane from lateral through middle scalene.']],
      [3000, 5200, ['1. Test dozu: LA C5–C6 köklerinin yanında görünür.', '1. Test dose: LA appears beside the C5–C6 roots.']],
      [5200, 7800, ['2. LA interskalen olukta açılır.', '2. LA opens in the interscalene groove.']],
      [7800, 11000, ['3. LA C5–C6 köklerini geniş çevreler; damar lümenine girmez.', '3. LA widely surrounds the C5–C6 roots; it does not enter a vessel lumen.']]],
    refs: 'Renes 2009 RAPM 10.1097/AAP.0b013e3181b49256; Kim 2019 Anesthesiology 10.1097/ALN.0000000000002841',
    src: ['Gerçek kare: Pascarella G ve ark. J Clin Med 2021;10(4):781, Şekil 3. İğne ve LA çizimi temsilîdir.', 'Real frame: Pascarella G et al. J Clin Med 2021;10(4):781, Figure 3. Needle and LA drawing are illustrative.']
  },
  ssna: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 24 Ara 2026): merkez kayması L,E,D mm ve eksen ölçekleri */
    la3fix: { off: [0.0,3.0,1.0], fit: [1.0000,1.0000,0.3206] },
    show3: 1, /* gizli kemik ve kaslar (omuz kasları, kostalar) 3B'de görünür, kesite girmez */
    pkg: 'omz', ctx: ['isb', 'boy', 'ust'], camR: 0.62, name: ['Ön supraskapular sinir bloğu', 'Anterior suprascapular nerve block'],
    title: ['Sanal prob · Ön supraskapular sinir bloğu (sağ)', 'Virtual probe · Anterior suprascapular nerve block (right)'],
    up: [-0.371, 0.928, 0], pn: [0, 0, 1], tgt: [-76, -76, 1345], tip3: [-77.5, -67.5, 1346], la3: { at: [-75, -69, 1344.5], r: [10, 4, 7] },
    hide: ["hum","dsp","dac","tmi","tma","trl","trs","pch","axa","n:axn","n:pc"],
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 30, nerve: 'n:ssn', anchors: [['n:ssn', [325, 135]], ['sca', [24, 214]]],
    img: 'usg-ssna.jpg', size: [702, 420], box: [0, 0, 702, 420], lab: [["v", 24, 214, "SkA", "ScA"], ["n", 70, 160, "ÜGa", "UTa"], ["n", 212, 158, "ÜGp", "UTp"], ["n", 325, 135, "SSS", "SSN"], ["o", 44, 18, "Medial", "Medial"], ["o", 656, 18, "Lateral", "Lateral"]],
    needle: [[640, 0], [356, 122]], tip: [352, 124], la: {"cx": 325, "cy": 136, "rx": 60, "ry": 14, "rot": 0}, art: [[42, 205, 50]],
    refs: 'Auyong 2018 Anesthesiology 10.1097/ALN.0000000000002208; Tran 2017 RAPM 10.1097/AAP.0000000000000529',
    src: ['Gerçek kare: Coşarcan SK ve ark. Cureus 2022;14(11):e31350, Şekil 1. İğne ve LA çizimi temsilîdir.', 'Real frame: Coşarcan SK et al. Cureus 2022;14(11):e31350, Figure 1. Needle and LA drawing are illustrative.']
  },
  ccb: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 24 Ara 2026): merkez kayması L,E,D mm ve eksen ölçekleri */
    la3fix: { off: [-5.0,-6.0,4.0], fit: [0.5314,0.5314,0.0812] },
    show3: 1, /* kol kemik ve kasları 3B'de görünür (kesite girmez) */
    /* blok pozisyonunda kol 83° abdüksiyonda (sitedeki 3B anlatım: "Hasta sırtüstü, kol 90° abdüksiyonda"); omuz kuşağı da yükselir (omuz ritmi); hedef, prob ve LA hedefteki dokuyla birlikte döner; kolla dönemeyen sinir ve damar uçları (cut) aksillada biter */
    abd: { piv: [-164, -79, 1317], deg: 83, w: [-135, -165], cut: 1, gir: [12, 25], gc: [-30, -100], gs: [-100, -150], la3fix: { off: [-5.0,-6.0,4.0], fit: [0.5314,0.5314,0.0812] } },
    pkg: 'ust', ctx: ['isb', 'kol', 'omz', 'gog'], camR: 0.62, name: ['Kostoklaviküler blok', 'Costoclavicular block'],
    title: ['Sanal prob · Kostoklaviküler blok (sağ)', 'Virtual probe · Costoclavicular block (right)'],
    /* prob klavikulaya paralel, ışın kraniale (~25°) yönelir: düzlem klavikula doğrultusunu içerir */
    up: [0, 0, 1], pn: [0, 0.906, 0.423], tiltFix: 20, /* ışın kraniale */ tgt: [-92, -92, 1328], tip3: [-93, -82.5, 1328.5], la3: { at: [-92, -82, 1325.5], r: [11, 7, 8] },
    hide: ["hum","bra","bas","cbm","bks","bkl","trl","tma","isp","ssp","trt","sa","sm","ssa","sub","sca","scv"],
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 40, nerve: 'n:lc', anchors: [['axa', [565, 437]], ['n:lc', [388, 415]]],
    img: 'usg-ccb.jpg', size: [662, 746], box: [0, 0, 662, 746], lab: [["m", 540, 78, "PMaj", "PMaj"], ["m", 371, 190, "Subklavius", "Subclavius"], ["v", 565, 437, "AA", "AA"], ["n", 388, 415, "LK", "LC"], ["n", 205, 520, "PK", "PC"], ["n", 425, 502, "MK", "MC"], ["m", 109, 665, "SA", "SA"], ["o", 590, 690, "Plevra", "Pleura"], ["o", 48, 20, "Lateral", "Lateral"], ["o", 612, 20, "Medial", "Medial"]],
    needle: [[0, 262], [280, 432]], tip: [284, 435], la: {"cx": 312, "cy": 450, "rx": 66, "ry": 30, "rot": 14}, art: [[572, 435, 62]],
    refs: 'Li 2017 RAPM 10.1097/AAP.0000000000000566; Sala-Blanch 2016 RAPM 10.1097/AAP.0000000000000393',
    src: ['Gerçek kare: Reeves MT ve ark. Clin Pract Cases Emerg Med 2023;7(4):221, Görüntü 3. İğne ve LA çizimi temsilîdir.', 'Real frame: Reeves MT et al. Clin Pract Cases Emerg Med 2023;7(4):221, Image 3. Needle and LA drawing are illustrative.']
  },
  scb: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 24 Ara 2026): merkez kayması L,E,D mm ve eksen ölçekleri */
    la3fix: { off: [-10.0,0.0,-4.0], fit: [1.0000,0.4437,0.3771] },
    show3: 1, /* kol kemik ve kasları 3B'de görünür (kesite girmez) */
    pkg: 'ust', ctx: ['isb', 'kol', 'omz', 'boy'], camR: 0.62, name: ['Supraklaviküler blok', 'Supraclavicular block'],
    title: ['Sanal prob · Supraklaviküler blok (sağ, koronal oblik)', 'Virtual probe · Supraclavicular block (right, coronal oblique)'],
    up: [0, 0.6, 0.8], pn: [0, -0.8, 0.6], tgt: [-58, -94, 1348], tip3: [-60, -96.5, 1342.6], la3: { at: [-61, -92.5, 1349], r: [12, 10, 6.5] },
    hide: ["hum","bra","bas","cbm","bks","bkl","trl","tma","isp","ssp","sub","trt","pmj","pmk","pmin","axv","ssa"],
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 40, nerve: 'n:mt', anchors: [['sca', [435, 188]], ['n:mt', [285, 140]]],
    names: { sca: ['SA', 'SA'], scv: ['SV', 'SV'], r1: ['1. kosta', '1st rib'], clav: ['Klavikula', 'Clavicle'], sa: ['ASK', 'ASM'], sm: ['OSK', 'MSM'], pleura: ['Plevra', 'Pleura'], 'n:ut': ['ÜG', 'UT'], 'n:mt': ['OG', 'MT'], 'n:lt': ['AG', 'LT'] },
    img: 'usg-scb.jpg', size: [702, 385], box: [0, 0, 702, 385], lab: [["n", 275, 84, "ÜG", "UT"], ["n", 285, 140, "OG", "MT"], ["n", 300, 198, "AG", "LT"], ["v", 435, 188, "SA", "SA"], ["b", 130, 215, "1. kosta", "1st rib"], ["o", 600, 262, "Plevra", "Pleura"], ["m", 610, 150, "ASK", "ASM"], ["o", 352, 236, "Köşe cebi", "Corner pocket"], ["o", 50, 365, "Lateral", "Lateral"], ["o", 645, 365, "Medial", "Medial"]],
    needle: [[0, 95], [286, 169]], tip: [291, 170], la: { cx: 285, cy: 170, rx: 62, ry: 15, rot: 5 },
    /* subklavyen arter lümeni karede ölçüldü (~62 px). Tek enjeksiyon gövdeler arasına, köşe cebine girilmez (29 Ara 2026, Sln: "İğne köşe cebine hiç girmesin sadece ikinci yere gelsin"); küme içi enjeksiyon Techasuk 2014, Yazer 2015 */
    art: [[448, 192, 62]],
    ev: [[0, 3000, ['İğne lateralden düzlem içi, gövdelerin arasına (nöral küme) ilerler; köşe cebine girmez.', 'The needle advances in plane from lateral between the trunks (neural cluster); it does not enter the corner pocket.']],
      [3000, 5200, ['1. Test dozu: LA gövdelerin arasında görünür.', '1. Test dose: LA appears between the trunks.']],
      [5200, 7800, ['2. LA gövdeleri birbirinden ayırarak kümenin içinde yayılır.', '2. LA spreads within the cluster, separating the trunks.']],
      [7800, 11000, ['3. LA gövdeleri sarar; arter lümenine ve plevraya girmez.', '3. LA surrounds the trunks; it does not enter the artery lumen or the pleura.']]],
    refs: 'Techasuk 2014 Anesth Analg 10.1213/ANE.0000000000000224; Yazer 2015 Reg Anesth Pain Med 10.1097/AAP.0000000000000193',
    src: ['Gerçek kare: Luo Q ve ark. Trials 2022;23:295, Şekil 3. İğne ve LA çizimi temsilîdir.', 'Real frame: Luo Q et al. Trials 2022;23:295, Figure 3. Needle and LA drawing are illustrative.']
  },
  icb: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 24 Ara 2026): merkez kayması L,E,D mm ve eksen ölçekleri */
    la3fix: { off: [-5.0,-6.0,3.0], fit: [0.4437,0.7225,0.4437] },
    show3: 1, /* kol kemik ve kasları 3B'de görünür (kesite girmez) */
    /* blok pozisyonunda kol 83° abdüksiyonda (sitedeki 3B anlatım: "Hasta sırtüstü, kol 90° abdüksiyonda"); omuz kuşağı da yükselir (omuz ritmi); hedef, prob ve LA hedefteki dokuyla birlikte döner; kolla dönemeyen sinir ve damar uçları (cut) aksillada biter */
    abd: { piv: [-164, -79, 1317], deg: 83, w: [-135, -165], cut: 1, gir: [12, 25], gc: [-30, -100], gs: [-100, -150], la3fix: { off: [-5.0,-6.0,3.0], fit: [0.4437,0.7225,0.4437] } },
    pkg: 'ust', ctx: ['isb', 'kol', 'omz', 'gog'], camR: 0.62, name: ['İnfraklaviküler blok', 'Infraclavicular block'],
    title: ['Sanal prob · İnfraklaviküler blok (sağ, parasagital)', 'Virtual probe · Infraclavicular block (right, parasagittal)'],
    up: [0, 0, 1], upFixed: 1, skinAll: 1, pn: [0.874, 0.485, 0], tiltFix: 0, tgt: [-117, -93, 1320], tip3: [-117, -89, 1322], la3: { at: [-117, -89, 1320], r: [14, 9, 9] },
    hide: ["hum","bra","bas","cbm","bks","bkl","trl","tma","isp","ssp","trt","sa","sm","ssa","sca","scv","n:mcn","n:mn","n:un","n:rn"],
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 50, nerve: 'n:pc', anchors: [['axa', [499, 476]], ['n:pc', [499, 585]]],
    /* kordlar arterin çevresinde (Sauter 2006; gerçek kare): LK kranial, MK kaudal-yüzeyel (arter-ven arası), PK arterin derininde */
    rel: { art: 'axa', nv: { lc: [7, -0.5, 2.2], mc: [-5.5, -2, 2], pc: [0, 7.5, 2.2] }, ves: { axv: [-12, 2] } },
    la3rel: { art: 'axa', at: [1, 8.5] },
    /* modelde pektoral kaslar arterin önüne düşmüyor (kol addüksiyonda, BodyParts3D duruşu): kesitte Sauter 2006 katmanı şematik */
    bands: [{ id: 'pmj', of: ['pmj', 'pmk'], t: [3, 12], lx: -12 }, { id: 'pmin', of: ['pmin'], t: [14, 19], lx: -12 }],
    img: 'usg-icb.jpg', size: [656, 675], box: [0, 0, 656, 675], lab: [["m", 190, 90, "P. majör", "P. major"], ["m", 190, 255, "P. minör", "P. minor"], ["v", 499, 476, "AA", "AA"], ["v", 313, 517, "AV", "AV"], ["n", 596, 471, "LK", "LC"], ["n", 423, 443, "MK", "MC"], ["n", 499, 585, "PK", "PC"], ["o", 50, 655, "Kaudal", "Caudal"], ["o", 604, 655, "Kranial", "Cranial"]],
    needle: [[648, 330], [529, 531]], tip: [526, 536], la: {"cx": 510, "cy": 548, "rx": 80, "ry": 26, "rot": 0},
    /* lümenler karede ölçüldü (24 Ara 2026): ven ~104 px, arter ~55 px yarıçap; eski ven dairesi (80) küçüktü, LA venin kraniyal kenarına giriyordu */
    art: [[487, 470, 55], [310, 508, 104]],
    /* LA bölmesi: arterin arkası ve kordlar; solda venin alt-kraniyal çıkıntısına (x<445), sağda kare kenarına taşmaz */
    laIn: [[448, 522], [480, 530], [530, 530], [575, 505], [620, 500], [628, 560], [600, 596], [520, 600], [470, 592], [448, 570]],
    ev: [[0, 3000, ['İğne kranialden düzlem içi, pektoral kaslardan geçer.', 'The needle advances in plane from cranial through the pectoral muscles.']],
      [3000, 5200, ['1. Test dozu: LA aksiller arterin arkasında (saat 6) görünür.', '1. Test dose: LA appears behind the axillary artery (6 o\'clock).']],
      [5200, 7800, ['2. LA arterin arkasında U biçiminde açılır.', '2. LA opens in a U shape behind the artery.']],
      [7800, 11000, ['3. LA kordları sarar; arter ve ven lümenine girmez.', '3. LA surrounds the cords; it does not enter the artery or vein lumen.']]],
    refs: 'Dingemans 2007 Anesth Analg 10.1213/01.ane.0000226101.63736.20; Tran 2017 RAPM 10.1097/AAP.0000000000000529',
    src: ['Gerçek kare: Petrov PP ve ark. J Clin Med 2026;15(17):6892, Şekil 2. İğne ve LA çizimi temsilîdir.', 'Real frame: Petrov PP et al. J Clin Med 2026;15(17):6892, Figure 2. Needle and LA drawing are illustrative.']
  },
  axb: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 24 Ara 2026): merkez kayması L,E,D mm ve eksen ölçekleri */
    la3fix: { off: [2.0,0.0,4.0], fit: [0.2542,0.1561,0.0590] },
    /* blok pozisyonunda kol omuzdan ~83° abdüksiyonda (Sln 24 Ara 2026); açılış anatomik pozisyondadır, kol yanda (Sln 26 Ara 2026: "Anatomi düz anatomik pozisyonda başlayacaktı"). Blok pozisyonu düğmesi kolu açılmış modeli yükler; hedef, uç, LA ve prob yönleri kolla birlikte döner (abdClone) */
    abd: { piv: [-164, -79, 1317], deg: 83, w: [-135, -165], gir: [12, 25], gc: [-30, -100], gs: [-100, -150], la3fix: { off: [5.0,3.0,2.0], fit: [0.3771,0.8500,0.4437] } }, /* omuz ritmiyle yeniden hesaplandı (laBest, 26 Ara 2026) */
    show3: 1, /* gizli kemik ve kaslar (omuz kasları, kostalar) 3B'de görünür, kesite girmez */
    pkg: 'ust', ctx: ['isb', 'kol', 'omz', 'gog'], camR: 0.62, name: ['Aksiller blok', 'Axillary block'],
    title: ['Sanal prob · Aksiller blok (sağ)', 'Virtual probe · Axillary block (right)'],
    up: [0.447, 0, 0.894], pn: [0, 1, 0], tgt: [-163, -75, 1215], tip3: [-162.5, -80.2, 1215], la3: { at: [-163, -75, 1215], r: [11, 17, 11] },
    hide: ["r1","r2","sa","sm","scl","pleura","trt","ssp","isp","ssa","sca","scv","pmj","pmk","pmin"],
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 30, nerve: 'n:mn', anchors: [['bra', [343, 185]], ['n:mn', [328, 100]]],
    /* arter çevresinde (Retzl 2001, Gili 2019; gerçek kare): M lateral-yüzeyel, U medial-yüzeyel, R posteromedial, MK lateralde korakobrakialiste; ven medial-yüzeyel */
    rel: { art: 'bra', nv: { mn: [-1, -4.5, 1.8], un: [7, -3, 1.6], rn: [4.5, 1, 1.6], mcn: [-8, 6.5, 1.5] }, ves: { bas: [11, -4] } },
    la3rel: { art: 'bra', at: [-1, 8] },
    img: 'usg-axb.jpg', size: [684, 540], box: [0, 0, 684, 540], lab: [["v", 343, 185, "AA", "AA"], ["n", 328, 100, "M", "M"], ["n", 474, 128, "U", "U"], ["n", 424, 200, "R", "R"], ["n", 196, 304, "MK", "MC"], ["m", 190, 78, "Biseps", "Biceps"], ["m", 82, 340, "KB", "CB"], ["o", 600, 168, "Konjoint tendon", "Conjoint tendon"], ["b", 150, 505, "Humerus", "Humerus"], ["o", 632, 522, "Medial", "Medial"], ["o", 42, 450, "Lateral", "Lateral"]],
    needle: [[0, 92], [182, 236]], tip: [186, 239], la: {"cx": 165, "cy": 262, "rx": 90, "ry": 20, "rot": 8}, art: [[342, 201, 32]],
    /* ikinci enjeksiyon arterin derinine (saat 6): LA M, U, R'yi sarar (perivasküler; Bernucci 2012, NYSORA) */
    tip2: [345, 246], la2: { cx: 372, cy: 226, rx: 70, ry: 18, rot: -8 },
    ev: [[0, 3000, ['İğne lateralden düzlem içi ilerler; önce korakobrakialisteki MK hedeflenir.', 'The needle advances in plane from lateral; first target is the MC nerve in coracobrachialis.']],
      [3000, 5200, ['1. MK sinirinin çevresine LA verilir.', '1. LA is injected around the musculocutaneous nerve.']],
      [5200, 7800, ['2. İğne arterin derinine (saat 6) yönlendirilir.', '2. The needle is redirected deep to the artery (6 o\'clock).']],
      [7800, 11000, ['3. LA arterin çevresinde M, U ve R\'yi sarar; arter ve ven lümenine girmez.', '3. LA surrounds M, U and R around the artery; it does not enter the artery or vein lumen.']]],
    refs: 'Gili 2019 Clin Anat 10.1002/ca.23225; NYSORA aksiller blok (kol uzun eksenine dik, in-plane)',
    src: ['Gerçek kare: Satapathy AR, Coventry DM. Anesthesiol Res Pract 2011;2011:173796, Şekil 2. İğne ve LA çizimi temsilîdir.', 'Real frame: Satapathy AR, Coventry DM. Anesthesiol Res Pract 2011;2011:173796, Figure 2. Needle and LA drawing are illustrative.']
  }
  ,
  pecs1: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 24 Ara 2026): merkez kayması L,E,D mm ve eksen ölçekleri */
    la3fix: { off: [15.0,3.0,-3.0], fit: [1.0000,1.0000,1.0000] },
    sag: 1, pkg: 'gog', ctx: ['ust'], name: ['PECS I', 'PECS I'], flat: 1,
    title: ['Sanal prob · PECS I (sağ, parasagital, 3. kosta)', 'Virtual probe · PECS I (right, parasagittal, 3rd rib)'],
    /* prob klavikulanın lateral üçte birinin altında, parasagital; 3. kosta düzeyinde PMj–PMn arası plan (Blanco 2011, 2012) */
    up: [0, 0, 1], pn: [1, 0, 0], tgt: [-105.2, -152.8, 1252], tip3: [-105.2, -152.3, 1249], la3: { at: [-105.2, -152.8, 1252], r: [20, 18, 3] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 40, nerve: 'pmi', anchors: [['pms', [150, 88]], ['pmi', [230, 222]]],
    names: { pms: ['PMj', 'PMj'], pmc: ['PMj', 'PMj'], pma: ['PMj', 'PMj'], pmi: ['PMn', 'PMn'], sa: ['SA', 'SA'], r3: ['3. kosta', '3rd rib'], r4: ['4. kosta', '4th rib'], ic: ['İKK', 'ICM'], tap: ['TAA-p', 'TAA-p'], 'n:lpn': ['LPS', 'LPN'], 'n:mpn': ['MPS', 'MPN'] },
    img: 'usg-pecs1.jpg', size: [671, 514], box: [0, 0, 671, 514], lab: [["m", 150, 88, "PMj", "PMj"], ["m", 230, 222, "PMn", "PMn"], ["b", 80, 330, "3. kosta", "3rd rib"], ["b", 600, 372, "4. kosta", "4th rib"], ["o", 386, 470, "Plevra", "Pleura"]],
    needle: [[655, 60], [408, 190]], tip: [402, 193], la: { cx: 378, cy: 170, rx: 105, ry: 14, rot: 12 },
    /* planın ikiye ayrıldığı yerdeki küçük koyu oval: torakoakromiyal arterin pektoral dalı olabilir (gerçek karenin açıklaması: "bu planda seyreder"); LA içine girmez */
    art: [[509, 198, 14], [484, 197, 12], [530, 198, 12]],
    ev: [[0, 3000, ['İğne kaudalden (4. kosta tarafı) düzlem içi, pektoralis majörü geçer.', 'The needle advances in plane from caudal (4th rib side) through pectoralis major.']],
      [3000, 5200, ['1. Test dozu: LA PMj ile PMn arasında görünür.', '1. Test dose: LA appears between PMj and PMn.']],
      [5200, 7800, ['2. LA iki kas arasındaki planı ayırır.', '2. LA separates the plane between the two muscles.']],
      [7800, 11000, ['3. LA pektoral sinirlerin bulunduğu planda yassı tabaka olarak yayılır; kasın içine girmez.', '3. LA spreads as a flat layer in the plane of the pectoral nerves; it does not enter the muscle.']]],
    refs: 'Blanco 2011 Anaesthesia 10.1111/j.1365-2044.2011.06838.x; Blanco 2012 Rev Esp Anestesiol Reanim 10.1016/j.redar.2012.07.003',
    src: ['Gerçek kare: Butiulca M ve ark. Medicina (Kaunas) 2025;61(8):1389, Şekil 1. İğne ve LA çizimi temsilîdir.', 'Real frame: Butiulca M et al. Medicina (Kaunas) 2025;61(8):1389, Figure 1. Needle and LA drawing are illustrative.']
  },
  pecs2: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 24 Ara 2026): merkez kayması L,E,D mm ve eksen ölçekleri */
    la3fix: { off: [0.0,-6.0,1.0], fit: [0.1098,0.6561,0.2165] },
    sag: 1, pkg: 'gog', ctx: ['ust'], name: ['PECS II', 'PECS II'], flat: 1,
    title: ['Sanal prob · PECS II (sağ, ön aksiller hat, 4. kosta)', 'Virtual probe · PECS II (right, anterior axillary line, 4th rib)'],
    /* prob ön aksiller hatta 3.–4. kosta, parasagital-oblik; derin plan PMn–SA, yüzeyel plan PMj–PMn (Blanco 2012) */
    up: [-0.5, 0, 0.866], pn: [1, 0, 0], tgt: [-114, -131.4, 1232], tip3: [-114, -131, 1229], la3: { at: [-114, -131.4, 1232], r: [24, 22, 3] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 40, nerve: 'pmi', anchors: [['pmi', [440, 238]], ['pms', [500, 150]]],
    names: { pms: ['PMj', 'PMj'], pmc: ['PMj', 'PMj'], pma: ['PMj', 'PMj'], pmi: ['PMn', 'PMn'], sa: ['SA', 'SA'], r3: ['3. kosta', '3rd rib'], r4: ['4. kosta', '4th rib'], r5: ['5. kosta', '5th rib'], ic: ['İKK', 'ICM'], lat: ['LD', 'LD'], lta: ['LTA', 'LTA'], 'n:ltn': ['LTS', 'LTN'], 'n:lc4': ['LK4', 'LC4'] },
    img: 'usg-pecs2.jpg', size: [628, 520], box: [0, 0, 628, 520], lab: [["m", 500, 150, "PMj", "PMj"], ["m", 440, 238, "PMn", "PMn"], ["m", 60, 355, "SA", "SA"], ["o", 92, 212, "1. plan", "Plane 1"], ["b", 500, 385, "Kosta", "Rib"], ["o", 190, 430, "Plevra", "Pleura"]],
    needle: [[400, 0], [165, 298]], tip: [160, 304], la: { cx: 165, cy: 305, rx: 120, ry: 13, rot: -4 }, art: [],
    /* ikinci enjeksiyon iğne çekilirken yüzeyel plana (PMj–PMn) */
    tip2: [250, 190], la2: { cx: 215, cy: 205, rx: 120, ry: 12, rot: -8 },
    ev: [[0, 3000, ['İğne düzlem içi iki pektoral kası geçip pektoralis minörün altına ilerler.', 'The needle advances in plane through both pectoral muscles to beneath pectoralis minor.']],
      [3000, 5200, ['1. Derin plan: LA PMn ile serratus anterior arasında açılır.', '1. Deep plane: LA opens between PMn and serratus anterior.']],
      [5200, 7800, ['2. İğne çekilir, ucu PMj ile PMn arasına gelir.', '2. The needle is withdrawn to between PMj and PMn.']],
      [7800, 11000, ['3. Yüzeyel plana da LA verilir; iki tabaka laterale, aksillaya doğru yayılır.', '3. LA is also given into the superficial plane; both layers spread laterally towards the axilla.']]],
    refs: 'Blanco 2012 Rev Esp Anestesiol Reanim 10.1016/j.redar.2012.07.003; Blanco 2011 Anaesthesia 10.1111/j.1365-2044.2011.06838.x',
    src: ['Gerçek kare: Sara DL ve ark. Aesthetic Plast Surg 2026;50(13):5127–5134, Şekil 2. İğne ve LA çizimi temsilîdir.', 'Real frame: Sara DL et al. Aesthetic Plast Surg 2026;50(13):5127–5134, Figure 2. Needle and LA drawing are illustrative.']
  },
  tap: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 24 Ara 2026): merkez kayması L,E,D mm ve eksen ölçekleri */
    la3fix: { off: [-2.0,6.0,-4.0], fit: [0.4305,0.4305,0.2165] },
    pkg: 'tap', ctx: ['kos'], name: ['Lateral TAP bloğu', 'Lateral TAP block'], flat: 1,
    title: ['Sanal prob · Lateral TAP bloğu (sağ, midaksiller hat, transvers)', 'Virtual probe · Lateral TAP block (right, mid-axillary line, transverse)'],
    /* prob midaksiller hatta kosta kenarı ile iliak krest arasında transvers; iğne medialden (önden) düzlem içi (Hebbard 2007; Tsai 2017) */
    up: [-0.94, 0, 0.34], pn: [0, 1, 0], tgt: [-104.7, -111, 1000], tip3: [-103.3, -111.6, 1000], la3: { at: [-104.7, -111, 1000], r: [28, 20, 3] },
    tol: { pos: 14, yaw: 20, tilt: 15 }, depth: 40, nerve: 'ta', anchors: [['eo', [470, 158]], ['ta', [470, 390]]],
    names: { eo: ['EO', 'EO'], io: ['İO', 'IO'], ta: ['TA', 'TA'], pso: ['Psoas', 'Psoas'], hip: ['İlium', 'Ilium'], 'n:t10': ['T10', 'T10'], 'n:t11': ['T11', 'T11'], 'n:t12': ['T12', 'T12'], 'n:ih': ['İH', 'IH'] },
    img: 'usg-tap.jpg', size: [564, 534], box: [0, 0, 564, 534], lab: [["m", 470, 158, "EO", "EO"], ["m", 470, 258, "İO", "IO"], ["m", 470, 390, "TA", "TA"], ["o", 56, 510, "Medial", "Medial"], ["o", 506, 510, "Lateral", "Lateral"]],
    needle: [[2, 150], [305, 328]], tip: [312, 334], /* 29 Ara 2026, Sln: "TAP blokta iğneyi 1 mm ilerlet", "1mm daha ilerlet": uç aynı yolda toplam 2 mm (~26 px) ileride, İO ile TA arasındaki parlak fasya çizgisinde, TA'nın yüzeyinde; kasın içine girmez */ la: { cx: 388, cy: 336, rx: 148, ry: 15 }, art: [],
    ev: [[0, 3000, ['İğne medialden düzlem içi, eksternal ve internal obliği geçer.', 'The needle advances in plane from medial through external and internal oblique.']],
      [3000, 5200, ['1. Test dozu: LA internal oblik ile transversus abdominis arasında görünür.', '1. Test dose: LA appears between internal oblique and transversus abdominis.']],
      [5200, 7800, ['2. LA mercek biçiminde açılır, iki kası ayırır.', '2. LA opens as a lens and separates the two muscles.']],
      [7800, 11000, ['3. LA TAP düzleminde yayılır; kas içine ve peritona geçmez.', '3. LA spreads in the TAP plane; it does not enter the muscle or the peritoneum.']]],
    refs: 'Hebbard 2007 Anaesth Intensive Care PMID 18020088; Tsai 2017 Biomed Res Int 10.1155/2017/8284363',
    src: ['Gerçek kare: Tsai HC ve ark. Biomed Res Int 2017;2017:8284363, Şekil 6b. İğne ve LA çizimi temsilîdir.', 'Real frame: Tsai HC et al. Biomed Res Int 2017;2017:8284363, Figure 6b. Needle and LA drawing are illustrative.']
  },
  sap: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 24 Ara 2026): merkez kayması L,E,D mm ve eksen ölçekleri */
    la3fix: { off: [2.0,6.0,4.0], fit: [0.2824,0.2824,0.2165] },
    /* omuz ve kol (29 Ara 2026, Sln: "Serratus anterior atlasına ve prob görüntüsüne omuz kol ekle"): üst ekstremite paketleri 3B'de bütün kaslarla çizilir, kesite ve LA hesabına girmez (show3, tam kas eki); onaylı kare ve kesit değişmez.
       Açılış anatomik pozisyonda (kol yanda); Blok pozisyonu kolu 83° açar (blok sırtüstü, kol abdüksiyonda yapılır), hedef serratus üzerinde sabit kalır (tid) */
    show3: 1, skinMain: 1, ctx: ['ust', 'kol', 'omz'], camR: 0.6,
    hide: ["scap","hum","r1","sm","scl","pmin","pmj","pmk","sub","ssp","isp","trt","tma","tmi","cbm","bks","bkl","trl","trm","trs","brl","brr","sca","scv","bra","bas","dba","ssa","pch","pleura","asc","msc","omo","dsp","dac"],
    abd: { piv: [-164, -79, 1317], deg: 83, w: [-158, -185], gir: [12, 25], gc: [-30, -100], gs: [-100, -150], tid: 'sa', fixPkg: 1, la3fix: { off: [2.0,6.0,4.0], fit: [0.2824,0.2824,0.2165] } }, /* fixPkg: göğüs paketi (kesit, deri, LA) yerinde kalır; yalnız kol, omuz ve tam kas eki döner */
    sag: 1, pkg: 'gog', name: ['Serratus anterior plan bloğu', 'Serratus anterior plane block'], flat: 1,
    title: ['Sanal prob · Serratus anterior plan (sağ, orta aksiller hat, 5. kosta)', 'Virtual probe · Serratus anterior plane (right, mid-axillary line, 5th rib)'],
    /* prob orta aksiller hatta 5. kosta üzerinde sagital (kraniyokaudal); yüzeyel plan LD–SA, derin plan SA–kosta (Blanco 2013; Mayes 2016) */
    up: [-1, 0, 0], pn: [0, 0, 1], tgt: [-143.9, -97.9, 1206], tip3: [-143.9, -97.9, 1206], la3: { at: [-143.9, -97.9, 1206], r: [26, 22, 3] },
    tol: { pos: 14, yaw: 20, tilt: 15 }, depth: 40, nerve: 'sa', anchors: [['sa', [428, 205]], ['lat', [842, 140]]],
    names: { sa: ['SA', 'SA'], lat: ['LD', 'LD'], r4: ['4. kosta', '4th rib'], r5: ['5. kosta', '5th rib'], r6: ['6. kosta', '6th rib'], ic: ['İK', 'ICM'], tda: ['TDA', 'TDA'], 'n:ltn': ['LTS', 'LTN'], 'n:lc5': ['LK5', 'LC5'], 'n:ic5': ['İKS5', 'ICN5'] },
    /* Sln 25 Ara 2026: "Serratus anterior plan bloğu için de başka usg karesi ara": yeni kare Pais 2025 Şekil 1, lineer prob sagital; solda kraniyal, yüzeyde LD, altında SA, derinde 4. ve 5. kosta; gerçek kateter LD–SA arasında */
    img: 'usg-sap2.jpg', size: [907, 477], box: [0, 0, 907, 477], lab: [["m", 842, 140, "LD", "LD"], ["m", 428, 205, "SA", "SA"], ["b", 185, 330, "4. kosta", "4th rib"], ["b", 586, 368, "5. kosta", "5th rib"], ["o", 45, 465, "Kraniyal", "Cranial"], ["o", 862, 465, "Kaudal", "Caudal"]],
    needle: [[0, 96], [425, 146]], tip: [430, 147], la: { cx: 540, cy: 158, rx: 115, ry: 8, rot: 4 }, art: [[558, 130, 12]],
    laIn: [[300, 136], [906, 150], [906, 178], [300, 163]],
    ev: [[0, 3000, ['İğne düzlem içi latissimus dorsiyi geçer.', 'The needle advances in plane through latissimus dorsi.']],
      [3000, 5200, ['1. Test dozu: LA latissimus dorsi ile serratus anterior arasında görünür.', '1. Test dose: LA appears between latissimus dorsi and serratus anterior.']],
      [5200, 7800, ['2. LA iki kas arasındaki planı ayırır.', '2. LA separates the plane between the two muscles.']],
      [7800, 11000, ['3. LA yassı tabaka olarak kraniyal ve kaudale yayılır; kasın içine girmez.', '3. LA spreads cranially and caudally as a flat layer; it does not enter the muscle.']]],
    refs: 'Blanco 2013 Anaesthesia 10.1111/anae.12344; Mayes 2016 Anaesthesia 10.1111/anae.13549',
    src: ['Gerçek kare: Pais JV ve ark. Cureus 2025;17(1):e77332, Şekil 1 (lineer prob, sagital; yazarların etiketleri silindi). İğne ve LA çizimi temsilîdir.', 'Real frame: Pais JV et al. Cureus 2025;17(1):e77332, Figure 1 (linear probe, sagittal; authors\' labels removed). Needle and LA drawing are illustrative.']
  },
  rsb: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 24 Ara 2026): merkez kayması L,E,D mm ve eksen ölçekleri */
    la3fix: { off: [4.0,-3.0,-3.15], fit: [0.2800,0.2247,0.1969] }, /* 29 Ara 2026: kılıf içinde daraltıldı (Sln); rektusun iki kenarına ~10 mm pay, LA rektusun arka yüzünde */
    pkg: 'kar', name: ['Rektus kılıf bloğu', 'Rectus sheath block'], flat: 1,
    title: ['Sanal prob · Rektus kılıf bloğu (sağ, göbek üstü, transvers)', 'Virtual probe · Rectus sheath block (right, above the umbilicus, transverse)'],
    /* prob göbek üstünde rektusun lateral kenarına transvers; LA rektus ile arka kılıf arasına (Willschke 2006; Dolan 2009) */
    up: [0, 0, 1], pn: [0, 1, 0], tgt: [-38.7, -186.8, 992], tip3: [-38.7, -186.8, 992], la3: { at: [-38.7, -186.8, 992], r: [30, 22, 3] },
    tol: { pos: 14, yaw: 20, tilt: 15 }, depth: 40, nerve: 'prs', anchors: [['ra', [190, 125]], ['prs', [335, 322]]],
    names: { ra: ['RA', 'RA'], prs: ['Arka kılıf', 'Post. sheath'], alba: ['Linea alba', 'Linea alba'], eo: ['EO', 'EO'], io: ['İO', 'IO'], ta: ['TA', 'TA'], iea: ['EA', 'EA'], 'n:t9': ['T9', 'T9'], 'n:t10': ['T10', 'T10'] },
    img: 'usg-rsb.jpg', size: [650, 388], box: [0, 0, 650, 388], lab: [["m", 190, 125, "RA", "RA"], ["o", 335, 322, "Arka kılıf", "Post. sheath"], ["o", 45, 366, "Lateral", "Lateral"], ["o", 605, 366, "Medial", "Medial"]],
    needle: [[600, 80], [232, 208]], tip: [226, 211], la: { cx: 268, cy: 254, rx: 175, ry: 40, rot: 6 },
    /* Sln 29 Ara 2026: "rektus kılıfta lokal anestezik kılıf dışına yayılıyor biraz daralt": LA karedeki gerçek cebin içinde, rektusun arka yüzü ile posterior kılıf arasında kalır (laIn); kılıfın derinine, rektus kasına ve medialdeki epigastrik damara geçmez */
    laIn: [[45, 206], [120, 201], [200, 206], [300, 213], [400, 223], [470, 233], [498, 252], [472, 288], [400, 300], [300, 306], [200, 303], [120, 293], [62, 270], [42, 240]],
    /* LA karedeki gerçek koyu cebe oturtuldu (x 50–480); medialde rektusun arkasındaki küçük koyu oval epigastrik damar olabilir, LA içine girmez */
    art: [[554, 262, 14]],
    ev: [[0, 3000, ['İğne medialden düzlem içi rektus abdominisi geçer.', 'The needle advances in plane from medial through rectus abdominis.']],
      [3000, 5200, ['1. Test dozu: LA rektus ile arka kılıf arasında görünür.', '1. Test dose: LA appears between rectus abdominis and the posterior sheath.']],
      [5200, 7800, ['2. LA kası arka kılıftan ayırır.', '2. LA separates the muscle from the posterior sheath.']],
      [7800, 11000, ['3. LA kılıf içinde mekik biçiminde yayılır; kasın içine ve periton altına girmez.', '3. LA spreads in a spindle shape within the sheath; it does not enter the muscle or go beneath the peritoneum.']]],
    refs: 'Willschke 2006 Br J Anaesth 10.1093/bja/ael143; Dolan 2009 Reg Anesth Pain Med 10.1097/AAP.0b013e31819a3f67',
    src: ['Gerçek kare: Ono S ve ark. Cureus 2026;18(10):e118811, Şekil 1A. Görüntü enjeksiyon sırasında alınmıştır; iğne ve LA çizimi temsilîdir.', 'Real frame: Ono S et al. Cureus 2026;18(10):e118811, Figure 1A. The image was taken during injection; needle and LA drawing are illustrative.']
  },
  lfcn: {
    pkg: 'ing', ctx: ['pel'], skinAdd: 7, name: ['Lateral femoral kutanöz sinir bloğu', 'Lateral femoral cutaneous nerve block'],
    title: ['Sanal prob · LFKS bloğu (sağ, SİAS altında enine)', 'Virtual probe · LFCN block (right, transverse below the ASIS)'],
    /* prob SİAS'ın hemen altında ve 1–2 cm medialinde enine; sinir TFL ile sartorius arasındaki yağlı tünelde; iğne lateralden mediale düzlem içi (Hurdle 2007; Hara 2011) */
    up: [-0.3, 0, 0.95], pn: [0, 1, 0], tgt: [-127, -141.5, 847], tip3: [-130.5, -142.5, 848.5], la3: { at: [-127, -141.5, 847], r: [7, 15, 3.8] }, la3fix: { off: [0, 0, 0], fit: [1, 1, 1] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 35, nerve: 'n:lfcn', anchors: [['srt', [565, 195]], ['tfl', [110, 275]]],
    names: { tfl: ['TFL', 'TFL'], srt: ['Sartorius', 'Sartorius'], rf: ['RF', 'RF'], ili: ['İliopsoas', 'Iliopsoas'], hip: ['İlium', 'Ilium'], fa: ['FA', 'FA'], fv: ['FV', 'FV'], 'n:lfcn': ['LFKS', 'LFCN'], 'n:fn': ['FS', 'FN'] },
    img: 'usg-lfcn.jpg', size: [634, 506], box: [0, 0, 634, 506], lab: [["m", 110, 275, "TFL", "TFL"], ["m", 565, 195, "Sartorius", "Sartorius"], ["m", 430, 350, "RF", "RF"], ["n", 458, 152, "LFKS", "LFCN"], ["o", 48, 18, "Lateral", "Lateral"], ["o", 586, 18, "Medial", "Medial"]],
    needle: [[0, 72], [362, 146]], tip: [368, 148], la: { cx: 400, cy: 154, rx: 70, ry: 16, rot: 0 }, art: [],
    ev: [[0, 3000, ['İğne lateralden düzlem içi, fasya lataya doğru ilerler.', 'The needle advances in plane from lateral towards the fascia lata.']],
      [3000, 5200, ['1. Test dozu: LA TFL ile sartorius arasındaki yağlı tünelde görünür.', '1. Test dose: LA appears in the fatty tunnel between TFL and sartorius.']],
      [5200, 7800, ['2. LA fasya latanın iki katı arasında açılır.', '2. LA opens between the two layers of the fascia lata.']],
      [7800, 11000, ['3. LA LFKS\'yi sarar; kasların içine girmez.', '3. LA surrounds the LFCN; it does not enter the muscles.']]],
    refs: 'Hurdle 2007 Arch Phys Med Rehabil 10.1016/j.apmr.2007.07.013; Hara 2011 Anaesth Intensive Care 10.1177/0310057X1103900111',
    src: ['Gerçek kare: Zhu J ve ark. BMC Musculoskelet Disord 2012;13:227, Şekil 2. İğne ve LA çizimi temsilîdir.', 'Real frame: Zhu J et al. BMC Musculoskelet Disord 2012;13:227, Figure 2. Needle and LA drawing are illustrative.']
  },
  ftb: {
    pkg: 'acb', name: ['Femoral üçgen bloğu', 'Femoral triangle block'],
    title: ['Sanal prob · Femoral üçgen bloğu (sağ uyluk, enine)', 'Virtual probe · Femoral triangle block (right thigh, transverse)'],
    /* prob uyluk ortasında, femoral üçgen apeksinin hemen proksimalinde (sartorius FA'yı örtmeye başlarken) enine; hedef FA'nın lateralinde, sartoriusun derini; sartorius altında FA ve lateralinde safen sinir; iğne anterolateralden düzlem içi (Wong 2017; Song 2020) */
    up: [0.5, 0, 0.87], pn: [0, 1, 0], tgt: [-49.7, -119.4, 567], tip3: [-50.5, -120, 567], la3: { at: [-49.7, -119.4, 567], r: [3.5, 18, 3] }, la3fix: { off: [-2, 6, 0], fit: [0.5220, 1.0000, 0.3206] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 40, nerve: 'n:sn', anchors: [['srt', [190, 305]], ['fa', [171, 445]]],
    names: { srt: ['Sartorius', 'Sartorius'], fa: ['FA', 'FA'], fv: ['FV', 'FV'], vm: ['VM', 'VM'], al: ['AL', 'AL'], am: ['AM', 'AM'], rf: ['RF', 'RF'], gr: ['Grasilis', 'Gracilis'], fem: ['Femur', 'Femur'], 'n:sn': ['SS', 'SN'], 'n:nvm': ['VMS', 'NVM'] },
    img: 'usg-ftb.jpg', size: [558, 666], box: [0, 0, 558, 666], lab: [["m", 190, 305, "Sartorius", "Sartorius"], ["v", 171, 445, "FA", "FA"], ["n", 42, 442, "SS", "SN"], ["m", 400, 430, "AL", "AL"], ["m", 48, 600, "VM", "VM"], ["o", 80, 22, "Anterolateral", "Anterolateral"], ["o", 472, 22, "Posteromedial", "Posteromedial"]],
    needle: [[0, 296], [34, 412]], tip: [36, 418], la: { cx: 66, cy: 432, rx: 62, ry: 24, rot: 0 }, 
    /* FA lümeni karede ölçüldü (~52 px); LA arterin lateralinde, safen sinir çevresinde */
    art: [[178, 448, 52]],
    ev: [[0, 3000, ['İğne anterolateralden düzlem içi sartoriusun altına ilerler.', 'The needle advances in plane from anterolateral to beneath sartorius.']],
      [3000, 5200, ['1. Test dozu: LA arterin lateralinde, safen sinirin çevresinde görünür.', '1. Test dose: LA appears lateral to the artery, around the saphenous nerve.']],
      [5200, 7800, ['2. LA sartorius ile vastus medialis arasında açılır.', '2. LA opens between sartorius and vastus medialis.']],
      [7800, 11000, ['3. LA safen siniri sarar; arter ve ven lümenine ve kasa girmez.', '3. LA surrounds the saphenous nerve; it does not enter the artery, vein or muscle.']]],
    refs: 'Wong 2017 Reg Anesth Pain Med 10.1097/AAP.0000000000000539; Song 2020 J Anesth 10.1007/s00540-020-02813-8',
    src: ['Gerçek kare: Sonawane K ve ark. Cureus 2022;14(2):e21953, Şekil 9A. İğne ve LA çizimi temsilîdir.', 'Real frame: Sonawane K et al. Cureus 2022;14(2):e21953, Figure 9A. Needle and LA drawing are illustrative.']
  },
  ipack: {
    pkg: 'diz', name: ['iPACK bloğu', 'iPACK block'],
    title: ['Sanal prob · iPACK bloğu (sağ diz arkası, enine)', 'Virtual probe · iPACK block (back of the right knee, transverse)'],
    /* prob diz arkasında, femur kondillerinin hemen üstünde enine (distal teknik); hedef popliteal arter ile femur arka yüzü arası (Tran 2019; Govender-Davies 2024) */
    up: [0, 0, -1], pn: [0, 1, 0], tgt: [-72, -76, 435], tip3: [-75, -76, 435], la3: { at: [-72, -76, 435], r: [17, 12, 3.6] }, la3fix: { off: [-10, 6, 4], fit: [0.4783, 0.4783, 0.1804] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 50, nerve: 'pa', anchors: [['pa', [335, 466]], ['fem', [80, 690]]],
    names: { pa: ['PA', 'PA'], pv: ['PV', 'PV'], fem: ['Femur', 'Femur'], smb: ['SM', 'SM'], st: ['ST', 'ST'], gm: ['GM', 'GM'], gl: ['GL', 'GL'], bfl: ['BF', 'BF'], bfs: ['BF', 'BF'], smg: ['SMGA', 'SMGA'], 'n:tib': ['Tibial s.', 'Tibial n.'], 'n:cpn': ['OPS', 'CPN'] },
    img: 'usg-ipack.jpg', size: [641, 756], box: [0, 0, 641, 756], lab: [["v", 335, 466, "PA", "PA"], ["v", 434, 606, "PV", "PV"], ["b", 80, 690, "Femur", "Femur"], ["o", 50, 26, "Lateral", "Lateral"], ["o", 592, 26, "Medial", "Medial"]],
    needle: [[0, 238], [258, 470]], tip: [262, 474], la: { cx: 250, cy: 530, rx: 85, ry: 22, rot: 35 }, 
    /* PA (~45 px) ve derindeki geniş PV (yazarların etiketi) lümenleri; LA ikisine de girmez */
    art: [[325, 468, 45], [420, 606, 48], [500, 612, 48]],
    ev: [[0, 3000, ['İğne düzlem içi, popliteal arterin derinine ilerler.', 'The needle advances in plane deep to the popliteal artery.']],
      [3000, 5200, ['1. Test dozu: LA arter ile femur arasında görünür.', '1. Test dose: LA appears between the artery and the femur.']],
      [5200, 7800, ['2. LA arka kapsül boyunca açılır.', '2. LA opens along the posterior capsule.']],
      [7800, 11000, ['3. LA arter ile kapsül arasını doldurur; arter ve ven lümenine girmez.', '3. LA fills the space between artery and capsule; it does not enter the artery or vein lumen.']]],
    refs: 'Tran 2019 Reg Anesth Pain Med 10.1136/rapm-2018-100355; Govender-Davies 2024 Anat Cell Biol 10.5115/acb.23.274',
    src: ['Gerçek kare: Isik R ve ark. J Clin Med 2026;15(16):6410, Şekil 2b. Görüntüde iğne ve LA görünür; çizim temsilîdir.', 'Real frame: Isik R et al. J Clin Med 2026;15(16):6410, Figure 2b. Needle and LA are visible in the image; the drawing is illustrative.']
  },
  acb: {
    pkg: 'acb', name: ['Adduktör kanal bloğu', 'Adductor canal block'],
    title: ['Sanal prob · Adduktör kanal bloğu (sağ uyluk, proksimal adduktör kanal, enine)', 'Virtual probe · Adductor canal block (right thigh, proximal adductor canal, transverse)'],
    /* prob proksimal adduktör kanalda (femoral üçgen apeksinin hemen distali, Sln: "Prob yerini de daha yukarı al"), sartorius FA'yı örttüğü düzeyde enine; LA vastoadduktör membranın altında, FA'nın lateralinde safen sinir çevresinde; iğne anterolateralden (Manickam 2009; Jæger 2013; Sonawane 2022 Hi-PAC) */
    up: [0.5, 0, 0.87], pn: [0, 1, 0], tgt: [-50, -119, 550], tip3: [-51, -120, 550], la3: { at: [-50, -119, 550], r: [3.5, 18, 3] }, la3fix: { off: [2, -3, -4], fit: [1.0, 0.3771, 0.2316] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 45, nerve: 'n:sn', anchors: [['srt', [252, 334]], ['fa', [192, 505]]],
    names: { srt: ['Sartorius', 'Sartorius'], fa: ['FA', 'FA'], fv: ['FV', 'FV'], vm: ['VM', 'VM'], al: ['AL', 'AL'], am: ['AM', 'AM'], gr: ['Grasilis', 'Gracilis'], fem: ['Femur', 'Femur'], 'n:sn': ['SS', 'SN'], 'n:nvm': ['VMS', 'NVM'] },
    img: 'usg-acb3.jpg', size: [615, 695], box: [0, 0, 615, 695], lab: [["m", 252, 334, "Sartorius", "Sartorius"], ["v", 192, 505, "FA", "FA"], ["n", 56, 454, "SS", "SN"], ["m", 317, 526, "ALK", "ALM"], ["m", 502, 588, "AMK", "AMM"], ["m", 44, 560, "VMK", "VMM"], ["o", 80, 22, "Anterolateral", "Anterolateral"], ["o", 535, 22, "Posteromedial", "Posteromedial"]],
    needle: [[0, 318], [110, 454]], tip: [114, 458], la: { cx: 100, cy: 462, rx: 45, ry: 14, rot: 0 },
    /* FA lümeni karede ölçüldü (yaklaşık 124x88 px elips, iki daireyle); bu karede ven görünmüyor (Sln: "Ven değil sadece arterin ve sinirlerin göründüğü usg bul") */
    art: [[165, 505, 44], [220, 505, 44]],
    ev: [[0, 3000, ['İğne anterolateralden düzlem içi, vastus medialis üzerinden sartoriusun altına ilerler.', 'The needle advances in plane from anterolateral, over vastus medialis to beneath sartorius.']],
      [3000, 5200, ['1. Test dozu: LA arterin lateralinde, sartoriusun altında görünür.', '1. Test dose: LA appears lateral to the artery, beneath sartorius.']],
      [5200, 7800, ['2. LA kanal boyunca safen siniri kaldırır.', '2. LA lifts the saphenous nerve along the canal.']],
      [7800, 11000, ['3. LA safen siniri sarar; arter ve ven lümenine ve kasa girmez.', '3. LA surrounds the saphenous nerve; it does not enter the artery, vein or muscle.']]],
    refs: 'Manickam 2009 Reg Anesth Pain Med 10.1097/aap.0b013e3181bfbf84; Jæger 2013 Reg Anesth Pain Med 10.1097/AAP.0000000000000015',
    src: ['Gerçek kare: Sonawane K ve ark. Cureus 2022;14(2):e21953, Şekil 9C (adduktör kanal; yalnız femoral arter ve safen sinir seçilir, ven görünmez; etiketsiz panel, etiketler eş panelden aktarıldı). İğne ve LA çizimi temsilîdir.', 'Real frame: Sonawane K et al. Cureus 2022;14(2):e21953, Figure 9C (adductor canal; only the femoral artery and saphenous nerve are seen, no vein; unlabelled panel, labels transferred from its twin). Needle and LA drawing are illustrative.']
  },
  pop: {
    pkg: 'diz', name: ['Popliteal siyatik blok', 'Popliteal sciatic block'],
    title: ['Sanal prob · Popliteal siyatik blok (sağ, bifurkasyon düzeyi, enine)', 'Virtual probe · Popliteal sciatic block (right, bifurcation level, transverse)'],
    /* prob popliteal kırışığın 5–10 cm üstünde enine; iğne lateralden biseps femoris içinden; uç ortak paranöral kılıfın içinde, tibial ve ortak peroneal sinirin arasında (29 Ara 2026, Sln: "İğne yolunu kontrol et. Sinirlerin arasında kılıfın içine girmeli"; Tran 2013: kılıf içinde iki dal arası; Perlas 2013). İğne ortak peroneal sinirin üstünden geçer, sinire girmez.
       Modelde bifurkasyon prob düzleminin 15 mm proksimaline alındı: düzlemde iki dal ayrık (gerçek karedeki gibi), uç aradaki boşlukta */
    /* modelde siyatik sinir yolu biseps femoris içinden geçiyordu; bu blokta BF ile SM arasındaki yağ aralığına (4,8 mm medial, 3,2 mm derin) kaydırıldı, dallar dize doğru eski yoluna döner */
    nerves: [['sci', 2.6, [[-66.2, -51.2, 610.0], [-67.2, -53.2, 560.0], [-68.7, -55.7, 525.0], [-70.2, -57.5, 495.0]]], ['tib', 2.0, [[-70.2, -57.5, 495.0], [-69.6, -58.4, 480.0], [-71.5, -58.0, 450.0], [-77.1, -52.9, 415.0], [-78.1, -47.3, 385.0], [-77.0, -42.6, 350.0], [-76.0, -44.0, 310.0]]], ['cpn', 1.6, [[-70.2, -57.5, 495.0], [-75.0, -57.3, 480.0], [-80.2, -55.6, 455.0], [-92.1, -51.9, 425.0], [-101.1, -50.3, 395.0], [-110.0, -53.6, 368.0], [-116.0, -61.0, 345.0]]]],
    up: [0, 0, -1], pn: [0, 1, 0], tgt: [-70.2, -58.2, 480], tip3: [-73.4, -52.8, 480], nIn3: [-9.85, 2], la3: { at: [-72.3, -57.9, 480], r: [6, 16, 5] }, la3fix: { off: [-2.0, 0.0, 4.0], fit: [0.5314, 0.5314, 0.1299] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 45, nerve: 'n:sci', anchors: [['n:cpn', [300, 432]], ['n:tib', [560, 448]]],
    names: { bfl: ['BF', 'BF'], bfs: ['BF', 'BF'], st: ['ST', 'ST'], smb: ['SM', 'SM'], fem: ['Femur', 'Femur'], pa: ['PA', 'PA'], pv: ['PV', 'PV'], gm: ['GM', 'GM'], gl: ['GL', 'GL'], 'n:sci': ['Siyatik', 'Sciatic'], 'n:tib': ['Tibial s.', 'Tibial n.'], 'n:cpn': ['OPS', 'CPN'] },
    img: 'usg-pop2.jpg', size: [892, 756], box: [0, 0, 892, 756], lab: [["n", 300, 432, "OPS", "CPN"], ["n", 560, 448, "TS", "TN"], ["v", 665, 590, "PA", "PA"], ["o", 60, 30, "Lateral", "Lateral"], ["o", 830, 30, "Medial", "Medial"]],
    needle: [[330, 0], [415, 373]], tip: [416, 378], /* 29 Ara 2026, Sln: "1mm iğneyi ilerlet": uç aynı dik yolda 1 mm (~12 px) ileride, boşluk merkezinden 5 mm geride */ /* 29 Ara 2026, Sln: "İğne sinirin içinden geçerek ortaya geliyor öyle olmamalı. İğne direkt ortadan girsin be 3 mm daha geri alalım.": iğne dik açıyla doğrudan iki sinirin arasındaki boşluğa iner, ortak peroneal sinirin üstünden geçmez; uç boşluğun merkezinden (~430,440) iğne yolu boyunca 6 mm (3 + 3 mm; ~12,6 px/mm) geride, kılıfın yüzeyel duvarında */ la: { cx: 415, cy: 428, rx: 172, ry: 100, rot: 0 },
    /* PA lümeni (~68 px) ve nerve medialindeki koyu alan (olası PV, ~40 px) dışlanır */
    art: [[665, 590, 68], [690, 372, 40]],
    ev: [[0, 3000, ['İğne lateralden düzlem içi, biseps femoris içinden ve ortak peroneal sinirin üstünden geçerek kılıfa girer.', 'The needle advances in plane from lateral, through biceps femoris and over the common peroneal nerve, into the sheath.']],
      [3000, 5200, ['1. Uç iki sinirin arasında; test dozu ortak paranöral kılıfın içinde görünür.', '1. The tip lies between the two nerves; the test dose appears inside the common paraneural sheath.']],
      [5200, 7800, ['2. LA kılıf içinde tibial ve ortak peroneal siniri ayırır.', '2. LA separates the tibial and common peroneal nerves inside the sheath.']],
      [7800, 11000, ['3. LA iki siniri birlikte sarar; kaslara ve damarlara girmez.', '3. LA surrounds both nerves; it does not enter the muscles or vessels.']]],
    refs: 'Tran 2013 Anesth Analg 10.1213/ANE.0b013e31828a73be; Perlas 2013 Reg Anesth Pain Med 10.1097/AAP.0b013e31828db12f; Karmakar 2021 Reg Anesth Pain Med 10.1136/rapm-2020-101709',
    src: ['Gerçek kare: Pascarella G ve ark. J Clin Med 2025;14(17):6301, Şekil 2 (CC BY 4.0); USG paneli kırpıldı, yazar etiketleri silindi. İğne ve LA çizimi temsilîdir.', 'Real frame: Pascarella G et al. J Clin Med 2025;14(17):6301, Figure 2 (CC BY 4.0); ultrasound panel cropped and author labels removed. Needle and LA drawing are illustrative.']
  },
  fib: {
    pkg: 'ing', ctx: ['pel', 'acb'], name: ['Fasya iliaka bloğu (infrainguinal)', 'Fascia iliaca block (infrainguinal)'],
    title: ['Sanal prob · Fasya iliaka bloğu (sağ, inguinal ligamentin altında enine)', 'Virtual probe · Fascia iliaca block (right, transverse below the inguinal ligament)'],
    /* prob inguinal ligamentin hemen altında enine; iğne lateral üçte birden, fasya iliakanın altına, iliakus üzerine; femoral sinire doğrudan gidilmez (Dolan 2008; Vermeylen 2019) */
    up: [0, 0, 1], pn: [0, 1, 0], dedupe: [['eia', 'fa'], ['eiv', 'fv']], tgt: [-96, -117, 800], tip3: [-97, -117, 800], la3: { at: [-90, -117, 803], r: [20, 18, 2.5] }, la3fix: { off: [10, -6, -4], fit: [0.4783, 0.4783, 0.2597] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 40, fi: 1, nerve: 'n:fn', anchors: [['n:fn', [196, 150]], ['fa', [330, 190]]],
    img: 'usg-fnb.jpg', size: [505, 490], box: [0, 0, 505, 490],
    lab: [['n', 196, 150, 'FS', 'FN'], ['v', 330, 190, 'FA', 'FA'], ['ve', 455, 205, 'FV', 'FV'], ['m', 150, 365, 'İliopsoas', 'Iliopsoas'], ['o', 56, 466, 'Lateral', 'Lateral'], ['o', 450, 466, 'Medial', 'Medial']],
    needle: [[0, 92], [116, 134]], tip: [120, 136], la: { cx: 150, cy: 140, rx: 100, ry: 14, rot: 14 },
    /* femoral sinir bloğundaki fasya iliaka kompartmanı (gerçek karedeki parlak bandın altı) */
    laIn: [[60, 98], [140, 126], [196, 134], [250, 168], [262, 190], [262, 250], [200, 210], [140, 162], [60, 114]],
    art: [[332, 183, 56], [440, 205, 52]],
    ev: [[0, 3000, ['İğne lateral üçte birden düzlem içi ilerler; fasya lata ve fasya iliaka geçilir.', 'The needle advances in plane from the lateral third, through fascia lata and fascia iliaca.']],
      [3000, 5200, ['1. Test dozu: LA fasya iliakanın altında, iliakus üzerinde görünür.', '1. Test dose: LA appears under the fascia iliaca, on iliacus.']],
      [5200, 7800, ['2. LA fasya iliaka ile iliakus arasında mediale doğru açılır.', '2. LA opens medially between fascia iliaca and iliacus.']],
      [7800, 11000, ['3. LA femoral sinire ulaşır, arterin lateralinde kalır; kasa ve damara girmez.', '3. LA reaches the femoral nerve and stays lateral to the artery; it does not enter muscle or vessels.']]],
    refs: 'Dolan 2008 Reg Anesth Pain Med 10.1016/j.rapm.2008.03.008; Vermeylen 2019 Reg Anesth Pain Med 10.1136/rapm-2018-100092',
    src: ['Gerçek kare: Sonawane K ve ark. Cureus 2022;14(2):e21953, Şekil 5A (femoral sinir bloğuyla aynı kesit). İğne ve LA çizimi temsilîdir.', 'Real frame: Sonawane K et al. Cureus 2022;14(2):e21953, Figure 5A (same section as the femoral nerve block). Needle and LA drawing are illustrative.']
  },
  mtapa: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 24 Ara 2026): merkez kayması L,E,D mm ve eksen ölçekleri */
    la3fix: { off: [5.0,3.0,0.0], fit: [0.2824,0.2824,0.2165] },
    sag: 1, pkg: 'kos', ctx: ['tap'], name: ['M-TAPA', 'M-TAPA'], flat: 1, laShiftMax: 5, laBoneLim: 2.2, laNoCranial: 1,
    title: ['Sanal prob · M-TAPA (sağ, midklaviküler hatta kosta kenarında sagital)', 'Virtual probe · M-TAPA (right, sagittal on the costal margin at the midclavicular line)'],
    /* prob midklaviküler hatta kosta kenarında sagital, kıkırdağın alt yüzünü görecek şekilde derine açılı; iğne kaudalden kraniyale düzlem içi; LA kıkırdağın alt yüzü ile TA arasına.
       Midklaviküler hat: NCT06078475 protokolü ("midklaviküler hattın kostokondral açıdaki kostal kıkırdakla kesiştiği yer") ve Sln (24 Ara 2026: "Prob çok lateral de kalıyor. Midklavikular hatta olmalı").
       Modelde (BodyParts3D) 10. kıkırdak yalnız midklaviküler hattın 26–46 mm lateralinde; midklaviküler hatta kosta kenarını 8. (ve 7.) kıkırdak yapar. Hedef bu kıkırdağın inferomedial yüzü ile TA arası (Bilge 2022; Ökmen 2025). */
    up: [-0.34, 0, 0.94], pn: [1, 0, 0], hide: ['rau'], tgt: [-82.5, -188.0, 1100.5], tip3: [-82.5, -188.0, 1095.5], la3: { at: [-82.5, -188.0, 1100.5], r: [22, 14, 3] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 35, nerve: 'ta', anchors: [['c8', [225, 205]], ['ta', [520, 292]]],
    names: { c10: ['10. KK', '10th CC'], c9: ['9. KK', '9th CC'], c8: ['8. KK', '8th CC'], c7: ['7. KK', '7th CC'], 'n:ic7': ['T7', 'T7'], eo: ['EO', 'EO'], io: ['İO', 'IO'], ta: ['TA', 'TA'], ra: ['RA', 'RA'], r10: ['10. kosta', '10th rib'], 'n:ic8': ['T8', 'T8'], 'n:ic9': ['T9', 'T9'], 'n:ic10': ['T10', 'T10'] },
    img: 'usg-mtapa.jpg', size: [673, 410], box: [0, 0, 673, 410], lab: [["b", 225, 205, "10. KK", "10th CC"], ["m", 610, 172, "EO", "EO"], ["m", 560, 224, "İO", "IO"], ["m", 520, 292, "TA", "TA"], ["o", 48, 388, "Kranial", "Cranial"], ["o", 622, 388, "Kaudal", "Caudal"]],
    /* 24 Ara 2026 (Sln: "10.KK a lokal anestezik hiç yayılmamalı iğneyi biraz geri al"): iğne ~30 px geri alındı; LA kıkırdağın kaudal kenarından (alt-kaudal köşe x ≈ 330) en az 15 px kaudalde başlar, kıkırdağın altına ve üstüne yayılmaz */
    /* Sln 28 Ara 2026: "M tapa iğnesi, iğne ucu 5mm sağa kaymalı": uç 5 mm kaudale (görüntüde sağa, ~59 px; derinlik 35 mm = 410 px) */
    needle: [[620, 0], [395, 259]], tip: [398, 262], la: { cx: 412, cy: 281, rx: 72, ry: 11, rot: -3 }, art: [],
    laIn: [[345, 262], [452, 254], [456, 297], [345, 302]],
    ev: [[0, 3000, ['İğne kaudalden kraniyale düzlem içi, karın kaslarını eğik geçer.', 'The needle advances in plane from caudal to cranial, crossing the abdominal muscles obliquely.']],
      [3000, 5200, ['1. Uç kıkırdağın kaudal kenarının hemen kaudalinde, TA üzerinde; LA burada görünür, kıkırdağa yayılmaz.', '1. The tip lies just caudal to the lower edge of the cartilage, on TA; LA appears here and does not spread onto the cartilage.']],
      [5200, 7800, ['2. LA TA\'nın üzerinde açılır.', '2. LA opens over TA.']],
      [7800, 11000, ['3. LA kosta kenarı boyunca yayılır; TA\'nın derinine (peritona) geçmez.', '3. LA spreads along the costal margin; it does not pass deep to TA (peritoneum).']]],
    refs: 'Tulgar 2019 J Clin Anesth 10.1016/j.jclinane.2019.01.003; Bilge 2022 BMC Anesthesiol 10.1186/s12871-022-01866-4; Ökmen 2025 Korean J Anesthesiol 10.4097/kja.24563; NCT06078475 (midklaviküler hat)',
    src: ['Gerçek kare: Baytar Ç ve ark. Obes Surg 2025;35(7):2461–2470, Şekil 1. İğne ve LA çizimi temsilîdir.', 'Real frame: Baytar Ç et al. Obes Surg 2025;35(7):2461–2470, Figure 1. Needle and LA drawing are illustrative.']
  },
  esp: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 25 Ara 2026) */
    la3fix: { off: [5.0,6.0,4.0], fit: [0.4305,0.4305,0.2165] },
    sag: 1, pkg: 'esp', ctx: ['pvb', 'ust', 'gog'], /* Sln 25 Ara 2026: "Esp de daha geniş anatomi görülmeli": skapula, latissimus ve göğüs duvarı komşu paketlerden */ name: ['Erektör spina plan bloğu', 'Erector spinae plane block'],
    title: ['Sanal prob · ESP bloğu (sağ, T5, parasagital)', 'Virtual probe · ESP block (right, T5, parasagittal)'],
    /* hasta yüzüstü; lineer prob orta hattın ~3 cm lateralinde parasagital, T5 transvers çıkıntı (TÇ) ucu; iğne kranialden kaudale düzlem içi, trapez–RMj–ESK'yi geçip TÇ'nin arka yüzüne; LA ESK ile TÇ arasında kraniokaudal (Forero 2016; Ivanusic 2018) */
    up: [0, 0, -1], pn: [1, 0, 0], tgt: [-35.5, -16, 1279], tip3: [-35.5, -16, 1281], la3: { at: [-35.5, -16, 1279], r: [20, 8, 3] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 55, nerve: 'lng', anchors: [['t5', [545, 470]], ['trp', [402, 206]]],
    names: { t4: ['T4', 'T4'], t5: ['T5 TÇ', 'T5 TP'], t6: ['T6', 'T6'], lng: ['ESK', 'ESM'], ilc: ['İliokostalis', 'Iliocostalis'], spn: ['Spinalis', 'Spinalis'], ssp: ['Semispinalis', 'Semispinalis'], rhm: ['RMj', 'RMj'], trp: ['Trapez', 'Trapezius'], r5: ['5. kosta', '5th rib'], r6: ['6. kosta', '6th rib'], pleura: ['Plevra', 'Pleura'], 'n:dFJ3169': ['Dorsal dal', 'Dorsal ramus'], 'n:vFJ3169': ['İnterkostal sinir', 'Intercostal nerve'] },
    img: 'usg-esp2.jpg', size: [907, 777], box: [0, 0, 907, 777], lab: [["m", 402, 206, "Trapez", "Trapezius"], ["m", 483, 305, "RMj", "RMj"], ["m", 600, 362, "ESK", "ESM"], ["b", 545, 520, "TÇ", "TP"], ["o", 748, 632, "Plevra", "Pleura"], ["o", 60, 752, "Kranial", "Cranial"], ["o", 840, 752, "Kaudal", "Caudal"]],
    needle: [[0, 150], [524, 426]], tip: [530, 430], la: { cx: 575, cy: 424, rx: 110, ry: 11, rot: -7 }, art: [],
    ev: [[0, 3000, ['İğne kranialden kaudale düzlem içi; trapez, RMj ve ESK\'yi geçer.', 'The needle advances in plane from cranial to caudal through trapezius, RMj and ESM.']],
      [3000, 5200, ['1. Uç TÇ\'nin arka yüzünde, ESK\'nin derininde; LA burada görünür.', '1. The tip rests on the back of the TP, deep to ESM; LA appears here.']],
      [5200, 7800, ['2. LA ESK\'yi TÇ\'den kaldırır.', '2. LA lifts ESM off the TP.']],
      [7800, 11000, ['3. LA kraniokaudal yayılır; kasa ve plevraya girmez.', '3. LA spreads craniocaudally; it does not enter the muscle or the pleura.']]],
    refs: 'Forero 2016 Reg Anesth Pain Med 10.1097/AAP.0000000000000451; Ivanusic 2018 Reg Anesth Pain Med 10.1097/AAP.0000000000000789',
    src: ['Gerçek kare: De Haan JB ve ark. Cureus 2019;11(11):e6237, Şekil 1 (T4 parasagital; yazarların etiketleri kaldırıldı). İğne ve LA çizimi temsilîdir.', 'Real frame: De Haan JB et al. Cureus 2019;11(11):e6237, Figure 1 (T4 parasagittal; authors\' labels removed). Needle and LA drawing are illustrative.']
  },
  pvb: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 25 Ara 2026) */
    la3fix: { off: [0.0,-6.0,-4.0], fit: [0.4783,0.4783,0.1623] },
    pkg: 'pvb', ctx: ['esp', 'ust', 'gog'], name: ['Torasik paravertebral blok', 'Thoracic paravertebral block'],
    title: ['Sanal prob · Torasik paravertebral blok (sağ, T5–T6, transvers)', 'Virtual probe · Thoracic paravertebral block (right, T5–T6, transverse)'],
    /* hasta yüzüstü/oturur; lineer prob T5–T6 aralığında transvers (interkostal aralığa paralel), TÇ ucu ve plevra birlikte; iğne lateralden mediale düzlem içi, superior kostotransvers bağın altından boşluğun tepesine; LA plevrayı aşağı iter (Karmakar 2001; Krediet 2015) */
    up: [0, 0, -1], pn: [0, 1, 0], tgt: [-39, -31, 1276], tip3: [-41, -30.5, 1276], la3: { at: [-39, -31, 1276], r: [10, 8, 4] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 70, nerve: 'pleura', anchors: [['t5', [165, 345]], ['pleura', [440, 330]]],
    names: { t4: ['T4', 'T4'], t5: ['T5 TÇ', 'T5 TP'], t6: ['T6 TÇ', 'T6 TP'], lng: ['ESK', 'ESM'], ilc: ['İliokostalis', 'Iliocostalis'], spn: ['Spinalis', 'Spinalis'], ssp: ['Semispinalis', 'Semispinalis'], rhm: ['RMj', 'RMj'], trp: ['Trapez', 'Trapezius'], r5: ['5. kosta', '5th rib'], r6: ['6. kosta', '6th rib'], pleura: ['Plevra', 'Pleura'], 'n:vFJ3169': ['Spinal sinir (ventral)', 'Spinal nerve (ventral)'], 'n:dFJ3169': ['Dorsal dal', 'Dorsal ramus'] },
    img: 'usg-pvb.jpg', size: [706, 482], box: [0, 0, 706, 482], lab: [["m", 320, 152, "Trapez", "Trapezius"], ["m", 350, 208, "RMj", "RMj"], ["m", 60, 262, "ESK", "ESM"], ["b", 165, 345, "TÇ", "TP"], ["o", 440, 312, "Plevra", "Pleura"], ["o", 45, 460, "Medial", "Medial"], ["o", 600, 460, "Lateral", "Lateral"]],
    needle: [[640, 78], [318, 340]], tip: [310, 346], la: { cx: 282, cy: 358, rx: 58, ry: 17, rot: -14 }, art: [],
    ev: [[0, 3000, ['İğne lateralden mediale düzlem içi; trapez, RMj ve ESK\'yi geçer.', 'The needle advances in plane from lateral to medial through trapezius, RMj and ESM.']],
      [3000, 5200, ['1. Uç TÇ\'nin lateralinde, superior kostotransvers bağın altında, boşluğun tepesinde; LA burada görünür.', '1. The tip lies lateral to the TP, under the superior costotransverse ligament, at the apex of the space; LA appears here.']],
      [5200, 7800, ['2. LA plevrayı aşağı iter.', '2. LA pushes the pleura down.']],
      [7800, 11000, ['3. LA paravertebral boşlukta medial ve kraniokaudal yayılır; plevraya ve kasa girmez.', '3. LA spreads medially and craniocaudally in the paravertebral space; it does not enter the pleura or the muscle.']]],
    refs: 'Karmakar 2001 Anesthesiology 10.1097/00000542-200109000-00033; Krediet 2015 Anesthesiology 10.1097/ALN.0000000000000747',
    src: ['Gerçek kare: Reeves MT. Clin Pract Cases Emerg Med 2025;9(3):334–339, görüntü panel A (etiketsiz panel). İğne ve LA çizimi temsilîdir.', 'Real frame: Reeves MT. Clin Pract Cases Emerg Med 2025;9(3):334–339, image panel A (unlabelled panel). Needle and LA drawing are illustrative.']
  },
  eoi: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 25 Ara 2026) */
    la3fix: { off: [-0.0,6.0,-3.0], fit: [0.7290,0.7290,0.2165] },
    sag: 1, pkg: 'kos', ctx: ['tap'], hide: ['rau'], name: ['Eksternal oblik interkostal (EOI) blok', 'External oblique intercostal (EOI) block'], flat: 1,
    title: ['Sanal prob · EOI bloğu (sağ, 6. kosta, parasagital oblik)', 'Virtual probe · EOI block (right, 6th rib, parasagittal oblique)'],
    /* hasta sırtüstü; lineer prob ön aksiller hat ile midklaviküler hat arasında 6. kosta üzerinde parasagital oblik (Sln 25 Ara 2026: "EOİ prob çok lateralde": hedef x −114'ten −100'e, midklaviküler hattın (x ≈ −77,5) ~22 mm lateraline alındı); iğne düzlem içi (bu karede kaudalden); uç eksternal oblik ile kosta/interkostal kas arası; LA eksternal obliğin derininde (Elsharkawy 2021; Turunç 2024) */
    up: [-0.5, 0, 0.87], pn: [1, 0, 0], tgt: [-100, -188, 1148], tip3: [-100, -188.5, 1146], la3: { at: [-100, -188, 1148], r: [18, 12, 3] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 35, nerve: 'eo', anchors: [['r6', [130, 250]], ['eo', [120, 112]]],
    names: { r5: ['5. kosta', '5th rib'], r6: ['6. kosta', '6th rib'], r7: ['7. kosta', '7th rib'], r8: ['8. kosta', '8th rib'], eo: ['EO', 'EO'], ei: ['İKK', 'ICM'], io: ['İO', 'IO'], ta: ['TA', 'TA'], ra: ['RA', 'RA'], c6: ['6. KK', '6th CC'], c7: ['7. KK', '7th CC'], 'n:ic6': ['T6', 'T6'], 'n:ic7': ['T7', 'T7'], 'n:lc6': ['T6 lat. kutanöz', 'T6 lat. cutaneous'], 'n:lc7': ['T7 lat. kutanöz', 'T7 lat. cutaneous'] },
    img: 'usg-eoi.jpg', size: [660, 360], box: [0, 0, 660, 360], lab: [["m", 120, 112, "EO", "EO"], ["b", 130, 250, "Kosta", "Rib"], ["m", 34, 290, "İKK", "ICM"], ["o", 48, 340, "Kranial", "Cranial"], ["o", 612, 340, "Kaudal", "Caudal"]],
    needle: [[655, 74], [205, 191]], tip: [198, 193], la: { cx: 215, cy: 160, rx: 62, ry: 20, rot: 4 }, art: [],
    ev: [[0, 3000, ['İğne düzlem içi, kaudalden kraniale; eksternal obliği eğik geçer.', 'The needle advances in plane from caudal to cranial, crossing external oblique obliquely.']],
      [3000, 5200, ['1. Uç 6. kostanın üzerinde, eksternal obliğin derininde; LA burada görünür.', '1. The tip rests on the 6th rib, deep to external oblique; LA appears here.']],
      [5200, 7800, ['2. LA eksternal obliği kostadan kaldırır.', '2. LA lifts external oblique off the rib.']],
      [7800, 11000, ['3. LA eksternal oblik altında kraniokaudal yayılır; kasa, kemiğe ve plevraya girmez.', '3. LA spreads craniocaudally under external oblique; it does not enter the muscle, bone or pleura.']]],
    refs: 'Elsharkawy 2021 Pain Med 10.1093/pm/pnab296; Turunç 2024 Obes Surg 10.1007/s11695-024-07454-4',
    src: ['Gerçek kare: Petiz C ve ark. Cureus 2023;15(5):e39139, Şekil 1. Görüntüdeki iğne gerçektir; LA çizimi temsilîdir.', 'Real frame: Petiz C et al. Cureus 2023;15(5):e39139, Figure 1. The needle in the image is real; the LA drawing is illustrative.']
  },
  peng: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 25 Ara 2026) */
    la3fix: { off: [-5.0,3.0,3.0], fit: [0.6561,0.4029,0.2165] },
    pkg: 'ing', ctx: ['pel'], cvx: 1, name: ['PENG bloğu', 'PENG block'], dedupe: [['eia', 'fa'], ['eiv', 'fv']],
    title: ['Sanal prob · PENG bloğu (sağ kalça, AİİS hizası, pubik ramusa paralel)', 'Virtual probe · PENG block (right hip, at the AIIS, parallel to the pubic ramus)'],
    /* hasta sırtüstü; konveks prob AİİS üzerinde transvers, sonra pubik ramusa paralel ~45° döndürülür (lateral uç kranial); AİİS, iliopubik eminens (İPE), psoas tendonu ve femoral arter aynı görüntüde; iğne lateralden mediale düzlem içi, uç psoas tendonu ile İPE periostu arasında (Girón-Arango 2018; Short 2018) */
    up: [0, 0, 1], pn: [0.7, 0.7, 0], tgt: [-70, -112, 817], tip3: [-72, -112.5, 817], la3: { at: [-68, -110, 820], r: [15, 12, 3] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 70, nerve: 'pso', anchors: [['pso', [660, 285]], ['hip', [900, 385]]],
    names: { hip: ['Kalça kemiği', 'Hip bone'], fem: ['Femur başı', 'Femoral head'], pso: ['Psoas tendonu', 'Psoas tendon'], ili: ['İliakus', 'Iliacus'], pec: ['Pektineus', 'Pectineus'], srt: ['Sartorius', 'Sartorius'], rf: ['RF', 'RF'], tfl: ['TFL', 'TFL'], fa: ['FA', 'FA'], fv: ['FV', 'FV'] },
    /* Sln 25 Ara 2026: "peng usg karesi hatalı farklı bir usg görüntüsü lazım", "Yetişkin karesi ara" ve "Peng blokta iğne tendonla kemik arasına ilerleyecek. Yanlış yöne ilerliyor": Tang 2023 Şekil 1, yaşlı kalça kırığı olgusu, konveks prob; kare model kesitiyle aynı yöne yatay çevrildi (lateral solda AİİS, medial sağda İPE); iğne lateralden girer, ucu psoas tendonunun altında, tendon ile İPE periostu arasında */
    img: 'usg-peng3.jpg', size: [1050, 510], box: [0, 0, 1050, 510], lab: [["m", 660, 268, "Psoas tendonu", "Psoas tendon"], ["b", 925, 405, "İPE", "IPE"], ["b", 315, 300, "AİİS", "AIIS"], ["v", 835, 165, "FA", "FA"], ["m", 580, 125, "İliopsoas", "Iliopsoas"], ["o", 60, 495, "Lateral", "Lateral"], ["o", 990, 495, "Medial", "Medial"]],
    needle: [[50, 55], [664, 352]], tip: [670, 356], la: { cx: 712, cy: 350, rx: 62, ry: 16, rot: 8 }, art: [[835, 172, 30]],
    laIn: [[600, 322], [880, 300], [880, 368], [600, 388]],
    ev: [[0, 3000, ['İğne lateralden mediale düzlem içi, iliakusu geçer.', 'The needle advances in plane from lateral to medial through iliacus.']],
      [3000, 5200, ['1. Uç psoas tendonunun altında, İPE periostu üzerinde; LA burada görünür.', '1. The tip lies beneath the psoas tendon, on the periosteum of the IPE; LA appears here.']],
      [5200, 7800, ['2. LA tendonu kemikten kaldırır.', '2. LA lifts the tendon off the bone.']],
      [7800, 11000, ['3. LA tendon ile periost arasında yayılır; femoral artere, kasa ve kemiğe girmez.', '3. LA spreads between tendon and periosteum; it does not enter the femoral artery, muscle or bone.']]],
    refs: 'Girón-Arango 2018 Reg Anesth Pain Med 10.1097/AAP.0000000000000847; Short 2018 Reg Anesth Pain Med 10.1097/AAP.0000000000000701',
    src: ['Gerçek kare: Tang Y ve ark. BMC Anesthesiol 2023;23:383, Şekil 1 (yaşlı kalça kırığı olgusu, konveks prob; yazarların etiketleri ve okları silindi). İğne ve LA çizimi temsilîdir.', 'Real frame: Tang Y et al. BMC Anesthesiol 2023;23:383, Figure 1 (elderly hip fracture patient, curvilinear probe; authors\' labels and arrows removed). Needle and LA drawing are illustrative.']
  },
  ql2: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 25 Ara 2026) */
    la3fix: { off: [5.0,6.0,-2.0], fit: [0.4783,0.4783,0.4329] },
    laThin: 2, pkg: 'kar', cvx: 1, name: ['Kuadratus lumborum bloğu (QL2, posterior)', 'Quadratus lumborum block (QL2, posterior)'],
    title: ['Sanal prob · QL2 (sağ flank, posterior aksiller hat, transvers)', 'Virtual probe · QL2 (right flank, posterior axillary line, transverse)'],
    /* hasta lateral dekübitus, blok tarafı üstte; konveks prob iliak krista ile 12. kosta arasında posterior aksiller hatta transvers; QL, latissimus dorsi, ESK ve karın yan duvarı kasları; iğne düzlem içi, uç QL'nin arka yüzünde, torakolomber fasyanın orta katmanı ile QL arasında (Blanco 2015; Elsharkawy 2019) */
    up: [-0.87, 0, -0.5], pn: [0, 1, 0], tgt: [-72.4, -47.3, 990], tip3: [-75.4, -45.6, 990], la3: { at: [-72.4, -47.3, 990], r: [24, 6, 1.5] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 80, nerve: 'ql', anchors: [['ql', [280, 190]], ['eo', [445, 126]]],
    names: { ql: ['QL', 'QL'], lat: ['Latissimus', 'Latissimus'], lng: ['ESK', 'ESM'], ilc: ['İliokostalis', 'Iliocostalis'], eo: ['EO', 'EO'], io: ['İO', 'IO'], ta: ['TA', 'TA'], pso: ['Psoas', 'Psoas'], kid: ['Böbrek', 'Kidney'], l3: ['L3', 'L3'], l2: ['L2', 'L2'], r12: ['12. kosta', '12th rib'], 'n:ih': ['İH', 'IH'], 'n:ii': ['İİ', 'II'], 'n:t12': ['T12', 'T12'] },
    img: 'usg-ql2.jpg', size: [664, 338], box: [0, 0, 664, 338], lab: [["m", 445, 126, "EO", "EO"], ["m", 485, 156, "İO", "IO"], ["m", 530, 184, "TA", "TA"], ["m", 280, 190, "QL", "QL"], ["m", 120, 196, "ESK", "ESM"], ["o", 60, 318, "Posterior", "Posterior"], ["o", 605, 318, "Anterior", "Anterior"]],
    /* Sln 25 Ara 2026: "QLB blok lokal anestezik yayılımı fasial plan boyunca olacak QL kas çevresine yayılım ince hat şeklinde olmalı": LA QL'nin arka yüzündeki fasya çizgisi boyunca ince hat (kalınlık ~4 px), laIn fasya bandını kırpar */
    /* Sln 25 Ara 2026: "QL blokta lokal anestezik yayılması hilal şeklinde olacak": LA, QL'nin arka-yan kenarını saran hilal (laIn), kasın içine girmez */
    /* Sln 25 Ara 2026: "QLB blokta iğne kas içine kadar giriyor iğneyi biraz geri çek kasa girmeyecek şekilde": uç QL'nin arka fasyasının üstünde durur */
    needle: [[166, 44], [228, 141]], tip: [231, 146], la: { cx: 275, cy: 162, rx: 62, ry: 22, rot: 0 }, art: [],
    laIn: [[199, 181], [208, 164], [226, 151], [249, 142], [275, 139], [301, 142], [324, 151], [342, 164], [351, 181], [342, 183], [333, 170], [318, 159], [298, 152], [275, 150], [252, 152], [232, 159], [217, 170], [208, 183]],
    ev: [[0, 3000, ['İğne düzlem içi, latissimus dorsinin altından QL\'nin arka yüzüne ilerler.', 'The needle advances in plane beneath latissimus dorsi to the posterior surface of QL.']],
      [3000, 5200, ['1. Uç QL\'nin arka yüzünde, kasın içine girmeden; LA burada görünür.', '1. The tip rests on the posterior surface of QL without entering the muscle; LA appears here.']],
      [5200, 7800, ['2. LA QL\'nin arka yüzünde fasya planı boyunca ince bir hat olarak ilerler.', '2. LA runs as a thin line along the fascial plane on the posterior surface of QL.']],
      [7800, 11000, ['3. LA QL\'yi ince bir hatla çevreler; kasın içine kabarmaz, diğer kaslara girmez.', '3. LA outlines QL as a thin line; it does not bulge into the muscle or enter other muscles.']]],
    refs: 'Blanco 2015 Eur J Anaesthesiol 10.1097/EJA.0000000000000299; Elsharkawy 2019 Anesthesiology 10.1097/ALN.0000000000002524',
    src: ['Gerçek kare: Kukreja P ve ark. Einstein (Sao Paulo) 2019;17(4):eAO4905, Şekil 1 (yazarların oku ve yazıları silindi). İğne ve LA çizimi temsilîdir.', 'Real frame: Kukreja P et al. Einstein (Sao Paulo) 2019;17(4):eAO4905, Figure 1 (authors\' arrow and text removed). Needle and LA drawing are illustrative.']
  },
  /* --- Grup 7 (25 Ara 2026, Sln: "Devam edelim") --- */
  ql1: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 25 Ara 2026) */
    la3fix: { off: [-2.0,-6.0,-3.0], fit: [0.3138,0.3138,0.2597] },
    pkg: 'kar', cvx: 1, name: ['Kuadratus lumborum bloğu (QL1, lateral)', 'Quadratus lumborum block (QL1, lateral)'],
    title: ['Sanal prob · QL1 (sağ flank, orta aksiller hat, transvers)', 'Virtual probe · QL1 (right flank, mid-axillary line, transverse)'],
    /* prob orta aksiller hatta iliak krista ile kosta kenarı arasında transvers; iğne önden arkaya düzlem içi, uç TA aponevrozunun derininde, QL'nin anterolateral kenarında (Blanco 2015; Elsharkawy 2019) */
    up: [-1, 0, 0], pn: [0, 1, 0], tgt: [-80.5, -55.5, 985], tip3: [-81.5, -57, 985], la3: { at: [-80.5, -55.5, 985], r: [20, 12, 2.5] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 60, nerve: 'ql', anchors: [['ql', [612, 226]], ['eo', [300, 82]]],
    names: { ql: ['QL', 'QL'], eo: ['EO', 'EO'], io: ['İO', 'IO'], ta: ['TA', 'TA'], lat: ['Latissimus', 'Latissimus'], pso: ['Psoas', 'Psoas'], kid: ['Böbrek', 'Kidney'], 'n:ih': ['İH', 'IH'], 'n:ii': ['İİ', 'II'], 'n:t12': ['T12', 'T12'] },
    img: 'usg-ql1.jpg', size: [650, 444], box: [0, 0, 650, 444], lab: [["m", 300, 82, "EO", "EO"], ["m", 70, 134, "İO", "IO"], ["m", 70, 176, "TA", "TA"], ["m", 612, 226, "QL", "QL"], ["o", 45, 420, "Anterior", "Anterior"], ["o", 600, 420, "Posterior", "Posterior"]],
    /* Sln 25 Ara 2026: "QL1 hilal şeklinde": LA QL'nin anterolateral kenarını saran hilal (laIn), kasın içine girmez */
    needle: [[0, 70], [546, 186]], tip: [552, 189], la: { cx: 572, cy: 240, rx: 38, ry: 66, rot: 0 }, art: [],
    laIn: [[618, 148], [591, 162], [569, 185], [555, 216], [550, 250], [555, 284], [569, 315], [591, 338], [618, 352], [622, 343], [599, 330], [580, 308], [568, 281], [564, 250], [568, 219], [580, 192], [599, 170], [622, 157]],
    ev: [[0, 3000, ['İğne önden arkaya düzlem içi, karın yan duvarı kaslarının altından ilerler.', 'The needle advances anterior to posterior in plane, under the lateral abdominal wall muscles.']],
      [3000, 5200, ['1. Test dozu: LA TA aponevrozunun derininde, QL\'nin lateral kenarında görünür.', '1. Test dose: LA appears deep to the TA aponeurosis at the lateral edge of QL.']],
      [5200, 7800, ['2. LA QL\'nin anterolateral yüzünü ayırır.', '2. LA separates the anterolateral surface of QL.']],
      [7800, 11000, ['3. LA transversalis fasya boyunca yayılır; kasa ve böbreğe girmez.', '3. LA spreads along the transversalis fascia; it does not enter muscle or kidney.']]],
    refs: 'Blanco 2015 Eur J Anaesthesiol 10.1097/EJA.0000000000000299; Elsharkawy 2019 Anesthesiology 10.1097/ALN.0000000000002524',
    src: ['Gerçek kare: Zanbak Mutlu ÖP ve ark. Braz J Anesthesiol 2025;75(6):844661, Şekil 1A (çocuk hasta, gerçek iğne görünür). İğne ve LA çizimi temsilîdir.', 'Real frame: Zanbak Mutlu ÖP et al. Braz J Anesthesiol 2025;75(6):844661, Figure 1A (child, real needle visible). Needle and LA drawing are illustrative.']
  },
  ql3: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 27 Ara 2026: uç QL ile psoas majör arasında) */
    la3fix: { off: [5.0,3.0,-3.0], fit: [0.3138,0.3138,0.1623] },
    pkg: 'kar', cvx: 1, name: ['Kuadratus lumborum bloğu (QL3, transmüsküler)', 'Quadratus lumborum block (QL3, transmuscular)'],
    title: ['Sanal prob · QL3 (sağ, L4 düzeyi, yonca işareti)', 'Virtual probe · QL3 (right, L4 level, shamrock sign)'],
    /* hasta lateral dekübitus; konveks prob iliak krista üstünde posterior aksiller hatta transvers, yonca işareti (TÇ, QL, psoas, ESK); iğne arkadan öne QL'yi geçer, uç QL ile psoas arasındaki fasya planında (Dam 2017; Hansen 2019) */
    up: [-0.7, 0, -0.7], pn: [0, 1, 0], tgt: [-79.5, -60.5, 1025], tip3: [-39.2, -36.7, 1025], la3: { at: [-31.7, -39.4, 1025], r: [14, 14, 4] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 100, nerve: 'ql', anchors: [['ql', [372, 258]], ['pso', [285, 412]]],
    names: { ql: ['QL', 'QL'], pso: ['PM', 'PM'], lng: ['ESK', 'ESM'], ilc: ['İliokostalis', 'Iliocostalis'], lat: ['LD', 'LD'], eo: ['EO', 'EO'], io: ['İO', 'IO'], ta: ['TA', 'TA'], kid: ['Böbrek', 'Kidney'], l4: ['L4', 'L4'], l3: ['L3', 'L3'] },
    img: 'usg-ql3.jpg', size: [660, 552], box: [0, 0, 660, 552], lab: [["m", 262, 122, "EO", "EO"], ["m", 170, 132, "İO", "IO"], ["m", 205, 170, "TA", "TA"], ["m", 428, 182, "LD", "LD"], ["m", 372, 258, "QL", "QL"], ["m", 285, 412, "PM", "PM"], ["m", 598, 337, "ESK", "ESM"], ["b", 470, 420, "TÇ", "TP"], ["b", 330, 524, "VK", "VB"]],
    /* Sln 27 Ara 2026: "iğne daha alt tarafa gelmeli": uç QL'nin derin (anterior) kenarında, QL ile psoas majör arasındaki fasya planında (Børglum 2013; Dam 2017); Sln: "İğneyi 1cm geri çekelim", ardından "6mm olsun", "1 mm daha geri çekelim" (iki kez) → uç 8 mm geri, LA planda kalır. 3B'de prob 60 mm kraniale alındı: önceki uzman pozunda kesit iliak kanattan geçiyor, QL kesite girmiyordu */
    /* uç QL'nin alt (ön) kenarında, QL ile psoas arasındaki planda; LA kas içine taşmaz (laIn) */
    /* Sln 25 Ara 2026: "QL3 TA ve QL altına yayılan koltuk değneği şeklinde": LA QL'nin ön kenarı boyunca (sap) uzanır, QL'nin lateral kenarından TA'nın altına kollanır (koltuk); kaslara girmez */
    /* Sln 25 Ara 2026: "QL3 blokta probu konveks prob göster ve iğne TA ile QL kas arasına gelsin" */
    needle: [[619, 75], [340, 321]], tip: [345, 317], la: { cx: 345, cy: 340, rx: 110, ry: 55, rot: 10 }, art: [],
    laIn: [[452, 362], [452, 384], [300, 356], [282, 342], [274, 252], [200, 240], [196, 222], [322, 232], [300, 252], [300, 334]],
    ev: [[0, 3000, ['İğne arkadan öne düzlem içi, QL\'nin içinden geçer.', 'The needle advances posterior to anterior in plane, through QL.']],
      [3000, 5200, ['1. Test dozu: LA QL ile psoas majör arasında görünür.', '1. Test dose: LA appears between QL and psoas major.']],
      [5200, 7800, ['2. LA iki kas arasındaki fasya planını açar.', '2. LA opens the fascial plane between the two muscles.']],
      [7800, 11000, ['3. LA kraniyale yayılır; kasa, böbreğe ve kemiğe girmez.', '3. LA spreads cranially; it does not enter muscle, kidney or bone.']]],
    refs: 'Dam 2017 Anesth Analg 10.1213/ANE.0000000000001922; Hansen 2019 Reg Anesth Pain Med 10.1136/rapm-2019-100540',
    src: ['Gerçek kare: Coppens S ve ark. Trials 2020;21:581, Şekil 1. İğne ve LA çizimi temsilîdir.', 'Real frame: Coppens S et al. Trials 2020;21:581, Figure 1. Needle and LA drawing are illustrative.']
  },
  tfpb: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 25 Ara 2026) */
    la3fix: { off: [-10.0,6.0,4.0], fit: [0.5314,0.5314,0.3247] },
    pkg: 'kar', name: ['Transversalis fasya plan bloğu', 'Transversalis fascia plane block'],
    title: ['Sanal prob · Transversalis fasya plan bloğu (sağ, iliak krista üstü, transvers)', 'Virtual probe · Transversalis fascia plane block (right, above the iliac crest, transverse)'],
    /* prob iliak kristanın hemen üstünde orta aksiller hatta transvers; iğne önden arkaya, uç TA'nın arka ucunda, TA ile transversalis fasya arasında (Chin 2012; Chin 2017) */
    up: [-1, 0, 0], pn: [0, 1, 0], tgt: [-82.5, -64.5, 965], tip3: [-85, -66.5, 965], la3: { at: [-82.5, -64.5, 965], r: [20, 12, 2] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 50, nerve: 'ta', anchors: [['ta', [250, 280]], ['eo', [110, 145]]],
    names: { eo: ['EO', 'EO'], io: ['İO', 'IO'], ta: ['TA', 'TA'], ql: ['QL', 'QL'], kid: ['Böbrek', 'Kidney'], 'n:ih': ['İH', 'IH'], 'n:ii': ['İİ', 'II'] },
    img: 'usg-tfpb.jpg', size: [654, 498], box: [0, 0, 654, 498], lab: [["m", 110, 145, "EO", "EO"], ["m", 110, 232, "İO", "IO"], ["m", 250, 280, "TA", "TA"], ["o", 48, 476, "Anterior", "Anterior"], ["o", 600, 476, "Posterior", "Posterior"]],
    /* Sln 25 Ara 2026: "TFPB iğneyi geri çek kılıf içinde iğne kalsın": uç TA'nın arka ucundaki fasya kılıfında durur, geçmez */
    /* 29 Ara 2026 literatür kontrolü (Fouad 2021, Abdelbaser 2023): uç TA'nın arka kuyruğunun derin yüzünde, TA'yı saran derin fasya ile transversalis fasya arasında olmalı. Eski uç [478,228] karede TA'nın yüzeyel (İO–TA) çizgisindeydi, LA derin çizgiyi ikiye bölüyordu; uç TA'nın derin parlak çizgisinin alt kenarına, LA onun hemen derinine alındı. */
    needle: [[0, 0], [446, 268]], tip: [450, 271], la: { cx: 438, cy: 283, rx: 58, ry: 9, rot: -22 }, art: [],
    laIn: [[385, 298], [400, 294], [430, 284], [450, 272], [460, 266], [470, 260], [490, 256], [490, 262], [470, 270], [460, 277], [450, 283], [430, 296], [400, 306], [385, 310]],
    ev: [[0, 3000, ['İğne önden arkaya düzlem içi, TA\'nın arka ucuna ilerler.', 'The needle advances anterior to posterior in plane, towards the posterior end of TA.']],
      [3000, 5200, ['1. Test dozu: LA TA\'nın derininde, transversalis fasyanın üstünde görünür.', '1. Test dose: LA appears deep to TA, above the transversalis fascia.']],
      [5200, 7800, ['2. LA TA ile transversalis fasyayı ayırır.', '2. LA separates TA from the transversalis fascia.']],
      [7800, 11000, ['3. LA ince tabaka olarak yayılır; kasa ve peritona girmez.', '3. LA spreads as a thin layer; it does not enter muscle or the peritoneum.']]],
    refs: 'Chin 2012 Can J Anaesth 10.1007/s12630-011-9610-7; Chin 2017 Reg Anesth Pain Med 10.1097/AAP.0000000000000545; Fouad 2021 Korean J Pain 10.3344/kjp.2021.34.2.201; Abdelbaser 2023 BMC Anesthesiol 10.1186/s12871-023-02043-x',
    src: ['Gerçek kare: Bilgin S ve ark. BMC Anesthesiol 2023;23:246, Şekil 1A. İğne ve LA çizimi temsilîdir.', 'Real frame: Bilgin S et al. BMC Anesthesiol 2023;23:246, Figure 1A. Needle and LA drawing are illustrative.']
  },
  ii: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 25 Ara 2026) */
    la3fix: { off: [-5.0,-3.0,2.0], fit: [0.4783,0.4783,0.3247] },
    pkg: 'kar', name: ['İlioinguinal / iliohipogastrik blok', 'Ilioinguinal / iliohypogastric block'],
    title: ['Sanal prob · İlioinguinal / iliohipogastrik blok (sağ, SİAS medialinde, göbeğe eğik)', 'Virtual probe · Ilioinguinal / iliohypogastric block (right, medial to the ASIS, towards the umbilicus)'],
    /* prob SİAS'ın hemen medialinde göbeğe doğru eğik; sinirler İO ile TA arasında, kemiğe ~6 mm; iğne medialden laterale düzlem içi (Willschke 2005; Eichenberger 2006) */
    up: [-0.6, 0, 0.8], pn: [0, 1, 0], tgt: [-114, -142, 905], tip3: [-112.5, -143, 905], la3: { at: [-114, -142, 905], r: [16, 12, 2] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 35, nerve: 'io', anchors: [['io', [238, 124]], ['ta', [180, 208]]],
    names: { eo: ['EO', 'EO'], io: ['İO', 'IO'], ta: ['TA', 'TA'], hip: ['İlium', 'Ilium'], 'n:ih': ['İHS', 'IHN'], 'n:ii': ['İİS', 'IIN'] },
    img: 'usg-ii.jpg', size: [680, 321], box: [0, 0, 680, 321], lab: [["m", 300, 78, "EO", "EO"], ["m", 238, 124, "İO", "IO"], ["m", 180, 208, "TA", "TA"], ["n", 84, 140, "İİS", "IIN"], ["n", 142, 140, "İHS", "IHN"], ["o", 74, 300, "Lateral (SİAS)", "Lateral (ASIS)"], ["o", 630, 300, "Medial", "Medial"]],
    needle: [[610, 72], [101, 174]], tip: [95, 176], la: { cx: 118, cy: 166, rx: 78, ry: 14, rot: -9 }, art: [],
    ev: [[0, 3000, ['İğne medialden laterale düzlem içi, eksternal ve internal obliği geçer.', 'The needle advances medial to lateral in plane, through external and internal oblique.']],
      [3000, 5200, ['1. Test dozu: LA internal oblik ile TA arasında, sinirlerin yanında görünür.', '1. Test dose: LA appears between internal oblique and TA, beside the nerves.']],
      [5200, 7800, ['2. LA iki siniri sarar.', '2. LA surrounds both nerves.']],
      [7800, 11000, ['3. LA İO–TA planında kalır; kasa ve peritona girmez.', '3. LA stays in the IO–TA plane; it does not enter muscle or the peritoneum.']]],
    refs: 'Willschke 2005 Br J Anaesth 10.1093/bja/aei157; Eichenberger 2006 Br J Anaesth 10.1093/bja/ael103',
    src: ['Gerçek kare: Chinna-Meyyappan A ve ark. Anaesth Rep 2026;14:e70124, Şekil 1A. İğne ve LA çizimi temsilîdir.', 'Real frame: Chinna-Meyyappan A et al. Anaesth Rep 2026;14:e70124, Figure 1A. Needle and LA drawing are illustrative.']
  },
  sifib: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 25 Ara 2026) */
    la3fix: { off: [5.0,-6.0,-4.0], fit: [0.4305,0.4305,0.2597] },
    sag: 1, pkg: 'ing', ctx: ['kar'], name: ['Suprainguinal fasya iliaka bloğu', 'Suprainguinal fascia iliaca block'],
    title: ['Sanal prob · Suprainguinal fasya iliaka bloğu (sağ, SİAS medialinde, sagital oblik)', 'Virtual probe · Suprainguinal fascia iliaca block (right, medial to the ASIS, sagittal oblique)'],
    /* prob SİAS'ın medialinde sagital oblik, inguinal ligamentin üstünde; papyon (sartorius ve internal oblik); iğne kaudalden kraniyale, uç fasya iliakanın altında iliakus üzerinde (Hebbard 2011; Desmet 2017) */
    up: [0, 0, 1], pn: [1, 0, 0], tgt: [-111.2, -126.9, 882.6], tip3: [-111, -127.2, 880], la3: { at: [-111.2, -127.2, 884.5], r: [24, 16, 2.5] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 50, nerve: 'ili', anchors: [['srt', [142, 118]], ['ili', [331, 322]]],
    names: { srt: ['Sartorius', 'Sartorius'], ili: ['İliakus', 'Iliacus'], io: ['İO', 'IO'], hip: ['İlium', 'Ilium'], pso: ['Psoas', 'Psoas'], tfl: ['TFL', 'TFL'] },
    img: 'usg-sifib.jpg', size: [760, 484], box: [0, 0, 760, 484], lab: [["m", 142, 118, "Sartorius", "Sartorius"], ["m", 607, 190, "İO", "IO"], ["v", 342, 150, "DSİA", "DCIA"], ["o", 625, 238, "Fasya iliaka", "Fascia iliaca"], ["m", 331, 322, "İliakus", "Iliacus"], ["b", 300, 452, "İlium", "Ilium"], ["o", 50, 470, "Kaudal", "Caudal"], ["o", 700, 470, "Kraniyal", "Cranial"]],
    /* Sln 25 Ara 2026: "SFIPB başka bir usg karesi bul" → Lim 2024 Cureus Şekil 1 (yetişkin, papyon işareti net); kaudal solda, model kesitiyle aynı yön */
    /* Sln 25 Ara 2026: "SFIPB da çizdiğim doğrulta gelecek" (ekran görüntüsüne çizdiği şerit): iğne sığ açıyla fasya iliaka boyunca, DSİA'nın altından geçer; uç fasyanın hemen altında, LA buradan kraniyale */
    needle: [[0, 132], [422, 216]], tip: [428, 218], la: { cx: 585, cy: 272, rx: 165, ry: 14, rot: 16 }, art: [[342, 167, 11]],
    laIn: [[425,220],[500,240],[600,268],[690,293],[690,319],[600,294],[500,266],[425,246]],
    ev: [[0, 3000, ['İğne kaudalden kraniyale düzlem içi, sartorius ve fasya iliakayı geçer.', 'The needle advances caudal to cranial in plane, through sartorius and the fascia iliaca.']],
      [3000, 5200, ['1. Test dozu: LA fasya iliakanın altında, iliakus üzerinde görünür.', '1. Test dose: LA appears under the fascia iliaca, on iliacus.']],
      [5200, 7800, ['2. LA fasya iliakayı iliakustan ayırarak kraniyale açılır.', '2. LA opens cranially, separating the fascia iliaca from iliacus.']],
      [7800, 11000, ['3. LA iliyak fossada yayılır; kasa ve damara girmez.', '3. LA spreads in the iliac fossa; it does not enter muscle or vessels.']]],
    refs: 'Hebbard 2011 Anaesthesia 10.1111/j.1365-2044.2011.06628.x; Desmet 2017 Reg Anesth Pain Med 10.1097/AAP.0000000000000543',
    src: ['Gerçek kare: Lim JY, Chan CH. Cureus 2024;16(7):e65732, Şekil 1 (CC BY 4.0). İğne ve LA çizimi temsilîdir.', 'Real frame: Lim JY, Chan CH. Cureus 2024;16(7):e65732, Figure 1 (CC BY 4.0). Needle and LA drawing are illustrative.']
  },
  tlip: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas/plevra dışı; 25 Ara 2026) */
    la3fix: { off: [-2.0,0.0,0.0], fit: [0.4305,0.4305,0.2165] },
    pkg: 'kar', ctx: ['esp'], name: ['Torakolomber interfasyal plan (TLIP) bloğu', 'Thoracolumbar interfascial plane (TLIP) block'],
    title: ['Sanal prob · TLIP bloğu (sağ, L3, transvers)', 'Virtual probe · TLIP block (right, L3, transverse)'],
    /* hasta yüzüstü; lineer prob L3 düzeyinde orta hattın 2–3 cm lateralinde transvers; iğne lateralden mediale düzlem içi, uç multifidus (MF) ile longissimus (LG) arasındaki fasyada; LA iki kas arasında fasya boyunca (Hand 2015; Ahiskalioglu 2017). Modelde medial kas kitlesi (lng) MF'ye, lateral kitle (ilc) LG'ye karşılık gelir. */
    up: [0, 0, -1], pn: [0, 1, 0], tgt: [-25, -40, 985], tip3: [-26.5, -39.5, 985], la3: { at: [-25, -40, 985], r: [14, 8, 3] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 65, nerve: 'lng', anchors: [['lng', [130, 232]], ['ilc', [430, 215]]],
    names: { l2: ['L2', 'L2'], l3: ['L3', 'L3'], l4: ['L4', 'L4'], lng: ['MF', 'MF'], ilc: ['LG', 'LG'], ql: ['QL', 'QL'], pso: ['Psoas', 'Psoas'], lat: ['LD', 'LD'] },
    img: 'usg-tlip.jpg', size: [699,383], box: [0,0,699,383], lab: [["m", 130, 232, "MF", "MF"], ["m", 430, 215, "LG", "LG"], ["o", 48, 362, "Medial", "Medial"], ["o", 648, 362, "Lateral", "Lateral"]],
    needle: [[665,76],[252,179]], tip: [245,181], la: { cx: 205, cy: 203, rx: 88, ry: 11, rot: 42 }, art: [],
    ev: [[0, 3000, ['İğne lateralden mediale düzlem içi, longissimusun içinden.', 'The needle advances lateral to medial in plane, through longissimus.']],
      [3000, 5200, ['1. Test dozu: LA MF ile LG arasındaki fasyada görünür.', '1. Test dose: LA appears in the fascia between MF and LG.']],
      [5200, 7800, ['2. LA iki kası fasya boyunca ayırır.', '2. LA separates the two muscles along the fascia.']],
      [7800, 11000, ['3. LA kraniokaudal yayılır; kasa ve derine girmez.', '3. LA spreads craniocaudally; it stays out of muscle and the deep tissues.']]],
    refs: 'Hand 2015 Can J Anaesth 10.1007/s12630-015-0431-y; Ahiskalioglu 2017 J Clin Anesth 10.1016/j.jclinane.2017.04.015',
    src: ['Gerçek kare: Tanimoto S ve ark. Cureus 2026;18(1):e102532, Şekil 3 (CC BY 4.0). İğne ve LA çizimi temsilîdir.', 'Real frame: Tanimoto S et al. Cureus 2026;18(1):e102532, Figure 3 (CC BY 4.0). Needle and LA drawing are illustrative.']
  },
  itp: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas/plevra dışı; 25 Ara 2026) */
    la3fix: { off: [-2.0,3.0,0.0], fit: [0.4305,0.4305,0.2165] },
    sag: 1, pkg: 'pvb', ctx: ['esp', 'ust', 'gog'], name: ['İntertransvers çıkıntı (ITP) bloğu', 'Intertransverse process (ITP) block'],
    title: ['Sanal prob · ITP bloğu (sağ, T5–T6, parasagital)', 'Virtual probe · ITP block (right, T5–T6, parasagittal)'],
    /* hasta oturur/yüzüstü; prob orta hattın ~2,5 cm lateralinde parasagital, T5 ve T6 transvers çıkıntıları (TÇ) ve arada plevra; iğne kraniyalden kaudale düzlem içi, uç TÇ arka sınırı ile plevranın orta noktasında, superior kostotransvers ligamanın (SKTL) arkasında; LA ligamanın arkasında birikir (Costache 2017; Nielsen 2024) */
    up: [0, 0, -1], pn: [1, 0, 0], tgt: [-35, -26, 1268], tip3: [-35, -26, 1270], la3: { at: [-35, -26.5, 1266], r: [12, 8, 3] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 60, nerve: 'pleura', anchors: [['t5', [130, 262]], ['t6', [628, 215]]],
    names: { t4: ['T4', 'T4'], t5: ['T5 TÇ', 'T5 TP'], t6: ['T6 TÇ', 'T6 TP'], t7: ['T7', 'T7'], lng: ['ESK', 'ESM'], ilc: ['İliokostalis', 'Iliocostalis'], spn: ['Spinalis', 'Spinalis'], ssp: ['Semispinalis', 'Semispinalis'], rhm: ['RMj', 'RMj'], trp: ['Trapez', 'Trapezius'], r4: ['Kosta', 'Rib'], r5: ['Kosta', 'Rib'], r6: ['Kosta', 'Rib'], r7: ['Kosta', 'Rib'], pleura: ['Plevra', 'Pleura'] },
    img: 'usg-itp.jpg', size: [673,520], box: [0,0,673,520], lab: [["m", 470, 125, "ESK", "ESM"], ["b", 130, 262, "TÇ", "TP"], ["b", 628, 215, "TÇ", "TP"], ["o", 490, 332, "SKTL", "SCTL"], ["o", 360, 412, "Plevra", "Pleura"], ["o", 50, 498, "Kranial", "Cranial"], ["o", 620, 498, "Kaudal", "Caudal"]],
    /* Sln 25 Ara 2026: "ITP yayılımı yay şeklinde daha kavisli olacak", "kaynaklardan kontrol et": Costache 2017, Cho 2022, Pangthipampai 2025 MRI; LA SKTL'nin arkasında (retro-SKTL), iki TÇ arasında SKTL'yi öne iten, ortada derin yay; TÇ uçlarına doğru incelir. Sln 25 Ara 13:23: "ITP de iğneyi çek geri kılıfın içinde duracak şekilde": uç geri çekildi (13:27 "Biraz daha geri al" 13:27 ve 14:39: iki kez daha; LA ucun altında küçük bir birikimle yaya bağlanır), yayın (retro-SKTL kılıfının) içinde, SKTL'ye değmez */
    needle: [[82,20],[335,245]], tip: [340,250], la: { cx: 410, cy: 275, rx: 185, ry: 60, rot: 0 }, art: [],
    laIn: [[235,222],[260,236],[285,248],[310,254],[320,254],[335,251],[345,250],[355,254],[360,257],[370,263],[385,268],[410,270],[435,269],[460,267],[485,262],[510,256],[535,248],[560,236],[585,222],[585,226],[560,249],[535,268],[510,284],[485,296],[460,305],[435,310],[410,312],[385,310],[370,308],[360,305],[355,304],[345,300],[335,296],[320,289],[310,284],[285,268],[260,249],[235,226]],
    ev: [[0, 3000, ['İğne kraniyalden kaudale düzlem içi, ESK’nin içinden.', 'The needle advances cranial to caudal in plane, through ESM.']],
      [3000, 5200, ['1. Uç SKTL’nin arkasında durur, ligamanı geçmez.', '1. The tip stops behind the SCTL without crossing it.']],
      [5200, 7800, ['2. LA ligamanın arkasında birikir.', '2. LA collects behind the ligament.']],
      [7800, 11000, ['3. LA fasya düzlemi boyunca kraniokaudal yayılır; plevraya girmez, paravertebral alana geçişi değişkendir.', '3. LA spreads craniocaudally along the fascial plane; it stays out of the pleura and passes variably to the paravertebral space.']]],
    refs: 'Costache 2017 Anaesthesia 10.1111/anae.14004; Nielsen 2024 Reg Anesth Pain Med 10.1136/rapm-2023-104972',
    src: ['Gerçek kare: Sorrentino T ve ark. Cureus 2026;18(8):e114236, Şekil 1 (CC BY 4.0). İğne ve LA çizimi temsilîdir.', 'Real frame: Sorrentino T et al. Cureus 2026;18(8):e114236, Figure 1 (CC BY 4.0). Needle and LA drawing are illustrative.']
  },
  spsip: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas/plevra dışı; 25 Ara 2026) */
    la3fix: { off: [-5.0,-3.0,-4.0], fit: [0.3874,0.3874,0.2597] },
    sag: 1, pkg: 'pvb', ctx: ['esp', 'ust', 'gog'], name: ['Serratus posterior superior interkostal plan (SPSIP) bloğu', 'Serratus posterior superior intercostal plane (SPSIP) block'],
    title: ['Sanal prob · SPSIP bloğu (sağ, skapulanın üst medial kenarı, parasagital)', 'Virtual probe · SPSIP block (right, upper medial border of the scapula, parasagittal)'],
    /* hasta oturur, omuz önde; prob skapulanın üst medial kenarında sagital; iğne kaudalden kraniyale düzlem içi, uç kostanın arka yüzünde SPS'nin derininde; LA SPS ile kosta arasında (Tulgar 2023; Ciftci 2023). Modelde 3. kosta yok; SPS 2–5. kostalara yapıştığı için 3B hedef 4. kostadadır, gerçek kare 3. kostadır. */
    up: [0, 0, -1], pn: [1, 0, 0], tgt: [-58, -21.5, 1303], tip3: [-58, -21.5, 1301], la3: { at: [-58, -21, 1303], r: [16, 9, 2.5] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 65, nerve: 'r4', anchors: [['rhm', [130, 217]], ['r4', [290, 318]]],
    names: { t4: ['T4', 'T4'], t5: ['T5 TÇ', 'T5 TP'], t6: ['T6 TÇ', 'T6 TP'], t7: ['T7', 'T7'], lng: ['ESK', 'ESM'], ilc: ['İliokostalis', 'Iliocostalis'], spn: ['Spinalis', 'Spinalis'], ssp: ['Semispinalis', 'Semispinalis'], rhm: ['RMj', 'RMj'], trp: ['Trapez', 'Trapezius'], r4: ['Kosta', 'Rib'], r5: ['Kosta', 'Rib'], r6: ['Kosta', 'Rib'], r7: ['Kosta', 'Rib'], pleura: ['Plevra', 'Pleura'] },
    img: 'usg-spsip.jpg', size: [664,437], box: [0,0,664,437], lab: [["m", 130, 168, "Trapez", "Trapezius"], ["m", 130, 217, "Romboid majör", "Rhomboid major"], ["m", 545, 257, "SPS", "SPS"], ["b", 290, 318, "3. kosta", "3rd rib"], ["o", 120, 378, "Plevra", "Pleura"], ["o", 50, 418, "Kranial", "Cranial"], ["o", 612, 418, "Kaudal", "Caudal"]],
    needle: [[623,0],[322,270]], tip: [318,273], la: { cx: 290, cy: 266, rx: 90, ry: 8, rot: 2 }, art: [],
    ev: [[0, 3000, ['İğne kaudalden kraniyale düzlem içi, trapez ve romboidden.', 'The needle advances caudal to cranial in plane, through trapezius and rhomboid.']],
      [3000, 5200, ['1. Uç kostaya dokunur, SPS’nin derinindedir.', '1. The tip touches the rib, deep to SPS.']],
      [5200, 7800, ['2. LA SPS’yi kostadan kaldırır.', '2. LA lifts SPS off the rib.']],
      [7800, 11000, ['3. LA ince tabaka halinde yayılır; plevraya girmez.', '3. LA spreads as a thin layer; it stays out of the pleura.']]],
    refs: 'Tulgar 2023 Cureus 10.7759/cureus.34582; Ciftci 2023 Minerva Anestesiol 10.23736/S0375-9393.23.17432-3',
    src: ['Gerçek kare: Altun G ve ark. J Clin Med 2026;15(14):5629, Şekil 1 (CC BY 4.0). İğne ve LA çizimi temsilîdir.', 'Real frame: Altun G et al. J Clin Med 2026;15(14):5629, Figure 1 (CC BY 4.0). Needle and LA drawing are illustrative.']
  },
  icnb: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas/plevra dışı; 25 Ara 2026) */
    la3fix: { off: [2.0,-6.0,-4.0], fit: [0.5314,0.5314,0.3247] },
    sag: 1, pkg: 'pvb', ctx: ['esp', 'ust', 'gog'], name: ['İnterkostal sinir bloğu', 'Intercostal nerve block'],
    title: ['Sanal prob · İnterkostal sinir bloğu (sağ, kosta açısı, parasagital)', 'Virtual probe · Intercostal nerve block (right, rib angle, parasagittal)'],
    /* hasta yan/yüzüstü; prob kosta açısında, orta hattın 5–7 cm lateralinde kostalara dik; iğne kaudalden kraniyale düzlem içi, uç üstteki kostanın alt kenarının hemen altında, internal ve innermost interkostal kaslar arasında; LA plevrayı derine iter (Zinboonyahgoon 2019; Lee 2019) */
    up: [0, 0, -1], pn: [1, 0, 0], tgt: [-60, -21.5, 1266], tip3: [-60, -21.5, 1264], la3: { at: [-60, -22, 1265], r: [10, 6, 2] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 55, nerve: 'pleura', anchors: [['r5', [60, 340]], ['pleura', [420, 466]]],
    names: { t4: ['T4', 'T4'], t5: ['T5 TÇ', 'T5 TP'], t6: ['T6 TÇ', 'T6 TP'], t7: ['T7', 'T7'], lng: ['ESK', 'ESM'], ilc: ['İliokostalis', 'Iliocostalis'], spn: ['Spinalis', 'Spinalis'], ssp: ['Semispinalis', 'Semispinalis'], rhm: ['RMj', 'RMj'], trp: ['Trapez', 'Trapezius'], r4: ['Kosta', 'Rib'], r5: ['Kosta', 'Rib'], r6: ['Kosta', 'Rib'], r7: ['Kosta', 'Rib'], pleura: ['Plevra', 'Pleura'] },
    img: 'usg-icnb.jpg', size: [702,558], box: [0,0,702,558], lab: [["b", 60, 340, "Kosta", "Rib"], ["m", 400, 285, "İnterkostal", "Intercostal"], ["m", 120, 120, "Sırt kasları", "Back muscles"], ["o", 420, 466, "Plevra", "Pleura"], ["o", 50, 538, "Kranial", "Cranial"], ["o", 650, 538, "Kaudal", "Caudal"]],
    needle: [[600,137],[183,324]], tip: [179,326], la: { cx: 250, cy: 350, rx: 90, ry: 18, rot: 3 }, art: [],
    ev: [[0, 3000, ['İğne kaudalden kraniyale düzlem içi, kostanın alt kenarına.', 'The needle advances caudal to cranial in plane, to the lower border of the rib.']],
      [3000, 5200, ['1. Uç kostanın alt kenarının hemen altında.', '1. The tip lies just below the lower border of the rib.']],
      [5200, 7800, ['2. LA plevrayı derine iter.', '2. LA pushes the pleura deeper.']],
      [7800, 11000, ['3. LA sinir boyunca yayılır; plevraya ve damara girmez.', '3. LA spreads along the nerve; it stays out of the pleura and vessels.']]],
    refs: 'Zinboonyahgoon 2019 BMC Anesthesiol 10.1186/s12871-019-0762-2; Lee 2019 J Ultrasound Med 10.1002/jum.14758',
    src: ['Gerçek kare: Xie N ve ark. Front Med 2026;13:1825123, Şekil 2 (CC BY 4.0). İğne ve LA çizimi temsilîdir.', 'Real frame: Xie N et al. Front Med 2026;13:1825123, Figure 2 (CC BY 4.0). Needle and LA drawing are illustrative.']
  },
  rifpb: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas/plevra dışı; 25 Ara 2026) */
    la3fix: { off: [2.0,3.0,0.0], fit: [0.3138,0.3138,0.2597] },
    sag: 1, pkg: 'kos', ctx: ['tap'], hide: ['rau'], flat: 1, laBoneLim: 2.2, name: ['Rektointerkostal fasyal plan (RIFP) bloğu', 'Recto-intercostal fascial plane (RIFP) block'],
    title: ['Sanal prob · RIFP bloğu (sağ, ksifoidin 3–4 cm lateralinde, sagital)', 'Virtual probe · RIFP block (right, 3–4 cm lateral to the xiphoid, sagittal)'],
    /* hasta sırtüstü; prob ksifoidin 3–4 cm lateralinde sagital, 7. kostal kıkırdak (KK) ve üzerinde rektus; iğne kaudalden kraniyale düzlem içi, uç rektusun derin yüzü ile 7. kıkırdağın ön yüzü arasında; LA bu planda ince tabaka (Tulgar 2023; Danisan 2026) */
    up: [0, 0, 1], pn: [1, 0, 0], tgt: [-40, -205, 1136], tip3: [-40, -205, 1134], la3: { at: [-40, -206, 1138], r: [16, 9, 2.5] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 40, nerve: 'ra', anchors: [['ra', [130, 215]], ['c7', [510, 280]]],
    names: { c5: ['5. KK', '5th CC'], c6: ['6. KK', '6th CC'], c7: ['7. KK', '7th CC'], c8: ['8. KK', '8th CC'], ra: ['Rektus', 'Rectus'], xip: ['Ksifoid', 'Xiphoid'], stn: ['Sternum', 'Sternum'], eo: ['EO', 'EO'], io: ['İO', 'IO'], ta: ['TA', 'TA'] },
    img: 'usg-rifpb.jpg', size: [655,573], box: [0,0,655,573], lab: [["m", 130, 215, "Rektus", "Rectus"], ["b", 510, 280, "7. KK", "7th CC"], ["o", 50, 553, "Kaudal", "Caudal"], ["o", 605, 553, "Kranial", "Cranial"]],
    /* Sln 25 Ara 2026: "RFIPB hilal şeklinde yayılacak": LA 7. kıkırdağın kubbesini saran hilal; rektusun derin yüzü ile kıkırdağın ön yüzü arasında, uçlara doğru incelir */
    needle: [[151,30],[424,186]], tip: [429,189], la: { cx: 515, cy: 180, rx: 112, ry: 22, rot: 10 }, art: [],
    laIn: [[415,190],[430,182],[445,175],[460,170],[475,167],[490,165],[505,164],[520,165],[535,166],[550,169],[565,174],[580,183],[595,194],[610,207],[625,221],[625,221],[610,211],[595,201],[580,193],[565,186],[550,184],[535,182],[520,181],[505,180],[490,179],[475,179],[460,180],[445,182],[430,186],[415,190]],
    ev: [[0, 3000, ['İğne kaudalden kraniyale düzlem içi, rektusun içinden.', 'The needle advances caudal to cranial in plane, through rectus.']],
      [3000, 5200, ['1. Uç rektus ile 7. kıkırdak arasında.', '1. The tip lies between rectus and the 7th cartilage.']],
      [5200, 7800, ['2. LA rektusu kıkırdaktan kaldırır.', '2. LA lifts rectus off the cartilage.']],
      [7800, 11000, ['3. LA ince tabaka halinde yayılır; kıkırdağa ve kasa girmez.', '3. LA spreads as a thin layer; it stays out of cartilage and muscle.']]],
    refs: 'Tulgar 2023 J Clin Anesth 10.1016/j.jclinane.2023.111163; Danisan 2026 Surg Endosc 10.1007/s00464-026-12787-5',
    src: ['Gerçek kare: Danisan HG ve ark. Surg Endosc 2026;40(7):5760–5768, Şekil 1 (CC BY 4.0). İğne ve LA çizimi temsilîdir.', 'Real frame: Danisan HG et al. Surg Endosc 2026;40(7):5760–5768, Figure 1 (CC BY 4.0). Needle and LA drawing are illustrative.']
  },
  sci: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas/plevra dışı; 25 Ara 2026) */
    la3fix: { off: [5.0,3.0,2.0], fit: [0.4783,0.4783,0.1623] },
    pkg: 'glt', name: ['Subgluteal siyatik sinir bloğu', 'Subgluteal sciatic nerve block'],
    title: ['Sanal prob · Subgluteal siyatik blok (sağ, BT ile İT arası, enine)', 'Virtual probe · Subgluteal sciatic block (right, between GT and IT, transverse)'],
    /* hasta yan/yüzüstü; prob büyük trokanter (BT) ile iskial tüberosite (İT) arasında, gluteal kıvrım düzeyinde enine; iğne lateralden mediale düzlem içi, gluteus maksimusun içinden; uç sinirin lateral kenarında, subgluteal boşlukta; LA sinirin çevresini sarar (Karmakar 2007; Danisan 2022) */
    up: [0, 0, -1], pn: [0, 1, 0], tgt: [-92, -42, 760], tip3: [-95, -42, 760], la3: { at: [-92, -42, 760], r: [12, 12, 4] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 80, nerve: 'n:sci', anchors: [['gmx', [320, 150]], ['fem', [139, 372]]],
    names: { gmx: ['GMaks', 'GMax'], gmd: ['GMed', 'GMed'], fem: ['BT', 'GT'], hip: ['İT', 'IT'], qf: ['KF', 'QF'], am: ['AM', 'AM'], bfl: ['BF', 'BF'], st: ['ST', 'ST'], smb: ['SM', 'SM'], 'n:sci': ['Siyatik', 'Sciatic'] },
    img: 'usg-sci.jpg', size: [700,669], box: [0,0,700,669], lab: [["m", 320, 150, "GMaks", "GMax"], ["b", 139, 372, "BT", "GT"], ["b", 575, 385, "İT", "IT"], ["n", 456, 303, "Siyatik", "Sciatic"], ["o", 48, 20, "Lateral", "Lateral"], ["o", 652, 20, "Medial", "Medial"]],
    needle: [[85,118],[396,284]], tip: [402,287], la: { cx: 428, cy: 287, rx: 78, ry: 32, rot: 0 }, art: [],
    ev: [[0, 3000, ['İğne lateralden mediale düzlem içi, gluteus maksimusun içinden.', 'The needle advances lateral to medial in plane, through gluteus maximus.']],
      [3000, 5200, ['1. Test dozu: LA sinirin lateral kenarında, subgluteal boşlukta görünür.', '1. Test dose: LA appears at the lateral edge of the nerve, in the subgluteal space.']],
      [5200, 7800, ['2. LA sinirin üstüne ve altına yayılır.', '2. LA spreads over and under the nerve.']],
      [7800, 11000, ['3. LA siniri sarar; kasa ve sinir içine girmez.', '3. LA surrounds the nerve; it stays out of muscle and the nerve itself.']]],
    refs: 'Karmakar 2007 Br J Anaesth 10.1093/bja/ael364; Danisan 2022 J Vasc Interv Radiol 10.1016/j.jvir.2021.10.018',
    src: ['Gerçek kare: Fahim HM ve ark. Anesth Pain Med 2023;13(6):e142479, Şekil 2 (CC BY 4.0). İğne ve LA çizimi temsilîdir.', 'Real frame: Fahim HM et al. Anesth Pain Med 2023;13(6):e142479, Figure 2 (CC BY 4.0). Needle and LA drawing are illustrative.']
  },
  lpb: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas/plevra dışı; 25 Ara 2026) */
    la3fix: { off: [-5.0,6.0,4.0], fit: [0.6561,0.6561,0.1623] },
    pkg: 'kar', cvx: 1, ctx: ['esp'], name: ['Lomber pleksus bloğu (Shamrock)', 'Lumbar plexus block (Shamrock)'],
    title: ['Sanal prob · Lomber pleksus bloğu, Shamrock (sağ, L3–L4, enine)', 'Virtual probe · Lumbar plexus block, Shamrock (right, L3–L4, transverse)'],
    /* hasta yan yatar, blok tarafı üstte; konveks prob iliak krestin üstünde orta aksiller hatta enine, sonra arkaya kaydırılır; üç yaprak: psoas (önde), QL (TÇ ucunda), ES (arkada); iğne arkadan öne düzlem içi, ES ve QL'nin içinden; uç psoasın posteromedial kısmında, TÇ'nin önünde, pleksusun lateralinde; LA psoas içi kompartmanda (Strid 2017; Sauter 2015) */
    up: [-1, 0, 0], pn: [0, 1, 0], tgt: [-46, -70, 972], tip3: [-46, -68, 972], la3: { at: [-46, -70, 972], r: [10, 12, 4] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 120, nerve: 'pso', anchors: [['pso', [255, 232]], ['ql', [414, 188]]],
    names: { l2: ['L2', 'L2'], l3: ['L3', 'L3'], l4: ['L4', 'L4'], pso: ['Psoas', 'Psoas'], ql: ['QL', 'QL'], lng: ['ES', 'ES'], ilc: ['ES', 'ES'], eo: ['EO', 'EO'], io: ['İO', 'IO'], ta: ['TA', 'TA'], kid: ['Böbrek', 'Kidney'], lat: ['LD', 'LD'] },
    img: 'usg-lpb.jpg', size: [704,455], box: [0,0,704,455], lab: [["m", 284, 72, "EO", "EO"], ["m", 345, 104, "İO", "IO"], ["m", 222, 118, "TA", "TA"], ["m", 414, 188, "QL", "QL"], ["m", 255, 232, "Psoas", "Psoas"], ["m", 540, 270, "ES", "ES"], ["b", 418, 312, "TÇ", "TP"], ["b", 276, 378, "L3 cismi", "L3 body"], ["o", 52, 18, "Ön", "Anterior"], ["o", 650, 18, "Arka", "Posterior"]],
    needle: [[566,127],[350,279]], tip: [345,283], la: { cx: 322, cy: 280, rx: 60, ry: 22, rot: 0 }, art: [],
    ev: [[0, 3000, ['İğne arkadan öne düzlem içi, ES ve QL’nin içinden.', 'The needle advances posterior to anterior in plane, through ES and QL.']],
      [3000, 5200, ['1. Uç psoasın arka kısmında, TÇ’nin önünde durur.', '1. The tip stops in the posterior psoas, in front of the TP.']],
      [5200, 7800, ['2. LA psoas içi kompartmanda pleksusun çevresine yayılır.', '2. LA spreads around the plexus in the intrapsoas compartment.']],
      [7800, 11000, ['3. LA psoas içinde kalır; kemiğe, böbreğe ve damara girmez.', '3. LA stays inside psoas; it stays out of bone, kidney and vessels.']]],
    refs: 'Strid 2017 Br J Anaesth 10.1093/bja/aew464; Sauter 2015 Eur J Anaesthesiol 10.1097/EJA.0000000000000265',
    src: ['Gerçek kare: Wang X ve ark. Trials 2023;24:596, Şekil 3 (CC BY 4.0). İğne ve LA çizimi temsilîdir.', 'Real frame: Wang X et al. Trials 2023;24:596, Figure 3 (CC BY 4.0). Needle and LA drawing are illustrative.']
  },
  saphen: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas/plevra dışı; 25 Ara 2026) */
    la3fix: { off: [2.0,-6.0,-4.0], fit: [1.0000,0.7225,0.6141] },
    pkg: 'acb', name: ['Safen sinir bloğu', 'Saphenous nerve block'],
    title: ['Sanal prob · Safen sinir bloğu (sağ uyluk ortası, medial, enine)', 'Virtual probe · Saphenous nerve block (right mid-thigh, medial, transverse)'],
    /* hasta sırtüstü, uyluk dışa dönük; prob uyluk ortasında medialde enine; sartorius altında femoral arter (FA), safen sinir (SS) arterin anterolateralinde; iğne lateralden düzlem içi, vastus medialis üzerinden sartoriusun altına; LA sinirin çevresinde, arterin lateralinde (Krombach 2007; Manickam 2009) */
    up: [0.6, 0, 0.8], pn: [0, 1, 0], tgt: [-41, -125, 600], tip3: [-43, -125, 600], la3: { at: [-41, -125, 600], r: [4, 14, 3] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 45, nerve: 'n:sn', anchors: [['srt', [470, 325]], ['fa', [405, 450]]],
    names: { srt: ['Sartorius', 'Sartorius'], fa: ['FA', 'FA'], fv: ['FV', 'FV'], vm: ['VM', 'VM'], al: ['AL', 'AL'], am: ['AM', 'AM'], gr: ['Grasilis', 'Gracilis'], fem: ['Femur', 'Femur'], 'n:sn': ['SS', 'SN'], 'n:nvm': ['VMS', 'NVM'] },
    img: 'usg-saphen.jpg', size: [675,504], box: [0,0,675,504], lab: [["m", 470, 325, "Sartorius", "Sartorius"], ["m", 110, 425, "VM", "VM"], ["v", 405, 450, "FA", "FA"], ["n", 318, 432, "SS", "SN"], ["o", 48, 24, "Lateral", "Lateral"], ["o", 628, 24, "Medial", "Medial"]],
    needle: [[0,153],[304,383]], tip: [308,386], la: { cx: 325, cy: 400, rx: 62, ry: 15, rot: 8 }, /* FA lümeni (koyu, atımlı alan) dışlanır */ art: [[405,462,42]],
    ev: [[0, 3000, ['İğne lateralden düzlem içi, vastus medialis üzerinden sartoriusun altına.', 'The needle advances in plane from lateral, over vastus medialis to beneath sartorius.']],
      [3000, 5200, ['1. Test dozu: LA sartoriusun altında, sinirin yanında görünür.', '1. Test dose: LA appears beneath sartorius, next to the nerve.']],
      [5200, 7800, ['2. LA safen siniri kaldırır.', '2. LA lifts the saphenous nerve.']],
      [7800, 11000, ['3. LA siniri sarar; arter ve ven lümenine ve kasa girmez.', '3. LA surrounds the nerve; it stays out of the artery, vein and muscle.']]],
    refs: 'Krombach 2007 Reg Anesth Pain Med 10.1016/j.rapm.2007.04.006; Manickam 2009 Reg Anesth Pain Med 10.1097/aap.0b013e3181bfbf84',
    src: ['Gerçek kare: Siddiqui N ve ark. Cureus 2025;17(6):e86492, Şekil 1 (CC BY 4.0). İğne ve LA çizimi temsilîdir.', 'Real frame: Siddiqui N et al. Cureus 2025;17(6):e86492, Figure 1 (CC BY 4.0). Needle and LA drawing are illustrative.']
  },
  gnb: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas/plevra dışı; 25 Ara 2026) */
    la3fix: { off: [0.0,0.0,-4.0], fit: [0.1422,0.2725,0.8500] },
    sag: 1, pkg: 'diz', name: ['Genikülar sinir bloğu (superomedial)', 'Genicular nerve block (superomedial)'],
    title: ['Sanal prob · Superomedial genikülar sinir bloğu (sağ diz, medial, uzunlamasına)', 'Virtual probe · Superomedial genicular nerve block (right knee, medial, longitudinal)'],
    /* hasta sırtüstü, diz altında yastık; prob dizin medialinde femura paralel, femur gövdesinin medial kondile geçtiği yerde; superomedial genikülar arter (GA) kemik yüzeyinde; iğne proksimalden distale düzlem içi, uç kemik yüzeyinde arterin yanında; LA kemik yüzeyi boyunca vastus medialisin altında (Kim 2019; Kolakkanni 2023) */
    up: [1, 0, 0], pn: [0, 0, 1], tgt: [-36, -84, 412], tip3: [-36, -84, 414], la3: { at: [-36, -84, 410], r: [4, 14, 3] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 40, nerve: 'n:smn', anchors: [['fem', [105, 560]], ['vm', [250, 215]]],
    names: { fem: ['Femur', 'Femur'], tib: ['Tibia', 'Tibia'], vm: ['VM', 'VM'], am: ['AM', 'AM'], srt: ['Sartorius', 'Sartorius'], gr: ['Grasilis', 'Gracilis'], smg: ['GA', 'GA'], dga: ['İGA', 'DGA'], 'n:smn': ['SMGS', 'SMGN'], 'n:sn': ['SS', 'SN'] },
    img: 'usg-gnb.jpg', size: [642,817], box: [0,0,642,817], lab: [["v", 285, 538, "GA", "GA"], ["b", 105, 560, "Medial kondil", "Medial condyle"], ["b", 480, 790, "Femur", "Femur"], ["m", 250, 215, "VM", "VM"], ["o", 52, 70, "Distal", "Distal"], ["o", 580, 70, "Proksimal", "Proximal"]],
    /* iğne kemik yüzeyine, GA'nın 45 px proksimaline kadar uzatıldı (Kolakkanni 2023: uç kemik yüzeyinde, sinire ~2 mm); LA kemik yüzeyinde VM altında ince bant, kemiğe ve arter lümenine girmez */
    needle: [[640,249],[335,529]], tip: [330,533], la: { cx: 318, cy: 530, rx: 125, ry: 30, rot: 27 }, art: [[285,538,9]],
    laIn: [[205,480],[220,484],[235,487],[250,491],[265,496],[280,501],[295,507],[310,514],[325,522],[340,530],[355,539],[370,549],[385,560],[400,571],[415,583],[430,595],[430,598],[415,590],[400,582],[385,574],[370,567],[355,560],[340,552],[325,544],[310,537],[295,529],[280,521],[265,514],[250,506],[235,498],[220,491],[205,484]],
    ev: [[0, 3000, ['İğne proksimalden distale düzlem içi, vastus medialisin altından kemiğe.', 'The needle advances proximal to distal in plane, beneath vastus medialis to the bone.']],
      [3000, 5200, ['1. Uç kemik yüzeyinde, arterin yanında durur.', '1. The tip stops on the bone surface, next to the artery.']],
      [5200, 7800, ['2. LA kemik yüzeyi boyunca açılır.', '2. LA opens along the bone surface.']],
      [7800, 11000, ['3. LA arterle birlikte siniri sarar; arter lümenine, kemiğe ve kasa girmez.', '3. LA surrounds the nerve with the artery; it stays out of the artery lumen, bone and muscle.']]],
    refs: 'Kim 2019 Pain Physician PMID 30921977; Kolakkanni 2023 BMC Musculoskelet Disord 10.1186/s12891-023-06761-8',
    src: ['Gerçek kare: Ramanujam V ve ark. Cureus 2023;15(9):e44550, Şekil 1A (CC BY 3.0). İğne ve LA çizimi temsilîdir.', 'Real frame: Ramanujam V et al. Cureus 2023;15(9):e44550, Figure 1A (CC BY 3.0). Needle and LA drawing are illustrative.']
  },
  ankle: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas/plevra dışı; 25 Ara 2026) */
    la3fix: { off: [0.0,-6.0,-3.0], fit: [0.3206,1.0000,0.6141] },
    pkg: 'aya', name: ['Ayak bileği bloğu, tibial sinir', 'Ankle block, tibial nerve'],
    title: ['Sanal prob · Ayak bileği bloğu, tibial sinir (sağ, medial malleol üstü, enine)', 'Virtual probe · Ankle block, tibial nerve (right, above the medial malleolus, transverse)'],
    /* hasta sırtüstü, bacak dışa dönük; prob medial malleolün hemen üstünde enine; posterior tibial arter (A) iki veniyle (V), tibial sinir (TS) arterin posteriorunda ve derininde; iğne arkadan öne düzlem içi; LA siniri sarar, damarlara girmez (Redborg 2009; Benimeli-Fenollar 2025) */
    up: [1, 0, 0], pn: [0, 1, 0], tgt: [-61, -52, 36], tip3: [-61, -50, 36], la3: { at: [-61, -52, 36], r: [8, 10, 3] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 30, nerve: 'n:tn', anchors: [['tib', [150, 130]], ['pta', [494, 112]]],
    names: { tib: ['Tibia', 'Tibia'], fib: ['Fibula', 'Fibula'], pta: ['A', 'A'], ptv: ['V', 'V'], tp: ['TP', 'TP'], fdl: ['FDL', 'FDL'], fhl: ['FHL', 'FHL'], ach: ['Aşil', 'Achilles'], gsv: ['BSV', 'GSV'], 'n:tn': ['TS', 'TN'], 'n:sn': ['SS', 'SN'] },
    img: 'usg-ankle-sp.jpg', size: [678,440], box: [0,0,678,440], lab: [["b", 150, 130, "Tibia", "Tibia"], ["v", 494, 112, "A", "A"], ["v", 456, 122, "V", "V"], ["v", 534, 128, "V", "V"], ["n", 418, 168, "TS", "TN"], ["o", 48, 420, "Anterior", "Anterior"], ["o", 624, 420, "Posterior", "Posterior"]],
    /* Sln 25 Ara 2026: "usgde iğne damarlar içinden geçiyor": iğne damarların derininden geçer (BlokNavi ipucu: damarların altında kal); uç sinirin arka-derin kenarında; Sln 21:21 "İğneyi biraz geri çek sinire giriyor": uç sinirin dışında, arka kenarına ~1 cm mesafede, LA sinire doğru yayılır */
    needle: [[678,200],[481,187]], tip: [476,186], la: { cx: 450, cy: 180, rx: 58, ry: 22, rot: -8 }, /* posterior tibial arter ve iki ven dışlanır */ art: [[494,112,14],[456,122,11],[534,128,11],[522,142,20]],
    ev: [[0, 3000, ['İğne arkadan öne düzlem içi, arterin arkasından.', 'The needle advances posterior to anterior in plane, behind the artery.']],
      [3000, 5200, ['1. Test dozu: LA sinirin arka kenarında görünür.', '1. Test dose: LA appears at the posterior edge of the nerve.']],
      [5200, 7800, ['2. LA siniri damarlardan ayırır.', '2. LA separates the nerve from the vessels.']],
      [7800, 11000, ['3. LA siniri sarar; arter ve ven lümenine girmez.', '3. LA surrounds the nerve; it stays out of the artery and vein lumens.']]],
    refs: 'Redborg 2009 Reg Anesth Pain Med 10.1097/AAP.0b013e3181a343a2; Benimeli-Fenollar 2025 Clin Pract 10.3390/clinpract15120227',
    src: ['Gerçek kare: Iborra Á ve ark. Front Neurol 2023;14:1135379, Şekil 1 (CC BY 4.0); görüntüdeki iğne damarların yanından geçtiği için silindi. İğne ve LA çizimi temsilîdir.', 'Real frame: Iborra Á et al. Front Neurol 2023;14:1135379, Figure 1 (CC BY 4.0); the needle in the image was removed because it ran next to the vessels. Needle and LA drawing are illustrative.']
  },
  ssn: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas/plevra dışı; 26 Ara 2026) */
    la3fix: { off: [-2.0,6.0,-1.0], fit: [0.6561,0.6561,0.2165] },
    pkg: 'ust', ctx: ['omz', 'isb', 'kol'], camR: 0.62, name: ['Supraskapular sinir bloğu (posterior)', 'Suprascapular nerve block (posterior)'],
    title: ['Sanal prob · Supraskapular sinir bloğu (sağ, supraspinöz fossa, posterior)', 'Virtual probe · Suprascapular nerve block (right, supraspinous fossa, posterior)'],
    /* hasta oturur; prob skapula spinasının üstünde, spinaya paralel, supraspinöz fossada; trapez ve supraspinatusun altında fossa tabanı, supraskapular sinir (SSS) tabanda; iğne düzlem içi, uç supraspinatusun altında kemik tabanda sinirin yanında; LA kas ile kemik arasında fossa tabanı boyunca (Chan 2011; Saravanan 2022) */
    up: [0, 0.5, -0.87], pn: [0, 0.87, 0.5], tgt: [-105, -57, 1323], tip3: [-103, -57, 1323], la3: { at: [-105, -57, 1323], r: [12, 8, 3] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 70, nerve: 'n:ssn', anchors: [['trt', [390, 92]], ['scap', [120, 385]]],
    names: { trt: ['Trapez', 'Trapezius'], ssp: ['Supraspinatus', 'Supraspinatus'], isp: ['İnfraspinatus', 'Infraspinatus'], scap: ['Skapula', 'Scapula'], clav: ['Klavikula', 'Clavicle'], hum: ['Humerus', 'Humerus'], ssa: ['SSA', 'SSA'], 'n:ssn': ['SSS', 'SSN'] },
    img: 'usg-ssn.jpg', size: [665,504], box: [0,0,665,504], lab: [["m", 390, 92, "Trapez", "Trapezius"], ["m", 250, 255, "Supraspinatus", "Supraspinatus"], ["b", 120, 385, "Skapula", "Scapula"], ["n", 395, 402, "SSS", "SSN"], ["o", 45, 484, "Medial", "Medial"], ["o", 615, 484, "Lateral", "Lateral"]],
    /* Sln 26 Ara 2026: "iğneyi 1 cm geri çek": derinlik 70 mm / 504 px, 1 cm ≈ 72 px iğne doğrultusunda geri */
    needle: [[0,120],[322,310]], tip: [328,313], la: { cx: 485, cy: 332, rx: 140, ry: 24, rot: 8 }, art: [],
    ev: [[0, 3000, ['İğne düzlem içi, trapez ve supraspinatusun içinden fossa tabanına.', 'The needle advances in plane, through trapezius and supraspinatus to the floor of the fossa.']],
      [3000, 5200, ['1. Uç kemik tabanda, sinirin yanında durur.', '1. The tip stops on the bony floor, next to the nerve.']],
      [5200, 7800, ['2. LA supraspinatusu kemikten kaldırır.', '2. LA lifts supraspinatus off the bone.']],
      [7800, 11000, ['3. LA fossa tabanı boyunca siniri sarar; kasa ve kemiğe girmez.', '3. LA surrounds the nerve along the floor of the fossa; it stays out of muscle and bone.']]],
    refs: 'Chan 2011 Reg Anesth Pain Med 10.1097/AAP.0b013e3182204ec0; Saravanan 2022 Saudi J Anaesth 10.4103/sja.sja_782_21',
    src: ['Gerçek kare: Toubasi A ve ark. Cureus 2023;15(11):e49670, Şekil 1 (CC BY 4.0). İğne ve LA çizimi temsilîdir.', 'Real frame: Toubasi A et al. Cureus 2023;15(11):e49670, Figure 1 (CC BY 4.0). Needle and LA drawing are illustrative.']
  },
  cpb: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas/plevra dışı; 26 Ara 2026) */
    la3fix: { off: [0.0,0.0,-3.0], fit: [1.0000,1.0000,1.0000] },
    sag: 1, pkg: 'ust', ctx: ['isb', 'omz', 'gog'], camR: 0.62, name: ['Klavipektoral fasyal plan bloğu', 'Clavipectoral fascial plane block'],
    title: ['Sanal prob · Klavipektoral fasyal plan bloğu (sağ, klavikula ortası, sagital)', 'Virtual probe · Clavipectoral fascial plane block (right, mid-clavicle, sagittal)'],
    /* hasta sırtüstü; prob klavikula ortasında, klavikulaya dik (sagital); klavikula ve akustik gölgesi, kaudalde pektoralis majör ve subklavius; iğne kaudalden kraniyale düzlem içi, uç klavikulanın ön yüzünde, pektoralis majör ile kemik arasında; LA klavikulanın ön-üst periostu ve yüzeyel kas planı boyunca (Labandeyra 2024; Metinyurt 2021) */
    up: [0, 0, 1], pn: [1, 0, 0], tgt: [-75, -129, 1333], tip3: [-75, -129, 1331], la3: { at: [-75, -129, 1334], r: [10, 12, 2.5] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 35, nerve: 'clav', anchors: [['pmj', [215, 92]], ['clav', [615, 150]]],
    names: { clav: ['Klavikula', 'Clavicle'], pmj: ['PMaj', 'PMaj'], pmin: ['PMin', 'PMin'], scl: ['Subklavius', 'Subclavius'], r1: ['1. kosta', '1st rib'], r2: ['2. kosta', '2nd rib'], pleura: ['Plevra', 'Pleura'], scv: ['SKV', 'SCV'], sca: ['SKA', 'SCA'] },
    img: 'usg-cpb-sp.jpg', size: [704,407], box: [0,0,704,407], lab: [["m", 215, 92, "PMaj", "PMaj"], ["m", 165, 215, "Subklavius", "Subclavius"], ["b", 615, 150, "Klavikula", "Clavicle"], ["m", 175, 335, "İK", "IC"], ["o", 46, 18, "Kaudal", "Caudal"], ["o", 654, 18, "Kraniyal", "Cranial"]],
    /* Sln 26 Ara 2026: "iğneyi 1 cm geri çek": derinlik 35 mm / 407 px, 1 cm ≈ 116 px iğne doğrultusunda geri */
    needle: [[0,103],[273,163]], tip: [279,164], la: { cx: 340, cy: 172, rx: 72, ry: 11, rot: 8 }, art: [],
    ev: [[0, 3000, ['İğne kaudalden kraniyale düzlem içi, pektoralis majörün içinden.', 'The needle advances caudal to cranial in plane, through pectoralis major.']],
      [3000, 5200, ['1. Uç klavikulanın ön yüzüne değer.', '1. The tip touches the front of the clavicle.']],
      [5200, 7800, ['2. LA kası kemikten kaldırır.', '2. LA lifts the muscle off the bone.']],
      [7800, 11000, ['3. LA klavikula boyunca yayılır; kemiğe, kasa ve plevraya girmez.', '3. LA spreads along the clavicle; it stays out of bone, muscle and pleura.']]],
    refs: 'Labandeyra 2024 Reg Anesth Pain Med 10.1136/rapm-2023-104785; Metinyurt 2021 J Clin Anesth 10.1016/j.jclinane.2021.110197',
    src: ['Gerçek kare: Kukreja P ve ark. Cureus 2020;12(7):e9072, Şekil 3 (CC BY 3.0); görüntüdeki iğnenin ucu, çizilen iğne 1 cm geri çekildiği için silindi. İğne ve LA çizimi temsilîdir.', 'Real frame: Kukreja P et al. Cureus 2020;12(7):e9072, Figure 3 (CC BY 3.0); the tip of the needle in the image was removed because the drawn needle was pulled back 1 cm. Needle and LA drawing are illustrative.']
  },
  axn: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas/plevra dışı; 26 Ara 2026) */
    la3fix: { off: [5.0,3.0,-2.0], fit: [0.5314,0.5314,0.2165] },
    sag: 1, pkg: 'omz', ctx: ['ust', 'isb', 'kol'], camR: 0.62, name: ['Aksiller sinir bloğu', 'Axillary nerve block'],
    title: ['Sanal prob · Aksiller sinir bloğu (sağ omuz arkası, dörtgen boşluk, uzunlamasına)', 'Virtual probe · Axillary nerve block (back of the right shoulder, quadrangular space, longitudinal)'],
    /* hasta oturur ya da yan yatar; prob omuz arkasında humerusa paralel, deltoidin altında dörtgen boşlukta; aksiller sinir (AS) posterior sirkumfleks humeral arterin (PSHA) yanında, teres minörün üstünde, humerus boynuna yakın; iğne kraniyalden kaudale düzlem içi, uç sinirin yanında, arterden uzak; LA dörtgen boşluk boyunca (Chong 2026; Saravanan 2022) */
    up: [0, 0, -1], pn: [1, 0, 0], tgt: [-162, -64, 1290.5], tip3: [-162, -64, 1292.5], la3: { at: [-162, -64, 1290.5], r: [10, 8, 3] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 75, nerve: 'n:axn', anchors: [['dsp', [200, 130]], ['tmi', [330, 392]]],
    names: { dsp: ['Deltoid', 'Deltoid'], dac: ['Deltoid', 'Deltoid'], tmi: ['TMin', 'TMin'], tma: ['TMaj', 'TMaj'], trl: ['Triseps', 'Triceps'], hum: ['Humerus', 'Humerus'], scap: ['Skapula', 'Scapula'], pch: ['PSHA', 'PCHA'], 'n:axn': ['AS', 'AN'] },
    img: 'usg-axn.jpg', size: [674,504], box: [0,0,674,504], lab: [["m", 200, 130, "Deltoid", "Deltoid"], ["n", 418, 298, "AS", "AN"], ["v", 490, 315, "PSHA", "PCHA"], ["m", 330, 392, "TMin", "TMin"], ["b", 400, 482, "Humerus", "Humerus"], ["o", 46, 18, "Kraniyal", "Cranial"], ["o", 628, 18, "Kaudal", "Caudal"]],
    /* karedeki iğne sinirin altından humerusa kadar iniyordu; çizimde uç sinirin kraniyal kenarında, arterden uzak durur; PSHA lümeni dışlanır */
    needle: [[36,172],[380,297]], tip: [385,299], la: { cx: 395, cy: 299, rx: 75, ry: 26, rot: 9 }, art: [[490,315,18]],
    ev: [[0, 3000, ['İğne kraniyalden kaudale düzlem içi, deltoidin içinden.', 'The needle advances cranial to caudal in plane, through deltoid.']],
      [3000, 5200, ['1. Uç deltoidin altında, sinirin yanında durur.', '1. The tip stops beneath deltoid, next to the nerve.']],
      [5200, 7800, ['2. LA dörtgen boşlukta siniri sarar.', '2. LA surrounds the nerve in the quadrangular space.']],
      [7800, 11000, ['3. LA arter lümenine, kasa ve kemiğe girmez.', '3. LA stays out of the artery lumen, muscle and bone.']]],
    refs: 'Chong 2026 Reg Anesth Pain Med 10.1136/rapm-2026-107774; Saravanan 2022 Saudi J Anaesth 10.4103/sja.sja_782_21',
    src: ['Gerçek kare: Toubasi A ve ark. Cureus 2023;15(11):e49670, Şekil 2 (CC BY 4.0). İğne ve LA çizimi temsilîdir.', 'Real frame: Toubasi A et al. Cureus 2023;15(11):e49670, Figure 2 (CC BY 4.0). Needle and LA drawing are illustrative.']
  },
  sgb: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas/plevra dışı; 26 Ara 2026) */
    la3fix: { off: [-5.0,0.0,-1.0], fit: [0.7290,0.7290,0.2597] },
    pkg: 'boy', ctx: ['isb'], name: ['Stellat ganglion bloğu (C6)', 'Stellate ganglion block (C6)'],
    title: ['Sanal prob · Stellat ganglion bloğu (sağ, C6, enine)', 'Virtual probe · Stellate ganglion block (right, C6, transverse)'],
    /* hasta sırtüstü, baş hafif karşıya dönük; prob C6 düzeyinde boynun önünde enine; SKM, internal juguler ven (İJV), karotis (KA), C6 ön tüberkülü ve longus colli (LCo); iğne lateralden mediale düzlem içi, karotisin arkasından; uç longus collinin ön yüzünde, prevertebral fasyanın altında; LA longus colli üzerinde, kasa ve damara girmez (Gofeld 2009; Narouze 2014) */
    up: [-0.6, 0, 0.8], pn: [0, 1, 0], tgt: [-18, -95, 1393], tip3: [-20, -95, 1393], la3: { at: [-18, -95, 1393], r: [8, 12, 2.5] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 40, nerve: 'n:sym', anchors: [['scm', [122, 82]], ['lcv', [228, 290]]],
    names: { c5: ['C5', 'C5'], c6: ['C6', 'C6'], c7: ['C7', 'C7'], scm: ['SKM', 'SCM'], ijv: ['İJV', 'IJV'], cca: ['KA', 'CA'], ccu: ['KA', 'CA'], lcv: ['LCo', 'LCo'], lci: ['LCo', 'LCo'], lca: ['LCa', 'LCa'], asc: ['AS', 'AS'], msc: ['OS', 'MS'], va: ['VA', 'VA'], ita: ['İTA', 'ITA'], tra: ['Trakea', 'Trachea'], 'n:sym': ['SG hedefi', 'SG target'], 'n:sg': ['SG', 'SG'] },
    img: 'usg-sgb2.jpg', size: [720,485], box: [0,0,720,485], lab: [["m", 122, 82, "SKM", "SCM"], ["v", 118, 150, "İJV", "IJV"], ["v", 240, 180, "KA", "CA"], ["m", 432, 182, "Tiroid", "Thyroid"], ["b", 62, 285, "ÖT", "AT"], ["m", 228, 290, "LCo", "LCo"], ["n", 205, 250, "SG hedefi", "SG target"], ["o", 52, 20, "Lateral", "Lateral"], ["o", 668, 20, "Medial", "Medial"]],
    needle: [[0,161],[180,248]], tip: [185,250], la: { cx: 222, cy: 262, rx: 62, ry: 13, rot: 6 }, /* İJV ve karotis lümenleri dışlanır */ art: [[240,180,46],[118,175,22]],
    ev: [[0, 3000, ['İğne lateralden mediale düzlem içi, karotisin arkasından.', 'The needle advances lateral to medial in plane, behind the carotid.']],
      [3000, 5200, ['1. Uç longus collinin ön yüzünde, fasyanın altında.', '1. The tip lies on the front of longus colli, beneath the fascia.']],
      [5200, 7800, ['2. LA longus colli üzerinde yayılır.', '2. LA spreads over longus colli.']],
      [7800, 11000, ['3. LA kasa, damarlara ve tiroide girmez; kaudale yayılır.', '3. LA stays out of muscle, vessels and thyroid; it spreads caudally.']]],
    refs: 'Dadali 2026 Medicina 10.3390/medicina62091784; Gofeld 2009 Reg Anesth Pain Med 10.1097/AAP.0b013e3181b494de; Narouze 2014 Curr Pain Headache Rep 10.1007/s11916-014-0424-5',
    src: ['Gerçek kare: Dadali S ve ark. Medicina (Kaunas) 2026;62(9):1784, Şekil 2A (CC BY 4.0). Yazılar ve ok silindi, görüntü yatay çevrildi (lateral solda). İğne ve LA çizimi temsilîdir.', 'Real frame: Dadali S et al. Medicina (Kaunas) 2026;62(9):1784, Figure 2A (CC BY 4.0). Labels and arrow removed, image mirrored (lateral on the left). Needle and LA drawing are illustrative.']
  },
  scp: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı, LA hedeften en çok 5 mm kayar; 31 Ara 2026): damar 5,1, kemik 5,0, kas 1,3 (≥1) */
    la3fix: { off: [-5.0,-3.0,-4.0], fit: [0.6561,0.6561,0.3247] },
    /* Servikal pleksus bloğu, ara (intermediate) yaklaşım, sağ, C4 (31 Ara 2026, Sln: "Servikal pleksus bloğu: Nerveblox'un 12 bölgesinden BlokNavi'de olmayan tek bölge bu.").
       Hasta sırtüstü, baş karşı tarafa dönük; lineer prob boynun posterolateralinde, SKM'nin arka kenarının orta noktasında (C4, tiroid kıkırdağının üst kenarı düzeyi), enine.
       İğne lateralden mediale düzlem içi; uç SKM'nin derin yüzü ile prevertebral fasyanın örttüğü orta skalen/levator skapula arasındaki intermüsküler planda (ara blok: derin servikal fasyanın yüzeyel yaprağının derini, prevertebral fasyanın yüzeyi).
       LA bu planda kraniokaudal yayılır, prevertebral fasyayı geçmez; kasa ve damara girmez (Kim 2018; Seidel 2015; Rössel 2019). Yüzeyel blokta LA SKM'nin arka kenarında yatırım fasyasının hemen altına ya da deri altına verilir (Pandit 2003). */
    pkg: 'boy', ctx: ['isb'], camR: 0.5, name: ['Servikal pleksus bloğu (ara, C4)', 'Cervical plexus block (intermediate, C4)'],
    title: ['Sanal prob · Servikal pleksus bloğu (sağ, C4, ara yaklaşım)', 'Virtual probe · Cervical plexus block (right, C4, intermediate approach)'],
    up: [-0.82, 0, 0.57], upFixed: 1, pn: [0, 1, 0], tgt: [-42,-83, 1418], tip3: [-43.15, -82.1, 1418], la3: { at: [-42,-82.5, 1418], r: [9, 14, 2] },
    laShiftMax: 5, tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 30, nerve: 'n:sct', anchors: [['scm', [474, 86]], ['ijv', [584, 160]]],
    /* süperfisyal servikal pleksus dalları BodyParts3D'de yoktur: SKM'nin arka kenarının orta noktasından (punctum nervosum) çıkan şematik yollar (BP3D mm); frenik sinir anterior skalenin önünde, prevertebral fasyanın derininde */
    nerves: [
      ['sct', 1.4, [[-41, -84, 1420], [-44, -85, 1419], [-46, -87, 1418]]],
      ['gan', 1.0, [[-46, -87, 1420], [-49, -91, 1432], [-50, -95, 1450], [-50, -97, 1470], [-49, -96, 1495]]],
      ['lon', 0.8, [[-46, -86, 1422], [-48, -81, 1440], [-50, -73, 1460], [-48, -63, 1485]]],
      ['tcn', 0.8, [[-46, -88, 1417], [-48, -97, 1416], [-43, -108, 1414], [-33, -115, 1412], [-20, -118, 1410]]],
      ['scn', 1.0, [[-46, -87, 1415], [-52, -89, 1398], [-60, -96, 1378], [-70, -106, 1360]]],
      ['phr', 1.0, [[-31, -88, 1430], [-31, -89, 1418], [-31, -93, 1395], [-31, -97, 1378]]]
    ],
    names: { c4: ['C4', 'C4'], c5: ['C5', 'C5'], c3: ['C3', 'C3'], scm: ['SKM', 'SCM'], lev: ['LS', 'LS'], ijv: ['İJV', 'IJV'], ccu: ['KA', 'CA'], cca: ['KA', 'CA'], lca: ['LCa', 'LCa'], lcs: ['LCo', 'LCo'], lcv: ['LCo', 'LCo'], asc: ['AS', 'AS'], sa: ['AS', 'AS'], msc: ['OS', 'MS'], sm: ['OS', 'MS'], va: ['VA', 'VA'], omo: ['OH', 'OH'],
      'n:sct': ['Servikal pleksus', 'Cervical plexus'], 'n:gan': ['BAS', 'GAN'], 'n:lon': ['KOS', 'LON'], 'n:tcn': ['TS', 'TCN'], 'n:scn': ['SKS', 'SCN'], 'n:phr': ['Frenik', 'Phrenic'],
      'd:ejv': ['EJV', 'EJV'], 'd:ajv': ['AJV', 'AJV'], 'd:sta': ['STA', 'STA'], 'd:tca': ['TSA', 'TCA'], 'n:cn11': ['XI', 'XI'], 'n:cn7c': ['VII', 'VII'], 'n:cn10': ['X', 'X'], 'n:ansa': ['Ansa', 'Ansa'], 'n:sym': ['Sempatik', 'Sympathetic'] },
    img: 'usg-icpb2-sp.jpg', size: [774, 513], box: [0, 0, 774, 513], lab: [["m", 474, 86, "SKM", "SCM"], ["v", 584, 168, "İJV", "IJV"], ["v", 679, 190, "KA", "CCA"], ["b", 354, 300, "TÇ", "TP"], ["n", 214, 176, "Hedef", "Target"], ["o", 52, 20, "Lateral", "Lateral"], ["o", 700, 20, "Medial", "Medial"]],
    needle: [[0, 100], [197, 146]], tip: [197, 148], /* 1 Oca 2027, Sln: "İğneyi 1 mm geri çek": uç iğne yolu boyunca 1 mm (~17 px; kare 513 px / 30 mm) geri; 3B'de tip3 iğne yolu boyunca ~1 mm geri (iğne boyu 28,7 → 27,6 mm; uç en yakın kastan 2,1 mm, damardan 14 mm). Karedeki yeşil iğne işaretinin yeni uçtan ötesi kopyada silindi (usg-icpb2-sp.jpg; asıl usg-icpb2.jpg korunur) */ la: { cx: 208, cy: 158, rx: 70, ry: 12, rot: 8 }, /* karotis ve İJV lümenleri dışlanır */ art: [[679, 190, 58], [584, 152, 30]],
    ev: [[0, 3000, ['İğne lateralden mediale düzlem içi, SKM\'nin arka kenarının derinine.', 'The needle advances lateral to medial in plane, deep to the posterior border of the SCM.']],
      [3000, 5200, ['1. Uç SKM ile derin kaslar arasındaki planda; test dozu.', '1. The tip lies in the plane between the SCM and the deep muscles; test dose.']],
      [5200, 7800, ['2. LA SKM\'nin derin yüzünde ince bir tabaka hâlinde açılır.', '2. LA opens as a thin layer on the deep surface of the SCM.']],
      [7800, 11000, ['3. LA kraniokaudal yayılır; prevertebral fasyayı geçmez, kasa ve damara girmez.', '3. LA spreads craniocaudally; it does not cross the prevertebral fascia or enter muscle or vessels.']]],
    refs: 'Kim 2018 Korean J Anesthesiol 10.4097/kja.d.18.00143; Seidel 2015 Anaesthesist 10.1007/s00101-015-0018-6; Rössel 2019 BMC Anesthesiol 10.1186/s12871-019-0890-8; Pandit 2003 Br J Anaesth 10.1093/bja/aeg250',
    src: ['Gerçek kare: Rössel T ve ark. BMC Anesthesiol 2019;19:218, Şekil 2B (CC BY 4.0). Harf etiketleri silindi, görüntü yatay çevrildi (lateral solda), yeşil iğne işaretinin ucu kısaltıldı; renkli çizgiler ve yeşil iğne işareti yazarlarındır. İğne ve LA çizimi temsilîdir.', 'Real frame: Rössel T et al. BMC Anesthesiol 2019;19:218, Figure 2B (CC BY 4.0). Letter labels removed, image mirrored (lateral on the left), tip of the green needle mark shortened; the coloured lines and green needle mark are the authors\'. Needle and LA drawing are illustrative.']
  },
  fam: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas/plevra dışı; 26 Ara 2026) */
    la3fix: { off: [-2.0,-6.0,-4.0], fit: [0.3138,0.3138,0.2597] },
    pkg: 'onk', ctx: ['kol', 'ust'], camR: 0.62, name: ['Önkol ortası, radial sinir bloğu', 'Mid-forearm radial nerve block'],
    title: ['Sanal prob · Radial sinir bloğu (sağ önkol ortası, enine)', 'Virtual probe · Radial nerve block (right mid-forearm, transverse)'],
    /* hasta sırtüstü, kol yanda, avuç yukarıda; prob önkol ortasında radial tarafta enine; yüzeyel radial sinir brakioradialisin altında, radial arterin (RA) lateralinde; iğne lateralden düzlem içi; LA siniri sarar, artere girmez (McCartney 2007; Liebmann 2006) */
    up: [-0.5, 0, 0.87], pn: [0, 1, 0], tgt: [-265, -94, 900], tip3: [-267, -94, 900], la3: { at: [-265, -94, 900], r: [6, 10, 2.5] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 30, nerve: 'n:srn', anchors: [['rad', [290, 600]], ['ra', [667, 238]]],
    names: { rad: ['Radius', 'Radius'], uln: ['Ulna', 'Ulna'], brr: ['BR', 'BR'], ecl: ['EKRL', 'ECRL'], ecb: ['EKRB', 'ECRB'], fcr: ['FKR', 'FCR'], fds: ['FDS', 'FDS'], fpl: ['FPL', 'FPL'], ra: ['RA', 'RA'], ua: ['UA', 'UA'], 'n:srn': ['Radial sinir', 'Radial nerve'], 'n:mn': ['Median s.', 'Median n.'] },
    img: 'usg-fam.jpg', size: [733,703], box: [0,0,733,703], lab: [["n", 429, 338, "Radial sinir", "Radial nerve"], ["v", 667, 238, "RA", "RA"], ["b", 290, 600, "Radius", "Radius"], ["o", 52, 22, "Lateral", "Lateral"], ["o", 680, 22, "Medial", "Medial"]],
    needle: [[0,217],[353,325]], tip: [359,327], la: { cx: 440, cy: 335, rx: 105, ry: 58, rot: 0 }, /* radial arter lümeni dışlanır */ art: [[667,238,18]],
    ev: [[0, 3000, ['İğne lateralden düzlem içi, brakioradialisin altına.', 'The needle advances in plane from lateral, beneath brachioradialis.']],
      [3000, 5200, ['1. Uç sinirin lateral kenarında durur.', '1. The tip stops at the lateral edge of the nerve.']],
      [5200, 7800, ['2. LA siniri kaldırır.', '2. LA lifts the nerve.']],
      [7800, 11000, ['3. LA siniri sarar; artere ve kasa girmez.', '3. LA surrounds the nerve; it stays out of the artery and muscle.']]],
    refs: 'McCartney 2007 Reg Anesth Pain Med 10.1016/j.rapm.2007.02.011; Liebmann 2006 Ann Emerg Med 10.1016/j.annemergmed.2006.04.014',
    src: ['Gerçek kare: Gawel RJ ve ark. POCUS J 2025;10(2), Şekil 2A (CC BY 4.0). İğne ve LA çizimi temsilîdir.', 'Real frame: Gawel RJ et al. POCUS J 2025;10(2), Figure 2A (CC BY 4.0). Needle and LA drawing are illustrative.']
  },
  rib: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas/plevra dışı; 26 Ara 2026) */
    la3fix: { off: [-2.0,-3.0,-1.0], fit: [0.2542,0.2542,0.3247] },
    sag: 1, pkg: 'pvb', ctx: ['esp', 'ust', 'gog'], name: ['Romboid interkostal blok', 'Rhomboid intercostal block'],
    title: ['Sanal prob · Romboid interkostal blok (sağ, skapulanın medial kenarı, oblik sagital)', 'Virtual probe · Rhomboid intercostal block (right, medial border of the scapula, oblique sagittal)'],
    /* hasta oturur ya da yan yatar, kol önde; prob skapulanın medial kenarının hemen medialinde, T5–T6 düzeyinde oblik sagital; trapez, romboid majör, interkostal kaslar, kosta ve plevra; iğne kraniyalden kaudale düzlem içi; uç romboid majör ile interkostal kaslar arasında, kosta üzerinde; LA bu planda kostalar boyunca yayılır, kasa ve plevraya girmez (Elsharkawy 2016; Elsharkawy 2018) */
    up: [0, 0, -1], pn: [1, 0, 0], tgt: [-60, -3.5, 1240], tip3: [-60, -3.5, 1242], la3: { at: [-60, -3.5, 1240], r: [12, 14, 2] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 50, nerve: 'r6', anchors: [['rhm', [400, 176]], ['r6', [600, 245]]],
    names: { t4: ['T4', 'T4'], t5: ['T5', 'T5'], t6: ['T6', 'T6'], t7: ['T7', 'T7'], lng: ['ESK', 'ESM'], ilc: ['İliokostalis', 'Iliocostalis'], spn: ['Spinalis', 'Spinalis'], ssp: ['Semispinalis', 'Semispinalis'], rhm: ['Romboid majör', 'Rhomboid major'], trp: ['Trapez', 'Trapezius'], r4: ['Kosta', 'Rib'], r5: ['Kosta', 'Rib'], r6: ['Kosta', 'Rib'], r7: ['Kosta', 'Rib'], pleura: ['Plevra', 'Pleura'] },
    img: 'usg-rib.jpg', size: [672,370], box: [0,0,672,370], lab: [["m", 430, 98, "Trapez", "Trapezius"], ["m", 400, 176, "Romboid majör", "Rhomboid major"], ["m", 215, 290, "İnterkostal", "Intercostal"], ["b", 600, 245, "Kosta", "Rib"], ["o", 420, 330, "Plevra", "Pleura"], ["o", 50, 352, "Kranial", "Cranial"], ["o", 620, 352, "Kaudal", "Caudal"]],
    needle: [[0,60],[146,216]], tip: [150,220], la: { cx: 200, cy: 227, rx: 115, ry: 14, rot: -3 }, art: [],
    ev: [[0, 3000, ['İğne kraniyalden kaudale düzlem içi, trapez ve romboidden.', 'The needle advances cranial to caudal in plane, through trapezius and rhomboid.']],
      [3000, 5200, ['1. Uç romboidin altında, interkostal kasların üstündedir.', '1. The tip lies beneath rhomboid, on top of the intercostals.']],
      [5200, 7800, ['2. LA romboidi interkostal kaslardan ayırır.', '2. LA separates rhomboid from the intercostal muscles.']],
      [7800, 11000, ['3. LA plan boyunca kostalar üzerinde yayılır; kasa ve plevraya girmez.', '3. LA spreads along the plane over the ribs; it stays out of muscle and pleura.']]],
    refs: 'Elsharkawy 2016 Anaesthesia 10.1111/anae.13498; Elsharkawy 2018 Reg Anesth Pain Med 10.1097/AAP.0000000000000824',
    src: ['Gerçek kare: Toda C ve ark. Ochsner J 2021;21(2):214–216, Şekil 2 (CC BY 4.0). Karedeki koyu cep gerçek LA birikimidir; iğne çizimi temsilîdir.', 'Real frame: Toda C et al. Ochsner J 2021;21(2):214–216, Figure 2 (CC BY 4.0). The dark pocket is the real LA deposit; the needle drawing is illustrative.']
  },
  uas: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas/plevra dışı; 26 Ara 2026) */
    la3fix: { off: [-2.0,6.0,-4.0], fit: [0.7290,0.7290,0.2165] },
    pkg: 'kol', ctx: ['ust', 'onk', 'omz', 'isb'] /* isb: omuzun üst kasları (trapez üst lifleri, levator, romboid minör) */, camR: 0.62, name: ['Kol ortası, radial sinir bloğu', 'Mid-humeral radial nerve block'],
    title: ['Sanal prob · Radial sinir bloğu (sağ kol ortası, posterolateral, enine)', 'Virtual probe · Radial nerve block (right mid-humerus, posterolateral, transverse)'],
    /* hasta sırtüstü ya da yan yatar, kol göğüs üstünde; prob kol ortasında posterolateral, humerusa dik (enine); triseps altında spiral olukta radial sinir, humerusun hemen üstünde, profunda brakii damarlarına yakın; iğne lateralden mediale düzlem içi; uç sinirin yanında, LA siniri sarar, kasa ve damara girmez (Foxall 2007; Balaban 2019) */
    up: [-0.5, 0, -0.87], pn: [0, 1, 0], tgt: [-213.5, -49.6, 1096], tip3: [-215.5, -49.6, 1096], la3: { at: [-211, -50, 1096], r: [7, 12, 3] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 35, nerve: 'n:rn', anchors: [['hum', [361, 470]], ['n:rn', [355, 350]]],
    names: { hum: ['Humerus', 'Humerus'], trm: ['Triseps', 'Triceps'], trs: ['Triseps', 'Triceps'], trl: ['Triseps', 'Triceps'], brl: ['Brakialis', 'Brachialis'], brr: ['BR', 'BR'], bkl: ['Biseps', 'Biceps'], bks: ['Biseps', 'Biceps'], bra: ['BA', 'BA'], dba: ['PBA', 'PBA'], 'n:rn': ['Radial sinir', 'Radial nerve'], 'n:mn': ['Median s.', 'Median n.'], 'n:un': ['Ulnar s.', 'Ulnar n.'], 'n:mc': ['MK', 'MC'] },
    img: 'usg-uas.jpg', size: [693,647], box: [0,0,693,647], lab: [["m", 319, 200, "Triseps", "Triceps"], ["n", 355, 350, "Radial sinir", "Radial nerve"], ["b", 361, 470, "Humerus", "Humerus"], ["o", 52, 22, "Medial", "Medial"], ["o", 346, 22, "Posterior", "Posterior"], ["o", 640, 22, "Lateral", "Lateral"], ["o", 346, 626, "Anterior", "Anterior"]],
    needle: [[693,290],[446,329]], tip: [440,330], la: { cx: 405, cy: 331, rx: 62, ry: 20, rot: -4 }, art: [],
    ev: [[0, 3000, ['İğne lateralden mediale düzlem içi, trisepsin içinden.', 'The needle advances lateral to medial in plane, through triceps.']],
      [3000, 5200, ['1. Uç sinirin yanında, humerusun üstünde durur.', '1. The tip stops next to the nerve, above the humerus.']],
      [5200, 7800, ['2. LA siniri sarar.', '2. LA surrounds the nerve.']],
      [7800, 11000, ['3. LA kasa ve damara girmez.', '3. LA stays out of muscle and vessels.']]],
    refs: 'Foxall 2007 Reg Anesth Pain Med 10.1016/j.rapm.2007.02.006; Balaban 2019 Cureus 10.7759/cureus.3949',
    src: ['Gerçek kare: Balaban O ve ark. Cureus 2019;11(1):e3949, Şekil 3 (CC BY 3.0). İğne ve LA çizimi temsilîdir.', 'Real frame: Balaban O et al. Cureus 2019;11(1):e3949, Figure 3 (CC BY 3.0). Needle and LA drawing are illustrative.']
  },
  epidural: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas/plevra dışı; 26 Ara 2026) */
    la3fix: { off: [0.0,3.0,-1.0], fit: [0.2288,0.2288,0.4329] },
    sag: 1, pkg: 'lom', cvx: 1, name: ['Lomber epidural', 'Lumbar epidural'],
    title: ['Sanal prob · Lomber epidural (paramedian sagital oblik)', 'Virtual probe · Lumbar epidural (paramedian sagittal oblique)'],
    /* hasta oturur ya da yan yatar, sırt kambur; prob orta hattın 1–2 cm lateralinde paramedian sagital, ışın mediale eğik; laminalar testere dişi, aralarında ligamentum flavum ve arka dura (posterior kompleks), derinde ön kompleks; iğne kaudalden kraniyale düzlem içi; uç ligamentum flavumu geçip epidural aralıkta; LA dura ile flavum arasında, kemiğe ve duraya girmez (Karmakar 2009; Grau 2001). 3B hedef L3–L4, gerçek kare L5–S1 aralığıdır. */
    up: [-0.2, 0, -0.98], pn: [0.98, 0, -0.2], tgt: [-1.5, -61, 972], tip3: [-2, -60.5, 970], la3: { at: [-1.5, -61, 972], r: [5, 14, 1.5] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 70, nerve: 'lf', anchors: [['l5', [290, 302]], ['lf', [372, 312]]],
    names: { l2: ['L2', 'L2'], l3: ['L3', 'L3'], l4: ['L4', 'L4'], l5: ['L5', 'L5'], sac: ['Sakrum', 'Sacrum'], dura: ['Dura', 'Dura'], lf: ['LF', 'LF'] },
    img: 'usg-epidural.jpg', size: [704,488], box: [0,0,704,488], lab: [["b", 290, 302, "L5 laminası", "L5 lamina"], ["m", 372, 312, "LF", "LF"], ["m", 326, 347, "Arka dura", "Posterior dura"], ["m", 350, 410, "Ön kompleks", "Anterior complex"], ["b", 544, 268, "Sakrum", "Sacrum"], ["o", 52, 22, "Kraniyal", "Cephalad"], ["o", 652, 22, "Kaudal", "Caudal"]],
    needle: [[508,18],[359,324]], tip: [356,330], la: { cx: 354, cy: 331, rx: 58, ry: 7, rot: 0 }, art: [],
    ev: [[0, 3000, ['İğne kaudalden kraniyale düzlem içi, laminalar arasından.', 'The needle advances caudal to cranial in plane, between the laminae.']],
      [3000, 5200, ['1. Uç ligamentum flavumu geçer, epidural aralıktadır.', '1. The tip passes ligamentum flavum into the epidural space.']],
      [5200, 7800, ['2. LA arka durayı öne iter.', '2. LA pushes the posterior dura forward.']],
      [7800, 11000, ['3. LA epidural aralıkta kalır; duraya ve kemiğe girmez.', '3. LA stays in the epidural space; it stays out of dura and bone.']]],
    refs: 'Karmakar 2009 Br J Anaesth 10.1093/bja/aep079; Grau 2001 Reg Anesth Pain Med 10.1053/rapm.2001.19633',
    src: ['Gerçek kare: Zhang J ve ark. Orphanet J Rare Dis 2021;16:274, Şekil 2A (CC BY 4.0). İğne ve LA çizimi temsilîdir.', 'Real frame: Zhang J et al. Orphanet J Rare Dis 2021;16:274, Figure 2A (CC BY 4.0). Needle and LA drawing are illustrative.']
  },
  spinal: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas/plevra dışı; 26 Ara 2026) */
    la3fix: { off: [0.0,0.0,0.0], fit: [0.2824,0.2824,0.2165] },
    sag: 1, pkg: 'lom', cvx: 1, name: ['Spinal girişim', 'Spinal puncture'],
    title: ['Sanal prob · Spinal girişim (paramedian sagital oblik)', 'Virtual probe · Spinal puncture (paramedian sagittal oblique)'],
    /* hasta oturur ya da yan yatar, sırt kambur; prob orta hattın 1–2 cm lateralinde paramedian sagital, ışın mediale eğik; laminalar arasında posterior ve anterior kompleks; iğne kaudalden kraniyale düzlem içi; uç durayı geçip intratekal aralıkta; ilaç BOS içinde, kemiğe girmez (Chin 2011; Perlas 2016). */
    up: [-0.2, 0, -0.98], pn: [0.98, 0, -0.2], tgt: [-1, -67.3, 973], tip3: [-1.5, -66.8, 971], la3: { at: [-1, -67.3, 973], r: [4, 12, 3] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 75, nerve: 'dura', anchors: [['dura', [122, 405]], ['lf', [200, 395]]],
    names: { l2: ['L2', 'L2'], l3: ['L3', 'L3'], l4: ['L4', 'L4'], l5: ['L5', 'L5'], sac: ['Sakrum', 'Sacrum'], dura: ['Dura', 'Dura'], lf: ['LF', 'LF'] },
    img: 'usg-spinal.jpg', size: [703,570], box: [0,0,703,570], lab: [["m", 122, 405, "İntratekal aralık", "Intrathecal space"], ["o", 52, 22, "Kraniyal", "Cephalad"], ["o", 650, 22, "Kaudal", "Caudal"]],
    needle: [[536,78],[194,420]], tip: [188,426], la: { cx: 168, cy: 428, rx: 44, ry: 13, rot: 0 }, art: [],
    ev: [[0, 3000, ['İğne kaudalden kraniyale düzlem içi, laminalar arasından.', 'The needle advances caudal to cranial in plane, between the laminae.']],
      [3000, 5200, ['1. Uç ligamentum flavumu ve durayı geçer.', '1. The tip passes ligamentum flavum and dura.']],
      [5200, 7800, ['2. BOS gelir; ilaç intratekal aralığa verilir.', '2. CSF flows back; the drug is given into the intrathecal space.']],
      [7800, 11000, ['3. İlaç BOS içinde kalır; kemiğe girmez.', '3. The drug stays in the CSF; it stays out of bone.']]],
    refs: 'Chin 2011 Anesthesiology 10.1097/ALN.0b013e31821a8ad4; Perlas 2016 Reg Anesth Pain Med 10.1097/AAP.0000000000000184',
    src: ['Gerçek kare: Zhang J ve ark. Orphanet J Rare Dis 2021;16:274, Şekil 2C (CC BY 4.0). İğne ve LA çizimi temsilîdir.', 'Real frame: Zhang J et al. Orphanet J Rare Dis 2021;16:274, Figure 2C (CC BY 4.0). Needle and LA drawing are illustrative.']
  },
  pasc: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas/plevra dışı; 26 Ara 2026) */
    la3fix: { off: [2.0,3.0,2.0], fit: [0.5220,1.0000,0.3206] },
    pkg: 'acb', name: ['Parasartoryal kompartman (PASC) bloğu', 'Para-sartorial compartments (PASC) block'],
    title: ['Sanal prob · PASC bloğu (sağ uyluk, femoral üçgen ucu, enine)', 'Virtual probe · PASC block (right thigh, apex of the femoral triangle, transverse)'],
    /* hasta sırtüstü, uyluk hafif eksternal rotasyonda; prob uyluğun ön-medialinde, femoral üçgenin ucunda enine; sartorius, altında femoral arter (FA), adduktör longus ve vastus medialis; iğne lateralden mediale düzlem içi; uç sartoriusun derininde, FA'nın lateralinde; LA sartoriusun altında ve üstünde yayılır, artere ve kasa girmez (Pascarella 2022; Atalay 2023) */
    up: [0.3, 0, 0.95], pn: [0, 1, 0], tgt: [-54.9, -132.1, 645], tip3: [-56, -133.8, 645], la3: { at: [-57, -133, 645], r: [12, 14, 3] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 45, nerve: 'n:nvm', anchors: [['srt', [566, 330]], ['fa', [112, 464]]],
    names: { fem: ['Femur', 'Femur'], srt: ['Sartorius', 'Sartorius'], vm: ['VM', 'VM'], vi: ['VI', 'VI'], vl: ['VL', 'VL'], rf: ['RF', 'RF'], al: ['AL', 'AL'], am: ['AM', 'AM'], gr: ['Grasilis', 'Gracilis'], fa: ['FA', 'FA'], fv: ['FV', 'FV'], gsv: ['VSM', 'GSV'], 'n:sn': ['Safen s.', 'Saphenous n.'], 'n:nvm': ['VM siniri', 'Nerve to VM'], 'n:ifc': ['İFKS', 'IFCN'] },
    img: 'usg-pasc.jpg', size: [718,612], box: [0,0,718,612], lab: [["m", 566, 330, "Sartorius", "Sartorius"], ["v", 112, 464, "FA", "FA"], ["m", 34, 552, "AL", "AL"], ["m", 582, 552, "VM", "VM"], ["n", 678, 233, "İFKS", "IFCN"], ["o", 48, 22, "Medial", "Medial"], ["o", 668, 22, "Lateral", "Lateral"]],
    needle: [[712,168],[313,406]], tip: [307,409], la: { cx: 300, cy: 425, rx: 130, ry: 30, rot: 10 }, art: [[112,464,34]],
    ev: [[0, 3000, ['İğne lateralden mediale düzlem içi, sartoriusun altına.', 'The needle advances lateral to medial in plane, beneath sartorius.']],
      [3000, 5200, ['1. Uç sartoriusun derininde, arterin lateralinde.', '1. The tip lies deep to sartorius, lateral to the artery.']],
      [5200, 7800, ['2. LA sartoriusun altında ve üstünde yayılır.', '2. LA spreads beneath and above sartorius.']],
      [7800, 11000, ['3. LA artere ve kasa girmez.', '3. LA stays out of the artery and muscle.']]],
    refs: 'Pascarella 2022 Anaesth Rep 10.1002/anr3.12165; Atalay 2023 Minerva Anestesiol 10.23736/S0375-9393.22.16943-9',
    src: ['Gerçek kare: Pascarella G ve ark. Anaesth Rep 2022;10:e12165, Şekil 1c (CC BY 4.0). İğne ve LA çizimi temsilîdir.', 'Real frame: Pascarella G et al. Anaesth Rep 2022;10:e12165, Figure 1c (CC BY 4.0). Needle and LA drawing are illustrative.']
  },
  shp: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas/plevra dışı; 26 Ara 2026) */
    la3fix: { off: [2.0,0.0,-4.0], fit: [1.0000,1.0000,1.0000] },
    pkg: 'pel', cvx: 1, name: ['Süperior hipogastrik pleksus bloğu', 'Superior hypogastric plexus block'],
    title: ['Sanal prob · Süperior hipogastrik pleksus (anterior perkütan, enine)', 'Virtual probe · Superior hypogastric plexus (anterior percutaneous, transverse)'],
    /* hasta sırtüstü; konveks prob göbeğin altında orta hatta enine; aort çatallanmasının altında iki iliak arter (İA), derinde L5 cismi ve promontoryum; iğne yandan düzlem içi, damarların arasından; uç L5 cisminin önünde, pleksus üzerinde; LA damarlara ve kemiğe girmez (Mishra 2008; Plancarte 1990). Gerçek kare perkütan yaklaşımdır. */
    up: [0, 0, 1], pn: [0, 1, 0], tgt: [0, -98.5, 904], tip3: [-2, -98.5, 904], la3: { at: [0, -98.5, 904], r: [12, 10, 4] },
    tol: { pos: 12, yaw: 20, tilt: 15 }, depth: 130, nerve: 'n:shp', anchors: [['l5', [350, 594]], ['ria', [287, 452]]],
    names: { l4: ['L4', 'L4'], l5: ['L5', 'L5'], sac: ['Sakrum', 'Sacrum'], dsk4: ['Disk', 'Disc'], dsk5: ['Disk', 'Disc'], aor: ['Aort', 'Aorta'], ria: ['İA', 'IA'], lia: ['İA', 'IA'], rea: ['DİA', 'EIA'], lea: ['DİA', 'EIA'], ivc: ['VKİ', 'IVC'], rcv: ['İV', 'IV'], lcv2: ['İV', 'IV'], rur: ['Üreter', 'Ureter'], lur: ['Üreter', 'Ureter'], 'n:shp': ['SHP', 'SHP'] },
    img: 'usg-shp.jpg', size: [715,625], box: [0,0,715,625], lab: [["v", 287, 452, "İA", "IA"], ["v", 606, 516, "İA", "IA"], ["b", 350, 594, "L5", "L5"], ["m", 500, 120, "Karın duvarı", "Abdominal wall"], ["o", 357, 40, "Ön", "Anterior"]],
    needle: [[712,190],[452,515]], tip: [447,521], la: { cx: 440, cy: 526, rx: 104, ry: 25, rot: 5 }, art: [[287,452,34],[606,516,34]],
    ev: [[0, 3000, ['İğne yandan düzlem içi, iliak damarların arasından.', 'The needle advances in plane from the side, between the iliac vessels.']],
      [3000, 5200, ['1. Uç L5 cisminin önünde durur.', '1. The tip stops in front of the L5 body.']],
      [5200, 7800, ['2. LA pleksus üzerinde yayılır.', '2. LA spreads over the plexus.']],
      [7800, 11000, ['3. LA damarlara ve kemiğe girmez.', '3. LA stays out of the vessels and bone.']]],
    refs: 'Mishra 2008 Anaesth Intensive Care 10.1177/0310057X0803600518; Plancarte 1990 Anesthesiology 10.1097/00000542-199008000-00008',
    src: ['Gerçek kare: Kalava A ve ark. Cureus 2023;15(4):e37709, Şekil 2 (CC BY 3.0). İğne ve LA çizimi temsilîdir.', 'Real frame: Kalava A et al. Cureus 2023;15(4):e37709, Figure 2 (CC BY 3.0). Needle and LA drawing are illustrative.']
  },
  ostap: {
    /* 3B LA yerleşimi önceden hesaplandı (laBest, damar/kemik/kas dışı; 27 Ara 2026) */
    la3fix: { off: [0.0,-6.0,0.0], fit: [0.3874,0.3874,0.2165] },
    pkg: 'kos', ctx: ['kar', 'tap'], hide: ['rau'], flat: 1, laBoneLim: 2.2, name: ['Oblik subkostal TAP (OSTAP) bloğu', 'Oblique subcostal TAP (OSTAP) block'],
    title: ['Sanal prob · Oblik subkostal TAP (sağ, kosta kenarına paralel oblik)', 'Virtual probe · Oblique subcostal TAP (right, oblique parallel to the costal margin)'],
    /* prob ksifoidin hemen altında kosta kenarına paralel ve onun altında oblik; iğne kraniomedialden (ksifoid yanından) kaudolaterale düzlem içi; uç rektus abdominis ile TA arasına, LA bu planda kosta kenarı boyunca kaudolaterale açılır (Hebbard 2008; Hebbard 2010).
       Modelde (BodyParts3D) kosta kenarı x -40/z 1130 ile x -120/z 1060 arasında ~41° eğimli; prob düzlemi bu çizgiye paralel, hedef kenarın ~1 cm altında RA'nın arkası. */
    up: [0, 0, 1], pn: [-0.66, 0.75, 0], tgt: [-66, -197.5, 1095], tip3: [-64, -197.5, 1097], la3: { at: [-66, -197.5, 1095], r: [30, 16, 3] },
    tol: { pos: 14, yaw: 20, tilt: 15 }, depth: 40, nerve: 'ta', anchors: [['ra', [150, 202]], ['ta', [340, 449]]],
    names: { ra: ['RA', 'RA'], ta: ['TA', 'TA'], eo: ['EO', 'EO'], io: ['İO', 'IO'], c7: ['7. KK', '7th CC'], c8: ['8. KK', '8th CC'], c9: ['9. KK', '9th CC'], xip: ['Ksifoid', 'Xiphoid'], alba: ['Linea alba', 'Linea alba'], prs: ['Posterior kılıf', 'Post. sheath'], 'n:ic7': ['T7', 'T7'], 'n:ic8': ['T8', 'T8'], 'n:ic9': ['T9', 'T9'], 'n:ic10': ['T10', 'T10'] },
    img: 'usg-ostap.jpg', size: [668, 612], box: [0, 0, 668, 612], lab: [["m", 150, 202, "RA", "RA"], ["m", 340, 470, "TA", "TA"], ["o", 70, 592, "Kaudolateral", "Caudolateral"], ["o", 590, 592, "Kraniomedial", "Craniomedial"]],
    /* karedeki gerçek iğne sağ kenardan (668,193) sola-aşağı uzanır; çizilen iğne onun üstüne oturtuldu. LA karedeki gerçek koyu cebe (RA ile TA arası, x 90–540) */
    needle: [[668, 193], [86, 301]], tip: [82, 302], la: { cx: 305, cy: 336, rx: 222, ry: 62, rot: -6 }, art: [],
    ev: [[0, 3000, ['İğne kraniomedialden (ksifoid yanından) düzlem içi, rektus abdominisi geçer.', 'The needle advances in plane from craniomedial (beside the xiphoid) through rectus abdominis.']],
      [3000, 5200, ['1. Uç rektus abdominis ile TA arasında; test dozu bu planda görünür.', '1. The tip lies between rectus abdominis and TA; the test dose appears in this plane.']],
      [5200, 7800, ['2. LA rektusu TA\'dan ayırır.', '2. LA separates rectus abdominis from TA.']],
      [7800, 11000, ['3. LA kosta kenarı boyunca kaudolaterale açılır; kasın içine ve TA\'nın derinine (peritona) geçmez.', '3. LA spreads caudolaterally along the costal margin; it does not enter muscle or pass deep to TA (peritoneum).']]],
    refs: 'Hebbard 2008 Anesth Analg 10.1213/ane.0b013e318161a88f; Hebbard 2010 Reg Anesth Pain Med 10.1097/AAP.0b013e3181e66702; Huang 2020 Sci Rep 10.1038/s41598-020-71477-x',
    src: ['Gerçek kare: Huang H ve ark. Sci Rep 2020;10:14892, Şekil 2G (subkostal TAP, medial nokta; CC BY 4.0). Etiketler silindi, kare kırpılıp büyütüldü; yön etiketleri BlokNavi yorumudur. İğne ve LA çizimi temsilîdir.', 'Real frame: Huang H et al. Sci Rep 2020;10:14892, Figure 2G (subcostal TAP, inner site; CC BY 4.0). Labels removed, frame cropped and enlarged; orientation labels are BlokNavi\'s interpretation. Needle and LA drawing are illustrative.']
  }
};

/* USG'de doku türü ve kısa adlar */
/* paketler arası aynı yapının farklı kimlikleri */
var ALIAS = { asc: 'sa', msc: 'sm' };
var VEN = { fv: 1, eiv: 1, gsv: 1, ijv: 1, scv: 1, axv: 1, bas: 1, bcv: 1 };
var NAMES = { fa: ['FA', 'FA'], eia: ['FA', 'FA'], fv: ['FV', 'FV'], eiv: ['FV', 'FV'], ili: ['İliakus', 'Iliacus'], pso: ['Psoas', 'Psoas'],
  srt: ['Sartorius', 'Sartorius'], rf: ['Rektus femoris', 'Rectus femoris'], pec: ['Pektineus', 'Pectineus'], tfl: ['TFL', 'TFL'],
  fem: ['Femur başı', 'Femoral head'], hip: ['İlium', 'Ilium'], 'n:fn': ['FS', 'FN'],
  sca: ['SkA', 'ScA'], cca: ['KKA', 'CCA'], ijv: ['İJV', 'IJV'], va: ['VA', 'VA'], scm: ['SKM', 'SCM'], sa: ['ASK', 'AS'], sm: ['OSK', 'MS'], omo: ['Omohyoid', 'Omohyoid'],
  axa: ['AA', 'AA'], axv: ['AV', 'AV'], pmj: ['P. majör', 'P. major'], pmin: ['P. minör', 'P. minor'], scl: ['Subklavius', 'Subclavius'], clav: ['Klavikula', 'Clavicle'],
  bks: ['Biseps', 'Biceps'], cbm: ['KB', 'CB'], hum: ['Humerus', 'Humerus'], trt: ['Trapez', 'Trapezius'],
  'n:c5': ['C5', 'C5'], 'n:c6': ['C6', 'C6'], 'n:c7': ['C7', 'C7'], 'n:ssn': ['SSS', 'SSN'], 'n:ut': ['ÜG', 'UT'], 'n:lc': ['LK', 'LC'], 'n:pc': ['PK', 'PC'], 'n:mc': ['MK', 'MC'],
  bra: ['BA', 'BA'], bas: ['BV', 'BV'], ssa: ['SSA', 'SSA'],
  'n:mn': ['M', 'M'], 'n:un': ['U', 'U'], 'n:rn': ['R', 'R'], 'n:mcn': ['MK', 'MC'] };

var S = null;

/* ---------- açılış ---------- */
/* Uygulama ipuçları prob animasyonunun altında; liste BlokNavi'nin gerçek USG katmanındaki İpuçları ile aynıdır (Sln 25 Ara 2026: "Uygulama İpuçları da tüm bu Sanalprob md dosyasındaki prob animasyonu altında yer alsın") */
function tipsHtml(key) {
  var T = typeof window !== 'undefined' && window.BNUSG && window.BNUSG.tips ? window.BNUSG.tips(key) : null;
  if (!T) return '';
  var e = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  return '<details class="svp-tips"><summary>💡 ' + w('Uygulama ipuçları', 'Practical tips') + '</summary><ol>' +
    T.list.map(function (t) { return '<li>' + e(w(t[0], t[1])) + '</li>'; }).join('') + '</ol><p>' + e(w(T.all[0], T.all[1])) + '</p></details>';
}
export function open(key, host, o) {
  var B = BLOK[key || 'fnb']; if (!B) return Promise.reject(new Error('blok yok'));
  var toBlok = !!(o && o.pos === 'blok'); if (toBlok && B.abd) B = abdClone(key || 'fnb');
  if (S) close();
  host = host || document.body;
  var root = document.createElement('div'); root.className = 'svp'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', w(B.title[0], B.title[1]));
  root.innerHTML = '<style>' + CSS + '</style>' +
    '<div class="svp-h"><b>' + w(B.title[0], B.title[1]) + '</b><span class="svp-tag">' + w('Deneme', 'Prototype') + '</span>' +
    '<label class="svp-sel">' + w('Blok', 'Block') + ' <select class="s-blk">' + Object.keys(BLOK).map(function (k) { return '<option value="' + k + '"' + (k === (key || 'fnb') ? ' selected' : '') + '>' + w(BLOK[k].name[0], BLOK[k].name[1]) + '</option>'; }).join('') + '</select></label></div>' +
    '<div class="svp-m">' +
    '<div class="svp-3d"><canvas class="svp-c3"></canvas><div class="svp-3l" aria-hidden="true"></div><div class="svp-load">' + w('Model yükleniyor…', 'Loading model…') + '</div>' +
    '<div class="svp-z"><button type="button" class="z-in" aria-label="' + w('Yakınlaştır', 'Zoom in') + '">+</button><button type="button" class="z-out" aria-label="' + w('Uzaklaştır', 'Zoom out') + '">−</button></div>' +
    '<div class="svp-help">' + w('Probu sürükleyerek kaydır · boş alanı ya da iki parmakla sürükleyerek çevir · kıstırarak ya da tekerlekle yakınlaştır', 'Drag the probe to slide · drag empty space or use two fingers to orbit · pinch or wheel to zoom') + '</div>' +
    /* sabit dipnot (Sln 27 Ara 2026: "Altta minik dipnot ... küçük italik puntoyla sabit kalsın"; kural 22) */
    '<p class="svp-foot">' + w('Boş alana tek dokunuş: yazıları gizler/gösterir · çift dokunuş: tüm yazı ve yapıları geri getirir · Yazıya dokunuş: ilgili yapıyı çıkarır.', 'Single tap on empty space: hides/shows labels · double tap: restores all labels and structures · Tap a label: removes that structure.') + '</p></div>' +
    '<div class="svp-ds" hidden><div class="ds-h"><b>' + w('Diseksiyon', 'Dissection') + '</b><button type="button" class="ds-all">' + w('Sıfırla', 'Reset') + '</button><button type="button" class="ds-x" aria-label="' + w('Kapat', 'Close') + '">×</button></div>' +
    '<label class="ds-peel">' + w('Katman', 'Layer') + ' <input type="range" min="0" max="4" step="1" value="0"><output></output></label>' +
    '<div class="ds-cats"></div><div class="ds-card" hidden></div><div class="ds-hed"></div><div class="ds-list"></div>' +
    '<p class="ds-n">' + w('Yapıya dokun ya da listeden seç. Diseksiyon yalnız 3B görünümü değiştirir; USG kesiti bütün yapılardan çıkar.', 'Tap a structure or pick it from the list. Dissection changes only the 3D view; the ultrasound section uses all structures.') + '</p></div>' +
    '<div class="svp-us"><div class="svp-uw"><canvas class="svp-cu" width="' + B.box[2] + '" height="' + B.box[3] + '"></canvas><div class="svp-mode"></div></div>' +
    '<div class="svp-q"><div class="svp-qb"><i></i></div><span class="svp-qt"></span></div>' +
    '<ul class="svp-hint" aria-live="polite"></ul>' + tipsHtml(key || 'fnb') + '</div>' +
    '</div>' +
    '<div class="svp-k">' +
    '<label>' + w('Döndür', 'Rotate') + ' <input type="range" class="r-yaw" min="-90" max="90" step="1"><output class="o-yaw"></output></label>' +
    '<label>' + w('Eğ', 'Tilt') + ' <input type="range" class="r-tilt" min="-40" max="40" step="1"><output class="o-tilt"></output></label>' +
    '<label>' + w('Derinlik', 'Depth') + ' <input type="range" class="r-dep" min="30" max="60" step="5"><output class="o-dep"></output></label>' +
    '</div>' +
    '<div class="svp-pad" aria-label="' + w('Prob tuşları (basılı tutunca sürer)', 'Probe buttons (hold to repeat)') + '">' +
    '<button type="button" data-a="a+"></button><button type="button" data-a="a-"></button>' +
    '<button type="button" data-a="b-"></button><button type="button" data-a="b+"></button>' +
    '<button type="button" data-a="r-">⟲ ' + w('Döndür', 'Rotate') + '</button><button type="button" data-a="r+">⟳ ' + w('Döndür', 'Rotate') + '</button>' +
    '<button type="button" data-a="t+"></button><button type="button" data-a="t-"></button>' +
    '</div>' +
    /* ekranı (3B görünümü) önden arkaya döndürür; prob yerinde kalır (Sln 25 Ara 2026: "Döndürlerden biri düz anatomiyi arka anatomiye döndürsün", "Ekranı döndürsün yani") */
    '<div class="svp-flip"><button type="button" class="b-flip" aria-pressed="false">⟲ ' + w('Ekranı döndür: arkadan göster', 'Turn view: show from behind') + '</button></div>' +
    '<div class="svp-b">' +
    '<button type="button" class="b-fing"></button>' +
    '<button type="button" class="b-snap">' + w('Uzman pozuna götür', 'Go to expert pose') + '</button>' +
    '<button type="button" class="b-ghost" aria-pressed="false">' + w('Uzman pozunu göster', 'Show expert pose') + '</button>' +
    '<button type="button" class="b-lab" aria-pressed="true">' + w('Etiketler', 'Labels') + '</button>' +
    '<button type="button" class="b-cut" aria-pressed="true">' + w('3B kesit', '3D section') + '</button>' +
    '<button type="button" class="b-dis" aria-pressed="false">' + w('Diseksiyon', 'Dissection') + '</button>' +
    '<button type="button" class="b-pos" aria-pressed="false">' + w('Blok pozisyonu', 'Block position') + '</button>' +
    '<button type="button" class="b-real" aria-pressed="true"></button>' +
    '<button type="button" class="b-ndl" disabled>' + w('İğne ve LA', 'Needle and LA') + '</button>' +
    '<button type="button" class="b-rst">' + w('Sıfırla', 'Reset') + '</button>' +
    '</div>' +
    '<p class="svp-s">' + w('Şematik maket ve modelden türetilmiş temsilî ultrason kesiti; gerçek kare uzman pozunda gösterilir. Hekim kararı esastır. ', 'Schematic model and an illustrative ultrasound section derived from it; the real frame appears at the expert pose. Clinical judgement prevails. ') +
    w(B.src[0], B.src[1]) + '</p>';
  host.appendChild(root);
  S = { B: B, root: root, key: key || 'fnb', parts: [], meshes: [], pose: null, depth: B.depth || 40, ghost: false, labels: true, cut: true, real: true,
    dirty: true, snap: false, fmode: (window.matchMedia && matchMedia('(pointer: coarse)').matches) ? 'prob' : 'oto', sec: null, anim: null, alpha: 0, raf: 0, t0: performance.now() };
  /* ana paket + çevre paketleri (B.ctx): prob daha geniş bir bölgede gezer; çevre paketi yüklenemezse onsuz devam */
  return Promise.all([loadPkg(B.pkg), Promise.all((B.ctx || []).map(function (k) { return loadPkg(k).catch(function () { return null; }); })),
    new Promise(function (res) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = B.img2 || B.img; }),
    Promise.all([B.pkg].concat(B.ctx || []).map(loadEk))])
    .then(function (a) { S.ctx = a[1].filter(Boolean); S.ek = a[3]; build(a[0][0], a[0][1], a[2]); if (toBlok) { setPos('blok'); posBtn(); } });
}
/* atlas birleştirme paketleri (tools/atlas-ek.mjs): atlasta olup gerçekçi modelde olmayan yapılar + bilgi kartları */
var EKP = { boy: 1, ing: 1, acb: 1, pel: 1, kar: 1, ust: 1, omz: 1, isb: 1, diz: 1, aya: 1, glt: 1, tap: 1, kos: 1, esp: 1, pvb: 1, lom: 1 };
/* aynı bölgeyi gösteren paket çiftleri: çevre paketin fasya yaprakları ana paketinkinin üstüne ikinci kez çizilmez */
var FL_DUP = { esp: 'pvb', pvb: 'esp' };
/* boyun eki (yüz, boyun, omuz; Sln 1 Oca 2027) yalnız servikal pleksus bloğunda: interskalen ve supraklaviküler bloklarda boy çevre paketidir, orada yüklenmez */
var EK_ONLY = { boy: { scp: 1 } };
function loadEk(name) { return EKP[name] && (!EK_ONLY[name] || EK_ONLY[name][S && S.key]) ? loadPkg(name + '-ek').catch(function () { return null; }) : Promise.resolve(null); }
function loadPkg(name) {
  var J = 'anat/' + name;
  return Promise.all([fetch(J + '.json').then(function (r) { if (!r.ok) throw new Error('json'); return r.json(); }),
    (window.BN_ANAT_B64 && window.BN_ANAT_B64[name] ? Promise.resolve(Uint8Array.from(atob(window.BN_ANAT_B64[name]), function (c) { return c.charCodeAt(0); }).buffer) /* önizleme: ikili dosya sunulamayan ortam */
      : fetch(J + '.bin').then(function (r) { if (!r.ok) throw new Error('bin'); return r.arrayBuffer(); }))]);
}

export function close() {
  if (!S) return; cancelAnimationFrame(S.raf);
  if (S.ro) S.ro.disconnect();
  window.removeEventListener('keydown', S.onkey);
  if (S.renderer) { S.renderer.dispose(); S.scene.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(function (m) { m.dispose(); }); }); }
  S.root.remove(); S = null;
}

/* ---------- yapım ---------- */
/* blok çerçevesi: z' = up (derinin dışı), y' = USG düzleminin normali, x' = y' × z' (ekran sağı).
   İğnenin girdiği taraf gerçek karedeki tarafla aynı olacak biçimde x' (ve y') işareti seçilir. */
function blockFrame(B, J) {
  var z = new THREE.Vector3().fromArray(B.up).normalize(), n = new THREE.Vector3().fromArray(B.pn);
  /* sag: USG düzlemi kranio-kaudal ekseni içerir ve deriye diktir (parasagital/kosta kenarında sagital); normal = kranial × up */
  if (B.sag) n = sagN(B);
  var y = n.clone().addScaledVector(z, -n.dot(z)).normalize(), x = new THREE.Vector3().crossVectors(y, z);
  if (B.tip3 && B.needle) {
    var cs = J.c, tip = mm(B.tip3, cs), tg = mm(B.tgt || B.tip3, cs), ent = tip.clone().sub(tg);
    var fromLeft = B.needle[0][0] < (B.box[0] + B.box[2] / 2);
    var side = ent.dot(x); if (Math.abs(side) < 1e-4) side = mm(B.tip3, cs).dot(x) - mm(B.tgt || B.tip3, cs).dot(x);
    /* iğne ucu hedefin iğne tarafındadır; yoksa iğne yönünü kare tarafına göre kullan */
    if ((fromLeft && side > 0) || (!fromLeft && side < 0)) { x.negate(); y.negate(); }
  }
  /* kol açılmış kopyada prob ekseninin yönü anatomik pozisyondaki eksenin dönmüş hâline göre seçilir (deri normali dikleşince iğne-tarafı testi kararsızlaşıyordu) */
  if (B.abdOn && B.abd.xref && x.dot(new THREE.Vector3().fromArray(B.abd.xref)) < 0) { x.negate(); y.negate(); }
  return { x: x, y: y, z: z };
}
function sagN(B) { var u = B.up; return new THREE.Vector3(u[2], 0, -u[0]).normalize(); }
/* atlas ekinden gelen kasların üçgen yönleri karışık (sadeleştirme aracı): komşu üçgenler aynı yöne çevrilir, kapalı parçalar dışa bakar.
   Yoksa çift yüzlü ışıkta üçgenler sırayla açık-koyu görünür (Sln 27 Ara 2026, QL3: "kırık üçgenli" kas yüzeyi) */
function orientTris(pos, idx) {
  var nT = idx.length / 3, key = function (i) { return Math.round(pos[i * 3] * 4e3) + ',' + Math.round(pos[i * 3 + 1] * 4e3) + ',' + Math.round(pos[i * 3 + 2] * 4e3); };
  var vk = new Array(pos.length / 3), E = {}, t, e, a, b, k;
  for (t = 0; t < pos.length / 3; t++) vk[t] = key(t);
  for (t = 0; t < nT; t++) for (e = 0; e < 3; e++) { a = vk[idx[t * 3 + e]]; b = vk[idx[t * 3 + (e + 1) % 3]]; if (a === b) continue; k = a < b ? a + '|' + b : b + '|' + a; (E[k] || (E[k] = [])).push([t, a < b ? 1 : -1]); }
  var done = new Uint8Array(nT), flip = function (u) { var x = idx[u * 3 + 1]; idx[u * 3 + 1] = idx[u * 3 + 2]; idx[u * 3 + 2] = x; };
  var dirOf = function (u, ka, kb) { for (var q = 0; q < 3; q++) if (vk[idx[u * 3 + q]] === ka && vk[idx[u * 3 + (q + 1) % 3]] === kb) return 1; return -1; };
  for (var s0 = 0; s0 < nT; s0++) {
    if (done[s0]) continue; var comp = [s0], st = [s0]; done[s0] = 1;
    while (st.length) {
      var u = st.pop();
      for (e = 0; e < 3; e++) {
        a = vk[idx[u * 3 + e]]; b = vk[idx[u * 3 + (e + 1) % 3]]; if (a === b) continue; var L = E[a < b ? a + '|' + b : b + '|' + a]; if (!L || L.length !== 2) continue;
        var w = L[0][0] === u ? L[1][0] : L[0][0]; if (done[w]) continue;
        if (dirOf(w, a, b) === 1) flip(w); /* komşu ortak kenarı ters yönde gezmeli */
        done[w] = 1; comp.push(w); st.push(w);
      }
    }
    /* işaretli hacim: kapalı (ya da kapalıya yakın) parçada üçgenler dışa bakmalı */
    var vol = 0; comp.forEach(function (u) { var i0 = idx[u * 3] * 3, i1 = idx[u * 3 + 1] * 3, i2 = idx[u * 3 + 2] * 3;
      vol += pos[i0] * (pos[i1 + 1] * pos[i2 + 2] - pos[i1 + 2] * pos[i2 + 1]) - pos[i0 + 1] * (pos[i1] * pos[i2 + 2] - pos[i1 + 2] * pos[i2]) + pos[i0 + 2] * (pos[i1] * pos[i2 + 1] - pos[i1 + 1] * pos[i2]); });
    if (vol < 0) comp.forEach(flip);
  }
}

function mm(p, c) { return new THREE.Vector3((p[0] - c[0]) / 1000, (p[2] - c[2]) / 1000, -(p[1] - c[1]) / 1000); }
function toB(v, F) { return new THREE.Vector3(v.dot(F.x), v.dot(F.y), v.dot(F.z)); }

/* kol abdüksiyonu (Sln 24 Ara 2026: "Kol biraz daha açık pozisyonda olmalı aksillerde özellikle"): B.abd varsa kol omuz ekleminden (humerus başı) ön-arka eksen etrafında döndürülür.
   Sert parçalar (humerus, kol kasları, brakiyal damarlar) tam döner; omuz kuşağı ve göğüs duvarı sabit kalır; ara yapılar (aksiller damarlar, pektoralis majör, latissimus, sinirler) yana doğru yumuşak geçişle döner. */
/* B.show3: gizli listedeki kemik ve kaslar 3B'de görünür ama kesite, LA engel hesabına ve deriye girmez; onaylı USG kareleri değişmez
   (Sln 26 Ara 2026: "Kol açısı korunmamış": interskalen, supraklaviküler, infraklaviküler ve kostoklavikülerde kol hiç çizilmiyordu) */
var SHOW3 = { bone: 1, dm: 1, sm: 1 };
/* tam omuz ve kol kasları yalnız üst ekstremite bloklarında (Sln 26 Ara 2026: "Kaslar tam değil"): ust-ek'teki bütün kaslar 3B'de çizilir, aynı kasın paketlerdeki kırpılmış parçaları 3B'de gizlenir ama kesitte ve LA hesabında kalır */
var TAM_BLK = { scp: 1, sap: 1, isb: 1, ssna: 1, ccb: 1, scb: 1, icb: 1, axb: 1, ssn: 1, cpb: 1, axn: 1, uas: 1, fam: 1, ipack: 1, pop: 1, gnb: 1, sci: 1, ankle: 1, ii: 1, lpb: 1, ql1: 1, ql2: 1, ql3: 1, rsb: 1, tfpb: 1, tlip: 1, fib: 1, fnb: 1, lfcn: 1, peng: 1, sifib: 1, acb: 1, ftb: 1, pasc: 1, saphen: 1 }; /* grup 1 tam kas ve grup 3: karın duvarı ve lomber (kar paketi) */ /* grup 2: diz, popliteal, genikülar, subgluteal, ayak bileği */
var ABD_RIGID = { dcl: 1, tlh: 1, hum: 1, cbm: 1, bks: 1, bkl: 1, trl: 1, trm: 1, trs: 1, brl: 1, brr: 1, bra: 1, bas: 1, dba: 1, dsp: 1, dac: 1 };
var ABD_FIX = { scap: 1, clav: 1, r1: 1, r2: 1, r3: 1, r4: 1, r5: 1, r6: 1, r7: 1, pleura: 1, sa: 1, sm: 1, asc: 1, msc: 1, scl: 1, trt: 1, ssp: 1, isp: 1, pmin: 1, ssa: 1, sca: 1, scv: 1, omo: 1, sc: 1 };
function abdW(B, id, rawX) {
  if (ABD_RIGID[id]) return 1; if (ABD_FIX[id]) return 0;
  var t = (B.abd.w[0] - rawX) / (B.abd.w[0] - B.abd.w[1]); t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t);
}
/* omuz ritmi (Sln 26 Ara 2026: klavikula "Kol açılınca yanlış"): kol abdüksiyonunun bir kısmı omuz kuşağından gelir (skapulohumeral ritim ~2:1).
   83° abdüksiyonda: klavikula sternoklaviküler eklemden ~12° yükselir, skapula toplam ~25° yukarı döner (klavikulayla birlikte, üstüne akromiyoklaviküler eklemde ~13°),
   glenohumeral eklem kalan ~58°'yi verir. Göğüs kafesi (kostalar, plevra, omurga, skalenler, serratus) sabit; skapulaya yapışan kaslar skapulayla, aradaki yumuşak dokular yumuşak geçişle döner.
   Eklem noktaları ham BP3D mm: SC (klavikula iç ucu), AC (klavikula dış ucu), humerus başı = abd.piv. */
var ABD_SC = [-14, -125, 1318], ABD_AC = [-143, -72, 1350];
var ABD_TH = { r1: 1, r2: 1, r3: 1, r4: 1, r5: 1, r6: 1, r7: 1, pleura: 1, sa: 1, sm: 1, sp: 1, asc: 1, msc: 1, sra: 1, ic: 1, sca: 1, scv: 1, sc: 1, scm: 1, c3: 1, c4: 1, c5: 1, c6: 1, c7: 1, t1: 1 };
var ABD_GIR = { clav: 'c', scap: 's', ssp: 's', isp: 's', sub: 's', tmi: 's', ssa: 's', 'n:ssn': 's' };
function abdSm(a, b, x) { var t = (a - x) / (a - b); t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
/* bir noktanın dönüşü: önce glenohumeral (humerus başı), sonra AC çevresinde skapula, sonra SC çevresinde klavikula ve kuşak; v ve P aynı yerel çerçevede */
/* rawZ (yalnız kaslar): gövdenin aşağısındaki yumuşak dokular (latissimusun ve serratusun bel kısmı, pektoralisin alt kenarı) yerinde kalır; kolun kendisi (göğüs duvarının lateralinde) bu sınırdan etkilenmez */
function abdXf(B, id, v, P, rawX, rawZ) {
  var A = B.abd, aw = abdW(B, id, rawX), cw, sw, soft = !ABD_RIGID[id] && !ABD_FIX[id] && !ABD_GIR[id] && !ABD_TH[id];
  if (ABD_TH[id]) { cw = 0; sw = 0; } else if (ABD_GIR[id] === 'c') { cw = 1; sw = 0; } else if (ABD_GIR[id] === 's') { cw = 1; sw = 1; }
  else { cw = abdSm(A.gc[0], A.gc[1], rawX); sw = abdSm(A.gs[0], A.gs[1], rawX); }
  if (soft && rawZ != null) { var hz = Math.max(abdSm(1170, 1260, rawZ), abdSm(-160, -190, rawX)); aw *= hz; cw *= hz; sw *= hz; }
  cw = Math.max(cw, aw); sw = Math.max(sw, aw);
  if (aw > 0) abdRot(v, P.hh, P.gh * aw);
  if (sw > 0) abdRot(v, P.ac, P.as * sw);
  if (cw > 0) abdRot(v, P.sc, P.cs * cw);
  return v;
}
/* açılar: abd.gir = [klavikula yükselmesi, skapulanın toplam yukarı dönüşü] derece; glenohumeral = deg − skapula */
function abdP(B, f) { var A = B.abd, g = A.gir || [0, 0], r = Math.PI / 180; return { hh: f(A.piv), ac: f(ABD_AC), sc: f(ABD_SC), gh: (A.deg - g[1]) * r, as: (g[1] - g[0]) * r, cs: g[0] * r }; }
/* yerel (paket) koordinatta döndür: x sol, y kraniyal; sağ kolda açı kolu laterale ve yukarı kaldırır */
function abdRot(v, pv, a) {
  var dx = v.x - pv.x, dy = v.y - pv.y, c = Math.cos(a), s = Math.sin(a);
  v.x = pv.x + dx * c + dy * s; v.y = pv.y - dx * s + dy * c; return v;
}
/* blok pozisyonu için kolu açılmış kopya: alanlar (ham mm) bir kez döndürülür; özgün blok (anatomik pozisyon, kol yanda) değişmez */
var ABD_PRISTINE = {};
Object.keys(BLOK).forEach(function (k) { if (BLOK[k].abd) ABD_PRISTINE[k] = JSON.stringify(BLOK[k]); });
function abdClone(key) {
  var B0 = BLOK[key]; if (B0.abdB) return B0.abdB;
  var B = JSON.parse(ABD_PRISTINE[key]); B.abdOn = 1; B.la3fix = B.abd.la3fix;
  /* hedef, uç, LA ve prob yönleri hedefteki dokuyla aynı dönüşü alır (kolda: kolla; infraklavikülerde: kuşakla); hedefin anatomiye göre yeri değişmez */
  var V = function (q) { return new THREE.Vector3(q[0], q[2], -q[1]); }, PP = abdP(B, V), tx = B.tgt ? B.tgt[0] : B.abd.piv[0], hid = B.abd.tid || null;
  var rp = function (q) { var v = abdXf(B, hid, V(q), PP, tx); return [Math.round(v.x * 10) / 10, Math.round(-v.z * 10) / 10, Math.round(v.y * 10) / 10]; };
  var q0 = (B.tgt || B.abd.piv).slice(), z0 = abdXf(B, hid, V(q0), PP, tx);
  /* yön: hedefin 10 mm ötesindeki noktanın dönüşünden (yerel çerçeve: x yan, y kraniyal, z ön) */
  var rd = function (d) { var e = abdXf(B, hid, V([q0[0] + d[0] * 10, q0[1] - d[2] * 10, q0[2] + d[1] * 10]), PP, tx).sub(z0).multiplyScalar(0.1); return [e.x, e.y, e.z]; };
  if (B.tgt) B.tgt = rp(B.tgt); if (B.tip3) B.tip3 = rp(B.tip3); if (B.la3) B.la3 = { at: rp(B.la3.at), r: B.la3.r };
  var F0 = blockFrame(JSON.parse(ABD_PRISTINE[key]), { c: [0, 0, 0] }); B.abd.xref = rd(F0.x.toArray());
  if (B.up) B.up = rd(B.up); if (B.pn) B.pn = rd(B.pn);
  B0.abdB = B; return B;
}

/* paketi blok çerçevesinde hazırla (gizli parçalar hiç kullanılmaz: deri, kesit ve 3B'de yok) */
function prep(J, buf, B) {
  /* serratus (gog 'sa' → 'sra') önceden 'sa' gizlenen bloklarda gizli kalır (kesit değişmez) */
  function hideHas(id) { return hide.indexOf(id) > -1 || (id === 'sra' && hide.indexOf('sa') > -1); }
  var F = blockFrame(B, J), hide = B.hide || [], parts = [], extra = [], seen = {};
  var ABD = B.abdOn ? abdP(B, function (q) { return mm(q, J.c); }) : null;
  /* çevre paketleri ana paketin yerel çerçevesine kaydırılır; aynı kimlikli yapı iki kez eklenmez */
  /* ek parçalar (atlas birleştirme) ayıklanmadan eklenir: araç onları başka paketlerde olan kısımlardan zaten kırptı */
  var EKN = [B.pkg].concat(B.ctx || []), EK = (S && S.ek || []).map(function (e, j) { return e ? [e, EKN[j]] : null; }).filter(Boolean).map(function (e, j) { return { J: e[0][0], buf: e[0][1], ctx: j > 0, ek: true, name: e[1] }; });
  S.nm = {}; S.info = {}; S.cat = {};
  var TAM = {}, tamOn = TAM_BLK[B.key || (S && S.key)];
  if (tamOn) EK.forEach(function (P) { ((P.J.x && P.J.x.tam) || []).forEach(function (id) { TAM[id] = 1; }); });
  if (tamOn && B.pkg === 'gog' && TAM.sra) TAM.sa = 1; /* göğüs paketinde 'sa' serratustur: tam kas ekindeki bütün serratus (sra) çizilir, paketteki kırpılmış parça 3B'de gizlenir, kesitte kalır */
  [{ J: J, buf: buf, ctx: false }].concat((S && S.ctx || []).map(function (c) { return { J: c[0], buf: c[1], ctx: true }; }), EK).forEach(function (P) {
    var JJ = P.J, o = mm(JJ.c, J.c);
    if (P.ek && JJ.x && JJ.x.info) Object.keys(JJ.x.info).forEach(function (k) { if (!S.info[k]) S.info[k] = JJ.x.info[k]; });
    if (P.ek && JJ.x && JJ.x.cat) Object.keys(JJ.x.cat).forEach(function (k) { if (!S.cat[k]) S.cat[k] = JJ.x.cat[k]; });
    /* gog paketinde 'sa' serratus anteriordur, öteki paketlerde anterior skalen: göğüs dışı bloklarda serratus ayrı kimlik alır, skalenle karışıp kırpılmaz */
    JJ.parts.forEach(function (p) { if (p.n && /Serratus anterior/.test(p.n[1]) && !P.ek && (p.id === 'sa' || p.id === 'sra')) p.id = B.pkg === 'gog' ? 'sa' : 'sra'; }); /* paketler önbellekte: her açılışta yeniden belirlenir */
    var NS3 = !!(P.ek && JJ.x && JJ.x.ns3);
    if (P.ek && JJ.x && JJ.x.tam && !tamOn) return; /* üst ekstremite dışı bloklar tam kas ekini almaz */
    JJ.parts.forEach(function (p) {
      var cid = ALIAS[p.id] || p.id, dup = !P.ek && !!seen[cid];
      if (p.n && !S.nm[p.id]) S.nm[p.id] = p.n;
      var sh3 = B.show3 && hideHas(p.id) && SHOW3[p.g];
      if (p.g === 'blk' || (hideHas(p.id) && !B.skinAll && !sh3) || (dup && !P.ctx)) return; if (!P.ek) seen[cid] = 1;
      if (P.ek && P.ctx && p.ds3 && FL_DUP[B.pkg] === P.name) return;
      var q = new Int16Array(P.buf, p.vo, p.vc * 3), loc = new Float32Array(p.vc * 3), v = new THREE.Vector3();
      for (var k = 0; k < p.vc; k++) {
        v.set(JJ.lo[0] + ((q[k * 3] + 32767) / 65534) * JJ.span[0], JJ.lo[1] + ((q[k * 3 + 1] + 32767) / 65534) * JJ.span[1], JJ.lo[2] + ((q[k * 3 + 2] + 32767) / 65534) * JJ.span[2]).add(o);
        if (ABD && !(B.abd.fixPkg && !P.ctx && !P.ek)) abdXf(B, p.id, v, ABD, v.x * 1000 + J.c[0], P.ek && (p.g === 'dm' || p.g === 'sm') ? v.y * 1000 + J.c[2] : null); /* yükseklik sınırı yalnız tam kas ekinde: deri ve kesit önceki gibi */
        loc[k * 3] = v.x; loc[k * 3 + 1] = v.y; loc[k * 3 + 2] = v.z;
      }
      var idx = p.i32 ? new Uint32Array(P.buf, p.io, p.ic) : new Uint16Array(P.buf, p.io, p.ic), n = p.vc;
      /* aynı yapı ana pakette de varsa çevre paketinden yalnız ana paketin kutusu dışında kalan üçgenler alınır (yapı uzar, üst üste binmez) */
      if (dup) {
        var inB = function (i) { for (var a = 0; a < 3; a++) { var x = loc[i * 3 + a]; if (x < J.lo[a] || x > J.lo[a] + J.span[a]) return false; } return true; };
        var map = new Int32Array(n).fill(-1), ni = [], nl = [];
        for (var t = 0; t < idx.length; t += 3) {
          if (inB(idx[t]) && inB(idx[t + 1]) && inB(idx[t + 2])) continue;
          for (var e = 0; e < 3; e++) { var vi = idx[t + e]; if (map[vi] < 0) { map[vi] = nl.length / 3; nl.push(loc[vi * 3], loc[vi * 3 + 1], loc[vi * 3 + 2]); } ni.push(map[vi]); }
        }
        if (!ni.length) return;
        loc = new Float32Array(nl); n = nl.length / 3; idx = n > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
      }
      var pos = new Float32Array(n * 3);
      for (k = 0; k < n; k++) { v.set(loc[k * 3], loc[k * 3 + 1], loc[k * 3 + 2]); pos[k * 3] = v.dot(F.x); pos[k * 3 + 1] = v.dot(F.y); pos[k * 3 + 2] = v.dot(F.z); }
      (hideHas(p.id) && !sh3 ? extra : parts).push({ id: p.id, kind: p.g === 'ves' ? (VEN[p.id] || p.vk === 'v' ? 'ven' : 'art') : p.g, pos: pos, idx: idx, n: n, ctx: P.ctx, ek: !!P.ek, ds3: p.ds3 ? 1 : 0, ns: sh3 || NS3 || p.ns3 || p.ds3 || p.id === 'sra' ? 1 : 0, h3: p.h3 || (!P.ek && TAM[p.id]) ? 1 : 0 }); /* serratus önceden skalenle karışıp kırpılıyordu: şimdi 3B'de bütün, kesite girmez */
    });
  });
  var NV = B.nerves ? B.nerves.map(function (n) { return [n[0], n[1] / 1000, n[2].map(function (q) { return mm(q, J.c); })]; })
    : ((J.x && J.x.nerves) || []).map(function (n) { return [n[0], n[1], n[3].map(function (q) { return new THREE.Vector3().fromArray(q); })]; });
  (S && S.ctx || []).forEach(function (c) {
    var o = mm(c[0].c, J.c), have = NV.map(function (n) { return n[0]; });
    ((c[0].x && c[0].x.nerves) || []).forEach(function (n) { if (have.indexOf(n[0]) < 0) NV.push([n[0], n[1], n[3].map(function (q) { return new THREE.Vector3().fromArray(q).add(o); })]); });
  });
  var VT = [];
  EK.forEach(function (P) {
    if (P.J.x && P.J.x.tam && !tamOn) return; /* tam kas eki (ve fasya bantları) yalnız kendi bloklarında */
    var o = mm(P.J.c, J.c), have = NV.map(function (n) { return n[0]; }), x = P.J.x || {};
    /* ek paketlerin aynı adlı sinirleri komşu bölgelerdeki parçalarıdır; hepsi eklenir (aynı kimlikle birlikte açılıp kapanır) */
    (x.nerves || []).forEach(function (n) { if (have.indexOf(n[0]) < 0 || NV.some(function (q) { return q[0] === n[0] && q[3]; })) NV.push([n[0], n[1], n[3].map(function (q) { return new THREE.Vector3().fromArray(q).add(o); }), 1]); if (!S.nm['n:' + n[0]]) S.nm['n:' + n[0]] = n[2]; });
    (x.ves || []).forEach(function (n) { VT.push([n[0], n[2], n[4].map(function (q) { return new THREE.Vector3().fromArray(q).add(o); }), n[1]]); if (!S.nm['d:' + n[0]]) S.nm['d:' + n[0]] = n[3]; });
  });
  [].concat.apply((J.x && J.x.nerves) || [], (S && S.ctx || []).map(function (c) { return (c[0].x && c[0].x.nerves) || []; })).forEach(function (n) { if (!S.nm['n:' + n[0]]) S.nm['n:' + n[0]] = n[2]; });
  if (ABD) VT.forEach(function (n) { n[2] = n[2].map(function (q) { q = q.clone(); var aw = abdW(B, 'd:' + n[0], q.x * 1000 + J.c[0]); return B.abd.cut && aw > 0.02 && aw < 1 ? null : abdXf(B, 'd:' + n[0], q, ABD, q.x * 1000 + J.c[0]); }).filter(Boolean); });
  VT.forEach(function (n) {
    if (n[2].length < 2) return;
    var tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n[2].map(function (q) { return toB(q, F); })), 48, n[1], 10, false);
    if (n[3] === 'bd') { parts.push({ id: n[0], kind: 'fas', pos: tg.attributes.position.array, idx: tg.index.array, n: tg.attributes.position.count, geo: tg, ek: true, ns: 1, ds3: 1 }); return; } /* ligaman ve çizgi bandı: yalnız 3B diseksiyonda */
    parts.push({ id: 'd:' + n[0], kind: n[3] === 'v' ? 'ven' : n[3] === 'b' ? 'fas' : 'art', pos: tg.attributes.position.array, idx: tg.index.array, n: tg.attributes.position.count, geo: tg, ek: true });
  });
  if (ABD) NV.forEach(function (n) { if (B.abd.fixPkg && !n[3]) return; n[2] = n[2].map(function (q) { q = q.clone(); var aw = abdW(B, 'n:' + n[0], q.x * 1000 + J.c[0]); return B.abd.cut && aw > 0.02 && aw < 1 ? null : abdXf(B, 'n:' + n[0], q, ABD, q.x * 1000 + J.c[0]); }).filter(Boolean); });
  NV.forEach(function (n) {
    if (hide.indexOf('n:' + n[0]) > -1 || n[2].length < 2) return;
    var tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n[2].map(function (q) { return toB(q, F); })), 48, n[1], 10, false);
    parts.push({ id: 'n:' + n[0], kind: 'nv', pos: tg.attributes.position.array, idx: tg.index.array, n: tg.attributes.position.count, geo: tg, ek: !!n[3] });
  });
  var X = {};
  if (B.tgt) X.tgt = toB(mm(B.tgt, J.c), F);
  if (B.tip3) X.tip = toB(mm(B.tip3, J.c), F);
  if (B.la3) X.la = { at: toB(mm(B.la3.at, J.c), F), r: B.la3.r.map(function (v) { return v / 1000; }) };
  /* deri yalnız özgün modelden türetilir (ek yapılar deriyi ve uzman pozlarını değiştirmez) */
  var base = parts.concat(extra).filter(function (p) { return !p.ek && !(p.ns && !B.skinAll) && !(B.skinMain && p.ctx); }); /* skinMain: deri yalnız ana paketten (çevre paketi eklenince onaylı kesit kaymasın) */
  return { F: F, parts: parts, X: X, skin: extra.length || EK.length || parts.some(function (p) { return p.ns; }) ? base : null };
}

/* paket + deri + uzman pozu. Deri normali hedefin üstünde "up"tan >12° saparsa çerçeve gerçek deri normaline göre bir kez yenilenir */
function setup(J, buf) {
  var B = S.B, P = prep(J, buf, B); S.F = P.F; S.parts = P.parts; S.X = P.X; S.skinParts = P.skin; S.side = Math.sign(J.c[0]) || -1;
  buildSkin(null, null);
  if (!B.uzman && S.X.tgt && !B.upFixed) {
    var N = skinN(S.X.tgt.x, S.X.tgt.y), Nl = S.F.x.clone().multiplyScalar(N.x).addScaledVector(S.F.y, N.y).addScaledVector(S.F.z, N.z);
    if (N.z < Math.cos(12 * Math.PI / 180)) {
      B.up = Nl.toArray().map(function (v) { return +v.toFixed(3); }); B.upFixed = 1;
      P = prep(J, buf, B); S.F = P.F; S.parts = P.parts; S.X = P.X; S.skinParts = P.skin; buildSkin(null, null);
    }
  }
  if (!B.uzman) B.uzman = solveExpert();
  if (B.rel) relocate(B.rel);
  /* 3B LA merkezi uzman kesitinde arter merkezine göre (mm): arterin içinden başlamaz */
  if (B.la3rel && S.X.la) {
    var f = frame(B.uzman), a = section(f).find(function (o) { return o.id === B.la3rel.art; });
    if (a) S.X.la.at = f.C.clone().addScaledVector(f.L, a.c[0] + B.la3rel.at[0] / 1000).addScaledVector(f.D, a.c[1] + B.la3rel.at[1] / 1000);
  }
}

/* modeldeki kas bu bölgede yerinde değilse (ör. infraklaviküler pektoral kaslar) kesitte literatürdeki katman şeması çizilir.
   Yalnız o kaslar kesitteyken: gerçek kesitleri çıkarılır, yerine düz bant eklenir (t mm, derinden yüzeye). */
function bands(sec) {
  var B = S.B.bands, ids = B.reduce(function (a, b) { return a.concat(b.of); }, []);
  if (!sec.some(function (o) { return ids.indexOf(o.id) > -1; })) return;
  for (var i = sec.length - 1; i >= 0; i--) if (ids.indexOf(sec[i].id) > -1) sec.splice(i, 1);
  B.forEach(function (b) {
    var t0 = b.t[0] / 1000, t1 = b.t[1] / 1000, L = [], n = 24;
    for (var k = 0; k <= n; k++) { var x = -0.03 + 0.06 * k / n; L.push([x, t0 + 0.0008 * Math.sin(k * 1.3)]); }
    for (k = n; k >= 0; k--) { x = -0.03 + 0.06 * k / n; L.push([x, t1 + 0.0008 * Math.cos(k * 1.1)]); }
    sec.push({ id: b.id, kind: 'dm', loops: [L], c: [b.lx / 1000, (t0 + t1) / 2] });
  });
}

/* paketteki sinir yolları şematiktir. B.rel: uzman kesitinde arter merkezine göre literatür/gerçek kare konumu (mm, s=yatay, t=derinlik).
   Sinir arter boyunca ona paralel yeniden çizilir; damar (ör. ven) bütün olarak kaydırılır. */
function relocate(R) {
  var f = frame(S.B.uzman), art = S.parts.find(function (p) { return p.id === R.art; }); if (!art) return;
  var bins = new Map(), v = new THREE.Vector3(), C0 = null;
  for (var i = 0; i < art.n; i++) {
    v.set(art.pos[i * 3], art.pos[i * 3 + 1], art.pos[i * 3 + 2]); var e = v.clone().sub(f.C).dot(f.E);
    if (Math.abs(e) > 0.045) continue; var k = Math.round(e / 0.005), b = bins.get(k) || bins.set(k, [new THREE.Vector3(), 0]).get(k); b[0].add(v); b[1]++;
  }
  var cl = Array.from(bins.keys()).sort(function (a, b) { return a - b; }).map(function (k) { var b = bins.get(k); return b[0].multiplyScalar(1 / b[1]); });
  if (cl.length < 2) return;
  /* merkez çizgisinin kesitteki noktası */
  var sec0 = section(f).find(function (o) { return o.id === R.art; }); if (!sec0) return;
  C0 = f.C.clone().addScaledVector(f.L, sec0.c[0]).addScaledVector(f.D, sec0.c[1]);
  var near = cl.reduce(function (a, q) { return a.distanceTo(C0) < q.distanceTo(C0) ? a : q; }), sh = C0.clone().sub(near);
  cl = cl.map(function (q) { return q.clone().add(sh); });
  Object.keys(R.nv || {}).forEach(function (id) {
    var o = R.nv[id], d = f.L.clone().multiplyScalar(o[0] / 1000).addScaledVector(f.D, o[1] / 1000), r = (o[2] || 2) / 1000;
    var tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cl.map(function (q) { return q.clone().add(d); })), 48, r, 10, false);
    S.parts = S.parts.filter(function (p) { return p.id !== 'n:' + id; });
    S.parts.push({ id: 'n:' + id, kind: 'nv', pos: tg.attributes.position.array, idx: tg.index.array, n: tg.attributes.position.count, geo: tg });
  });
  Object.keys(R.ves || {}).forEach(function (id) {
    var p = S.parts.find(function (q) { return q.id === id; }), o = R.ves[id]; if (!p) return;
    var so = section(f).find(function (q) { return q.id === id; }); if (!so) return;
    var want = f.L.clone().multiplyScalar(sec0.c[0] + o[0] / 1000).addScaledVector(f.D, sec0.c[1] + o[1] / 1000),
      has = f.L.clone().multiplyScalar(so.c[0]).addScaledVector(f.D, so.c[1]), m = want.sub(has);
    for (var j = 0; j < p.n; j++) { p.pos[j * 3] += m.x; p.pos[j * 3 + 1] += m.y; p.pos[j * 3 + 2] += m.z; }
    p.d = null;
  });
}

/* uzman pozu: prob hedefin üstünde, düzlem normali bloğun USG düzlemi normaline (pn) eşit olacak döndürme/eğim */
function solveExpert() {
  var B = S.B, n = toB((B.sag ? sagN(B) : new THREE.Vector3().fromArray(B.pn)).normalize(), S.F), T = S.X.tgt;
  var p = { x: T.x, y: T.y, yaw: 0, tilt: 0 }, best = null;
  for (var it = 0; it < 4; it++) {
    best = null;
    var t0 = B.tiltFix != null ? B.tiltFix : -40, t1 = B.tiltFix != null ? B.tiltFix : 40;
    for (var yw = -70; yw <= 70; yw += 2) for (var tl = t0; tl <= t1; tl += 2) {
      var f = frame({ x: p.x, y: p.y, yaw: yw, tilt: tl }), d = 1 - Math.abs(f.E.dot(n));
      if (!best || d < best.d) best = { d: d, yaw: yw, tilt: tl, sgn: Math.sign(f.E.dot(n)) };
    }
    p.yaw = best.yaw; p.tilt = best.tilt;
    /* hedef düzlemde ve ortada olsun: C'yi düzlem içinde ve uzun eksende kaydır */
    var f2 = frame(p), r = T.clone().sub(f2.C), off = r.dot(f2.E), s = r.dot(f2.L);
    p.x += f2.E.x * off + f2.L.x * s; p.y += f2.E.y * off + f2.L.y * s;
  }
  return { x: +p.x.toFixed(4), y: +p.y.toFixed(4), yaw: p.yaw, tilt: p.tilt };
}

function build(J, buf, img) {
  var root = S.root, c3 = root.querySelector('.svp-c3');
  root.querySelector('.svp-load').remove();
  S.img = img;
  var renderer = new THREE.WebGLRenderer({ canvas: c3, antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.localClippingEnabled = true; renderer.setClearColor(0x0d161a);
  var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, 0.005, 5);
  S.renderer = renderer; S.scene = scene; S.cam = cam;
  scene.add(new THREE.HemisphereLight(0xfff4ea, 0x283238, 1.0));
  var kl = new THREE.DirectionalLight(0xffffff, 2.0); kl.position.set(-0.5, 1, 0.6); scene.add(kl);
  var fl = new THREE.DirectionalLight(0xcfe6ff, 0.6); fl.position.set(0.8, 0.4, -0.5); scene.add(fl);

  setup(J, buf);
  /* anatomik pozisyon (Sln, 24 Ara 2026): ayakta, yüz öne, kranial yukarı; iç grup blok çerçevesini paketin gerçek duruşuna geri döndürür */
  var sup = new THREE.Group(); scene.add(sup); S.sup = sup; S.scene = scene;
  var M = new THREE.Group(); M.matrixAutoUpdate = false; M.matrix.makeBasis(S.F.x, S.F.y, S.F.z); sup.add(M); S.M = M;
  /* 3B kesit yalnız probun çevresindeki küçük bir pencerede açılır (bütün yarı vücut silinmez; prob hareket edince anatomi kararmaz) */
  S.clip = new THREE.Plane(); S.clipBox = [new THREE.Plane(), new THREE.Plane(), new THREE.Plane(), new THREE.Plane()]; var clips = [S.clip].concat(S.clipBox);
  var COL = { bone: 0xE9DFC6, dm: 0xA83E38, sm: 0xBF5A4E, art: 0xC8262E, ven: 0x3A5FA6, nv: 0xF2C94C };
  S.parts.forEach(function (p) {
    var g = p.geo;
    if (!g) { if (p.ek && (p.kind === 'dm' || p.kind === 'sm')) orientTris(p.pos, p.idx); g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p.pos, 3)); g.setIndex(new THREE.BufferAttribute(p.idx, 1)); g.computeVertexNormals(); }
    var mat = p.kind === 'nv' ? new THREE.MeshStandardMaterial({ color: COL.nv, roughness: 0.4, emissive: 0x3a2a00, clippingPlanes: clips, clipIntersection: true })
      : p.kind === 'fas' ? new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.5, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide, clippingPlanes: clips, clipIntersection: true })
      : new THREE.MeshStandardMaterial({ color: COL[p.kind] || COL.dm, roughness: 0.55, side: THREE.DoubleSide, clippingPlanes: clips, clipIntersection: true, transparent: p.kind === 'sm', opacity: p.kind === 'sm' ? 0.55 : 1 });
    var me = new THREE.Mesh(g, mat); me.visible = !p.h3 && !p.ds3; me.userData.part = p; p.mesh = me; p.e0 = mat.emissive.getHex(); p.o0 = mat.opacity; M.add(me);
  });

  buildSkin(M, clips);
  /* kesit etiketleri: yalnız atlastan eklenen yapılara yeni ad (onaylı kesitlerin etiketleri değişmez) */
  S.nmEk = {}; S.parts.forEach(function (p) { if (p.ek && S.nm[p.id] && !NAMES[p.id]) S.nmEk[p.id] = S.nm[p.id]; });
  dsInit(M);
  var so = S.B.startOff || { dx: -0.03, dy: 0.03, yaw: 30, tilt: 15 }, U = S.B.uzman;
  S.B.start = S.B.start || { x: U.x + so.dx, y: U.y + so.dy, yaw: clamp(U.yaw + so.yaw, -90, 90), tilt: clamp(U.tilt + so.tilt, -40, 40) };
  S.pose = Object.assign({}, S.B.start);
  S.probe = makeProbe(false, S.B.cvx); M.add(S.probe);
  S.ghostP = makeProbe(true, S.B.cvx); S.ghostP.visible = false; M.add(S.ghostP);
  setProbeObj(S.ghostP, S.B.uzman);
  /* iğne ve LA (3B) */
  S.ndl = new THREE.Mesh(new THREE.CylinderGeometry(0.0006, 0.0006, 1, 8).translate(0, 0.5, 0).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xdde3e8, metalness: 0.9, roughness: 0.25 }));
  S.ndl.visible = false; M.add(S.ndl);
  S.la3 = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), new THREE.MeshStandardMaterial({ color: 0x27AE60, transparent: true, opacity: 0.5, depthWrite: false }));
  S.la3.visible = false; M.add(S.la3);

  /* kamera: derinin dışından, uzman pozuna bakış */
  scene.updateMatrixWorld(true);
  var tgB = new THREE.Vector3(U.x, U.y, skinH(U.x, U.y) - 0.01), tW = tgB.clone().applyMatrix4(M.matrixWorld);
  /* ilk bakış önden (anatomik pozisyon), hafif yukarıdan; hedef ekranın ortasında */
  S.orb = { th: anatTh(), ph: 1.35, r: S.B.camR || 0.46, tg: tgB }; S.pos = 'anat';
  S.tgW = tW;

  /* ultrason kanvası ve desenleri */
  S.cu = root.querySelector('.svp-cu'); S.cx = S.cu.getContext('2d');
  S.noise = makeNoise(); S.stri = makeStriation(); S.honey = makeHoney();

  bindUI(); resize();
  S.ro = new ResizeObserver(resize); S.ro.observe(root.querySelector('.svp-3d'));
  loop();
}

/* deri: paketteki yapıların ön zarfı + ciltaltı kalınlığı, yumuşatılmış */
function buildSkin(M, clips) {
  var bx = [1, -1], by = [1, -1];
  var SP = S.skinParts || S.parts;
  SP.forEach(function (p) { if (p.kind === 'nv') return; for (var i = 0; i < p.n; i++) { var x = p.pos[i * 3], y = p.pos[i * 3 + 1]; if (x < bx[0]) bx[0] = x; if (x > bx[1]) bx[1] = x; if (y < by[0]) by[0] = y; if (y > by[1]) by[1] = y; } });
  var st = 0.004, x0 = bx[0] - 0.012, y0 = by[0] - 0.012, nx = Math.ceil((bx[1] - bx[0] + 0.024) / st) + 1, ny = Math.ceil((by[1] - by[0] + 0.024) / st) + 1, E = new Float32Array(nx * ny).fill(-1);
  S.lim = { x: [bx[0], bx[1]], y: [by[0], by[1]] };
  function put(x, y, z) {
    var ix = Math.round((x - x0) / st), iy = Math.round((y - y0) / st);
    if (ix < 0 || iy < 0 || ix >= nx || iy >= ny) return;
    var k = iy * nx + ix; if (z > E[k]) E[k] = z;
  }
  /* üçgen yüzeyinden yoğun örnek: köşeler, kenar ortaları, ağırlık merkezi ve ara noktalar */
  var BW = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [.5, .5, 0], [0, .5, .5], [.5, 0, .5], [1 / 3, 1 / 3, 1 / 3], [.67, .17, .16], [.16, .67, .17], [.17, .16, .67]];
  SP.forEach(function (p) {
    if (p.kind === 'nv' || !p.idx) return;
    var P = p.pos, I = p.idx;
    for (var t = 0; t < I.length; t += 3) {
      var a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
      for (var j = 0; j < BW.length; j++) { var u = BW[j]; put(P[a] * u[0] + P[b] * u[1] + P[c] * u[2], P[a + 1] * u[0] + P[b + 1] * u[1] + P[c + 1] * u[2], P[a + 2] * u[0] + P[b + 2] * u[1] + P[c + 2] * u[2]); }
    }
  });
  /* ön zarf: 8 mm yarıçaplı en büyük değer süzgeci (seyrek hücreleri kapatır) */
  var Mx = new Float32Array(E.length).fill(-1);
  for (var qy = 0; qy < ny; qy++) for (var qx = 0; qx < nx; qx++) {
    var mv = -1;
    for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) { var jx = qx + dx, jy = qy + dy; if (jx >= 0 && jy >= 0 && jx < nx && jy < ny && dx * dx + dy * dy <= 5) mv = Math.max(mv, E[jy * nx + jx]); }
    Mx[qy * nx + qx] = mv;
  }
  E = Mx;
  /* boş hücreleri komşulardan doldur */
  for (var pass = 0; pass < 80; pass++) {
    var ch = 0, F = E.slice();
    for (var iy = 0; iy < ny; iy++) for (var ix = 0; ix < nx; ix++) {
      var k = iy * nx + ix; if (E[k] > -1) continue; var m = -1;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var jx = ix + d[0], jy = iy + d[1]; if (jx >= 0 && jy >= 0 && jx < nx && jy < ny) m = Math.max(m, E[jy * nx + jx]); });
      if (m > -1) { F[k] = m - 0.0012; ch++; }
    }
    E = F; if (!ch) break;
  }
  S.skE = E.slice();
  var H = blur(blur(E, nx, ny, 5), nx, ny, 5);
  for (var k = 0; k < H.length; k++) H[k] = Math.max(H[k] + 0.011, E[k] + 0.006);
  H = blur(H, nx, ny, 2);
  for (k = 0; k < H.length; k++) H[k] = Math.max(H[k], E[k] + 0.005);
  H = blur(H, nx, ny, 1);
  /* B.skinAdd (mm): modelde olmayan deri altı yağ dokusu için deri yüzeyi yükseltilir (LFKS: sinir kasların üstündeki yağlı tünelde) */
  if (S.B && S.B.skinAdd) for (k = 0; k < H.length; k++) H[k] += S.B.skinAdd / 1000;
  S.sk = { x0: x0, y0: y0, st: st, nx: nx, ny: ny, H: H };
  if (!M) return;
  var g = new THREE.PlaneGeometry((nx - 1) * st, (ny - 1) * st, nx - 1, ny - 1), P = g.attributes.position;
  for (var i = 0; i < P.count; i++) {
    var x = P.getX(i) + x0 + (nx - 1) * st / 2, y = P.getY(i) + y0 + (ny - 1) * st / 2;
    P.setXYZ(i, x, y, skinH(x, y));
  }
  g.computeVertexNormals();
  S.skin = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xE8B89A, roughness: 0.8, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide, clippingPlanes: clips, clipIntersection: true }));
  S.skin.renderOrder = 3; M.add(S.skin);
  /* derin fasya (3Banatomibirleştirilmis.md): kasların dış zarfının 1,5 mm üstünde ince, yarı saydam tabaka (uylukta fasya lata); yalnız diseksiyonda görünür, deriyi ve kesiti değiştirmez */
  var Fz = blur(S.skE, nx, ny, 1), gf = new THREE.PlaneGeometry((nx - 1) * st, (ny - 1) * st, nx - 1, ny - 1), PF = gf.attributes.position;
  for (i = 0; i < PF.count; i++) {
    var fx = PF.getX(i) + x0 + (nx - 1) * st / 2, fy = PF.getY(i) + y0 + (ny - 1) * st / 2, ix2 = Math.round((fx - x0) / st), iy2 = Math.round((fy - y0) / st);
    PF.setXYZ(i, fx, fy, Fz[Math.min(ny - 1, Math.max(0, iy2)) * nx + Math.min(nx - 1, Math.max(0, ix2))] + 0.0015);
  }
  gf.computeVertexNormals();
  S.fascia = new THREE.Mesh(gf, new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.5, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide, clippingPlanes: clips, clipIntersection: true }));
  S.fascia.renderOrder = 2; S.fascia.visible = false; S.fascia.userData.part = { id: 'fas:derin', cat: 'bag' }; M.add(S.fascia);
}
function blur(A, nx, ny, r) {
  var B = new Float32Array(A.length), C = new Float32Array(A.length), x, y, k, s, c;
  for (y = 0; y < ny; y++) for (x = 0; x < nx; x++) { s = 0; c = 0; for (k = -r; k <= r; k++) { var j = x + k; if (j >= 0 && j < nx) { s += A[y * nx + j]; c++; } } B[y * nx + x] = s / c; }
  for (y = 0; y < ny; y++) for (x = 0; x < nx; x++) { s = 0; c = 0; for (k = -r; k <= r; k++) { var j = y + k; if (j >= 0 && j < ny) { s += B[j * nx + x]; c++; } } C[y * nx + x] = s / c; }
  return C;
}
function skinH(x, y) {
  var K = S.sk, fx = Math.min(K.nx - 1.001, Math.max(0, (x - K.x0) / K.st)), fy = Math.min(K.ny - 1.001, Math.max(0, (y - K.y0) / K.st));
  var ix = Math.floor(fx), iy = Math.floor(fy), ax = fx - ix, ay = fy - iy, H = K.H, n = K.nx;
  return (H[iy * n + ix] * (1 - ax) + H[iy * n + ix + 1] * ax) * (1 - ay) + (H[(iy + 1) * n + ix] * (1 - ax) + H[(iy + 1) * n + ix + 1] * ax) * ay;
}
function skinN(x, y) {
  /* prob yüzü ~4 cm: normal bu genişlikte ortalanır */
  var e = 0.015, dx = (skinH(x + e, y) - skinH(x - e, y)) / (2 * e), dy = (skinH(x, y + e) - skinH(x, y - e)) / (2 * e);
  return new THREE.Vector3(-dx, -dy, 1).normalize();
}

/* prob pozu → çerçeve: C deri noktası, L uzun eksen (ekranda sağa), D ışın (derine), E düzlem normali */
function frame(p) {
  var C = new THREE.Vector3(p.x, p.y, skinH(p.x, p.y)), N = skinN(p.x, p.y);
  var L = new THREE.Vector3(1, 0, 0); L.addScaledVector(N, -L.dot(N)).normalize();
  L.applyAxisAngle(N, THREE.MathUtils.degToRad(p.yaw));
  var D = N.clone().negate().applyAxisAngle(L, THREE.MathUtils.degToRad(p.tilt));
  var E = new THREE.Vector3().crossVectors(L, D).normalize();
  return { C: C, L: L, D: D, E: E, N: N };
}

/* konveks blokta (B.cvx) 3B prob da konveks: kavisli geniş yüz ve yelpaze ışın (Sln 25 Ara 2026: "QL3 blokta probu konveks prob göster") */
function makeProbe(ghost, cvx) {
  var g = new THREE.Group(), face, neck;
  var mat = ghost ? new THREE.MeshBasicMaterial({ color: 0x7CE3F0, wireframe: true, transparent: true, opacity: 0.7 }) : new THREE.MeshStandardMaterial({ color: 0xE6ECEF, roughness: 0.35 });
  var R = 0.04, w = 0.05, y0 = R - Math.sqrt(R * R - w * w / 4), a0 = Math.asin(w / 2 / R);
  if (cvx) {
    var sh = new THREE.Shape(); sh.moveTo(-w / 2, y0);
    for (var i = 1; i <= 16; i++) { var t = -a0 + 2 * a0 * i / 16; sh.lineTo(R * Math.sin(t), R - R * Math.cos(t)); }
    sh.lineTo(w / 2, 0.020); sh.lineTo(-w / 2, 0.020); sh.closePath();
    face = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.013, bevelEnabled: false, curveSegments: 16 }).translate(0, 0, -0.0065), mat); g.add(face);
    neck = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.014, 0.016), mat); neck.position.y = 0.027; g.add(neck);
  } else {
    face = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.012, 0.011), mat); face.position.y = 0.006; g.add(face);
    neck = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.016, 0.016), mat); neck.position.y = 0.020; g.add(neck);
  }
  var hand = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, 0.07, 16), mat); hand.position.y = cvx ? 0.068 : 0.062; g.add(hand);
  if (!ghost) {
    /* işaret çentiği: ekranın soluna (lateral) denk gelen uç */
    var mk = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.006, 0.013), new THREE.MeshStandardMaterial({ color: 0x2F80ED })); mk.position.set(cvx ? -0.0235 : -0.0185, cvx ? 0.016 : 0.012, 0); g.add(mk);
    var bg;
    if (cvx) {
      var fs = new THREE.Shape(), A = a0 * 1.15, R1 = R + 0.06;
      fs.moveTo(R * Math.sin(-A), R - R * Math.cos(-A));
      for (var j = 1; j <= 16; j++) { var u = -A + 2 * A * j / 16; fs.lineTo(R * Math.sin(u), R - R * Math.cos(u)); }
      for (var k2 = 16; k2 >= 0; k2--) { var v = -A + 2 * A * k2 / 16; fs.lineTo(R1 * Math.sin(v), R - R1 * Math.cos(v)); }
      fs.closePath(); bg = new THREE.ShapeGeometry(fs);
    } else bg = new THREE.PlaneGeometry(0.038, 0.06).translate(0, -0.03, 0);
    var beam = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: 0x5ad1e6, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
    beam.renderOrder = 4; g.add(beam); g.userData.beam = beam;
    g.traverse(function (o) { o.userData.probe = 1; });
  }
  return g;
}
function setProbeObj(o, p) {
  var f = frame(p), Y = f.D.clone().negate(), Z = new THREE.Vector3().crossVectors(f.L, Y);
  var m = new THREE.Matrix4().makeBasis(f.L, Y, Z); m.setPosition(f.C);
  o.matrixAutoUpdate = false; o.matrix.copy(m); o.matrixWorldNeedsUpdate = true;
  return f;
}

/* ---------- kesit ---------- */
function section(f) {
  var out = [];
  S.parts.forEach(function (p) {
    if (p.kind === 'fas' || p.ns) return; /* kesite girmeyen 3B parçaları (B.show3) ve fasya ve bağ katmanları yalnız 3B diseksiyondadır (kesitteki fasya çizgileri ayrıca çizilir) */
    var pos = p.pos, idx = p.idx, n = p.n, d = p.d || (p.d = new Float32Array(n)), mn = 1, mx = -1, C = f.C, E = f.E;
    for (var i = 0; i < n; i++) { var v = (pos[i * 3] - C.x) * E.x + (pos[i * 3 + 1] - C.y) * E.y + (pos[i * 3 + 2] - C.z) * E.z; if (v === 0) v = 1e-9; d[i] = v; if (v < mn) mn = v; if (v > mx) mx = v; }
    if (mn > 0 || mx < 0) return;
    var adj = new Map(), P = new Map();
    function key(a, b) { return a < b ? a * n + b : b * n + a; }
    function pt(a, b) {
      var k = key(a, b); if (P.has(k)) return k;
      var lo = Math.min(a, b), hi = Math.max(a, b), s = d[lo] / (d[lo] - d[hi]);
      var x = pos[lo * 3] + s * (pos[hi * 3] - pos[lo * 3]), y = pos[lo * 3 + 1] + s * (pos[hi * 3 + 1] - pos[lo * 3 + 1]), z = pos[lo * 3 + 2] + s * (pos[hi * 3 + 2] - pos[lo * 3 + 2]);
      var dx = x - C.x, dy = y - C.y, dz = z - C.z;
      P.set(k, [dx * f.L.x + dy * f.L.y + dz * f.L.z, dx * f.D.x + dy * f.D.y + dz * f.D.z]); return k;
    }
    function link(a, b) { (adj.get(a) || adj.set(a, []).get(a)).push(b); (adj.get(b) || adj.set(b, []).get(b)).push(a); }
    for (var t = 0; t < idx.length; t += 3) {
      var a = idx[t], b = idx[t + 1], c = idx[t + 2], ks = [];
      if ((d[a] > 0) !== (d[b] > 0)) ks.push(pt(a, b));
      if ((d[b] > 0) !== (d[c] > 0)) ks.push(pt(b, c));
      if ((d[c] > 0) !== (d[a] > 0)) ks.push(pt(c, a));
      if (ks.length === 2) link(ks[0], ks[1]);
    }
    var seen = new Set(), loops = [];
    adj.forEach(function (_, k0) {
      if (seen.has(k0)) return; var path = [k0], prev = -1, cur = k0; seen.add(k0);
      for (var g = 0; g < 100000; g++) {
        var nb = adj.get(cur), nx = nb[0] === prev && nb.length > 1 ? nb[1] : nb[0];
        if (nx === undefined || nx === k0 || seen.has(nx)) break; seen.add(nx); path.push(nx); prev = cur; cur = nx;
      }
      if (path.length > 2) loops.push(path.map(function (k) { return P.get(k); }));
    });
    if (loops.length) {
      var cx = 0, cy = 0, cn = 0; loops.forEach(function (l) { l.forEach(function (q) { cx += q[0]; cy += q[1]; cn++; }); });
      out.push({ id: p.id, kind: p.kind, loops: loops, c: [cx / cn, cy / cn] });
    }
  });
  return out;
}

/* paketteki sinir yolu şematiktir; kesitte femoral sinir iliopsoasın üstünden ≤7 mm uzaktaysa kasın yüzüne oturtulur
   (literatür: sinir fasya iliakanın altında, iliopsoasın üzerindedir) */
function seat(sec) {
  var nv = sec.find(function (o) { return o.id === 'n:fn'; }); if (!nv) return;
  var ip = sec.filter(function (o) { return o.id === 'ili' || o.id === 'pso'; }), ry = 0.0022;
  var tb = null; [-0.003, 0, 0.003].forEach(function (d) { var t = topT(ip, nv.c[0] + d); if (t != null && t > nv.c[1] && (tb == null || t < tb)) tb = t; });
  if (tb != null) { var gap = tb - (nv.c[1] + ry); if (gap > 0 && gap < 0.007) nv.c[1] = tb - ry - 0.0003; }
}

/* ---------- uzman pozuna yakınlık ---------- */
function match(p) {
  var U = S.B.uzman, T = S.B.tol;
  var dpos = Math.hypot(p.x - U.x, p.y - U.y) * 1000, dyaw = ((p.yaw - U.yaw + 540) % 360) - 180, dtilt = p.tilt - U.tilt;
  var e = Math.max(dpos / T.pos, Math.abs(dyaw) / T.yaw, Math.abs(dtilt) / T.tilt);
  /* yaklaşma yeterli: toleransın YAKIN katı içinde gerçek kare ve iğne/LA görünür; uzaklaşınca kesite dönülür */
  return { e: e, dpos: dpos, dx: (U.x - p.x) * 1000, dy: (U.y - p.y) * 1000, dyaw: dyaw, dtilt: dtilt,
    prox: 1 - smooth(YAKIN, YAKIN + 2.2, e), alpha: 1 - smooth(YAKIN, YAKIN + 0.6, e), ok: e <= YAKIN };
}
var YAKIN = 1.8;
function smooth(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

/* blok çerçevesindeki bir yön → anatomik sözcük (sağ taraf: +x medial) */
function anat(vB) {
  var F = S.F, v = F.x.clone().multiplyScalar(vB[0]).addScaledVector(F.y, vB[1]).addScaledVector(F.z, vB[2] || 0);
  var med = S.side < 0 ? 1 : -1, c = [v.x * med, v.y, v.z], i = 0;
  for (var k = 1; k < 3; k++) if (Math.abs(c[k]) > Math.abs(c[i])) i = k;
  var W2 = [[w('mediale', 'medially'), w('laterale', 'laterally')], [w('kraniale', 'cranially'), w('kaudale', 'caudally')], [w('öne', 'anteriorly'), w('arkaya', 'posteriorly')]];
  return W2[i][c[i] >= 0 ? 0 : 1];
}
function hints(m) {
  var H = [], T = S.B.tol, nm = w(S.B.name[0], S.B.name[1]);
  if (m.dpos <= T.pos * YAKIN) H.push([1, w('Konum: hedef ve işaret yapılar görüntüde', 'Position: target and landmarks in view')]);
  else {
    var ps = [], ax = Math.abs(m.dx) >= Math.abs(m.dy) ? [[m.dx, [1, 0]], [m.dy, [0, 1]]] : [[m.dy, [0, 1]], [m.dx, [1, 0]]];
    ax.forEach(function (a) { if (Math.abs(a[0]) > 3) ps.push(Math.round(Math.abs(a[0])) + ' mm ' + anat([a[1][0] * Math.sign(a[0]), a[1][1] * Math.sign(a[0])])); });
    H.push([0, w('Probu ', 'Slide the probe ') + ps.join(w(' ve ', ' and ')) + w(' kaydır.', '.')]);
  }
  if (Math.abs(m.dyaw) <= T.yaw * YAKIN) H.push([1, w('Yön: ', 'Orientation: ') + nm + w(' için uzun eksen doğru', ' long axis correct')]);
  else H.push([0, w('Probu ', 'Rotate the probe ') + Math.round(Math.abs(m.dyaw)) + '° ' + (m.dyaw > 0 ? '⟲' : '⟳') + w(' yönünde döndür.', ' way.')]);
  if (Math.abs(m.dtilt) <= T.tilt * YAKIN) H.push([1, w('Eğim: uzman eğimine yakın', 'Tilt: close to the expert tilt')]);
  else H.push([0, w('Işını ', 'Tilt the beam ') + Math.round(Math.abs(m.dtilt)) + '° ' + anat([0, m.dtilt > 0 ? -1 : 1, 0]) + w(' eğ.', '.')]);
  return H;
}

/* ---------- çizim: ultrason ---------- */
function drawUS(now) {
  var g = S.cx, W = S.cu.width, Hh = S.cu.height, k = Hh / S.depth, half = (S.B.cvx ? 26 : 19) * k, cx0 = W / 2, bx = S.B.box[0], by = S.B.box[1];
  var m = S.m, sec = S.sec, alpha = S.real ? S.alpha : 0;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, Hh);

  /* kesit → piksel; uzman pozunda gerçek karenin işaretlerine doğru ölçek/kaydırma (dönme yok) */
  var tr = { s: 1, tx: 0, ty: 0 };
  var AN = S.B.anchors, o1 = sec.find(function (o) { return o.id === AN[0][0]; }), o2 = sec.find(function (o) { return o.id === AN[1][0]; });
  if (alpha > 0 && o1 && o2 && S.img) {
    var q1 = [AN[0][1][0] - bx, AN[0][1][1] - by], q2 = [AN[1][1][0] - bx, AN[1][1][1] - by];
    var p1 = [cx0 + o1.c[0] * 1000 * k, o1.c[1] * 1000 * k], p2 = [cx0 + o2.c[0] * 1000 * k, o2.c[1] * 1000 * k];
    var sc = Math.max(0.5, Math.min(2, Math.hypot(q2[0] - q1[0], q2[1] - q1[1]) / Math.max(20, Math.hypot(p2[0] - p1[0], p2[1] - p1[1]))));
    var mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2, ix = (q1[0] + q2[0]) / 2, iy = (q1[1] + q2[1]) / 2;
    var a = smooth(0, 1, alpha); tr = { s: 1 + (sc - 1) * a, tx: (ix - mx * sc) * a, ty: (iy - my * sc) * a };
  }
  g.save();
  g.beginPath();
  /* konveks prob (B.cvx): kesit yelpaze biçiminde görünür (SANALPROB.md: "konveks kavisli, cvx: 1") */
  if (S.B.cvx) { var R0 = 40 * k, A0 = Math.atan2(half, R0); g.arc(cx0, -R0, R0 + Hh * 1.2, Math.PI / 2 + A0, Math.PI / 2 - A0, true); g.arc(cx0, -R0, R0, Math.PI / 2 - A0, Math.PI / 2 + A0, false); g.closePath(); }
  else g.rect(cx0 - half, 0, 2 * half, Hh);
  g.clip();
  g.setTransform(tr.s, 0, 0, tr.s, tr.tx, tr.ty);
  function P(q) { return [cx0 + q[0] * 1000 * k, q[1] * 1000 * k]; }
  function path(o, scale) {
    g.beginPath();
    o.loops.forEach(function (l) {
      l.forEach(function (q, i) { var p = P(q); if (scale) { var c = P(o.c); p = [c[0] + (p[0] - c[0]) * scale, c[1] + (p[1] - c[1]) * scale]; } i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); });
      g.closePath();
    });
  }
  /* ciltaltı ve bağ dokusu */
  var bg = g.createLinearGradient(0, 0, 0, Hh); bg.addColorStop(0, '#363636'); bg.addColorStop(0.25, '#272727'); bg.addColorStop(1, '#1b1b1b');
  g.fillStyle = bg; g.fillRect(cx0 - half - 400, 0, 2 * half + 800, Hh * 3);
  g.save(); g.globalAlpha = 0.14; g.fillStyle = S.stri; g.fillRect(cx0 - half, 0, 2 * half, Hh); g.restore();
  /* kaslar */
  sec.filter(function (o) { return o.kind === 'dm' || o.kind === 'sm'; }).forEach(function (o) {
    path(o); g.fillStyle = '#626262'; g.fill('evenodd'); g.save(); g.clip('evenodd'); g.globalAlpha = 0.7; g.fillStyle = S.stri; g.fillRect(-400, -400, 1400, 1400); g.restore();
    g.strokeStyle = '#7a7a7a'; g.lineWidth = 1.2; g.stroke();
  });
  /* fasya lata: yapıların üst zarfı, geniş pencerede düzleştirilmiş, ~2 mm üstte */
  fasLata(g, P, sec.filter(function (o) { return o.kind !== 'bone' && o.kind !== 'nv'; }));
  /* fasya iliaka: lateralde iliopsoas yüzü → sinirin üstü → femoral damarların derini */
  if (S.B.fi) fasIliaca(g, P, sec);
  /* damarlar: anekoik lümen, parlak duvar, arkasında akustik güçlenme; arter atımı */
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var puls = reduce ? 1 : 1 + 0.045 * Math.max(0, Math.sin(now / 1000 * 2 * Math.PI * 1.2));
  sec.filter(function (o) { return o.kind === 'art' || o.kind === 'ven'; }).forEach(function (o) {
    var sc = o.kind === 'art' ? puls : 1, c = P(o.c);
    var eg = g.createLinearGradient(0, c[1], 0, c[1] + 140); eg.addColorStop(0, 'rgba(255,255,255,.10)'); eg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = eg; g.fillRect(c[0] - 40, c[1], 80, 140);
    path(o, sc); g.fillStyle = '#050505'; g.fill('evenodd'); g.strokeStyle = '#a5a5a5'; g.lineWidth = 2; g.stroke();
  });
  /* sinirler: femoral sinir yassı-oval, bal peteği; diğerleri küçük parlak nokta */
  sec.filter(function (o) { return o.kind === 'nv'; }).forEach(function (o) {
    var c = P(o.c);
    g.save(); g.translate(c[0], c[1]);
    /* sinir kesiti: hedef femoral sinir yassı oval (literatür), diğerleri kesit boyutunda */
    var ex = [0, 0]; o.loops.forEach(function (l) { l.forEach(function (q) { ex[0] = Math.max(ex[0], Math.abs(q[0] - o.c[0])); ex[1] = Math.max(ex[1], Math.abs(q[1] - o.c[1])); }); });
    var big = S.B.fi && o.id === S.B.nerve, rx = (big ? 4.5 : clamp(ex[0] * 1000, 1.2, 4)) * k, ry = (big ? 2.2 : clamp(ex[1] * 1000, 1.0, 3)) * k;
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = '#cfcfcf'; g.fill();
    if (rx > 2 * k) { g.save(); g.clip(); g.fillStyle = S.honey; g.fillRect(-rx, -ry, 2 * rx, 2 * ry); g.restore(); g.strokeStyle = '#f5f5f5'; g.lineWidth = 2; g.stroke(); }
    g.restore();
  });
  /* benek, derinlik zayıflaması, deri çizgisi */
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = S.noise; g.fillRect(0, 0, W, Hh); g.globalCompositeOperation = 'source-over';
  var at = g.createLinearGradient(0, 0, 0, Hh); at.addColorStop(0, 'rgba(0,0,0,0)'); at.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = at; g.fillRect(0, 0, W, Hh);
  g.fillStyle = 'rgba(235,235,235,.85)'; g.fillRect(cx0 - half, 0, 2 * half, 3);
  g.restore();

  /* etiketler (model kesiti) */
  if (S.labels && alpha < 0.6) {
    g.save(); g.globalAlpha = 1 - alpha / 0.6; g.font = '600 13px system-ui,sans-serif'; g.textAlign = 'center';
    var done = {}, bxs = [];
    sec.forEach(function (o) {
      var nm = (S.B.names && S.B.names[o.id]) || NAMES[o.id] || (S.nmEk && S.nmEk[o.id]); if (!nm) return; var t = term(w(nm[0], nm[1])); if (done[t]) return; done[t] = 1;
      var c = P(o.c); c = [c[0] * tr.s + tr.tx, c[1] * tr.s + tr.ty];
      if (c[0] < cx0 - half + 10 || c[0] > cx0 + half - 10 || c[1] < 14 || c[1] > Hh - 8) return;
      var col = o.kind === 'art' ? '#ff6b6b' : o.kind === 'ven' ? '#7fa8ff' : o.kind === 'nv' ? '#F2C94C' : '#e9e1cf';
      /* çakışma önleme (Sln 26 Ara 2026: "Yazılar çakışıyor"): kutu doluysa etiket 24 px aşağı/yukarı kayar, yer yoksa yazılmaz */
      var wd = g.measureText(t).width + 14, y0 = c[1] - (o.kind === 'nv' ? 14 : 0), pos = null;
      for (var k = 0; k < 9 && !pos; k++) { var yy = y0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 24; if (yy < 12 || yy > Hh - 12) continue;
        if (!bxs.some(function (q) { return Math.abs(q[0] - c[0]) < (q[2] + wd) / 2 + 3 && Math.abs(q[1] - yy) < 25; })) pos = yy; }
      var lx = c[0]; /* dikeyde yer yoksa yazılmaz; ok çizilmez (Sln 27 Ara 2026: "okları kaldıralım") */
      if (pos == null) return; bxs.push([lx, pos, wd]);
      lbl(g, t, lx, pos, col);
    });
    g.restore();
  }
  /* gerçek kare */
  if (alpha > 0 && S.img) {
    g.save(); g.globalAlpha = smooth(0.15, 1, alpha); g.drawImage(S.img, bx, by, W, Hh, 0, 0, W, Hh);
    if (S.labels && alpha > 0.6) {
      g.globalAlpha = smooth(0.6, 1, alpha); g.font = '600 13px system-ui,sans-serif'; g.textAlign = 'center';
      S.B.lab.forEach(function (l) { var col = { n: '#F2C94C', v: '#ff6b6b', ve: '#7fa8ff', m: '#e9e1cf', b: '#EDE3C4', o: '#ffffff' }[l[0]] || '#ffffff'; lbl(g, w(l[3], l[4]), l[1] - bx, l[2] - by, col, l[0] === 'o'); });
    }
    g.restore();
    /* iğne ve LA yalnız gerçek kare belirginken çizilir; geçişte modelden kesitin üstüne (yanlış yerdeki damarların üstüne) düşmez */
    if (S.anim && alpha > 0.5) { g.save(); g.globalAlpha = smooth(0.5, 0.95, alpha); drawAnim(g, now); g.restore(); }
  }
  /* derinlik cetveli ve işaret noktası */
  g.fillStyle = '#9fb3ba'; g.font = '12px system-ui,sans-serif'; g.textAlign = 'right';
  if (alpha < 0.5) for (var cm = 1; cm * 10 < S.depth; cm++) { var y = cm * 10 * k; g.fillRect(W - 10, y - 1, 8, 2); g.fillText(cm + ' cm', W - 14, y + 4); }
  g.beginPath(); g.arc(cx0 - half + 10, 12, 4, 0, Math.PI * 2); g.fillStyle = '#2F80ED'; g.fill();
}
function topT(objs, sm) {
  var best = null;
  objs.forEach(function (o) { o.loops.forEach(function (l) { for (var i = 0; i < l.length; i++) { var a = l[i], b = l[(i + 1) % l.length]; if ((a[0] - sm) * (b[0] - sm) <= 0 && a[0] !== b[0]) { var t = a[1] + (sm - a[0]) / (b[0] - a[0]) * (b[1] - a[1]); if (t > 0.0005 && (best == null || t < best)) best = t; } } }); });
  return best;
}
function fasLata(g, P, objs) {
  var S0 = [], st = 0.0005;
  for (var sm = -0.0195; sm <= 0.0195 + 1e-9; sm += st) S0.push([sm, topT(objs, sm)]);
  var T1 = S0.map(function (q, i) { var m = null; for (var j = -16; j <= 16; j++) { var r = S0[i + j]; if (r && r[1] != null && (m == null || r[1] < m)) m = r[1]; } return m; });
  var T2 = T1.map(function (t, i) { var a = 0, c = 0; for (var j = -12; j <= 12; j++) { var r = T1[i + j]; if (r != null) { a += r; c++; } } return c ? a / c : null; });
  g.save(); g.strokeStyle = '#d6d6d6'; g.globalAlpha = 0.7; g.lineWidth = 2; g.beginPath(); var pen = false;
  T2.forEach(function (t, i) { if (t == null) { pen = false; return; } var raw = S0[i][1], tt = Math.min(t, raw == null ? t : raw) - 0.002; if (tt < 0.003) tt = 0.003; var p = P([S0[i][0], tt]); pen ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); pen = true; });
  g.stroke(); g.restore();
}
function fasIliaca(g, P, sec) {
  var nv = sec.find(function (o) { return o.id === 'n:fn'; }); if (!nv) return;
  var ar = sec.find(function (o) { return o.id === 'fa'; }) || sec.find(function (o) { return o.id === 'eia'; });
  var ip = sec.filter(function (o) { return o.id === 'ili' || o.id === 'pso'; });
  var ns = nv.c[0], nt = nv.c[1] - 0.0022 - 0.0012, sL = ns - 0.012, tL = topT(ip, sL);
  var pts = [[sL - 0.012, (topT(ip, sL - 0.012) || tL || nt + 0.002)], [sL, tL || nt + 0.0015], [ns - 0.005, nt + 0.0008], [ns, nt], [ns + 0.005, nt + 0.0006]];
  if (ar) { var ab = ar.loops[0].reduce(function (m, q) { return Math.max(m, q[1]); }, 0); pts.push([ar.c[0] - 0.004, ab + 0.0012], [ar.c[0] + 0.004, ab + 0.0015]); }
  else pts.push([ns + 0.012, nt + 0.002]);
  g.save(); g.strokeStyle = '#efefef'; g.lineWidth = 2.6; g.globalAlpha = 0.95; g.beginPath();
  var q = pts.map(P); g.moveTo(q[0][0], q[0][1]);
  for (var i = 1; i < q.length - 1; i++) { var mx = (q[i][0] + q[i + 1][0]) / 2, my = (q[i][1] + q[i + 1][1]) / 2; g.quadraticCurveTo(q[i][0], q[i][1], mx, my); }
  g.lineTo(q[q.length - 1][0], q[q.length - 1][1]); g.stroke(); g.restore();
}
function fasLine(g, P, fn, col, lw, a) {
  var pts = [];
  for (var sm = -0.0195; sm <= 0.0195; sm += 0.0005) { var t = fn(sm); pts.push(t == null ? null : P([sm, t])); }
  /* yumuşat */
  var sm2 = pts.map(function (p, i) { if (!p) return null; var x = 0, y = 0, c = 0; for (var j = -3; j <= 3; j++) { var q = pts[i + j]; if (q) { x += q[0]; y += q[1]; c++; } } return [x / c, y / c]; });
  g.save(); g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath();
  var pen = false; sm2.forEach(function (p) { if (!p) { pen = false; return; } pen ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); pen = true; });
  g.stroke(); g.restore();
}
function lbl(g, t, x, y, col, plain) {
  if (plain) { g.fillStyle = col; g.fillText(t, x, y); return; }
  var wd = g.measureText(t).width + 14;
  g.fillStyle = 'rgba(8,14,18,.78)'; g.strokeStyle = col; g.lineWidth = 1.4;
  g.beginPath(); g.roundRect(x - wd / 2, y - 11, wd, 22, 11); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.fillText(t, x, y + 4.5);
}

/* iğne ve evreli LA yayılımı (gerçek kare üzerinde; 3B ile eş zamanlı) */
function drawAnim(g, now) {
  var t = now - S.anim.t0, B = S.B, bx = B.box[0], by = B.box[1], n0 = [B.needle[0][0] - bx, B.needle[0][1] - by], tip = [B.tip[0] - bx, B.tip[1] - by], la = B.la;
  var u = Math.min(1, t / 3000), nx = n0[0] + (tip[0] - n0[0]) * u, ny = n0[1] + (tip[1] - n0[1]) * u;
  var ph = t < 3000 ? 0 : t < 5200 ? 0.28 * smooth(3000, 5200, t) : t < 7800 ? 0.28 + 0.4 * smooth(5200, 7800, t) : 0.68 + 0.6 * smooth(7800, 11000, t);
  /* ikinci enjeksiyon (ör. aksiller: MK'den sonra arterin derini): iğne tip2'ye yönlenir, LA la2'de açılır */
  var L2 = [[la, B.la2 ? Math.min(ph, 0.75) : ph]];
  if (B.tip2 && t > 5200) { var u2 = smooth(5200, 6500, t), t2 = [B.tip2[0] - bx, B.tip2[1] - by]; nx = tip[0] + (t2[0] - tip[0]) * u2; ny = tip[1] + (t2[1] - tip[1]) * u2; }
  if (B.la2 && t > 6000) L2.push([B.la2, 0.3 + 0.95 * smooth(6000, 11000, t)]);
  L2.forEach(function (Q) { drawLA(g, Q[0], Q[1], B, bx, by); });
  g.save(); g.strokeStyle = '#eef3f6'; g.lineWidth = 3; g.shadowColor = '#fff'; g.shadowBlur = 6;
  g.beginPath(); g.moveTo(n0[0], n0[1]); g.lineTo(nx, ny); g.stroke();
  g.beginPath(); g.arc(nx, ny, 3.5, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill(); g.restore();
  drawAnimRest(g, t, u, ph);
}
function drawLA(g, la, ph, B, bx, by) {
  if (ph > 0) {
    /* LA geniş yayılır ama damar lümenlerine (B.art) girmez: lümenler kırpma ile dışarıda bırakılır */
    /* LA plan boyunca uzar; kalınlığı çizilen ry'yi aşmaz (kas içine taşmaz) */
    var rx = la.rx * 1.3 * ph, ry = la.ry * Math.max(ph, 0.35);
    g.save();
    /* her lümen ayrı kırpılır: üst üste binen iki damar dairesi evenodd'da birbirini sıfırlayıp LA'yı içeri sokuyordu */
    (B.art || []).forEach(function (A) { g.beginPath(); g.rect(0, 0, g.canvas.width, g.canvas.height); g.moveTo(A[0] - bx + A[2] + 8, A[1] - by); g.arc(A[0] - bx, A[1] - by, A[2] + 8, 0, Math.PI * 2, true); g.clip('evenodd'); });
    /* LA yalnız bloğun fasya kompartmanında yayılır (ör. femoral: fasya iliaka altı, iliopsoas üstü); dışına taşmaz */
    if (B.laIn) { g.beginPath(); B.laIn.forEach(function (q, i) { i ? g.lineTo(q[0] - bx, q[1] - by) : g.moveTo(q[0] - bx, q[1] - by); }); g.closePath(); g.clip(); }
    g.translate(la.cx - bx, la.cy - by); if (la.rot) g.rotate(la.rot * Math.PI / 180);
    var rg = g.createRadialGradient(0, 0, 2, 0, 0, rx); rg.addColorStop(0, 'rgba(39,174,96,.55)'); rg.addColorStop(1, 'rgba(39,174,96,.12)');
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    g.fillStyle = rg; g.fill(); g.setLineDash([5, 4]); g.strokeStyle = '#27AE60'; g.lineWidth = 1.5; g.stroke(); g.restore();
  }
}
function drawAnimRest(g, t, u, ph) {
  /* Sln 25 Ara 2026: "Usg karelerinin sol üst köşesindeki kendine not düştüğün cümleleri sil": adım yazısı karenin üstüne çizilmez */
  /* 3B */
  var la3 = S.la3d;
  if (la3) {
    S.ndl.visible = true; S.ndl.position.copy(la3.entry); S.ndl.lookAt(S.M.localToWorld(la3.tip.clone())); S.ndl.scale.set(1, 1, la3.len * Math.max(0.001, u));
    S.ndl.matrixAutoUpdate = true;
    S.la3.visible = ph > 0; var r = Math.max(0.05, ph) * 1.2;
    /* en büyük boyda bir kez sığdırılır; küçük evreler aynı merkezli olduğu için onun içinde kalır */
    if (!la3.fit) {
      var F = S.B.la3fix;
      /* telefonda arama yapılmaz: önceden hesaplanmış yerleşim kullanılır, yoksa laBest */
      if (F) { la3.at = la3.at.clone().addScaledVector(la3.ax[0], F.off[0] / 1000).addScaledVector(la3.ax[1], F.off[1] / 1000).addScaledVector(la3.ax[2], F.off[2] / 1000); la3.fit = F.fit.slice(); } else laBest(la3);
    }
    var R3 = la3.r.map(function (v, i) { return v * r * la3.fit[i]; });
    S.la3.position.copy(la3.at); S.la3.scale.set(R3[0], R3[1], R3[2]);
  }
}
/* 3B LA elipsoidi hiçbir damar köşesini içine almayacak kadar küçültülür (damar lümenine girmez) */
/* 3B LA elipsoidi damar (arter, ven) ve kas köşelerini içine almaz (Sln: "Lokal anestezik arter ven ve kas içine yayılmayacak").
   Damar için çakışan eksende daraltılır; kas için fasya düzlemine dik kalınlık 1 mm'ye kadar incelir. */
function laFit(c, R, ax, pts) {
  /* eksenler 3B LA ağının kendi eksenleri: 0 = probun uzun ekseni (L), 1 = düzlem normali (E), 2 = derinlik (D) */
  var f = [1, 1, 1], MIN = 0.001, A = ax || [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
  function test(pts, n, lim) {
    lim = lim || 1;
    for (var i = 0; i < n; i++) {
      var x = pts[i * 3] - c.x, y = pts[i * 3 + 1] - c.y, z = pts[i * 3 + 2] - c.z;
      var d0 = (x * A[0].x + y * A[0].y + z * A[0].z) / (R[0] * f[0]), d1 = (x * A[1].x + y * A[1].y + z * A[1].z) / (R[1] * f[1]), d2 = (x * A[2].x + y * A[2].y + z * A[2].z) / (R[2] * f[2]);
      /* çakışma hangi eksende en baskınsa LA o eksende daraltılır */
      if (d0 * d0 + d1 * d1 + d2 * d2 < lim) { var q0 = d0 * d0, q1 = d1 * d1, q2 = d2 * d2; return q0 >= q1 && q0 >= q2 ? 0 : q1 >= q2 ? 1 : 2; }
    }
    return -1;
  }
  /* damar yüzeyi ≤0,8 mm aralıkla örneklenir: ince LA tabakası köşeler arasından damarı kesemez */
  pts = pts || { v: vesselPts(), b: bonePts(), m: musPts() };
  var V = pts.v, it, k;
  for (it = 0; it < 60 && (k = test(V, V.length / 3)) > -1; it++) { if (R[k] * f[k] > MIN) f[k] *= 0.85; else { f[0] *= 0.85; f[1] *= 0.85; f[2] *= 0.85; } }
  /* kemik ve kas: önce fasya düzlemine dik kalınlık (B.laThin, varsayılan derinlik D) 1 mm'ye kadar incelir; kemikte (ve B.laMusStrict varsa kasta) yetmezse düzlem içi eksen de daralır */
  var th = S.B.laThin != null ? S.B.laThin : 2;
  /* kemik ve plevrada güvenlik payı: LA yüzeye değmez, ~%10 uzak kalır (Sln: "Kemiğe yayılım olmamalı") */
  /* B.laBoneLim: blok bazında daha geniş kemik payı (M-TAPA: LA kıkırdağa hiç yayılmaz) */
  [[pts.b, true, S.B.laBoneLim || 1.2], [pts.m, S.B.laMusStrict !== false, 1]].forEach(function (m) {
    for (it = 0; it < 80 && (k = test(m[0], m[0].length / 3, m[2])) > -1; it++) {
      if (R[th] * f[th] > MIN) f[th] = Math.max(MIN / R[th], f[th] * 0.85);
      else if (m[1]) {
        /* önce çakışmanın baskın olduğu eksen; o da en incedeyse kalan düzlem içi eksen daralır */
        /* düzlem içi iki eksen birlikte (en-boy oranı korunarak) daralır; biri en inceye inince öteki tek başına */
        var j = k === th ? (th + 1) % 3 : k, j2 = 3 - th - j, a = R[j] * f[j] > MIN, b = R[j2] * f[j2] > MIN;
        if (!a && !b) break;
        if (a) f[j] *= 0.9; if (b) f[j2] *= 0.9;
      } else break;
    }
  });
  return f;
}
/* LA merkezi düzlem içinde ±15 mm kaydırılarak damar ve kas dışında kalan en geniş yayılım seçilir (ör. PECS II'de lateral torasik arterin yanı) */
function laBest(la3) {
  var R = la3.r.map(function (v) { return v * 1.54; }), best = null;
  /* hız: yalnız LA'nın ulaşabileceği küredeki yüzey noktaları denenir (telefonda takılmasın) */
  var rr = Math.max(R[0], R[1], R[2]) + 0.02, near = function (P) {
    var o = [];
    for (var i = 0; i < P.length; i += 3) if (Math.hypot(P[i] - la3.at.x, P[i + 1] - la3.at.y, P[i + 2] - la3.at.z) < rr) o.push(P[i], P[i + 1], P[i + 2]);
    return new Float32Array(o);
  }, pts = { v: near(vesselPts()), b: near(bonePts()), m: near(musPts()) };
  [0, 2, -2, 5, -5, 10, -10, 15, -15].forEach(function (ds) {
    [0, 1, -1, 2, -2, 3, -3, 4, -4].forEach(function (dt) { [0, 3, -3, 6, -6].forEach(function (de) {
      var c = la3.at.clone().addScaledVector(la3.ax[0], ds / 1000).addScaledVector(la3.ax[1], de / 1000).addScaledVector(la3.ax[2], dt / 1000), f = laFit(c, R, la3.ax, pts);
      /* iğne ucu LA'nın içinde kalmalı */
      if (Math.abs(ds) / 1000 > Math.max(0.8 * R[0] * f[0], 0.003)) return;
      /* B.laShiftMax: LA hedeften en çok bu kadar (mm) kayar (M-TAPA: kıkırdağın altında kalır, TAP planına kaçmaz) */
      if (S.B.laShiftMax != null && Math.max(Math.abs(ds), Math.abs(de)) > S.B.laShiftMax) return;
      /* B.laNoCranial: LA merkezi kraniyale (kıkırdağa doğru, L eksi) kaymaz */
      if (S.B.laNoCranial && ds < 0) return;
      var vol = f[0] * f[1] * f[2] * (1 - Math.abs(ds) / 60) * (1 - Math.abs(de) / 40);
      if (!best || vol > best.vol + 1e-6) best = { vol: vol, f: f, c: c };
    }); });
  });
  if (!best) best = { f: laFit(la3.at, R, la3.ax, pts), c: la3.at };
  la3.fit = best.f; la3.at = best.c;
}
function vesselPts() { return S.vesPts || (S.vesPts = surfPts(function (k) { return k === 'art' || k === 'ven'; })); }
/* kemik ve kas yüzeyi de aynı sıklıkla örneklenir (24 Ara 2026: infraklavikülerde LA köşeler arasından skapulaya ve pektoralis minöre giriyordu) */
/* plevra da kemik gibi engeldir: LA plevraya girmez */
function bonePts() { return S.bonPts || (S.bonPts = surfPts(function (k) { return k === 'bone' || k === 'pl'; })); }
function musPts() { return S.musPts || (S.musPts = surfPts(function (k) { return k === 'dm' || k === 'sm'; })); }
function surfPts(want) {
  var out = [];
  S.parts.forEach(function (p) {
    if (!want(p.kind) || p.ns) return;
    var P = p.pos, I = p.idx;
    for (var t = 0; t < I.length; t += 3) {
      var a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
      var e = Math.max(Math.hypot(P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]), Math.hypot(P[b] - P[c], P[b + 1] - P[c + 1], P[b + 2] - P[c + 2]), Math.hypot(P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]));
      var n = Math.min(12, Math.max(1, Math.ceil(e / 0.0008)));
      for (var i = 0; i <= n; i++) for (var j = 0; j <= n - i; j++) {
        var u = i / n, v = j / n, w = 1 - u - v;
        out.push(P[a] * w + P[b] * u + P[c] * v, P[a + 1] * w + P[b + 1] * u + P[c + 1] * v, P[a + 2] * w + P[b + 2] * u + P[c + 2] * v);
      }
    }
  });
  return new Float32Array(out);
}

/* ---------- arayüz ---------- */
/* ---------- diseksiyon (3Banatomibirleştirilmis.md): katman katman ve yapı yapı gösterme/gizleme, bilgi kartı ---------- */
var DS_CAT = [['skin', ['Deri (kutis)', 'Skin'], '#E8B89A'], ['sm', ['Yüzeyel kas', 'Superficial muscle'], '#BF5A4E'], ['dm', ['Derin kas', 'Deep muscle'], '#A83E38'],
  ['bag', ['Ligaman ve fasya', 'Ligament and fascia'], '#cfc6a8'], ['org', ['Organ ve membran', 'Organ and membrane'], '#d99a9a'], ['nv', ['Sinir', 'Nerve'], '#F2C94C'],
  ['art', ['Arter', 'Artery'], '#C8262E'], ['ven', ['Ven', 'Vein'], '#3A5FA6'], ['bone', ['Kemik', 'Bone'], '#E9DFC6']];
/* katman kaydırıcısı: dıştan içe soyar */
var DS_PEEL = [[['Hepsi', 'All'], []], [['Deri kaldırıldı', 'Skin removed'], ['skin']], [['Derin fasya ve yüzeyel kaslar kaldırıldı', 'Deep fascia and superficial muscles removed'], ['skin', 'sm']],
  [['Derin kaslar kaldırıldı', 'Deep muscles removed'], ['skin', 'sm', 'bag', 'dm', 'org']], [['Yalnız kemik', 'Bone only'], ['skin', 'sm', 'bag', 'dm', 'org', 'nv', 'art', 'ven']]];
/* akademik terminoloji (Sln 26 Ara 2026: "Zar yerine membran yazalım tamamen akademik ifadeler yer alsın"): paketlerden ve atlastan gelen Türkçe adlar ve kart metinleri gösterilirken günlük sözcükler anatomi terimine çevrilir */
var TERM = [['en iç interkostal', 'innermost interkostal'], ['En iç interkostal', 'innermost interkostal'], ['dış rotasyon', 'eksternal rotasyon'], ['Dış rotasyon', 'eksternal rotasyon'], ['iç rotasyon', 'internal rotasyon'], ['İç rotasyon', 'internal rotasyon'], ['iç juguler', 'internal juguler'], ['İç juguler', 'internal juguler'], ['Dış iliyak', 'eksternal iliak'], ['Dış oblik', 'eksternal oblik'], ['Dış interkostal', 'eksternal interkostal'], ['plevra kubbesi', 'kupula plevra'], ['kaburgaların', 'kostaların'], ['kaburgalar', 'kostalar'], ['kaburgayı', 'kostayı'], ['kaburganın', 'kostanın'], ['kaburga', 'kosta'],
  ['zarı', 'membranı'], ['zar', 'membran'], ['deri altı yağın', 'subkutan yağ dokusunun'], ['deri altı', 'subkutan'], ['ciltaltı', 'subkutan'], ['kalça kemiği', 'os koksa'], ['sternum gövdesi', 'korpus sterni'],
  ['omurgayı', 'kolumna vertebralisi'], ['omurga', 'kolumna vertebralis'], ['karın içi basıncı', 'intraabdominal basıncı'], ['karın içeriğini', 'abdominal organları'], ['karın kasları', 'abdominal kaslar'],
  ['karın duvarı', 'abdominal duvar'], ['karın fasyası', 'abdominal fasya'], ['uylukta', 'femoral bölgede'], ['kolda', 'brakiyal bölgede'], ['bağ', 'ligaman'], ['göğüs duvarı', 'toraks duvarı'],
  /* grup 2 (diz, popliteal, subgluteal, ayak bileği) akademik adlar */
  ['büyük safen ven', 'vena safena magna'], ['küçük safen ven', 'vena safena parva'], ['aşil tendonu', 'tendo kalkaneus (Aşil)'], ['fibula başı', 'kaput fibula'],
  ['naviküler kemik', 'os naviküler'], ['küboid kemik', 'os kuboideum'], ['İnen genikülar arter', 'desendan genikülar arter'], ['adduktör', 'adduktör'], ['iskial tüberosite', 'tuber iskiadikum'],
  ['dış oblik', 'eksternal oblik'], ['iç oblik', 'internal oblik'], ['İç oblik', 'internal oblik'], ['dış interkostal', 'eksternal interkostal'], ['iç interkostal', 'internal interkostal'], ['İç interkostal', 'internal interkostal'],
  ['dış iliyak', 'eksternal iliak'], ['iç iliyak', 'internal iliak'], ['İç iliyak', 'internal iliak'], ['dış iliak', 'eksternal iliak'], ['iç iliak', 'internal iliak'], ['İç iliak', 'internal iliak'], ['İliak kemik', 'os ilium'], ['iliak kemik', 'os ilium'], ['üst gövde', 'süperior trunkus'], ['Üst gövde', 'süperior trunkus'], ['orta gövde', 'orta trunkus'], ['alt gövde', 'inferior trunkus'], ['long torasik', 'torasikus longus'], ['radial', 'radial'], ['suprascapular', 'supraskapular'], ['ortak iliak', 'kommon iliak'], ['ortak peroneal', 'kommon peroneal'], ['arka rektus', 'posterior rektus'], ['ön rektus', 'anterior rektus'], ['iliyak', 'iliak'],
  ['büyük trokanter', 'trokanter majör'], ['diz eklemi', 'artikülasyo genus'], ['diz kapsülü', 'artikülasyo genus kapsülü'], ['ayak bileği', 'talokrural bölge']];
var TL = 'a-zçğıöşüâîûA-ZÇĞİÖŞÜ', TERM_RE = TERM.map(function (t) { return [new RegExp('(^|[^' + TL + '])(' + t[0] + ')(?=$|[^' + TL + '])', 'gi'), t[1]]; });
function term(t) {
  if (EN || !t) return t;
  TERM_RE.forEach(function (r) { t = t.replace(r[0], function (m, pre, word) { var o = r[1]; if (word[0] !== word[0].toLocaleLowerCase('tr')) o = o[0].toLocaleUpperCase('tr') + o.slice(1); return pre + o; }); });
  return t;
}
var DS_F = [['hed', ['Hedef bölge', 'Target region']], ['tan', ['Tanım', 'Description']], ['uz', ['Uzanım', 'Extent']], ['fn', ['Fonksiyon', 'Function']], ['lay', ['Katmanlar (deriden derine)', 'Layers (skin to deep)']], ['org', ['Orijin', 'Origin']], ['ins', ['İnsersiyo', 'Insertion']], ['inn', ['İnnervasyon', 'Nerve supply']], ['act', ['Fonksiyon', 'Action']], ['blk', ['Blokla ilişkisi', 'Relevance to the block']], ['kay', ['Kaynak', 'Source']]];
/* derin fasyanın bölgedeki adı (Sln, 26 Ara 2026: "Femoral ve alt ekstremitede fasya adları yazmıyor. Örneğin fascia lata") */
/* her bloğun hedef fasyal düzlemi ve deriden hedefe fasya katmanları (Sln 26 Ara 2026: "Tüm fasialara bak adları belirle ve yaz").
   Düzlem diseksiyonda şematik ince bir yaprak olarak LA merkezinden, uzman pozunun prob ekseninde çizilir; ad 3B'de etiketlenir. [ad TR, ad EN, katmanlar TR, katmanlar EN] */
var BFAS = {
  fnb: ['Fasya iliaka', 'Fascia iliaca', 'Fasya lata → fasya iliaka → iliopsoas fasyası; LA fasya iliaka ile iliopsoas arasında.', 'Fascia lata → fascia iliaca → iliopsoas fascia; LA lies between the fascia iliaca and iliopsoas.'],
  fib: ['Fasya iliaka (infrainguinal)', 'Fascia iliaca (infrainguinal)', 'Fasya lata → fasya iliaka → iliakus fasyası.', 'Fascia lata → fascia iliaca → iliacus fascia.'],
  sifib: ['Fasya iliaka (suprainguinal, iliyak fossa)', 'Fascia iliaca (suprainguinal, iliac fossa)', 'Fasya lata → sartorius kılıfı → fasya iliaka → iliakus.', 'Fascia lata → sartorius sheath → fascia iliaca → iliacus.'],
  lfcn: ['Fasya lata yaprakları arası (LFKS tüneli)', 'Between the layers of the fascia lata (LFCN tunnel)', 'Fasya lata yüzeyel yaprağı → LFKS fasyal tüneli → fasya lata derin yaprağı → fasya iliaka.', 'Superficial layer of the fascia lata → fascial tunnel of the LFCN → deep layer of the fascia lata → fascia iliaca.'],
  peng: ['İliopsoas tendonu ile pubik ramus periostu arası', 'Between the iliopsoas tendon and the pubic ramus periosteum', 'Fasya lata → fasya iliaka → iliopsoas tendonu → iliopubik eminens periostu.', 'Fascia lata → fascia iliaca → iliopsoas tendon → periosteum of the iliopubic eminence.'],
  ftb: ['Sartorius kılıfı (femoral üçgen tepesi)', 'Sartorius sheath (apex of the femoral triangle)', 'Fasya lata → sartorius kılıfı → vastoadduktör membran üst ucu → femoral damar kılıfı.', 'Fascia lata → sartorius sheath → upper end of the vastoadductor membrane → femoral vessel sheath.'],
  acb: ['Vastoadduktör membran (adduktör kanal tavanı)', 'Vastoadductor membrane (roof of the adductor canal)', 'Fasya lata → sartorius kılıfı → vastoadduktör membran → adduktör kanal.', 'Fascia lata → sartorius sheath → vastoadductor membrane → adductor canal.'],
  saphen: ['Vastoadduktör membran (sartorius altı)', 'Vastoadductor membrane (beneath sartorius)', 'Fasya lata → sartorius kılıfı → vastoadduktör membran → safen sinir.', 'Fascia lata → sartorius sheath → vastoadductor membrane → saphenous nerve.'],
  pasc: ['Parasartoryal kompartman (sartorius–vastus medialis arası)', 'Parasartorial compartment (between sartorius and vastus medialis)', 'Fasya lata → sartorius kılıfının yüzeyel yaprağı → parasartoryal kompartman → vastoadduktör membran.', 'Fascia lata → superficial layer of the sartorius sheath → parasartorial compartment → vastoadductor membrane.'],
  gnb: ['Vastus medialis ile femur periostu arası', 'Between vastus medialis and the femoral periosteum', 'Fasya lata → vastus medialis fasyası → femur periostu (superomedial genikülar sinir ve arter).', 'Fascia lata → vastus medialis fascia → femoral periosteum (superomedial genicular nerve and artery).'],
  ipack: ['Popliteal arter ile arka diz kapsülü arası', 'Between the popliteal artery and the posterior knee capsule', 'Popliteal fasya → popliteal yağ dokusu → oblik popliteal ligaman ve arka kapsül.', 'Popliteal fascia → popliteal fat → oblique popliteal ligament and posterior capsule.'],
  pop: ['Ortak paranöral kılıf (Vloka kılıfı)', 'Common paraneural sheath (Vloka sheath)', 'Popliteal fasya (fasya lata) → biseps femoris–semimembranosus arası → ortak paranöral kılıf → epinöryum.', 'Popliteal fascia (fascia lata) → between biceps femoris and semimembranosus → common paraneural sheath → epineurium.'],
  sci: ['Subgluteal boşluk (derin gluteal fasya altı)', 'Subgluteal space (beneath the deep gluteal fascia)', 'Gluteal fasya → gluteus maksimus → derin gluteal fasya → subgluteal boşluk, siyatik sinir kılıfı.', 'Gluteal fascia → gluteus maximus → deep gluteal fascia → subgluteal space, sciatic nerve sheath.'],
  ankle: ['Fleksör retinakulum altı (tarsal tünel)', 'Beneath the flexor retinaculum (tarsal tunnel)', 'Krural fasya → fleksör retinakulum → tibial nörovasküler demet kılıfı.', 'Crural fascia → flexor retinaculum → sheath of the tibial neurovascular bundle.'],
  isb: ['Prevertebral fasya (interskalen oluk)', 'Prevertebral fascia (interscalene groove)', 'Derin servikal fasyanın yüzeyel yaprağı → prevertebral fasya (skalenleri örter) → C5–C6 kök kılıfı (paranöral).', 'Investing layer of the deep cervical fascia → prevertebral fascia (covers the scalenes) → C5–C6 root sheath (paraneural).'],
  ssna: ['Prevertebral fasya (omohyoid derini)', 'Prevertebral fascia (deep to omohyoid)', 'Yüzeyel servikal fasya → orta servikal fasya (omohyoidi sarar) → prevertebral fasya → supraskapular sinir.', 'Superficial cervical fascia → middle cervical fascia (invests omohyoid) → prevertebral fascia → suprascapular nerve.'],
  scb: ['Pleksus kılıfı (prevertebral fasya uzantısı)', 'Plexus sheath (extension of the prevertebral fascia)', 'Derin servikal fasyanın yüzeyel yaprağı → prevertebral fasya → gövdelerin kılıfı; derinde suprapleural membran (Sibson fasyası).', 'Investing layer of the deep cervical fascia → prevertebral fascia → sheath of the trunks; deeper, the suprapleural membrane (Sibson fascia).'],
  ccb: ['Klavipektoral fasya altı (kostoklaviküler aralık)', 'Beneath the clavipectoral fascia (costoclavicular space)', 'Pektoral fasya → klavipektoral fasya (subklaviusu sarar) → aksiller kılıf.', 'Pectoral fascia → clavipectoral fascia (invests subclavius) → axillary sheath.'],
  icb: ['Aksiller kılıf (kordlar çevresi)', 'Axillary sheath (around the cords)', 'Pektoral fasya → klavipektoral fasya (pektoralis minörü sarar) → aksiller kılıf.', 'Pectoral fascia → clavipectoral fascia (invests pectoralis minor) → axillary sheath.'],
  axb: ['Aksiller kılıf (nörovasküler demet)', 'Axillary sheath (neurovascular bundle)', 'Aksiller fasya → brakiyal fasya → septalı aksiller kılıf.', 'Axillary fascia → brachial fascia → septated axillary sheath.'],
  cpb: ['Klavipektoral fasya (pektoralis majör–klavikula arası)', 'Clavipectoral fascia (between pectoralis major and the clavicle)', 'Pektoral fasya → pektoralis majör → klavipektoral fasya → klavikula periostu.', 'Pectoral fascia → pectoralis major → clavipectoral fascia → clavicular periosteum.'],
  ssn: ['Supraspinöz fasya altı (fossa tabanı)', 'Beneath the supraspinous fascia (floor of the fossa)', 'Trapez fasyası → supraspinöz fasya → supraspinatus → fossa tabanı, süperior transvers skapular ligaman.', 'Trapezius fascia → supraspinous fascia → supraspinatus → floor of the fossa, superior transverse scapular ligament.'],
  axn: ['Subdeltoid fasya (kuadrangüler aralık)', 'Subdeltoid fascia (quadrangular space)', 'Deltoid fasyası → deltoid → subdeltoid fasya → kuadrangüler aralık.', 'Deltoid fascia → deltoid → subdeltoid fascia → quadrangular space.'],
  uas: ['Lateral intermüsküler septum (spiral oluk)', 'Lateral intermuscular septum (spiral groove)', 'Brakiyal fasya → triseps → lateral intermüsküler septum → radial sinir.', 'Brachial fascia → triceps → lateral intermuscular septum → radial nerve.'],
  fam: ['Brakioradialis altı fasyal plan', 'Fascial plane beneath brachioradialis', 'Antebrakiyal fasya → brakioradialis → radial arter ve yüzeyel radial sinir çevresindeki plan.', 'Antebrachial fascia → brachioradialis → plane around the radial artery and superficial radial nerve.'],
  sgb: ['Prevertebral fasya (longus kolli üstü)', 'Prevertebral fascia (over longus colli)', 'Derin servikal fasyanın yüzeyel yaprağı → karotis kılıfı → prevertebral fasya → longus kolli.', 'Investing layer of the deep cervical fascia → carotid sheath → prevertebral fascia → longus colli.'],
  scp: ['Derin servikal fasyanın yüzeyel yaprağı altı (SKM–prevertebral fasya arası)', 'Deep to the investing layer of the deep cervical fascia (between the SCM and the prevertebral fascia)', 'Yüzeyel servikal fasya (platisma) → derin servikal fasyanın yüzeyel (yatırım) yaprağı (SKM\'yi sarar) → C2–C4 kompartmanı (süperfisyal servikal pleksus dalları) → prevertebral fasya (levator skapula ve skalenleri örter).', 'Superficial cervical fascia (platysma) → investing layer of the deep cervical fascia (encloses the SCM) → C2–C4 compartment (superficial cervical plexus branches) → prevertebral fascia (covers levator scapulae and the scalenes).'],
  pecs1: ['İnterpektoral plan (pektoralis majör–minör arası)', 'Interpectoral plane (between pectoralis major and minor)', 'Pektoral fasya → pektoralis majör → interpektoral plan → klavipektoral fasya.', 'Pectoral fascia → pectoralis major → interpectoral plane → clavipectoral fascia.'],
  pecs2: ['Pektoralis minör–serratus anterior arası plan', 'Plane between pectoralis minor and serratus anterior', 'Pektoral fasya → interpektoral plan → klavipektoral fasya → serratus anterior fasyası.', 'Pectoral fascia → interpectoral plane → clavipectoral fascia → serratus anterior fascia.'],
  sap: ['Serratus anterior yüzeyel planı (latissimus–serratus arası)', 'Superficial serratus plane (between latissimus and serratus)', 'Derin fasya → latissimus dorsi fasyası → serratus anterior fasyası.', 'Deep fascia → latissimus dorsi fascia → serratus anterior fascia.'],
  eoi: ['Eksternal oblik ile eksternal interkostal arası', 'Between external oblique and external intercostal', 'Derin fasya → eksternal oblik fasyası → eksternal interkostal kas fasyası.', 'Deep fascia → external oblique fascia → external intercostal fascia.'],
  mtapa: ['Transversus abdominis ile kosta kıkırdağı arası (perikondral)', 'Between transversus abdominis and the costal cartilage (perichondral)', 'Eksternal oblik ve rektus kılıfı → kosta kıkırdağı iç yüzü → TA üst yüzü → transversalis fasya.', 'External oblique and rectus sheath → inner surface of the costal cartilage → upper surface of TA → transversalis fascia.'],
  rifpb: ['Rektointerkostal plan (rektus–kosta kıkırdağı arası)', 'Recto-intercostal plane (between rectus and the costal cartilage)', 'Ön rektus kılıfı → rektus abdominis → 6.–7. kosta kıkırdağı ve interkostal kaslar.', 'Anterior rectus sheath → rectus abdominis → 6th–7th costal cartilage and intercostal muscles.'],
  tap: ['Transversus abdominis düzlemi (İO–TA arası)', 'Transversus abdominis plane (between IO and TA)', 'Skarpa fasyası → eksternal oblik fasyası → İO–TA arası fasyal düzlem → transversalis fasya.', 'Scarpa fascia → external oblique fascia → fascial plane between IO and TA → transversalis fascia.'],
  ii: ['İnternal oblik–transversus abdominis arası', 'Between internal oblique and transversus abdominis', 'Eksternal oblik aponörozu → internal oblik → İO–TA arası plan → transversalis fasya.', 'External oblique aponeurosis → internal oblique → plane between IO and TA → transversalis fascia.'],
  ostap: ['Rektus abdominis ile transversus abdominis arası (subkostal TAP)', 'Between rectus abdominis and transversus abdominis (subcostal TAP)', 'Eksternal oblik ve anterior rektus kılıfı → rektus abdominis → posterior rektus kılıfı ile TA arası → transversalis fasya.', 'External oblique and anterior rectus sheath → rectus abdominis → between the posterior rectus sheath and TA → transversalis fascia.'],
  rsb: ['Arka rektus kılıfı', 'Posterior rectus sheath', 'Ön rektus kılıfı → rektus abdominis → arka rektus kılıfı → transversalis fasya.', 'Anterior rectus sheath → rectus abdominis → posterior rectus sheath → transversalis fascia.'],
  tfpb: ['Transversalis fasya', 'Transversalis fascia', 'Karın kasları → transversus abdominis → transversalis fasya → preperitoneal yağ.', 'Abdominal muscles → transversus abdominis → transversalis fascia → preperitoneal fat.'],
  ql1: ['Transversalis fasya (QL lateral kenarı)', 'Transversalis fascia (lateral border of QL)', 'Karın kasları → TA aponörozu → transversalis fasya.', 'Abdominal muscles → TA aponeurosis → transversalis fascia.'],
  ql2: ['Torakolomber fasyanın orta yaprağı (QL arka yüzü)', 'Middle layer of the thoracolumbar fascia (posterior surface of QL)', 'Latissimus dorsi → torakolomber fasyanın arka yaprağı → lomber interfasyal üçgen → orta yaprak, QL.', 'Latissimus dorsi → posterior layer of the thoracolumbar fascia → lumbar interfascial triangle → middle layer, QL.'],
  ql3: ['Torakolomber fasyanın ön yaprağı (QL–psoas arası)', 'Anterior layer of the thoracolumbar fascia (between QL and psoas)', 'Arka ve orta yaprak → QL → ön yaprak (QL ile psoas arası).', 'Posterior and middle layers → QL → anterior layer (between QL and psoas).'],
  lpb: ['Psoas fasyası (psoas kası içi)', 'Psoas fascia (within psoas)', 'Torakolomber fasya → ESK → QL → torakolomber fasyanın ön yaprağı → psoas fasyası.', 'Thoracolumbar fascia → erector spinae → QL → anterior layer of the thoracolumbar fascia → psoas fascia.'],
  tlip: ['Multifidus–longissimus arası plan', 'Plane between multifidus and longissimus', 'Torakolomber fasyanın arka yaprağı → longissimus → multifidus ile arasındaki fasyal plan.', 'Posterior layer of the thoracolumbar fascia → longissimus → fascial plane between it and multifidus.'],
  esp: ['Erektör spina derin fasyası (ESK–transvers çıkıntı arası)', 'Deep erector spinae fascia (between ES and the transverse process)', 'Trapez fasyası → romboid → torakolomber fasyanın arka yaprağı → ESK derin fasyası → transvers çıkıntı.', 'Trapezius fascia → rhomboid → posterior layer of the thoracolumbar fascia → deep erector spinae fascia → transverse process.'],
  pvb: ['Endotorasik fasya (paravertebral boşluk)', 'Endothoracic fascia (paravertebral space)', 'Torakolomber fasya → ESK → süperior kostotransvers ligaman → endotorasik fasya → parietal plevra.', 'Thoracolumbar fascia → erector spinae → superior costotransverse ligament → endothoracic fascia → parietal pleura.'],
  itp: ['İntertransvers plan (süperior kostotransvers ligaman arkası)', 'Intertransverse plane (behind the superior costotransverse ligament)', 'Torakolomber fasya → ESK → intertransvers doku ve süperior kostotransvers ligaman → endotorasik fasya.', 'Thoracolumbar fascia → erector spinae → intertransverse tissue and superior costotransverse ligament → endothoracic fascia.'],
  spsip: ['Serratus posterior superior altı plan', 'Plane beneath serratus posterior superior', 'Trapez fasyası → romboid → serratus posterior superior → kosta ve eksternal interkostal kas.', 'Trapezius fascia → rhomboid → serratus posterior superior → rib and external intercostal.'],
  rib: ['Romboid majör–interkostal kas arası', 'Between rhomboid major and the intercostal muscles', 'Trapez fasyası → romboid majör → interkostal kas fasyası.', 'Trapezius fascia → rhomboid major → intercostal fascia.'],
  icnb: ['İnternal ve innermost interkostal arası (interkostal oluk)', 'Between internal and innermost intercostals (costal groove)', 'Eksternal interkostal → internal interkostal → innermost interkostal ve endotorasik fasya.', 'External intercostal → internal intercostal → innermost intercostal and endothoracic fascia.'],
  epidural: ['Ligamentum flavum altı (epidural aralık)', 'Beneath the ligamentum flavum (epidural space)', 'Torakolomber fasya → supraspinöz ve interspinöz ligaman → ligamentum flavum → epidural aralık → dura.', 'Thoracolumbar fascia → supraspinous and interspinous ligaments → ligamentum flavum → epidural space → dura.'],
  spinal: ['Dura ve araknoid (subaraknoid aralık)', 'Dura and arachnoid (subarachnoid space)', 'Ligamentum flavum → epidural aralık → dura mater → araknoid → BOS.', 'Ligamentum flavum → epidural space → dura mater → arachnoid → CSF.'],
  shp: ['Presakral retroperitoneal doku (L5–S1 önü)', 'Presacral retroperitoneal tissue (anterior to L5–S1)', 'Torakolomber fasya ve ESK → transvers çıkıntı → retroperitoneal presakral fasya.', 'Thoracolumbar fascia and erector spinae → transverse process → retroperitoneal presacral fascia.']
};
var FASN = { ing: ['Fasya lata', 'Fascia lata'], acb: ['Fasya lata', 'Fascia lata'], glt: ['Fasya lata ve gluteal fasya', 'Fascia lata and gluteal fascia'], diz: ['Fasya lata ve krural fasya', 'Fascia lata and crural fascia'],
  pop: ['Fasya lata (popliteal fasya)', 'Fascia lata (popliteal fascia)'], aya: ['Krural fasya', 'Crural fascia'], kol: ['Brakiyal fasya', 'Brachial fascia'], onk: ['Antebrakiyal fasya', 'Antebrachial fascia'],
  ust: ['Derin fasya (pektoral ve aksiller fasya)', 'Deep fascia (pectoral and axillary fascia)'], omz: ['Deltoid ve aksiller fasya', 'Deltoid and axillary fascia'], isb: ['Derin servikal fasya (yüzeyel yaprak)', 'Deep cervical fascia (investing layer)'],
  boy: ['Derin servikal fasya (yüzeyel yaprak)', 'Deep cervical fascia (investing layer)'], gog: ['Pektoral fasya', 'Pectoral fascia'], kos: ['Pektoral ve karın fasyası', 'Pectoral and abdominal fascia'], tap: ['Abdominal duvarın derin fasyası', 'Deep fascia of the abdominal wall'],
  kar: ['Karın duvarı ve torakolomber fasya', 'Abdominal wall and thoracolumbar fascia'], esp: ['Torakolomber fasya', 'Thoracolumbar fascia'], pvb: ['Torakolomber fasya', 'Thoracolumbar fascia'], pel: ['Torakolomber fasya', 'Thoracolumbar fascia'], lom: ['Torakolomber fasya', 'Thoracolumbar fascia'] };
function dsInit() {
  /* paketlerden gelen yarı İngilizce adlar Türkçeleştirilir */
  Object.keys(S.nm).forEach(function (id) { var n = S.nm[id]; if (n && /^Posterior rektus kılıfı/.test(n[0])) S.nm[id] = [n[0].replace('Posterior rektus kılıfı', 'Arka rektus kılıfı'), n[1]]; });
  var D = S.ds = { on: false, cat: {}, hid: {}, sel: null, iso: false, ids: [] };
  DS_CAT.forEach(function (c) { D.cat[c[0]] = true; });
  var seen = {};
  S.parts.forEach(function (p) {
    if (!p.mesh) return;
    p.cat = S.cat[p.id] || (p.kind === 'pl' ? 'org' : p.kind === 'fas' ? 'bag' : p.kind);
    if (!seen[p.id]) { seen[p.id] = 1; D.ids.push({ id: p.id, cat: p.cat, n: S.nm[p.id] || NAMES[p.id] || [p.id, p.id] }); }
  });
  if (S.fascia) { var fn = FASN[S.B.pkg] || ['Derin fasya', 'Deep fascia']; D.ids.push({ id: 'fas:derin', cat: 'bag', n: fn }); S.nm['fas:derin'] = fn;
    if (!S.info['fas:derin']) S.info['fas:derin'] = { tan: ['Deri altı yağın altında bütün kasları saran fasya (uylukta fasya lata, kolda brakiyal fasya).', 'The fascia investing all muscles beneath the subcutaneous fat (fascia lata in the thigh, brachial fascia in the arm).'], blk: ['İğne deriden sonra ilk bu katmanı geçer; fasyayı geçerken hissedilen direnç kaybı çoğu blokta yön göstericidir.', 'After the skin the needle first crosses this layer; the loss of resistance on crossing a fascia guides many blocks.'] }; }
  /* karın duvarı ve dorsal bloklarda fasya ve ligamanlar (Sln 27 Ara 2026; kural 16): 3B'de parçası varsa onun kartına, yoksa listede metin satırı */
  var flI = function (F) { return { tan: F.tan, uz: F.uz, fn: F.fn, blk: F.bl, kay: F.kay }; };
  D.ids.forEach(function (o) { var m = /^fl:([a-z]+)$/.exec(o.id); if (m && FL[m[1]]) { S.info[o.id] = flI(FL[m[1]]); S.nm[o.id] = o.n = FL[m[1]].n; o.cat = S.cat[o.id] = 'bag'; } }); /* 3B'de çizilmiş fasya ve ligamanlar (kural 18) */
  (BLK_FL[S.key] || []).forEach(function (k) {
    var F = FL[k], I = flI(F), has = (F.p && S.parts.some(function (p) { return p.id === F.p && p.mesh; })) || S.parts.some(function (p) { return p.id === 'fl:' + k && p.mesh; });
    if (has && !F.p) return; /* çizili yaprak listede zaten var */
    if (has && !S.parts.some(function (p) { return p.id === F.p && p.mesh; })) return;
    if (has) { S.info[F.p] = Object.assign({}, S.info[F.p] || {}, I); S.nm[F.p] = F.n; var o0 = D.ids.find(function (o) { return o.id === F.p; }); if (o0) { o0.n = F.n; o0.cat = 'bag'; S.cat[F.p] = 'bag'; } return; }
    var id = 'fl:' + k; S.info[id] = I; S.nm[id] = F.n; S.cat[id] = 'bag'; D.ids.push({ id: id, cat: 'bag', n: F.n, txt: 1 });
  });
  /* hedef sinirler: adı bloğun hedef ifadesine uyan sinirlerin kartında "Hedef bölge" (kural 16) */
  var H = HEDEF[S.key];
  if (H && H[2]) { var re = new RegExp(H[2].toLocaleLowerCase('tr'), 'i'); D.ids.forEach(function (o) { var nn = String(o.n[0]).toLocaleLowerCase('tr'); if (o.cat === 'nv' && (re.test(nn) || re.test(term(nn)))) S.info[o.id] = Object.assign({}, S.info[o.id] || {}, { hed: [H[0], H[1]] }); }); }
  D.ids.sort(function (a, b) { return term(w(a.n[0], a.n[1])).localeCompare(term(w(b.n[0], b.n[1])), EN ? 'en' : 'tr'); });
}
function dsApply() {
  var D = S.ds; if (!D) return;
  S.parts.forEach(function (p) {
    if (!p.mesh) return; var m = p.mesh.material, sel = D.sel === p.id;
    p.mesh.visible = !p.h3 && (!p.ds3 || D.on) && (D.iso ? sel : (D.cat[p.cat] !== false && !D.hid[p.id]));
    m.emissive.setHex(sel ? 0x6a4a10 : p.e0); m.opacity = sel ? 1 : p.o0; m.transparent = !sel && p.o0 < 1; m.needsUpdate = true;
  });
  if (S.skin) S.skin.visible = !D.iso && D.cat.skin !== false;
  if (S.fascia) { var fs = D.sel === 'fas:derin'; S.fascia.visible = D.on && (D.iso ? fs : D.cat.bag !== false && !D.hid['fas:derin'] && (D.peel || 0) < 2); S.fascia.material.emissive.setHex(fs ? 0x6a4a10 : 0); S.fascia.material.opacity = fs ? 0.6 : 0.35; }
  /* diseksiyon açıkken USG ve prob kapanır (Sln, 26 Ara 2026: "Diseksiyon açıldığında usg ve prob kapansın"); 3B kesit penceresi de kalkar */
  S.root.classList.toggle('ds-on', D.on);
  [S.probe, S.ghostP, S.ndl, S.la3].forEach(function (o) { if (o) { if (D.on) { if (o.userData.v0 == null) o.userData.v0 = o.visible; o.visible = false; } else if (o.userData.v0 != null) { o.visible = o === S.ghostP ? S.ghost : o.userData.v0; o.userData.v0 = null; } } });
  if (D.on) S.anim = null;
  S.dirty = true;
  dsRender();
}
function dsFields(I) { /* kart ve listede açılan bilgi: hedef bölge en üstte vurgulu */
  return DS_F.filter(function (f) { return I[f[0]]; }).map(function (f) { var t = term(w(I[f[0]][0], I[f[0]][1])).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); return '<p' + (f[0] === 'hed' ? ' class="ds-h"' : '') + '><em>' + w(f[1][0], f[1][1]) + ':</em> ' + t + '</p>'; }).join('');
}
function dsName(id) { var n = S.nm[id] || NAMES[id]; return n ? term(w(n[0], n[1])) : id; }
function dsRender() {
  var D = S.ds, R = S.root, box = R.querySelector('.svp-ds'); if (!box || !D) return;
  var e = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var cnt = {}; D.ids.forEach(function (o) { cnt[o.cat] = (cnt[o.cat] || 0) + 1; }); cnt.skin = 1;
  box.querySelector('.ds-cats').innerHTML = DS_CAT.filter(function (c) { return cnt[c[0]]; }).map(function (c) {
    return '<button type="button" data-c="' + c[0] + '" aria-pressed="' + (D.cat[c[0]] !== false) + '"><i style="background:' + c[2] + '"></i>' + w(c[1][0], c[1][1]) + (c[0] === 'skin' ? '' : ' <small>' + cnt[c[0]] + '</small>') + '</button>';
  }).join('');
  var card = box.querySelector('.ds-card'), cats = DS_CAT.filter(function (c) { return c[0] !== 'skin' && cnt[c[0]]; }), selO = D.sel && D.ids.find(function (o) { return o.id === D.sel; });
  var inl = !!(selO && !D.pick && (box._open || {})[cats.findIndex(function (c) { return c[0] === selO.cat; })]); /* listede açık kategorideyse bilgi adın altında açılır, kart kısa kalır */
  if (D.sel && !D.pick) {
    var I = S.info[D.sel] || {}, c = DS_CAT.filter(function (x) { return x[0] === (D.ids.find(function (o) { return o.id === D.sel; }) || {}).cat; })[0];
    card.hidden = false;
    card.innerHTML = '<b>' + e(dsName(D.sel)) + '</b>' + (c ? '<span class="ds-k"><i style="background:' + c[2] + '"></i>' + w(c[1][0], c[1][1]) + '</span>' : '') +
      (inl ? (I.hed ? dsFields({ hed: I.hed }) : '') : dsFields(I)) +
      (DS_F.some(function (f) { return I[f[0]]; }) ? '' : '<p class="ds-m">' + w('Bu yapı için atlas bilgisi yok.', 'No atlas notes for this structure.') + '</p>') +
      (selO && selO.txt ? '<p class="ds-m">' + w('3B\'de ayrı çizilmedi; konumu komşu kaslar ve hedef düzlemle gösterilir.', 'Not drawn separately in 3D; its position is shown by the neighbouring muscles and target plane.') + '</p><div class="ds-a">' :
      '<div class="ds-a"><button type="button" class="ds-iso" aria-pressed="' + D.iso + '">' + (D.iso ? w('Hepsini göster', 'Show all') : w('Yalnız bunu göster', 'Show only this')) + '</button>' +
      '<button type="button" class="ds-hide">' + (D.hid[D.sel] ? w('Göster', 'Show') : w('Gizle', 'Hide')) + '</button>') + '<button type="button" class="ds-un">' + w('Seçimi kaldır', 'Deselect') + '</button></div>';
  } else card.hidden = true;
  /* "Hedef bölge" sekmesi diseksiyon açılınca okumaya hazır açık gelir; diğer sekmeler ve yapı bilgileri kapalı başlar, dokununca açılır (Sln 27 Ara 2026, kural 23) */
  var HB = HEDEF[S.key], hb = box.querySelector('.ds-hed');
  if (hb) {
    var tg = D.ids.filter(function (o) { return (S.info[o.id] || {}).hed; });
    hb.innerHTML = HB ? '<details class="ds-hb"' + (box._hbOpen === false ? '' : ' open') + '><summary><i style="background:#F2C94C"></i>' + w('Hedef bölge', 'Target region') + '</summary><p>' + e(term(w(HB[0], HB[1]))) + '</p>' +
      (tg.length ? '<ul>' + tg.map(function (o) { return '<li><button type="button" data-s="' + e(o.id) + '"' + (D.sel === o.id ? ' aria-current="true"' : '') + '>' + e(dsName(o.id)) + '</button></li>'; }).join('') + '</ul>' : '') +
      (HEDEF_KAY[S.key] ? '<p class="ds-hk">' + w('Kaynak: ', 'Source: ') + e(w(HEDEF_KAY[S.key][0], HEDEF_KAY[S.key][1])) + '</p>' : '') + '</details>' : '';
    var hd = hb.querySelector('details'); if (hd) hd.ontoggle = function () { box._hbOpen = hd.open; };
  }
  box.querySelector('.ds-list').innerHTML = cats.map(function (c) {
    return '<details><summary><i style="background:' + c[2] + '"></i>' + w(c[1][0], c[1][1]) + ' (' + cnt[c[0]] + ')</summary><ul>' +
      D.ids.filter(function (o) { return o.cat === c[0]; }).map(function (o) {
        var Ix = S.info[o.id] || {}, x = D.sel === o.id && inl && DS_F.some(function (f) { return Ix[f[0]]; }) ? '<div class="ds-inf">' + dsFields(Ix) + '</div>' : '';
        return '<li>' + (o.txt ? '<label aria-hidden="true"></label>' : '<label><input type="checkbox" data-id="' + e(o.id) + '"' + (D.hid[o.id] ? '' : ' checked') + (D.cat[c[0]] === false ? ' disabled' : '') + '></label>') + '<button type="button" data-s="' + e(o.id) + '"' + (D.sel === o.id ? ' aria-current="true"' : '') + '>' + e(term(w(o.n[0], o.n[1]))) + '</button>' + x + '</li>';
      }).join('') + '</ul></details>';
  }).join('');
  var open = box._open || {}; box.querySelectorAll('.ds-list details').forEach(function (d, j) { if (open[j]) d.open = true; d.ontoggle = function () { open[j] = d.open; box._open = open; }; });
}
/* diseksiyonda 3B etiketleri: fasya ve bağların adları her zaman, seçili yapının adı da yazılır ("Etiketler" açıkken) */
function dsLabels() {
  var D = S.ds, box = S.root.querySelector('.svp-3l'); if (!box) return;
  if (!D || !D.on || !S.labels || S.l3off) { if (box.innerHTML) box.innerHTML = ''; return; }
  var c3 = S.root.querySelector('.svp-c3'), W = c3.clientWidth, H = c3.clientHeight, out = [], v = new THREE.Vector3();
  function anchor(o) {
    if (!o.userData.anc) {
      var P = o.geometry.attributes.position, tg = S.orb.tg, best = null, bd = 1e9, cx = 0, cy = 0, cz = 0;
      for (var i = 0; i < P.count; i++) { cx += P.getX(i); cy += P.getY(i); cz += P.getZ(i); }
      var c = new THREE.Vector3(cx / P.count, cy / P.count, cz / P.count), ref = o === S.fascia ? tg : c;
      for (i = 0; i < P.count; i++) { var d = (P.getX(i) - ref.x) * (P.getX(i) - ref.x) + (P.getY(i) - ref.y) * (P.getY(i) - ref.y) + (o === S.fascia ? 0 : (P.getZ(i) - ref.z) * (P.getZ(i) - ref.z)); if (d < bd) { bd = d; best = i; } }
      o.userData.anc = new THREE.Vector3(P.getX(best), P.getY(best), P.getZ(best));
    }
    return o.userData.anc;
  }
  var seen = {};
  S.parts.filter(function (p) { return p.mesh && p.mesh.visible && (p.cat === 'bag' || p.id === D.sel); }).concat(S.fascia && S.fascia.visible ? [{ id: 'fas:derin', mesh: S.fascia }] : []).forEach(function (p) {
    if (seen[p.id]) return; seen[p.id] = 1;
    /* uzak bölgedeki bağ ve fasyalar (ör. lomber bloklarda linea alba) etiketlenmez; seçili yapı her zaman yazılır */
    if (p.id !== D.sel && p.mesh !== S.fascia && anchor(p.mesh).distanceTo(S.orb.tg) > 0.14) return;
    v.copy(anchor(p.mesh)).applyMatrix4(p.mesh.matrixWorld).project(S.cam);
    if (v.z > 1 || v.z < -1) return;
    var x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H; if (x < 0 || y < 0 || x > W || y > H) return;
    out.push({ id: p.id, x: x, y: y, t: dsName(p.id).split(' (')[0].replace(/[&<>]/g, ''), sel: p.id === D.sel, pr: p.id === D.sel ? 0 : p.id === 'fas:hedef' ? 1 : 2 });
  });
  box.innerHTML = dsLay(out, W, H - 30); /* alttaki sabit dipnotun üstünde kalır */
}
/* etiketler üst üste binmez (Sln 26 Ara 2026: "Yazılar çakışıyor"): her etiket önce yapının hemen üstüne, çakışırsa en çok üç satır aşağı ya da yukarı kaydırılır;
   yakında yer yoksa yazılmaz (ad listede ve kartta kalır). Ok ve çizgi yok (Sln 27 Ara 2026: "okları kaldıralım"). Ada dokununca yapı adıyla birlikte kaldırılır (kural 20).
   3B'de adın parantezsiz kısa biçimi yazılır, tam ad listede ve bilgi kartındadır */
function dsLay(L, W, H) {
  var placed = [], html = '', LH = 22, G = 4;
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  L.sort(function (a, b) { return a.pr - b.pr || a.y - b.y; });
  L.forEach(function (o) {
    var w0 = Math.min(W - 8, o.t.length * 7 + 20), x0 = Math.max(4, Math.min(W - w0 - 4, o.x - w0 / 2)), y0 = o.y - LH - 8, best = null;
    for (var k = 0; k < 7 && !best; k++) {
      var dy = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (LH + G), y1 = Math.max(2, Math.min(H - LH - 2, y0 + dy));
      if (!placed.some(function (b) { return x0 < b[0] + b[2] + G && x0 + w0 + G > b[0] && y1 < b[1] + LH + G && y1 + LH + G > b[1]; })) best = [x0, y1, w0];
    }
    if (!best) return;
    placed.push(best);
    html += '<span role="button" data-id="' + esc(o.id) + '" class="' + (o.sel ? 'sel' : '') + '" style="left:' + best[0].toFixed(0) + 'px;top:' + best[1].toFixed(0) + 'px;max-width:' + best[2].toFixed(0) + 'px">' + o.t + '</span>';
  });
  return html;
}
/* hedef fasyal düzlem (şematik): uzman pozunda LA merkezinden, probun uzun ekseni (L) ve kalınlık ekseni (E) boyunca ince yaprak */
function dsPlane() {
  var B = S.B, F = BFAS[S.key]; if (S.dsPl || !F || !S.M) return; S.dsPl = 1;
  /* aynı fasya gerçek ağ olarak zaten varsa (ör. femoralde fasya iliaka) şematik yaprak çizilmez; katmanlar o yapının kartına yazılır */
  var base = F[0].split(' (')[0].toLocaleLowerCase('tr'), baseE = F[1].split(' (')[0].toLowerCase(), same = S.ds.ids.find(function (o) { return o.cat === 'bag' && o.id !== 'fas:derin' && !o.txt && (term(String(o.n[0])).toLocaleLowerCase('tr').indexOf(term(base)) === 0 || String(o.n[0]).toLocaleLowerCase('tr').indexOf(base) === 0 || String(o.n[1]).toLowerCase().indexOf(baseE) === 0); });
  var HD = HEDEF[S.key] ? [HEDEF[S.key][0], HEDEF[S.key][1]] : null;
  if (HD) S.ds.ids.forEach(function (o) { if (o.txt && term(String(o.n[0])).toLocaleLowerCase('tr').indexOf(term(base)) === 0) S.info[o.id].hed = HD; });
  var tk = HEDEF_FL[S.key], tF = tk && FL[tk], tid = tF && [tF.p, 'fl:' + tk].filter(function (q) { return q && S.parts.some(function (p) { return p.id === q && p.mesh; }); })[0];
  if (tid) same = { id: tid };
  if (same) { var I = S.info[same.id] = S.info[same.id] || {}; I.lay = [F[2], F[3]]; if (HD) I.hed = HD; return; }
  var sf = S.f, ss = S.sec, sl = S.la3d;
  try { S.f = frame(B.uzman); S.sec = section(S.f); prepNeedle3d(); } catch (e) { S.la3d = null; }
  var L = S.la3d; S.f = sf; S.sec = ss; S.la3d = sl;
  if (!L) { S.nm['fas:hedef'] = [F[0], F[1]]; S.cat['fas:hedef'] = 'bag'; S.info['fas:hedef'] = { hed: HD, lay: [F[2], F[3]] }; S.ds.ids.push({ id: 'fas:hedef', cat: 'bag', n: [F[0], F[1]], txt: 1 }); return; }
  var at = L.at.clone(), X = B.la3fix; if (X) at.addScaledVector(L.ax[0], X.off[0] / 1000).addScaledVector(L.ax[1], X.off[1] / 1000).addScaledVector(L.ax[2], X.off[2] / 1000);
  var g = new THREE.PlaneGeometry(0.06, 0.05, 4, 4), mat = new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.5, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide });
  var me = new THREE.Mesh(g, mat); me.matrixAutoUpdate = false; me.matrix.makeBasis(L.ax[0], L.ax[1], L.ax[2]); me.matrix.setPosition(at); S.M.add(me);
  var p = { id: 'fas:hedef', kind: 'fas', cat: 'bag', mesh: me, e0: 0, o0: 0.45, pos: new Float32Array(0), idx: new Uint32Array(0) }; me.userData.part = p; S.parts.push(p);
  var n = [F[0], F[1]]; S.nm['fas:hedef'] = n; S.cat['fas:hedef'] = 'bag';
  S.info['fas:hedef'] = { hed: HD, tan: ['Bloğun hedef fasyal düzlemi; LA bu düzlemde yayılır. Çizim şematiktir.', 'The target fascial plane of the block; LA spreads in this plane. The drawing is schematic.'], lay: [F[2], F[3]] };
  S.ds.ids.push({ id: 'fas:hedef', cat: 'bag', n: n });
}
function dsSelect(id, pk) { var D = S.ds; D.sel = id; D.pick = !!(id && pk); if (!id) D.iso = false; dsApply(); }
function dsBind() {
  var R = S.root, box = R.querySelector('.svp-ds'), D = S.ds, btn = R.querySelector('.b-dis'), peel = box.querySelector('.ds-peel input'), po = box.querySelector('.ds-peel output');
  function show(on) { if (on) dsPlane(); D.on = on; box.hidden = !on; btn.setAttribute('aria-pressed', on); dsApply(); }
  btn.onclick = function () { show(!D.on); };
  box.querySelector('.ds-x').onclick = function () { show(false); };
  function setPeel(k) { D.peel = k; var off = DS_PEEL[k][1]; DS_CAT.forEach(function (c) { D.cat[c[0]] = off.indexOf(c[0]) < 0; }); po.textContent = w(DS_PEEL[k][0][0], DS_PEEL[k][0][1]); dsApply(); }
  peel.oninput = function () { setPeel(+peel.value); };
  po.textContent = w(DS_PEEL[0][0][0], DS_PEEL[0][0][1]);
  box.addEventListener('click', function (ev) {
    var t = ev.target.closest('button,input'); if (!t) return;
    if (t.dataset.c) { var cc = t.dataset.c, gz = D.ids.filter(function (o) { return o.cat === cc && D.hid[o.id]; });
      /* kategori açık ve içinde kaldırılmış yapı varsa düğme onları topluca geri ekler (Sln 27 Ara 2026, kural 20); yoksa kategoriyi açar/kapatır */
      if (D.cat[cc] !== false && gz.length) gz.forEach(function (o) { delete D.hid[o.id]; }); else { D.cat[cc] = !(D.cat[cc] !== false); if (D.cat[cc]) D.ids.forEach(function (o) { if (o.cat === cc) delete D.hid[o.id]; }); }
      dsApply(); }
    else if (t.dataset.s) dsSelect(D.sel === t.dataset.s ? null : t.dataset.s);
    else if (t.dataset.id) { D.hid[t.dataset.id] = !t.checked; dsApply(); }
    else if (t.classList.contains('ds-iso')) { D.iso = !D.iso; dsApply(); }
    else if (t.classList.contains('ds-hide')) { D.hid[D.sel] = !D.hid[D.sel]; dsApply(); }
    else if (t.classList.contains('ds-un')) dsSelect(null);
  });
  /* 3B'de bir yapının adına dokununca yapı adıyla birlikte görüntüden kaldırılır (Sln 27 Ara 2026, kural 20); listeden tek tek, kategori düğmesinden topluca geri eklenir */
  var L3 = R.querySelector('.svp-3l'), tp = null; /* etiketler her karede yeniden yazıldığından dokunuş, basılan adın kimliğiyle izlenir */
  L3.addEventListener('pointerdown', function (ev) { var sp = ev.target.closest('span[data-id]'); if (!sp) return; ev.stopPropagation(); ev.preventDefault(); tp = { id: sp.getAttribute('data-id'), x: ev.clientX, y: ev.clientY, t: performance.now() }; });
  window.addEventListener('pointerup', function (ev) {
    if (!tp) return; var o = tp; tp = null;
    if (performance.now() - o.t > 600 || Math.hypot(ev.clientX - o.x, ev.clientY - o.y) > 10) return;
    D.hid[o.id] = true; if (D.sel === o.id) { D.sel = null; D.iso = false; } dsApply();
    l3toast(dsName(o.id).split(' (')[0] + w(' kaldırıldı. Alttaki listeden ya da kategori düğmesinden geri ekleyebilirsiniz.', ' removed. Add it back from the list or the category button below.'));
  });
  box.querySelector('.ds-all').onclick = function () { D.hid = {}; D.iso = false; peel.value = 0; setPeel(0); };
}
/* 3B'de kısa dokunuş (sürüklemeden): panel açıkken görünen yapıyı seçer */
function l3toast(msg) {
  return; /* Sln 27 Ara 2026: dokunuşlarda ayrı not açılmaz; bilgi sabit dipnotta (kural 22) */
  var R = S.root, c = R.querySelector('.svp-c3'), t = R.querySelector('.svp-tst'); if (!c) return;
  if (!t) { t = document.createElement('div'); t.className = 'svp-tst'; c.parentNode.appendChild(t); }
  t.textContent = msg ? msg : S.l3off ? w('Yazılar gizlendi. Geri getirmek için boş bir yere dokunun.', 'Labels hidden. Tap an empty spot to bring them back.') : w('Yazılar gösteriliyor.', 'Labels shown.');
  t.hidden = false; clearTimeout(t._h); t._h = setTimeout(function () { t.hidden = true; }, 1800);
}
function dsPick(ray) {
  if (!S.ds || !S.ds.on) return false;
  var ms = S.parts.filter(function (p) { return p.mesh && p.mesh.visible; }).map(function (p) { return p.mesh; });
  if (S.fascia && S.fascia.visible) ms.push(S.fascia);
  var h = ray.intersectObjects(ms, false)[0]; if (!h) return false;
  dsSelect(h.object.userData.part.id, true); return true;
}
function bindUI() {
  var R = S.root, c3 = R.querySelector('.svp-c3');
  var ry = R.querySelector('.r-yaw'), rt = R.querySelector('.r-tilt'), rd = R.querySelector('.r-dep');
  function syncSliders() { ry.value = S.pose.yaw; rt.value = S.pose.tilt; rd.value = S.depth; R.querySelector('.o-yaw').textContent = Math.round(S.pose.yaw) + '°'; R.querySelector('.o-tilt').textContent = Math.round(S.pose.tilt) + '°'; R.querySelector('.o-dep').textContent = (S.depth / 10) + ' cm'; }
  S.syncSliders = syncSliders; syncSliders();
  ry.oninput = function () { S.hold = true; S.locked = false; S.snap = false; S.pose.yaw = +ry.value; changed(); };
  rt.oninput = function () { S.hold = true; S.locked = false; S.snap = false; S.pose.tilt = +rt.value; changed(); };
  rd.oninput = function () { S.depth = +rd.value; syncSliders(); };
  function tog(sel, prop, after) { var b = R.querySelector(sel); b.onclick = function () { S[prop] = !S[prop]; b.setAttribute('aria-pressed', S[prop]); if (after) after(); }; }
  tog('.b-ghost', 'ghost', function () { S.ghostP.visible = S.ghost; });
  tog('.b-lab', 'labels'); tog('.b-cut', 'cut', changed);
  dsBind();
  /* anatomik pozisyon (ayakta, önden) ↔ blok pozisyonu (sırtüstü, ön yüz yukarı); kamera her birinde probun karşısına alınır */
  /* kolu açılan bloklarda (B.abd) pozisyon değişince model yeniden yüklenir: anatomik pozisyonda kol yanda, blok pozisyonunda açık */
  R.querySelector('.b-pos').onclick = function () { var m = S.pos === 'anat' ? 'blok' : 'anat'; if (S.B.abd) { var k = S.key, h = S.root.parentNode; close(); open(k, h, { pos: m }); return; } setPos(m); posBtn(); };
  /* gerçek kare anahtarı: durumu yazıyla gösterir (önceki "Gerçek kareye geç" etiketi dokununca kareyi kapatıyordu) */
  function realLabel() { R.querySelector('.b-real').textContent = S.real ? w('Uzman pozunda gerçek kare: açık', 'Real frame at expert pose: on') : w('Uzman pozunda gerçek kare: kapalı', 'Real frame at expert pose: off'); }
  S.realLabel = realLabel; realLabel();
  tog('.b-real', 'real', function () { S.anim = null; realLabel(); changed(); });
  R.querySelector('.b-flip').onclick = function (e) { var b = e.currentTarget, back = b.getAttribute('aria-pressed') !== 'true'; S.flipTo = S.orb.th + Math.PI; b.setAttribute('aria-pressed', back); b.textContent = '⟲ ' + (back ? w('Ekranı döndür: önden göster', 'Turn view: show from the front') : w('Ekranı döndür: arkadan göster', 'Turn view: show from behind')); };
  R.querySelector('.z-in').onclick = function () { S.orb.r = clamp(S.orb.r * 0.85, 0.12, 1.4); };
  R.querySelector('.z-out').onclick = function () { S.orb.r = clamp(S.orb.r / 0.85, 0.12, 1.4); };
  R.querySelector('.b-rst').onclick = function () { S.pose = Object.assign({}, S.B.start); S.anim = null; S.snap = false; S.locked = false; S.hold = false; S.real = true; R.querySelector('.b-real').setAttribute('aria-pressed', 'true'); S.realLabel(); changed(); };
  R.querySelector('.b-ndl').onclick = function () { if (S.m && S.m.ok) { S.anim = { t0: performance.now() }; prepNeedle3d(); } };

  /* sürükleme: probta → kaydır; boşlukta → kamerayı çevir */
  var ray = new THREE.Raycaster(), mv = new THREE.Vector2(), drag = null;
  function ndc(e) { var r = c3.getBoundingClientRect(); mv.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(mv, S.cam); }
  function skinHit() { var h = ray.intersectObject(S.skin, false)[0]; return h ? S.M.worldToLocal(h.point.clone()) : null; }
  /* parmak/fare: "prob" kipinde deriye her dokunuş probu kaydırır (göreli); "kamera" kipinde çevirir;
     "oto" (fare) kipinde proba yakın başlayan sürükleme probu, uzak olan kamerayı oynatır */
  function fingLabel() { var b = R.querySelector('.b-fing'); b.textContent = S.fmode === 'kamera' ? w('Parmak: kamera', 'Finger: camera') : w('Parmak: prob', 'Finger: probe'); b.setAttribute('aria-pressed', S.fmode !== 'kamera'); }
  fingLabel();
  R.querySelector('.b-fing').onclick = function () { S.fmode = S.fmode === 'kamera' ? 'prob' : 'kamera'; fingLabel(); };
  /* iki parmak (Sln, 26 Ara 2026: "Ekranı parmakla döndürebilelim"): iki parmakla sürükleme ekranı döndürür, kıstırma yakınlaştırır; tek parmak prob kipinde probu kaydırır, diseksiyonda ekranı döndürür */
  var PT = {}, two = null;
  function ptsArr() { return Object.keys(PT).map(function (k) { return PT[k]; }); }
  function twoState() { var a = ptsArr(); return { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1 }; }
  c3.addEventListener('pointerdown', function (e) {
    PT[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (Object.keys(PT).length >= 2) {
      /* ikinci parmak: başlamış prob kaydırması geri alınır, iki parmak hareketine geçilir */
      if (drag && drag.mode === 'p' && drag.pose) { S.pose.x = drag.pose.x; S.pose.y = drag.pose.y; changed(); }
      try { c3.setPointerCapture(e.pointerId); } catch (_) {}
      drag = null; two = twoState(); return;
    }
    ndc(e); try { c3.setPointerCapture(e.pointerId); } catch (_) {}
    S.snap = false;
    var sh = skinHit(), onP = ray.intersectObject(S.probe, true).length > 0;
    if (!onP && sh && Math.hypot(sh.x - S.pose.x, sh.y - S.pose.y) < 0.035) onP = true;
    var probe = S.fmode === 'prob' || (S.fmode === 'oto' && onP);
    if (S.fmode === 'kamera' || (S.ds && S.ds.on)) probe = false;
    drag = probe ? { mode: 'p', ox: sh ? S.pose.x - sh.x : null, oy: sh ? S.pose.y - sh.y : null } : { mode: 'o', x: e.clientX, y: e.clientY };
    drag.t0 = performance.now(); drag.sx = e.clientX; drag.sy = e.clientY; drag.pose = { x: S.pose.x, y: S.pose.y };
    c3.style.cursor = drag.mode === 'p' ? 'grabbing' : 'move';
  });
  c3.addEventListener('pointermove', function (e) {
    if (PT[e.pointerId]) { PT[e.pointerId].x = e.clientX; PT[e.pointerId].y = e.clientY; }
    if (two && Object.keys(PT).length >= 2) {
      var t = twoState();
      S.orb.th -= (t.x - two.x) * 0.008; S.orb.ph -= (t.y - two.y) * 0.008;
      S.orb.r = clamp(S.orb.r * two.d / t.d, 0.12, 1.4); two = t; return;
    }
    if (two) return;
    if (!drag) { ndc(e); c3.style.cursor = ray.intersectObject(S.probe, true).length ? 'grab' : 'default'; return; }
    if (drag.mode === 'p') {
      ndc(e); var h = skinHit(); if (!h) return;
      if (drag.ox == null) { drag.ox = S.pose.x - h.x; drag.oy = S.pose.y - h.y; return; }
      S.pose.x = h.x + drag.ox; S.pose.y = h.y + drag.oy; S.hold = false; limPose(S.pose); changed();
    }
    else { S.orb.th -= (e.clientX - drag.x) * 0.008; S.orb.ph -= (e.clientY - drag.y) * 0.008; drag.x = e.clientX; drag.y = e.clientY; }
  });
  S.cancelDrag = function () { drag = null; c3.style.cursor = 'default'; };
  function endDrag(e) {
    if (e && e.pointerId != null) delete PT[e.pointerId];
    if (two) { if (Object.keys(PT).length < 2) { two = null; drag = null; } return; }
    /* kısa dokunuş: diseksiyon açıksa yapı seçilir, prob yerinde kalır.
       Boş yere tek dokunuş yazıları gizler/gösterir (kural 19); yazılar gizliyken herhangi bir yere tek dokunuş yazıları geri getirir.
       Boş yere çift dokunuş: bütün yazılar ve ada dokunularak kaldırılan bütün yapılar birden geri gelir (Sln 27 Ara 2026: "Boş yere çift tıklayınca olsun", kural 21). */
    if (drag && e && e.type === 'pointerup' && performance.now() - drag.t0 < 350 && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 7) {
      var now = performance.now(), lt = S.lastTap, tapOK = (S.ds && S.ds.on) || drag.mode === 'o', wasP = drag.mode === 'p';
      S.pose.x = drag.pose.x; S.pose.y = drag.pose.y; changed(); drag = null; c3.style.cursor = 'default';
      if (tapOK && lt && now - lt.t < 330 && Math.hypot(e.clientX - lt.x, e.clientY - lt.y) < 40) {
        S.lastTap = null; clearTimeout(S.tapT); if (lt.undo) lt.undo();
        S.l3off = false; var hp0 = R.querySelector('.svp-help'); if (hp0) hp0.hidden = false;
        if (S.ds) { S.ds.hid = {}; S.ds.iso = false; dsApply(); }
        l3toast(w('Bütün yazılar ve kaldırılan yapılar geri geldi.', 'All labels and removed structures are back.')); S.dirty = true; return;
      }
      ndc(e);
      if (tapOK && S.l3off) { /* yazılar gizliyken: dokunuş yazıları geri getirir, yapı seçmez */
        S.l3off = false; var hp1 = R.querySelector('.svp-help'); if (hp1) hp1.hidden = false; l3toast(); S.dirty = true;
        S.lastTap = { t: now, x: e.clientX, y: e.clientY }; return;
      }
      var prevSel = S.ds && S.ds.sel;
      if (dsPick(ray)) { S.lastTap = { t: now, x: e.clientX, y: e.clientY, undo: function () { dsSelect(prevSel || null); } }; return; }
      if (tapOK) { /* tek dokunuşu çift dokunuştan ayırmak için kısa bekleme */
        S.lastTap = { t: now, x: e.clientX, y: e.clientY }; clearTimeout(S.tapT);
        S.tapT = setTimeout(function () { S.l3off = !S.l3off; var hp = R.querySelector('.svp-help'); if (hp) hp.hidden = !!S.l3off; l3toast(); S.dirty = true; }, 300);
        return;
      }
      if (wasP) trySnap(); return;
    }
    if (drag && drag.mode === 'p') trySnap(); drag = null; c3.style.cursor = 'default';
  }
  c3.addEventListener('pointerup', endDrag); c3.addEventListener('pointercancel', endDrag);
  c3.addEventListener('dblclick', function (ev) { ev.preventDefault(); });
  /* yön tuşları: basılı tutunca tekrar eder */
  var rep = null;
  /* yön tuşları anatomik: derinin üstünde en çok görünen iki eksen (kranial–kaudal, medial–lateral ya da ön–arka) */
  var med = S.side < 0 ? 1 : -1, AX = [[[0, 1, 0], ['Kranial', 'Cranial'], ['Kaudal', 'Caudal']], [[med, 0, 0], ['Medial', 'Medial'], ['Lateral', 'Lateral']], [[0, 0, 1], ['Ön', 'Anterior'], ['Arka', 'Posterior']]]
    .map(function (a) { var v = new THREE.Vector3().fromArray(a[0]), t = [v.dot(S.F.x), v.dot(S.F.y)], l = Math.hypot(t[0], t[1]); return { d: [t[0] / (l || 1), t[1] / (l || 1)], l: l, n: a }; })
  ;
  /* klinik okunuş için önce kranial–kaudal ve medial–lateral; deri üstünde yeterince görünmüyorsa ön–arka */
  var pref = AX.filter(function (a) { return a.l >= 0.35; });
  AX = pref.length >= 2 ? pref : AX.slice().sort(function (a, b) { return b.l - a.l; });
  var PA = { 'a+': [AX[0].d, 1], 'a-': [AX[0].d, -1], 'b+': [AX[1].d, 1], 'b-': [AX[1].d, -1] };
  function plab(sel, t) { var b = R.querySelector('.svp-pad [data-a="' + sel + '"]'); if (b) b.textContent = t; }
  plab('a+', '↑ ' + w(AX[0].n[1][0], AX[0].n[1][1])); plab('a-', '↓ ' + w(AX[0].n[2][0], AX[0].n[2][1]));
  plab('b+', '→ ' + w(AX[1].n[1][0], AX[1].n[1][1])); plab('b-', '← ' + w(AX[1].n[2][0], AX[1].n[2][1]));
  var tw = anat([0, 1, 0]), tw2 = anat([0, -1, 0]);
  function cap(x) { return x.charAt(0).toLocaleUpperCase('tr') + x.slice(1); }
  plab('t+', w(cap(tw) + ' eğ', 'Tilt ' + tw)); plab('t-', w(cap(tw2) + ' eğ', 'Tilt ' + tw2));
  function step(a) {
    var p = S.pose;
    /* döndürme ve eğme elle yapılır: prob uzman pozuna geri çekilmez (S.hold; Sln 25 Ara 2026: "Döndür butonu çalışmıyor") */
    if (PA[a]) { p.x += PA[a][0][0] * 0.002 * PA[a][1]; p.y += PA[a][0][1] * 0.002 * PA[a][1]; S.hold = false; }
    else { S.hold = true; S.locked = false; if (a === 'r+') p.yaw += 5; else if (a === 'r-') p.yaw -= 5; else if (a === 't+') p.tilt += 2; else if (a === 't-') p.tilt -= 2; }
    limPose(p); changed();
  }
  [].forEach.call(R.querySelectorAll('.svp-pad button'), function (b) {
    var a = b.getAttribute('data-a');
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); S.snap = false; step(a); clearInterval(rep); var t0 = setTimeout(function () { rep = setInterval(function () { step(a); }, 70); }, 300); b._t = t0; });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, function () { clearTimeout(b._t); if (rep) { clearInterval(rep); rep = null; } if (ev === 'pointerup' && PA[a]) trySnap(); }); });
    b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); step(a); if (PA[a]) trySnap(); } });
  });
  R.querySelector('.s-blk').onchange = function (e) { var k = e.target.value, h = S.root.parentNode; close(); open(k, h); };
  R.querySelector('.b-snap').onclick = function () { S.hold = false; S.snap = true; };
  c3.addEventListener('wheel', function (e) { e.preventDefault(); S.orb.r = clamp(S.orb.r * (1 + Math.sign(e.deltaY) * 0.1), 0.12, 1.4); }, { passive: false });
  S.onkey = function (e) {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'range') return;
    var p = S.pose, st = 0.002, u = true;
    switch (e.key) {
      case 'ArrowLeft': p.x -= st; break; case 'ArrowRight': p.x += st; break; case 'ArrowUp': p.y += st; break; case 'ArrowDown': p.y -= st; break;
      case 'q': case 'Q': p.yaw -= 3; S.hold = true; S.locked = false; break; case 'e': case 'E': p.yaw += 3; S.hold = true; S.locked = false; break; case 'w': case 'W': p.tilt += 2; S.hold = true; S.locked = false; break; case 's': case 'S': p.tilt -= 2; S.hold = true; S.locked = false; break;
      default: u = false;
    }
    if (u) { e.preventDefault(); S.snap = false; limPose(p); changed(); }
  };
  window.addEventListener('keydown', S.onkey);
}
/* anatomik görünüşte kamera önden bakar; deri yüzeyi yana (medial/lateral) bakan bloklarda (ayak bileği, diz medial, lomber pleksus)
   önden bakışta deri kenardan görülür ve parmakla prob kaydırılamaz. Bu bloklarda kamera, hasta yine dik (anatomik pozisyon) dururken
   o yana döner (Sln 25 Ara 2026: "Ayak bileği probu hareket etmiyor"). Arka yüzdeki bloklar önden açılır; "Ekranı döndür" arkayı gösterir. */
function anatTh() {
  if (!S || !S.M) return 0;
  var mw = S.M.matrixWorld, d = new THREE.Vector3(0, 0, 1).applyMatrix4(mw).sub(new THREE.Vector3().applyMatrix4(mw)).normalize();
  return Math.abs(d.x) > 0.7 ? Math.atan2(d.x, d.z) : 0;
}
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function posBtn() { var b = S.root.querySelector('.b-pos'); b.setAttribute('aria-pressed', S.pos === 'blok'); b.textContent = S.pos === 'blok' ? w('Anatomik pozisyon', 'Anatomical position') : w('Blok pozisyonu', 'Block position'); }
function setPos(m) {
  S.pos = m; S.sup.rotation.x = m === 'blok' ? -Math.PI / 2 : 0; S.scene.updateMatrixWorld(true);
  S.flipTo = null; var fb = S.root && S.root.querySelector('.b-flip'); if (fb) { fb.setAttribute('aria-pressed', 'false'); fb.textContent = '⟲ ' + w('Ekranı döndür: arkadan göster', 'Turn view: show from behind'); }
  if (m === 'anat') { S.orb.th = anatTh(); S.orb.ph = 1.35; return; }
  var mw = S.M.matrixWorld, dW = new THREE.Vector3(0.35, -0.55, 1).applyMatrix4(mw).sub(new THREE.Vector3().applyMatrix4(mw)).normalize();
  S.orb.th = Math.atan2(dW.x, dW.z); S.orb.ph = clamp(Math.acos(clamp(dW.y, -1, 1)), 0.15, 1.45); S.dirty = true;
}
function limPose(p) { var L = S.lim; p.x = clamp(p.x, L.x[0], L.x[1]); p.y = clamp(p.y, L.y[0], L.y[1]); p.yaw = clamp(p.yaw, -90, 90); p.tilt = clamp(p.tilt, -40, 40); }
function changed() { S.dirty = true; S.syncSliders(); }
/* yakalama: bırakıldığında uzman pozuna toleransın 1,8 katı kadar yakınsa prob yumuşakça yerine oturur */
function trySnap() { if (match(S.pose).e <= YAKIN) S.snap = true; }

function prepNeedle3d() {
  var f = S.f, B = S.B, side = (B.needle[0][0] - B.box[0]) < B.box[2] / 2 ? -1 : 1, X = S.X, tip, at, R;
  if (X.tip && X.la) {
    /* uç ve LA paketin doğrulanmış 3B değerlerinden; düzleme izdüşürülür */
    var r = X.tip.clone().sub(f.C); tip = f.C.clone().addScaledVector(f.L, r.dot(f.L)).addScaledVector(f.D, r.dot(f.D));
    var r2 = X.la.at.clone().sub(f.C); at = f.C.clone().addScaledVector(f.L, r2.dot(f.L)).addScaledVector(f.D, r2.dot(f.D)); R = X.la.r;
  } else {
    var nv = S.sec.find(function (o) { return o.id === B.nerve; }); if (!nv) { S.la3d = null; return; }
    tip = f.C.clone().addScaledVector(f.L, nv.c[0] + 0.005 * side).addScaledVector(f.D, nv.c[1]);
    at = tip.clone().addScaledVector(f.L, -0.004 * side); R = [0.012, 0.018, 0.005];
  }
  /* nIn3 [L, D] mm: blok özel giriş noktası (kesit düzleminde); yoksa prob merkezinin 26 mm lateralinden, 2 mm derinden */
  var entry = B.nIn3 ? f.C.clone().addScaledVector(f.L, B.nIn3[0] / 1000).addScaledVector(f.D, B.nIn3[1] / 1000) : f.C.clone().addScaledVector(f.L, 0.026 * side).addScaledVector(f.D, 0.002);
  S.la3d = { tip: tip, entry: entry, len: tip.distanceTo(entry), at: at, r: R, ax: [f.L.clone(), f.E.clone(), f.D.clone()] };
  S.la3.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(f.L, f.E, f.D.clone().negate()));
}

function resize() {
  var box = S.root.querySelector('.svp-3d'), w0 = box.clientWidth, h0 = box.clientHeight;
  S.renderer.setSize(w0, h0, false); S.cam.aspect = w0 / Math.max(1, h0); S.cam.updateProjectionMatrix();
}

function loop() {
  S.raf = requestAnimationFrame(loop);
  var now = performance.now();
  if (S.snap) {
    var U = S.B.uzman, p = S.pose, k = 0.18, done = true;
    ['x', 'y', 'yaw', 'tilt'].forEach(function (q) { var d = U[q] - p[q]; if (Math.abs(d) > (q === 'x' || q === 'y' ? 0.0002 : 0.3)) { p[q] += d * k; done = false; } else p[q] = U[q]; });
    if (done) { S.snap = false; S.locked = true; }
    changed();
  }
  if (S.dirty) {
    S.dirty = false;
    S.f = setProbeObj(S.probe, S.pose);
    S.sec = section(S.f);
    /* eksternal iliak parçaları femoral damarla üst üste binerse kesitte yalnız femoral damar kalır */
    var ids = S.sec.map(function (o) { return o.id; });
    var dd = S.B.dedupe || []; S.sec = S.sec.filter(function (o) { return !dd.some(function (d) { return o.id === d[0] && ids.indexOf(d[1]) > -1; }); });
    if (S.B.fi) seat(S.sec);
    if (S.B.bands) bands(S.sec);
    S.m = match(S.pose);
    /* 3B kesit: prob düzleminin kranial yarısı kaldırılır */
    if (S.cut && !(S.ds && S.ds.on)) {
      var mw = S.M.matrixWorld, cW = S.f.C.clone().applyMatrix4(mw), dir = function (v) { return v.clone().transformDirection(mw); };
      var eW = dir(S.f.E), lW = dir(S.f.L), dW = dir(S.f.D);
      S.clip.setFromNormalAndCoplanarPoint(eW.clone().negate(), cW);
      /* pencere: uzun eksende ±2,6 cm, derinlikte görüntü derinliği + 1 cm, düzlemin önünde 5 cm */
      S.clipBox[0].setFromNormalAndCoplanarPoint(lW.clone().negate(), cW.clone().addScaledVector(lW, -0.026));
      S.clipBox[1].setFromNormalAndCoplanarPoint(lW, cW.clone().addScaledVector(lW, 0.026));
      S.clipBox[2].setFromNormalAndCoplanarPoint(dW, cW.clone().addScaledVector(dW, S.depth / 1000 + 0.01));
      S.clipBox[3].setFromNormalAndCoplanarPoint(eW, cW.clone().addScaledVector(eW, 0.05));
    }
    else S.clip.set(new THREE.Vector3(0, 1, 0), 10);
    var R = S.root, m = S.m;
    R.querySelector('.svp-qb i').style.width = Math.round(m.prox * 100) + '%';
    R.querySelector('.svp-qb').classList.toggle('ok', m.ok);
    var pc = Math.round(m.prox * 100); S.pc = pc;
    R.querySelector('.svp-qt').textContent = m.ok ? w('%100 · Uzman pozundasın', '100% · At the expert pose') : w('Uzman pozuna yakınlık: %' + pc + (pc < 50 ? ' (%50\'de prob kendiliğinden oturur)' : ''), 'Closeness to expert pose: ' + pc + '%' + (pc < 50 ? ' (the probe settles itself at 50%)' : ''));
    R.querySelector('.svp-hint').innerHTML = hints(m).map(function (h) { return '<li class="' + (h[0] ? 'ok' : '') + '">' + (h[0] ? '✓ ' : '→ ') + h[1] + '</li>'; }).join('');
    R.querySelector('.b-ndl').disabled = !(m.ok && S.real);
    if (!m.ok && S.anim) { S.anim = null; }
    /* uzman bölgesine girince iğne ve LA kendiliğinden oynar (bir kez); düğme tekrar oynatır */
    if (m.ok && !S.wasOk && S.real && !S.anim) { S.anim = { t0: performance.now() + 600 }; prepNeedle3d(); }
    S.wasOk = m.ok;
    /* yakınlık %50'yi geçince prob kendiliğinden uzman pozuna oturur; oturduktan sonra %35'in altına uzaklaşana dek yeniden çekilmez */
    if (S.locked && m.prox < 0.35) S.locked = false;
    if (S.hold && m.prox < 0.35) S.hold = false;
    if (!S.snap && !S.locked && !S.hold && m.prox > 0.5) { S.snap = true; if (S.cancelDrag) S.cancelDrag(); }
    if (!S.anim) { S.ndl.visible = false; S.la3.visible = false; }
  }
  /* yumuşak geçiş */
  var target = S.real ? S.m.alpha : 0; S.alpha += (target - S.alpha) * 0.12; if (Math.abs(target - S.alpha) < 0.002) S.alpha = target;
  S.root.querySelector('.svp-mode').textContent = S.alpha > 0.5 ? w('Gerçek USG (uzman pozu)', 'Real ultrasound (expert pose)') : w('Modelden canlı kesit · %', 'Live section from model · ') + S.pc + (EN ? '%' : '');
  /* kamera */
  if (S.flipTo != null) { var dth = S.flipTo - S.orb.th; if (Math.abs(dth) < 0.01) { S.orb.th = S.flipTo; S.flipTo = null; } else S.orb.th += dth * 0.15; }
  var o = S.orb; S.tgW.copy(o.tg).applyMatrix4(S.M.matrixWorld);
  S.cam.position.set(S.tgW.x + o.r * Math.sin(o.ph) * Math.sin(o.th), S.tgW.y + o.r * Math.cos(o.ph), S.tgW.z + o.r * Math.sin(o.ph) * Math.cos(o.th));
  /* 360° döndürme (Sln, 26 Ara 2026: "Anatomiyi parmakla döndürebilelim", "360 derece"): kutup açısı sınırsız; kameranın yukarı yönü kürenin
     yükselme yönünden alınır, böylece model üstten ve alttan geçerek kesintisiz takla atar */
  S.cam.up.set(-Math.cos(o.ph) * Math.sin(o.th), Math.sin(o.ph), -Math.cos(o.ph) * Math.cos(o.th));
  S.cam.lookAt(S.tgW);
  S.renderer.render(S.scene, S.cam);
  dsLabels();
  drawUS(now);
}

/* ---------- desenler ---------- */
function makeNoise() {
  var c = document.createElement('canvas'); c.width = 256; c.height = 256; var g = c.getContext('2d'), d = g.createImageData(256, 256);
  for (var y = 0; y < 256; y++) for (var x = 0; x < 256; x++) {
    var v = Math.random(); v = 150 + 105 * Math.pow(v, 0.6) * (0.6 + 0.4 * Math.random());
    var i = (y * 256 + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  /* yanal çözünürlük düşük: benekleri yatay uzat */
  var c2 = document.createElement('canvas'); c2.width = 512; c2.height = 256; c2.getContext('2d').drawImage(c, 0, 0, 512, 256);
  return S.cx.createPattern(c2, 'repeat');
}
function makeStriation() {
  var c = document.createElement('canvas'); c.width = 128; c.height = 64; var g = c.getContext('2d');
  for (var i = 0; i < 26; i++) { g.strokeStyle = 'rgba(200,200,200,' + (0.25 + Math.random() * 0.35) + ')'; g.lineWidth = 1 + Math.random(); var y = Math.random() * 64; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(40, y - 3, 88, y + 3, 128, y); g.stroke(); }
  return S.cx.createPattern(c, 'repeat');
}
function makeHoney() {
  var c = document.createElement('canvas'); c.width = 12; c.height = 10; var g = c.getContext('2d');
  g.fillStyle = 'rgba(40,40,40,.75)'; g.beginPath(); g.ellipse(4, 4, 2.2, 1.6, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(10, 9, 2, 1.4, 0, 0, Math.PI * 2); g.fill();
  return S.cx.createPattern(c, 'repeat');
}

var CSS =
  '.svp{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;background:#0d161a;color:#E5EEF0;font:14px var(--font-body,system-ui,-apple-system,sans-serif)}' +
  '.svp-h{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid #22343b}' +
  '.svp-sel{margin-left:auto;display:flex;align-items:center;gap:6px;font-size:13px;color:#9AADB4}.svp-sel select{min-height:40px;font-size:16px;border-radius:8px;background:#15242b;color:#E5EEF0;border:1px solid #2c444c;padding:0 8px}' +
  '.svp-tag{font-size:12px;font-weight:600;padding:2px 8px;border-radius:9px;background:#3b2f12;color:#F2C94C}' +
  '.svp-m{flex:1;min-height:0;display:flex;gap:8px;padding:8px}' +
  '.svp-3d{flex:1.15;position:relative;min-width:0;border-radius:10px;overflow:hidden;background:#0a1215}' +
  '.svp-3d{touch-action:manipulation}.svp-3d canvas{width:100%;height:100%;display:block;touch-action:none}.svp-3l span{touch-action:manipulation}' +
  '.svp-load{position:absolute;inset:0;display:grid;place-items:center;color:#9AADB4}' +
  '.svp-z{position:absolute;right:8px;top:8px;display:flex;flex-direction:column;gap:6px}.svp-z button{width:44px;height:44px;border-radius:22px;border:1px solid #2c444c;background:rgba(21,36,43,.9);color:#E5EEF0;font-size:22px;cursor:pointer}' +
  '.svp-help{position:absolute;left:10px;bottom:8px;right:10px;font-size:13px;color:#9AADB4;pointer-events:none}' +
  '.svp-us{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}' +
  '.svp-uw{position:relative;aspect-ratio:505/490;max-height:calc(100% - 120px);background:#000;border-radius:10px;overflow:hidden}' +
  '.svp-cu{width:100%;height:100%;display:block}' +
  '.svp-mode{position:absolute;right:8px;top:6px;font:600 12.5px system-ui;background:rgba(9,16,19,.8);border:1px solid #2c444c;border-radius:9px;padding:3px 9px}' +
  '.svp-q{display:flex;align-items:center;gap:10px}.svp-qb{flex:1;height:10px;border-radius:5px;background:#1d2d33;overflow:hidden}' +
  '.svp-qb i{display:block;height:100%;width:0;background:#c98b2b;transition:width .2s}.svp-qb.ok i{background:#27AE60}.svp-qt{font-weight:600;min-width:13em;text-align:right}' +
  '.svp-hint{margin:0;padding:0;list-style:none;font-size:13.5px;line-height:1.45}.svp-hint li{color:#F2C94C}.svp-hint li.ok{color:#7fd39a}' +
  '.svp-k{display:flex;flex-wrap:wrap;gap:6px 18px;padding:4px 14px}.svp-k label{display:flex;align-items:center;gap:8px;min-height:44px}.svp-k input{width:150px}.svp-k output{min-width:3.2em;color:#9AADB4}' +
  '.svp-tips{margin:8px 0 0;padding:8px 10px;border:1px solid #2c444c;border-radius:10px;background:#101c21;color:#D7E3E6;font-size:13px;line-height:1.45}.svp-tips summary{cursor:pointer;font-weight:700;color:#F2C94C;min-height:40px;display:flex;align-items:center;gap:6px;list-style:none}.svp-tips summary::-webkit-details-marker{display:none}.svp-tips summary::after{content:"▸";margin-left:auto;transition:transform .15s}.svp-tips[open] summary::after{transform:rotate(90deg)}.svp-tips ol{margin:6px 0 6px 18px;padding:0}.svp-tips li{margin:0 0 5px}.svp-tips p{margin:6px 0 0;color:#9fb3b8;font-size:12px}' +
  '.svp-flip{padding:0 14px 6px}.svp-flip button{width:100%;min-height:44px;border-radius:10px;border:1px solid #2c444c;background:#15242b;color:#E5EEF0;font:inherit;font-size:14px;font-weight:600;cursor:pointer}.svp-flip button[aria-pressed=true]{background:#0B6E7F}' +
  '.svp-pad{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding:2px 14px 6px}.svp-pad button{min-height:44px;border-radius:10px;border:1px solid #2c444c;background:#15242b;color:#E5EEF0;font:inherit;font-size:14px;font-weight:600;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none}.svp-pad button:active{background:#0B6E7F}' +
  '.svp.ds-on .svp-us,.svp.ds-on .svp-k,.svp.ds-on .svp-pad,.svp.ds-on .svp-flip,.svp.ds-on .svp-help,.svp.ds-on .svp-b>button:not(.b-dis):not(.b-lab):not(.b-pos){display:none}.svp.ds-on .svp-ds{flex:0 0 320px}' +
  '.svp-foot{display:none;position:absolute;left:8px;right:8px;bottom:4px;margin:0;font-size:11px;line-height:1.3;font-style:italic;color:#9AADB4;text-align:center;pointer-events:none;text-shadow:0 0 3px #0d161a}.svp.ds-on .svp-foot{display:block}' +
  '.svp-help[hidden],.svp-tst[hidden]{display:none!important}.svp-tst{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);background:rgba(8,14,18,.85);color:#fff;border:1px solid #0B6E7F;border-radius:16px;padding:6px 12px;font-size:13px;pointer-events:none;z-index:5;max-width:90%;text-align:center}.svp-3l{position:absolute;inset:0;pointer-events:none;overflow:hidden}.svp-3l svg{position:absolute;left:0;top:0}.svp-3l line{stroke:#cfc6a8;stroke-width:1}.svp-3l circle{fill:#F2C94C}.svp-3l span{position:absolute;pointer-events:auto;cursor:pointer;box-sizing:border-box;height:22px;line-height:16px;overflow:hidden;text-overflow:ellipsis;background:rgba(13,22,26,.82);color:#f4f4f0;border:1px solid #cfc6a8;border-radius:10px;padding:2px 8px;font-size:13px;white-space:nowrap}.svp-3l span.sel{border-color:#F2C94C;color:#fff}' +
  '.svp-ds{flex:0 0 280px;min-width:0;max-height:100%;overflow-y:auto;background:#101d22;border:1px solid #23383f;border-radius:10px;padding:8px 10px;font-size:14px}.svp-ds[hidden]{display:none}' +
  '.ds-h{display:flex;align-items:center;gap:8px;margin-bottom:6px}.ds-h b{flex:1}.ds-h button{min-height:36px;padding:0 12px;border-radius:18px;border:1px solid #2c444c;background:#15242b;color:#E5EEF0;font:inherit;cursor:pointer}.ds-x{font-size:20px;width:40px;padding:0!important}' +
  '.ds-peel{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:4px 0 8px}.ds-peel input{flex:1;min-width:120px;accent-color:#0B6E7F}.ds-peel output{width:100%;color:#9AADB4;font-size:13px}' +
  '.ds-cats{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.ds-cats button{min-height:36px;padding:0 10px;border-radius:18px;border:1px solid #2c444c;background:#15242b;color:#9AADB4;font:inherit;font-size:13px;cursor:pointer;display:inline-flex;align-items:center;gap:5px}' +
  '.ds-cats button[aria-pressed=true]{color:#E5EEF0;border-color:#0B6E7F;background:#123a42}.ds-cats small{color:#9AADB4}.svp-ds i{display:inline-block;width:10px;height:10px;border-radius:5px;flex:none}' +
  '.ds-card{background:#15242b;border:1px solid #0B6E7F;border-radius:8px;padding:8px 10px;margin-bottom:8px}.ds-card b{display:block;font-size:15px}.ds-k{display:inline-flex;align-items:center;gap:5px;color:#9AADB4;font-size:13px}' +
  '.ds-card p{margin:5px 0;line-height:1.4}.ds-card em{color:#9AADB4;font-style:normal}.ds-m{color:#9AADB4}.ds-a{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.ds-a button{min-height:36px;padding:0 10px;border-radius:18px;border:1px solid #2c444c;background:#1b2e36;color:#E5EEF0;font:inherit;font-size:13px;cursor:pointer}.ds-a button[aria-pressed=true]{background:#0B6E7F}' +
  '.ds-hb{border-top:1px solid #23383f}.ds-hb summary{min-height:40px;display:flex;align-items:center;gap:6px;cursor:pointer;font-weight:600}.ds-hb summary i{width:10px;height:10px;border-radius:50%}.ds-hb p{margin:0 0 8px;padding:0 8px 0 16px;border-left:3px solid #F2C94C;font-size:13px;line-height:1.45}.ds-hb ul{list-style:none;margin:0 0 8px;padding:0 0 0 16px;display:flex;flex-wrap:wrap;gap:4px}.ds-hb li button{min-height:36px}.ds-hb .ds-hk{border-left:0;font-size:11px;font-style:italic;opacity:.75;margin:0 0 8px;padding:0 8px 0 16px}' +
  '.ds-list details{border-top:1px solid #23383f}.ds-list summary{min-height:40px;display:flex;align-items:center;gap:6px;cursor:pointer;font-weight:500}.ds-list ul{list-style:none;margin:0 0 6px;padding:0}' +
  '.ds-list li{display:flex;flex-wrap:wrap;align-items:center;gap:4px}.ds-inf{flex-basis:100%;padding:0 8px 8px 44px;font-size:13px}.ds-inf p{margin:4px 0;line-height:1.4}.ds-inf em{color:#9AADB4;font-style:normal}.ds-h{border-left:3px solid #F2C94C;padding-left:6px}.ds-list label{display:grid;place-items:center;width:40px;height:40px}.ds-list input{width:20px;height:20px;accent-color:#0B6E7F}' +
  '.ds-list li button{flex:1;text-align:left;min-height:40px;border:0;background:none;color:#E5EEF0;font:inherit;cursor:pointer;padding:0 4px;border-radius:6px}.ds-list li button[aria-current=true]{background:#123a42;color:#fff}.ds-n{color:#9AADB4;font-size:13px;margin:8px 0 2px}' +
  '.svp-b{display:flex;flex-wrap:wrap;gap:8px;padding:2px 14px 6px}.svp-b button{min-height:44px;padding:0 14px;border-radius:22px;border:1px solid #2c444c;background:#15242b;color:#E5EEF0;font:inherit;font-size:14px;font-weight:500;cursor:pointer}' +
  '.svp-b button[aria-pressed=true]{background:#0B6E7F;border-color:#0B6E7F}.svp-b button:disabled{opacity:.45;cursor:not-allowed}.svp-b .b-ndl:not(:disabled){background:#1f7a46;border-color:#27AE60}' +
  '.svp-s{margin:0;padding:4px 14px 10px;font-size:13px;color:#9AADB4}' +
  '@media (max-width:820px){.svp{overflow-y:auto;-webkit-overflow-scrolling:touch}.svp-m{flex-direction:column;flex:none}.svp-3d{height:42vh;min-height:260px;flex:none}.svp-us{flex:none;width:100%}.svp-uw{width:100%;max-height:none}.svp-qt{min-width:0;font-size:13.5px}.svp-k input{width:120px}.svp-h{flex-wrap:wrap;row-gap:6px}.svp-h b{flex:1 1 60%;font-size:14px;line-height:1.3}.svp-sel{flex:1 1 100%;margin-left:0}.svp-sel select{flex:1;min-width:0;width:100%}.svp-ds,.svp.ds-on .svp-ds{flex:none;width:100%;max-height:60vh;box-sizing:border-box}}';

/* yalnız test için (tarayıcısız doğrulama) */
export var __test = { prepNeedle3d: prepNeedle3d, vesselPts: vesselPts, bonePts: bonePts, musPts: musPts, laBest: laBest, laFit: laFit, bands: bands, setup: setup, prep: prep, solveExpert: solveExpert, BLOK: BLOK, set: function (s) { S = s; }, drawUS: drawUS, seat: seat, drawAnim: drawAnim, buildSkin: buildSkin, frame: frame, section: section, match: match, hints: hints, skinH: skinH };
