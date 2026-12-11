/* BlokNavi – 3B anatomi atlası: ekstremiteler (alt ekstremite: uyluk–diz–bacak; üst ekstremite: aksilla–kol–önkol)
   Kendi şematik modelimiz. Her yapı uzuv ekseni boyunca anahtar kesitlerle tanımlanır:
   kas/fasya/yağ/deri = halka dilimi [y, açı merkezi, yarı genişlik (°), iç oran, dış oran]; kemik/sinir/damar = çubuk [y, açı, merkezden oran, yarıçap (m)].
   Açı: 0 ön, +90 lateral, -90 medial, ±180 arka (sağ uzuv). Oranlar kas zarfına (deri − yağ − fasya) göredir.
   3B model ve enine kesit SVG'si aynı veriden çizilir. Yer, başlangıç–yapışma, sinir ve işlevler standart anatomi kaynağına
   (Gray's Anatomy for Students), blok planları ilgili bloğun 3B kaynaklarına dayanır. */
import { THREE, V, t, esc, L, CSS, srcHtml, openBlock, BLK } from './anat3d.js';

var EN = L === 'en';
function tx(tr, en) { return EN ? en : tr; }
function N(tr, en) { return { tr: tr, en: en }; }
var GRAY = N('Standart anatomi (Gray\'s Anatomy for Students, 4. baskı)', 'Standard anatomy (Gray\'s Anatomy for Students, 4th ed.)');

/* katman grupları: soyma sırası 0 deri, 1 yağ, 2 fasya, 3 yüzeyel kas, 4 derin kas */
var GROUPS = [
  { k: 'skin', n: N('Deri', 'Skin') }, { k: 'fat', n: N('Yağ', 'Fat') }, { k: 'fas', n: N('Derin fasya', 'Deep fascia') },
  { k: 'sm', n: N('Yüzeyel kaslar', 'Superficial muscles') }, { k: 'dm', n: N('Derin kaslar', 'Deep muscles') },
  { k: 'nv', n: N('Sinirler', 'Nerves') }, { k: 'ves', n: N('Damarlar', 'Vessels') }, { k: 'bone', n: N('Kemik', 'Bone') }
];
var PEEL = ['skin', 'fat', 'fas', 'sm', 'dm'];

