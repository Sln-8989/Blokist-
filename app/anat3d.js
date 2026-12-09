/* BlokNavi – 3B anatomi (cerrahi) ve prob yerleşimi (blok) görüntüleyici.
   Şematik maket; dermatom sınırları Lee ve ark. 2008 kanıta dayalı haritasından basitleştirilmiştir.
   three.js (MIT) yalnız bu pencere açıldığında yüklenir. */
import * as THREE from './vendor/three.module.min.js';

var L = (window.BN_LANG === 'en') ? 'en' : 'tr';
function t(o) { return o == null ? '' : (typeof o === 'string' ? o : (o[L] || o.tr)); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

/* ---------- Kaynaklar (PubMed'de doğrulandı) ---------- */
var SRC = {
  lee: { a: 'Lee MWL, McPhee RW, Stringer MD. Clin Anat 2008;21:363-73', d: '10.1002/ca.20636' },
  hoyle: { a: 'Hoyle J, Yentis SM. Anaesthesia 2015;70:421-8', d: '10.1111/anae.12927' },
  short: { a: 'Short AJ ve ark. Reg Anesth Pain Med 2018;43:186-92', d: '10.1097/AAP.0000000000000701' },
  tomlinson: { a: 'Tomlinson J ve ark. Sci Rep 2021;11:5299', d: '10.1038/s41598-021-84345-z' },
  woodworth: { a: 'Woodworth GE ve ark. Reg Anesth Pain Med 2017;42:609-31', d: '10.1097/AAP.0000000000000641' },
  hebbard: { a: 'Hebbard P ve ark. Anaesth Intensive Care 2007;35:616-7', d: '', pm: '18020088' },
  elsh: { a: 'Elsharkawy H, El-Boghdadly K, Barrington M. Anesthesiology 2019;130:322-35', d: '10.1097/ALN.0000000000002524' },
  forero: { a: 'Forero M ve ark. Reg Anesth Pain Med 2016;41:621-7', d: '10.1097/AAP.0000000000000451' },
  giron: { a: 'Girón-Arango L ve ark. Reg Anesth Pain Med 2018;43:859-63', d: '10.1097/AAP.0000000000000847' },
  blanco: { a: 'Blanco R, Fajardo M, Parras Maldonado T. Rev Esp Anestesiol Reanim 2012;59:470-5', d: '10.1016/j.redar.2012.07.003' },
  asia: { a: 'ASIA/ISCoS – ISNCSCI (anahtar kaslar / key muscles)', u: 'https://asia-spinalinjury.org/international-standards-neurological-classification-sci-isncsci-worksheet/' }
};
function srcHtml(k) {
  var s = SRC[k]; if (!s) return '';
  var u = s.u || (s.d ? 'https://doi.org/' + s.d : 'https://pubmed.ncbi.nlm.nih.gov/' + s.pm + '/');
  return '<li><a href="' + u + '" target="_blank" rel="noopener">' + esc(s.a) + '</a>' + (s.d ? ' · DOI ' + esc(s.d) : '') + '</li>';
}

/* ---------- Dermatom seviyeleri ---------- */
var LV = ['V', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12', 'L1', 'L2', 'L3', 'L4', 'L5', 'S1', 'S2', 'S3'];
var LI = {}; LV.forEach(function (n, i) { LI[n] = i; });
function lvColor(i) {
  var n = LV[i], c = new THREE.Color();
  var h = n === 'V' ? 0.0 : n[0] === 'C' ? 0.58 : n[0] === 'T' ? 0.40 - (i - LI.T1) * 0.012 : n[0] === 'L' ? 0.08 : 0.80;
  c.setHSL(h + ((i % 2) ? 0.03 : -0.03), 0.7, (i % 2) ? 0.62 : 0.36); return c;
}
function range(a, b) { var r = []; for (var i = LI[a]; i <= LI[b]; i++) r.push(LV[i]); return r; }

/* ---------- Maket ölçüleri (boy ≈ 1,75; +z ön, +x hastanın solu) ---------- */
var TP = [[0.86, 0.150, 0.105], [0.90, 0.170, 0.110], [0.95, 0.172, 0.112], [1.02, 0.150, 0.102], [1.10, 0.140, 0.098], [1.20, 0.155, 0.108], [1.30, 0.168, 0.118], [1.40, 0.182, 0.108], [1.45, 0.178, 0.090], [1.48, 0.120, 0.070], [1.50, 0.060, 0.055]];
function tp(y) {
  if (y <= TP[0][0]) return [TP[0][1], TP[0][2]];
  for (var i = 1; i < TP.length; i++) if (y <= TP[i][0]) { var a = TP[i - 1], b = TP[i], f = (y - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }
  var l = TP[TP.length - 1]; return [l[1], l[2]];
}
/* Gövde yüzeyinde nokta: th 0 = ön orta hat, +90 = hastanın solu, ±180 = arka */
function surf(y, th, off) {
  var r = tp(y), a = th * Math.PI / 180, s = Math.sin(a), c = Math.cos(a);
  var n = new THREE.Vector3(s / r[0], 0, c / r[1]).normalize();
  return { p: new THREE.Vector3(r[0] * s, y, r[1] * c).addScaledVector(n, off || 0), n: n };
}
/* Gövde dermatomu (y yüksekliğine göre; arka bölgede alt gövde sakral) */
var TB = [[1.42, 'C4'], [1.37, 'T2'], [1.32, 'T3'], [1.27, 'T4'], [1.23, 'T5'], [1.19, 'T6'], [1.15, 'T7'], [1.11, 'T8'], [1.065, 'T9'], [1.015, 'T10'], [0.97, 'T11'], [0.93, 'T12'], [0.0, 'L1']];
function trunkLv(p) {
  if (p.y > 1.42) return p.y > 1.50 ? 'C3' : 'C4';
  if (p.y < 0.93 && p.z < -0.02) return Math.abs(p.x) < 0.05 ? 'S3' : (p.y > 0.90 ? 'L1' : 'S2');
  for (var i = 0; i < TB.length; i++) if (p.y > TB[i][0]) return TB[i][1];
  return 'L1';
}

function lathe(prof, seg) {
  var pts = prof.map(function (q) { return new THREE.Vector2(q[0], q[1]); });
  return new THREE.LatheGeometry(pts, seg || 28);
}
/* Konik uzuv parçası: a→b, yarıçap ra→rb */
function limb(a, b, ra, rb) {
  var len = a.distanceTo(b), g = new THREE.CylinderGeometry(rb, ra, len, 24, 10, false);
  g.translate(0, len / 2, 0);
  var q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  g.applyQuaternion(q); g.translate(a.x, a.y, a.z); return g;
}
function ball(c, r, sx, sy, sz) { var g = new THREE.SphereGeometry(r, 24, 16); g.scale(sx || 1, sy || 1, sz || 1); g.translate(c.x, c.y, c.z); return g; }
function V(x, y, z) { return new THREE.Vector3(x, y, z); }

/* Her parça: geometri + dermatom atayan işlev (yerel koordinatta) */
function buildBody() {
  var parts = [];
  // gövde
  var g = new THREE.BufferGeometry(), ny = 60, nt = 48, pos = [], idx = [];
  for (var i = 0; i <= ny; i++) {
    var y = 0.86 + (1.50 - 0.86) * i / ny;
    for (var j = 0; j <= nt; j++) { var s = surf(y, j / nt * 360 - 180, 0).p; pos.push(s.x, s.y, s.z); }
  }
  for (i = 0; i < ny; i++) for (j = 0; j < nt; j++) { var a = i * (nt + 1) + j, b = a + nt + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  parts.push({ g: g, f: trunkLv, trunk: 1 });
  // kalça/perine kapağı
  parts.push({ g: ball(V(0, 0.865, 0), 1, 0.15, 0.05, 0.105), f: function (p) { return p.z < -0.02 ? 'S3' : 'L1'; } });
  // boyun, baş
  parts.push({ g: limb(V(0, 1.47, -0.005), V(0, 1.58, 0), 0.058, 0.052), f: function (p) { return p.y > 1.53 ? 'C3' : 'C4'; } });
  parts.push({ g: ball(V(0, 1.665, 0.005), 0.105, 0.86, 1.08, 0.98), f: function (p) { return (p.z < -0.02 || p.y < 1.60 && p.z < 0.03) ? 'C2' : 'V'; } });
  // omuzlar
  [-1, 1].forEach(function (sd) { parts.push({ g: ball(V(0.185 * sd, 1.43, -0.005), 0.062), f: function (p) { return p.y > 1.445 ? 'C4' : 'C5'; }, side: sd, arm: 1 }); });
  // kollar (anatomik pozisyon, avuç önde)
  [-1, 1].forEach(function (sd) {
    var S = V(0.20 * sd, 1.43, -0.005), E = V(0.245 * sd, 1.15, -0.01), W = V(0.275 * sd, 0.905, 0.02), H = V(0.285 * sd, 0.75, 0.03);
    function rel(p, A, B) { var ax = B.clone().sub(A), tt = p.clone().sub(A).dot(ax) / ax.lengthSq(), c = A.clone().addScaledVector(ax, tt), n = p.clone().sub(c).normalize(); return { t: tt, lat: n.x * sd, ant: n.z }; }
    parts.push({ g: limb(S, E, 0.050, 0.040), side: sd, arm: 1, f: function (p) { var r = rel(p, S, E); return r.lat > -0.15 ? 'C5' : (r.t < 0.45 ? 'T2' : 'T1'); } });
    parts.push({ g: ball(E, 0.041), side: sd, arm: 1, f: function (p) { return (p.x - E.x) * sd > 0 ? 'C5' : 'T1'; } });
    parts.push({ g: limb(E, W, 0.040, 0.030), side: sd, arm: 1, f: function (p) { var r = rel(p, E, W); return r.lat > 0.05 ? 'C6' : (r.lat < -0.2 ? (r.t < 0.5 ? 'T1' : 'C8') : (r.ant < 0 ? 'C7' : 'C6')); } });
    var hg = ball(V(0, 0, 0), 1, 0.042, 0.088, 0.019); hg.translate(W.x + 0.004 * sd, W.y - 0.078, W.z + 0.004);
    parts.push({ g: hg, side: sd, arm: 1, f: function (p) { var u = (p.x - H.x) * sd; return u > 0.014 ? 'C6' : (u < -0.014 ? 'C8' : 'C7'); } });
  });
  // bacaklar
  [-1, 1].forEach(function (sd) {
    var Hp = V(0.088 * sd, 0.90, 0), K = V(0.098 * sd, 0.49, 0.012), A = V(0.10 * sd, 0.085, -0.005), T = V(0.105 * sd, 0.025, 0.15);
    function rel(p, P, Q) { var ax = Q.clone().sub(P), tt = p.clone().sub(P).dot(ax) / ax.lengthSq(), c = P.clone().addScaledVector(ax, tt), n = p.clone().sub(c).normalize(); return { t: tt, lat: n.x * sd, ant: n.z }; }
    parts.push({ g: limb(Hp, K, 0.085, 0.056), side: sd, f: function (p) { var r = rel(p, Hp, K); if (r.ant < -0.35) return r.t < 0.12 && r.lat > 0 ? 'L2' : 'S2'; if (r.t < 0.14) return r.lat > 0.3 ? 'L1' : (r.lat < -0.4 ? 'L2' : 'L1'); return r.t < 0.6 ? 'L2' : 'L3'; } });
    parts.push({ g: ball(K, 0.057), side: sd, f: function () { return 'L3'; } });
    parts.push({ g: limb(K, A, 0.056, 0.036), side: sd, f: function (p) { var r = rel(p, K, A); if (r.t < 0.08) return 'L3'; if (r.ant < -0.3) return r.lat > 0 ? 'S1' : 'S2'; return r.lat < -0.15 ? 'L4' : 'L5'; } });
    parts.push({ g: ball(A, 0.037), side: sd, f: function (p) { return (p.x - A.x) * sd < -0.01 ? 'L4' : (p.z < -0.01 ? 'S1' : 'L5'); } });
    var fg = ball(V(0, 0, 0), 1, 0.042, 0.042, 0.12); fg.translate(A.x + 0.002 * sd, 0.045, 0.055);
    parts.push({ g: fg, side: sd, f: function (p) { var u = (p.x - A.x) * sd; if (u < -0.018) return 'L4'; if (u > 0.018 || p.z < 0.0 || p.y < 0.02) return 'S1'; return 'L5'; } });
  });
  return parts;
}

/* ---------- Cerrahi içerikleri ---------- */
var PROC = {
  cs: {
    t: { tr: 'Sezaryen – anatomi ve innervasyon', en: 'Caesarean section – anatomy and innervation' },
    hi: range('T6', 'L1'), em: range('T11', 'L1'), mark: [{ lv: 'T4', tx: { tr: 'Nöroaksiyel blok için önerilen üst seviye: T4', en: 'Recommended upper level for neuraxial block: T4' } }], side: 0,
    org: ['uterus', 'bladder', 'pfann'],
    sec: [
      { h: { tr: 'Kesi ve dermatomlar', en: 'Incision and dermatomes' }, b: { tr: 'Pfannenstiel kesisi pubis üstündedir ve alt karın derisinde ağırlıkla T11–L1 dermatomlarına düşer (vurgulu bantlar). Anterolateral karın duvarı ve parietal periton T6–L1 segmentlerinden (interkostal, subkostal, iliohipogastrik ve ilioinguinal sinirler) innerve olur.', en: 'The Pfannenstiel incision lies above the pubis, mainly within the T11–L1 dermatomes (highlighted bands). The anterolateral abdominal wall and parietal peritoneum are supplied by T6–L1 (intercostal, subcostal, iliohypogastric and ilioinguinal nerves).' }, s: ['lee'] },
      { h: { tr: 'Organ (visseral) innervasyon', en: 'Visceral innervation' }, b: { tr: 'Uterus gövdesinin visseral afferentleri sempatik liflerle T10–L1 segmentlerine, serviks ve alt segment pelvik splanknik sinirlerle S2–S4\'e ulaşır. Periton ve uterus manipülasyonu nedeniyle nöroaksiyel blok için ders kitaplarının önerdiği üst seviye zamanla T4\'e yükselmiştir.', en: 'Visceral afferents from the uterine body travel with sympathetic fibres to T10–L1; the cervix and lower segment are supplied via pelvic splanchnic nerves (S2–S4). Because of peritoneal and uterine handling, the textbook-recommended upper level for neuraxial block has risen to T4.' }, s: ['hoyle'] },
      { h: { tr: 'Miyotom', en: 'Myotomes' }, b: { tr: 'Rektus abdominis, eksternal/internal oblik ve transversus abdominis: T6–L1 ventral dalları. Uterus düz kası otonomiktir; miyotom kavramı uygulanmaz.', en: 'Rectus abdominis, external/internal oblique and transversus abdominis: ventral rami T6–L1. Uterine smooth muscle is autonomic; the myotome concept does not apply.' }, s: [] }
    ]
  },
  tha: {
    t: { tr: 'Total kalça artroplastisi – anatomi ve innervasyon', en: 'Total hip arthroplasty – anatomy and innervation' },
    hi: range('L1', 'L3'), em: ['L2'], side: -1, org: ['hip', 'fn', 'on', 'sn', 'lat_inc'],
    sec: [
      { h: { tr: 'Eklem kapsülü', en: 'Joint capsule' }, b: { tr: 'Anterior kapsül femoral ve obturator sinir dallarından, bazı kişilerde aksesuar obturator sinirden innerve olur; femoral dallar AIIS ile iliopubik eminens arasından geçer (PENG hedefi). Sistematik derlemede kapsülün başlıca innervasyonu kuadratus femoris siniri ve obturator sinirdir; dağılım kişiden kişiye çok değişkendir.', en: 'The anterior capsule is supplied by femoral and obturator nerve branches and, in some people, the accessory obturator nerve; femoral branches pass between the AIIS and the iliopubic eminence (the PENG target). A systematic review found the nerve to quadratus femoris and the obturator nerve to be the main supply, with high variability.' }, s: ['short', 'tomlinson'] },
      { h: { tr: 'Kesi ve dermatomlar', en: 'Incision and dermatomes' }, b: { tr: 'Lateral/posterolateral kesi lateral kalça ve uylukta ağırlıkla L1–L3 dermatomlarına düşer (vurgulu, sağ taraf). Posterior uyluk S2 dermatomudur.', en: 'A lateral/posterolateral incision lies mainly within the L1–L3 dermatomes of the lateral hip and thigh (highlighted, right side). The posterior thigh is S2.' }, s: ['lee'] },
      { h: { tr: 'Miyotom (ISNCSCI anahtar kasları)', en: 'Myotomes (ISNCSCI key muscles)' }, b: { tr: 'L2 kalça fleksörleri, L3 diz ekstansörleri, L4 ayak bileği dorsifleksörleri, L5 uzun ayak başparmağı ekstansörleri, S1 ayak bileği plantar fleksörleri. Femoral blokta diz ekstansiyonu (L3) zayıflayabilir.', en: 'L2 hip flexors, L3 knee extensors, L4 ankle dorsiflexors, L5 long toe extensors, S1 ankle plantar flexors. Femoral nerve block may weaken knee extension (L3).' }, s: ['asia'] }
    ]
  },
  breast_major: {
    t: { tr: 'Majör meme cerrahisi – anatomi ve innervasyon', en: 'Major breast surgery – anatomy and innervation' },
    hi: ['C4'].concat(range('T2', 'T6')), em: range('T3', 'T5'), side: 1, org: ['breast', 'pec', 'icn', 'ltn', 'tdn'],
    sec: [
      { h: { tr: 'Meme derisi ve dermatomlar', en: 'Breast skin and dermatomes' }, b: { tr: 'Meme derisi T2–T6 interkostal sinirlerin anterior ve lateral kutanöz dallarından, üst kısmı supraklaviküler sinirlerden (C3–C4) innerve olur. Aksilla ve kolun iç yüzü interkostobrakiyal sinirdendir (T2). Vurgu sol taraftadır.', en: 'Breast skin is supplied by the anterior and lateral cutaneous branches of the T2–T6 intercostal nerves, the upper part by the supraclavicular nerves (C3–C4). The axilla and inner arm are supplied by the intercostobrachial nerve (T2). Highlight is on the left side.' }, s: ['woodworth', 'lee'] },
      { h: { tr: 'Kaslar ve motor sinirler', en: 'Muscles and motor nerves' }, b: { tr: 'Pektoralis major ve minör: medial ve lateral pektoral sinirler (C5–T1). Serratus anterior: uzun torasik sinir (C5–C7). Latissimus dorsi: torakodorsal sinir (C6–C8). Aksiller diseksiyonda bu sinirler cerrahi alandadır.', en: 'Pectoralis major and minor: medial and lateral pectoral nerves (C5–T1). Serratus anterior: long thoracic nerve (C5–C7). Latissimus dorsi: thoracodorsal nerve (C6–C8). These nerves lie in the field during axillary dissection.' }, s: ['woodworth'] }
    ]
  }
};

/* ---------- Blok prob yerleşimi ---------- */
/* p: gövde yüzey noktası (y, th), ax: prob uzun ekseni ('tr' transvers | 'sag' sagital | açı), nd: iğne giriş ucu (+1/-1 uzun eksen boyunca) */
var BLK = {
  tap: {
    t: { tr: 'TAP bloğu (orta aksiller hat) – prob yerleşimi', en: 'TAP block (mid-axillary) – probe placement' },
    pose: 'supine', armUp: -1, y: 1.055, th: -90, ax: 'tr', nd: 1, side: -1, cam: [-0.8, 0.55, 0.25],
    lm: [{ y: 1.14, th: -78, n: { tr: 'Kosta kenarı', en: 'Costal margin' } }, { y: 0.975, th: -95, n: { tr: 'İliak krista', en: 'Iliac crest' } }],
    lines: [{ y0: 1.30, y1: 0.93, th: -90, n: { tr: 'Orta aksiller hat', en: 'Mid-axillary line' } }],
    steps: { tr: ['Hasta sırtüstü yatar.', 'Orta aksiller hatta kosta kenarı ile iliak krista arası belirlenir.', 'Lineer prob transvers konumda bu aralığa yerleştirilir; dış oblik, iç oblik ve transversus abdominis görülür.', 'İğne in-plane, anteriordan posteriora ilerletilir; uç iç oblik ile transversus abdominis arasındaki fasyal plandadır.'], en: ['Patient supine.', 'Identify the space between the costal margin and the iliac crest in the mid-axillary line.', 'Place a linear probe transversely in this space; external oblique, internal oblique and transversus abdominis are seen.', 'Advance the needle in-plane from anterior to posterior; the tip lies in the plane between internal oblique and transversus abdominis.'] },
    s: ['hebbard']
  },
  ql1: {
    t: { tr: 'QL1 (lateral kuadratus lumborum) – prob yerleşimi', en: 'QL1 (lateral quadratus lumborum) – probe placement' },
    pose: 'lateral', armUp: -1, armFlex: 1, y: 1.0, th: -122, ax: 'tr', nd: 1, side: -1, cam: [-0.45, 0.85, 0.3],
    lm: [{ y: 0.965, th: -118, n: { tr: 'İliak krista', en: 'Iliac crest' } }, { y: 1.10, th: -135, n: { tr: '12. kosta ucu', en: 'Tip of 12th rib' } }],
    lines: [{ y0: 1.25, y1: 0.93, th: -118, n: { tr: 'Posterior aksiller hat', en: 'Posterior axillary line' } }],
    steps: { tr: ['Hasta lateral dekübitusta, blok tarafı üstte.', 'İliak krista ile 12. kosta arası, posterior aksiller hat belirlenir.', 'Konveks prob iliak krista üzerinde transvers yerleştirilir; QL kası ve transversus abdominis aponevrozu görülür.', 'İğne in-plane, anteriordan posteriora; lokal anestezik QL\'nin anterolateral kenarına verilir.'], en: ['Patient in lateral decubitus, block side up.', 'Identify the posterior axillary line between the iliac crest and the 12th rib.', 'Place a curvilinear probe transversely above the iliac crest; QL and the transversus abdominis aponeurosis are seen.', 'Needle in-plane, anterior to posterior; local anaesthetic is given at the anterolateral border of QL.'] },
    s: ['elsh']
  },
  esp: {
    t: { tr: 'ESP bloğu (T4) – prob yerleşimi', en: 'ESP block (T4) – probe placement' },
    pose: 'prone', y: 1.355, th: -168, ax: 'sag', nd: 1, side: -1, cam: [-0.45, 0.8, -0.35],
    lm: [{ y: 1.465, th: 180, n: { tr: 'C7 spinöz çıkıntı', en: 'C7 spinous process' } }, { y: 1.36, th: 180, n: { tr: 'T4 spinöz çıkıntı', en: 'T4 spinous process' } }, { y: 1.22, th: -150, n: { tr: 'Skapula alt açısı (≈T7)', en: 'Inferior scapular angle (≈T7)' } }],
    lines: [{ y0: 1.47, y1: 1.05, th: 180, n: { tr: 'Arka orta hat', en: 'Posterior midline' } }],
    steps: { tr: ['Hasta oturur ya da yüzüstü yatar.', 'C7\'den aşağı sayılarak T4 spinöz çıkıntısı bulunur.', 'Lineer prob orta hattın yaklaşık 3 cm lateralinde parasagital yerleştirilir; T4 transvers çıkıntısı ve üzerindeki erector spinae görülür.', 'İğne in-plane, kranialden kaudale ilerletilir; uç transvers çıkıntının üzerinde, erector spinae\'nin derinindedir.'], en: ['Patient sitting or prone.', 'Count down from C7 to the T4 spinous process.', 'Place a linear probe parasagittally about 3 cm lateral to the midline; the T4 transverse process with erector spinae above it is seen.', 'Advance the needle in-plane cranial to caudal; the tip lies on the transverse process, deep to erector spinae.'] },
    s: ['forero']
  },
  peng: {
    t: { tr: 'PENG bloğu – prob yerleşimi', en: 'PENG block – probe placement' },
    pose: 'supine', y: 0.905, th: -33, ax: 'peng', nd: -1, side: -1, cam: [-0.35, 0.85, 0.4],
    lm: [{ y: 0.965, th: -55, n: { tr: 'SİAS', en: 'ASIS' } }, { y: 0.925, th: -45, n: { tr: 'AİİS', en: 'AIIS' } }, { y: 0.882, th: -22, n: { tr: 'İliopubik eminens', en: 'Iliopubic eminence' } }, { y: 0.872, th: -15, n: { tr: 'Femoral arter', en: 'Femoral artery' }, red: 1 }],
    steps: { tr: ['Hasta sırtüstü yatar.', 'SİAS, AİİS ve femoral arter nabzı belirlenir.', 'Konveks prob önce AİİS üzerinde transvers konur, sonra pubik ramusa paralel olacak şekilde yaklaşık 45° döndürülür; AİİS, iliopubik eminens, iliopsoas tendonu ve femoral arter görülür.', 'İğne in-plane, lateralden mediale; uç psoas tendonu ile pubik ramus arasındaki aralıktadır.'], en: ['Patient supine.', 'Identify the ASIS, AIIS and femoral pulse.', 'Place a curvilinear probe transversely over the AIIS, then rotate about 45° to align with the pubic ramus; AIIS, iliopubic eminence, iliopsoas tendon and femoral artery are seen.', 'Needle in-plane, lateral to medial; the tip lies between the psoas tendon and the pubic ramus.'] },
    s: ['giron', 'short']
  },
  pecs: {
    t: { tr: 'PECS II – prob yerleşimi', en: 'PECS II – probe placement' },
    pose: 'supine', armUp: 1, y: 1.375, th: 38, ax: 'pecs', nd: -1, side: 1, slide: { y: 1.30, th: 62 }, cam: [0.4, 0.85, 0.35],
    hi: ['T2'].concat(range('T3', 'T6')),
    lm: [{ y: 1.42, th: 35, n: { tr: 'Klavikula lateral 1/3', en: 'Lateral third of clavicle' } }, { y: 1.40, th: 52, n: { tr: 'Korakoid çıkıntı', en: 'Coracoid process' } }, { y: 1.29, th: 66, n: { tr: '4. kosta, ön aksiller hat', en: '4th rib, anterior axillary line' } }],
    steps: { tr: ['Hasta sırtüstü, kol 90° abdüksiyonda.', 'Klavikula lateral 1/3\'ü ve korakoid çıkıntı belirlenir.', 'Lineer prob klavikulanın altında oblik konur (PECS I: pektoralis major ile minör arası), sonra inferolaterale kaydırılarak 3.–4. kosta ve serratus anterior görülür.', 'İğne in-plane, mediokranialden laterokaudale; ikinci enjeksiyon pektoralis minör ile serratus anterior arasına yapılır.'], en: ['Patient supine with the arm abducted 90°.', 'Identify the lateral third of the clavicle and the coracoid process.', 'Place a linear probe obliquely below the clavicle (PECS I: between pectoralis major and minor), then slide inferolaterally to see the 3rd–4th ribs and serratus anterior.', 'Needle in-plane, medio-cranial to latero-caudal; the second injection goes between pectoralis minor and serratus anterior.'] },
    note: { tr: 'Hedeflenen sinirler: pektoral sinirler, interkostobrakiyal sinir, 3.–6. interkostal sinirler ve uzun torasik sinir (vurgulu bantlar, sol).', en: 'Target nerves: pectoral nerves, intercostobrachial nerve, intercostals III–VI and the long thoracic nerve (highlighted bands, left).' },
    s: ['blanco']
  }
};

/* ---------- Arayüz ---------- */
var CSS = '.a3d-ov{position:fixed;inset:0;z-index:9999;background:#0f1418;color:#eef3f5;display:flex;flex-direction:column;font:15px/1.45 system-ui,-apple-system,sans-serif}' +
  '.a3d-hd{display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top) + 8px) 12px 8px;border-bottom:1px solid #26333a}' +
  '.a3d-hd h2{flex:1;margin:0;font-size:16px;font-weight:600}.a3d-x{min-width:44px;min-height:44px;border:0;border-radius:10px;background:#22313a;color:#fff;font-size:22px}' +
  '.a3d-cv{position:relative;flex:0 0 52vh;touch-action:none;background:radial-gradient(#22323a,#0f1418)}.a3d-cv canvas{display:block;width:100%;height:100%}' +
  '.a3d-lb{position:absolute;left:0;top:0;pointer-events:none;transform:translate(-50%,-120%);background:rgba(10,20,24,.82);border:1px solid #3d5560;color:#fff;font-size:12.5px;padding:2px 7px;border-radius:6px;white-space:nowrap}' +
  '.a3d-lb.d{background:rgba(11,110,127,.9);border-color:#7fd3df}.a3d-lb.m{background:#a33;border-color:#f99}' +
  '.a3d-tb{display:flex;flex-wrap:wrap;gap:6px;padding:8px 12px;border-bottom:1px solid #26333a}.a3d-tb button{min-height:44px;padding:0 12px;border-radius:10px;border:1px solid #35505a;background:#18252c;color:#eef3f5;font-size:14px}.a3d-tb button[aria-pressed=true]{background:#0B6E7F;border-color:#7fd3df}' +
  '.a3d-in{flex:1;overflow:auto;padding:10px 14px calc(env(safe-area-inset-bottom) + 16px)}.a3d-in h3{margin:14px 0 4px;font-size:15px;color:#9fe0ea}.a3d-in p{margin:0 0 6px}.a3d-in ol{margin:4px 0;padding-left:22px}.a3d-in li.on{color:#ffe680;font-weight:600}' +
  '.a3d-in .src{font-size:13px;color:#a9b8bf}.a3d-in .src a{color:#9fe0ea}.a3d-cap{position:absolute;left:8px;right:8px;bottom:8px;background:rgba(10,20,24,.85);border-radius:8px;padding:6px 10px;font-size:14px;pointer-events:none}' +
  '.a3d-err{padding:24px}@media (prefers-reduced-motion:reduce){.a3d-lb{transition:none}}';

var ST = null; // açık görüntüleyici durumu
export function open(kind, key) {
  var spec = kind === 'p' ? PROC[key] : BLK[key]; if (!spec) return;
  close();
  if (!document.getElementById('a3d-css')) { var st = document.createElement('style'); st.id = 'a3d-css'; st.textContent = CSS; document.head.appendChild(st); }
  var ov = document.createElement('div'); ov.className = 'a3d-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', t(spec.t));
  ov.innerHTML = '<div class="a3d-hd"><h2>' + esc(t(spec.t)) + '</h2><button type="button" class="a3d-x" aria-label="' + (L === 'en' ? 'Close' : 'Kapat') + '">×</button></div>' +
    '<div class="a3d-cv"></div><div class="a3d-tb"></div><div class="a3d-in"></div>';
  document.body.appendChild(ov); document.body.style.overflow = 'hidden';
  ov.querySelector('.a3d-x').onclick = close;
  ST = { ov: ov, kind: kind, key: key, spec: spec, onkey: function (e) { if (e.key === 'Escape') close(); } };
  document.addEventListener('keydown', ST.onkey);
  ov.querySelector('.a3d-x').focus();
  try { build(ST); } catch (e) { ov.querySelector('.a3d-cv').innerHTML = '<p class="a3d-err">' + (L === 'en' ? '3D view could not be started on this device.' : '3B görünüm bu cihazda başlatılamadı.') + '</p>'; console.warn(e); }
}
export function close() {
  if (!ST) return; var s = ST; ST = null;
  cancelAnimationFrame(s.raf); if (s.ro) s.ro.disconnect();
  document.removeEventListener('keydown', s.onkey);
  if (s.renderer) { s.renderer.dispose(); s.scene.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
  s.ov.remove(); document.body.style.overflow = '';
}

function build(S) {
  var spec = S.spec, cv = S.ov.querySelector('.a3d-cv');
  var R = new THREE.WebGLRenderer({ antialias: true, alpha: true }); R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  cv.appendChild(R.domElement); S.renderer = R;
  var scene = new THREE.Scene(); S.scene = scene;
  var cam = new THREE.PerspectiveCamera(32, 1, 0.05, 20);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x334455, 1.6)); var dl = new THREE.DirectionalLight(0xffffff, 1.4); dl.position.set(1, 2, 2); scene.add(dl);
  var dl2 = new THREE.DirectionalLight(0xffffff, 0.6); dl2.position.set(-1.5, 1, -2); scene.add(dl2);

  // gövde ve pozisyon grubu
  var root = new THREE.Group(), body = new THREE.Group(); root.add(body); scene.add(root);
  var hiSet = {}, emSet = {}, side = spec.side || 0;
  (spec.hi || []).forEach(function (n) { hiSet[n] = 1; }); (spec.em || []).forEach(function (n) { emSet[n] = 1; });
  var skin = new THREE.Color(0xe7c3a6), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0, transparent: true, opacity: 1 });
  var meshes = [], cent = {};
  var armUp = spec.armUp;
  buildBody().forEach(function (pt) {
    var g = pt.g, pos = g.attributes.position, n = pos.count, lev = new Float32Array(n), col = new Float32Array(n * 3);
    for (var i = 0; i < n; i++) {
      var p = V(pos.getX(i), pos.getY(i), pos.getZ(i)), lv = LI[pt.f(p)] || 0; lev[i] = lv;
      var sx = pt.side || (p.x > 0.01 ? 1 : (p.x < -0.01 ? -1 : 0));
      var c = cent[lv] || (cent[lv] = { s: V(0, 0, 0), n: 0, ty: 0, tn: 0 }); if (!side || sx === side || !sx) { if (pt.trunk) { c.ty += p.y; c.tn++; } else if (!(pt.arm && armUp)) { c.n++; if (!c.f || p.z > c.f.z) c.f = p.clone(); } }
      g.userData.sx = g.userData.sx || []; g.userData.sx[i] = sx;
    }
    g.setAttribute('lev', new THREE.BufferAttribute(lev, 1)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    var m = new THREE.Mesh(g, mat);
    if (pt.arm && armUp && pt.side === armUp) { var piv = new THREE.Group(); piv.position.set(0.19 * armUp, 1.43, 0); m.position.set(-0.19 * armUp, -1.43, 0); piv.add(m); if (spec.armFlex) piv.rotation.x = -1.45; else piv.rotation.z = 1.45 * armUp; body.add(piv); }
    else body.add(m);
    meshes.push(m);
  });
  S.mode = 'hi'; S.reveal = 99;
  function paint(time) {
    var lvls = Object.keys(hiSet).map(function (k) { return LI[k]; }).sort(function (a, b) { return a - b; });
    meshes.forEach(function (m) {
      var g = m.geometry, lev = g.attributes.lev.array, col = g.attributes.color, sxa = g.userData.sx;
      for (var i = 0; i < lev.length; i++) {
        var lv = lev[i], name = LV[lv], c = skin.clone(), on = hiSet[name] && (!side || sxa[i] === side) && lvls.indexOf(lv) < S.reveal;
        if (S.mode === 'all') c.lerp(lvColor(lv), 0.75);
        else if (on) c.lerp(lvColor(lv), emSet[name] ? 0.95 : 0.7);
        col.setXYZ(i, c.r, c.g, c.b);
      }
      col.needsUpdate = true;
    });
  }
  paint();

  // pozisyon
  var pose = spec.pose || 'stand';
  if (pose === 'supine') { root.rotation.x = -Math.PI / 2; root.position.set(0, 0.2, 0.9); }
  else if (pose === 'prone') { root.rotation.x = Math.PI / 2; root.position.set(0, 0.2, -0.9); }
  else if (pose === 'lateral') { root.rotation.set(-Math.PI / 2, 0, 0); root.rotateOnAxis(V(0, 1, 0), Math.PI / 2); root.position.set(0, 0.3, 0.9); }
  root.updateMatrixWorld(true);

  // yapılar (organ, sinir, kesi)
  function tube(pts, r, color, op) { var cu = new THREE.CatmullRomCurve3(pts), m = new THREE.Mesh(new THREE.TubeGeometry(cu, 40, r, 8, false), new THREE.MeshStandardMaterial({ color: color, roughness: 0.5, transparent: op < 1, opacity: op || 1 })); body.add(m); return m; }
  function blob(c, s, color) { var m = new THREE.Mesh(ball(V(0, 0, 0), 1, s[0], s[1], s[2]), new THREE.MeshStandardMaterial({ color: color, roughness: 0.55 })); m.position.copy(c); body.add(m); return m; }
  var labels = [], ray = new THREE.Raycaster(), fr = 0;
  function label(p, txt, cls, occ) { var d = document.createElement('div'); d.className = 'a3d-lb' + (cls ? ' ' + cls : ''); d.textContent = txt; cv.appendChild(d); var o = { p: p, d: d, parent: body, occ: occ !== 0 }; labels.push(o); return o; }
  var ORG = {
    uterus: function () { blob(V(0, 0.99, 0.035), [0.075, 0.095, 0.06], 0xc4626d); label(V(0, 1.02, 0.11), 'Uterus', '', 0); },
    bladder: function () { blob(V(0, 0.905, 0.05), [0.04, 0.03, 0.035], 0xd9c86a); },
    pfann: function () { var pts = []; for (var i = -6; i <= 6; i++) pts.push(surf(0.905 + Math.abs(i) * 0.002, i * 5, 0.004).p); tube(pts, 0.0035, 0x8b0000, 1); label(surf(0.9, 0, 0.01).p, 'Pfannenstiel', 'm'); },
    hip: function () { blob(V(-0.09, 0.885, 0.01), [0.026, 0.026, 0.026], 0xf2ead8); var r = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.006, 8, 24, Math.PI * 1.3), new THREE.MeshStandardMaterial({ color: 0xe8dcc0 })); r.position.set(-0.09, 0.885, 0.01); r.rotation.set(0, Math.PI / 2, 0.6); body.add(r); label(V(-0.12, 0.89, 0.06), L === 'en' ? 'Hip joint' : 'Kalça eklemi', '', 0); },
    fn: function () { tube([V(-0.06, 1.0, 0.02), V(-0.075, 0.93, 0.06), V(-0.085, 0.87, 0.1), V(-0.09, 0.78, 0.07)], 0.0045, 0xf1c40f, 1); label(V(-0.085, 0.86, 0.12), L === 'en' ? 'Femoral n.' : 'Femoral s.', 'd', 0); },
    on: function () { tube([V(-0.035, 0.97, 0.0), V(-0.05, 0.9, 0.03), V(-0.06, 0.82, 0.04)], 0.0035, 0xf1c40f, 1); label(V(-0.05, 0.82, 0.07), L === 'en' ? 'Obturator n.' : 'Obturator s.', 'd', 0); },
    sn: function () { tube([V(-0.06, 0.95, -0.06), V(-0.09, 0.86, -0.07), V(-0.095, 0.7, -0.05), V(-0.098, 0.52, -0.03)], 0.006, 0xf1c40f, 1); label(V(-0.1, 0.72, -0.1), L === 'en' ? 'Sciatic n.' : 'Siyatik s.', 'd', 0); },
    lat_inc: function () { var pts = []; for (var i = 0; i <= 8; i++) { pts.push(V(-0.165 - 0.0 * i, 0.98 - i * 0.022, -0.015 + i * 0.002)); } tube(pts, 0.0035, 0x8b0000, 1); label(V(-0.18, 0.93, 0), L === 'en' ? 'Lateral incision' : 'Lateral kesi', 'm'); },
    breast: function () { blob(surf(1.27, 32, -0.01).p, [0.068, 0.062, 0.05], 0xf0b8a0); label(surf(1.27, 32, 0.05).p, L === 'en' ? 'Breast' : 'Meme'); },
    pec: function () { var m = blob(surf(1.34, 25, -0.006).p, [0.11, 0.07, 0.018], 0xb5544c); m.rotation.z = 0.35; label(surf(1.37, 18, 0.02).p, L === 'en' ? 'Pectoralis major' : 'Pektoralis major'); },
    icn: function () { [1.36, 1.31, 1.26, 1.22, 1.18].forEach(function (y, k) { var pts = []; for (var a = 100; a >= 10; a -= 10) pts.push(surf(y - (100 - a) * 0.0002, a, 0.003).p); tube(pts, 0.0018, 0xf1c40f, 0.9); }); label(surf(1.22, 95, 0.02).p, L === 'en' ? 'Intercostal nn. T2–T6' : 'İnterkostal s. T2–T6', 'd'); },
    ltn: function () { tube([surf(1.42, 95, 0.004).p, surf(1.30, 98, 0.004).p, surf(1.15, 98, 0.004).p], 0.002, 0xf1c40f, 1); label(surf(1.15, 100, 0.03).p, L === 'en' ? 'Long thoracic n.' : 'Uzun torasik s.', 'd'); },
    tdn: function () { tube([surf(1.42, 115, 0.004).p, surf(1.30, 125, 0.004).p, surf(1.15, 130, 0.004).p], 0.002, 0xf1c40f, 1); label(surf(1.15, 135, 0.03).p, L === 'en' ? 'Thoracodorsal n.' : 'Torakodorsal s.', 'd'); }
  };
  (spec.org || []).forEach(function (k) { if (ORG[k]) ORG[k](); });

  // dermatom etiketleri
  var dLabels = [];
  Object.keys(hiSet).forEach(function (n) { var c = cent[LI[n]]; if (!c) return; var p; if (c.tn > 30) p = surf(c.ty / c.tn, side ? side * 62 : -28, 0.02).p; else if (c.n) p = c.f.clone().add(V(0, 0, 0.01)); else return; var lb = label(p, n, 'd', 1); lb.fix = 1; dLabels.push(lb); });
  (spec.mark || []).forEach(function (mk) { var pts = []; var yy = { T4: 1.295 }[mk.lv]; for (var a = -80; a <= 80; a += 8) pts.push(surf(yy, a, 0.004).p); tube(pts, 0.0025, 0xffe680, 1); label(surf(yy, -60, 0.02).p, 'T4 – ' + (L === 'en' ? 'neuraxial target' : 'nöroaksiyel hedef'), 'd'); });

  // blok: landmark, prob, iğne
  var probe = null, needle = null, la = null, P0 = null, P1 = null, ax0 = null, ax1 = null;
  if (S.kind === 'b') {
    (spec.lm || []).forEach(function (l) { var s = surf(l.y, l.th, 0.006); var m = new THREE.Mesh(new THREE.SphereGeometry(0.008, 16, 12), new THREE.MeshStandardMaterial({ color: l.red ? 0xd03030 : 0xffe680, emissive: l.red ? 0x501010 : 0x554400 })); m.position.copy(s.p); body.add(m); label(s.p, t(l.n), l.red ? 'm' : ''); });
    (spec.lines || []).forEach(function (l) { var pts = []; for (var y = l.y0; y >= l.y1; y -= 0.02) pts.push(surf(y, l.th, 0.004).p); tube(pts, 0.0018, 0x9fe0ea, 0.9); label(surf((l.y0 + l.y1) / 2 + 0.08, l.th, 0.02).p, t(l.n)); });
    P0 = surf(spec.y, spec.th, 0); P1 = spec.slide ? surf(spec.slide.y, spec.slide.th, 0) : null;
    function axisFor(sp, kind) {
      var n = sp.n, up = V(0, 1, 0), tng = V(0, 1, 0).cross(n).normalize(); // transvers teğet
      if (kind === 'tr') return tng;
      if (kind === 'sag') return up.clone().sub(n.clone().multiplyScalar(up.dot(n))).normalize();
      var ang = kind === 'peng' ? -0.8 : (kind === 'pecs' ? -0.9 : 0);
      var vsag = up.clone().sub(n.clone().multiplyScalar(up.dot(n))).normalize();
      return tng.clone().multiplyScalar(Math.cos(ang)).add(vsag.multiplyScalar(Math.sin(ang))).normalize();
    }
    ax1 = axisFor(P0, spec.ax);
    ax0 = spec.ax === 'peng' ? axisFor(P0, 'tr') : ax1.clone();
    probe = new THREE.Group();
    var pm = new THREE.MeshStandardMaterial({ color: 0x2d3e48, roughness: 0.4, metalness: 0.2 });
    var foot = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.016, 0.014), new THREE.MeshStandardMaterial({ color: 0x6fd0de, roughness: 0.3 })); foot.position.y = 0.008; probe.add(foot);
    var head = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.035, 0.02), pm); head.position.y = 0.033; probe.add(head);
    var hand = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.08, 16), pm); hand.position.y = 0.09; probe.add(hand);
    var mark = new THREE.Mesh(new THREE.SphereGeometry(0.004, 8, 8), new THREE.MeshStandardMaterial({ color: 0xffe680, emissive: 0x665500 })); mark.position.set(0.032, 0.033, 0); probe.add(mark);
    body.add(probe);
    needle = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 1, 8), new THREE.MeshStandardMaterial({ color: 0xdfe6ea, metalness: 0.8, roughness: 0.2 })); body.add(needle); needle.visible = false;
    la = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ color: 0x3fd07a, transparent: true, opacity: 0.6 })); body.add(la); la.visible = false;
  }
  function placeProbe(sp, ax, lift) {
    var n = sp.n, x = ax.clone(), z = n.clone().cross(x).normalize();
    var m = new THREE.Matrix4().makeBasis(x, n, z); probe.quaternion.setFromRotationMatrix(m);
    probe.position.copy(sp.p).addScaledVector(n, lift + 0.003);
  }

  // kamera ve döndürme
  var tgt = V(0, 0, 0), yaw = 0, pitch = 0.12, dist = 2.6;
  function worldOf(p) { return body.localToWorld(p.clone()); }
  if (S.kind === 'b') { tgt = worldOf(P0.p); var cdir = V(spec.cam[0], spec.cam[1], spec.cam[2]).normalize(); yaw = Math.atan2(cdir.x, cdir.z); pitch = Math.asin(cdir.y); dist = 0.85; }
  else { tgt = V(0, 1.0, 0); if (S.key === 'cs' || S.key === 'tha') { tgt.y = 0.98; dist = 1.6; } if (S.key === 'breast_major') { dist = 1.3; yaw = 0.45; } if (S.key === 'tha') yaw = -0.7; }
  if (S.kind === 'p' && S.key === 'breast_major') { tgt.set(0.08, 1.28, 0); }
  var home = { yaw: yaw, pitch: pitch, dist: dist };
  var drag = null, autoRot = false;
  R.domElement.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY }; R.domElement.setPointerCapture(e.pointerId); });
  R.domElement.addEventListener('pointermove', function (e) { if (!drag) return; yaw -= (e.clientX - drag.x) * 0.008; pitch = Math.max(-1.4, Math.min(1.4, pitch + (e.clientY - drag.y) * 0.006)); drag = { x: e.clientX, y: e.clientY }; });
  R.domElement.addEventListener('pointerup', function () { drag = null; });
  R.domElement.addEventListener('wheel', function (e) { e.preventDefault(); dist = Math.max(0.35, Math.min(4, dist * (e.deltaY > 0 ? 1.1 : 0.9))); }, { passive: false });
  var pinch = null;
  R.domElement.addEventListener('touchstart', function (e) { if (e.touches.length === 2) { drag = null; pinch = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); } }, { passive: true });
  R.domElement.addEventListener('touchmove', function (e) { if (e.touches.length === 2 && pinch) { var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); dist = Math.max(0.35, Math.min(4, dist * pinch / d)); pinch = d; } }, { passive: true });

  // araç çubuğu
  var tb = S.ov.querySelector('.a3d-tb'), info = S.ov.querySelector('.a3d-in');
  function btn(lbl, fn, pressed) { var b = document.createElement('button'); b.type = 'button'; b.textContent = lbl; if (pressed != null) b.setAttribute('aria-pressed', pressed ? 'true' : 'false'); b.onclick = function () { fn(b); }; tb.appendChild(b); return b; }
  var V3 = { front: [0, 0.12], back: [Math.PI, 0.12], left: [Math.PI / 2, 0.1], right: [-Math.PI / 2, 0.1] };
  if (S.kind === 'p') {
    btn(L === 'en' ? 'Front' : 'Ön', function () { yaw = V3.front[0]; pitch = V3.front[1]; });
    btn(L === 'en' ? 'Back' : 'Arka', function () { yaw = V3.back[0]; pitch = V3.back[1]; });
    btn(L === 'en' ? 'Right side' : 'Sağ yan', function () { yaw = V3.right[0]; pitch = V3.right[1]; });
    btn(L === 'en' ? 'Left side' : 'Sol yan', function () { yaw = V3.left[0]; pitch = V3.left[1]; });
    btn(L === 'en' ? 'All dermatomes' : 'Tüm dermatomlar', function (b) { S.mode = S.mode === 'all' ? 'hi' : 'all'; b.setAttribute('aria-pressed', S.mode === 'all' ? 'true' : 'false'); paint(); }, false);
    var seeB = btn(L === 'en' ? 'See-through' : 'Saydam', function (b) { var on = mat.opacity === 1; mat.opacity = on ? 0.42 : 1; mat.depthWrite = !on; b.setAttribute('aria-pressed', on ? 'true' : 'false'); }, false); if (spec.org && spec.org.some(function (k) { return /uterus|hip/.test(k); })) seeB.click();
  } else {
    btn(L === 'en' ? 'Replay' : 'Yeniden oynat', function () { S.t0 = performance.now(); });
    btn(L === 'en' ? 'Reset view' : 'Görünümü sıfırla', function () { yaw = home.yaw; pitch = home.pitch; dist = home.dist; });
    btn(L === 'en' ? 'Zoom out' : 'Uzaklaş', function () { dist = Math.min(4, dist * 1.6); });
  }
  btn(L === 'en' ? 'Auto-rotate' : 'Otomatik döndür', function (b) { autoRot = !autoRot; b.setAttribute('aria-pressed', autoRot ? 'true' : 'false'); }, false);

  // bilgi paneli
  var h = '';
  var disc = L === 'en' ? 'Schematic model; not a real patient image. Dermatome borders vary between individuals and overlap. Clinical judgment prevails.' : 'Şematik maket; gerçek hasta görüntüsü değildir. Dermatom sınırları kişiden kişiye değişir ve örtüşür. Hekim kararı esastır.';
  if (S.kind === 'p') {
    h += '<p class="src">' + (L === 'en' ? 'Coloured bands: dermatomes related to this surgery (darker = incision). Drag to rotate, pinch to zoom.' : 'Renkli bantlar: bu cerrahiyle ilgili dermatomlar (koyu olanlar kesi bölgesi). Döndürmek için sürükleyin, yakınlaştırmak için iki parmak kullanın.') + '</p>';
    spec.sec.forEach(function (s) { h += '<h3>' + esc(t(s.h)) + '</h3><p>' + esc(t(s.b)) + '</p>'; });
  } else {
    h += '<h3>' + (L === 'en' ? 'Steps' : 'Adımlar') + '</h3><ol class="a3d-st">' + spec.steps[L].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
    if (spec.note) h += '<p>' + esc(t(spec.note)) + '</p>';
    h += '<p class="src">' + (L === 'en' ? 'Yellow dot on the probe: orientation marker. Green: local anaesthetic.' : 'Probdaki sarı nokta: yön işareti. Yeşil: lokal anestezik.') + '</p>';
  }
  var ks = []; (spec.s || []).forEach(function (k) { if (ks.indexOf(k) < 0) ks.push(k); }); (spec.sec || []).forEach(function (s) { s.s.forEach(function (k) { if (ks.indexOf(k) < 0) ks.push(k); }); });
  if (ks.indexOf('lee') < 0) ks.push('lee');
  h += '<h3>' + (L === 'en' ? 'Sources' : 'Kaynaklar') + '</h3><ul class="src">' + ks.map(srcHtml).join('') + '</ul><p class="src">' + disc + '</p>';
  info.innerHTML = h;
  var cap = null; if (S.kind === 'b') { cap = document.createElement('div'); cap.className = 'a3d-cap'; cv.appendChild(cap); }

  // yeniden boyutlandırma
  function rs() { var w = cv.clientWidth, hh = cv.clientHeight; R.setSize(w, hh, false); cam.aspect = w / hh; cam.updateProjectionMatrix(); }
  S.ro = new ResizeObserver(rs); S.ro.observe(cv); rs();

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  S.t0 = performance.now(); var lastStep = -1, lastRev = -1;
  var stepsEl = info.querySelectorAll('.a3d-st li');
  function loop(now) {
    S.raf = requestAnimationFrame(loop);
    var el = reduce ? 99 : (now - S.t0) / 1000;
    if (autoRot && !drag) yaw += 0.006;
    // cerrahi: dermatomları sırayla göster
    if (S.kind === 'p') { var rv = Math.floor(el / 0.35); if (rv !== lastRev && rv <= 30) { lastRev = rv; S.reveal = rv; paint(); } }
    // blok animasyonu (12 sn döngü)
    if (S.kind === 'b') {
      var T = el % 13, step = T < 2 ? 0 : T < 4 ? 1 : T < 7.5 ? 2 : 3;
      var lift = T < 4 ? 0.25 : T < 5.5 ? 0.25 * (1 - (T - 4) / 1.5) : 0;
      var ax = ax1, sp = P0;
      if (spec.ax === 'peng') { var f = Math.max(0, Math.min(1, (T - 5.8) / 1.5)); ax = ax0.clone().lerp(ax1, f).normalize(); }
      if (P1) { var g2 = Math.max(0, Math.min(1, (T - 6) / 1.5)); sp = { p: P0.p.clone().lerp(P1.p, g2), n: P0.n.clone().lerp(P1.n, g2).normalize() }; }
      placeProbe(sp, ax, lift); probe.visible = T >= 3.5 || step >= 2;
      var nf = Math.max(0, Math.min(1, (T - 8) / 2.2));
      needle.visible = nf > 0; la.visible = T > 10.2;
      if (nf > 0) {
        var dir = ax.clone().multiplyScalar(spec.nd), start = sp.p.clone().addScaledVector(dir, 0.11).addScaledVector(sp.n, 0.05);
        var tip = sp.p.clone().addScaledVector(dir, 0.006).addScaledVector(sp.n, -0.018);
        var cur = start.clone().lerp(tip, nf), mid = start.clone().add(cur).multiplyScalar(0.5), len = start.distanceTo(cur) + 0.03;
        needle.position.copy(mid); needle.scale.set(1, len, 1);
        needle.quaternion.setFromUnitVectors(V(0, 1, 0), cur.clone().sub(start).normalize());
        if (la.visible) { var k = Math.min(1, (T - 10.2) / 1.5); la.position.copy(tip); la.scale.set(0.006 + 0.03 * k, 0.003 + 0.004 * k, 0.006 + 0.03 * k); la.quaternion.setFromUnitVectors(V(0, 1, 0), sp.n); }
      }
      if (step !== lastStep) { lastStep = step; stepsEl.forEach(function (li, i) { li.className = i === step ? 'on' : ''; }); cap.textContent = (step + 1) + '. ' + spec.steps[L][step]; }
      tgt = worldOf(sp.p);
    }
    var cx = tgt.x + dist * Math.cos(pitch) * Math.sin(yaw), cy = tgt.y + dist * Math.sin(pitch), cz = tgt.z + dist * Math.cos(pitch) * Math.cos(yaw);
    cam.position.set(cx, cy, cz); cam.lookAt(tgt);
    R.render(scene, cam);
    var w = cv.clientWidth, hh = cv.clientHeight; fr++;
    labels.forEach(function (o) {
      var wp = o.parent.localToWorld(o.p.clone()), v = wp.clone().project(cam);
      var toCam = cam.position.clone().sub(wp).normalize(), fwd = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
      o.d.style.display = fwd ? '' : 'none';
      o.d.style.left = ((v.x + 1) / 2 * w) + 'px'; o.d.style.top = ((1 - v.y) / 2 * hh) + 'px';
      if (fwd && o.occ && fr % 4 === 0) { ray.set(cam.position, wp.clone().sub(cam.position).normalize()); var hit = ray.intersectObjects(meshes, false)[0]; o.hid = hit && hit.distance < cam.position.distanceTo(wp) - 0.025; }
      o.d.style.opacity = (o.occ && o.hid) ? '0' : '1';
    });
    var placed = [];
    labels.filter(function (o) { return o.fix; }).concat(labels.filter(function (o) { return !o.fix; })).forEach(function (o) {
      if (o.d.style.display === 'none' || o.d.style.opacity === '0') return;
      var x = parseFloat(o.d.style.left), y = parseFloat(o.d.style.top), wd = o.d.offsetWidth, ht = o.d.offsetHeight + 2;
      for (var k = 0; k < 8; k++) { var clash = placed.some(function (q) { return Math.abs(q.x - x) < (q.w + wd) / 2 + 2 && Math.abs(q.y - y) < ht; }); if (!clash) break; if (o.fix) x += (k % 2 ? -1 : 1) * (wd + 4) * (k + 1); else y += ht; }
      o.d.style.top = y + 'px'; o.d.style.left = x + 'px'; placed.push({ x: x, y: y, w: wd });
    });
  }
  S.raf = requestAnimationFrame(loop);
}