/* ======================= ALT EKSTREMİTE ======================= */
var LEG = {
  title: N('3B atlas: alt ekstremite (uyluk, diz, bacak)', '3D atlas: lower limb (thigh, knee, leg)'),
  y: [-0.36, 0.42], fat: 0.007, fas: 0.0075, env: 0.009,
  R: [[-0.36, 0.033], [-0.3, 0.035], [-0.2, 0.043], [-0.1, 0.05], [-0.03, 0.048], [0, 0.05], [0.05, 0.055], [0.15, 0.064], [0.25, 0.072], [0.35, 0.08], [0.42, 0.085]],
  M: [ /* kaslar: k, g (sm/dm), ad, kısaltma, renk, kesitler */
    { k: 'rf', g: 'sm', n: N('Rektus femoris', 'Rectus femoris'), ab: 'RF', kf: [[0.02, 0, 14, 0.75, 0.95], [0.06, 0, 14, 0.62, 0.9], [0.15, 0, 20, 0.6, 1], [0.28, 5, 20, 0.55, 1], [0.32, 8, 18, 0.55, 0.8], [0.42, 12, 16, 0.5, 0.78]] },
    { k: 'vi', g: 'dm', n: N('Vastus intermedius', 'Vastus intermedius'), ab: 'VI', kf: [[0.06, 20, 45, 0.4, 0.6], [0.2, 25, 62, 0.34, 0.6], [0.42, 30, 55, 0.36, 0.55]] },
    { k: 'vl', g: 'sm', n: N('Vastus lateralis', 'Vastus lateralis'), ab: 'VL', kf: [[0.04, 88, 30, 0.5, 0.92], [0.2, 82, 50, 0.4, 1], [0.42, 85, 45, 0.42, 1]] },
    { k: 'vm', g: 'sm', n: N('Vastus medialis', 'Vastus medialis'), ab: 'VM', kf: [[0.03, -45, 32, 0.42, 0.96], [0.12, -45, 36, 0.38, 0.94], [0.25, -35, 22, 0.4, 0.76], [0.33, -30, 10, 0.45, 0.62]] },
    { k: 'sar', g: 'sm', n: N('Sartorius', 'Sartorius'), ab: 'Sa', kf: [[0.0, -125, 9, 0.82, 1], [0.08, -110, 10, 0.82, 1], [0.18, -70, 11, 0.8, 1], [0.28, -25, 11, 0.8, 1], [0.35, 8, 11, 0.8, 1], [0.42, 35, 10, 0.82, 1]] },
    { k: 'al', g: 'sm', n: N('Adduktör longus', 'Adductor longus'), ab: 'AL', kf: [[0.2, -90, 10, 0.55, 0.95], [0.32, -75, 16, 0.5, 1], [0.42, -55, 15, 0.5, 1]] },
    { k: 'abv', g: 'dm', n: N('Adduktör brevis', 'Adductor brevis'), ab: 'AB', kf: [[0.28, -92, 13, 0.3, 0.5], [0.42, -70, 14, 0.3, 0.48]] },
    { k: 'am', g: 'dm', n: N('Adduktör magnus', 'Adductor magnus'), ab: 'AM', kf: [[0.07, -140, 14, 0.35, 0.72], [0.2, -125, 32, 0.24, 0.84], [0.42, -115, 34, 0.24, 0.84]] },
    { k: 'gr', g: 'sm', n: N('Grasilis', 'Gracilis'), ab: 'Gr', kf: [[0.0, -138, 6, 0.82, 1], [0.15, -118, 7, 0.85, 1], [0.3, -105, 7, 0.85, 1], [0.42, -98, 7, 0.85, 1]] },
    { k: 'bf', g: 'sm', n: N('Biseps femoris', 'Biceps femoris'), ab: 'BF', kf: [[0.02, 135, 14, 0.5, 1], [0.15, 150, 26, 0.4, 1], [0.42, 160, 24, 0.42, 1]] },
    { k: 'st', g: 'sm', n: N('Semitendinozus', 'Semitendinosus'), ab: 'ST', kf: [[0.02, -160, 9, 0.72, 1], [0.15, -170, 14, 0.64, 1], [0.42, -177, 15, 0.6, 1]] },
    { k: 'smb', g: 'dm', n: N('Semimembranozus', 'Semimembranosus'), ab: 'SM', kf: [[0.03, -148, 13, 0.42, 0.72], [0.15, -152, 17, 0.36, 0.64], [0.42, -158, 15, 0.34, 0.6]] },
    { k: 'ip', g: 'dm', n: N('İliopsoas', 'Iliopsoas'), ab: 'İP', kf: [[0.34, -15, 20, 0.35, 0.74], [0.42, -12, 26, 0.3, 0.8]] },
    { k: 'pe', g: 'dm', n: N('Pektineus', 'Pectineus'), ab: 'Pe', kf: [[0.34, -45, 9, 0.35, 0.5], [0.42, -42, 11, 0.3, 0.5]] },
    { k: 'tfl', g: 'sm', n: N('Tensör fasya lata', 'Tensor fasciae latae'), ab: 'TFL', kf: [[0.32, 62, 9, 0.78, 1], [0.42, 58, 13, 0.72, 1]] },
    { k: 'ta', g: 'sm', n: N('Tibialis anterior', 'Tibialis anterior'), ab: 'TA', kf: [[-0.33, 20, 8, 0.6, 0.85], [-0.2, 30, 15, 0.5, 1], [-0.03, 35, 16, 0.5, 1]] },
    { k: 'edl', g: 'sm', n: N('Ekstansör digitorum longus', 'Extensor digitorum longus'), ab: 'EDL', kf: [[-0.32, 50, 8, 0.55, 0.85], [-0.2, 58, 9, 0.55, 1], [-0.05, 62, 10, 0.55, 1]] },
    { k: 'per', g: 'sm', n: N('Peroneus longus ve brevis', 'Fibularis longus and brevis'), ab: 'PL', kf: [[-0.32, 105, 10, 0.55, 0.95], [-0.15, 100, 14, 0.45, 1], [-0.03, 98, 12, 0.55, 1]] },
    { k: 'gasm', g: 'sm', n: N('Gastroknemius (medial baş)', 'Gastrocnemius (medial head)'), ab: 'GM', kf: [[-0.2, -160, 20, 0.7, 1], [-0.08, -150, 28, 0.62, 1], [0.0, -145, 24, 0.6, 1], [0.06, -140, 16, 0.52, 0.85]] },
    { k: 'gasl', g: 'sm', n: N('Gastroknemius (lateral baş)', 'Gastrocnemius (lateral head)'), ab: 'GL', kf: [[-0.2, 160, 20, 0.7, 1], [-0.08, 150, 28, 0.62, 1], [0.0, 145, 24, 0.6, 1], [0.06, 140, 16, 0.52, 0.85]] },
    { k: 'sol', g: 'dm', n: N('Soleus', 'Soleus'), ab: 'Sol', kf: [[-0.3, 180, 28, 0.38, 0.66], [-0.15, 180, 45, 0.42, 0.62], [-0.05, 180, 38, 0.45, 0.6]] },
    { k: 'dp', g: 'dm', n: N('Derin arka kompartman (tibialis posterior, FDL, FHL)', 'Deep posterior compartment (tibialis posterior, FDL, FHL)'), ab: 'DP', kf: [[-0.32, 165, 25, 0.15, 0.36], [-0.05, 160, 32, 0.18, 0.4]] }
  ],
  B: [ /* kemikler */
    { k: 'fem', n: N('Femur', 'Femur'), kf: [[0.0, 0, 0.1, 0.021], [0.035, 0, 0.1, 0.022], [0.07, 10, 0.1, 0.016], [0.15, 25, 0.15, 0.0125], [0.35, 30, 0.15, 0.013], [0.42, 30, 0.15, 0.014]] },
    { k: 'pat', n: N('Patella', 'Patella'), kf: [[0.0, 0, 0.8, 0.005], [0.025, 0, 0.78, 0.011], [0.05, 0, 0.78, 0.005]] },
    { k: 'tib', n: N('Tibia', 'Tibia'), kf: [[-0.36, -20, 0.3, 0.01], [-0.2, -25, 0.3, 0.0105], [-0.05, -15, 0.2, 0.014], [-0.005, 0, 0.08, 0.021]] },
    { k: 'fib', n: N('Fibula', 'Fibula'), kf: [[-0.36, 110, 0.55, 0.005], [-0.15, 115, 0.55, 0.006], [-0.03, 128, 0.62, 0.008]] }
  ],
  NV: [ /* sinirler (n) ve damarlar (a arter, v ven) */
    { k: 'fn', c: 'n', n: N('Femoral sinir', 'Femoral nerve'), kf: [[0.34, -5, 0.62, 0.003], [0.42, -8, 0.6, 0.0036]] },
    { k: 'saph', c: 'n', n: N('Safen sinir', 'Saphenous nerve'), kf: [[0.34, -15, 0.64, 0.0018], [0.3, -25, 0.66, 0.0017], [0.2, -58, 0.68, 0.0016], [0.1, -95, 0.74, 0.0015], [0.06, -115, 0.9, 0.0015], [0.0, -110, 1.08, 0.0014], [-0.05, -78, 1.08, 0.0013], [-0.2, -60, 1.08, 0.0012], [-0.34, -55, 1.08, 0.0012]] },
    { k: 'nvm', c: 'n', n: N('Vastus medialise giden sinir', 'Nerve to vastus medialis'), kf: [[0.18, -45, 0.62, 0.0012], [0.26, -28, 0.62, 0.0013], [0.34, -12, 0.62, 0.0014]] },
    { k: 'lfcn', c: 'n', n: N('Lateral femoral kutanöz sinir', 'Lateral femoral cutaneous nerve'), kf: [[0.42, 46, 1.0, 0.0015], [0.38, 54, 1.05, 0.0013], [0.3, 66, 1.08, 0.0012], [0.2, 76, 1.08, 0.001]] },
    { k: 'ifcn', c: 'n', n: N('İntermedier femoral kutanöz sinir', 'Intermediate femoral cutaneous nerve'), kf: [[0.38, 2, 0.95, 0.0011], [0.32, 2, 1.08, 0.001], [0.15, 0, 1.08, 0.001]] },
    { k: 'oba', c: 'n', n: N('Obturator sinir (ön dal)', 'Obturator nerve (anterior division)'), kf: [[0.42, -62, 0.49, 0.0018], [0.3, -80, 0.5, 0.0016], [0.22, -92, 0.53, 0.0014]] },
    { k: 'obp', c: 'n', n: N('Obturator sinir (arka dal)', 'Obturator nerve (posterior division)'), kf: [[0.42, -76, 0.28, 0.0016], [0.3, -98, 0.24, 0.0014], [0.06, -168, 0.4, 0.001]] },
    { k: 'sci', c: 'n', n: N('Siyatik sinir', 'Sciatic nerve'), kf: [[0.42, 170, 0.42, 0.0055], [0.2, 172, 0.46, 0.0055], [0.13, 175, 0.5, 0.0052]] },
    { k: 'tibn', c: 'n', n: N('Tibial sinir', 'Tibial nerve'), kf: [[0.13, 176, 0.52, 0.004], [0.04, 180, 0.66, 0.0036], [-0.05, 180, 0.58, 0.0033], [-0.15, 180, 0.37, 0.003], [-0.3, 200, 0.4, 0.0025], [-0.36, 220, 0.55, 0.0022]] },
    { k: 'cpn', c: 'n', n: N('Ortak peroneal sinir', 'Common peroneal nerve'), kf: [[0.13, 172, 0.52, 0.0035], [0.06, 155, 0.66, 0.003], [0.0, 132, 0.82, 0.003], [-0.04, 115, 0.86, 0.0028]] },
    { k: 'spn', c: 'n', n: N('Yüzeyel peroneal sinir', 'Superficial peroneal nerve'), kf: [[-0.04, 112, 0.82, 0.002], [-0.15, 82, 0.75, 0.0018], [-0.25, 80, 1.08, 0.0016], [-0.34, 68, 1.08, 0.0014]] },
    { k: 'dpn', c: 'n', n: N('Derin peroneal sinir', 'Deep peroneal nerve'), kf: [[-0.04, 110, 0.78, 0.002], [-0.08, 72, 0.44, 0.0018], [-0.2, 45, 0.45, 0.0018], [-0.34, 18, 0.6, 0.0016]] },
    { k: 'sur', c: 'n', n: N('Sural sinir', 'Sural nerve'), kf: [[-0.12, 180, 1.08, 0.0013], [-0.25, 160, 1.08, 0.0013], [-0.34, 135, 1.08, 0.0012]] },
    { k: 'smg', c: 'n', n: N('Süperomedial genikülar sinir', 'Superomedial genicular nerve'), kf: [[0.1, -112, 0.55, 0.0009], [0.07, -98, 0.46, 0.0009], [0.045, -80, 0.6, 0.0009]] },
    { k: 'slg', c: 'n', n: N('Süperolateral genikülar sinir', 'Superolateral genicular nerve'), kf: [[0.1, 125, 0.55, 0.0009], [0.07, 100, 0.46, 0.0009], [0.045, 80, 0.6, 0.0009]] },
    { k: 'img', c: 'n', n: N('İnferomedial genikülar sinir', 'Inferomedial genicular nerve'), kf: [[-0.015, -130, 0.62, 0.0009], [-0.03, -95, 0.6, 0.0009], [-0.035, -60, 0.62, 0.0009]] },
    { k: 'fa', c: 'a', n: N('Femoral / popliteal arter', 'Femoral / popliteal artery'), kf: [[0.42, -18, 0.62, 0.0045], [0.32, -25, 0.66, 0.0042], [0.2, -62, 0.7, 0.004], [0.1, -100, 0.62, 0.0038], [0.06, -140, 0.46, 0.0038], [0.03, -175, 0.5, 0.0038], [0.0, -180, 0.48, 0.0037], [-0.06, -180, 0.42, 0.0033]] },
    { k: 'fv', c: 'v', n: N('Femoral / popliteal ven', 'Femoral / popliteal vein'), kf: [[0.42, -28, 0.6, 0.005], [0.32, -34, 0.62, 0.0048], [0.2, -70, 0.64, 0.0045], [0.1, -108, 0.56, 0.0045], [0.06, -148, 0.5, 0.0045], [0.03, -184, 0.58, 0.0045], [0.0, -186, 0.56, 0.0044], [-0.06, -186, 0.5, 0.004]] },
    { k: 'ata', c: 'a', n: N('Anterior tibial arter', 'Anterior tibial artery'), kf: [[-0.06, 86, 0.4, 0.0022], [-0.2, 50, 0.4, 0.0022], [-0.34, 24, 0.55, 0.002]] },
    { k: 'pta', c: 'a', n: N('Posterior tibial arter', 'Posterior tibial artery'), kf: [[-0.06, -174, 0.5, 0.0026], [-0.15, -172, 0.34, 0.0025], [-0.3, -152, 0.42, 0.0022], [-0.36, -134, 0.55, 0.002]] },
    { k: 'gsv', c: 'v', n: N('Büyük safen ven', 'Great saphenous vein'), kf: [[0.42, -30, 1.08, 0.003], [0.25, -75, 1.08, 0.0028], [0.05, -118, 1.08, 0.0025], [-0.1, -80, 1.08, 0.0025], [-0.34, -42, 1.08, 0.002]] }
  ],
  LAB: ['rf', 'vl', 'vm', 'sar', 'al', 'gr', 'bf', 'st', 'ta', 'per', 'gasm', 'gasl', 'fn', 'saph', 'lfcn', 'sci', 'tibn', 'cpn', 'fa', 'pat', 'tib', 'fem'],
  LEV: [[0.40, N('İnguinal ligaman altı (FNB, FİB, LFKS)', 'Below the inguinal ligament (FNB, FICB, LFCN)')], [0.31, N('Femoral üçgen (FTB, PASC)', 'Femoral triangle (FTB, PASC)')], [0.17, N('Uyluk ortası, adduktör kanal (ACB)', 'Mid-thigh, adductor canal (ACB)')], [0.13, N('Popliteal fossa üstü (popliteal siyatik)', 'Above the popliteal fossa (popliteal sciatic)')], [0.045, N('Femur kondilleri (IPACK, genikülar)', 'Femoral condyles (IPACK, genicular)')], [-0.15, N('Bacak ortası', 'Mid-leg')], [-0.33, N('Ayak bileği üstü (ayak bileği bloğu)', 'Above the ankle (ankle block)')]],
  BL: {
    fnb: { n: N('Femoral sinir', 'Femoral nerve'), la: [[0.38, 0.41, -14, 2, 0.55, 0.7]], peel: 3, d: N('LA fasya iliakanın altında, iliopsoasın üzerinde, femoral arterin lateralinde femoral siniri sarar.', 'LA surrounds the femoral nerve beneath the fascia iliaca, on iliopsoas, lateral to the femoral artery.') },
    fib: { n: N('Fasya iliaka (infrainguinal)', 'Fascia iliaca (infrainguinal)'), la: [[0.37, 0.41, -10, 30, 0.79, 0.86]], peel: 3, d: N('LA fasya iliaka ile iliopsoas arasında lateralden mediale yayılır; femoral ve LFKS hedeflenir.', 'LA spreads lateral to medial between the fascia iliaca and iliopsoas; femoral nerve and LFCN are targeted.') },
    lfcn: { n: N('LFKS', 'LFCN'), la: [[0.36, 0.4, 44, 62, 0.98, 1.06]], peel: 1, d: N('LA SİAS\'in medial-inferiorunda, sartorius ile TFL arasında fasya lata katmanlarında LFKS çevresinde.', 'LA around the LFCN between sartorius and TFL in the fascia lata layers, inferomedial to the ASIS.') },
    ftb: { n: N('Femoral üçgen', 'Femoral triangle'), la: [[0.27, 0.31, -42, -14, 0.64, 0.79]], peel: 3, d: N('LA sartoriusun altında, femoral arterin lateralinde; safen sinir ve vastus medialise giden sinir.', 'LA beneath sartorius, lateral to the femoral artery; saphenous nerve and nerve to vastus medialis.') },
    pasc: { n: N('PASC', 'PASC'), la: [[0.3, 0.34, -30, -8, 0.62, 0.72], [0.3, 0.34, -32, -2, 0.73, 0.79], [0.3, 0.34, -18, 6, 1.0, 1.06]], peel: 1, d: N('Tek girişle üç kompartman: femoral arterin lateralinde intrakanaler, sartorius altında subsartoryal ve sartoriusun üstünde suprasartoryal (intermedier femoral kutanöz sinir).', 'Three compartments through one entry: intracanalar lateral to the femoral artery, subsartorial beneath sartorius and suprasartorial above sartorius (intermediate femoral cutaneous nerve).') },
    acb: { n: N('Adduktör kanal', 'Adductor canal'), la: [[0.15, 0.2, -76, -50, 0.62, 0.79]], peel: 3, d: N('LA sartorius altında, vastus medialis ile adduktör longus/magnus arasındaki kanalda femoral arterin çevresinde; safen sinir.', 'LA beneath sartorius around the femoral artery in the canal between vastus medialis and adductor longus/magnus; saphenous nerve.') },
    pop: { n: N('Popliteal siyatik', 'Popliteal sciatic'), la: [[0.11, 0.15, 158, 192, 0.42, 0.6]], peel: 3, d: N('LA siyatik sinirin tibial ve ortak peroneal dallara ayrıldığı yerde ortak paranöral kılıfın içinde.', 'LA inside the common paraneural sheath where the sciatic nerve divides into tibial and common peroneal nerves.') },
    ipack: { n: N('IPACK', 'IPACK'), la: [[0.035, 0.065, -172, -128, 0.38, 0.47]], peel: 4, d: N('LA popliteal arter ile femurun arka yüzü (diz arka kapsülü) arasında; ana sinir gövdeleri korunur.', 'LA between the popliteal artery and the posterior femur (posterior knee capsule); the main nerve trunks are spared.') },
    gnb: { n: N('Genikülar', 'Genicular'), la: [[0.055, 0.08, -102, -84, 0.36, 0.5], [0.055, 0.08, 84, 102, 0.36, 0.5], [-0.04, -0.025, -78, -56, 0.5, 0.64]], peel: 4, d: N('Periost düzeyinde üç nokta: süperomedial, süperolateral (femur metafizi) ve inferomedial (tibia).', 'Three points at the periosteum: superomedial, superolateral (femoral metaphysis) and inferomedial (tibia).') },
    saphen: { n: N('Safen (diz altı)', 'Saphenous (below knee)'), la: [[-0.07, -0.03, -88, -66, 1.02, 1.1]], peel: 0, d: N('LA tibianın medialinde büyük safen venin yanında, cilt altında safen sinir çevresinde.', 'LA beside the great saphenous vein medial to the tibia, around the saphenous nerve in the subcutaneous layer.') },
    ankle: { n: N('Ayak bileği', 'Ankle'), la: [[-0.35, -0.31, -150, -128, 0.45, 0.64], [-0.35, -0.31, 12, 26, 0.52, 0.66], [-0.35, -0.31, 58, 80, 1.02, 1.1], [-0.35, -0.31, 125, 145, 1.02, 1.1], [-0.35, -0.31, -64, -46, 1.02, 1.1]], peel: 0, d: N('Beş sinir: tibial (medial malleol arkası), derin peroneal (ön), yüzeyel peroneal, sural ve safen (cilt altı halka).', 'Five nerves: tibial (behind the medial malleolus), deep peroneal (anterior), and superficial peroneal, sural and saphenous (subcutaneous ring).') }
  },
  INFO: {
    rf: { org: N('SİAS altı (AİİS) ve asetabulum üstü', 'AIIS and supra-acetabular ilium'), ins: N('Kuadriseps tendonu → patella → tibial tüberkül', 'Quadriceps tendon → patella → tibial tuberosity'), inn: N('Femoral sinir (L2–L4)', 'Femoral nerve (L2–L4)'), act: N('Diz ekstansiyonu, kalça fleksiyonu', 'Knee extension, hip flexion') },
    vi: { org: N('Femur cisminin ön ve lateral yüzü', 'Anterior and lateral femoral shaft'), ins: N('Kuadriseps tendonu', 'Quadriceps tendon'), inn: N('Femoral sinir', 'Femoral nerve'), act: N('Diz ekstansiyonu', 'Knee extension') },
    vl: { org: N('Büyük trokanter, linea asperanın lateral dudağı', 'Greater trochanter, lateral lip of linea aspera'), ins: N('Kuadriseps tendonu, lateral patella', 'Quadriceps tendon, lateral patella'), inn: N('Femoral sinir', 'Femoral nerve'), act: N('Diz ekstansiyonu', 'Knee extension') },
    vm: { org: N('İntertrokanterik hat, linea asperanın medial dudağı', 'Intertrochanteric line, medial lip of linea aspera'), ins: N('Kuadriseps tendonu, medial patella', 'Quadriceps tendon, medial patella'), inn: N('Femoral sinir (vastus medialise giden dal)', 'Femoral nerve (nerve to vastus medialis)'), act: N('Diz ekstansiyonu, patellanın medial stabilizasyonu', 'Knee extension, medial patellar stabilisation'), blk: N('Vastus medialise giden sinir femoral üçgen bloğunda etkilenebilir; diz ön-medial kapsülüne de dal verir.', 'The nerve to vastus medialis may be blocked by a femoral triangle block; it also supplies the anteromedial knee capsule.') },
    sar: { org: N('SİAS', 'ASIS'), ins: N('Proksimal tibianın medial yüzü (pes anserinus)', 'Medial proximal tibia (pes anserinus)'), inn: N('Femoral sinir', 'Femoral nerve'), act: N('Kalça fleksiyon, abdüksiyon ve dış rotasyonu; diz fleksiyonu', 'Hip flexion, abduction and lateral rotation; knee flexion'), blk: N('Femoral üçgen, adduktör kanal ve PASC bloklarında ana USG işaretidir; altında femoral damarlar ve safen sinir yer alır.', 'The key ultrasound landmark for femoral triangle, adductor canal and PASC blocks; the femoral vessels and saphenous nerve lie beneath it.') },
    al: { org: N('Pubis cismi (pubik krista altı)', 'Body of pubis below the crest'), ins: N('Linea asperanın orta üçte biri', 'Middle third of linea aspera'), inn: N('Obturator sinir (ön dal)', 'Obturator nerve (anterior division)'), act: N('Kalça addüksiyonu', 'Hip adduction'), blk: N('Medial kenarının sartoriusla kesiştiği yer femoral üçgenin apeksidir (FTB/ACB sınırı).', 'Where its medial border crosses sartorius marks the apex of the femoral triangle (FTB/ACB boundary).') },
    abv: { org: N('Pubis cismi ve alt ramusu', 'Body and inferior ramus of pubis'), ins: N('Pektineal hat ve linea asperanın üst kısmı', 'Pectineal line and upper linea aspera'), inn: N('Obturator sinir', 'Obturator nerve'), act: N('Kalça addüksiyonu', 'Hip adduction') },
    am: { org: N('Pubis alt ramusu, iskium ramusu, iskial tüberozite', 'Inferior pubic ramus, ischial ramus, ischial tuberosity'), ins: N('Linea aspera, adduktör tüberkül', 'Linea aspera, adductor tubercle'), inn: N('Obturator sinir ve siyatik sinirin tibial kısmı', 'Obturator nerve and tibial part of the sciatic nerve'), act: N('Addüksiyon, kalça ekstansiyonu', 'Adduction, hip extension') },
    gr: { org: N('Pubis cismi ve alt ramusu', 'Body and inferior ramus of pubis'), ins: N('Proksimal tibia medial yüzü (pes anserinus)', 'Medial proximal tibia (pes anserinus)'), inn: N('Obturator sinir (ön dal)', 'Obturator nerve (anterior division)'), act: N('Addüksiyon, diz fleksiyonu', 'Adduction, knee flexion') },
    bf: { org: N('Uzun baş iskial tüberozite, kısa baş linea aspera', 'Long head ischial tuberosity, short head linea aspera'), ins: N('Fibula başı', 'Head of fibula'), inn: N('Tibial (uzun baş) ve ortak peroneal (kısa baş) sinir', 'Tibial (long head) and common peroneal (short head) nerves'), act: N('Diz fleksiyonu, kalça ekstansiyonu', 'Knee flexion, hip extension'), blk: N('Popliteal blokta siyatik sinir biseps femoris ile semitendinozus/semimembranozus arasında aranır; ortak peroneal sinir biseps tendonunu izler.', 'In the popliteal block the sciatic nerve is sought between biceps femoris and semitendinosus/semimembranosus; the common peroneal nerve follows the biceps tendon.') },
    st: { org: N('İskial tüberozite', 'Ischial tuberosity'), ins: N('Proksimal tibia medial yüzü (pes anserinus)', 'Medial proximal tibia (pes anserinus)'), inn: N('Tibial sinir', 'Tibial nerve'), act: N('Diz fleksiyonu, kalça ekstansiyonu', 'Knee flexion, hip extension') },
    smb: { org: N('İskial tüberozite', 'Ischial tuberosity'), ins: N('Medial tibial kondilin arka yüzü', 'Posterior medial tibial condyle'), inn: N('Tibial sinir', 'Tibial nerve'), act: N('Diz fleksiyonu, kalça ekstansiyonu', 'Knee flexion, hip extension') },
    ip: { org: N('Lomber vertebralar (psoas), iliak fossa (iliakus)', 'Lumbar vertebrae (psoas), iliac fossa (iliacus)'), ins: N('Küçük trokanter', 'Lesser trochanter'), inn: N('L1–L3 ön dalları, femoral sinir', 'L1–L3 ventral rami, femoral nerve'), act: N('Kalça fleksiyonu', 'Hip flexion'), blk: N('Fasya iliaka bu kasın ön yüzünü örter; femoral sinir fasyanın altında kasın üzerindedir.', 'The fascia iliaca covers its anterior surface; the femoral nerve lies on the muscle beneath the fascia.') },
    pe: { org: N('Pubisin pektineal hattı', 'Pectineal line of pubis'), ins: N('Femurun pektineal hattı', 'Pectineal line of femur'), inn: N('Femoral (± obturator) sinir', 'Femoral (± obturator) nerve'), act: N('Addüksiyon ve kalça fleksiyonu', 'Adduction and hip flexion') },
    tfl: { org: N('SİAS ve iliak krista ön kısmı', 'ASIS and anterior iliac crest'), ins: N('İliotibial bant', 'Iliotibial tract'), inn: N('Süperior gluteal sinir', 'Superior gluteal nerve'), act: N('Kalça abdüksiyon ve iç rotasyonu', 'Hip abduction and medial rotation') },
    ta: { org: N('Lateral tibial kondil ve tibia lateral yüzü', 'Lateral tibial condyle and lateral tibial shaft'), ins: N('Medial kuneiform, 1. metatars tabanı', 'Medial cuneiform, base of 1st metatarsal'), inn: N('Derin peroneal sinir', 'Deep peroneal nerve'), act: N('Dorsifleksiyon, inversiyon', 'Dorsiflexion, inversion') },
    edl: { org: N('Lateral tibial kondil, fibula', 'Lateral tibial condyle, fibula'), ins: N('2.–5. parmaklar', 'Toes 2–5'), inn: N('Derin peroneal sinir', 'Deep peroneal nerve'), act: N('Parmak ekstansiyonu, dorsifleksiyon', 'Toe extension, dorsiflexion') },
    per: { org: N('Fibulanın lateral yüzü', 'Lateral fibula'), ins: N('1. metatars/medial kuneiform (longus), 5. metatars (brevis)', '1st metatarsal/medial cuneiform (longus), 5th metatarsal (brevis)'), inn: N('Yüzeyel peroneal sinir', 'Superficial peroneal nerve'), act: N('Eversiyon, plantar fleksiyon', 'Eversion, plantar flexion') },
    gasm: { org: N('Medial femoral kondil', 'Medial femoral condyle'), ins: N('Aşil tendonu ile kalkaneus', 'Calcaneus via the Achilles tendon'), inn: N('Tibial sinir', 'Tibial nerve'), act: N('Plantar fleksiyon, diz fleksiyonu', 'Plantar flexion, knee flexion') },
    gasl: { org: N('Lateral femoral kondil', 'Lateral femoral condyle'), ins: N('Aşil tendonu ile kalkaneus', 'Calcaneus via the Achilles tendon'), inn: N('Tibial sinir', 'Tibial nerve'), act: N('Plantar fleksiyon, diz fleksiyonu', 'Plantar flexion, knee flexion') },
    sol: { org: N('Fibula başı arkası, tibianın soleal hattı', 'Posterior fibular head, soleal line of tibia'), ins: N('Aşil tendonu ile kalkaneus', 'Calcaneus via the Achilles tendon'), inn: N('Tibial sinir', 'Tibial nerve'), act: N('Plantar fleksiyon', 'Plantar flexion') },
    dp: { org: N('Tibia ve fibulanın arka yüzü, interosseöz membran', 'Posterior tibia and fibula, interosseous membrane'), ins: N('Navikular ve parmakların distal falanksları', 'Navicular and distal phalanges of the toes'), inn: N('Tibial sinir', 'Tibial nerve'), act: N('İnversiyon, parmak fleksiyonu, plantar fleksiyon', 'Inversion, toe flexion, plantar flexion') },
    fem: { d: N('Diz bloklarında femur metafiz–epifiz bileşkesi genikülar hedeflerin kemik işaretidir; IPACK\'te LA femurun arka yüzü ile popliteal arter arasına verilir.', 'At the knee the femoral metaphysis–epiphysis junction is the bony landmark for genicular targets; in IPACK LA is placed between the posterior femur and the popliteal artery.') },
    pat: { d: N('Diz ön kapsülünün innervasyonu kadranlara göre farklı sinirlerden gelir (femoral dallar, safen infrapatellar dal, genikülar sinirler).', 'Anterior knee capsule innervation differs by quadrant (femoral branches, infrapatellar branch of the saphenous nerve, genicular nerves).') },
    tib: { d: N('Tibianın medial yüzü cilt altındadır; diz altı safen blokta büyük safen ven ve safen sinir bu yüzün yanında aranır.', 'The medial tibial surface is subcutaneous; for the below-knee saphenous block the great saphenous vein and saphenous nerve are sought beside it.') },
    fib: { d: N('Ortak peroneal sinir fibula boynunu sararak derin ve yüzeyel dallara ayrılır.', 'The common peroneal nerve winds around the fibular neck and divides into deep and superficial branches.') },
    fn: { d: N('L2–L4. İnguinal ligamanın altında fasya iliakanın derininde, iliopsoasın üzerinde, femoral arterin lateralindedir; kısa mesafede kas ve deri dallarına ayrılır. Motor: kuadriseps, sartorius. Duyu: uyluk önü, safen sinirle bacağın medial yüzü.', 'L2–L4. Below the inguinal ligament it lies deep to the fascia iliaca, on iliopsoas, lateral to the femoral artery, and soon divides into muscular and cutaneous branches. Motor: quadriceps, sartorius. Sensory: anterior thigh and, via the saphenous nerve, the medial leg.') },
    saph: { d: N('Femoral sinirin saf duyu dalı. Femoral üçgen ve adduktör kanalda arterin lateralinde/önünde ilerler, dizin medialinde sartorius ile grasilis arasından yüzeyelleşir ve büyük safen venle bacağın medialinden ayak bileğine iner. İnfrapatellar dalı diz ön-alt kısmını innerve eder.', 'Purely sensory branch of the femoral nerve. It runs lateral/anterior to the artery in the femoral triangle and adductor canal, becomes superficial between sartorius and gracilis at the medial knee and descends with the great saphenous vein to the ankle. Its infrapatellar branch supplies the anteroinferior knee.') },
    nvm: { d: N('Femoral sinirin motor dalı; vastus medialisi ve diz ön-medial kapsülünü innerve eder. Femoral üçgen içinde safen sinirin lateralindedir.', 'Motor branch of the femoral nerve to vastus medialis and the anteromedial knee capsule; it lies lateral to the saphenous nerve within the femoral triangle.') },
    lfcn: { d: N('L2–L3. SİAS\'in medialinden inguinal ligamanın altından geçer, sartorius ile TFL arasındaki fasya lata katmanlarında uyluğun lateraline iner. Saf duyu: uyluk lateral yüzü.', 'L2–L3. It passes beneath the inguinal ligament medial to the ASIS and descends in the fascia lata layers between sartorius and TFL to the lateral thigh. Purely sensory: lateral thigh.') },
    ifcn: { d: N('Femoral sinirin ön kutanöz dalı; sartoriusun superolateralinde fasya lata katlantısında ilerler, uyluk önünü ve TKA kesisinin üst üçte birini innerve eder (PASC\'nin suprasartoryal hedefi).', 'Anterior cutaneous branch of the femoral nerve; it runs superolateral to sartorius in a duplicature of the fascia lata and supplies the anterior thigh and the upper third of the TKA incision (suprasartorial target of PASC).') },
    oba: { d: N('Adduktör longus ile brevis arasında; adduktörlere ve uyluk medialinde değişken bir deri alanına dal verir.', 'Between adductor longus and brevis; supplies the adductors and a variable skin area on the medial thigh.') },
    obp: { d: N('Adduktör brevis ile magnus arasında; diz arka kapsülüne artiküler dal verir (IPACK ile kapsanabilir).', 'Between adductor brevis and magnus; gives an articular branch to the posterior knee capsule (may be covered by IPACK).') },
    sci: { d: N('L4–S3. Uyluğun arkasında biseps femoris ile semitendinozus/semimembranozus arasında iner; popliteal fossanın üstünde tibial ve ortak peroneal sinirlere ayrılır. Diz altı bacağın büyük kısmı ve ayak (medial bacak hariç).', 'L4–S3. It descends in the posterior thigh between biceps femoris and semitendinosus/semimembranosus and divides above the popliteal fossa into the tibial and common peroneal nerves. Supplies most of the leg below the knee and the foot (except the medial leg).') },
    tibn: { d: N('Popliteal fossada damarların yüzeyelindedir; soleus altından medial malleol arkasına iner. Plantar fleksörler, ayak tabanı.', 'Superficial to the vessels in the popliteal fossa; it passes beneath soleus to behind the medial malleolus. Plantar flexors, sole of the foot.') },
    cpn: { d: N('Biseps femoris tendonunu izleyerek fibula boynunu sarar; derin ve yüzeyel peroneal dallara ayrılır.', 'Follows the biceps femoris tendon and winds around the fibular neck, dividing into deep and superficial peroneal nerves.') },
    spn: { d: N('Lateral kompartmanda iner, bacağın distal üçte birinde fasyayı deler; ayak sırtı derisi.', 'Descends in the lateral compartment and pierces the fascia in the distal third of the leg; skin of the dorsum of the foot.') },
    dpn: { d: N('Ön kompartmanda anterior tibial arterle iner; ayak bileğinde arterin lateralinde. 1.–2. parmak arası deri, ayak bileği dorsifleksörleri.', 'Descends with the anterior tibial artery in the anterior compartment; lateral to the artery at the ankle. First web space skin, dorsiflexors.') },
    sur: { d: N('Bacak arkasında cilt altında, lateral malleol arkasına iner; ayağın lateral kenarı.', 'Subcutaneous on the back of the leg, passing behind the lateral malleolus; lateral border of the foot.') },
    smg: { d: N('Adduktör tüberkül çevresinde femur metafizine komşu; süperomedial genikülar arterle birlikte. Genikülar blok hedefi.', 'Adjacent to the femoral metaphysis near the adductor tubercle, with the superomedial genicular artery. Genicular block target.') },
    slg: { d: N('Lateral femur metafizinde süperolateral genikülar arterle birlikte. Genikülar blok hedefi.', 'On the lateral femoral metaphysis with the superolateral genicular artery. Genicular block target.') },
    img: { d: N('Tibianın medial metafizinde, medial kollateral ligamanın derininde. Genikülar blok hedefi.', 'On the medial tibial metaphysis deep to the medial collateral ligament. Genicular block target.') },
    fa: { d: N('Femoral üçgende sartorius altında, adduktör kanaldan geçip adduktör hiatusta popliteal arter olur; dizde femurun arka yüzüne komşudur.', 'Beneath sartorius in the femoral triangle, through the adductor canal, becoming the popliteal artery at the adductor hiatus; at the knee it lies on the posterior femur.') },
    fv: { d: N('Femoral üçgende arterin medialinde; popliteal fossada arterin yüzeyelinde.', 'Medial to the artery in the femoral triangle; superficial to the artery in the popliteal fossa.') },
    ata: { d: N('Ön kompartmanda derin peroneal sinirle birlikte iner (dorsalis pedis olarak devam eder).', 'Descends with the deep peroneal nerve in the anterior compartment (continues as dorsalis pedis).') },
    pta: { d: N('Medial malleolün arkasında tibial sinirin önünde; ayak bileği bloğunda tibial sinirin işaretidir.', 'Behind the medial malleolus, anterior to the tibial nerve; the landmark for the tibial nerve in the ankle block.') },
    gsv: { d: N('Cilt altında medial malleol önünden uyluk medialine çıkar; diz altı safen blokta safen sinirin işaretidir.', 'Subcutaneous, rising from in front of the medial malleolus to the medial thigh; the landmark for the saphenous nerve in the below-knee block.') }
  }
};

/* ======================= ÜST EKSTREMİTE ======================= */
var ARM = {
  title: N('3B atlas: üst ekstremite (aksilla, kol, önkol)', '3D atlas: upper limb (axilla, arm, forearm)'),
  y: [-0.26, 0.3], fat: 0.005, fas: 0.0055, env: 0.007,
  R: [[-0.26, 0.024], [-0.2, 0.027], [-0.1, 0.034], [-0.03, 0.038], [0, 0.038], [0.05, 0.037], [0.15, 0.042], [0.25, 0.046], [0.3, 0.05]],
  M: [
    { k: 'bic', g: 'sm', n: N('Biseps brakii', 'Biceps brachii'), ab: 'Bic', kf: [[0.03, 5, 16, 0.6, 0.9], [0.12, 0, 34, 0.5, 1], [0.2, -5, 32, 0.5, 1], [0.25, -5, 28, 0.48, 0.75], [0.29, -5, 24, 0.48, 0.65]] },
    { k: 'brl', g: 'dm', n: N('Brakialis', 'Brachialis'), ab: 'Br', kf: [[0.0, 5, 40, 0.38, 0.58], [0.08, 5, 52, 0.3, 0.5], [0.16, 25, 32, 0.3, 0.48], [0.2, 40, 18, 0.32, 0.46]] },
    { k: 'cb', g: 'dm', n: N('Korakobrakialis', 'Coracobrachialis'), ab: 'CB', kf: [[0.15, -45, 8, 0.32, 0.48], [0.29, -45, 12, 0.3, 0.5]] },
    { k: 'tri', g: 'sm', n: N('Triseps brakii', 'Triceps brachii'), ab: 'Tri', kf: [[0.0, 180, 40, 0.45, 0.95], [0.08, 180, 62, 0.32, 1], [0.2, 180, 64, 0.32, 1], [0.29, 175, 55, 0.35, 1]] },
    { k: 'del', g: 'sm', n: N('Deltoid', 'Deltoid'), ab: 'Del', kf: [[0.17, 70, 22, 0.72, 1], [0.24, 60, 55, 0.66, 1], [0.3, 40, 80, 0.66, 1]] },
    { k: 'brd', g: 'sm', n: N('Brakioradialis', 'Brachioradialis'), ab: 'BrR', kf: [[-0.12, 80, 11, 0.6, 0.95], [-0.02, 72, 18, 0.58, 1], [0.06, 62, 14, 0.58, 0.95], [0.1, 58, 9, 0.6, 0.85]] },
    { k: 'fs', g: 'sm', n: N('Yüzeyel fleksörler (FCR, PL, FDS, FCU)', 'Superficial flexors (FCR, PL, FDS, FCU)'), ab: 'FS', kf: [[-0.24, -25, 38, 0.55, 1], [-0.12, -40, 52, 0.52, 1], [-0.02, -45, 45, 0.56, 1]] },
    { k: 'fd', g: 'dm', n: N('Derin fleksörler (FDP, FPL)', 'Deep flexors (FDP, FPL)'), ab: 'FD', kf: [[-0.24, -30, 35, 0.25, 0.48], [-0.12, -45, 42, 0.25, 0.48], [-0.02, -55, 30, 0.3, 0.52]] },
    { k: 'ext', g: 'sm', n: N('Ekstansörler', 'Extensors'), ab: 'Ext', kf: [[-0.24, 135, 38, 0.4, 1], [-0.12, 140, 44, 0.4, 1], [-0.02, 130, 38, 0.45, 1]] }
  ],
  B: [
    { k: 'hum', n: N('Humerus', 'Humerus'), kf: [[-0.005, 0, 0.05, 0.016], [0.02, 0, 0.05, 0.019], [0.05, 0, 0.05, 0.012], [0.15, 0, 0.05, 0.011], [0.26, 10, 0.05, 0.012], [0.3, 15, 0.1, 0.013]] },
    { k: 'rad', n: N('Radius', 'Radius'), kf: [[-0.26, 80, 0.42, 0.009], [-0.12, 90, 0.36, 0.0065], [-0.02, 82, 0.36, 0.008]] },
    { k: 'uln', n: N('Ulna', 'Ulna'), kf: [[-0.26, -130, 0.45, 0.006], [-0.12, -140, 0.36, 0.008], [-0.02, -152, 0.36, 0.011]] }
  ],
  NV: [
    { k: 'med', c: 'n', n: N('Median sinir', 'Median nerve'), kf: [[0.29, -58, 0.62, 0.0025], [0.2, -60, 0.62, 0.0025], [0.1, -45, 0.58, 0.0024], [0.02, -25, 0.56, 0.0024], [-0.04, -15, 0.5, 0.0023], [-0.15, -10, 0.5, 0.0022], [-0.25, 0, 0.6, 0.002]] },
    { k: 'uln_n', c: 'n', n: N('Ulnar sinir', 'Ulnar nerve'), kf: [[0.29, -98, 0.62, 0.0024], [0.2, -110, 0.68, 0.0023], [0.1, -125, 0.88, 0.0022], [0.02, -150, 0.86, 0.0022], [-0.04, -120, 0.55, 0.002], [-0.15, -85, 0.5, 0.002], [-0.25, -60, 0.62, 0.0018]] },
    { k: 'radn', c: 'n', n: N('Radyal sinir', 'Radial nerve'), kf: [[0.29, -112, 0.5, 0.0026], [0.22, -150, 0.36, 0.0025], [0.15, -180, 0.33, 0.0025], [0.09, -240, 0.42, 0.0025], [0.04, -288, 0.52, 0.0024], [-0.01, -288, 0.52, 0.0022]] },
    { k: 'srn', c: 'n', n: N('Radyal sinir yüzeyel dalı', 'Superficial radial nerve'), kf: [[-0.01, 72, 0.52, 0.0018], [-0.12, 76, 0.55, 0.0018], [-0.2, 84, 0.92, 0.0016], [-0.25, 84, 1.08, 0.0015]] },
    { k: 'pin', c: 'n', n: N('Posterior interosseöz sinir', 'Posterior interosseous nerve'), kf: [[-0.01, 75, 0.5, 0.0018], [-0.05, 100, 0.48, 0.0016], [-0.12, 125, 0.42, 0.0014]] },
    { k: 'mcn', c: 'n', n: N('Muskulokutanöz sinir', 'Musculocutaneous nerve'), kf: [[0.29, -40, 0.55, 0.0018], [0.22, -44, 0.42, 0.0018], [0.14, 0, 0.5, 0.0017], [0.06, 20, 0.58, 0.0016], [0.0, 35, 0.95, 0.0014], [-0.1, 50, 1.08, 0.0012]] },
    { k: 'ba', c: 'a', n: N('Aksiller / brakiyal arter', 'Axillary / brachial artery'), kf: [[0.3, -80, 0.56, 0.004], [0.2, -70, 0.56, 0.0037], [0.1, -45, 0.52, 0.0035], [0.02, -15, 0.5, 0.0033], [-0.02, 0, 0.48, 0.003]] },
    { k: 'raa', c: 'a', n: N('Radyal arter', 'Radial artery'), kf: [[-0.02, 5, 0.48, 0.0024], [-0.1, 35, 0.58, 0.0022], [-0.25, 42, 0.82, 0.002]] },
    { k: 'ula', c: 'a', n: N('Ulnar arter', 'Ulnar artery'), kf: [[-0.02, -5, 0.45, 0.0024], [-0.08, -50, 0.42, 0.0022], [-0.15, -72, 0.48, 0.0022], [-0.25, -52, 0.62, 0.002]] },
    { k: 'axv', c: 'v', n: N('Aksiller / bazilik ven', 'Axillary / basilic vein'), kf: [[0.3, -96, 0.6, 0.005], [0.22, -94, 0.6, 0.004], [0.16, -100, 0.85, 0.003], [0.08, -95, 1.08, 0.0026], [-0.05, -85, 1.08, 0.0024], [-0.2, -62, 1.08, 0.002]] },
    { k: 'cev', c: 'v', n: N('Sefalik ven', 'Cephalic vein'), kf: [[0.27, 35, 1.08, 0.0025], [0.0, 50, 1.08, 0.0022], [-0.25, 62, 1.08, 0.0018]] }
  ],
  LAB: ['bic', 'tri', 'del', 'brd', 'fs', 'ext', 'med', 'uln_n', 'radn', 'mcn', 'ba', 'hum'],
  LEV: [[0.27, N('Aksilla (aksiller blok)', 'Axilla (axillary block)')], [0.17, N('Kol ortası–üst (kolda seçici bloklar)', 'Mid–upper arm (selective arm blocks)')], [0.04, N('Dirsek üstü', 'Above the elbow')], [-0.12, N('Önkol ortası (önkol blokları)', 'Mid-forearm (forearm blocks)')], [-0.24, N('Bilek üstü', 'Above the wrist')]],
  BL: {
    axb: { n: N('Aksiller', 'Axillary'), la: [[0.25, 0.29, -112, -46, 0.44, 0.7], [0.25, 0.29, -50, -38, 0.36, 0.5]], peel: 3, d: N('LA aksiller arterin çevresinde median, ulnar ve radyal sinirleri sarar; muskulokutanöz sinir korakobrakialis içinde ayrıca bloke edilir.', 'LA surrounds the median, ulnar and radial nerves around the axillary artery; the musculocutaneous nerve is blocked separately within coracobrachialis.') },
    uas: { n: N('Kolda seçici', 'Selective (arm)'), la: [[0.15, 0.19, -66, -48, 0.52, 0.68], [0.15, 0.19, -126, -104, 0.6, 0.78], [0.15, 0.19, 160, 200, 0.28, 0.42]], peel: 3, d: N('Kol orta–üst 1/3\'ünde: median (brakiyal arter yanında), ulnar (medialde) ve radyal sinir (humerusun arkasında, spiral olukta) ayrı ayrı.', 'At the mid–upper arm: median (beside the brachial artery), ulnar (medial) and radial nerve (behind the humerus, in the spiral groove) separately.') },
    fam: { n: N('Önkol ortası', 'Mid-forearm'), la: [[-0.14, -0.1, -18, -2, 0.42, 0.58], [-0.14, -0.1, -94, -76, 0.42, 0.58], [-0.14, -0.1, 68, 84, 0.48, 0.62]], peel: 3, d: N('Median (FDS ile FDP arasında), ulnar (ulnar arter yanında) ve radyal sinir yüzeyel dalı (radyal arter lateralinde, brakioradialis altında).', 'Median (between FDS and FDP), ulnar (beside the ulnar artery) and superficial radial nerve (lateral to the radial artery, under brachioradialis).') }
  },
  INFO: {
    bic: { org: N('Kısa baş korakoid, uzun baş supraglenoid tüberkül', 'Short head coracoid, long head supraglenoid tubercle'), ins: N('Radial tüberozite ve bisipital aponevroz', 'Radial tuberosity and bicipital aponeurosis'), inn: N('Muskulokutanöz sinir (C5–C6)', 'Musculocutaneous nerve (C5–C6)'), act: N('Dirsek fleksiyonu, supinasyon', 'Elbow flexion, supination') },
    brl: { org: N('Humerusun distal ön yüzü', 'Distal anterior humerus'), ins: N('Koronoid çıkıntı, ulnar tüberozite', 'Coronoid process, ulnar tuberosity'), inn: N('Muskulokutanöz (± radyal) sinir', 'Musculocutaneous (± radial) nerve'), act: N('Dirsek fleksiyonu', 'Elbow flexion') },
    cb: { org: N('Korakoid çıkıntı', 'Coracoid process'), ins: N('Humerus ortası medial yüzü', 'Medial mid-humerus'), inn: N('Muskulokutanöz sinir (C5–C7)', 'Musculocutaneous nerve (C5–C7)'), act: N('Kol fleksiyon ve addüksiyonu', 'Arm flexion and adduction'), blk: N('Aksiller blokta muskulokutanöz sinir çoğu zaman bu kasın içinde veya biseps ile arasında görülür ve ayrıca bloke edilir.', 'In the axillary block the musculocutaneous nerve is usually seen within this muscle or between it and biceps and is blocked separately.') },
    tri: { org: N('Uzun baş infraglenoid tüberkül, lateral ve medial baş humerus arkası', 'Long head infraglenoid tubercle, lateral and medial heads posterior humerus'), ins: N('Olekranon', 'Olecranon'), inn: N('Radyal sinir (C6–C8)', 'Radial nerve (C6–C8)'), act: N('Dirsek ekstansiyonu', 'Elbow extension') },
    del: { org: N('Klavikula lateral 1/3, akromiyon, spina skapula', 'Lateral clavicle, acromion, scapular spine'), ins: N('Deltoid tüberozite', 'Deltoid tuberosity'), inn: N('Aksiller sinir (C5–C6)', 'Axillary nerve (C5–C6)'), act: N('Kol abdüksiyonu', 'Arm abduction') },
    brd: { org: N('Humerus lateral suprakondiler kenarı', 'Lateral supracondylar ridge of humerus'), ins: N('Radius stiloid çıkıntısı', 'Radial styloid'), inn: N('Radyal sinir', 'Radial nerve'), act: N('Yarı pronasyonda dirsek fleksiyonu', 'Elbow flexion in mid-pronation'), blk: N('Önkolda radyal sinirin yüzeyel dalı bu kasın altında, radyal arterin lateralinde ilerler.', 'In the forearm the superficial radial nerve runs beneath this muscle, lateral to the radial artery.') },
    fs: { org: N('Medial epikondil (ortak fleksör orijin)', 'Medial epicondyle (common flexor origin)'), ins: N('El bileği ve parmaklar', 'Wrist and fingers'), inn: N('Median sinir (FCU: ulnar)', 'Median nerve (FCU: ulnar)'), act: N('El bileği ve parmak fleksiyonu', 'Wrist and finger flexion') },
    fd: { org: N('Ulna, radius ve interosseöz membran', 'Ulna, radius and interosseous membrane'), ins: N('Distal falankslar', 'Distal phalanges'), inn: N('Median (anterior interosseöz) ve ulnar sinir', 'Median (anterior interosseous) and ulnar nerves'), act: N('Parmak fleksiyonu', 'Finger flexion') },
    ext: { org: N('Lateral epikondil (ortak ekstansör orijin)', 'Lateral epicondyle (common extensor origin)'), ins: N('El bileği ve parmaklar', 'Wrist and fingers'), inn: N('Radyal sinir (posterior interosseöz)', 'Radial nerve (posterior interosseous)'), act: N('El bileği ve parmak ekstansiyonu', 'Wrist and finger extension') },
    hum: { d: N('Kol ortasında radyal sinir humerusun arkasında spiral olukta seyreder; kırık ve enjeksiyonda risk alanıdır.', 'At mid-arm the radial nerve runs in the spiral groove behind the humerus; a risk area in fractures and injections.') },
    rad: { d: N('Önkolun lateral kemiği; radyal arter ve radyal sinirin yüzeyel dalı lateral kenarı boyunca iner.', 'Lateral forearm bone; the radial artery and superficial radial nerve descend along its lateral side.') },
    uln: { d: N('Önkolun medial kemiği; ulnar sinir dirsekte medial epikondilin arkasından geçer.', 'Medial forearm bone; the ulnar nerve passes behind the medial epicondyle at the elbow.') },
    med: { d: N('C5–T1. Aksillada arterin anterolateralinde, kolda brakiyal arterle iner; önkolda FDS ile FDP arasındadır. Duyu: elin radyal palmar yüzü; motor: önkol fleksörlerinin çoğu, tenar kaslar.', 'C5–T1. Anterolateral to the artery in the axilla, descending with the brachial artery; in the forearm between FDS and FDP. Sensory: radial palmar hand; motor: most forearm flexors, thenar muscles.') },
    uln_n: { d: N('C8–T1. Aksillada arterin medialinde, kolda medialde triseps medial başı üzerinde, dirsekte medial epikondil arkasında; önkolda ulnar arterle FCU altında. Duyu: elin ulnar kenarı.', 'C8–T1. Medial to the artery in the axilla, on the medial head of triceps in the arm, behind the medial epicondyle at the elbow; under FCU with the ulnar artery in the forearm. Sensory: ulnar border of the hand.') },
    radn: { d: N('C5–T1. Aksillada arterin arkasında, kolda humerusun arkasında spiral olukta, dirsek önünde brakialis ile brakioradialis arasında yüzeyel ve derin (PIN) dallara ayrılır. Motor: ekstansörler.', 'C5–T1. Posterior to the artery in the axilla, in the spiral groove behind the humerus, and between brachialis and brachioradialis in front of the elbow, where it divides into superficial and deep (PIN) branches. Motor: extensors.') },
    srn: { d: N('Saf duyu dalı; önkolda brakioradialis altında radyal arterin lateralinde, distal üçte birde cilt altına çıkar. Elin radyal dorsal yüzü.', 'Purely sensory; under brachioradialis lateral to the radial artery in the forearm, becoming subcutaneous in the distal third. Radial dorsum of the hand.') },
    pin: { d: N('Radyal sinirin derin motor dalı; supinatoru delerek ekstansörlere gider.', 'Deep motor branch of the radial nerve; pierces supinator to reach the extensors.') },
    mcn: { d: N('C5–C7. Korakobrakialisi deler, biseps ile brakialis arasında iner; dirsekte lateral antebrakiyal kutanöz sinir olarak önkol lateraline duyu verir.', 'C5–C7. Pierces coracobrachialis and descends between biceps and brachialis; at the elbow it continues as the lateral antebrachial cutaneous nerve to the lateral forearm.') },
    ba: { d: N('Aksiller arter teres majörün alt kenarında brakiyal arter olur; aksiller blokta sinirler arterin çevresinde aranır.', 'The axillary artery becomes the brachial artery at the lower border of teres major; in the axillary block the nerves are sought around the artery.') },
    raa: { d: N('Önkolun lateralinde; radyal sinir yüzeyel dalı lateralindedir.', 'Lateral forearm; the superficial radial nerve lies lateral to it.') },
    ula: { d: N('Önkolun medialinde ulnar sinirin lateralinde, FCU altında.', 'Medial forearm, lateral to the ulnar nerve, under FCU.') },
    axv: { d: N('Aksillada arterin medialinde; probun basısıyla kolayca kapanır.', 'Medial to the artery in the axilla; easily compressed by the probe.') },
    cev: { d: N('Cilt altında kolun lateralinde, deltopektoral oluğa çıkar.', 'Subcutaneous on the lateral arm, rising to the deltopectoral groove.') }
  }
};

var REG = { leg: LEG, arm: ARM };
/* anahtar kesitler y'ye göre artan sırada olmalı */
[LEG, ARM].forEach(function (D) { D.M.concat(D.B, D.NV).forEach(function (o) { o.kf.sort(function (a, b) { return a[0] - b[0]; }); }); });
var COL = { sm: 0xb4473f, dm: 0x93362f, bone: 0xf2ead8, n: 0xf1c40f, a: 0xc0392b, v: 0x3867c8, skin: 0xe7c3a6, fat: 0xf0cf7a, fas: 0xf4f4f0, la: 0x3fd07a };
var HEX = function (c) { return '#' + ('00000' + c.toString(16)).slice(-6); };

var CSSA = '.atl-ch{display:flex;flex-wrap:wrap;gap:6px}.atl-ch button{min-height:44px}.atl-row{display:flex;align-items:center;gap:8px;width:100%;flex-wrap:wrap}.atl-row label{font-size:14px}.atl-row input[type=range]{flex:1;min-width:140px;height:44px}' +
  '.atl-sec svg{width:100%;height:auto;background:#10181c;border-radius:10px}.atl-sec text{font:12px system-ui,sans-serif;fill:#eef3f5}.atl-tbl{width:100%;border-collapse:collapse;margin:4px 0 8px}.atl-tbl th{text-align:left;color:#9fe0ea;font-weight:600;padding:4px 8px 4px 0;vertical-align:top;width:32%}.atl-tbl td{padding:4px 0}' +
  '.atl-note{font-size:13px;color:#a9b8bf}.atl-leg{columns:2;font-size:13px;color:#cfdbe0;margin:6px 0;padding-left:18px}';

/* ---------- yardımcılar ---------- */
function lerpKF(kf, y, n) { /* n: alan sayısı (kf[i][1..n]) */
  if (y <= kf[0][0]) return kf[0].slice(1); if (y >= kf[kf.length - 1][0]) return kf[kf.length - 1].slice(1);
  for (var i = 0; i < kf.length - 1; i++) if (y >= kf[i][0] && y <= kf[i + 1][0]) { var u = (y - kf[i][0]) / (kf[i + 1][0] - kf[i][0] || 1); return kf[i].slice(1).map(function (a, j) { return a + (kf[i + 1][j + 1] - a) * u; }); }
}
function inKF(kf, y) { return y >= kf[0][0] - 1e-6 && y <= kf[kf.length - 1][0] + 1e-6; }
function Rof(D, y) { return lerpKF(D.R, y)[0]; }
function Mof(D, y) { return Rof(D, y) - D.env; }
function P3(y, th, r) { var a = th * Math.PI / 180; return V(r * Math.sin(a), y, r * Math.cos(a)); }
function ys(kf, step) { var out = []; for (var i = 0; i < kf.length - 1; i++) { var n = Math.max(1, Math.ceil((kf[i + 1][0] - kf[i][0]) / step)); for (var j = 0; j < n; j++) out.push(kf[i][0] + (kf[i + 1][0] - kf[i][0]) * j / n); } out.push(kf[kf.length - 1][0]); return out; }

/* ızgara yüzeylerden tek geometri */
function GeoB() { this.p = []; this.i = []; }
GeoB.prototype.grid = function (rows) { var b = this.p.length / 3, nc = rows[0].length; rows.forEach(function (r) { r.forEach(function (v) { this.p.push(v.x, v.y, v.z); }, this); }, this);
  for (var a = 0; a < rows.length - 1; a++) for (var c = 0; c < nc - 1; c++) { var q = b + a * nc + c; this.i.push(q, q + nc, q + 1, q + 1, q + nc, q + nc + 1); } };
GeoB.prototype.geo = function () { var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setIndex(this.i); g.computeVertexNormals(); return g; };

/* halka dilimi (kas, fasya, yağ, deri): kf [y, θc, w, r0, r1] (r oranları kas zarfına göre veya abs fonksiyonu) */
function sectorGeo(D, kf, absR) {
  var G = new GeoB(), Y = ys(kf, 0.012), full = false;
  var secs = Y.map(function (y) { var s = lerpKF(kf, y), M = Mof(D, y), r0 = absR ? absR(y)[0] : s[2] * M, r1 = absR ? absR(y)[1] : s[3] * M; if (s[1] >= 179.9) full = true; return { y: y, c: s[0], w: Math.min(180, s[1]), r0: r0, r1: r1 }; });
  var nA = Math.max(4, Math.ceil(secs.reduce(function (m, s) { return Math.max(m, s.w); }, 0) / 4));
  function arc(s, r) { var o = []; for (var a = 0; a <= nA; a++) o.push(P3(s.y, s.c - s.w + 2 * s.w * a / nA, r)); return o; }
  G.grid(secs.map(function (s) { return arc(s, s.r1); }));
  G.grid(secs.map(function (s) { return arc(s, s.r0); }));
  if (!full) { G.grid(secs.map(function (s) { return [P3(s.y, s.c - s.w, s.r0), P3(s.y, s.c - s.w, s.r1)]; })); G.grid(secs.map(function (s) { return [P3(s.y, s.c + s.w, s.r0), P3(s.y, s.c + s.w, s.r1)]; })); }
  [secs[0], secs[secs.length - 1]].forEach(function (s) { G.grid([arc(s, s.r0), arc(s, s.r1)]); });
  return G.geo();
}
/* çubuk (kemik): kesit çemberi */
function rodGeo(D, kf) {
  var G = new GeoB(), Y = ys(kf, 0.01), n = 20;
  var rows = Y.map(function (y) { var s = lerpKF(kf, y), c = P3(y, s[0], s[1] * Mof(D, y)), o = []; for (var a = 0; a <= n; a++) { var t2 = a / n * Math.PI * 2; o.push(V(c.x + s[2] * Math.cos(t2), y, c.z + s[2] * Math.sin(t2))); } return o; });
  G.grid(rows); [rows[0], rows[rows.length - 1]].forEach(function (r) { var c = r.reduce(function (m, v) { return m.add(v); }, V(0, 0, 0)).multiplyScalar(1 / r.length); G.grid([r, r.map(function () { return c; })]); });
  return G.geo();
}
function nvPts(D, kf) { return ys(kf, 0.01).map(function (y) { var s = lerpKF(kf, y); return P3(y, s[0], s[1] * Mof(D, y)); }); }

/* ---------- aç / kapat ---------- */
var AS = null;
export function openLimb(reg, blk) {
  closeLimb(); var D = REG[reg] || LEG;
  if (!document.getElementById('a3d-css')) { var st = document.createElement('style'); st.id = 'a3d-css'; st.textContent = CSS; document.head.appendChild(st); }
  if (!document.getElementById('atl-css')) { var s2 = document.createElement('style'); s2.id = 'atl-css'; s2.textContent = CSSA; document.head.appendChild(s2); }
  var title = t(D.title);
  var ov = document.createElement('div'); ov.className = 'a3d-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', title);
  ov.innerHTML = '<div class="a3d-hd"><h2>' + esc(title) + '</h2><button type="button" class="a3d-x" aria-label="' + tx('Kapat', 'Close') + '">×</button></div><div class="a3d-cv"></div><div class="a3d-tb"></div><div class="a3d-in"></div>';
  document.body.appendChild(ov); document.body.style.overflow = 'hidden';
  AS = { ov: ov, onkey: function (e) { if (e.key === 'Escape') closeLimb(); } };
  ov.querySelector('.a3d-x').onclick = closeLimb; document.addEventListener('keydown', AS.onkey); ov.querySelector('.a3d-x').focus();
  try { build(AS, D, blk); } catch (e) { ov.querySelector('.a3d-cv').innerHTML = '<p class="a3d-err">' + tx('3B görünüm bu cihazda başlatılamadı.', '3D view could not be started on this device.') + '</p>'; console.warn(e); }
}
export function closeLimb() {
  if (!AS) return; var s = AS; AS = null; cancelAnimationFrame(s.raf); if (s.ro) s.ro.disconnect();
  document.removeEventListener('keydown', s.onkey);
  if (s.R) { s.R.dispose(); s.scene.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
  s.ov.remove(); document.body.style.overflow = '';
}

function build(S, D, preBlk) {
  var cv = S.ov.querySelector('.a3d-cv'), tb = S.ov.querySelector('.a3d-tb'), inf = S.ov.querySelector('.a3d-in');
  var R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false }); R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); cv.appendChild(R.domElement); S.R = R;
  var scene = new THREE.Scene(); S.scene = scene; var cam = new THREE.PerspectiveCamera(30, 1, 0.02, 20);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x334455, 1.5)); var dl = new THREE.DirectionalLight(0xffffff, 1.3); dl.position.set(1, 2, 2); scene.add(dl); var dl2 = new THREE.DirectionalLight(0xffffff, 0.6); dl2.position.set(-1.5, 1, -2); scene.add(dl2);
  var root = new THREE.Group(); scene.add(root);
  var groups = {}; function grp(k) { if (!groups[k]) { groups[k] = new THREE.Group(); root.add(groups[k]); } return groups[k]; }
  var pick = [], byK = {}, NAME = {};
  function mat(col, op, rough) { return new THREE.MeshStandardMaterial({ color: col, roughness: rough || 0.65, side: THREE.DoubleSide, transparent: op != null, opacity: op == null ? 1 : op, depthWrite: op == null }); }
  function add(m, g, k) { m.userData.k = k; grp(g).add(m); pick.push(m); (byK[k] = byK[k] || []).push(m); return m; }
  var Y0 = D.y[0], Y1 = D.y[1], skKF = [[Y0, 0, 180, 0, 0], [Y1, 0, 180, 0, 0]];
  NAME.skin = GROUPS[0].n; NAME.fat = N('Cilt altı yağ', 'Subcutaneous fat'); NAME.fas = N('Derin fasya (fasya lata / brakiyal / antebrakiyal)', 'Deep fascia (fascia lata / brachial / antebrachial)');
  add(new THREE.Mesh(sectorGeo(D, skKF, function (y) { var r = Rof(D, y); return [r - 0.0012, r]; }), mat(COL.skin, null, 0.75)), 'skin', 'skin');
  add(new THREE.Mesh(sectorGeo(D, skKF, function (y) { var r = Rof(D, y); return [r - D.fas, r - 0.0013]; }), mat(COL.fat, 0.45)), 'fat', 'fat');
  add(new THREE.Mesh(sectorGeo(D, skKF, function (y) { var r = Rof(D, y); return [r - D.fas - 0.0007, r - D.fas]; }), mat(COL.fas, 0.28, 0.4)), 'fas', 'fas');
  D.M.forEach(function (m) { NAME[m.k] = m.n; add(new THREE.Mesh(sectorGeo(D, m.kf), mat(m.g === 'sm' ? COL.sm : COL.dm)), m.g, m.k); });
  D.B.forEach(function (b) { NAME[b.k] = b.n; add(new THREE.Mesh(rodGeo(D, b.kf), mat(COL.bone, null, 0.5)), 'bone', b.k); });
  D.NV.forEach(function (v) { NAME[v.k] = v.n; var pts = nvPts(D, v.kf), r = v.kf.reduce(function (s, q) { return s + q[3]; }, 0) / v.kf.length;
    add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(12, pts.length * 3), r, 8, false), new THREE.MeshStandardMaterial({ color: COL[v.c], roughness: 0.45 })), v.c === 'n' ? 'nv' : 'ves', v.k); });

  /* LA planları */
  var laGrp = new THREE.Group(); root.add(laGrp);
  function showLA(k) { while (laGrp.children.length) { var c = laGrp.children.pop(); c.geometry.dispose(); c.material.dispose(); } if (!k) return;
    D.BL[k].la.forEach(function (a) { var kf = [[a[0], (a[2] + a[3]) / 2, (a[3] - a[2]) / 2, a[4], a[5]], [a[1], (a[2] + a[3]) / 2, (a[3] - a[2]) / 2, a[4], a[5]]]; var m = new THREE.Mesh(sectorGeo(D, kf), new THREE.MeshStandardMaterial({ color: COL.la, emissive: 0x0d5a2a, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthTest: false })); m.renderOrder = 5; laGrp.add(m); }); }

  /* etiketler */
  var labels = [];
  function label(p, txt, cls, g) { var d = document.createElement('div'); d.className = 'a3d-lb' + (cls ? ' ' + cls : ''); d.textContent = txt; cv.appendChild(d); labels.push({ p: p, d: d, g: g }); }
  var all = D.M.map(function (m) { return [m, m.g]; }).concat(D.B.map(function (b) { return [b, 'bone']; }), D.NV.map(function (v) { return [v, v.c === 'n' ? 'nv' : 'ves']; }));
  D.LAB.forEach(function (k) { var e = all.filter(function (q) { return q[0].k === k; })[0]; if (!e) return; var it = e[0], kf = it.kf, ym = (kf[0][0] + kf[kf.length - 1][0]) / 2, s = lerpKF(kf, ym), M = Mof(D, ym);
    var p = it.ab ? P3(ym, s[0], s[3] * M + 0.001) : P3(ym, s[0], s[1] * M + (s[2] || 0)); label(p, e[1] === 'sm' || e[1] === 'dm' ? (it.ab || t(it.n)) : t(it.n).replace(/ \(.*\)$/, ''), e[1] === 'nv' ? 'd' : e[1] === 'ves' ? 'm' : '', e[1]); });

  /* görünürlük */
  var vis = {}; GROUPS.forEach(function (g) { vis[g.k] = true; });
  function apply() { GROUPS.forEach(function (g) { if (groups[g.k]) groups[g.k].visible = vis[g.k]; }); tbBtns.forEach(function (b) { b.setAttribute('aria-pressed', vis[b.dataset.g] ? 'true' : 'false'); }); }

  /* araç çubuğu */
  tb.innerHTML = '';
  var row1 = document.createElement('div'); row1.className = 'atl-row';
  row1.innerHTML = '<label for="atl-peel">' + tx('Diseksiyon', 'Dissection') + '</label><input id="atl-peel" type="range" min="0" max="' + PEEL.length + '" step="1" value="2" aria-valuetext=""><span id="atl-peel-t" class="atl-note"></span>';
  tb.appendChild(row1);
  var chips = document.createElement('div'); chips.className = 'atl-ch'; chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', tx('Katmanlar', 'Layers')); tb.appendChild(chips);
  var tbBtns = GROUPS.map(function (g) { var b = document.createElement('button'); b.type = 'button'; b.dataset.g = g.k; b.textContent = t(g.n); b.onclick = function () { vis[g.k] = !vis[g.k]; apply(); }; chips.appendChild(b); return b; });
  var bRow = document.createElement('div'); bRow.className = 'atl-ch'; bRow.setAttribute('role', 'group'); bRow.setAttribute('aria-label', tx('Blok planları', 'Block planes')); tb.appendChild(bRow);
  var curBlk = null, blkBtns = Object.keys(D.BL).map(function (k) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t(D.BL[k].n); b.setAttribute('aria-pressed', 'false'); b.dataset.b = k; b.onclick = function () { selBlock(curBlk === k ? null : k); }; bRow.appendChild(b); return b; });
  var secBtn = document.createElement('button'); secBtn.type = 'button'; secBtn.textContent = tx('Enine kesit', 'Cross-section'); secBtn.onclick = function () { showSection(); }; bRow.appendChild(secBtn);
  var peel = row1.querySelector('#atl-peel'), peelT = row1.querySelector('#atl-peel-t');
  function setPeel(n) { PEEL.forEach(function (k, i) { vis[k] = i >= n; }); var tt = n === 0 ? tx('tüm katmanlar', 'all layers') : tx('kaldırılan: ', 'removed: ') + PEEL.slice(0, n).map(function (k) { return t(GROUPS.filter(function (g) { return g.k === k; })[0].n); }).join(', '); peelT.textContent = tt; peel.value = n; peel.setAttribute('aria-valuetext', tt); apply(); }
  peel.oninput = function () { setPeel(+peel.value); };

  /* bilgi paneli */
  function srcs(a) { return a && a.length ? '<p class="src">' + tx('Kaynak: ', 'Source: ') + a.map(srcHtml).join(' · ') + '</p>' : ''; }
  var gray = '<p class="src">' + esc(t(GRAY)) + '</p>';
  function intro() {
    inf.innerHTML = '<h3>' + tx('Nasıl kullanılır', 'How to use') + '</h3><p>' + tx('Bir yapıya dokunun: adı, başlangıç ve yapışma yeri, siniri, işlevi ve blokla ilişkisi açılır. Diseksiyon kaydırıcısı deriden derin kaslara kadar katmanları kaldırır; düğmelerle her katmanı ayrı açıp kapatın. Blok düğmesi LA\'nın açıldığı yeri yeşille gösterir; "Enine kesit" aynı yapıları USG kesitindeki gibi gösterir.', 'Tap a structure: its name, origin and insertion, nerve supply, action and relation to blocks open. The dissection slider removes layers from skin to deep muscles; toggle each layer with the buttons. A block button shows where LA opens in green; "Cross-section" shows the same structures as on an ultrasound section.') + '</p>' +
      (D === ARM ? '<p class="atl-note">' + tx('Model aksilladan bileğe kadardır; interskalen, supraklaviküler ve infraklaviküler düzeyler (boyun ve klavikula çevresi) bu atlasta henüz yok, bu blokların 3B prob yerleşimi açılabilir.', 'The model spans axilla to wrist; interscalene, supraclavicular and infraclavicular levels (neck and clavicle region) are not yet in this atlas; their 3D probe placement can be opened.') + '</p>' : '<p class="atl-note">' + tx('Model inguinal ligamanın altından ayak bileğine kadardır; kalça ekleminin kendisi (PENG) ve gluteal bölge (subgluteal siyatik) bu atlasta henüz yok.', 'The model spans from below the inguinal ligament to the ankle; the hip joint itself (PENG) and the gluteal region (subgluteal sciatic) are not yet in this atlas.') + '</p>') +
      '<p class="atl-note">' + tx('Şematik modeldir; gerçek kadavra veya hasta görüntüsü değildir. Sağ ekstremite, anatomik pozisyon. Hekim kararı esastır.', 'Schematic model; not a cadaver or patient image. Right limb, anatomical position. Clinical judgement prevails.') + '</p>' + gray;
  }
  var pulse = null, hiM = [];
  function highlight(k) { hiM.forEach(function (m) { m.material.emissive.setHex(0); }); hiM = []; if (!byK[k] || /^(skin|fat|fas)$/.test(k)) return; byK[k].forEach(function (m) { m.material.emissive.setHex(0x264a52); hiM.push(m); }); }
  function showInfo(k) {
    var I = D.INFO[k] || {}, h = '<h3>' + esc(NAME[k] ? t(NAME[k]) : k) + '</h3>';
    if (I.org) h += '<table class="atl-tbl"><tr><th>' + tx('Başlangıç', 'Origin') + '</th><td>' + esc(t(I.org)) + '</td></tr><tr><th>' + tx('Yapışma', 'Insertion') + '</th><td>' + esc(t(I.ins)) + '</td></tr><tr><th>' + tx('Sinir', 'Nerve') + '</th><td>' + esc(t(I.inn)) + '</td></tr><tr><th>' + tx('İşlev', 'Action') + '</th><td>' + esc(t(I.act)) + '</td></tr></table>';
    if (I.d) h += '<p>' + esc(t(I.d)) + '</p>';
    if (k === 'fas') h += '<p>' + tx('Derin fasya kasları sarar ve kompartmanları ayırır; fasyal plan blokları ile kompartman içi enjeksiyonlar bu katmana göre tanımlanır.', 'The deep fascia invests the muscles and separates the compartments; fascial plane and intracompartmental injections are defined relative to it.') + '</p>';
    if (I.blk) h += '<h3>' + tx('Blokla ilişkisi', 'Relation to blocks') + '</h3><p>' + esc(t(I.blk)) + '</p>';
    if (I.org) h += '<p><button type="button" class="atl-fn" style="min-height:44px;padding:0 14px;border-radius:10px;border:1px solid #35505a;background:#0B6E7F;color:#fff">' + tx('İşlevi göster', 'Show action') + '</button></p>';
    inf.innerHTML = h + gray; var fb = inf.querySelector('.atl-fn'); if (fb) fb.onclick = function () { pulse = { k: k, t0: performance.now() }; };
    highlight(k);
  }
  function selBlock(k) {
    curBlk = k; blkBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.b === k ? 'true' : 'false'); }); showLA(k);
    if (!k) { intro(); return; }
    var b = D.BL[k], a = b.la[0], s = (BLK[k] && BLK[k].s) || [];
    inf.innerHTML = '<h3>' + esc(t(b.n)) + tx(' – LA yeri', ' – LA site') + '</h3><p>' + esc(t(b.d)) + '</p><p><button type="button" class="atl-go" style="min-height:44px;padding:0 14px;border-radius:10px;border:1px solid #35505a;background:#0B6E7F;color:#fff">' + tx('3B prob yerleşimini aç', 'Open 3D probe placement') + '</button> <button type="button" class="atl-sx" style="min-height:44px;padding:0 14px;border-radius:10px;border:1px solid #35505a;background:#18252c;color:#fff">' + tx('Enine kesitte göster', 'Show on cross-section') + '</button></p>' + srcs(s) + gray;
    var go = inf.querySelector('.atl-go'); if (BLK[k]) go.onclick = function () { closeLimb(); openBlock('b', k); }; else go.remove();
    inf.querySelector('.atl-sx').onclick = function () { var ym = (a[0] + a[1]) / 2, bi = 0, bd = 9; D.LEV.forEach(function (l, i) { var dd = Math.abs(l[0] - ym); if (dd < bd) { bd = dd; bi = i; } }); secLev = bi; showSection(); };
    var thc = (a[2] + a[3]) / 2; yaw = thc * Math.PI / 180; pitch = 0.12; tgt.y = (a[0] + a[1]) / 2; dist = 0.45; setPeel(b.peel);
  }

  /* enine kesit SVG (aynı veriden) */
  var secLev = 1;
  function showSection() {
    var Lv = D.LEV[secLev], y = Lv[0], Rr = Rof(D, y), M = Mof(D, y), sc = 150 / Rr, cx = 260, cy = 175;
    function XY(th, r) { var a = th * Math.PI / 180; return [cx + r * Math.sin(a) * sc, cy - r * Math.cos(a) * sc]; }
    function sect(c, w, r0, r1, fill, op) { var a = [], b = [], n = Math.max(6, Math.ceil(w / 3)); for (var i = 0; i <= n; i++) { var th = c - w + 2 * w * i / n; a.push(XY(th, r1)); b.push(XY(th, r0)); } var pts = a.concat(b.reverse()); return '<path d="M' + pts.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + 'Z" fill="' + fill + '" fill-opacity="' + (op || 1) + '" stroke="#10181c" stroke-width=".6"/>'; }
    function T(x, yy, s, anc, cls) { return '<text x="' + x.toFixed(1) + '" y="' + yy.toFixed(1) + '" text-anchor="' + (anc || 'middle') + '"' + (cls ? ' style="' + cls + '"' : '') + '>' + esc(s) + '</text>'; }
    var sv = '<circle cx="' + cx + '" cy="' + cy + '" r="' + (Rr * sc).toFixed(1) + '" fill="#e7c3a6"/><circle cx="' + cx + '" cy="' + cy + '" r="' + ((Rr - 0.0012) * sc).toFixed(1) + '" fill="#f0cf7a" fill-opacity=".85"/><circle cx="' + cx + '" cy="' + cy + '" r="' + ((Rr - D.fas) * sc).toFixed(1) + '" fill="#2a1a18" stroke="#f4f4f0" stroke-width="1.4"/>';
    var legend = [];
    D.M.forEach(function (m) { if (!inKF(m.kf, y)) return; var s = lerpKF(m.kf, y); sv += sect(s[0], s[1], s[2] * M, s[3] * M, m.g === 'sm' ? '#b4473f' : '#93362f'); var q = XY(s[0], (s[2] + s[3]) / 2 * M); sv += T(q[0], q[1] + 4, m.ab, 'middle', 'font-size:11px;font-weight:600'); legend.push(m.ab + ' = ' + t(m.n)); });
    D.B.forEach(function (b) { if (!inKF(b.kf, y)) return; var s = lerpKF(b.kf, y), q = XY(s[0], s[1] * M); sv += '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="' + (s[2] * sc).toFixed(1) + '" fill="#f2ead8"/>' + T(q[0], q[1] + 4, t(b.n), 'middle', 'fill:#333;font-size:11px'); });
    if (curBlk) D.BL[curBlk].la.forEach(function (a) { if (y < a[0] - 0.02 || y > a[1] + 0.02) return; sv += sect((a[2] + a[3]) / 2, (a[3] - a[2]) / 2, a[4] * M, a[5] * M, '#3fd07a', 0.9); });
    var nvl = [];
    D.NV.forEach(function (v) { if (!inKF(v.kf, y)) return; var s = lerpKF(v.kf, y), q = XY(s[0], s[1] * M), r = Math.max(2.6, s[2] * sc); sv += '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + HEX(COL[v.c]) + '" stroke="#10181c" stroke-width=".6"/>'; if (v.c !== 'v') nvl.push([q, t(v.n).replace(/ \(.*\)$/, ''), v.c]); });
    /* etiket çakışmasını önle: her yanda y sırasıyla en az 14 px aralık */
    [true, false].forEach(function (rt) { var L2 = nvl.filter(function (o) { return (o[0][0] >= cx) === rt; }).sort(function (p2, q2) { return p2[0][1] - q2[0][1]; }), last = 20; L2.forEach(function (o) { o.ly = Math.max(o[0][1], last + 14); last = o.ly; }); var over = last - 340; if (over > 0) L2.forEach(function (o) { o.ly -= over; }); });
    nvl.forEach(function (o) { var right = o[0][0] >= cx, x2 = right ? 508 : 12, ly = o.ly; sv += '<polyline points="' + o[0][0].toFixed(1) + ',' + o[0][1].toFixed(1) + ' ' + (right ? 455 : 65) + ',' + ly.toFixed(1) + ' ' + (right ? 470 : 50) + ',' + ly.toFixed(1) + '" fill="none" stroke="' + (o[2] === 'n' ? '#f1c40f' : '#e57368') + '" stroke-width=".7" stroke-dasharray="2 2"/>' + T(x2, ly - 3, o[1], right ? 'end' : 'start', 'font-size:11px;fill:' + (o[2] === 'n' ? '#f7dc6f' : '#f1948a')); });
    var html = '<div class="atl-sec"><h3>' + tx('Enine kesit', 'Cross-section') + ' – ' + esc(t(Lv[1])) + '</h3><div class="atl-ch" role="group">' + D.LEV.map(function (l, i) { return '<button type="button" data-l="' + i + '" aria-pressed="' + (i === secLev) + '">' + esc(t(l[1])) + '</button>'; }).join('') + '</div>' +
      '<svg viewBox="0 0 520 360" role="img" aria-label="' + tx('Enine kesit şeması', 'Cross-section diagram') + '">' + sv + T(260, 18, tx('ön', 'anterior')) + T(260, 352, tx('arka', 'posterior')) + T(cx + Rr * sc + 6, cy + 4, tx('lat.', 'lat.'), 'start', 'font-size:11px') + T(cx - Rr * sc - 6, cy + 4, tx('med.', 'med.'), 'end', 'font-size:11px') + '</svg>' +
      '<ul class="atl-leg">' + legend.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
      '<p class="atl-note">' + tx('Kesit 3B modeldeki aynı veriden çizilir; boyutlar şematiktir. Sarı: sinir, kırmızı: arter, mavi: ven, yeşil: seçili bloğun LA yeri. Sağ ekstremite; lateral sağda.', 'The section is drawn from the same data as the 3D model; sizes are schematic. Yellow: nerve, red: artery, blue: vein, green: LA site of the selected block. Right limb; lateral on the right.') + '</p></div>';
    inf.innerHTML = html + (curBlk ? '<p>' + esc(t(D.BL[curBlk].d)) + '</p>' : '') + gray;
    inf.querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { secLev = +b.dataset.l; showSection(); }; });
    inf.scrollTop = 0;
  }

  /* kamera ve etkileşim */
  var ymid = (Y0 + Y1) / 2, span = Y1 - Y0;
  var yaw = -0.5, pitch = 0.1, dist = span * 1.35, tgt = V(0, ymid + span * 0.17, 0), dmin = 0.15, dmax = span * 3.2;
  var drag = null, moved = false;
  cv.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, yaw: yaw, pitch: pitch, ty: tgt.y }; moved = false; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 5) moved = true;
    if (e.shiftKey) { tgt.y = Math.max(Y0, Math.min(Y1, drag.ty + dy * 0.002 * dist)); return; } yaw = drag.yaw - dx * 0.008; pitch = Math.max(-1.2, Math.min(1.2, drag.pitch + dy * 0.006)); });
  cv.addEventListener('pointerup', function (e) { var was = drag; drag = null; if (!was || moved) return; var r = cv.getBoundingClientRect(), m = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(m, cam);
    var hits = rc.intersectObjects(pick.filter(function (o) { var p = o; while (p) { if (!p.visible) return false; p = p.parent; } return true; }), false); if (hits.length) showInfo(hits[0].object.userData.k); });
  cv.addEventListener('wheel', function (e) { e.preventDefault(); dist = Math.max(dmin, Math.min(dmax, dist * (e.deltaY > 0 ? 1.08 : 0.92))); }, { passive: false });
  var pinch = null; cv.addEventListener('touchmove', function (e) { if (e.touches.length === 2) { var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); if (pinch) dist = Math.max(dmin, Math.min(dmax, dist * pinch / d)); pinch = d; } }, { passive: true }); cv.addEventListener('touchend', function () { pinch = null; });
  var views = document.createElement('div'); views.className = 'atl-ch'; views.setAttribute('role', 'group'); views.setAttribute('aria-label', tx('Görünüm', 'View'));
  [[tx('Ön', 'Front'), 0], [tx('Medial', 'Medial'), -1.5708], [tx('Lateral', 'Lateral'), 1.5708], [tx('Arka', 'Back'), 3.1416]].forEach(function (v) { var b = document.createElement('button'); b.type = 'button'; b.textContent = v[0]; b.onclick = function () { yaw = v[1]; pitch = 0.1; }; views.appendChild(b); });
  /* bölge kaydırma: yukarı / aşağı */
  [[tx('Proksimal ↑', 'Proximal ↑'), 1], [tx('Distal ↓', 'Distal ↓'), -1], [tx('Tümü', 'Whole'), 0]].forEach(function (v) { var b = document.createElement('button'); b.type = 'button'; b.textContent = v[0]; b.onclick = function () { if (!v[1]) { tgt.y = ymid; dist = span * 2.1; } else { tgt.y = Math.max(Y0 + 0.05, Math.min(Y1 - 0.05, tgt.y + v[1] * span * 0.18)); dist = Math.min(dist, span * 1.1); } }; views.appendChild(b); });
  tb.appendChild(views);

  function resize() { var w = cv.clientWidth, h = cv.clientHeight; R.setSize(w, h, false); cam.aspect = w / Math.max(1, h); cam.updateProjectionMatrix(); }
  S.ro = new ResizeObserver(resize); S.ro.observe(cv); resize();
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function loop(now) {
    S.raf = requestAnimationFrame(loop);
    cam.position.set(tgt.x + dist * Math.sin(yaw) * Math.cos(pitch), tgt.y + dist * Math.sin(pitch), tgt.z + dist * Math.cos(yaw) * Math.cos(pitch)); cam.lookAt(tgt);
    if (pulse && byK[pulse.k]) { var el = now - pulse.t0, on = el < 6000; byK[pulse.k].forEach(function (m) { m.material.emissive.setHex(on ? (reduce || Math.sin(el / 300) > 0 ? 0x6a5a10 : 0x264a52) : 0x264a52); }); if (!on) pulse = null; }
    R.render(scene, cam);
    var w = cv.clientWidth, h = cv.clientHeight;
    var boxes = [];
    labels.forEach(function (o) { var gv = vis[o.g] !== false; var nrm = V(o.p.x, 0, o.p.z).normalize(), toC = cam.position.clone().sub(o.p).setY(0).normalize(); if (nrm.dot(toC) < 0.05) gv = false; var p = o.p.clone().project(cam); var on = gv && p.z < 1 && Math.abs(p.x) < 1.05 && Math.abs(p.y) < 1.05;
      if (on) { var x = (p.x + 1) / 2 * w, y = (1 - p.y) / 2 * h, bw = (o.w = o.w || o.d.offsetWidth || 80) / 2, bh = 22; /* üst üste binen etiketi gizle */
        if (boxes.some(function (b) { return Math.abs(b[0] - x) < bw + b[2] && Math.abs(b[1] - y) < bh; })) on = false; else { boxes.push([x, y, bw]); o.d.style.transform = 'translate(' + x.toFixed(0) + 'px,' + y.toFixed(0) + 'px) translate(-50%,-120%)'; } }
      o.d.style.display = on ? '' : 'none'; });
  }
  intro(); setPeel(2);
  if (preBlk && D.BL[preBlk]) selBlock(preBlk);
  S.raf = requestAnimationFrame(loop);
}
