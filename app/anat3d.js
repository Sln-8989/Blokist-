/* BlokNavi – 3B anatomi (cerrahi) ve prob yerleşimi (blok) görüntüleyici.
   Şematik maket; dermatom sınırları Lee ve ark. 2008 kanıta dayalı haritasından basitleştirilmiştir.
   three.js (MIT) yalnız bu pencere açıldığında yüklenir. */
import * as THREE from './vendor/three.module.min.js';
import { setAtlasLook, inkAdd, ATLAS_CSS, atlasPref, saveAtlasPref } from './atlas-style.js';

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
  blanco11: { a: 'Blanco R. Anaesthesia 2011;66:847-8', d: '10.1111/j.1365-2044.2011.06838.x' },
  blanco: { a: 'Blanco R, Fajardo M, Parras Maldonado T. Rev Esp Anestesiol Reanim 2012;59:470-5', d: '10.1016/j.redar.2012.07.003' },
  stoving: { a: 'Støving K ve ark. Reg Anesth Pain Med 2015;40:355-62', d: '10.1097/AAP.0000000000000252' },
  lu: { a: 'Lu Y ve ark. Minerva Anestesiol 2019;85:1273-80', d: '10.23736/S0375-9393.19.13656-5' },
  zhang: { a: 'Zhang J ve ark. BMC Anesthesiol 2020;20:88', d: '10.1186/s12871-020-01002-0' },
  sorenstua: { a: 'Sørenstua M ve ark. Reg Anesth Pain Med 2023;48:74-9', d: '10.1136/rapm-2022-104012' },
  chin: { a: 'Chin KJ, El-Boghdadly K. Can J Anaesth 2021;68:387-408', d: '10.1007/s12630-020-01875-2' },
  kim: { a: 'Kim JY ve ark. Anesth Analg 2023;136:597-604', d: '10.1213/ANE.0000000000006364' },
  diwan: { a: 'Diwan S ve ark. J Anesth 2024;38:445-54', d: '10.1007/s00540-024-03333-5' },
  balocco: { a: 'Balocco AL ve ark. Reg Anesth Pain Med 2025;50:588-91', d: '10.1136/rapm-2024-105459' },
  gautier: { a: 'Gautier P ve ark. Reg Anesth Pain Med 2026', d: '10.1136/rapm-2026-107853' },
  blanco13: { a: 'Blanco R ve ark. Anaesthesia 2013;68:1107-13', d: '10.1111/anae.12344' },
  pangth: { a: 'Pangthipampai P ve ark. J Clin Anesth 2025;101:111718', d: '10.1016/j.jclinane.2024.111718' },
  elsh16: { a: 'Elsharkawy H ve ark. Anaesthesia 2016;71:856-7', d: '10.1111/anae.13498' },
  tulgar23: { a: 'Tulgar S ve ark. Cureus 2023;15:e34582', d: '10.7759/cureus.34582' },
  hebbard08: { a: 'Hebbard P. Anesth Analg 2008;106:674-5', d: '10.1213/ane.0b013e318161a88f' },
  hebbard10: { a: 'Hebbard PD ve ark. Reg Anesth Pain Med 2010;35:436-41', d: '10.1097/AAP.0b013e3181e66702' },
  bilge23: { a: 'Bilge A ve ark. BMC Anesthesiol 2023;23:139', d: '10.1186/s12871-023-02106-z' },
  tanaka22: { a: 'Tanaka N ve ark. BMC Anesthesiol 2022;22:107', d: '10.1186/s12871-022-01652-2' },
  tanaka24: { a: 'Tanaka N ve ark. BMC Anesthesiol 2024;24:478', d: '10.1186/s12871-024-02878-y' },
  elsh21: { a: 'Elsharkawy H ve ark. Pain Med 2021;22:2436-42', d: '10.1093/pm/pnab296' },
  tulgar23b: { a: 'Tulgar S ve ark. J Clin Anesth 2023;89:111163', d: '10.1016/j.jclinane.2023.111163' },
  hebbard09: { a: 'Hebbard PD. Can J Anaesth 2009;56:618-20', d: '10.1007/s12630-009-9110-1' },
  chin11: { a: 'Chin KJ ve ark. Anesthesiology 2011;115:94-101', d: '10.1097/ALN.0b013e31821a8ad4' },
  chin11r: { a: 'Chin KJ, Karmakar MK, Peng P. Anesthesiology 2011;114:1459-85', d: '10.1097/ALN.0b013e318210f9f8' },
  broad00: { a: 'Broadbent CR ve ark. Anaesthesia 2000;55:1122-6', d: '10.1046/j.1365-2044.2000.01547-4.x' },
  karmak09: { a: 'Karmakar MK ve ark. Br J Anaesth 2009;102:845-54', d: '10.1093/bja/aep079' },
  conroy13: { a: 'Conroy PH ve ark. Anesthesiol Res Pract 2013;2013:525818', d: '10.1155/2013/525818' },
  krediet15: { a: 'Krediet AC ve ark. Anesthesiology 2015;123:459-74', d: '10.1097/ALN.0000000000000747' },
  ahisk17: { a: 'Ahiskalioglu A ve ark. Can J Anaesth 2017;64:775-6', d: '10.1007/s12630-017-0851-y' },
  strid17: { a: 'Strid JMC ve ark. Br J Anaesth 2017;118:430-8', d: '10.1093/bja/aew464' },
  hand15: { a: 'Hand WR ve ark. Can J Anaesth 2015;62:1196-200', d: '10.1007/s12630-015-0431-y' },
  dam17: { a: 'Dam M ve ark. Anesth Analg 2017;125:303-12', d: '10.1213/ANE.0000000000001922' },
  adhik17: { a: 'Adhikary SD ve ark. Anaesthesia 2017;72:73-9', d: '10.1111/anae.13647' },
  renes09: { a: 'Renes SH ve ark. Reg Anesth Pain Med 2009;34:498-502', d: '10.1097/AAP.0b013e3181b49256' },
  kim19: { a: 'Kim DH ve ark. Anesthesiology 2019;131:521-33', d: '10.1097/ALN.0000000000002841' },
  tran17: { a: 'Tran DQH ve ark. Reg Anesth Pain Med 2017;42:32-8', d: '10.1097/AAP.0000000000000529' },
  techasuk14: { a: 'Techasuk W ve ark. Anesth Analg 2014;118:1363-9', d: '10.1213/ANE.0000000000000224' },
  tanchin24: { a: 'Tan J, Chin KJ. How I do it: transversalis fascia plane block. ASRA Pain Medicine News 2024;49', u: 'https://doi.org/10.52211/asra050124.008' },
  kang18: { a: 'Kang RA ve ark. Reg Anesth Pain Med 2018;43:720-4', d: '10.1097/AAP.0000000000000795' },
  tran11: { a: 'Tran DQH ve ark. Reg Anesth Pain Med 2011;36:466-9', d: '10.1097/AAP.0b013e3182289f59' },
  li17: { a: 'Li JW ve ark. Reg Anesth Pain Med 2017;42:233-40', d: '10.1097/AAP.0000000000000566' },
  dinge07: { a: 'Dingemans E ve ark. Anesth Analg 2007;104:1275-80', d: '10.1213/01.ane.0000226101.63736.20' },
  gili19: { a: 'Gili S ve ark. Clin Anat 2019;32:2-8', d: '10.1002/ca.23225' },
  zhu18: { a: 'Zhu W ve ark. BMC Anesthesiol 2018;18:143', d: '10.1186/s12871-018-0584-7' },
  bao18: { a: 'Bao N ve ark. Clin Ther 2018;40:1014-22', d: '10.1016/j.clinthera.2018.04.018' },
  karmak07: { a: 'Karmakar MK ve ark. Br J Anaesth 2007;98:390-5', d: '10.1093/bja/ael364' },
  auyong18: { a: 'Auyong DB ve ark. Anesthesiology 2018;129:47-57', d: '10.1097/ALN.0000000000002208' },
  salab16: { a: 'Sala-Blanch X ve ark. Reg Anesth Pain Med 2016;41:387-91', d: '10.1097/AAP.0000000000000393' },
  laband24: { a: 'Labandeyra H ve ark. J Clin Anesth 2024;96:111469', d: '10.1016/j.jclinane.2024.111469' },
  narouze14: { a: 'Narouze S. Curr Pain Headache Rep 2014;18:424', d: '10.1007/s11916-014-0424-5' },
  kim18scp: { a: 'Kim JS ve ark. Korean J Anesthesiol 2018;71:274-88', d: '10.4097/kja.d.18.00143' },
  seidel15: { a: 'Seidel R ve ark. Anaesthesist 2015;64:446-50', d: '10.1007/s00101-015-0018-6' },
  pandit03: { a: 'Pandit JJ ve ark. Br J Anaesth 2003;91:733-5', d: '10.1093/bja/aeg250' },
  tran10scp: { a: 'Tran DQH ve ark. Reg Anesth Pain Med 2010;35:539-43', d: '10.1097/AAP.0b013e3181faa11c' },
  opperer22: { a: 'Opperer M ve ark. Reg Anesth Pain Med 2022;47:205-11', d: '10.1136/rapm-2021-102851' },
  pandit07: { a: 'Pandit JJ ve ark. Br J Anaesth 2007;99:159-69', d: '10.1093/bja/aem160' },
  ho18cp: { a: 'Ho B ve ark. J Emerg Med 2018;55:87-95', d: '10.1016/j.jemermed.2018.04.030' },
  gofeld09: { a: 'Gofeld M ve ark. Reg Anesth Pain Med 2009;34:475-9', d: '10.1097/AAP.0b013e3181b494de' },
  bhatia12: { a: 'Bhatia A ve ark. Can J Anaesth 2012;59:1040-7', d: '10.1007/s12630-012-9779-4' },
  siegent12: { a: 'Siegenthaler A ve ark. Reg Anesth Pain Med 2012;37:224-7', d: '10.1097/AAP.0b013e31823d40fe' },
  samrid24: { a: 'Samrid R ve ark. Surg Radiol Anat 2024;47:26', d: '10.1007/s00276-024-03533-4' },
  vermey19: { a: 'Vermeylen K ve ark. Reg Anesth Pain Med 2019;44:483-91', d: '10.1136/rapm-2018-100092' },
  sorens26: { a: 'Sørensen JK ve ark. Reg Anesth Pain Med 2026;51:924-30', d: '10.1136/rapm-2025-106557' },
  manick09: { a: 'Manickam B ve ark. Reg Anesth Pain Med 2009;34:578-80', d: '10.1097/AAP.0b013e3181bfbf84' },
  tran18: { a: 'Tran J ve ark. Reg Anesth Pain Med 2018;43:407-14', d: '10.1097/AAP.0000000000000778' },
  delbos19: { a: 'Delbos A ve ark. Best Pract Res Clin Anaesthesiol 2019;33:79-93', d: '10.1016/j.bpa.2019.05.002' },
  karmak21: { a: 'Karmakar MK ve ark. Reg Anesth Pain Med 2021;46:268-75', d: '10.1136/rapm-2020-101709' },
  tran19ip: { a: 'Tran J ve ark. Reg Anesth Pain Med 2019;44:234-8 (IPACK kadavra)', d: '10.1136/rapm-2018-100355' },
  ipackrv26: { a: 'Proksimal ve distal IPACK: sonografik rehber (hasta pozisyonları). WFUMB Ultrasound Open 2026;4:100111', d: '10.1016/j.wfumbo.2026.100111' },
  pasc22: { a: 'Pascarella G ve ark. Anaesth Rep 2022;10:e12165', d: '10.1002/anr3.12165' },
  atalay23: { a: 'Atalay YO ve ark. Minerva Anestesiol 2023 (PASC kadavra boya yayılımı)', d: '10.23736/S0375-9393.22.16943-9' },
  govend24: { a: 'Govender-Davies S ve ark. Anat Cell Biol 2024;57:229-37', d: '10.5115/acb.23.274' },
  gupta17: { a: 'Gupta G ve ark. US Army Med Dep J 2017;(2-17):33-8', pm: '28853117' },
  salem23: { a: 'Salem H ve ark. Medicina (Kaunas) 2023;59:893', d: '10.3390/medicina59050893' },
  ohgoshi18: { a: 'Ohgoshi Y ve ark. JA Clin Rep 2018;4:65', d: '10.1186/s40981-018-0204-z' },
  sauter15: { a: 'Sauter AR ve ark. Eur J Anaesthesiol 2015;32:764-70', d: '10.1097/EJA.0000000000000265' },
  he23: { a: 'He J ve ark. BMC Anesthesiol 2023;23:372', d: '10.1186/s12871-023-02332-5' },
  bourg24: { a: 'Bourgeois C ve ark. PROSPECT laparoskopik kolesistektomi. Eur J Anaesthesiol 2024;41:841-55', d: '10.1097/EJA.0000000000002047' },
  appy_ma: { a: 'Ammeter D ve ark. Surg Endosc 2026;40:4115-25', d: '10.1007/s00464-026-12683-y' },
  appy_sr: { a: 'Hamill JK ve ark. Surg Endosc 2017;31:2357-65', d: '10.1007/s00464-016-5274-2' },
  vasques19: { a: 'Vasques F ve ark. Minerva Anestesiol 2019;85:15-20', d: '10.23736/S0375-9393.18.12479-5' },
  dost25: { a: 'Dost B ve ark. Minerva Anestesiol 2025;91:564-72', d: '10.23736/S0375-9393.25.18771-3' },
  caglar25: { a: 'Caglar O ve ark. Ir J Med Sci 2025;194:2377-82', d: '10.1007/s11845-025-04088-y' },
  chin17: { a: 'Chin KJ ve ark. Reg Anesth Pain Med 2017;42:133-83', d: '10.1097/AAP.0000000000000545' },
  rozen08: { a: 'Rozen WM ve ark. Clin Anat 2008;21:325-33', d: '10.1002/ca.20621' },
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
/* Gövde dermatomları (Lee 2008'den basitleştirilmiş). Önde yüzey işaretleri (T4 meme başı, T6 ksifoid, T10 umbilikus, L1 kasık),
   arkada omurga seviyeleri (C7 ≈ 1,47; skapula alt açısı T7 ≈ 1,33; T12 ≈ 1,19; iliak krista ≈ L4). Bantlar yandan eğimle birleşir. */
/* Ön yüz alt sınırları (2026-12-09 düzeltme): meme başı T4, ksifoid T6, umbilikus T10, kasık L1 bantlarının içine düşer */
var DA = { T2: 1.37, T3: 1.32, T4: 1.27, T5: 1.23, T6: 1.19, T7: 1.15, T8: 1.11, T9: 1.065, T10: 1.015, T11: 0.97, T12: 0.93, L1: 0.89 };
var DP = { T2: 1.455, T3: 1.43, T4: 1.405, T5: 1.38, T6: 1.355, T7: 1.33, T8: 1.305, T9: 1.28, T10: 1.25, T11: 1.22, T12: 1.19, L1: 1.16, L2: 1.13, L3: 1.10, L4: 1.06, L5: 1.02, S1: 0.985, S2: 0.0 };
var DORD = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12', 'L1', 'L2', 'L3', 'L4', 'L5', 'S1', 'S2'];
/* Segment bandının üst ve alt sınırı, gövde açısı th'de (°): önde DA, arkada DP, yandan eğimle birleşir (trunkLv ile aynı). Yayılım çizimleri için. */
function segTop(k, th) { var a = th * Math.PI / 180, post = (1 - Math.cos(a)) / 2, w = post * post * (3 - 2 * post), A = DA[k] != null ? DA[k] : 0.0; return A + (DP[k] - A) * w; }
function segBand(k, th) { var i = DORD.indexOf(k); return [segTop(k, th), i >= 0 && i < DORD.length - 1 ? segTop(DORD[i + 1], th) : segTop(k, th) - 0.03]; }
function trunkLv(p) {
  if (p.y > 1.42 && p.z > -0.03) return p.y > 1.50 ? 'C3' : 'C4';
  if (p.y > 1.47) return p.y > 1.50 ? 'C3' : 'C4';
  var post = (1 - Math.cos(Math.atan2(p.x, p.z))) / 2, w = post * post * (3 - 2 * post);
  if (w > 0.8 && Math.abs(p.x) < 0.035 && p.y < 0.95) return 'S3';
  for (var i = 0; i < DORD.length; i++) { var k = DORD[i], a = DA[k] != null ? DA[k] : 0.0, b = DP[k], top = a + (b - a) * w; if (p.y > top) { if (DA[k] == null && w < 0.35) return 'L1'; return k === 'T2' && p.y > 1.42 ? 'C4' : k; } }
  return 'S2';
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
  // burun: hastanın yüzünün hangi yöne baktığı (supin/prone) anlaşılsın
  (function () { var ng = new THREE.ConeGeometry(0.016, 0.035, 12); ng.rotateX(Math.PI / 2); ng.translate(0, 1.655, 0.108); parts.push({ g: ng, f: function () { return 'V'; } }); })();
  // sırt işaretleri: spinöz çıkıntılar ve skapulalar (hastanın sırtı/önü ayırt edilsin)
  for (var vy = 1.46; vy > 0.96; vy -= 0.035) (function (yy) { var q = surf(yy, 180, -0.004).p; parts.push({ g: ball(q, 0.009, 1, 0.8, 0.9), trunk: 1, f: trunkLv }); })(vy);
  [-1, 1].forEach(function (sd) { var q = surf(1.385, 150 * sd, -0.012).p; var sg = ball(V(0, 0, 0), 1, 0.055, 0.075, 0.016); sg.rotateY(0.45 * sd); sg.translate(q.x, q.y, q.z); parts.push({ g: sg, trunk: 1, f: trunkLv }); });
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
    parts.push({ g: limb(Hp, K, 0.085, 0.056), side: sd, leg: 'thigh', f: function (p) { var r = rel(p, Hp, K); if (r.ant < -0.35) return r.t < 0.12 && r.lat > 0 ? 'L2' : 'S2'; if (r.t < 0.14) return r.lat > 0.3 ? 'L1' : (r.lat < -0.4 ? 'L2' : 'L1'); return r.t < 0.6 ? 'L2' : 'L3'; } });
    parts.push({ g: ball(K, 0.057), side: sd, leg: 'thigh', f: function () { return 'L3'; } });
    parts.push({ g: limb(K, A, 0.056, 0.036), side: sd, leg: 'lower', f: function (p) { var r = rel(p, K, A); if (r.t < 0.08) return 'L3'; if (r.ant < -0.3) return r.lat > 0 ? 'S1' : 'S2'; return r.lat < -0.15 ? 'L4' : 'L5'; } });
    parts.push({ g: ball(A, 0.037), side: sd, leg: 'lower', f: function (p) { return (p.x - A.x) * sd < -0.01 ? 'L4' : (p.z < -0.01 ? 'S1' : 'L5'); } });
    var fg = ball(V(0, 0, 0), 1, 0.042, 0.042, 0.12); fg.translate(A.x + 0.002 * sd, 0.045, 0.055);
    parts.push({ g: fg, side: sd, leg: 'lower', f: function (p) { var u = (p.x - A.x) * sd; if (u < -0.018) return 'L4'; if (u > 0.018 || p.z < 0.0 || p.y < 0.02) return 'S1'; return 'L5'; } });
  });
  return parts;
}


/* Uzuv yüzeyinde nokta: seg = arm|fore|thigh|leg, sd -1 sağ / +1 sol, t 0→1 proksimalden distale, ang 0 ön, 90 lateral, -90 medial, 180 arka */
function segDef(seg, sd) {
  var S = V(0.20 * sd, 1.43, -0.005), E = V(0.245 * sd, 1.15, -0.01), W = V(0.275 * sd, 0.905, 0.02);
  var Hp = V(0.088 * sd, 0.90, 0), K = V(0.098 * sd, 0.49, 0.012), A = V(0.10 * sd, 0.085, -0.005);
  return { arm: [S, E, 0.050, 0.040], fore: [E, W, 0.040, 0.030], thigh: [Hp, K, 0.085, 0.056], leg: [K, A, 0.056, 0.036], neck: [V(0, 1.47, -0.005), V(0, 1.58, 0), 0.058, 0.052] }[seg];
}
function limbPt(seg, sd, tt, ang, off) {
  var d = segDef(seg, sd), A = d[0], B = d[1], ax = B.clone().sub(A), len = ax.length(); ax.normalize();
  var ant = V(0, 0, 1).sub(ax.clone().multiplyScalar(ax.z)).normalize();
  var lx = V(sd, 0, 0); var lat = lx.sub(ax.clone().multiplyScalar(ax.dot(lx))).sub(ant.clone().multiplyScalar(ant.dot(lx))).normalize();
  var a = ang * Math.PI / 180, n = ant.clone().multiplyScalar(Math.cos(a)).add(lat.multiplyScalar(Math.sin(a))).normalize();
  var r = d[2] + (d[3] - d[2]) * tt + (off == null ? 0.003 : off);
  return { p: A.clone().addScaledVector(ax, len * tt).addScaledVector(n, r), n: n, a: ax.clone() };
}
/* Ayak: u 0 topuk → 1 parmak, ang 0 sırt, 90 lateral, -90 medial, 180 taban */
function footPt(sd, u, ang) {
  var c = V(0.10 * sd + 0.002 * sd, 0.045, 0.055), z = c.z + (u * 2 - 1) * 0.12 * 0.92, f = Math.sqrt(Math.max(0, 1 - Math.pow((z - c.z) / 0.12, 2)));
  var a = ang * Math.PI / 180, n = V(Math.sin(a) * sd, Math.cos(a), 0);
  return { p: V(c.x + Math.sin(a) * sd * (0.042 * f + 0.003), c.y + Math.cos(a) * (0.042 * f + 0.003), z), n: n };
}
/* Nokta tanımı: ['s',y,th] gövde · ['l',seg,sd,t,ang] uzuv · ['f',sd,u,ang] ayak */
function brOff(y, th) { var dy = (y - 1.27) / 0.062, dx = (th - 32) * Math.PI / 180 * 0.17 / 0.068, k = 1 - dy * dy - dx * dx; return k > 0 ? 0.05 * Math.sqrt(k) - 0.004 : 0.004; }
function ptOf(q) { var r = ptOf0(q); r.k = q[0]; return r; }
function ptOf0(q) { return q[0] === 's' ? surf(q[1], q[2], q[3] === 'br' ? brOff(q[1], q[2]) : 0.004) : q[0] === 'l' ? limbPt(q[1], q[2], q[3], q[4]) : footPt(q[1], q[2], q[3]); }
function interp(a, b, k) {
  if (a[0] !== b[0]) return k < 0.5 ? a : b;
  if (a[0] === 's') return ['s', a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  if (a[0] === 'l') return a[1] === b[1] ? ['l', a[1], a[2], a[3] + (b[3] - a[3]) * k, a[4] + (b[4] - a[4]) * k] : (k < 0.5 ? a : b);
  return ['f', a[1], a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k];
}
function densify(pts) { var o = []; for (var i = 0; i < pts.length - 1; i++) for (var k = 0; k < 6; k++) o.push(interp(pts[i], pts[i + 1], k / 6)); o.push(pts[pts.length - 1]); return o; }

/* ---------- Cerrahi içerikleri ---------- */
var PROC = {
  chole: {
    t: { tr: 'Laparoskopik kolesistektomi – anatomi ve innervasyon', en: 'Laparoscopic cholecystectomy – anatomy and innervation' },
    hi: range('T7', 'T10'), em: range('T7', 'T10'), side: 0, org: ['liver', 'gb'],
    sec: [
      { h: { tr: 'Port yerleri ve dermatomlar', en: 'Port sites and dermatomes' }, b: { tr: 'Dört port: umbilikal kamera portu (T10), ksifoid altı epigastrik port (T7) ve sağ subkostal iki port (T8–T9). Port yerlerinin derisi ve kasları T7–T10 interkostal sinirlerin ön ve lateral kutanöz dallarından innerve olur; bu yüzden ön karın duvarı blokları (M-TAPA, RIFPB, rektus kılıf, ESP, TAP) bu seviyeleri hedefler. TFPB ve klasik QL ağırlıkla T12–L1 alanını kapsar; üst port yerlerine ulaşmaz.', en: 'Four ports: umbilical camera port (T10), subxiphoid epigastric port (T7) and two right subcostal ports (T8–T9). The skin and muscles at the port sites are supplied by the anterior and lateral cutaneous branches of the T7–T10 intercostal nerves, so anterior abdominal wall blocks (M-TAPA, RIFPB, rectus sheath, ESP, TAP) target these levels. TFPB and classic QL mainly cover T12–L1 and do not reach the upper port sites.' }, s: ['lee', 'bourg24'] },
      { h: { tr: 'Organ (visseral) innervasyon ve yansıyan ağrı', en: 'Visceral innervation and referred pain' }, b: { tr: 'Safra kesesi ve safra yollarının visseral afferentleri çölyak pleksus ve büyük splanknik sinirlerle T5–T9 (ağırlıkla T7–T9) segmentlerine ulaşır; ağrı epigastrium ve sağ üst kadranda hissedilir. Karaciğer kapsülü ve diyafram altı periton frenik sinirden (C3–C5) innerve olur: pnömoperitoneum ve CO₂ irritasyonu ameliyat sonrası sağ omuz ağrısının nedenidir. Bu visseral ve omuz ağrısı karın duvarı bloklarıyla engellenmez; PROSPECT düşük basınçlı pnömoperitoneum, gazın aktif aspirasyonu ve intraperitoneal lokal anestezik önerir.', en: 'Visceral afferents from the gallbladder and biliary tree reach T5–T9 (mainly T7–T9) via the coeliac plexus and greater splanchnic nerves; pain is felt in the epigastrium and right upper quadrant. The liver capsule and subdiaphragmatic peritoneum are supplied by the phrenic nerve (C3–C5): pneumoperitoneum and CO2 irritation cause postoperative right shoulder pain. This visceral and shoulder pain is not prevented by abdominal wall blocks; PROSPECT recommends low-pressure pneumoperitoneum, active aspiration of gas and intraperitoneal local anaesthetic.' }, s: ['bourg24'] },
      { h: { tr: 'Miyotom', en: 'Myotomes' }, b: { tr: 'Rektus abdominis, eksternal/internal oblik ve transversus abdominis: T6–L1 ventral dalları. Diyafram: C3–C5 (frenik sinir).', en: 'Rectus abdominis, external/internal oblique and transversus abdominis: ventral rami T6–L1. Diaphragm: C3–C5 (phrenic nerve).' }, s: ['asia'] }
    ]
  },
  appy: {
    t: { tr: 'Laparoskopik apendektomi – anatomi ve innervasyon', en: 'Laparoscopic appendectomy – anatomy and innervation' },
    hi: range('T10', 'L1'), em: range('T10', 'L1'), side: 0, org: ['appx'],
    sec: [
      { h: { tr: 'Port yerleri ve dermatomlar', en: 'Port sites and dermatomes' }, b: { tr: 'Üç port: umbilikal kamera portu (T10), suprapubik port (T12–L1) ve sol alt kadran portu (T11–T12). Bu seviyeler alt interkostal, subkostal, iliohipogastrik ve ilioinguinal sinirlerden innerve olur; TAP ve TFPB bu alanı hedefler. Açık apendektomideki McBurney kesisi sağ alt kadranda T11–L1 dermatomlarına düşer.', en: 'Three ports: umbilical camera port (T10), suprapubic port (T12–L1) and left lower quadrant port (T11–T12). These levels are supplied by the lower intercostal, subcostal, iliohypogastric and ilioinguinal nerves; TAP and TFPB target this area. In open appendectomy the McBurney incision in the right lower quadrant lies in the T11–L1 dermatomes.' }, s: ['lee', 'appy_ma'] },
      { h: { tr: 'Organ (visseral) innervasyon ve yansıyan ağrı', en: 'Visceral innervation and referred pain' }, b: { tr: 'Apendiksin visseral afferentleri süperior mezenterik pleksus ve küçük splanknik sinirlerle T10–T11 segmentlerine ulaşır; erken ağrı bu yüzden umbilikus çevresinde (T10) hissedilir. İnflamasyon parietal peritona ulaşınca ağrı somatik sinirlerle (T11–L1) sağ alt kadrana yerleşir. Visseral ağrı karın duvarı bloklarıyla engellenmez; kapsam derlemesi intraperitoneal lokal anesteziği önerir.', en: 'Visceral afferents from the appendix reach T10–T11 via the superior mesenteric plexus and lesser splanchnic nerves, so early pain is felt around the umbilicus (T10). When inflammation reaches the parietal peritoneum the pain localises to the right lower quadrant via somatic nerves (T11–L1). Visceral pain is not prevented by abdominal wall blocks; a scoping review recommends intraperitoneal local anaesthetic.' }, s: ['appy_sr'] },
      { h: { tr: 'Miyotom', en: 'Myotomes' }, b: { tr: 'Rektus abdominis, eksternal/internal oblik ve transversus abdominis: T6–L1 ventral dalları; alt karın duvarı T10–L1.', en: 'Rectus abdominis, external/internal oblique and transversus abdominis: ventral rami T6–L1; lower abdominal wall T10–L1.' }, s: ['asia'] }
    ]
  },
  cs: {
    t: { tr: 'Sezaryen – anatomi ve innervasyon', en: 'Caesarean section – anatomy and innervation' },
    hi: range('T6', 'L1'), em: range('T11', 'L1'), mark: [{ lv: 'T4', tx: { tr: 'Nöroaksiyel blok için önerilen üst seviye: T4', en: 'Recommended upper level for neuraxial block: T4' } }], side: 0,
    org: ['uterus', 'bladder'],
    sec: [
      { h: { tr: 'Kesi ve dermatomlar', en: 'Incision and dermatomes' }, b: { tr: 'Pfannenstiel kesisi pubis üstündedir ve alt karın derisinde ağırlıkla T11–L1 dermatomlarına düşer (vurgulu bantlar). Anterolateral karın duvarı ve parietal periton T6–L1 segmentlerinden (interkostal, subkostal, iliohipogastrik ve ilioinguinal sinirler) innerve olur.', en: 'The Pfannenstiel incision lies above the pubis, mainly within the T11–L1 dermatomes (highlighted bands). The anterolateral abdominal wall and parietal peritoneum are supplied by T6–L1 (intercostal, subcostal, iliohypogastric and ilioinguinal nerves).' }, s: ['lee'] },
      { h: { tr: 'Organ (visseral) innervasyon', en: 'Visceral innervation' }, b: { tr: 'Uterus gövdesinin visseral afferentleri sempatik liflerle T10–L1 segmentlerine, serviks ve alt segment pelvik splanknik sinirlerle S2–S4\'e ulaşır. Periton ve uterus manipülasyonu nedeniyle nöroaksiyel blok için ders kitaplarının önerdiği üst seviye zamanla T4\'e yükselmiştir.', en: 'Visceral afferents from the uterine body travel with sympathetic fibres to T10–L1; the cervix and lower segment are supplied via pelvic splanchnic nerves (S2–S4). Because of peritoneal and uterine handling, the textbook-recommended upper level for neuraxial block has risen to T4.' }, s: ['hoyle'] },
      { h: { tr: 'Miyotom', en: 'Myotomes' }, b: { tr: 'Rektus abdominis, eksternal/internal oblik ve transversus abdominis: T6–L1 ventral dalları. Uterus düz kası otonomiktir; miyotom kavramı uygulanmaz.', en: 'Rectus abdominis, external/internal oblique and transversus abdominis: ventral rami T6–L1. Uterine smooth muscle is autonomic; the myotome concept does not apply.' }, s: [] }
    ]
  },
  tha: {
    t: { tr: 'Total kalça artroplastisi – anatomi ve innervasyon', en: 'Total hip arthroplasty – anatomy and innervation' },
    hi: range('L1', 'L3'), em: ['L2'], side: -1, org: ['hip', 'fn', 'on', 'sn'],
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
      { h: { tr: 'Meme derisi ve dermatomlar', en: 'Breast skin and dermatomes' }, b: { tr: 'Meme derisi T2–T6 interkostal sinirlerin anterior ve lateral kutanöz dallarından, üst kısmı supraklaviküler sinirlerden (C3–C4) innerve olur. Aksilla ve kolun medial yüzü interkostobrakiyal sinirdendir (T2). Vurgu sol taraftadır.', en: 'Breast skin is supplied by the anterior and lateral cutaneous branches of the T2–T6 intercostal nerves, the upper part by the supraclavicular nerves (C3–C4). The axilla and inner arm are supplied by the intercostobrachial nerve (T2). Highlight is on the left side.' }, s: ['woodworth', 'lee'] },
      { h: { tr: 'Kaslar ve motor sinirler', en: 'Muscles and motor nerves' }, b: { tr: 'Pektoralis major ve minör: medial ve lateral pektoral sinirler (C5–T1). Serratus anterior: uzun torasik sinir (C5–C7). Latissimus dorsi: torakodorsal sinir (C6–C8). Aksiller diseksiyonda bu sinirler cerrahi alandadır.', en: 'Pectoralis major and minor: medial and lateral pectoral nerves (C5–T1). Serratus anterior: long thoracic nerve (C5–C7). Latissimus dorsi: thoracodorsal nerve (C6–C8). These nerves lie in the field during axillary dissection.' }, s: ['woodworth'] }
    ]
  }
};


/* ---------- Cerrahi kesiler (tüm cerrahiler) ----------
   line: kesi hattı · port: trokar/portal noktaları. Sağ = th<0 / sd -1, sol = th>0 / sd +1 */
function ell(yc, thc, ry, rth, a0, a1, n, br) { var o = []; for (var i = 0; i <= n; i++) { var a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; o.push(['s', yc + ry * Math.sin(a), thc + rth * Math.cos(a), br ? 'br' : 0]); } return o; }
var INC = {
  chole_open: [{ line: [['s', 1.16, -6], ['s', 1.13, -25], ['s', 1.10, -45], ['s', 1.075, -65]], n: { tr: 'Sağ subkostal (Kocher) kesi', en: 'Right subcostal (Kocher) incision' } }],
  appy_open: [{ line: [['s', 0.975, -40], ['s', 0.955, -58]], n: { tr: 'McBurney/Lanz kesisi (sağ alt kadran)', en: 'McBurney/Lanz incision (right lower quadrant)' } }],
  umb: [{ line: [['s', 1.025, -8], ['s', 1.018, 0], ['s', 1.025, 8]], n: { tr: 'Umbilikal kesi', en: 'Umbilical incision' } }],
  pd: [{ line: [['s', 1.20, 0], ['s', 1.12, 0], ['s', 1.045, 1.5]], n: { tr: 'Üst orta hat laparotomi (veya çift subkostal)', en: 'Upper midline laparotomy (or bilateral subcostal)' } }],
  sleeve: [{ port: [['s', 1.08, 3]], n: { tr: 'Supraumbilikal kamera portu', en: 'Supraumbilical camera port' } }, { port: [['s', 1.20, 0]], n: { tr: 'Ksifoid altı karaciğer ekartör portu', en: 'Subxiphoid liver retractor port' } }, { port: [['s', 1.12, 35], ['s', 1.10, 65]], n: { tr: 'Sol üst kadran portları', en: 'Left upper quadrant ports' } }, { port: [['s', 1.12, -35]], n: { tr: 'Sağ üst kadran portu', en: 'Right upper quadrant port' } }],
  thor: [{ line: [['s', 1.365, -155], ['s', 1.33, -125], ['s', 1.30, -100], ['s', 1.285, -75]], n: { tr: 'Posterolateral torakotomi (5. interkostal aralık)', en: 'Posterolateral thoracotomy (5th intercostal space)' } }],
  vats: [{ port: [['s', 1.24, -92], ['s', 1.17, -100], ['s', 1.30, -78]], n: { tr: 'VATS portları (lateral göğüs duvarı)', en: 'VATS ports (lateral chest wall)' } }],
  shoulder: [{ line: [['s', 1.415, -52], ['l', 'arm', -1, 0.08, -20], ['l', 'arm', -1, 0.30, -15]], n: { tr: 'Deltopektoral kesi', en: 'Deltopectoral incision' } }, { port: [['l', 'arm', -1, 0.02, 175], ['l', 'arm', -1, 0.02, 40]], n: { tr: 'Artroskopi portalları', en: 'Arthroscopy portals' } }],
  hand_forearm: [{ line: [['l', 'fore', -1, 0.55, -10], ['l', 'fore', -1, 0.75, -15], ['l', 'fore', -1, 0.95, -15]], n: { tr: 'Volar önkol kesisi (distal radius)', en: 'Volar forearm incision (distal radius)' } }],
  breast_major: [{ line: ell(1.27, 32, 0.066, 30, 0, 360, 36).concat([['s', 1.30, 62], ['s', 1.34, 88]]), n: { tr: 'Mastektomi (eliptik) ve aksiller uzantı', en: 'Mastectomy (elliptical) with axillary extension' } }],
  breast_minor: [{ line: [['s', 1.305, 30, 'br'], ['s', 1.31, 38, 'br'], ['s', 1.305, 46, 'br']], n: { tr: 'Üst dış kadran kurvilineer kesi', en: 'Upper outer quadrant curvilinear incision' } }],
  appy: [{ port: [['s', 1.035, 0]], n: { tr: 'Umbilikal port (10–12 mm, kamera)', en: 'Umbilical port (10–12 mm, camera)' } }, { port: [['s', 0.935, 0]], n: { tr: 'Suprapubik port (5 mm)', en: 'Suprapubic port (5 mm)' } }, { port: [['s', 0.975, 45]], n: { tr: 'Sol alt kadran portu (5 mm)', en: 'Left lower quadrant port (5 mm)' } }],
  chole: [{ port: [['s', 1.035, 0]], n: { tr: 'Umbilikal port (10 mm, kamera)', en: 'Umbilical port (10 mm, camera)' } }, { port: [['s', 1.20, -3]], n: { tr: 'Epigastrik port (10 mm)', en: 'Epigastric port (10 mm)' } }, { port: [['s', 1.14, -42], ['s', 1.09, -72]], n: { tr: 'Sağ subkostal portlar (5 mm × 2)', en: 'Right subcostal ports (5 mm × 2)' } }],
  iliac_graft: [{ line: [['s', 0.99, -60], ['s', 1.015, -66], ['s', 1.032, -76]], n: { tr: 'Ön iliak krest kesisi (SİAS\'ın 2–3 cm arkasından, krista boyunca)', en: 'Anterior iliac crest incision (from 2–3 cm behind the ASIS, along the crest)' } }],
  varicocele: [{ line: [['s', 0.896, 26], ['s', 0.889, 16]], n: { tr: 'Subinguinal kesi (yüzeyel inguinal halka düzeyi; burada sol)', en: 'Subinguinal incision (at the external inguinal ring; left side shown)' } }],
  ddh: [{ line: [['s', 0.96, -78], ['s', 0.93, -58], ['s', 0.908, -42]], n: { tr: 'Anterior (bikini) kesi, SİAS\'ın altında', en: 'Anterior (bikini) incision, below the ASIS' } }],
  hernia: [{ line: [['s', 0.935, -58], ['s', 0.918, -40], ['s', 0.900, -22]], n: { tr: 'İnguinal kesi (inguinal ligamana paralel)', en: 'Inguinal incision (parallel to the inguinal ligament)' } }],
  hernia_lap: [{ port: [['s', 1.035, 0], ['s', 0.975, 0], ['s', 0.935, 0]], n: { tr: 'TEP portları: umbilikal (10 mm) ve alt orta hat (5 mm × 2)', en: 'TEP ports: umbilical (10 mm) and lower midline (5 mm × 2)' } }, { port: [['s', 1.035, -50], ['s', 1.035, 50]], n: { tr: 'TAPP portları: umbilikal port ve umbilikus hizasında iki yan port (5 mm)', en: 'TAPP ports: umbilical port and two lateral ports at the level of the umbilicus (5 mm)' } }],
  lhyst: [{ port: [['s', 1.035, 0], ['s', 0.96, -55], ['s', 0.96, 55], ['s', 0.92, 0]], n: { tr: 'Laparoskopi portları', en: 'Laparoscopic ports' } }],
  colo_open: [{ line: [['s', 1.17, 0], ['s', 1.03, 4], ['s', 0.92, 0]], n: { tr: 'Orta hat laparotomi', en: 'Midline laparotomy' } }],
  hyst_open: [{ line: [['s', 0.905, -30], ['s', 0.90, 0], ['s', 0.905, 30]], n: { tr: 'Pfannenstiel kesisi', en: 'Pfannenstiel incision' } }],
  upper_open: [{ line: [['s', 1.12, -85], ['s', 1.145, -50], ['s', 1.17, -15], ['s', 1.17, 15], ['s', 1.15, 40]], n: { tr: 'Sağ subkostal (Kocher / çatı) kesi', en: 'Right subcostal (Kocher / rooftop) incision' } }],
  prost_open: [{ line: [['s', 1.01, 0], ['s', 0.92, 0]], n: { tr: 'Alt orta hat kesisi', en: 'Lower midline incision' } }],
  prost_vats: [{ port: [['s', 1.06, 0], ['s', 1.03, -45], ['s', 1.03, 45], ['s', 1.01, -75], ['s', 1.01, 75], ['s', 1.09, -25]], n: { tr: 'Robotik/laparoskopik portlar', en: 'Robotic/laparoscopic ports' } }],
  cs: [{ line: [['s', 0.905, -30], ['s', 0.90, 0], ['s', 0.905, 30]], n: { tr: 'Pfannenstiel', en: 'Pfannenstiel' } }],
  tka: [{ line: [['l', 'thigh', -1, 0.82, 0], ['l', 'thigh', -1, 0.98, 0], ['l', 'leg', -1, 0.06, 0], ['l', 'leg', -1, 0.14, -5]], n: { tr: 'Ön orta hat diz kesisi', en: 'Anterior midline knee incision' } }],
  tha: [{ line: [['l', 'thigh', -1, 0.0, 120], ['l', 'thigh', -1, 0.12, 100], ['l', 'thigh', -1, 0.28, 90]], n: { tr: 'Lateral/posterolateral kesi', en: 'Lateral/posterolateral incision' } }],
  colo_lap: [{ port: [['s', 1.035, 0], ['s', 0.97, -50], ['s', 1.08, -45], ['s', 0.97, 50]], n: { tr: 'Laparoskopi portları', en: 'Laparoscopic ports' } }, { line: [['s', 0.905, -18], ['s', 0.90, 0], ['s', 0.905, 18]], n: { tr: 'Çıkarım kesisi', en: 'Extraction incision' } }],
  hip: [{ line: [['l', 'thigh', -1, 0.04, 95], ['l', 'thigh', -1, 0.30, 92]], n: { tr: 'Lateral proksimal uyluk kesisi', en: 'Lateral proximal thigh incision' } }],
  ankle: [{ line: [['l', 'leg', -1, 0.72, 100], ['l', 'leg', -1, 0.97, 110]], n: { tr: 'Lateral (fibula) kesi', en: 'Lateral (fibular) incision' } }, { line: [['l', 'leg', -1, 0.90, -80], ['l', 'leg', -1, 0.99, -85]], n: { tr: 'Medial malleol kesisi', en: 'Medial malleolar incision' } }],
  tibia: [{ line: [['l', 'leg', -1, 0.03, 0], ['l', 'leg', -1, 0.12, 0]], n: { tr: 'İnfrapatellar giriş kesisi', en: 'Infrapatellar entry incision' } }, { port: [['l', 'leg', -1, 0.88, -70], ['l', 'leg', -1, 0.20, -60]], n: { tr: 'Kilitleme vidaları', en: 'Locking screws' } }],
  clavicle: [{ line: [['s', 1.445, -12], ['s', 1.445, -30], ['s', 1.44, -48]], n: { tr: 'Klavikula üzeri kesi', en: 'Incision over the clavicle' } }],
  thyroid: [{ line: [-60, -40, -20, 0, 20, 40, 60].map(function (a) { return ['l', 'neck', -1, 0.12, a]; }), n: { tr: 'Kocher (kolye) kesisi, sternal çentiğin yaklaşık 2 cm üstü', en: 'Kocher (collar) incision about 2 cm above the sternal notch' } }],
  cea: [{ line: [['l', 'neck', -1, 0.14, 42], ['l', 'neck', -1, 0.3, 48], ['l', 'neck', -1, 0.46, 55], ['l', 'neck', -1, 0.62, 64]], n: { tr: 'SKM ön kenarı boyunca oblik kesi (sağ)', en: 'Oblique incision along the anterior border of SCM (right)' } }],
  acl: [{ port: [['l', 'leg', -1, 0.04, 35], ['l', 'leg', -1, 0.04, -35]], n: { tr: 'Artroskopi portalları', en: 'Arthroscopy portals' } }, { line: [['l', 'leg', -1, 0.12, -30], ['l', 'leg', -1, 0.22, -35]], n: { tr: 'Greft alma (anteromedial tibia)', en: 'Graft harvest (anteromedial tibia)' } }],
  forefoot: [{ line: [['f', -1, 0.70, -80], ['f', -1, 0.88, -80]], n: { tr: 'Medial 1. MTF kesisi', en: 'Medial 1st MTP incision' } }],
  amput: [{ line: [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360].map(function (a) { return ['l', 'leg', -1, 0.38, a - 180]; }), n: { tr: 'Diz altı amputasyon seviyesi', en: 'Below-knee amputation level' } }],
  spine_lumbar: [{ line: [['s', 1.12, 180], ['s', 1.02, 180]], n: { tr: 'Posterior lomber orta hat kesisi', en: 'Posterior lumbar midline incision' } }],
  femur_shaft: [{ line: [['s', 0.93, -128], ['l', 'thigh', -1, 0.02, 115]], n: { tr: 'Trokanter üstü giriş kesisi', en: 'Entry incision above the trochanter' } }, { port: [['l', 'thigh', -1, 0.85, 90], ['l', 'thigh', -1, 0.9, 88]], n: { tr: 'Distal kilitleme', en: 'Distal locking' } }],
  ankle_arth: [{ port: [['l', 'leg', -1, 0.96, 35], ['l', 'leg', -1, 0.96, -35]], n: { tr: 'Anteromedial ve anterolateral portallar', en: 'Anteromedial and anterolateral portals' } }]
};
/* Cerrahi başlıkları ve kısa notlar (pilot dışındakiler) */
var PX = {
  chole_open: [{ tr: 'Açık kolesistektomi', en: 'Open cholecystectomy' }, { tr: 'Sağ subkostal (Kocher) kesi kosta kenarının 2–3 cm altında T7–T10 dermatomlarındadır; rektus ve oblik kaslar kesildiği için hem ön hem lateral kutanöz dallar etkilenir. Safra kesesinin visseral ağrısı çölyak pleksus ile T5–T9 segmentlerine, diyafram altı irritasyon frenik sinirle (C3–C5) sağ omuza yansır.', en: 'The right subcostal (Kocher) incision 2–3 cm below the costal margin lies in T7–T10; as rectus and oblique muscles are divided, both anterior and lateral cutaneous branches are involved. Gallbladder visceral pain reaches T5–T9 via the coeliac plexus; subdiaphragmatic irritation is referred to the right shoulder via the phrenic nerve (C3–C5).' }],
  appy_open: [{ tr: 'Açık apendektomi', en: 'Open appendectomy' }, { tr: 'McBurney/Lanz kesisi sağ alt kadranda T11–L1 dermatomlarındadır (iliohipogastrik ve subkostal sinirler). Apendiksin visseral ağrısı T10 (umbilikus çevresi) segmentine yansır; karın duvarı blokları bu visseral ağrıyı engellemez.', en: 'The McBurney/Lanz incision in the right lower quadrant lies in the T11–L1 dermatomes (iliohypogastric and subcostal nerves). Visceral appendiceal pain is referred to T10 (periumbilical); abdominal wall blocks do not prevent this visceral pain.' }],
  umb: [{ tr: 'Umbilikal herni onarımı', en: 'Umbilical hernia repair' }, { tr: 'Umbilikus her zaman T10 dalı alır; orta hatta iki tarafın T9–T11 ön kutanöz dalları rektus kılıfından geçerek innerve eder. Bu yüzden iki taraflı rektus kılıf bloğu yeterlidir.', en: 'The umbilicus always receives a T10 branch; the midline is supplied by the T9–T11 anterior cutaneous branches of both sides passing through the rectus sheath, so a bilateral rectus sheath block is sufficient.' }],
  pd: [{ tr: 'Pankreatikoduodenektomi', en: 'Pancreatoduodenectomy' }, { tr: 'Üst orta hat (ksifoid–umbilikus) veya çift subkostal kesi T6–T10 dermatomlarındadır. Pankreas ve duodenumun visseral afferentleri çölyak pleksus ve splanknik sinirlerle T5–T10 segmentlerine ulaşır (sırta vuran ağrı). Kesi iki taraflı olduğu için bloklar iki taraflı uygulanır.', en: 'The upper midline (xiphoid–umbilicus) or bilateral subcostal incision lies in T6–T10. Visceral afferents from the pancreas and duodenum reach T5–T10 via the coeliac plexus and splanchnic nerves (pain radiating to the back). Because the incision is bilateral, blocks are applied on both sides.' }],
  sleeve: [{ tr: 'Laparoskopik sleeve gastrektomi', en: 'Laparoscopic sleeve gastrectomy' }, { tr: 'Portlar üst karında (T7–T10); en büyük port (mide çıkarılan) sol üst kadrandadır. Midenin visseral afferentleri çölyak pleksus ile T6–T9 segmentlerine ulaşır. PROSPECT iki taraflı TAP bloğu ve port yeri infiltrasyonu önerir.', en: 'Ports are in the upper abdomen (T7–T10); the largest port (stomach extraction) is in the left upper quadrant. Gastric visceral afferents reach T6–T9 via the coeliac plexus. PROSPECT recommends bilateral TAP block and port-site infiltration.' }],
  thor: [{ tr: 'Açık torakotomi', en: 'Open thoracotomy' }, { tr: 'Göğüs duvarı interkostal sinirlerden (ön ve lateral kutanöz dallar) innerve olur.', en: 'The chest wall is supplied by the intercostal nerves (anterior and lateral cutaneous branches).' }],
  vats: [{ tr: 'VATS', en: 'VATS' }, { tr: 'Port yerleri interkostal sinirlerin lateral kutanöz dalları bölgesindedir.', en: 'Port sites lie in the territory of the lateral cutaneous branches of the intercostal nerves.' }],
  shoulder: [{ tr: 'Omuz cerrahisi', en: 'Shoulder surgery' }, { tr: 'Omuz üstü supraklaviküler sinirler (C3–C4), lateral deltoid bölgesi üst lateral brakiyal kutanöz sinir (C5) alanıdır.', en: 'The top of the shoulder is supplied by the supraclavicular nerves (C3–C4); the lateral deltoid region by the upper lateral brachial cutaneous nerve (C5).' }],
  hand_forearm: [{ tr: 'Önkol, el bileği ve el cerrahisi', en: 'Forearm, wrist and hand surgery' }, { tr: 'Volar önkol derisi lateral (C6) ve medial (T1/C8) antebrakiyal kutanöz sinirlerden innerve olur.', en: 'Volar forearm skin is supplied by the lateral (C6) and medial (T1/C8) antebrachial cutaneous nerves.' }],
  breast_minor: [{ tr: 'Minör meme cerrahisi', en: 'Minor breast surgery' }, { tr: 'Meme derisi T2–T6 interkostal sinirlerin dallarındandır.', en: 'Breast skin is supplied by branches of the T2–T6 intercostal nerves.' }],
  appy: [{ tr: 'Laparoskopik apendektomi', en: 'Laparoscopic appendectomy' }, { tr: 'Port yerleri umbilikus (T10–T11), suprapubik bölge ve sol alt kadrandadır (T11–L1; iliohipogastrik sinir). Apendiks visseral ağrısı T10 segmentine yansır (periumbilikal), parietal periton tutulunca sağ alt kadrana yerleşir.', en: 'Port sites are at the umbilicus (T10–T11), suprapubic area and left lower quadrant (T11–L1; iliohypogastric nerve). Visceral appendiceal pain is referred to the T10 segment (periumbilical) and localises to the right lower quadrant when the parietal peritoneum is involved.' }],
  chole: [{ tr: 'Laparoskopik kolesistektomi', en: 'Laparoscopic cholecystectomy' }, { tr: 'Port yerleri ön karın duvarındadır (T6–T10 interkostal ve subkostal sinirler).', en: 'Port sites lie on the anterior abdominal wall (T6–T10 intercostal and subcostal nerves).' }],
  iliac_graft: [{ tr: 'İliak krest kemik grefti alımı (ön)', en: 'Iliac crest bone graft harvest (anterior)' }, { tr: 'Krista üzerindeki deriyi subkostal (T12) ve iliohipogastrik (L1) sinirlerin lateral kutanöz dalları innerve eder; bu dallar kristayı çaprazlar. Lateral femoral kutanöz sinir (L2–L3) SİAS yakınından geçer; kesinin SİAS\'ın arkasında başlaması bu siniri korumaya yardım eder. Arka kristada deri süperior kluneal sinirlerin (L1–L3 dorsal dalları) alanındadır.', en: 'Skin over the crest is supplied by the lateral cutaneous branches of the subcostal (T12) and iliohypogastric (L1) nerves, which cross the crest. The lateral femoral cutaneous nerve (L2–L3) runs close to the ASIS; starting the incision behind the ASIS helps protect it. Over the posterior crest, skin is supplied by the superior cluneal nerves (dorsal rami L1–L3).' }],
  varicocele: [{ tr: 'Varikoselektomi', en: 'Varicocelectomy' }, { tr: 'Kesi ilioinguinal (L1) ve genitofemoral sinirin genital dalı (L1–L2) alanındadır; inguinal yaklaşımda kesi daha yukarıda, iliohipogastrik ve ilioinguinal sinir alanındadır. Testis ve spermatik kordun visseral afferentleri T10–L1 segmentlerine ulaşır; karın duvarı blokları kord çekilmesine bağlı visseral ağrıyı tam engellemeyebilir.', en: 'The incision lies in the territory of the ilioinguinal nerve (L1) and the genital branch of the genitofemoral nerve (L1–L2); in the inguinal approach the incision is higher, in the iliohypogastric and ilioinguinal territory. Visceral afferents from the testis and spermatic cord reach T10–L1; abdominal wall blocks may not fully prevent visceral pain from cord traction.' }],
  ddh: [{ tr: 'Gelişimsel kalça displazisi, açık redüksiyon', en: 'Developmental dysplasia of the hip, open reduction' }, { tr: 'Kesi derisi subkostal (T12), iliohipogastrik (L1) ve lateral femoral kutanöz (L2–L3) sinirlerin alanındadır. Anterior kalça kapsülü femoral ve obturator sinirlerden innerve olur; posterior kapsüle sakral pleksus dalları katılır. Pelvik veya femoral osteotomi eklenirse ağrı alanı genişler. Şekil erişkin gövde modelidir; çocukta oranlar farklıdır.', en: 'Skin at the incision is in the territory of the subcostal (T12), iliohypogastric (L1) and lateral femoral cutaneous (L2–L3) nerves. The anterior hip capsule is supplied by the femoral and obturator nerves; sacral plexus branches contribute to the posterior capsule. If a pelvic or femoral osteotomy is added, the painful area is larger. The figure is an adult body model; proportions differ in children.' }],
  hernia: [{ tr: 'İnguinal herni onarımı (açık)', en: 'Open inguinal hernia repair' }, { tr: 'Kesi bölgesi iliohipogastrik ve ilioinguinal (T12–L1) ile genitofemoral sinir alanındadır.', en: 'The incision lies in the territory of the iliohypogastric and ilioinguinal (T12–L1) and genitofemoral nerves.' }],
  hernia_lap: [{ tr: 'İnguinal herni onarımı (laparoskopik: TEP, TAPP)', en: 'Laparoscopic inguinal hernia repair (TEP, TAPP)' }, { tr: 'Port yerleri ön karın duvarındadır (umbilikus T10, alt orta hat T11–T12). Ağ (mesh) preperitoneal alana yerleştirilir; bu alanda genitofemoral ve lateral femoral kutanöz sinirler seyreder ("ağrı üçgeni"), bu yüzden kasık ağrısı T12–L1 alanındadır.', en: 'Port sites lie on the anterior abdominal wall (umbilicus T10, lower midline T11–T12). The mesh is placed in the preperitoneal space, where the genitofemoral and lateral femoral cutaneous nerves run (the "triangle of pain"), so groin pain lies in the T12–L1 territory.' }],
  lhyst: [{ tr: 'Laparoskopik histerektomi', en: 'Laparoscopic hysterectomy' }, { tr: 'Port yerleri alt ön karın duvarındadır.', en: 'Port sites lie on the lower anterior abdominal wall.' }],
  colo_open: [{ tr: 'Açık kolorektal cerrahi', en: 'Open colorectal surgery' }, { tr: 'Orta hat kesisi her iki taraftan ön kutanöz dallarla (T7–L1) innerve olur.', en: 'A midline incision is supplied bilaterally by anterior cutaneous branches (T7–L1).' }],
  hyst_open: [{ tr: 'Açık abdominal histerektomi', en: 'Open abdominal hysterectomy' }, { tr: 'Pfannenstiel kesisi alt karın derisindedir (T11–L1).', en: 'The Pfannenstiel incision lies on the lower abdominal skin (T11–L1).' }],
  upper_open: [{ tr: 'Açık üst batın / karaciğer rezeksiyonu', en: 'Open upper abdominal / liver resection' }, { tr: 'Subkostal kesi alt interkostal ve subkostal sinirleri (yaklaşık T7–T11) keser.', en: 'A subcostal incision crosses the lower intercostal and subcostal nerves (about T7–T11).' }],
  prost_open: [{ tr: 'Açık radikal prostatektomi', en: 'Open radical prostatectomy' }, { tr: 'Alt orta hat kesisi T10–L1 ön kutanöz dallarından innerve olur.', en: 'A lower midline incision is supplied by anterior cutaneous branches T10–L1.' }],
  prost_vats: [{ tr: 'Robotik/laparoskopik radikal prostatektomi', en: 'Robotic/laparoscopic radical prostatectomy' }, { tr: 'Port yerleri umbilikus düzeyinde ön karın duvarındadır.', en: 'Port sites lie on the anterior abdominal wall at the umbilical level.' }],
  tka: [{ tr: 'Total diz artroplastisi', en: 'Total knee arthroplasty' }, { tr: 'Ön diz derisi femoral sinirin ön kutanöz dalları ve safen sinirin infrapatellar dalından innerve olur.', en: 'Anterior knee skin is supplied by the anterior cutaneous branches of the femoral nerve and the infrapatellar branch of the saphenous nerve.' }],
  colo_lap: [{ tr: 'Laparoskopik kolorektal cerrahi', en: 'Laparoscopic colorectal surgery' }, { tr: 'Port ve çıkarım kesileri ön karın duvarındadır.', en: 'Port and extraction incisions lie on the anterior abdominal wall.' }],
  hip: [{ tr: 'Kalça kırığı cerrahisi', en: 'Hip fracture surgery' }, { tr: 'Lateral uyluk derisi ağırlıkla lateral femoral kutanöz sinirdendir (L2–L3).', en: 'Lateral thigh skin is mainly supplied by the lateral femoral cutaneous nerve (L2–L3).' }],
  ankle: [{ tr: 'Ayak bileği kırığı cerrahisi', en: 'Ankle fracture surgery' }, { tr: 'Lateral kesi süperfisyal peroneal ve sural sinir, medial kesi safen sinir alanındadır.', en: 'The lateral incision lies in the superficial peroneal and sural nerve territory, the medial incision in the saphenous territory.' }],
  tibia: [{ tr: 'Tibia çivileme', en: 'Tibial nailing' }, { tr: 'İnfrapatellar bölge safen sinirin infrapatellar dalı alanındadır.', en: 'The infrapatellar region is in the territory of the infrapatellar branch of the saphenous nerve.' }],
  thyroid: [{ tr: 'Tiroidektomi ve paratiroidektomi', en: 'Thyroidectomy and parathyroidectomy' }, { tr: 'Boyun ön yüzünün derisi iki taraflı transvers servikal sinirlerden (C2–C3), kesinin alt kenarı supraklaviküler sinirlerden (C3–C4) innerve olur.', en: 'Skin of the anterior neck is supplied bilaterally by the transverse cervical nerves (C2–C3) and the lower margin of the incision by the supraclavicular nerves (C3–C4).' }],
  cea: [{ tr: 'Karotis endarterektomisi', en: 'Carotid endarterectomy' }, { tr: 'Kesi bölgesi transvers servikal ve büyük aurikular sinir (C2–C3) alanındadır; karotis kılıfı ve derin dokular derin servikal pleksus ile glossofaringeal ve vagus dallarından duyu alır.', en: 'The incision lies in the transverse cervical and great auricular nerve (C2–C3) territory; the carotid sheath and deep tissues receive sensory supply from the deep cervical plexus and glossopharyngeal and vagal branches.' }],
  clavicle: [{ tr: 'Klavikula kırığı cerrahisi', en: 'Clavicle fracture surgery' }, { tr: 'Klavikula üzeri deri supraklaviküler sinirlerden (C3–C4) innerve olur.', en: 'Skin over the clavicle is supplied by the supraclavicular nerves (C3–C4).' }],
  acl: [{ tr: 'Diz artroskopisi / ÖÇB', en: 'Knee arthroscopy / ACL' }, { tr: 'Portallar ve greft kesisi safen sinirin infrapatellar dalı yakınındadır.', en: 'Portals and the graft incision lie close to the infrapatellar branch of the saphenous nerve.' }],
  forefoot: [{ tr: 'Halluks valgus ve ön ayak cerrahisi', en: 'Hallux valgus and forefoot surgery' }, { tr: 'Medial ayak kenarı safen sinir (L4) ve medial dorsal kutanöz dallar alanındadır.', en: 'The medial border of the foot is in the saphenous (L4) and medial dorsal cutaneous territory.' }],
  amput: [{ tr: 'Alt ekstremite amputasyonu', en: 'Lower limb amputation' }, { tr: 'Diz altı seviyede safen, süperfisyal peroneal ve sural sinirler kesilir.', en: 'At below-knee level the saphenous, superficial peroneal and sural nerves are divided.' }],
  spine_lumbar: [{ tr: 'Posterior lomber omurga cerrahisi', en: 'Posterior lumbar spine surgery' }, { tr: 'Orta hat derisi lomber spinal sinirlerin dorsal dallarından innerve olur.', en: 'Midline skin is supplied by the dorsal rami of the lumbar spinal nerves.' }],
  femur_shaft: [{ tr: 'Femur cisim kırığı', en: 'Femoral shaft fracture' }, { tr: 'Giriş kesisi trokanter üstünde, distal vidalar lateral uylukta (LFKS alanı) yer alır.', en: 'The entry incision is above the trochanter; distal screws are in the lateral thigh (LFCN territory).' }],
  ankle_arth: [{ tr: 'Ayak bileği artroskopisi', en: 'Ankle arthroscopy' }, { tr: 'Anterolateral portal süperfisyal peroneal sinire, anteromedial portal safen sinire yakındır.', en: 'The anterolateral portal is close to the superficial peroneal nerve, the anteromedial portal to the saphenous nerve.' }]
};


function lvRange(arr) {
  var ix = arr.map(function (n) { return LI[n]; }).sort(function (a, b) { return a - b; }), out = [], st = null, pv = null;
  ix.forEach(function (i) { if (st == null) { st = pv = i; return; } if (i === pv + 1) { pv = i; return; } out.push(st === pv ? LV[st] : LV[st] + '–' + LV[pv]); st = pv = i; });
  if (st != null) out.push(st === pv ? LV[st] : LV[st] + '–' + LV[pv]); return out.join(', ');
}
var MYO = {
  ue: { tr: 'ISNCSCI anahtar kasları: C5 dirsek fleksörleri, C6 el bileği ekstansörleri, C7 dirsek ekstansörleri, C8 parmak fleksörleri, T1 küçük parmak abdüktörü.', en: 'ISNCSCI key muscles: C5 elbow flexors, C6 wrist extensors, C7 elbow extensors, C8 finger flexors, T1 little finger abductors.' },
  le: { tr: 'ISNCSCI anahtar kasları: L2 kalça fleksörleri, L3 diz ekstansörleri, L4 ayak bileği dorsifleksörleri, L5 uzun ayak başparmağı ekstansörleri, S1 ayak bileği plantar fleksörleri.', en: 'ISNCSCI key muscles: L2 hip flexors, L3 knee extensors, L4 ankle dorsiflexors, L5 long toe extensors, S1 ankle plantar flexors.' },
  ab: { tr: 'Karın duvarı kasları (rektus, oblikler, transversus abdominis) T6–L1 ventral dallarından innerve olur.', en: 'Abdominal wall muscles (rectus, obliques, transversus abdominis) are supplied by ventral rami T6–L1.' },
  th: { tr: 'İnterkostal kaslar ilgili seviyenin interkostal sinirinden innerve olur.', en: 'Intercostal muscles are supplied by the intercostal nerve of the same level.' },
  sp: { tr: 'Paraspinal kaslar spinal sinirlerin dorsal dallarından innerve olur.', en: 'Paraspinal muscles are supplied by the dorsal rami of the spinal nerves.' },
  nk: { tr: 'İnfrahiyoid kaslar ansa servikalisten (C1–C3), sternokleidomastoid ve trapez aksesuar sinirden (XI), platisma fasiyal sinirin servikal dalından innerve olur; diyafram frenik sinirden (C3–C5).', en: 'The infrahyoid muscles are supplied by the ansa cervicalis (C1–C3), sternocleidomastoid and trapezius by the accessory nerve (XI) and platysma by the cervical branch of the facial nerve; the diaphragm by the phrenic nerve (C3–C5).' }
};
var MIDP = { thyroid: 1, appy: 1, umb: 1, pd: 1, sleeve: 1 }; /* orta hat portlu cerrahi: iki taraflı dermatom */
var MYOK = { thyroid: 'nk', cea: 'nk', appy: 'ab', thor: 'th', vats: 'th', shoulder: 'ue', hand_forearm: 'ue', breast_minor: 'th', clavicle: 'ue', chole: 'ab', hernia: 'ab', hernia_lap: 'ab', iliac_graft: 'ab', varicocele: 'ab', lhyst: 'ab', colo_open: 'ab', hyst_open: 'ab', upper_open: 'ab', prost_open: 'ab', prost_vats: 'ab', colo_lap: 'ab', spine_lumbar: 'sp' };
function makeProc(k) {
  var px = PX[k]; if (!px || !INC[k]) return null;
  var sp = {
    auto: 1, org: k === 'breast_minor' ? ['breast'] : [], armUp: (k === 'thor' || k === 'vats') ? -1 : 0, t: { tr: px[0].tr + ' – kesi ve dermatomlar', en: px[0].en + ' – incision and dermatomes' },
    sec: [
      { h: { tr: 'Kesi yeri', en: 'Incision site' }, b: { tr: INC[k].map(function (i) { return i.n.tr; }).join('; ') + '. ' + px[1].tr, en: INC[k].map(function (i) { return i.n.en; }).join('; ') + '. ' + px[1].en }, s: [] },
      { h: { tr: 'Kesi bölgesindeki dermatomlar', en: 'Dermatomes at the incision' }, b: null, s: ['lee'] },
      { h: { tr: 'Miyotom', en: 'Myotomes' }, b: MYO[MYOK[k] || 'le'], s: MYOK[k] === 'ue' || !MYOK[k] ? ['asia'] : [] }
    ]
  };
  return sp;
}

/* ---------- Blok prob yerleşimi ---------- */
/* p: gövde yüzey noktası (y, th), ax: prob uzun ekseni ('tr' transvers | 'sag' sagital | açı), nd: iğne giriş ucu (+1/-1 uzun eksen boyunca) */
/* Etki alanı yardımcıları. a: gövde açısı (0 ön orta hat, -90 sağ orta aksiller hat, ±180 arka orta hat); bil: iki taraflı */
function ang(p) { return Math.atan2(p.x, p.z) * 180 / Math.PI; }
function AR(o) { return function (p, pt) { if (!pt.trunk) return o.limb ? o.limb(p, pt) : 0; var a = ang(p); if (o.bil) a = -Math.abs(a); if (o.y0 != null && (p.y < o.y0 || p.y > o.y1)) return 0; if (a < o.a0 || a > o.a1) return 0; if (o.d0 != null && a >= o.d0 && a <= o.d1) return 1; return o.w != null ? o.w : 1; }; }
/* Uzuv etki alanı: z = [[seg, t0, t1, a0, a1, ağırlık]]; açı 0 ön, 90 lateral, -90 medial, ±180 arka; seg 'foot' tüm ayak */
function LB(sd, z, ex) { return function (p, pt) {
  if (pt.trunk || (!pt.arm && !pt.leg)) return ex ? ex(p, pt) : 0; if (pt.side !== sd) return 0; var best = 0;
  z.forEach(function (q) { var seg = q[0], w = q[5];
    if (seg === 'foot') { if (pt.leg && p.y < 0.075) best = Math.max(best, w); return; }
    if ((seg === 'arm' || seg === 'fore') !== !!pt.arm) return; if ((seg === 'thigh' || seg === 'leg') && pt.leg !== (seg === 'thigh' ? 'thigh' : 'lower') && !(seg === 'leg' && pt.leg === 'thigh' && q[1] < 0)) return;
    var d = segDef(seg, sd), A = d[0], B = d[1], ax = B.clone().sub(A), len = ax.length(); ax.normalize(); var v = p.clone().sub(A), t = v.dot(ax) / len;
    if (t < q[1] || t > q[2]) return; var r = v.sub(ax.clone().multiplyScalar(v.dot(ax))); var ant = V(0, 0, 1).sub(ax.clone().multiplyScalar(ax.z)).normalize(), lat = V(sd, 0, 0).sub(ax.clone().multiplyScalar(ax.x * sd)).sub(ant.clone().multiplyScalar(ant.x * sd)).normalize();
    var a = Math.atan2(r.dot(lat), r.dot(ant)) * 180 / Math.PI, inA = q[3] <= q[4] ? (a >= q[3] && a <= q[4]) : (a >= q[3] || a <= q[4]); if (inA) best = Math.max(best, w); });
  return best; }; }
var BLK = {
  shp: {
    t: { tr: 'Süperior hipogastrik pleksus bloğu (intraoperatif) – yerleşim', en: 'Superior hypogastric plexus block (intraoperative) – placement' },
    pose: 'supine', noProbe: 1, y: 0.985, th: 0, ax: 'sag', nd: -1, side: 0, cam: [-0.35, 0.85, 0.45],
    lm: [{ y: 1.03, th: 0, n: { tr: 'Umbilikus', en: 'Umbilicus' } }, { y: 0.93, th: 0, n: { tr: 'Simfiz pubis', en: 'Pubic symphysis' } }],
    steps: { tr: ['Açık abdominal histerektomi sırasında, karın açıkken uygulanır.', 'Cerrah barsakları ekarte eder; aortik bifurkasyonun altında sakral promontoryum (L5–S1) palpe edilir.', 'Retroperiton altında, iki ortak iliak arter arasında üst hipogastrik pleksus bölgesi belirlenir; damarlardan uzak durulur.', 'İğne promontoryum önündeki retroperitoneal dokuya ilerletilir; aspirasyon negatifse lokal anestezik verilir.'], en: ['Performed during open abdominal hysterectomy with the abdomen open.', 'The surgeon retracts the bowel; the sacral promontory (L5–S1) is palpated below the aortic bifurcation.', 'Beneath the retroperitoneum, between the two common iliac arteries, the superior hypogastric plexus area is identified; the vessels are avoided.', 'The needle is advanced into the retroperitoneal tissue anterior to the promontory; local anaesthetic is given after negative aspiration.'] },
    eff: { flat: 1, area: function (p, pt) { return pt.trunk && p.y > 0.88 && p.y < 1.04 && Math.abs(p.x) < 0.11 && p.z > 0 ? (p.y < 0.99 ? 1 : 0.55) : 0; },
      d: { tr: 'Deri bloğu değil visseral (sempatik) bloktur: uterus, serviks ve pelvik organlardan gelen visseral ağrı. Gösterilen alan bu visseral ağrının yansıdığı alt karın bölgesidir; kesi ağrısı için ayrıca karın duvarı bloğu gerekir. Meta-analizde (5 çalışma, 210 hasta) ağrı skoru ve opioid tüketimi azalmış, belirgin yan etki görülmemiştir.', en: 'Not a skin block but a visceral (sympathetic) block: visceral pain from the uterus, cervix and pelvic organs. The area shown is the lower abdomen where this visceral pain is referred; incision pain needs an additional abdominal wall block. In a meta-analysis (5 studies, 210 patients) pain scores and opioid use were reduced without major side effects.' },
      m: { tr: 'Motor etki: yoktur.', en: 'Motor effect: none.' } },
    s: ['salem23']
  },
  icnb: {
    t: { tr: 'İnterkostal sinir bloğu – prob yerleşimi', en: 'Intercostal nerve block – probe placement' },
    pose: 'lateral', armUp: -1, armFlex: 1, legFlex: 1, y: 1.29, th: -158, ax: 'sag', nd: -1, side: -1, tg: [-0.0545, 1.29, -0.0806], cam: [-0.5, 0.8, -0.2],
    lm: [{ y: 1.29, th: -160, n: { tr: 'Kosta açısı (orta hattın 5–7 cm lateralı)', en: 'Angle of the rib (5–7 cm from the midline)' } }],
    steps: { tr: ['Hasta lateral dekübitusta veya yüzüstü, blok tarafı üstte.', 'Her hedef seviyede kosta açısı (orta hattın 5–7 cm lateralı) belirlenir.', 'Lineer prob sagital konur; iki kosta, aralarında interkostal kaslar ve plevra görülür.', 'İğne in-plane kaudalden kraniale; lokal anestezik internal ve innermost interkostal kaslar arasına, kostanın alt kenarına verilir. Her seviye ayrı enjeksiyon ister.'], en: ['Patient in lateral decubitus or prone, block side up.', 'At each target level identify the angle of the rib (5–7 cm lateral to the midline).', 'Place a linear probe sagittally; two ribs, the intercostal muscles between them and the pleura are seen.', 'Needle in-plane caudal to cranial; local anaesthetic is given between the internal and innermost intercostal muscles at the lower border of the rib. Each level needs a separate injection.'] },
    eff: { hi: range('T4', 'T6'), area: AR({ a0: -170, a1: 0.5 }),
      d: { tr: 'Her enjeksiyon kendi seviyesinde, kosta açısından ön orta hatta kadar tek taraflı bir bant oluşturur (şekilde üç seviye). Kadavrada 0,5–2 mL\'de bile boya innermost interkostal kas lifleri arasından ekstraplevral ve paravertebral alana ulaşmıştır.', en: 'Each injection produces a unilateral band at its own level from the rib angle to the anterior midline (three levels shown). In cadavers even 0.5–2 mL of dye passed between the innermost intercostal fibres into the extrapleural and paravertebral space.' },
      m: { tr: 'Motor etki: o seviyenin interkostal kasları.', en: 'Motor effect: the intercostal muscles of that level.' } },
    s: ['ohgoshi18']
  },
  itp: {
    t: { tr: 'İntertransvers proses bloğu – prob yerleşimi', en: 'Intertransverse process block – probe placement' },
    pose: 'prone', armUp: -1, labTh: -150, y: 1.38, th: -168, ax: 'sag', nd: 1, side: -1, tg: [-0.0323, 1.38, -0.08], cam: [-0.45, 0.8, -0.35],
    lm: [{ y: 1.465, th: 180, n: { tr: 'C7 spinöz çıkıntı', en: 'C7 spinous process' } }],
    lines: [{ y0: 1.47, y1: 1.15, th: 180, n: { tr: 'Arka orta hat', en: 'Posterior midline' } }],
    steps: { tr: ['Hasta oturur veya yüzüstü.', 'Hedef torasik seviye C7\'den sayılarak bulunur.', 'Lineer prob parasagital konur; iki transvers çıkıntı ve arasındaki süperior kostotransvers ligaman görülür.', 'İğne in-plane kranialden kaudale; lokal anestezik ligamanın arkasına, transvers çıkıntılar arasına verilir ve öne paravertebral alana sızar.'], en: ['Patient sitting or prone.', 'Count down from C7 to the target thoracic level.', 'Place a linear probe parasagittally; two transverse processes and the superior costotransverse ligament between them are seen.', 'Needle in-plane cranial to caudal; local anaesthetic is given behind the ligament between the transverse processes and seeps forward into the paravertebral space.'] },
    eff: { hi: range('T2', 'T6'), em: range('T3', 'T5'), area: AR({ a0: -180.5, a1: 2, d0: -180.5, d1: -110, w: 0.6 }),
      d: { tr: 'PVB\'ye benzer tek taraflı segmenter bant, ancak lokal anestezik ligamanın arkasından sızdığı için yayılım daha değişkendir. Derlemede duyu bloğu arkada öndekinden daha geniş bulunmuştur.', en: 'A unilateral segmental band similar to PVB, but spread is more variable because local anaesthetic seeps from behind the ligament. In the review sensory block was wider posteriorly than anteriorly.' },
      m: { tr: 'Motor etki: belirgin değildir.', en: 'Motor effect: not significant.' } },
    s: ['pangth']
  },
  lpb: {
    t: { tr: 'Lomber pleksus (psoas) bloğu, Shamrock – prob yerleşimi', en: 'Lumbar plexus (psoas) block, Shamrock – probe placement' },
    pose: 'lateral', cvx: 1, armUp: -1, armFlex: 1, legFlex: 1, y: 1.08, th: -125, ax: 'tr', nd: -1, side: -1, peri: 1, cam: [-0.45, 0.85, 0.3],
    curves: [{ pts: [['s', 1.03, -70], ['s', 1.045, -110], ['s', 1.05, -140], ['s', 1.045, -165]], n: { tr: 'İliak krista', en: 'Iliac crest' }, at: 2 }],
    lm: [{ y: 1.10, th: 180, n: { tr: 'L3–L4 spinöz çıkıntı', en: 'L3–L4 spinous process' } }],
    steps: { tr: ['Hasta lateral dekübitusta, blok tarafı üstte.', 'İliak kristanın hemen üstünde flank bölgesi belirlenir.', 'Konveks prob transvers konur; yonca: L4 transvers çıkıntı sapı, önde psoas, arkada ESK, yanda QL. Lomber pleksus psoasın arka kısmında görülür.', 'İğne in-plane posteriordan; lokal anestezik psoasın arka kısmında pleksusun çevresine verilir.'], en: ['Patient in lateral decubitus, block side up.', 'Identify the flank just above the iliac crest.', 'Place a curvilinear probe transversely; shamrock: L4 transverse process stem, psoas anterior, ESM posterior, QL lateral. The lumbar plexus is seen in the posterior psoas.', 'Needle in-plane from posterior; local anaesthetic is given around the plexus in the posterior psoas.'] },
    eff: { hi: ['L1', 'L2', 'L3', 'L4'], area: LB(-1, [['thigh', 0.03, 1.05, -180, 180, 1], ['leg', 0, 0.95, -170, -40, 1]], function (p, pt) { return pt.trunk && p.y < 1.0 && p.y > 0.88 && p.x < 0 ? 0.5 : 0; }),
      d: { tr: 'Femoral, lateral femoral kutanöz ve obturator sinirler birlikte: uyluğun ön, lateral ve medial yüzü, diz önü, safen alanı (L1–L4). Başarı tanımı üç sinirin birlikte bloğudur; ropivakain %0,5 ile ED50 20,4 mL, ED95 36 mL bulunmuştur.', en: 'Femoral, lateral femoral cutaneous and obturator nerves together: anterior, lateral and medial thigh, front of the knee, saphenous territory (L1–L4). Success was defined as block of all three nerves; with ropivacaine 0.5% ED50 was 20.4 mL and ED95 36 mL.' },
      m: { tr: 'Motor etki: kuadriseps ve adduktörler; epidural yayılım ve retroperitoneal kanama riski vardır.', en: 'Motor effect: quadriceps and adductors; there is a risk of epidural spread and retroperitoneal bleeding.' } },
    s: ['sauter15', 'strid17']
  },
  sci: {
    t: { tr: 'Siyatik sinir bloğu (subgluteal) – prob yerleşimi', en: 'Sciatic nerve block (subgluteal) – probe placement' },
    pose: 'prone', at: ['l', 'thigh', -1, 0.061, 175], ax: 'cross', nd: 1, side: -1, tgL: [-0.0908, 0.8737, -0.0438], peri: 1, labTh: -170, cam: [-0.4, 0.8, -0.5],
    lm: [{ at: ['l', 'thigh', -1, 0.02, 120], n: { tr: 'Büyük trokanter', en: 'Greater trochanter' } }, { at: ['l', 'thigh', -1, 0.02, -150], n: { tr: 'İskial tüberosite', en: 'Ischial tuberosity' } }],
    steps: { tr: ['Hasta yüzüstü veya lateral, blok tarafı üstte.', 'Büyük trokanter ile iskial tüberosite arasındaki hat belirlenir.', 'Lineer veya konveks prob bu hatta transvers konur; gluteus maksimus altında, iki kemik çıkıntı arasında yassı-oval siyatik sinir görülür.', 'İğne in-plane lateralden mediale; lokal anestezik siniri saracak şekilde verilir.'], en: ['Patient prone or lateral, block side up.', 'Identify the line between the greater trochanter and the ischial tuberosity.', 'Place a linear or curvilinear probe transversely on this line; the flat-oval sciatic nerve is seen beneath gluteus maximus between the two bony landmarks.', 'Needle in-plane lateral to medial; local anaesthetic is given to surround the nerve.'] },
    eff: { hi: ['L5', 'S1', 'S2'], area: LB(-1, [['thigh', 0.1, 1.05, 130, -130, 0.6], ['leg', 0.05, 1.05, -40, 180, 1], ['leg', 0.05, 1.05, -180, -160, 1], ['foot', 0, 1, -180, 180, 1]]),
      d: { tr: 'Diz altı (safen alanı hariç) ve ayak koyu (L5–S2); uyluk arkası (arka femoral kutanöz sinir) bu seviyede çoğu zaman eksiktir (açık).', en: 'Below the knee (except the saphenous territory) and the foot dark (L5–S2); the posterior thigh (posterior femoral cutaneous nerve) is often incomplete at this level (light).' },
      m: { tr: 'Motor etki: hamstringler, ayak bileği plantar ve dorsifleksiyonu.', en: 'Motor effect: hamstrings, ankle plantar flexion and dorsiflexion.' } },
    s: ['he23', 'karmak07']
  },
  tap: {
    t: { tr: 'TAP bloğu (orta aksiller hat) – prob yerleşimi', en: 'TAP block (mid-axillary) – probe placement' },
    pose: 'supine', armUp: -1, y: 1.095, th: -90, ax: 'tr', nd: 1, side: -1, tg: [-0.1236, 1.095, -0.0026], cam: [-0.8, 0.55, 0.25],
    lm: [{ y: 1.16, th: -78, n: { tr: 'Kosta kenarı', en: 'Costal margin' } }, { y: 1.03, th: -95, n: { tr: 'İliak krista', en: 'Iliac crest' } }],
    lines: [{ y0: 1.30, y1: 0.93, th: -90, n: { tr: 'Orta aksiller hat', en: 'Mid-axillary line' } }],
    steps: { tr: ['Hasta sırtüstü yatar.', 'Orta aksiller hatta kosta kenarı ile iliak krista arası belirlenir.', 'Lineer prob transvers konumda bu aralığa yerleştirilir; eksternal oblik, internal oblik ve transversus abdominis görülür.', 'İğne in-plane, anteriordan posteriora ilerletilir; uç internal oblik ile transversus abdominis arasındaki fasyal plandadır.'], en: ['Patient supine.', 'Identify the space between the costal margin and the iliac crest in the mid-axillary line.', 'Place a linear probe transversely in this space; external oblique, internal oblique and transversus abdominis are seen.', 'Advance the needle in-plane from anterior to posterior; the tip lies in the plane between internal oblique and transversus abdominis.'] },
    eff: { area: function (p, pt) { if (!pt.trunk) return 0; var a = Math.atan2(p.x, p.z) * 180 / Math.PI; if (p.y < 0.9 || p.y > 1.14 || a < -100 || a > 0) return 0; return a < -50 ? 1 : 0.6; }, flat: 1,
      d: { tr: 'İğne orta aksiller hatta TAP planındaki sinirleri bloke eder; etki bu sinirlerin seyrini izleyerek öne, orta hatta doğru uzanır (açık renk: değişken). Duyusal alan dermatomal değildir: ağırlıkla SİAS\'tan geçen dikey çizginin lateralindeki karın duvarı; orta hattı geçmez (gönüllü çalışması). Şekildeki alan bu tarife göre çizilmiştir.', en: 'The needle blocks the nerves in the TAP plane at the mid-axillary line, so the effect follows their course forward towards the midline (lighter: variable). The sensory area is not dermatomal: mainly the abdominal wall lateral to a vertical line through the ASIS; it does not cross the midline (volunteer study). The shaded area follows this description.' },
      m: { tr: 'Motor etki: lateral karın duvarı kaslarında (eksternal/internal oblik, transversus abdominis; T7–L1 ventral dalları) belirgin gevşeme ölçülmüştür.', en: 'Motor effect: significant relaxation of the lateral abdominal wall muscles (external/internal oblique, transversus abdominis; ventral rami T7–L1) was measured.' } },
    s: ['hebbard', 'stoving']
  },
  ql1: {
    t: { tr: 'QL1 (lateral kuadratus lumborum) – prob yerleşimi', en: 'QL1 (lateral quadratus lumborum) – probe placement' },
    pose: 'lateral', cvx: 1, armUp: -1, armFlex: 1, legFlex: 1, y: 1.075,
    curves: [{ pts: [['s', 1.03, -70], ['s', 1.045, -110], ['s', 1.05, -140], ['s', 1.045, -165]], n: { tr: 'İliak krista', en: 'Iliac crest' }, at: 2 }, { pts: [['s', 1.14, -105], ['s', 1.16, -140], ['s', 1.18, -165]], n: { tr: '12. kosta', en: '12th rib' } }], th: -122, ax: 'tr', nd: 1, side: -1, tg: [-0.0799, 1.075, -0.0483], cam: [-0.45, 0.85, 0.3],
    lm: [{ y: 1.14, th: -110, n: { tr: '12. kosta ucu', en: 'Tip of 12th rib' } }],
    lines: [{ y0: 1.25, y1: 0.93, th: -118, n: { tr: 'Posterior aksiller hat', en: 'Posterior axillary line' } }],
    steps: { tr: ['Hasta masada lateral dekübitusta yatar: blok tarafı (burada sağ) üstte, alttaki kol öne uzanmış, kalça ve dizler hafif fleksiyonda.', 'İliak krista ile 12. kosta arası, posterior aksiller hat belirlenir.', 'Konveks prob iliak krista üzerinde transvers yerleştirilir; QL kası ve transversus abdominis aponevrozu görülür.', 'İğne in-plane, anteriordan posteriora; lokal anestezik QL\'nin anterolateral kenarına verilir.'], en: ['Patient lies in lateral decubitus on the table: block side (here right) up, lower arm forward, hips and knees slightly flexed.', 'Identify the posterior axillary line between the iliac crest and the 12th rib.', 'Place a curvilinear probe transversely above the iliac crest; QL and the transversus abdominis aponeurosis are seen.', 'Needle in-plane, anterior to posterior; local anaesthetic is given at the anterolateral border of QL.'] },
    eff: { area: function (p, pt) { if (!pt.trunk) return 0; var a = Math.atan2(p.x, p.z) * 180 / Math.PI; if (p.y < 0.9 || p.y > 1.15 || a < -125 || a > 0) return 0; return a < -45 ? 1 : 0.6; }, flat: 1,
      d: { tr: 'QL1 bir fasya bloğudur: lokal anestezik QL\'nin anterolateral kenarında transversalis fasya boyunca açılır ve bu fasyanın uzandığı kas aralarına yayılır; etki bu planda seyreden T(9)–L1 sinirlerinin ön karın duvarına uzanan seyrini izler. Lateral QL (QL1) için gönüllülerde dermatom haritası sınırlıdır; şekildeki alan ipsilateral anterolateral karın duvarını yaklaşık gösterir. Karşılaştırma için: transmusküler QL L2 seviyesinde ağırlıkla T9–L1, L4 seviyesinde T11–L1 dermatomlarını etkilemiştir.', en: 'QL1 is a fascial plane block: local anaesthetic opens along the transversalis fascia at the anterolateral border of QL and spreads between the muscles this fascia separates; the effect follows the course of the T(9)–L1 nerves in this plane to the anterior abdominal wall. Volunteer dermatome data for lateral QL (QL1) are limited; the shaded area approximates the ipsilateral anterolateral abdominal wall. For comparison: transmuscular QL at L2 mainly affected T9–L1 and at L4 T11–L1.' },
      m: { tr: 'Motor etki: enjeksiyon TAP ile komşu fasyal plandadır; lateral karın duvarı kaslarında gevşeme beklenebilir (TAP verisine dayalı çıkarım).', en: 'Motor effect: the injection lies in a plane adjacent to the TAP; relaxation of lateral abdominal wall muscles may be expected (inferred from TAP data).' } },
    s: ['elsh', 'lu']
  },
  esp: {
    t: { tr: 'ESP bloğu (T5) – prob yerleşimi', en: 'ESP block (T5) – probe placement' },
    pose: 'prone', armUp: -1, labTh: -150, y: 1.375, th: -169, ax: 'sag', nd: 1, side: -1, tg: [-0.0304, 1.375, -0.0777], cam: [-0.45, 0.8, -0.35],
    lm: [{ y: 1.465, th: 180, n: { tr: 'C7 spinöz çıkıntı', en: 'C7 spinous process' } }, { y: 1.385, th: 180, n: { tr: 'T5 spinöz çıkıntı', en: 'T5 spinous process' } }, { y: 1.33, th: -150, n: { tr: 'Skapula alt açısı (≈T7)', en: 'Inferior scapular angle (≈T7)' } }],
    lines: [{ y0: 1.47, y1: 1.05, th: 180, n: { tr: 'Arka orta hat', en: 'Posterior midline' } }],
    steps: { tr: ['Hasta yüzüstü (prone) yatar ya da oturur; blok sırttan, dorsal yüzeyden yapılır.', 'C7\'den aşağı sayılarak T5 spinöz çıkıntısı bulunur.', 'Lineer prob orta hattın yaklaşık 3 cm lateralinde parasagital yerleştirilir; T5 transvers çıkıntısı ve üzerindeki erector spinae görülür.', 'İğne in-plane, kranialden kaudale ilerletilir; uç transvers çıkıntının üzerinde, erector spinae\'nin derinindedir.'], en: ['Patient prone or sitting; the block is performed from the back (dorsal surface).', 'Count down from C7 to the T5 spinous process.', 'Place a linear probe parasagittally about 3 cm lateral to the midline; the T5 transverse process with erector spinae above it is seen.', 'Advance the needle in-plane cranial to caudal; the tip lies on the transverse process, deep to erector spinae.'] },
    eff: { hi: range('T4', 'T11'), em: range('T6', 'T9'), area: function (p, pt) { if (!pt.trunk) return 0; var a = Math.atan2(p.x, p.z) * 180 / Math.PI; return (a < -118 || a > 175) ? 1 : (a <= 2 ? 0.75 : 0); }, endCam: [-0.8, 0.6, 0.1],
      d: { tr: 'Blok sırttan (dorsal yüzeyden) yapılır. Dorsal dallar tutarlı olarak etkilenir: arka göğüs koyu boyalıdır (T5 gönüllü çalışmasında duyu kaybı T6–T9, azalma T4–T11). Yayılım ventral dallara (interkostal sinirlere) ulaştığında etki bu sinirlerin seyrini izleyerek kostalar boyunca sırttan yana ve öne, ön orta hatta kadar yarım ay biçiminde uzanır; bu kısım açık renkle gösterilmiştir ve kişiden kişiye değişkendir. Animasyonun sonunda kamera yana dönerek bu alanı gösterir.', en: 'The block is performed from the back (dorsal surface). Dorsal rami are consistently involved: the posterior thorax is shaded dark (T5 volunteer study: loss T6–T9, reduction T4–T11). When spread reaches the ventral rami (intercostal nerves), the effect follows the course of these nerves along the ribs from the back around the side to the anterior midline in a half-moon shape; this part is shown lighter and varies between individuals. At the end of the animation the camera turns to the side to show this area.' },
      m: { tr: 'Motor etki: spinal sinirlerin dorsal dalları bloke olur (paraspinal kaslar); ekstremite kas gücü etkilenmez.', en: 'Motor effect: dorsal rami of the spinal nerves are blocked (paraspinal muscles); limb strength is not affected.' } },
    s: ['forero', 'chin', 'zhang', 'sorenstua']
  },
  peng: {
    t: { tr: 'PENG bloğu – prob yerleşimi', en: 'PENG block – probe placement' },
    pose: 'supine', cvx: 1, y: 0.937, th: -33, ax: 'peng', nd: -1, side: -1, tgL: [-0.0702, 0.9369, 0.03],
    curves: [{ pts: [['s', 0.965, -55], ['s', 0.92, -32], ['s', 0.876, -8]], n: { tr: 'İnguinal ligaman', en: 'Inguinal ligament' }, at: 1 }, { pts: [['s', 0.885, -16], ['l', 'thigh', -1, 0.05, -45], ['l', 'thigh', -1, 0.2, -50]], n: { tr: 'Femoral arter', en: 'Femoral artery' }, red: 1, at: 2 }], cam: [-0.35, 0.85, 0.4],
    lm: [{ y: 0.965, th: -55, n: { tr: 'SİAS', en: 'ASIS' } }, { y: 0.925, th: -45, n: { tr: 'AİİS', en: 'AIIS' } }, { y: 0.882, th: -22, n: { tr: 'İliopubik eminens', en: 'Iliopubic eminence' } }, { y: 0.876, th: -8, n: { tr: 'Pubik tüberkül', en: 'Pubic tubercle' } }],
    steps: { tr: ['Hasta masada sırtüstü yatar, bacaklar düz; blok tarafı (burada sağ) kasık bölgesi açıktır.', 'SİAS, AİİS ve femoral arter nabzı belirlenir.', 'Konveks prob önce AİİS üzerinde transvers konur, sonra pubik ramusa paralel olacak şekilde yaklaşık 45° döndürülür; AİİS, iliopubik eminens, iliopsoas tendonu ve femoral arter görülür.', 'İğne in-plane, lateralden mediale; uç psoas tendonu ile pubik ramus arasındaki aralıktadır.'], en: ['Patient lies supine on the table, legs straight; the groin on the block side (here right) is exposed.', 'Identify the ASIS, AIIS and femoral pulse.', 'Place a curvilinear probe transversely over the AIIS, then rotate about 45° to align with the pubic ramus; AIIS, iliopubic eminence, iliopsoas tendon and femoral artery are seen.', 'Needle in-plane, lateral to medial; the tip lies between the psoas tendon and the pubic ramus.'] },
    eff: { capsule: 1, endCam: [0.05, 1.0, 0.12], endDist: 0.75, area: function (p, pt) { var c = V(-0.09, 0.89, 0.1), d = Math.hypot(p.x - c.x, p.y - c.y); if (p.z < 0.0 || p.x > -0.02) return 0; if (d < 0.055) return 1; if (pt.leg === 'thigh' && pt.side === -1) return 0.45; if (pt.leg === 'lower' && pt.side === -1 && p.x > -0.1 && p.y > 0.06) return 0.3; return 0; }, flat: 1,
      d2: 1, d: { tr: 'Hedef, femoral (ve varsa aksesuar obturator) sinirin anterior kalça kapsülüne giden dallarıdır; bu dallar iliopsoas kasının içinde ve epimizyumu boyunca seyreder. Görüntüleme ve kadavra çalışmalarında enjektat ağırlıkla iliopsoas kompartmanında kalır; kapsüle yayılım az ve tutarsızdır, obturator sinir genellikle boyanmaz. Koyu alan: hedefin cilde izdüşümü. Açık alan (değişken, hacimle artar): femoral sinirin kendisi de boyanırsa ön uyluk ve safen sinir alanı (dizin ve bacağın medial yüzü); kadavra çalışmasında femoral sinir 20 mL\'de olguların yarısında, 30 mL\'de hepsinde boyanmıştır. Obturator sinirin ön dalı ve LFKS daha az sıklıkla etkilenir.', en: 'The target is the branches of the femoral (and, when present, accessory obturator) nerve to the anterior hip capsule; they run within and along the epimysium of the iliopsoas. Imaging and cadaver studies show the injectate mainly stays in the iliopsoas compartment, with little and inconsistent spread to the capsule; the obturator nerve is usually not stained. Dark area: skin projection of the target. Light area (variable, increases with volume): if the femoral nerve itself is reached, the anterior thigh and saphenous territory (medial knee and leg); in a cadaver study the femoral nerve was stained in half of the 20 mL and all of the 30 mL specimens. The anterior branch of the obturator nerve and the LFCN are involved less often.' },
      m: { tr: 'Motor etki: PENG motor koruyucu olarak tanımlanmıştır, ancak kadavra verisi 20–30 mL\'de bunu desteklemez; femoral sinir boyanırsa kuadriseps (L3, diz ekstansiyonu) zayıflayabilir. Erken mobilizasyon gerekiyorsa düşük hacim tercih edilebilir.', en: 'Motor effect: PENG was described as motor-sparing, but cadaver data at 20–30 mL do not support this; if the femoral nerve is stained, the quadriceps (L3, knee extension) may weaken. A lower volume may be preferred when early mobilisation is needed.' } },
    s: ['giron', 'short', 'kim', 'diwan', 'balocco', 'gautier']
  },
  pecs1: {
    t: { tr: 'PECS I – prob yerleşimi', en: 'PECS I – probe placement' },
    pose: 'supine', armUp: 1, y: 1.36, th: 38, ax: 'pecs', nd: -1, side: 1, tg: [0.1055, 1.36, 0.0764], cam: [0.4, 0.85, 0.35],
    lm: [{ y: 1.42, th: 35, n: { tr: 'Klavikula lateral 1/3', en: 'Lateral third of clavicle' } }, { y: 1.40, th: 52, n: { tr: 'Korakoid çıkıntı', en: 'Coracoid process' } }, { y: 1.362, th: 48, n: { tr: '3. kosta', en: '3rd rib' } }],
    steps: { tr: ['Hasta sırtüstü, kol 90° abdüksiyonda.', 'Klavikula lateral 1/3\'ü, korakoid çıkıntı ve 3. kosta belirlenir.', 'Lineer prob klavikulanın altında oblik konur; pektoralis majör, minör ve aralarındaki torakoakromiyal arterin pektoral dalı görülür.', 'İğne in-plane, mediokranialden laterokaudale; lokal anestezik pektoralis majör ile minör arasına (interpektoral plan) verilir.'], en: ['Patient supine with the arm abducted 90°.', 'Identify the lateral third of the clavicle, the coracoid process and the 3rd rib.', 'Place a linear probe obliquely below the clavicle; pectoralis major, minor and the pectoral branch of the thoracoacromial artery between them are seen.', 'Needle in-plane, medio-cranial to latero-caudal; local anaesthetic is given between pectoralis major and minor (interpectoral plane).'] },
    eff: { flat: 1, d2: 1, area: function (p, pt) { if (!pt.trunk) return 0; var a = Math.atan2(p.x, p.z) * 180 / Math.PI; return (p.y > 1.24 && p.y < 1.43 && a > 8 && a < 75) ? 1 : 0; },
      d: { tr: 'Hedef medial ve lateral pektoral sinirlerdir; bunlar motor ve derin duyu sinirleridir, cildi innerve etmez. Bu yüzden dermatom boyanmaz. Koyu alan pektoralis majörün göğüs duvarındaki izdüşümüdür, yani etkinin hedefi. Göğüs kaslarının gerilmesine bağlı ağrıda (ekspander, subpektoral protez) kullanılır.', en: 'The targets are the medial and lateral pectoral nerves, which are motor and deep sensory nerves and do not supply the skin, so no dermatome is shaded. The dark area is the projection of pectoralis major on the chest wall, i.e. the target. Used for pain from stretching of the chest muscles (expanders, subpectoral implants).' },
      m: { tr: 'Motor etki: pektoralis majör ve minör (medial ve lateral pektoral sinirler, C5–T1).', en: 'Motor effect: pectoralis major and minor (medial and lateral pectoral nerves, C5–T1).' } },
    s: ['blanco11', 'woodworth']
  },
  pecs2: {
    t: { tr: 'PECS II – prob yerleşimi', en: 'PECS II – probe placement' },
    pose: 'supine', armUp: 1, y: 1.36, th: 38, ax: 'pecs', nd: -1, side: 1, tg: [0.134, 1.36, 0.0467], slide: { y: 1.335, th: 62 }, cam: [0.4, 0.85, 0.35],
    lm: [{ y: 1.42, th: 35, n: { tr: 'Klavikula lateral 1/3', en: 'Lateral third of clavicle' } }, { y: 1.40, th: 52, n: { tr: 'Korakoid çıkıntı', en: 'Coracoid process' } }, { y: 1.335, th: 64, n: { tr: '4. kosta, ön aksiller hat', en: '4th rib, anterior axillary line' } }],
    steps: { tr: ['Hasta sırtüstü, kol 90° abdüksiyonda.', 'Klavikula lateral 1/3\'ü ve korakoid çıkıntı belirlenir.', 'Lineer prob klavikulanın altında oblik konur (PECS I: pektoralis major ile minör arası), sonra inferolaterale kaydırılarak 3.–4. kosta ve serratus anterior görülür.', 'İğne in-plane, mediokranialden laterokaudale; ikinci enjeksiyon pektoralis minör ile serratus anterior arasına yapılır.'], en: ['Patient supine with the arm abducted 90°.', 'Identify the lateral third of the clavicle and the coracoid process.', 'Place a linear probe obliquely below the clavicle (PECS I: between pectoralis major and minor), then slide inferolaterally to see the 3rd–4th ribs and serratus anterior.', 'Needle in-plane, medio-cranial to latero-caudal; the second injection goes between pectoralis minor and serratus anterior.'] },
    _note: { tr: 'Hedeflenen sinirler: pektoral sinirler, interkostobrakiyal sinir, 3.–6. interkostal sinirler ve uzun torasik sinir (vurgulu bantlar, sol).', en: 'Target nerves: pectoral nerves, intercostobrachial nerve, intercostals III–VI and the long thoracic nerve (highlighted bands, left).' },
    eff: { hi: ['T2'].concat(range('T3', 'T6')), area: function (p, pt) { if (!pt.trunk) return pt.arm ? 1 : 0; var a = Math.atan2(p.x, p.z) * 180 / Math.PI; return a > 18 && a < 125 ? 1 : 0; },
      d: { tr: 'Hedef sinirler: interkostobrakiyal (T2) ve 3.–6. interkostal sinirlerin lateral kutanöz dalları; etki posterior aksiller hattan meme hizasına (midklaviküler hat) kadar yan-ön göğüs duvarı, aksilla ve kolun medial yüzüdür (sol). Sternuma yakın ön kutanöz dallar genellikle etkilenmez.', en: 'Target nerves: intercostobrachial (T2) and the lateral cutaneous branches of intercostals III–VI; the effect covers the lateral-anterior chest wall from the posterior axillary line to the breast (mid-clavicular line), the axilla and inner arm (left). Anterior cutaneous branches near the sternum are usually spared.' },
      m: { tr: 'Motor etki: pektoral sinirler (pektoralis major/minör, C5–T1) ve uzun torasik sinir (serratus anterior, C5–C7) hedeflenir.', en: 'Motor effect: the pectoral nerves (pectoralis major/minor, C5–T1) and the long thoracic nerve (serratus anterior, C5–C7) are targeted.' } },
    s: ['blanco', 'woodworth']
  },
  sap: {
    t: { tr: 'Serratus anterior plan bloğu – prob yerleşimi', en: 'Serratus anterior plane block – probe placement' },
    pose: 'supine', armUp: -1, y: 1.31, th: -89, ax: 'sag', nd: 1, side: -1, tg: [-0.1589, 1.31, 0.0018], cam: [-0.85, 0.5, 0.1],
    lm: [{ y: 1.31, th: -88, n: { tr: '5. kosta, orta aksiller hat', en: '5th rib, mid-axillary line' } }, { y: 1.40, th: -75, n: { tr: 'Aksilla', en: 'Axilla' } }],
    lines: [{ y0: 1.38, y1: 1.10, th: -90, n: { tr: 'Orta aksiller hat', en: 'Mid-axillary line' } }],
    steps: { tr: ['Hasta sırtüstü (veya lateral), kol abdüksiyonda.', 'Orta aksiller hatta 4.–5. kosta belirlenir.', 'Lineer prob sagital konur; latissimus dorsi, serratus anterior ve kostalar görülür.', 'İğne in-plane, kranialden kaudale; lokal anestezik serratus anteriorun üstüne (yüzeyel) veya altına (derin) verilir.'], en: ['Patient supine (or lateral) with the arm abducted.', 'Identify the 4th–5th rib in the mid-axillary line.', 'Place a linear probe sagittally; latissimus dorsi, serratus anterior and the ribs are seen.', 'Needle in-plane cranial to caudal; local anaesthetic is given superficial or deep to serratus anterior.'] },
    eff: { hi: range('T2', 'T9'), em: range('T3', 'T7'), area: AR({ a0: -150, a1: -20, d0: -125, d1: -55, w: 0.6 }),
      d: { tr: 'Gönüllülerde hemitoraksta uzun süreli parestezi sağlamıştır. Etki interkostal sinirlerin lateral kutanöz dalları boyunca yan göğüs duvarında yoğundur, öne doğru azalır. Arka göğüs (dorsal dallar) ve sternuma yakın ön kutanöz dallar genellikle korunur.', en: 'In volunteers it produced long-lasting paraesthesia of the hemithorax. The effect is dense over the lateral chest wall along the lateral cutaneous branches of the intercostal nerves and fades anteriorly. The posterior chest (dorsal rami) and the anterior cutaneous branches near the sternum are usually spared.' },
      m: { tr: 'Motor etki: belirgin değildir; uzun torasik sinir (serratus anterior) etkilenebilir.', en: 'Motor effect: not significant; the long thoracic nerve (serratus anterior) may be affected.' } },
    s: ['blanco13']
  },
  pvb: {
    t: { tr: 'Torasik paravertebral blok – prob yerleşimi', en: 'Thoracic paravertebral block – probe placement' },
    pose: 'prone', armUp: -1, labTh: -150, y: 1.395, th: -166, ax: 'sag', nd: 1, side: -1, tg: [-0.0379, 1.395, -0.0748], cam: [-0.45, 0.8, -0.35],
    lm: [{ y: 1.465, th: 180, n: { tr: 'C7 spinöz çıkıntı', en: 'C7 spinous process' } }, { y: 1.405, th: 180, n: { tr: 'T4 spinöz çıkıntı', en: 'T4 spinous process' } }],
    lines: [{ y0: 1.47, y1: 1.15, th: 180, n: { tr: 'Arka orta hat', en: 'Posterior midline' } }],
    steps: { tr: ['Hasta oturur ya da yüzüstü yatar.', 'C7\'den sayılarak T4 düzeyi bulunur.', 'Lineer prob orta hattın 2,5 cm lateralinde parasagital konur; transvers çıkıntılar, süperior kostotransvers ligaman ve plevra görülür.', 'İğne in-plane kranialden kaudale; uç ligaman ile plevra arasındaki paravertebral aralığa ulaşır, enjeksiyonla plevra aşağı itilir.'], en: ['Patient sitting or prone.', 'Count down from C7 to T4.', 'Place a linear probe parasagittally 2.5 cm lateral to the midline; transverse processes, the superior costotransverse ligament and pleura are seen.', 'Needle in-plane cranial to caudal; the tip reaches the paravertebral space between the ligament and pleura, and injection pushes the pleura down.'] },
    eff: { hi: range('T2', 'T7'), em: range('T3', 'T6'), area: AR({ a0: -180.5, a1: 2, d0: -180.5, d1: -110, w: 0.7 }),
      d: { tr: 'Dorsal ve ventral dallar birlikte bloke olur: tek taraflı segmenter bant sırttan ön orta hatta kadar uzanır. Tek enjeksiyonda MRG\'de interkostal, paravertebral ve epidural alana yayılım tutarlıdır, ancak duyu bloğu değişkendir ve arkada öndekinden daha geniştir; olguların %30\'unda karşı tarafa yayılım olmuştur.', en: 'Dorsal and ventral rami are blocked together: a unilateral segmental band from the back to the anterior midline. After a single injection MRI shows consistent spread to the intercostal, paravertebral and epidural spaces, but sensory block is variable and wider posteriorly than anteriorly; contralateral spread occurred in 30%.' },
      m: { tr: 'Motor etki: interkostal ve paraspinal kaslar; sempatik zincir etkilenebilir (hipotansiyon).', en: 'Motor effect: intercostal and paraspinal muscles; the sympathetic chain may be affected (hypotension).' } },
    s: ['krediet15', 'pangth']
  },
  rib: {
    t: { tr: 'Romboid interkostal blok – prob yerleşimi', en: 'Rhomboid intercostal block – probe placement' },
    pose: 'prone', armUp: -1, labTh: -140, y: 1.36, th: -154, ax: 'sag', nd: 1, side: -1, tg: [-0.0717, 1.36, -0.0825], cam: [-0.5, 0.8, -0.3],
    lm: [{ y: 1.385, th: 180, n: { tr: 'T5 spinöz çıkıntı', en: 'T5 spinous process' } }, { y: 1.33, th: -150, n: { tr: 'Skapula alt açısı (≈T7)', en: 'Inferior scapular angle (≈T7)' } }],
    lines: [{ y0: 1.47, y1: 1.15, th: 180, n: { tr: 'Arka orta hat', en: 'Posterior midline' } }],
    steps: { tr: ['Hasta yüzüstü veya oturur, kol önde (skapula laterale açılır).', 'Skapula medial kenarı ile omurga arası, T5–T6 düzeyi belirlenir.', 'Lineer prob oblik sagital konur; trapez, romboid majör, interkostal kaslar, kostalar ve plevra görülür.', 'İğne in-plane kranialden kaudale; lokal anestezik romboid majör ile interkostal kaslar arasına verilir.'], en: ['Patient prone or sitting, arm forward (scapula moves laterally).', 'Identify the space between the medial scapular border and the spine at T5–T6.', 'Place a linear probe obliquely sagittal; trapezius, rhomboid major, intercostal muscles, ribs and pleura are seen.', 'Needle in-plane cranial to caudal; local anaesthetic is given between rhomboid major and the intercostal muscles.'] },
    eff: { flat: 1, area: AR({ a0: -180.5, a1: -40, y0: 1.18, y1: 1.43, d0: -180.5, d1: -110, w: 0.55 }),
      d: { tr: 'Fasya bloğudur: lokal anestezik romboid kas altında kostalar boyunca yayılır ve interkostal sinirlerin dallarına ulaşır. Etki arka göğüste yoğun, yana doğru değişkendir. Kesin dermatom aralığı için gönüllü verisi sınırlıdır; tanımlayıcı bildirim kaynak olarak verilmiştir.', en: 'A fascial plane block: local anaesthetic spreads along the ribs beneath the rhomboid and reaches branches of the intercostal nerves. The effect is dense over the posterior chest and variable laterally. Volunteer data on exact dermatomes are limited; the original description is cited.' },
      m: { tr: 'Motor etki: belirgin değildir.', en: 'Motor effect: not significant.' } },
    s: ['elsh16']
  },
  spsip: {
    t: { tr: 'SPSIP bloğu – prob yerleşimi', en: 'SPSIP block – probe placement' },
    pose: 'prone', armUp: -1, labTh: -140, y: 1.43, th: -156, ax: 'sag', nd: -1, side: -1, tg: [-0.0681, 1.43, -0.0684], cam: [-0.5, 0.8, -0.3],
    lm: [{ y: 1.465, th: 180, n: { tr: 'C7 spinöz çıkıntı', en: 'C7 spinous process' } }, { y: 1.43, th: -148, n: { tr: '2.–3. kosta, skapula medial kenarı', en: '2nd–3rd rib, medial scapular border' } }],
    lines: [{ y0: 1.47, y1: 1.20, th: 180, n: { tr: 'Arka orta hat', en: 'Posterior midline' } }],
    steps: { tr: ['Hasta yüzüstü veya oturur.', 'Skapula medial kenarında 2.–3. kosta belirlenir.', 'Lineer prob oblik konur; trapez, romboid, serratus posterior superior ve kostalar görülür.', 'İğne in-plane kaudalden kraniale; kostaya temas edilir, lokal anestezik serratus posterior superior ile interkostal kaslar arasına verilir.'], en: ['Patient prone or sitting.', 'Identify the 2nd–3rd rib at the medial border of the scapula.', 'Place a linear probe obliquely; trapezius, rhomboid, serratus posterior superior and ribs are seen.', 'Needle in-plane caudal to cranial; contact the rib and give local anaesthetic between serratus posterior superior and the intercostal muscles.'] },
    eff: { hi: ['C3', 'C4'].concat(range('T2', 'T10')), em: range('T2', 'T7'), area: AR({ a0: -180.5, a1: 2, d0: -180.5, d1: -100, w: 0.6 }),
      d: { tr: 'Kadavrada boya C7–T7 arasında yayılmış; hastalarda ense, omuz ve hemitoraksta C3–T10 arasında dermatomal blok bildirilmiştir. Etki arkada yoğun, yana ve öne doğru değişkendir.', en: 'In a cadaver dye spread from C7 to T7; in patients, dermatomal block from C3 to T10 over the back of the neck, shoulder and hemithorax was reported. The effect is dense posteriorly and variable laterally and anteriorly.' },
      m: { tr: 'Motor etki: belirgin değildir.', en: 'Motor effect: not significant.' } },
    s: ['tulgar23']
  },
  mtapa: {
    t: { tr: 'M-TAPA – prob yerleşimi', en: 'M-TAPA – probe placement' },
    pose: 'supine', y: 1.15, th: -38, ax: 'sag', nd: -1, side: 0, tg: [-0.0816, 1.15, 0.0623], cam: [-0.4, 0.85, 0.3],
    lm: [{ y: 1.17, th: -30, n: { tr: '10. kosta kıkırdağı (kosta kenarı)', en: '10th costal cartilage (costal margin)' } }, { y: 1.20, th: 0, n: { tr: 'Ksifoid', en: 'Xiphoid' } }],
    steps: { tr: ['Hasta sırtüstü; blok her iki tarafa yapılır.', 'Kosta kenarında 10. kosta kıkırdağı belirlenir.', 'Lineer prob kıkırdağın alt kenarında sagital konur; kıkırdak, transversus abdominis ve kıkırdağın alt yüzü görülür.', 'İğne in-plane kaudalden kraniale (sefalad); lokal anestezik kıkırdağın alt yüzüne, transversus abdominis ile arasına verilir.'], en: ['Patient supine; the block is done on both sides.', 'Identify the 10th costal cartilage at the costal margin.', 'Place a linear probe sagittally at the lower border of the cartilage; the cartilage, transversus abdominis and the undersurface of the cartilage are seen.', 'Needle in-plane caudal to cranial (cephalad); local anaesthetic is given on the undersurface of the cartilage, between it and transversus abdominis.'] },
    eff: { hi: range('T7', 'T11'), area: AR({ bil: 1, a0: -95, a1: 0.5, d0: -40, d1: 0.5, w: 0.5 }),
      d: { tr: 'Ağırlıkla T7–T11 ön kutanöz dallar (koyu, iki taraflı); T8–T10 lateral kutanöz dallar daha az tutarlıdır (açık).', en: 'Mainly the T7–T11 anterior cutaneous branches (dark, bilateral); the T8–T10 lateral cutaneous branches are less consistent (light).' },
      m: { tr: 'Motor etki: belirgin değildir.', en: 'Motor effect: not significant.' } },
    s: ['tanaka22', 'tanaka24']
  },
  ostap: {
    t: { tr: 'Oblik subkostal TAP (OSTAP) – prob yerleşimi', en: 'Oblique subcostal TAP (OSTAP) – probe placement' },
    pose: 'supine', y: 1.155, th: -26, ax: 'line', axTo: [1.20, 0], nd: 1, side: 0, tg: [-0.0595, 1.155, 0.0769], cam: [-0.35, 0.85, 0.35],
    lm: [{ y: 1.20, th: 0, n: { tr: 'Ksifoid', en: 'Xiphoid' } }, { y: 1.17, th: -30, n: { tr: 'Kosta kenarı', en: 'Costal margin' } }],
    steps: { tr: ['Hasta sırtüstü; blok genellikle iki taraflı yapılır.', 'Ksifoid ve kosta kenarı belirlenir.', 'Lineer prob ksifoidin hemen altında, kosta kenarına paralel ve onun hemen altında oblik konur; rektus abdominis ve derinindeki transversus abdominis görülür.', 'İğne ksifoid yanından in-plane; lokal anestezik rektus abdominis ile transversus abdominis arasına verilir ve hidrodiseksiyonla kosta kenarı boyunca kaudolaterale, internal oblik ile transversus abdominis arasındaki plana uzatılır.'], en: ['Patient supine; the block is usually done on both sides.', 'Identify the xiphoid and the costal margin.', 'Place a linear probe obliquely just below the xiphoid, parallel to and just below the costal margin; rectus abdominis and transversus abdominis deep to it are seen.', 'Needle in-plane from beside the xiphoid; local anaesthetic is given between rectus abdominis and transversus abdominis and extended caudolaterally along the costal margin with hydrodissection into the plane between internal oblique and transversus abdominis.'] },
    eff: { hi: range('T7', 'T11'), area: AR({ bil: 1, a0: -75, a1: 0.5, d0: -45, d1: 0.5, w: 0.5 }),
      d: { tr: 'Duyusal tutulum çoğunlukla T7–T11 dermatomlarındadır (koyu, iki taraflı); karşılaştırmalı çalışmada her iki blokta T7–T11 yoğun duyusal analjezi bildirilmiştir. Enjeksiyon hattı laterale uzatıldıkça T12–L1 değişken olarak tutulabilir (açık).', en: 'Sensory block is mostly in the T7–T11 dermatomes (dark, bilateral); a comparative trial reported dense sensory analgesia at T7–T11. As the injection line is extended laterally, T12–L1 may be reached variably (light).' },
      m: { tr: 'Motor etki: belirgin değildir.', en: 'Motor effect: not significant.' } },
    s: ['hebbard08', 'hebbard10', 'bilge23']
  },
  eoi: {
    t: { tr: 'EOI bloğu – prob yerleşimi', en: 'EOI block – probe placement' },
    pose: 'supine', armUp: -1, y: 1.22, th: -57, ax: 'sag', nd: 1, side: -1, tg: [-0.1252, 1.22, 0.052], cam: [-0.6, 0.75, 0.2],
    lm: [{ y: 1.22, th: -55, n: { tr: '6. kosta, ön aksiller hat', en: '6th rib, anterior axillary line' } }, { y: 1.17, th: -30, n: { tr: 'Kosta kenarı', en: 'Costal margin' } }],
    lines: [{ y0: 1.35, y1: 1.05, th: -60, n: { tr: 'Ön aksiller hat', en: 'Anterior axillary line' } }],
    steps: { tr: ['Hasta sırtüstü.', 'Ön aksiller hat ile midklaviküler hat arasında 6. kosta belirlenir.', 'Lineer prob parasagital oblik konur; eksternal oblik kas ve altında 6.–7. kostalar görülür.', 'İğne in-plane kranialden kaudale; lokal anestezik eksternal oblik ile kostalar/interkostal kaslar arasına verilir.'], en: ['Patient supine.', 'Identify the 6th rib between the anterior axillary and mid-clavicular lines.', 'Place a linear probe parasagittally oblique; external oblique and the 6th–7th ribs beneath it are seen.', 'Needle in-plane cranial to caudal; local anaesthetic is given between external oblique and the ribs/intercostal muscles.'] },
    eff: { hi: range('T6', 'T10'), area: AR({ a0: -100, a1: 2, d0: -100, d1: -20, w: 0.7 }),
      d: { tr: 'Kadavrada T7–T10 interkostal sinirlerin hem lateral hem ön dalları boyanmış; hastalarda ön aksiller hatta T6–T10, orta hatta T6–T9 dermatomal blok bildirilmiştir.', en: 'In cadavers both lateral and anterior branches of the T7–T10 intercostal nerves were stained; in patients dermatomal block of T6–T10 at the anterior axillary line and T6–T9 at the midline was reported.' },
      m: { tr: 'Motor etki: belirgin değildir.', en: 'Motor effect: not significant.' } },
    s: ['elsh21']
  },
  rifpb: {
    t: { tr: 'RIFPB – prob yerleşimi', en: 'RIFPB – probe placement' },
    pose: 'supine', y: 1.185, th: -11, ax: 'sag', nd: 1, side: 0, tg: [-0.0263, 1.185, 0.0837], cam: [-0.3, 0.85, 0.35],
    lm: [{ y: 1.20, th: 0, n: { tr: 'Ksifoid', en: 'Xiphoid' } }, { y: 1.19, th: -14, n: { tr: '7.–8. kosta kıkırdakları', en: '7th–8th costal cartilages' } }],
    steps: { tr: ['Hasta sırtüstü; sternotomide her iki tarafa yapılır.', 'Ksifoidin yanında 7.–8. kosta kıkırdakları belirlenir.', 'Lineer prob parasagital konur; rektus abdominis ve kıkırdaklar görülür.', 'İğne in-plane kranialden kaudale; lokal anestezik rektus abdominis ile kosta kıkırdakları arasına verilir.'], en: ['Patient supine; for sternotomy it is done on both sides.', 'Identify the 7th–8th costal cartilages beside the xiphoid.', 'Place a linear probe parasagittally; rectus abdominis and the cartilages are seen.', 'Needle in-plane cranial to caudal; local anaesthetic is given between rectus abdominis and the costal cartilages.'] },
    eff: { hi: range('T6', 'T9'), area: AR({ bil: 1, a0: -30, a1: 0.5 }),
      d: { tr: 'Hedef alt sternum ve ksifoid çevresindeki ön kutanöz dallardır (yaklaşık T6–T9, iki taraflı); sternotomi kesisinin alt kısmı ve dren yerleri için tanımlanmıştır. Tanımlayıcı bildirim kaynak olarak verilmiştir.', en: 'The target is the anterior cutaneous branches around the lower sternum and xiphoid (about T6–T9, bilateral); described for the lower part of the sternotomy incision and drain sites. The original description is cited.' },
      m: { tr: 'Motor etki: belirgin değildir.', en: 'Motor effect: not significant.' } },
    s: ['tulgar23b']
  },
  rsb: {
    t: { tr: 'Rektus kılıf bloğu – prob yerleşimi', en: 'Rectus sheath block – probe placement' },
    pose: 'supine', y: 1.045, th: -10, ax: 'tr', nd: -1, side: 0, tg: [-0.0185, 1.045, 0.0794], cam: [-0.3, 0.85, 0.4],
    lm: [{ y: 1.03, th: 0, n: { tr: 'Umbilikus', en: 'Umbilicus' } }],
    steps: { tr: ['Hasta sırtüstü; orta hat kesisinde her iki tarafa yapılır.', 'Umbilikus düzeyinde rektus kası belirlenir.', 'Lineer prob transvers konur; rektus abdominis ve arka rektus kılıfı görülür.', 'İğne in-plane lateralden mediale; lokal anestezik rektus kası ile arka kılıf arasına verilir (epigastrik damarlara dikkat).'], en: ['Patient supine; for a midline incision it is done on both sides.', 'Identify the rectus muscle at the level of the umbilicus.', 'Place a linear probe transversely; rectus abdominis and the posterior rectus sheath are seen.', 'Needle in-plane lateral to medial; local anaesthetic is given between the rectus muscle and the posterior sheath (beware the epigastric vessels).'] },
    eff: { hi: range('T9', 'T11'), area: AR({ bil: 1, a0: -28, a1: 0.5 }),
      d: { tr: 'Ön kutanöz dallar rektus kılıfında bloke olur: umbilikus çevresinde, orta hatta iki taraflı dar bir alan (yaklaşık T9–T11). Lateral karın duvarı etkilenmez.', en: 'Anterior cutaneous branches are blocked in the rectus sheath: a narrow bilateral midline area around the umbilicus (about T9–T11). The lateral abdominal wall is not affected.' },
      m: { tr: 'Motor etki: belirgin değildir.', en: 'Motor effect: not significant.' } },
    s: ['lee']
  },
  ql2: {
    t: { tr: 'QL2 (posterior kuadratus lumborum) – prob yerleşimi', en: 'QL2 (posterior quadratus lumborum) – probe placement' },
    pose: 'lateral', cvx: 1, armUp: -1, armFlex: 1, legFlex: 1, y: 1.075, th: -141, ax: 'tr', nd: 1, side: -1, tg: [-0.0579, 1.075, -0.0623], cam: [-0.45, 0.85, 0.3],
    curves: [{ pts: [['s', 1.03, -70], ['s', 1.045, -110], ['s', 1.05, -140], ['s', 1.045, -165]], n: { tr: 'İliak krista', en: 'Iliac crest' }, at: 2 }, { pts: [['s', 1.14, -105], ['s', 1.16, -140], ['s', 1.18, -165]], n: { tr: '12. kosta', en: '12th rib' } }],
    steps: { tr: ['Hasta lateral dekübitusta, blok tarafı üstte.', 'İliak krista ile 12. kosta arasında posterior aksiller hat belirlenir.', 'Konveks prob transvers konur; QL kası, latissimus dorsi ve torakolomber fasya görülür.', 'İğne in-plane anteriordan posteriora; lokal anestezik QL\'nin arka yüzüne, QL ile latissimus/ESK arasındaki torakolomber fasya katmanına verilir.'], en: ['Patient in lateral decubitus, block side up.', 'Identify the posterior axillary line between the iliac crest and the 12th rib.', 'Place a curvilinear probe transversely; QL, latissimus dorsi and the thoracolumbar fascia are seen.', 'Needle in-plane anterior to posterior; local anaesthetic is given on the posterior surface of QL, in the thoracolumbar fascia layer between QL and latissimus/ESM.'] },
    eff: { flat: 1, area: AR({ a0: -150, a1: 0, y0: 0.9, y1: 1.16, d0: -150, d1: -45, w: 0.6 }),
      d: { tr: 'Fasya bloğudur: lokal anestezik QL\'nin arka yüzü boyunca torakolomber fasyada açılır. Etki ipsilateral anterolateral karın duvarındadır (yaklaşık T7–L1, değişken); gönüllü dermatom verisi sınırlıdır.', en: 'A fascial plane block: local anaesthetic opens along the posterior surface of QL in the thoracolumbar fascia. The effect is on the ipsilateral anterolateral abdominal wall (about T7–L1, variable); volunteer dermatome data are limited.' },
      m: { tr: 'Motor etki: belirgin değildir.', en: 'Motor effect: not significant.' } },
    s: ['elsh']
  },
  ql3: {
    t: { tr: 'QL3 (transmüsküler, shamrock) – prob yerleşimi', en: 'QL3 (transmuscular, shamrock) – probe placement' },
    pose: 'lateral', cvx: 1, armUp: -1, armFlex: 1, legFlex: 1, y: 1.06, th: -135, ax: 'tr', nd: -1, side: -1, tg: [-0.0533, 1.06, -0.0479], cam: [-0.45, 0.85, 0.3],
    curves: [{ pts: [['s', 1.03, -70], ['s', 1.045, -110], ['s', 1.05, -140], ['s', 1.045, -165]], n: { tr: 'İliak krista', en: 'Iliac crest' }, at: 2 }],
    lm: [{ y: 1.10, th: 180, n: { tr: 'L3 spinöz çıkıntı', en: 'L3 spinous process' } }],
    steps: { tr: ['Hasta lateral dekübitusta, blok tarafı üstte.', 'İliak krista üzerinde posterior aksiller hat belirlenir.', 'Konveks prob transvers konur ve mediale yönlendirilir; yonca (shamrock): transvers çıkıntı sapı, önde psoas, uçta QL, arkada ESK.', 'İğne in-plane posteriordan, QL kasını geçerek; lokal anestezik QL ile psoas arasındaki fasya planına verilir.'], en: ['Patient in lateral decubitus, block side up.', 'Identify the posterior axillary line above the iliac crest.', 'Place a curvilinear probe transversely and aim medially; shamrock: transverse process stem, psoas anterior, QL at the tip, ESM posterior.', 'Needle in-plane from posterior through QL; local anaesthetic is given into the fascial plane between QL and psoas.'] },
    eff: { hi: range('T9', 'L1'), em: range('T10', 'T12'), area: AR({ a0: -180.5, a1: 1, d0: -150, d1: -40, w: 0.65 }),
      d: { tr: 'Enjektat QL ile psoas arasında açılır, QL1 alanını da kapsar ve kraniale torasik paravertebral alana yayılabilir (kadavrada sık, hastalarda değişken). L2 seviyesindeki gönüllü çalışmasında duyu alanı ağırlıkla T9–L1\'dir. Subkostal, iliohipogastrik ve ilioinguinal sinirler her olguda boyanmış; paravertebral yayılım olursa alan arkadan öne, orta hatta kadar uzanabilir (açık).', en: 'The injectate opens between QL and psoas, also covers the QL1 area and may spread cranially into the thoracic paravertebral space (common in cadavers, variable in patients). In a volunteer study at L2 the sensory area was mainly T9–L1. The subcostal, iliohypogastric and ilioinguinal nerves were stained in every case; if paravertebral spread occurs the area may extend from the back to the anterior midline (light).' },
      m: { tr: 'Motor etki: lomber pleksusa yayılım olursa kalça fleksiyonu veya kuadriseps zayıflayabilir (bir kadavra çalışmasında lomber pleksus üst dalları %70 boyanmıştır).', en: 'Motor effect: if spread reaches the lumbar plexus, hip flexion or the quadriceps may weaken (upper lumbar plexus branches were stained in 70% in one cadaver study).' } },
    s: ['dam17', 'adhik17', 'lu']
  },
  tfpb: {
    t: { tr: 'TFPB – prob yerleşimi', en: 'TFPB – probe placement' },
    pose: 'lateral', cvx: 1, armUp: -1, armFlex: 1, legFlex: 1, y: 1.055, th: -97, ax: 'tr', nd: 1, side: -1, tg: [-0.1044, 1.055, -0.0424], cam: [-0.6, 0.8, 0.25],
    lm: [{ y: 1.03, th: -100, n: { tr: 'İliak krista', en: 'Iliac crest' } }],
    lines: [{ y0: 1.25, y1: 0.93, th: -90, n: { tr: 'Orta aksiller hat', en: 'Mid-axillary line' } }],
    steps: { tr: ['Hasta lateral dekübitusta (veya sırtüstü, kalça altına destek).', 'Prob iliak kristanın hemen üstünde, orta aksiller hatta transvers konur; üç kas katmanı görülür, sonra transversus abdominisin inceldiği arka ucu izlenir.', 'Görüntü posteriora kaydırılır (prob orta aksiller hattan çok fazla sırta götürülmez); transversus abdominisin aponevroza döndüğü yer, altındaki transversalis fasya ve QL görülür.', 'İğne in-plane anteriordan posteriora ilerletilir; uç transversus abdominis kasının iyice ucuna, kasın sonlanıp aponeuroza döndüğü noktaya getirilir. Lokal anestezik kasın bittiği yerden itibaren transversus abdominis (aponeurozu) ile transversalis fasya arasına verilir; fasya aşağı itilir.'], en: ['Patient in lateral decubitus (or supine with support under the hip).', 'Place the probe transversely just above the iliac crest in the mid-axillary line; the three muscle layers are seen, then follow transversus abdominis to its tapering posterior end.', 'Shift the view posteriorly (the probe is not moved far onto the back); the point where transversus abdominis becomes aponeurosis, the transversalis fascia beneath and QL are seen.', 'Advance the needle in-plane anterior to posterior; bring the tip right to the very end of transversus abdominis, where the muscle ends and becomes aponeurosis. Local anaesthetic is given from the point where the muscle ends, between transversus abdominis (aponeurosis) and the transversalis fascia; the fascia is pushed down.'] },
    eff: { endCam: [-0.2, 1.0, 0.3], endDist: 0.3, hi: ['T12', 'L1'], area: AR({ a0: -130, a1: 0, y0: 0.86, y1: 1.02, d0: -130, d1: -30, w: 0.6 }),
      d: { tr: 'Hedef T12–L1 sinirlerinin (iliohipogastrik, ilioinguinal) proksimal seyridir: alt karın duvarı, kasık ve lateral kalçanın üst kısmı. Tanımlayıcı bildirim kaynak olarak verilmiştir.', en: 'The target is the proximal course of the T12–L1 nerves (iliohypogastric, ilioinguinal): lower abdominal wall, groin and upper lateral hip. The original description is cited.' },
      m: { tr: 'Motor etki: alt karın duvarı kasları (internal oblik, transversus abdominis) etkilenebilir.', en: 'Motor effect: the lower abdominal wall muscles (internal oblique, transversus abdominis) may be affected.' } },
    s: ['tanchin24', 'hebbard09', 'vasques19', 'dost25']
  },
  ii: {
    t: { tr: 'İlioinguinal / iliohipogastrik blok – prob yerleşimi', en: 'Ilioinguinal / iliohypogastric block – probe placement' },
    pose: 'supine', y: 0.974, th: -48, ax: 'line', axTo: [1.03, 0], nd: 1, side: -1, tg: [-0.1122, 0.974, 0.0589], cam: [-0.4, 0.85, 0.4],
    lm: [{ y: 0.965, th: -55, n: { tr: 'SİAS', en: 'ASIS' } }, { y: 1.03, th: 0, n: { tr: 'Umbilikus', en: 'Umbilicus' } }],
    curves: [{ pts: [['s', 0.965, -55], ['s', 1.0, -28], ['s', 1.03, 0]], n: { tr: 'SİAS–umbilikus hattı', en: 'ASIS–umbilicus line' }, at: 1 }],
    steps: { tr: ['Hasta sırtüstü.', 'SİAS ile umbilikus arasındaki hat belirlenir.', 'Lineer prob uzun ekseni bu hat boyunca olacak şekilde SİAS\'in hemen medialine konur; üç kas katmanı ve internal oblik ile transversus arasındaki iki sinir görülür.', 'İğne in-plane medialden laterale; lokal anestezik internal oblik ile transversus abdominis arasına, sinirlerin çevresine verilir.'], en: ['Patient supine.', 'Identify the line between the ASIS and the umbilicus.', 'Place a linear probe just medial to the ASIS with its long axis along this line; three muscle layers and the two nerves between internal oblique and transversus are seen.', 'Needle in-plane medial to lateral; local anaesthetic is given between internal oblique and transversus abdominis around the nerves.'] },
    eff: { hi: ['T12', 'L1'], area: AR({ a0: -75, a1: 0, y0: 0.86, y1: 0.99, limb: function (p, pt) { return pt.leg === 'thigh' && pt.side === -1 && p.x > -0.09 && p.z > -0.02 && p.y > 0.78 ? 0.6 : 0; } }),
      d: { tr: 'İliohipogastrik (suprapubik bölge) ve ilioinguinal (kasık, uyluğun superomedial yüzü, genital bölge) sinirlerinin alanı; T12–L1.', en: 'The territory of the iliohypogastric (suprapubic area) and ilioinguinal (groin, upper medial thigh, genital area) nerves; T12–L1.' },
      m: { tr: 'Motor etki: belirgin değildir.', en: 'Motor effect: not significant.' } },
    s: ['lee']
  },
  tlip: {
    t: { tr: 'TLIP bloğu – prob yerleşimi', en: 'TLIP block – probe placement' },
    pose: 'prone', y: 1.10, th: -168, ax: 'tr', nd: 1, side: 0, tg: [-0.0175, 1.1, -0.0771], labTh: -175, cam: [-0.3, 0.85, -0.35],
    lm: [{ y: 1.10, th: 180, n: { tr: 'L3 spinöz çıkıntı', en: 'L3 spinous process' } }, { y: 1.06, th: -120, n: { tr: 'İliak krista (L4)', en: 'Iliac crest (L4)' } }],
    lines: [{ y0: 1.30, y1: 0.98, th: 180, n: { tr: 'Arka orta hat', en: 'Posterior midline' } }],
    steps: { tr: ['Hasta yüzüstü; orta hat kesisinde iki taraflı yapılır.', 'L3 düzeyi belirlenir.', 'Prob orta hattın 2–3 cm lateralinde transvers konur; multifidus, longissimus ve iliokostalis görülür.', 'İğne in-plane lateralden mediale; lokal anestezik multifidus ile longissimus arasına (klasik) veya longissimus ile iliokostalis arasına (modifiye) verilir.'], en: ['Patient prone; for a midline incision it is done on both sides.', 'Identify the L3 level.', 'Place the probe transversely 2–3 cm lateral to the midline; multifidus, longissimus and iliocostalis are seen.', 'Needle in-plane lateral to medial; local anaesthetic is given between multifidus and longissimus (classic) or between longissimus and iliocostalis (modified).'] },
    eff: { flat: 1, area: AR({ bil: 1, a0: -180.5, a1: -140, y0: 1.06, y1: 1.165 }),
      d: { tr: 'Hedef torakolomber sinirlerin dorsal dallarıdır: anestezi alanı enjeksiyon yerinin çevresinde, kraniale ortalama 6,5 cm ve kaudale 3,9 cm uzanır ve orta hattı kapsar (iki taraflı).', en: 'The target is the dorsal rami of the thoracolumbar nerves: the anaesthetic area surrounds the injection site, extends on average 6.5 cm cranially and 3.9 cm caudally and covers the midline (bilateral).' },
      m: { tr: 'Motor etki: paraspinal kaslar (dorsal dallar).', en: 'Motor effect: paraspinal muscles (dorsal rami).' } },
    s: ['hand15', 'ahisk17']
  },
  epidural: {
    t: { tr: 'Lomber epidural – prob yerleşimi', en: 'Lumbar epidural – probe placement' },
    pose: 'lateral', armUp: -1, armFlex: 1, legFlex: 1, y: 1.130, th: -172, ax: 'sag', nd: -1, nt: [1.1218, -0.009, 1.098], side: 0, labTh: -100, cam: [-0.5, 0.8, 0.2],
    lm: [{ y: 1.06, th: -125, n: { tr: 'İliak krista (L4, Tuffier hattı)', en: 'Iliac crest (L4, Tuffier line)' } }, { y: 1.10, th: 180, n: { tr: 'L3 spinöz çıkıntı', en: 'L3 spinous process' } }],
    lines: [{ y0: 1.30, y1: 0.98, th: 180, n: { tr: 'Arka orta hat', en: 'Posterior midline' } }],
    steps: { tr: ['Hasta lateral dekübitusta veya oturur, sırt fleksiyonda.', 'İliak kristaları birleştiren Tuffier hattı (≈L4) ve L2–L3/L3–L4 aralığı belirlenir.', 'Prob orta hattın 1–2 cm lateraline, ışını orta hatta bakacak şekilde 10–15° mediale eğik (paramedian sagital oblik) konur; laminalar, ligamentum flavum–dura birleşimi ve ön kompleks görülür.', 'Rutinde ön taramayla işaretlenen noktadan girilir. Gerçek zamanlı yöntemde Tuohy iğnesi probun kaudal ucundan in-plane, kraniale ve hafif mediale ilerletilir; direnç kaybıyla epidural aralığa ulaşılır.'], en: ['Patient lateral or sitting, back flexed.', 'Identify the Tuffier line joining the iliac crests (≈L4) and the L2–L3/L3–L4 interspace.', 'Place the probe 1–2 cm lateral to the midline, tilted 10–15° medially so the beam aims at the midline (paramedian sagittal oblique); laminae, the ligamentum flavum–dura complex and the anterior complex are seen.', 'Routinely the needle enters at the point marked by pre-scanning. In the real-time technique the Tuohy needle enters in-plane from the caudal end of the probe and is advanced cranially and slightly medially; the epidural space is reached by loss of resistance.'] },
    eff: { endCam: [-0.5, 0.8, 0.2], endDist: 0.25, hi: range('T10', 'L1'), area: AR({ bil: 1, a0: -180.5, a1: 0.5 }),
      d: { tr: 'Etki iki taraflı segmenter banttır; yayılım enjeksiyon seviyesi, hacim ve hasta özelliklerine bağlıdır. Şekilde doğum analjezisi için tipik hedef olan T10–L1 gösterilmiştir.', en: 'The effect is a bilateral segmental band; spread depends on the injection level, volume and patient factors. The figure shows T10–L1, the typical target for labour analgesia.' },
      m: { tr: 'Motor etki: konsantrasyona bağlı; düşük konsantrasyonda bacak gücü büyük ölçüde korunur.', en: 'Motor effect: concentration dependent; at low concentration leg strength is largely preserved.' } },
    s: ['karmak09', 'conroy13', 'chin11r']
  },
  spinal: {
    t: { tr: 'Spinal anestezi – prob yerleşimi', en: 'Spinal anaesthesia – probe placement' },
    pose: 'lateral', armUp: -1, armFlex: 1, legFlex: 1, y: 1.101, th: -172, ax: 'sag', nd: -1, nt: [1.0933, -0.002, 1.069], side: 0, labTh: -60, cam: [-0.5, 0.8, 0.2],
    lm: [{ y: 1.06, th: -125, n: { tr: 'İliak krista (L4, Tuffier hattı)', en: 'Iliac crest (L4, Tuffier line)' } }],
    lines: [{ y0: 1.30, y1: 0.98, th: 180, n: { tr: 'Arka orta hat', en: 'Posterior midline' } }],
    steps: { tr: ['Hasta lateral dekübitusta veya oturur, sırt fleksiyonda.', 'Tuffier hattı (≈L4) ile L3–L4 aralığı belirlenir; konus medüllaris nedeniyle L2–L3\'ün altı seçilir.', 'Prob orta hattın 1–2 cm lateraline, ışını orta hatta bakacak şekilde 10–15° mediale eğik (paramedian sagital oblik) konur; ligamentum flavum–dura ve ön kompleks görülür, derinlik ölçülür.', 'Rutinde ön taramayla işaretlenen noktadan orta hattan veya paramedian girilir. Gerçek zamanlı yöntemde iğne probun kaudal ucundan in-plane, sefale ve hafif mediale ilerletilir; BOS gelince ilaç verilir.'], en: ['Patient lateral or sitting, back flexed.', 'Identify the Tuffier line (≈L4) and the L3–L4 interspace; below L2–L3 is chosen because of the conus medullaris.', 'Place the probe 1–2 cm lateral to the midline, tilted 10–15° medially so the beam aims at the midline (paramedian sagittal oblique); the ligamentum flavum–dura and the anterior complex are seen and depth is measured.', 'Routinely the needle enters midline or paramedian at the point marked by pre-scanning. In the real-time technique the needle enters in-plane from the caudal end of the probe and is advanced cephalad and slightly medially; inject when CSF appears.'] },
    eff: { endCam: [-0.5, 0.8, 0.2], endDist: 0.25, hi: range('T4', 'L1'), area: AR({ bil: 1, a0: -180.5, a1: 0.5, limb: function (p, pt) { return pt.leg ? 1 : 0; } }),
      d: { tr: 'İki taraflı duyu ve motor blok: alt gövde ve iki bacak. Şekilde sezaryen için önerilen T4 üst seviyesi gösterilmiştir; seviye ilaç dozu, barisite ve pozisyona bağlıdır.', en: 'Bilateral sensory and motor block: lower trunk and both legs. The figure shows the T4 upper level recommended for caesarean section; the level depends on dose, baricity and position.' },
      m: { tr: 'Motor etki: iki bacakta tam veya kısmi motor blok (L2–S1).', en: 'Motor effect: complete or partial motor block of both legs (L2–S1).' } },
    s: ['broad00', 'chin11', 'conroy13', 'hoyle']
  },
  isb: {
    t: { tr: 'İnterskalen blok – prob yerleşimi', en: 'Interscalene block – probe placement' },
    pose: 'supine', at: ['l', 'neck', -1, 0.28, 75], ax: 'cross', nd: 1, side: -1, peri: 1, cam: [-0.75, 0.6, 0.45],
    lm: [{ at: ['l', 'neck', -1, 0.30, 25], n: { tr: 'Sternokleidomastoid (lateral kenar)', en: 'Sternocleidomastoid (lateral border)' } }, { at: ['l', 'neck', -1, 0.1, 80], n: { tr: 'Krikoid düzeyi (C6)', en: 'Cricoid level (C6)' } }],
    steps: { tr: ['Hasta sırtüstü, baş karşı tarafa hafif döndürülmüş.', 'Krikoid (C6) düzeyinde sternokleidomastoidin lateral kenarı belirlenir.', 'Lineer prob boyunda transvers (oblik aksiyel) konur; ön ve orta skalen arasında C5–C6 kökleri "trafik ışığı" gibi görülür.', 'İğne in-plane lateralden mediale; lokal anestezik C5–C6 köklerinin çevresine verilir.'], en: ['Patient supine, head turned slightly away.', 'Identify the lateral border of sternocleidomastoid at the cricoid (C6) level.', 'Place a linear probe transversely (oblique axial) on the neck; the C5–C6 roots are seen between anterior and middle scalene like a "traffic light".', 'Needle in-plane lateral to medial; local anaesthetic is given around the C5–C6 roots.'] },
    eff: { hi: ['C4', 'C5', 'C6'], em: ['C5'], area: LB(-1, [['arm', -0.2, 1.0, -30, 180, 1], ['arm', -0.2, 1.0, -180, -30, 0.5], ['fore', 0, 1.05, 30, 150, 0.5]], function (p) { return p.x < -0.06 && p.y > 1.38 && p.y < 1.49 ? 0.6 : 0; }),
      d: { tr: 'Etki omuz ve kolun lateral yüzündedir (C5–C6, koyu); önkolun radial kenarı ve omuz üstü (supraklaviküler sinirler, C4) değişkendir (açık). Lokal anestezik pleksus köklerini sarar.', en: 'The effect is on the shoulder and lateral arm (C5–C6, dark); the radial forearm and the top of the shoulder (supraclavicular nerves, C4) are variable (light). Local anaesthetic surrounds the plexus roots.' },
      m: { tr: 'Motor etki: deltoid, biseps (C5–C6). Frenik sinir: sinir stimülatörüyle %93, düşük hacimli USG ile %13 hemidiyafram parezisi bildirilmiştir; ISB\'de %71\'e karşı süperior trunkus bloğunda %4,8.', en: 'Motor effect: deltoid, biceps (C5–C6). Phrenic nerve: hemidiaphragmatic paresis 93% with nerve stimulation vs 13% with low-volume ultrasound; 71% with ISB vs 4.8% with superior trunk block.' } },
    s: ['renes09', 'kim19']
  },
  scb: {
    t: { tr: 'Supraklaviküler blok – prob yerleşimi', en: 'Supraclavicular block – probe placement' },
    pose: 'supine', y: 1.459, th: -45, rot: -20, ax: 'tr', nd: -1, side: -1, peri: 1, tg: [-0.079, 1.447, 0.025], ent: 0.13, cam: [-0.6, 0.7, 0.5],
    lm: [{ y: 1.445, th: -28, n: { tr: 'Klavikula orta 1/3', en: 'Mid-clavicle' } }],
    steps: { tr: ['Hasta sırtüstü, baş karşı tarafa döndürülmüş.', 'Klavikula orta 1/3\'ünün hemen üstünde supraklaviküler fossa belirlenir.', 'Lineer prob klavikulaya paralel konur; subklavyen arterin lateralinde pleksus "üzüm salkımı", altında birinci kosta ve plevra görülür.', 'İğne in-plane lateralden mediale; lokal anestezik pleksus kümesinin içine, gövdelerin arasına verilir; iğne "köşe cebe" (arter–birinci kosta birleşimi) girmez.'], en: ['Patient supine, head turned away.', 'Identify the supraclavicular fossa just above the middle third of the clavicle.', 'Place a linear probe parallel to the clavicle; the plexus "bunch of grapes" lateral to the subclavian artery, the first rib and pleura beneath are seen.', 'Needle in-plane lateral to medial; local anaesthetic is given into the plexus cluster, between the trunks; the needle does not enter the "corner pocket" (artery–first rib junction).'] },
    eff: { hi: ['C5', 'C6', 'C7', 'C8', 'T1'], area: LB(-1, [['arm', 0.05, 1.0, -60, 180, 1], ['arm', 0.05, 1.0, -180, -60, 0.4], ['fore', -0.1, 1.3, -180, 180, 1], ['arm', -0.3, 0.05, -180, 180, 0.5]]),
      d: { tr: 'Gövdeler/bölümler düzeyinde bloktur: kol, önkol ve el (C5–T1) koyu; omuz değişkendir, kolun proksimal medial yüzü (interkostobrakiyal, T2) korunur (açık).', en: 'A block at the trunk/division level: arm, forearm and hand (C5–T1) dark; the shoulder is variable and the upper medial arm (intercostobrachial, T2) is spared (light).' },
      m: { tr: 'Motor etki: tüm kol. Arter–kosta cebine posterolateral enjeksiyon diyafram tutulumunu azaltabilir; frenik blok riski sürer.', en: 'Motor effect: the whole arm. Posterolateral injection at the artery–rib pocket may reduce diaphragm involvement; the risk of phrenic block remains.' } },
    s: ['tran17', 'techasuk14', 'kang18']
  },
  icb: {
    t: { tr: 'İnfraklaviküler blok – prob yerleşimi', en: 'Infraclavicular block – probe placement' },
    pose: 'supine', armUp: -1, y: 1.40, th: -61, ax: 'sag', nd: 1, side: -1, peri: 1, tg: [-0.15, 1.396, 0.03], ent: 0.15, cam: [-0.55, 0.75, 0.55],
    lm: [{ y: 1.43, th: -62, n: { tr: 'Korakoid çıkıntı', en: 'Coracoid process' } }, { y: 1.445, th: -30, n: { tr: 'Klavikula', en: 'Clavicle' } }],
    steps: { tr: ['Hasta sırtüstü, kol 90° abdüksiyonda.', 'Korakoidin medial ve kaudalinde deltopektoral oluk belirlenir.', 'Lineer prob parasagital konur; pektoral kasların altında aksiller arter ve çevresinde lateral, posterior ve medial kordlar görülür.', 'İğne in-plane kranialden kaudale; lokal anestezik arterin arkasına (saat 6 yönü) verilir ve kordları sarar.'], en: ['Patient supine, arm abducted 90°.', 'Identify the deltopectoral groove medial and caudal to the coracoid.', 'Place a linear probe parasagittally; the axillary artery beneath the pectoral muscles and the lateral, posterior and medial cords around it are seen.', 'Needle in-plane cranial to caudal; local anaesthetic is given behind the artery (6 o\'clock) and surrounds the cords.'] },
    eff: { hi: ['C5', 'C6', 'C7', 'C8', 'T1'], area: LB(-1, [['arm', 0.1, 1.0, -60, 180, 1], ['arm', 0.1, 1.0, -180, -60, 0.4], ['fore', -0.1, 1.3, -180, 180, 1]]),
      d: { tr: 'Kordlar düzeyinde bloktur: kol (dirsek ve altı belirgin), önkol ve el (C5–T1) koyu. Kolun proksimal medial yüzü (interkostobrakiyal, T2) korunur. Aksiller sinir (posterior kord) omuzun ön ve arka eklemine katkı yapar.', en: 'A block at the cord level: arm (especially elbow and below), forearm and hand (C5–T1) dark. The upper medial arm (intercostobrachial, T2) is spared. The axillary nerve (posterior cord) contributes to the anterior and posterior shoulder joint.' },
      m: { tr: 'Motor etki: tüm kol; frenik sinir genellikle korunur.', en: 'Motor effect: the whole arm; the phrenic nerve is usually spared.' } },
    s: ['tran17', 'dinge07']
  },
  ccb: {
    t: { tr: 'Kostoklaviküler blok – prob yerleşimi', en: 'Costoclavicular block – probe placement' },
    pose: 'supine', armUp: -1, y: 1.425, th: -36, ax: 'tr', nd: -1, side: -1, peri: 1, tg: [-0.106, 1.427, 0.053], ent: 0.09, cam: [-0.5, 0.75, 0.6],
    lm: [{ y: 1.445, th: -28, n: { tr: 'Klavikula orta noktası', en: 'Mid-point of the clavicle' } }],
    steps: { tr: ['Hasta sırtüstü, kol 90° abdüksiyonda.', 'Klavikula orta noktasının hemen altı belirlenir.', 'Lineer prob klavikulaya paralel, hafif kraniale yönlendirilir; aksiller arterin lateralinde üç kord bir küme olarak görülür.', 'İğne in-plane lateralden mediale; lokal anestezik (yaklaşık 20 mL) kord kümesinin ortasına verilir.'], en: ['Patient supine, arm abducted 90°.', 'Identify the area just below the mid-point of the clavicle.', 'Place a linear probe parallel to the clavicle, tilted slightly cranially; the three cords are seen as a cluster lateral to the axillary artery.', 'Needle in-plane lateral to medial; local anaesthetic (about 20 mL) is given into the centre of the cord cluster.'] },
    eff: { hi: ['C5', 'C6', 'C7', 'C8', 'T1'], area: LB(-1, [['arm', 0.1, 1.0, -60, 180, 1], ['arm', 0.1, 1.0, -180, -60, 0.4], ['fore', -0.1, 1.3, -180, 180, 1]]),
      d: { tr: 'Kostoklaviküler aralıkta kordlar aksiller arterin lateralinde, birbirine yakın ve tutarlı bir dizilimdedir; bu nedenle tek enjeksiyonla kol, önkol ve el (C5–T1) bloke olur. Kolun proksimal medial yüzü (T2) korunur.', en: 'In the costoclavicular space the cords lie clustered lateral to the axillary artery in a consistent arrangement, so a single injection blocks the arm, forearm and hand (C5–T1). The upper medial arm (T2) is spared.' },
      m: { tr: 'Motor etki: tüm kol.', en: 'Motor effect: the whole arm.' } },
    s: ['salab16', 'li17']
  },
  axb: {
    t: { tr: 'Aksiller brakiyal pleksus bloğu – prob yerleşimi', en: 'Axillary brachial plexus block – probe placement' },
    pose: 'supine', armUp: -1, at: ['l', 'arm', -1, 0.036, -95], ax: 'cross', nd: -1, side: -1, tgL: [-0.1754, 1.4157, -0.0015], peri: 1, cam: [-0.45, 0.85, 0.35],
    lm: [{ at: ['l', 'arm', -1, 0.08, -60], n: { tr: 'Pektoralis majör alt kenarı', en: 'Lower border of pectoralis major' } }],
    steps: { tr: ['Hasta sırtüstü, kol 90° abdüksiyonda, dirsek fleksiyonda.', 'Aksillada pektoralis majörün alt kenarı belirlenir.', 'Lineer prob kolun uzun eksenine dik konur; aksiller arter çevresinde median, ulnar ve radial sinirler, biseps–korakobrakiyalis arasında muskulokutanöz sinir görülür.', 'İğne in-plane, biseps tarafından; lokal anestezik her sinirin çevresine ayrı ayrı verilir (muskulokutanöz dahil).'], en: ['Patient supine, arm abducted 90°, elbow flexed.', 'Identify the lower border of pectoralis major in the axilla.', 'Place a linear probe across the long axis of the arm; the median, ulnar and radial nerves around the axillary artery and the musculocutaneous nerve between biceps and coracobrachialis are seen.', 'Needle in-plane from the biceps side; local anaesthetic is given around each nerve separately (including the musculocutaneous).'] },
    eff: { hi: ['C6', 'C7', 'C8', 'T1'], area: LB(-1, [['fore', -0.1, 1.3, -180, 180, 1], ['arm', 0.35, 1.0, -180, 180, 0.5]]),
      d: { tr: 'Dirsek ve altı (önkol ve el, C6–T1) koyu; kol değişkendir (açık). Omuz bloke olmaz.', en: 'Elbow and below (forearm and hand, C6–T1) dark; the arm is variable (light). The shoulder is not blocked.' },
      m: { tr: 'Motor etki: önkol ve el; muskulokutanöz sinir ayrı verilmezse dirsek fleksiyonu korunabilir. Frenik sinir korunur.', en: 'Motor effect: forearm and hand; elbow flexion may be preserved if the musculocutaneous nerve is not blocked separately. The phrenic nerve is spared.' } },
    s: ['gili19', 'lee']
  },
  ssn: {
    t: { tr: 'Supraskapular sinir bloğu (posterior) – prob yerleşimi', en: 'Suprascapular nerve block (posterior) – probe placement' },
    pose: 'prone', y: 1.446, th: -131, rot: 20, ax: 'tr', nd: -1, side: -1, peri: 1, tg: [-0.125, 1.446, -0.045], ent: 0.12, labTh: -140, cam: [-0.45, 0.8, -0.45],
    lm: [{ y: 1.445, th: -145, n: { tr: 'Spina skapula', en: 'Spine of scapula' } }, { y: 1.44, th: -110, n: { tr: 'Akromion', en: 'Acromion' } }],
    steps: { tr: ['Hasta oturur veya yüzüstü.', 'Spina skapulanın hemen üstünde supraspinöz fossa belirlenir.', 'Lineer prob spina skapulaya paralel konur; trapez, supraspinatus ve fossa tabanında supraskapular çentik ile arter görülür.', 'İğne in-plane medialden laterale; lokal anestezik supraspinatus altında, fossa tabanında sinirin çevresine verilir.'], en: ['Patient sitting or prone.', 'Identify the supraspinous fossa just above the spine of the scapula.', 'Place a linear probe parallel to the scapular spine; trapezius, supraspinatus, and the suprascapular notch with the artery at the floor of the fossa are seen.', 'Needle in-plane medial to lateral; local anaesthetic is given beneath supraspinatus around the nerve at the floor of the fossa.'] },
    eff: { flat: 1, area: LB(-1, [['arm', -0.3, 0.12, 60, -150, 1]], function (p) { return p.x < -0.12 && p.y > 1.36 && p.y < 1.48 && p.z < 0.02 ? 0.6 : 0; }),
      d: { tr: 'Supraskapular sinir omuz ekleminin arka ve üst kısmını ve akromioklaviküler eklemi innerve eder; deri alanı küçüktür. Gösterilen alan eklem bölgesidir.', en: 'The suprascapular nerve supplies the posterior and superior shoulder joint and the acromioclavicular joint; its skin territory is small. The area shown is the joint region.' },
      m: { tr: 'Motor etki: supraspinatus ve infraspinatus. Frenik sinir korunur. Büyük omuz cerrahisinde tek başına İSB kadar etkili değildir; aksiller sinir bloğuyla birlikte kullanılır.', en: 'Motor effect: supraspinatus and infraspinatus. The phrenic nerve is spared. Alone it is not as effective as ISB for major shoulder surgery; it is combined with an axillary nerve block.' } },
    s: ['tran17']
  },
  ssna: {
    t: { tr: 'Anterior supraskapular blok – prob yerleşimi', en: 'Anterior suprascapular block – probe placement' },
    pose: 'supine', y: 1.462, th: -67, ax: 'tr', nd: -1, side: -1, peri: 1, tg: [-0.115, 1.463, 0.022], ent: 0.15, cam: [-0.65, 0.7, 0.4],
    lm: [{ y: 1.445, th: -28, n: { tr: 'Klavikula', en: 'Clavicle' } }],
    steps: { tr: ['Hasta sırtüstü, baş karşı tarafa döndürülmüş.', 'Supraklaviküler fossada pleksusun lateral kenarı belirlenir.', 'Lineer prob klavikulaya paralel konur; supraskapular sinir pleksustan ayrılıp omohyoid altından laterale ilerlerken izlenir.', 'İğne in-plane lateralden mediale; lokal anestezik omohyoid altında supraskapular sinirin çevresine verilir.'], en: ['Patient supine, head turned away.', 'Identify the lateral edge of the plexus in the supraclavicular fossa.', 'Place a linear probe parallel to the clavicle; follow the suprascapular nerve as it leaves the plexus and runs laterally beneath omohyoid.', 'Needle in-plane lateral to medial; local anaesthetic is given around the suprascapular nerve beneath omohyoid.'] },
    eff: { flat: 1, area: LB(-1, [['arm', -0.3, 0.12, 60, -150, 1]], function (p) { return p.x < -0.12 && p.y > 1.36 && p.y < 1.48 && p.z < 0.02 ? 0.6 : 0; }),
      d: { tr: 'Omuz ekleminin arka ve üst kısmı (supraskapular sinir). Gösterilen alan eklem bölgesidir; deri alanı küçüktür.', en: 'The posterior and superior shoulder joint (suprascapular nerve). The area shown is the joint region; the skin territory is small.' },
      m: { tr: 'Motor etki: supraspinatus, infraspinatus. Pleksusa yakın olduğu için frenik sinir tutulumu posterior yaklaşımdan daha sıktır.', en: 'Motor effect: supraspinatus, infraspinatus. Being close to the plexus, phrenic involvement is more frequent than with the posterior approach.' } },
    s: ['tran17', 'auyong18']
  },
  axn: {
    t: { tr: 'Aksiller sinir bloğu – prob yerleşimi', en: 'Axillary nerve block – probe placement' },
    pose: 'prone', at: ['l', 'arm', -1, 0.16, 207.5], ax: 'long', nd: 1, side: -1, peri: 1, tg: [-0.19, 1.3825, -0.0355], ent: 0.12, labTh: -120, cam: [-0.55, 0.75, -0.45],
    lm: [{ at: ['l', 'arm', -1, 0.02, 120], n: { tr: 'Akromionun arka köşesi', en: 'Posterior corner of the acromion' } }],
    steps: { tr: ['Hasta oturur veya yüzüstü, kol yanda.', 'Humerus başının arkasında kuadrangüler aralık belirlenir.', 'Lineer prob humerusun uzun eksenine paralel (sagital) konur; deltoid, teres minör ve humerus boynunda posterior sirkumfleks humeral arter görülür.', 'İğne in-plane kaudalden kraniale; lokal anestezik arterin yanına, aksiller sinirin çevresine verilir.'], en: ['Patient sitting or prone, arm by the side.', 'Identify the quadrangular space behind the humeral head.', 'Place a linear probe parallel to the long axis of the humerus (sagittal); deltoid, teres minor and the posterior circumflex humeral artery at the humeral neck are seen.', 'Needle in-plane caudal to cranial; local anaesthetic is given next to the artery around the axillary nerve.'] },
    eff: { hi: ['C5'], area: LB(-1, [['arm', -0.1, 0.5, 30, 160, 1]]),
      d: { tr: 'Deltoid üzerindeki deri (üst lateral brakiyal kutanöz sinir, C5) ve omuz ekleminin ön ve arka kısmı.', en: 'The skin over the deltoid (superior lateral brachial cutaneous nerve, C5) and the anterior and posterior shoulder joint.' },
      m: { tr: 'Motor etki: deltoid ve teres minör. Supraskapular blokla birlikte frenik sinir korunarak omuz analjezisi sağlar.', en: 'Motor effect: deltoid and teres minor. Combined with a suprascapular block it provides shoulder analgesia while sparing the phrenic nerve.' } },
    s: ['tran17']
  },
  cpb: {
    t: { tr: 'Klavipektoral fasya bloğu – prob yerleşimi', en: 'Clavipectoral fascia block – probe placement' },
    pose: 'supine', y: 1.438, th: -30, ax: 'sag', nd: -1, side: -1, cam: [-0.4, 0.8, 0.55],
    lm: [{ y: 1.448, th: -12, n: { tr: 'Klavikula (medial)', en: 'Clavicle (medial)' } }, { y: 1.445, th: -50, n: { tr: 'Klavikula (lateral)', en: 'Clavicle (lateral)' } }],
    curves: [{ pts: [['s', 1.45, -5], ['s', 1.448, -25], ['s', 1.445, -45], ['s', 1.448, -62]], n: { tr: 'Klavikula', en: 'Clavicle' } }],
    steps: { tr: ['Hasta sırtüstü.', 'Kırık hattının medial ve lateralinde klavikula belirlenir.', 'Lineer prob klavikulaya dik (sagital) konur; klavikula, üstünde klavipektoral fasya ve kas yapışmaları görülür.', 'İğne in-plane kaudalden kraniale; lokal anestezik fasya ile klavikula arasına, medial ve lateral iki noktaya verilir.'], en: ['Patient supine.', 'Identify the clavicle medial and lateral to the fracture line.', 'Place a linear probe perpendicular to the clavicle (sagittal); the clavicle with the clavipectoral fascia and muscle attachments over it are seen.', 'Needle in-plane caudal to cranial; local anaesthetic is given between the fascia and the clavicle at medial and lateral points.'] },
    eff: { flat: 1, area: function (p, pt) { return pt.trunk && p.x < -0.01 && p.x > -0.19 && p.y > 1.41 && p.y < 1.47 && p.z > 0 ? 1 : 0; },
      d: { tr: 'Fasya bloğudur: kadavra çalışmasında boya deltoid, pektoralis majör ve trapezde, klavikula periostunun ağırlıkla ön-üst yüzünde görülmüştür; derin plan (subklavius, pektoralis minör) boyanmamıştır. Kırık bu dağılımı değiştirmemiştir.', en: 'A fascial plane block: in a cadaver study dye was seen in deltoid, pectoralis major and trapezius, mainly over the anterosuperior clavicular periosteum; the deep plane (subclavius, pectoralis minor) was not stained. A fracture did not change this distribution.' },
      m: { tr: 'Motor etki: yoktur; kol gücü ve frenik sinir korunur. Klavikula üstü deri (supraklaviküler sinirler) için yüzeyel servikal pleksus eklenebilir.', en: 'Motor effect: none; arm strength and the phrenic nerve are preserved. A superficial cervical plexus block may be added for the skin over the clavicle (supraclavicular nerves).' } },
    s: ['laband24']
  },
  sgb: {
    t: { tr: 'Stellat ganglion bloğu – prob yerleşimi', en: 'Stellate ganglion block – probe placement' },
    pose: 'supine', at: ['l', 'neck', -1, 0.18, 40], ax: 'cross', nd: 1, side: -1, cam: [-0.6, 0.65, 0.6],
    lm: [{ at: ['l', 'neck', -1, 0.12, 0], n: { tr: 'Krikoid (C6)', en: 'Cricoid (C6)' } }],
    steps: { tr: ['Hasta sırtüstü, baş hafif karşıya, boyun hafif ekstansiyonda.', 'C6 düzeyinde (krikoid) karotis, İJV, tiroid ve C6 ön tüberkülü (Chassaignac) belirlenir; vertebral ve inferior tiroid arter Doppler ile kontrol edilir.', 'Lineer prob transvers konur; tiroid medialde ve yüzeyde, karotis lateralinde; longus colli ve prevertebral fasya derinde görülür.', 'İğne in-plane lateralden mediale, İJV ve karotisin arkasından; uç prevertebral fasyanın altına, longus colli önüne. 5 mL kaudale C4–T1\'e yayılır ve C7–T1\'de, 1. kosta boynu önündeki stellat gangliona ulaşır.'], en: ['Patient supine, head turned slightly away, neck slightly extended.', 'At C6 (cricoid) identify the carotid, IJV, thyroid and the C6 anterior (Chassaignac) tubercle; check the vertebral and inferior thyroid arteries with Doppler.', 'Place a linear probe transversely; the thyroid is medial and superficial, the carotid lateral to it; longus colli and the prevertebral fascia lie deep.', 'Needle in-plane lateral to medial, behind the IJV and carotid; the tip lies beneath the prevertebral fascia, anterior to longus colli. 5 mL spreads caudally from C4 to T1 and reaches the stellate ganglion at C7–T1, in front of the neck of the 1st rib.'] },
    eff: { flat: 1, area: function (p, pt) { if (pt.arm && pt.side === -1) return 0.45; return !pt.trunk && !pt.arm && !pt.leg && p.x < 0.0 && p.y > 1.46 ? 0.9 : 0; },
      d: { tr: 'Duyu bloğu değil sempatik bloktur: aynı taraf baş, boyun ve kolun sempatik innervasyonu. Başarı belirtisi Horner sendromu ve kolda ısınmadır. Gösterilen alan sempatik etki bölgesidir.', en: 'Not a sensory block but a sympathetic block: sympathetic supply of the ipsilateral head, neck and arm. Signs of success are Horner syndrome and warming of the arm. The area shown is the region of sympathetic effect.' },
      m: { tr: 'Motor etki: yoktur. Rekürren laringeal sinir tutulumu (ses kısıklığı) görülebilir.', en: 'Motor effect: none. Recurrent laryngeal nerve involvement (hoarseness) may occur.' } },
    s: ['gofeld09', 'narouze14', 'bhatia12', 'siegent12', 'samrid24']
  },
  scp: {
    t: { tr: 'Servikal pleksus bloğu – prob yerleşimi', en: 'Cervical plexus block – probe placement' },
    pose: 'supine', at: ['l', 'neck', -1, 0.5, 95], ax: 'cross', nd: 1, side: -1, cam: [-0.8, 0.6, 0.35],
    lm: [{ at: ['l', 'neck', -1, 0.52, 60], n: { tr: 'SKM arka kenarı (orta nokta)', en: 'Posterior border of SCM (midpoint)' } }, { at: ['l', 'neck', -1, 0.48, 10], n: { tr: 'Tiroid kıkırdağı üst kenarı (C4)', en: 'Upper border of thyroid cartilage (C4)' } }],
    steps: { tr: ['Hasta sırtüstü, baş karşı tarafa dönük.', 'Tiroid kıkırdağının üst kenarı (C4) hizasında sternokleidomastoid kasın (SKM) arka kenarının orta noktası belirlenir; süperfisyal servikal pleksus dalları burada (punctum nervosum) çıkar.', 'Lineer prob bu noktaya transvers konur; SKM yüzeyde, derinde prevertebral fasyanın örttüğü levator skapula ve skalen kaslar, medialde karotis görülür.', 'İğne in-plane lateralden mediale; uç SKM\'nin derin yüzü ile prevertebral fasya arasındaki plana (ara blok), 5–15 mL. Yüzeyel blokta LA aynı noktada yatırım fasyasının hemen altına ya da deri altına verilir.'], en: ['Patient supine, head turned away.', 'At the level of the upper border of the thyroid cartilage (C4), identify the midpoint of the posterior border of sternocleidomastoid (SCM); the superficial cervical plexus branches emerge here (punctum nervosum).', 'Place a linear probe transversely over this point; the SCM is superficial, levator scapulae and the scalenes covered by the prevertebral fascia lie deep, and the carotid is medial.', 'Needle in-plane lateral to medial; the tip lies in the plane between the deep surface of the SCM and the prevertebral fascia (intermediate block), 5–15 mL. For a superficial block, LA is given at the same point just beneath the investing fascia or subcutaneously.'] },
    eff: { hi: ['C2', 'C3', 'C4'], em: ['C2', 'C3'], area: function (p, pt) { if (pt.arm || pt.leg || p.x > -0.005) return 0; if (!pt.trunk && p.y > 1.47 && p.y < 1.6) return 0.9; if (!pt.trunk && p.y >= 1.6 && p.y < 1.7 && p.z < 0.05 && p.x < -0.035) return 0.75; if (pt.trunk && p.y > 1.37 && p.y <= 1.47) return 0.55; return 0; },
      d: { tr: 'En olası etki aynı taraf boynun ön-yan yüzü, kulak kepçesi ve mandibula açısı çevresi ile mastoid ve oksipital bölgenin alt kısmındadır (büyük aurikular, küçük oksipital ve transvers servikal sinirler, C2–C3, koyu). Daha az olası olarak omuz üstü ve klavikulanın altında 2. kostaya kadar olan alan tutulur (supraklaviküler sinirler, C3–C4, açık). Saçlı derinin üst kısmı (büyük oksipital sinir) ve yüz (trigeminal sinir) tutulmaz.', en: 'The most likely effect is on the ipsilateral anterolateral neck, the auricle and the region around the angle of the mandible, and the lower mastoid and occipital region (great auricular, lesser occipital and transverse cervical nerves, C2–C3, dark). Less likely, the top of the shoulder and the area below the clavicle down to the second rib are involved (supraclavicular nerves, C3–C4, light). The upper scalp (greater occipital nerve) and the face (trigeminal nerve) are not involved.' },
      m: { tr: 'Motor etki: süperfisyal servikal pleksus duyusaldır, motor blok beklenmez. Frenik sinir: zorlu inspiryumda aynı taraf diyafram hareketi yüzeyel blokta 4,3, ara blokta 3,9, derin blokta 2,0 cm bulunmuştur (20 mL).', en: 'Motor effect: the superficial cervical plexus is sensory, so no motor block is expected. Phrenic nerve: ipsilateral diaphragmatic movement on forced inspiration was 4.3 cm after a superficial, 3.9 cm after an intermediate and 2.0 cm after a deep block (20 mL).' } },
    s: ['kim18scp', 'seidel15', 'pandit03', 'tran10scp', 'opperer22']
  }
  scpb: {
    t: { tr: 'Yüzeyel servikal pleksus bloğu – prob yerleşimi', en: 'Superficial cervical plexus block – probe placement' },
    pose: 'supine', at: ['l', 'neck', -1, 0.42, 95], ax: 'cross', nd: 1, side: -1, cam: [-0.75, 0.6, 0.45],
    lm: [{ at: ['l', 'neck', -1, 0.45, 25], n: { tr: 'Sternokleidomastoid', en: 'Sternocleidomastoid' } }],
    steps: { tr: ['Hasta sırtüstü, baş hafif karşı tarafa dönük.', 'Orta boyunda sternokleidomastoidin (SKM) arka kenarı belirlenir.', 'Lineer prob SKM arka kenarı üzerine transvers konur; SKM ve altındaki yüzeyel servikal fasya görülür.', 'İğne in-plane lateralden, yüzeyel ilerler; LA SKM arka kenarında deri altına, fasyanın üstüne verilir. Tiroid cerrahisinde iki taraflı yapılır.'], en: ['Patient supine, head turned slightly away.', 'At mid-neck identify the posterior border of the sternocleidomastoid (SCM).', 'Place a linear probe transversely over the posterior border of the SCM; the SCM and the superficial cervical fascia beneath it are seen.', 'Needle in-plane from lateral, advancing superficially; LA is injected subcutaneously at the posterior border of the SCM, above the fascia. In thyroid surgery it is performed bilaterally.'] },
    eff: { hi: ['C2', 'C3', 'C4'], area: function (p, pt) { if (pt.arm || pt.leg) return 0; if (pt.trunk) return p.x < -0.02 && p.y > 1.36 ? 0.45 : 0; if (p.x > 0.005) return 0; if (p.y > 1.42 && p.y < 1.56) return 1; return p.y >= 1.56 && p.y < 1.64 ? 0.5 : 0; },
      d: { tr: 'Yüzeyel dalların alanı: aynı taraf boynun ön ve yan yüzü (transvers servikal sinir) koyu; kulak çevresi ve çene açısı (büyük aurikuler ve küçük oksipital sinirler) ile klavikula ve omuz üstü (supraklaviküler sinirler) değişken (açık).', en: 'Territory of the superficial branches: the ipsilateral anterior and lateral neck (transverse cervical nerve) dark; the region around the ear and the angle of the mandible (great auricular and lesser occipital nerves) and the area above the clavicle and shoulder (supraclavicular nerves) variable (light).' },
      m: { tr: 'Motor etki: beklenmez; dallar duyusaldır. Yüzeyel blok sonrası belirtisiz hemidiyafram parezisi bildirilmiştir (Ho 2018).', en: 'Motor effect: not expected; the branches are sensory. Asymptomatic hemidiaphragmatic paresis has been reported after superficial block (Ho 2018).' } },
    s: ['kim18scp', 'pandit07', 'ho18cp']
  },
  fam: {
    t: { tr: 'Önkol ortası blokları – prob yerleşimi', en: 'Mid-forearm blocks – probe placement' },
    pose: 'supine', armUp: -1, at: ['l', 'fore', -1, 0.48, 0], ax: 'cross', nd: -1, side: -1, tgL: [-0.257, 1.0341, 0.0204, 'lo'], peri: 1, cam: [-0.4, 0.85, 0.3],
    lm: [{ at: ['l', 'fore', -1, 0.5, 70], n: { tr: 'Radial sinir (yüzeyel dal)', en: 'Radial nerve (superficial branch)' } }, { at: ['l', 'fore', -1, 0.5, -70], n: { tr: 'Ulnar sinir', en: 'Ulnar nerve' } }],
    steps: { tr: ['Hasta sırtüstü, kol abdüksiyonda, avuç yukarı.', 'Önkol ortasında median (orta), ulnar (ulnar arter yanında) ve radial sinir (radial arter lateralinde) belirlenir.', 'Lineer prob önkola transvers konur; her sinir kısa eksende görülür.', 'İğne in-plane; lokal anestezik her sinirin çevresine ayrı verilir.'], en: ['Patient supine, arm abducted, palm up.', 'At mid-forearm identify the median (central), ulnar (beside the ulnar artery) and radial (lateral to the radial artery) nerves.', 'Place a linear probe transversely on the forearm; each nerve is seen in short axis.', 'Needle in-plane; local anaesthetic is given around each nerve separately.'] },
    eff: { hi: ['C6', 'C7', 'C8'], area: LB(-1, [['fore', 0.7, 1.4, -180, 180, 1], ['fore', 0.5, 0.7, -180, 180, 0.5]]),
      d: { tr: 'El ve el bileği: median (avuç radial yarısı), ulnar (ulnar kenar) ve radial sinir (el sırtı radial yarısı) alanları (C6–C8).', en: 'Hand and wrist: the median (radial palm), ulnar (ulnar border) and radial (radial dorsum) nerve territories (C6–C8).' },
      m: { tr: 'Motor etki: el intrensek kasları ve parmak fleksörlerinin bir kısmı; dirsek ve omuz korunur.', en: 'Motor effect: intrinsic hand muscles and part of the finger flexors; elbow and shoulder are preserved.' } },
    s: ['bao18', 'lee']
  },
  uas: {
    t: { tr: 'Kolda seçici sinir blokları – prob yerleşimi', en: 'Selective nerve blocks in the upper arm – probe placement' },
    pose: 'supine', armUp: -1, at: ['l', 'arm', -1, 0.393, -80], ax: 'cross', nd: 1, side: -1, tgL: [-0.1961, 1.3163, 0.0053], peri: 1, cam: [-0.45, 0.85, 0.35],
    lm: [{ at: ['l', 'arm', -1, 0.45, -40], n: { tr: 'Brakiyal arter', en: 'Brachial artery' } }],
    steps: { tr: ['Hasta sırtüstü, kol abdüksiyonda.', 'Kolun orta–üst 1/3\'ünde brakiyal arter belirlenir.', 'Lineer prob kola transvers konur; arterin yanında median, medialinde ulnar sinir izlenir. Radial ve muskulokutanöz sinir biraz daha distalde, kolun orta–alt 1/3\'ünde bulunur.', 'İğne in-plane; gereken sinirlerin çevresine ayrı ayrı lokal anestezik verilir.'], en: ['Patient supine, arm abducted.', 'Identify the brachial artery at the junction of the middle and upper thirds of the arm.', 'Place a linear probe transversely on the arm; follow the median nerve beside the artery and the ulnar nerve medially. The radial and musculocutaneous nerves are found a little more distally, at the middle–lower third of the arm.', 'Needle in-plane; local anaesthetic is given around each required nerve separately.'] },
    eff: { hi: ['C6', 'C7', 'C8'], area: LB(-1, [['fore', -0.1, 1.4, -180, 180, 1]]),
      d: { tr: 'Önkol ve el: seçilen sinirlere göre median, ulnar ve radial alanlar (C6–C8). Muskulokutanöz sinir ayrı bloke edilmezse önkolun lateral derisi korunur.', en: 'Forearm and hand: median, ulnar and radial territories according to the nerves chosen (C6–C8). The lateral forearm skin is spared unless the musculocutaneous nerve is blocked separately.' },
      m: { tr: 'Motor etki: seçilen sinirlerin kasları; omuz ve frenik sinir korunur.', en: 'Motor effect: the muscles of the chosen nerves; the shoulder and phrenic nerve are spared.' } },
    s: ['zhu18', 'lee']
  },
  fib: {
    t: { tr: 'Fasya iliaka bloğu (infrainguinal) – prob yerleşimi', en: 'Fascia iliaca block (infra-inguinal) – probe placement' },
    pose: 'supine', at: ['l', 'thigh', -1, 0.049, 35], ax: 'cross', nd: 1, side: -1, tgL: [-0.0991, 0.882, 0.0611], cam: [-0.45, 0.8, 0.45],
    lm: [{ y: 0.965, th: -55, n: { tr: 'SİAS', en: 'ASIS' } }, { at: ['l', 'thigh', -1, 0.03, -20], n: { tr: 'Femoral arter', en: 'Femoral artery' }, red: 1 }],
    steps: { tr: ['Hasta sırtüstü.', 'İnguinal ligamanın altında, lateral 1/3 belirlenir.', 'Lineer prob transvers konur; fasya lata, fasya iliaka ve iliopsoas görülür.', 'İğne in-plane lateralden mediale; lokal anestezik fasya iliakanın altına verilir ve fasya altında açılır.'], en: ['Patient supine.', 'Identify the lateral third below the inguinal ligament.', 'Place a linear probe transversely; fascia lata, fascia iliaca and iliopsoas are seen.', 'Needle in-plane lateral to medial; local anaesthetic is given beneath the fascia iliaca and opens under the fascia.'] },
    eff: { hi: ['L2', 'L3'], em: ['L2'], area: LB(-1, [['thigh', 0.05, 0.85, -30, 60, 1], ['thigh', 0.05, 0.85, 60, 150, 0.6], ['thigh', 0.05, 0.85, -110, -30, 0.35]]),
      d: { tr: 'Fasya bloğudur: lokal anestezik fasya iliaka altında açılır. Uyluk ön yüzü (femoral) koyu; lateral (LFKS) değişken, medial (obturator) çoğu zaman eksik (açık). Gönüllülerde infrainguinal yaklaşımda uyluğun ön, medial ve lateral yüzünün tam bloğu %30\'dur.', en: 'A fascial plane block: local anaesthetic opens beneath the fascia iliaca. The anterior thigh (femoral) dark; lateral (LFCN) variable, medial (obturator) often incomplete (light). In volunteers, complete block of the anterior, medial and lateral thigh after the infra-inguinal approach was 30%.' },
      m: { tr: 'Motor etki: kuadriseps zayıflayabilir.', en: 'Motor effect: the quadriceps may weaken.' } },
    s: ['vermey19']
  },
  sifib: {
    t: { tr: 'Fasya iliaka bloğu (suprainguinal) – prob yerleşimi', en: 'Fascia iliaca block (supra-inguinal) – probe placement' },
    pose: 'supine', y: 0.945, th: -48, ax: 'sag', nd: -1, side: -1, tgL: [-0.0901, 1.0067, 0.051], cam: [-0.45, 0.8, 0.45],
    lm: [{ y: 0.965, th: -55, n: { tr: 'SİAS', en: 'ASIS' } }],
    curves: [{ pts: [['s', 0.965, -55], ['s', 0.93, -38], ['s', 0.90, -20]], n: { tr: 'İnguinal ligaman', en: 'Inguinal ligament' }, at: 1 }],
    steps: { tr: ['Hasta sırtüstü.', 'SİAS\'in medialinde inguinal ligaman belirlenir.', 'Lineer prob sagital oblik konur; "papyon" görüntüsü: internal oblik ve sartoriusun birleşimi, altında fasya iliaka ve iliak kas.', 'İğne in-plane kaudalden kraniale; lokal anestezik fasya iliaka altına verilir ve kraniale, psoas çevresine yayılır.'], en: ['Patient supine.', 'Identify the inguinal ligament medial to the ASIS.', 'Place a linear probe sagittally oblique; "bow-tie" view: internal oblique meeting sartorius, with the fascia iliaca and iliacus beneath.', 'Needle in-plane caudal to cranial; local anaesthetic is given beneath the fascia iliaca and spreads cranially around psoas.'] },
    eff: { hi: ['L2', 'L3'], area: LB(-1, [['thigh', 0.05, 0.85, -110, 150, 1], ['leg', 0, 0.9, -160, -40, 0.4]]),
      d: { tr: 'Gönüllülerde suprainguinal yaklaşım %80 olguda uyluğun ön, medial ve lateral yüzünde tam duyu bloğu sağlamış; MRG\'de lokal anestezik 10 olgunun 8\'inde obturator sinir lokalizasyonuna ve kraniale psoas çevresine yayılmıştır. Safen alanı değişkendir (açık).', en: 'In volunteers the supra-inguinal approach produced complete sensory block of the anterior, medial and lateral thigh in 80%; on MRI local anaesthetic reached the obturator nerve location in 8 of 10 and spread cranially around psoas. The saphenous territory is variable (light).' },
      m: { tr: 'Motor etki: çalışmada belirgin değildir; kuadriseps zayıflayabilir.', en: 'Motor effect: not significant in the study; the quadriceps may weaken.' } },
    s: ['vermey19']
  },
  fnb: {
    t: { tr: 'Femoral sinir bloğu – prob yerleşimi', en: 'Femoral nerve block – probe placement' },
    pose: 'supine', at: ['l', 'thigh', -1, -0.024, 5], ax: 'cross', nd: 1, side: -1, tgL: [-0.0801, 0.9114, 0.0543], peri: 1, cam: [-0.4, 0.8, 0.5],
    lm: [{ at: ['l', 'thigh', -1, 0.04, -25], n: { tr: 'Femoral arter', en: 'Femoral artery' }, red: 1 }, { y: 0.965, th: -55, n: { tr: 'SİAS', en: 'ASIS' } }],
    steps: { tr: ['Hasta sırtüstü.', 'İnguinal kıvrımda femoral arter nabzı belirlenir.', 'Lineer prob kıvrıma paralel konur; arterin lateralinde, fasya iliaka altında hiperekoik femoral sinir görülür.', 'İğne in-plane lateralden mediale; lokal anestezik fasya iliaka altında sinirin çevresine verilir.'], en: ['Patient supine.', 'Palpate the femoral artery at the inguinal crease.', 'Place a linear probe parallel to the crease; the hyperechoic femoral nerve lateral to the artery beneath the fascia iliaca is seen.', 'Needle in-plane lateral to medial; local anaesthetic is given around the nerve beneath the fascia iliaca.'] },
    eff: { hi: ['L2', 'L3', 'L4'], area: LB(-1, [['thigh', 0.08, 1.05, -70, 50, 1], ['leg', 0, 0.95, -170, -40, 1], ['thigh', 0.08, 1.05, 50, 110, 0.4]]),
      d: { tr: 'Uyluk ön yüzü, diz önü ve safen sinir yoluyla bacağın medial yüzü (L2–L4) koyu; uyluk laterali (LFKS) değişkendir (açık). Lokal anestezik siniri sarar.', en: 'The anterior thigh, front of the knee and, via the saphenous nerve, the medial leg (L2–L4) dark; the lateral thigh (LFCN) is variable (light). Local anaesthetic surrounds the nerve.' },
      m: { tr: 'Motor etki: kuadriseps (diz ekstansiyonu) – düşme riski.', en: 'Motor effect: quadriceps (knee extension) – risk of falls.' } },
    s: ['lee', 'sorens26']
  },
  ftb: {
    t: { tr: 'Femoral üçgen bloğu – prob yerleşimi', en: 'Femoral triangle block – probe placement' },
    pose: 'supine', at: ['l', 'thigh', -1, 0.39, -40], ax: 'cross', nd: 1, side: -1, tgL: [-0.0702, 0.7407, 0.0454], cam: [-0.35, 0.8, 0.5],
    lm: [{ at: ['l', 'thigh', -1, 0.42, -10], n: { tr: 'Sartorius (medial kenarı)', en: 'Sartorius (medial border)' } }, { at: ['l', 'thigh', -1, 0.40, -60], n: { tr: 'Femoral arter', en: 'Femoral artery' }, red: 1 }],
    steps: { tr: ['Hasta sırtüstü, uyluk hafif eksternal rotasyonda.', 'Uyluk ortasının proksimalinde, sartoriusun medial kenarının adduktör longusun medial kenarıyla kesiştiği yer (femoral üçgenin apeksi) belirlenir.', 'Lineer prob transvers konur; sartorius altında femoral arter ve lateralinde safen sinir ile vastus medialise giden sinir görülür.', 'İğne in-plane lateralden mediale; lokal anestezik sartorius altında arterin lateraline verilir.'], en: ['Patient supine, thigh slightly externally rotated.', 'Proximal to mid-thigh, identify where the medial border of sartorius crosses the medial border of adductor longus (apex of the femoral triangle).', 'Place a linear probe transversely; the femoral artery beneath sartorius and, lateral to it, the saphenous nerve and the nerve to vastus medialis are seen.', 'Needle in-plane lateral to medial; local anaesthetic is given beneath sartorius lateral to the artery.'] },
    eff: { hi: ['L3', 'L4'], area: LB(-1, [['leg', 0, 0.95, -170, -40, 1], ['thigh', 0.82, 1.05, -110, 20, 0.7]]),
      d: { tr: 'Safen sinir (bacağın medial yüzü, L3–L4) koyu; diz ekleminin superomedial ve inferomedial kadranları (vastus medialise giden sinir, infrapatellar dal) açık. Diz ön kapsülünün innervasyonu kadranlara göre farklı sinirlerden gelir.', en: 'The saphenous nerve (medial leg, L3–L4) dark; the superomedial and inferomedial quadrants of the knee (nerve to vastus medialis, infrapatellar branch) light. The anterior knee capsule is supplied by different nerves in each quadrant.' },
      m: { tr: 'Motor etki: vastus medialis kısmen etkilenebilir; kuadriseps gücü büyük ölçüde korunur.', en: 'Motor effect: vastus medialis may be partly affected; quadriceps strength is largely preserved.' } },
    s: ['tran18']
  },
  pasc: {
    t: { tr: 'Parasartoryal kompartman (PASC) bloğu – prob yerleşimi', en: 'Para-sartorial compartments (PASC) block – probe placement' },
    pose: 'supine', at: ['l', 'thigh', -1, 0.317, -35], ax: 'cross', nd: 1, nd2: [0.03, 0.006], side: -1, tgL: [-0.0738, 0.7709, 0.0481], cam: [-0.35, 0.8, 0.5],
    lm: [{ at: ['l', 'thigh', -1, 0.30, -5], n: { tr: 'Sartorius (üstünde İFKS)', en: 'Sartorius (IFCN above it)' } }, { at: ['l', 'thigh', -1, 0.28, -60], n: { tr: 'Femoral arter', en: 'Femoral artery' }, red: 1 }],
    steps: { tr: ['Hasta sırtüstü, uyluk hafif eksternal rotasyonda.', 'Prob uyluk medialinde, SİAS ile patella tabanının orta noktasına (femoral üçgenin apeksi) transvers konur; medialde adduktör longus, lateralde sartorius görülür.', 'Prob, intermedier femoral kutanöz sinir sartoriusun superolateralinde fasya lata katlantısında görülene dek kraniale kaydırılır.', 'İğne in-plane lateralden mediale tek girişle: önce femoral arterin lateraline (intrakanaler, ≤10 mL), geri çekilip sartorius altına (subsartoryal, 10 mL), son olarak sartoriusun üstüne (suprasartoryal, 10 mL).'], en: ['Patient supine, thigh slightly externally rotated.', 'Place the probe transversely on the medial thigh at the midpoint between the ASIS and the base of the patella (apex of the femoral triangle); adductor longus lies medially and sartorius laterally.', 'Slide the probe cranially until the intermediate femoral cutaneous nerve appears superolateral to sartorius in a duplicature of the fascia lata.', 'Needle in-plane lateral to medial through one entry: first lateral to the femoral artery (intracanalar, ≤10 mL), withdraw beneath sartorius (subsartorial, 10 mL), finally above sartorius (suprasartorial, 10 mL).'] },
    eff: { hi: ['L2', 'L3', 'L4'], area: LB(-1, [['thigh', 0.45, 1.05, -120, 40, 1], ['leg', 0, 0.95, -170, -40, 1]]),
      d: { tr: 'Diz ön yüzü: üst üçte bir intermedier femoral kutanöz sinir, orta üçte bir medial femoral kutanöz sinir ve vastus medialise giden sinir, alt üçte bir safen sinir (infrapatellar dal). Bacağın medial yüzü safen sinirden. Diz arka kapsülü kapsanmaz.', en: 'The anterior knee: upper third the intermediate femoral cutaneous nerve, middle third the medial femoral cutaneous nerve and the nerve to vastus medialis, lower third the saphenous nerve (infrapatellar branch). The medial leg is from the saphenous nerve. The posterior capsule is not covered.' },
      m: { tr: 'Motor etki: kuadriseps büyük ölçüde korunur (ilk olguda diz fleksiyonu korunmuş); ≤10 mL intrakanaler hacim femoral sinire yayılımı sınırlar.', en: 'Motor effect: the quadriceps is largely preserved (knee flexion preserved in the first case); ≤10 mL intracanalar volume limits spread to the femoral nerve.' } },
    s: ['pasc22', 'atalay23']
  },
  acb: {
    t: { tr: 'Adduktör kanal bloğu – prob yerleşimi', en: 'Adductor canal block – probe placement' },
    pose: 'supine', at: ['l', 'thigh', -1, 0.573, -60], ax: 'cross', nd: 1, side: -1, tgL: [-0.0542, 0.6646, 0.0275], cam: [-0.35, 0.8, 0.5],
    lm: [{ at: ['l', 'thigh', -1, 0.66, -30], n: { tr: 'Sartorius', en: 'Sartorius' } }, { at: ['l', 'thigh', -1, 0.64, -85], n: { tr: 'Femoral arter (kanal içinde)', en: 'Femoral artery (in the canal)' }, red: 1 }],
    steps: { tr: ['Hasta sırtüstü, uyluk hafif eksternal rotasyonda.', 'Uyluğun distal yarısında, femoral üçgenin distalinde adduktör kanal belirlenir.', 'Lineer prob transvers konur; sartorius altında, vastus medialis ve adduktör magnus arasında femoral arter ve safen sinir görülür.', 'İğne in-plane lateralden mediale; lokal anestezik sartorius altında arterin çevresine verilir.'], en: ['Patient supine, thigh slightly externally rotated.', 'Identify the adductor canal in the distal half of the thigh, distal to the femoral triangle.', 'Place a linear probe transversely; the femoral artery and saphenous nerve beneath sartorius, between vastus medialis and adductor magnus, are seen.', 'Needle in-plane lateral to medial; local anaesthetic is given beneath sartorius around the artery.'] },
    eff: { hi: ['L3', 'L4'], area: LB(-1, [['leg', 0, 0.95, -170, -40, 1], ['thigh', 0.85, 1.05, -110, -20, 0.6]]),
      d: { tr: 'Safen sinir (bacağın medial yüzü, L3–L4) koyu; dizin medial kısmı değişkendir (açık).', en: 'The saphenous nerve (medial leg, L3–L4) dark; the medial knee is variable (light).' },
      m: { tr: 'Motor etki: kuadriseps büyük ölçüde korunur.', en: 'Motor effect: the quadriceps is largely preserved.' } },
    s: ['tran18']
  },
  saphen: {
    t: { tr: 'Safen sinir bloğu (distal uyluk) – prob yerleşimi', en: 'Saphenous nerve block (distal thigh) – probe placement' },
    pose: 'supine', at: ['l', 'thigh', -1, 0.744, -80], ax: 'cross', nd: 1, side: -1, tgL: [-0.0531, 0.594, 0.0095], peri: 1, cam: [-0.3, 0.8, 0.5],
    lm: [{ at: ['l', 'thigh', -1, 0.76, -50], n: { tr: 'Sartorius', en: 'Sartorius' } }, { at: ['l', 'thigh', -1, 0.98, -10], n: { tr: 'Patella', en: 'Patella' } }],
    steps: { tr: ['Hasta sırtüstü, uyluk hafif eksternal rotasyonda.', 'Uyluğun distal kısmında, adduktör kanalın distalinde ve dizin yaklaşık 10–13 cm proksimalinde uyluk medialinde sartorius belirlenir.', 'Lineer prob transvers konur; sartorius altında safen sinir ve yanında inen genikülar arter görülür.', 'İğne in-plane lateralden mediale; lokal anestezik sartorius altında sinirin çevresine verilir.'], en: ['Patient supine, thigh slightly externally rotated.', 'On the medial distal thigh, distal to the adductor canal and about 10–13 cm proximal to the knee, identify sartorius.', 'Place a linear probe transversely; the saphenous nerve lies under sartorius with the descending genicular artery beside it.', 'Needle in-plane lateral to medial; local anaesthetic is given under sartorius around the nerve.'] },
    eff: { hi: ['L4'], area: LB(-1, [['leg', 0.1, 1.05, -160, -40, 1]]),
      d: { tr: 'Bacağın ve ayak bileğinin medial yüzü (safen sinir, L4). Ayak bileği bloğunun parçası olarak da kullanılır.', en: 'The medial leg and ankle (saphenous nerve, L4). It is also used as part of an ankle block.' },
      m: { tr: 'Motor etki: yoktur (saf duyu siniri).', en: 'Motor effect: none (purely sensory nerve).' } },
    s: ['manick09']
  },
  pop: {
    t: { tr: 'Popliteal siyatik blok – prob yerleşimi', en: 'Popliteal sciatic block – probe placement' },
    pose: 'prone', at: ['l', 'thigh', -1, 0.683, 180], ax: 'cross', nd: 1, side: -1, tgL: [-0.097, 0.6191, -0.0251], peri: 1, labTh: -170, cam: [-0.4, 0.8, -0.5],
    lm: [{ at: ['l', 'thigh', -1, 0.97, 180], n: { tr: 'Popliteal kıvrım', en: 'Popliteal crease' } }, { at: ['l', 'thigh', -1, 0.95, 175], n: { tr: 'Popliteal arter', en: 'Popliteal artery' }, red: 1 }],
    steps: { tr: ['Hasta yüzüstü (veya lateral / sırtüstü bacak yükseltilmiş).', 'Popliteal kıvrımın 5–10 cm proksimalinde siyatik sinirin tibial ve ortak peroneal dallara ayrıldığı yer belirlenir.', 'Lineer prob transvers konur; popliteal arterin yüzeyel-lateralinde iki dal ve ortak paranöral kılıf görülür.', 'İğne in-plane lateralden mediale; lokal anestezik iki dalın arasına, paranöral kılıf içine verilir.'], en: ['Patient prone (or lateral / supine with the leg elevated).', 'Identify the point 5–10 cm proximal to the popliteal crease where the sciatic nerve divides into the tibial and common peroneal nerves.', 'Place a linear probe transversely; the two branches superficial-lateral to the popliteal artery and the common paraneural sheath are seen.', 'Needle in-plane lateral to medial; local anaesthetic is given between the two branches inside the paraneural sheath.'] },
    eff: { hi: ['L5', 'S1', 'S2'], area: LB(-1, [['leg', 0.05, 1.05, -40, 180, 1], ['leg', 0.05, 1.05, -180, -160, 1], ['foot', 0, 1, -180, 180, 1], ['leg', 0.05, 1.05, -160, -40, 0.3]]),
      d: { tr: 'Diz altı: bacağın arka ve lateral yüzü ile ayak (tibial ve ortak peroneal sinirler, L5–S2) koyu. Bacağın medial yüzü safen sinirdendir; bloke olmaz (açık). Paranöral kılıf içi enjeksiyon siniri sarar ve proksimale yayılır.', en: 'Below the knee: the posterior and lateral leg and the foot (tibial and common peroneal nerves, L5–S2) dark. The medial leg is supplied by the saphenous nerve and is not blocked (light). Subparaneural injection surrounds the nerve and spreads proximally.' },
      m: { tr: 'Motor etki: ayak bileği plantar ve dorsifleksiyonu.', en: 'Motor effect: ankle plantar flexion and dorsiflexion.' } },
    s: ['karmak21']
  },
  ipack: {
    t: { tr: 'IPACK bloğu – prob yerleşimi', en: 'IPACK block – probe placement' },
    pose: 'supine', kneeFlex: { sd: -1, abd: 0.75, hip: 0.7, rot: 1.0, knee: 1.5 }, at: ['l', 'thigh', -1, 0.878, -150], ax: 'cross', nd: -1, side: -1, tgL: [-0.083, 0.539, -0.0134], labTh: -170, cam: [-0.5, 0.75, 0.45], camDist: 1.15,
    lm: [{ at: ['l', 'thigh', -1, 0.97, 180], n: { tr: 'Popliteal kıvrım', en: 'Popliteal crease' } }, { at: ['l', 'thigh', -1, 0.98, -10], n: { tr: 'Patella', en: 'Patella' } }],
    steps: { tr: ['Hasta sırtüstü; işlem yapılacak tarafta kalça abdüksiyon ve eksternal rotasyonda, diz fleksiyonda (kurbağa bacak). Alternatif: yüzüstü, diz ekstansiyonda.', 'Patellanın 1–2 cm proksimalinde femur kondilleri düzeyi belirlenir.', 'Prob transvers konur; femur kondilleri, popliteal arter ve diz arka kapsülü görülür.', 'İğne in-plane medialden laterale; lokal anestezik popliteal arter ile arka kapsül arasındaki aralığa verilir.'], en: ['Patient supine; on the block side the hip is abducted and externally rotated and the knee flexed (frog-leg). Alternative: prone with the knee extended.', 'Identify the level of the femoral condyles 1–2 cm proximal to the patella.', 'Place the probe transversely; the femoral condyles, popliteal artery and posterior knee capsule are seen.', 'Needle in-plane medial to lateral; local anaesthetic is given into the space between the popliteal artery and the posterior capsule.'] },
    eff: { flat: 1, area: LB(-1, [['thigh', 0.86, 1.1, 110, -110, 1], ['leg', -0.05, 0.08, 110, -110, 1]]),
      d: { tr: 'Diz arka kapsülü (tibial, ortak peroneal ve obturator sinirlerin artiküler dalları). Kadavra çalışmasında distal enjeksiyon dört artiküler dalın hepsini boyamış, yayılım arkada ve anterolateralde olmuş, mediale sınırlı kalmıştır. Deri bloğu beklenmez; gösterilen alan eklem bölgesidir.', en: 'The posterior knee capsule (articular branches of the tibial, common peroneal and obturator nerves). In a cadaver study distal injection stained all four articular branches, spread was posterior and anterolateral with limited medial spread. Skin block is not expected; the area shown is the joint region.' },
      m: { tr: 'Motor etki: ana sinir gövdeleri korunur; ayak düşmesi beklenmez.', en: 'Motor effect: the main nerve trunks are spared; foot drop is not expected.' } },
    s: ['govend24', 'tran19ip', 'ipackrv26']
  },
  gnb: {
    t: { tr: 'Genikülar sinir bloğu – prob yerleşimi', en: 'Genicular nerve block – probe placement' },
    pose: 'supine', at: ['l', 'thigh', -1, 0.835, -75], ax: 'long', nd: -1, side: -1, tgL: [-0.0744, 0.5569, 0.0089], peri: 1, cam: [-0.3, 0.8, 0.55],
    lm: [{ at: ['l', 'thigh', -1, 0.98, -10], n: { tr: 'Patella', en: 'Patella' } }, { at: ['l', 'thigh', -1, 0.92, 75], n: { tr: 'Süperolateral genikülar', en: 'Superolateral genicular' } }, { at: ['l', 'leg', -1, 0.07, -75], n: { tr: 'İnferomedial genikülar', en: 'Inferomedial genicular' } }],
    steps: { tr: ['Hasta sırtüstü, diz hafif fleksiyonda.', 'Femur ve tibia metafiz–epifiz birleşimleri belirlenir (süperomedial, süperolateral, inferomedial).', 'Lineer prob koronal (uzun eksen) konur; kemik yüzeyinde genikülar arter ve sinir görülür.', 'İğne periost düzeyine ilerletilir; her noktaya küçük hacim lokal anestezik verilir.'], en: ['Patient supine, knee slightly flexed.', 'Identify the femoral and tibial metaphysis–epiphysis junctions (superomedial, superolateral, inferomedial).', 'Place a linear probe coronally (long axis); the genicular artery and nerve are seen on the bone surface.', 'The needle is advanced to the periosteum; a small volume of local anaesthetic is given at each point.'] },
    eff: { flat: 1, area: LB(-1, [['thigh', 0.86, 1.1, -120, 120, 1], ['leg', -0.05, 0.1, -120, 120, 1]]),
      d: { tr: 'Diz ön kapsülü dört kadrana ayrılır: süperolateral (vastus lateralis ve intermedius dalları, süperolateral genikülar, ortak peroneal), inferolateral (inferolateral genikülar, rekürren peroneal), süperomedial (vastus medialis ve intermedius dalları, süperomedial genikülar), inferomedial (inferomedial genikülar, bazen infrapatellar dal). Gösterilen alan eklem bölgesidir.', en: 'The anterior knee capsule is divided into four quadrants: superolateral (branches to vastus lateralis and intermedius, superolateral genicular, common peroneal), inferolateral (inferolateral genicular, recurrent peroneal), superomedial (branches to vastus medialis and intermedius, superomedial genicular), inferomedial (inferomedial genicular, sometimes the infrapatellar branch). The area shown is the joint region.' },
      m: { tr: 'Motor etki: yoktur.', en: 'Motor effect: none.' } },
    s: ['tran18']
  },
  ankle: {
    t: { tr: 'Ayak bileği bloğu – prob yerleşimi', en: 'Ankle block – probe placement' },
    pose: 'supine', at: ['l', 'leg', -1, 0.815, -110], ax: 'cross', nd: 1, side: -1, tgL: [-0.0887, 0.1605, -0.0139, 'lo'], peri: 1, cam: [0.55, 0.55, 0.5],
    lm: [{ at: ['l', 'leg', -1, 0.97, -90], n: { tr: 'Medial malleol', en: 'Medial malleolus' } }, { at: ['l', 'leg', -1, 0.97, 90], n: { tr: 'Lateral malleol', en: 'Lateral malleolus' } }, { at: ['l', 'leg', -1, 0.92, -150], n: { tr: 'Posterior tibial arter', en: 'Posterior tibial artery' }, red: 1 }],
    steps: { tr: ['Hasta sırtüstü, ayak desteklenmiş.', 'Medial malleolün arkasında posterior tibial arter belirlenir.', 'Lineer prob transvers konur; arterin arkasında tibial sinir görülür. Aynı şekilde derin peroneal (ön), yüzeyel peroneal, sural ve safen sinirler bulunur.', 'İğne in-plane; her sinirin çevresine ayrı lokal anestezik verilir.'], en: ['Patient supine, foot supported.', 'Identify the posterior tibial artery behind the medial malleolus.', 'Place a linear probe transversely; the tibial nerve is seen behind the artery. The deep peroneal (anterior), superficial peroneal, sural and saphenous nerves are found in the same way.', 'Needle in-plane; local anaesthetic is given around each nerve separately.'] },
    eff: { hi: ['L4', 'L5', 'S1'], area: LB(-1, [['foot', 0, 1, -180, 180, 1], ['leg', 0.9, 1.1, -180, 180, 0.6]]),
      d: { tr: 'Ayağın tamamı: tibial (taban), derin peroneal (1.–2. parmak arası), yüzeyel peroneal (ayak sırtı), sural (lateral kenar) ve safen (medial kenar) sinirler (L4–S1).', en: 'The whole foot: tibial (sole), deep peroneal (first web space), superficial peroneal (dorsum), sural (lateral border) and saphenous (medial border) nerves (L4–S1).' },
      m: { tr: 'Motor etki: ayak intrensek kasları; ayak bileği hareketi korunur.', en: 'Motor effect: intrinsic foot muscles; ankle movement is preserved.' } },
    s: ['delbos19']
  },
  lfcn: {
    t: { tr: 'LFKS bloğu – prob yerleşimi', en: 'LFCN block – probe placement' },
    pose: 'supine', at: ['l', 'thigh', -1, -0.122, 55], ax: 'cross', nd: 1, side: -1, tgL: [-0.1278, 0.9525, 0.051], peri: 1, cam: [-0.5, 0.75, 0.45],
    lm: [{ y: 0.965, th: -55, n: { tr: 'SİAS', en: 'ASIS' } }, { at: ['l', 'thigh', -1, 0.12, 45], n: { tr: 'Sartorius', en: 'Sartorius' } }],
    steps: { tr: ['Hasta sırtüstü.', 'SİAS\'in 1–2 cm medial ve inferiorunda sartoriusun üstü belirlenir.', 'Lineer prob transvers konur; sartorius ile tensör fasya lata arasındaki yağlı tünelde LFKS görülür.', 'İğne in-plane; küçük hacim lokal anestezik sinirin çevresine verilir.'], en: ['Patient supine.', 'Identify the area over sartorius 1–2 cm medial and inferior to the ASIS.', 'Place a linear probe transversely; the LFCN is seen in the fat-filled tunnel between sartorius and tensor fasciae latae.', 'Needle in-plane; a small volume of local anaesthetic is given around the nerve.'] },
    eff: { hi: ['L2', 'L3'], area: LB(-1, [['thigh', 0.15, 0.7, 40, 110, 1], ['thigh', 0.05, 0.85, 20, 140, 0.45]]),
      d: { tr: 'Uyluğun anterolateral yüzü (L2–L3). Gönüllülerde en sık uyuşan bölge uyluğun orta-lateral şerididir (koyu); alan bireyler arasında ve aynı kişinin iki tarafı arasında belirgin değişkenlik gösterir (açık).', en: 'The anterolateral thigh (L2–L3). In volunteers the most common numb zone is the central lateral strip of the thigh (dark); the territory varies markedly between individuals and between the two sides of the same person (light).' },
      m: { tr: 'Motor etki: yoktur (saf duyu siniri).', en: 'Motor effect: none (purely sensory nerve).' } },
    s: ['gupta17']
  }
};

/* ---------- Arayüz ---------- */
var CSS = '.a3d-ov{position:fixed;inset:0;z-index:9999;background:#0f1418;color:#eef3f5;display:flex;flex-direction:column;font:15px/1.45 system-ui,-apple-system,sans-serif}' +
  '.a3d-hd{display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top) + 8px) 12px 8px;border-bottom:1px solid #26333a}' +
  '.a3d-hd h2{flex:1;margin:0;font-size:16px;font-weight:600}.a3d-x{min-width:44px;min-height:44px;border:0;border-radius:10px;background:#22313a;color:#fff;font-size:22px}' +
  '.a3d-cv{position:relative;flex:0 0 52vh;touch-action:none;background:radial-gradient(#22323a,#0f1418)}.a3d-cv canvas{display:block;width:100%;height:100%}' +
  '.atl-on .a3d-pip{border-color:#7a5c44}.atl-on .a3d-pip span{color:#3b2a1e;text-shadow:0 0 3px #f5efe2}.a3d-pip{position:absolute;top:8px;right:8px;border:2px solid #7fd3df;border-radius:8px;pointer-events:none;box-sizing:border-box}.a3d-pip span{position:absolute;left:0;right:0;bottom:-24px;text-align:center;font-size:13px;color:#cfeff4;text-shadow:0 1px 2px #000}.a3d-lb{position:absolute;left:0;top:0;pointer-events:none;transform:translate(-50%,-120%);background:rgba(10,20,24,.82);border:1px solid #3d5560;color:#fff;font-size:13px;padding:2px 7px;border-radius:6px;white-space:nowrap}' +
  '.a3d-lb.d{background:rgba(11,110,127,.9);border-color:#7fd3df}.a3d-lb.m{background:#a33;border-color:#f99}' +
  '.a3d-tb{display:flex;flex-wrap:wrap;gap:6px;padding:8px 12px;border-bottom:1px solid #26333a}.a3d-tb button{min-height:44px;padding:0 12px;border-radius:10px;border:1px solid #35505a;background:#18252c;color:#eef3f5;font-size:14px}.a3d-tb button[aria-pressed=true]{background:#0B6E7F;border-color:#7fd3df}' +
  '.a3d-in{flex:1;overflow:auto;padding:10px 14px calc(env(safe-area-inset-bottom) + 16px)}.a3d-in h3{margin:14px 0 4px;font-size:15px;color:#9fe0ea}.a3d-in p{margin:0 0 6px}.a3d-in ol{margin:4px 0;padding-left:22px}.a3d-in li.on{color:#ffe680;font-weight:600}' +
  '.a3d-in .src{font-size:13px;color:#a9b8bf}.a3d-srcbox{background:#14222a;border:1px solid #35505a;border-radius:10px;padding:2px 12px 6px;margin:0 0 10px}.a3d-srcbox h3{margin-top:8px}.a3d-srcbox li{margin:0 0 6px}.a3d-in .src a{color:#9fe0ea}.a3d-cap{position:absolute;left:8px;right:8px;bottom:8px;background:rgba(10,20,24,.85);border-radius:8px;padding:6px 10px;font-size:14px;pointer-events:none}' +
  '.a3d-err{padding:24px}@media (prefers-reduced-motion:reduce){.a3d-lb{transition:none}}.a3d-sp{display:flex;flex:0 0 52vh;min-height:0}.a3d-sp>.a3d-cv{flex:1 1 auto;min-width:0}.a3d-us{flex:0 0 40%;background:#000;display:flex;flex-direction:column;justify-content:center;border-left:1px solid #26333a;overflow:hidden}.a3d-us[hidden]{display:none}.a3d-sp>.a3d-cv{overflow:hidden}.a3d-us .fig{margin:0;padding:0;border:0;border-radius:0;background:#000}.a3d-us .ft{margin:4px 8px;font-size:13px;color:#cfe6ea}.a3d-us .ft::after{content:none!important}.a3d-us svg{cursor:default!important;pointer-events:none}.a3d-us .fc{display:none}.a3d-us svg{width:100%;height:auto;display:block}.a3d-us .us-n{margin:2px 8px 6px;font-size:12px;color:#9fb3ba}@media (max-width:700px){.a3d-ov{overflow-y:auto;-webkit-overflow-scrolling:touch}.a3d-ov>*{flex-shrink:0}.a3d-in{flex:0 0 auto;overflow:visible;min-height:45vh}.a3d-sp.has-us{flex-direction:column;flex-basis:70vh}.a3d-us{flex:0 0 auto;max-height:30vh;border-left:0;border-top:1px solid #26333a}.a3d-us .us-n{display:none}.a3d-sp.has-us .a3d-cap{font-size:13px;line-height:1.35;max-height:4.2em;overflow:hidden}}';

var ST = null; // açık görüntüleyici durumu

/* Bloğu karşı tarafa aynala (cerrahi kesi hangi taraftaysa blok o tarafta yapılır) */
function mirPt(q) { return q[0] === 's' ? ['s', q[1], -q[2]].concat(q.slice(3)) : q[0] === 'l' ? ['l', q[1], -q[2], q[3], q[4]] : ['f', -q[1], q[2], q[3]]; }
function mirrorSpec(sp) {
  var m = Object.assign({}, sp), neg = function (v) { return v == null ? v : -v; };
  m.th = -sp.th; m.side = neg(sp.side); m.armUp = neg(sp.armUp); m.labTh = neg(sp.labTh);
  if (sp.cam) m.cam = [-sp.cam[0], sp.cam[1], sp.cam[2]];
  if (sp.slide) m.slide = { y: sp.slide.y, th: -sp.slide.th };
  if (sp.at) m.at = mirPt(sp.at);
  if (sp.tg) m.tg = [-sp.tg[0], sp.tg[1], sp.tg[2]]; if (sp.tgL) m.tgL = [-sp.tgL[0], sp.tgL[1], sp.tgL[2], sp.tgL[3]];
  m.lm = (sp.lm || []).map(function (l) { return Object.assign({}, l, { th: -l.th }, l.at ? { at: mirPt(l.at) } : {}); });
  m.lines = (sp.lines || []).map(function (l) { return Object.assign({}, l, { th: -l.th }); });
  m.curves = (sp.curves || []).map(function (c) { return Object.assign({}, c, { pts: c.pts.map(mirPt) }); });
  if (sp.eff) { m.eff = Object.assign({}, sp.eff); if (sp.eff.area) m.eff.area = function (p, pt) { return sp.eff.area(V(-p.x, p.y, p.z), Object.assign({}, pt, { side: neg(pt.side) })); }; if (sp.eff.endCam) m.eff.endCam = [-sp.eff.endCam[0], sp.eff.endCam[1], sp.eff.endCam[2]]; }
  m.mirrored = 1; return m;
}
/* Orta hat kesisinde (sezaryen, orta hat laparotomi) karın duvarı blokları iki taraflı yapılır */
var BILOK = { tap: 1, ql1: 1, ql2: 1, ql3: 1, tfpb: 1, ii: 1, esp: 1, eoi: 1, sap: 0 };
function bilSpec(sp) {
  var m = Object.assign({}, sp), a = sp.eff && sp.eff.area; m.side = 0; m.bil = 1;
  if (sp.eff) { m.eff = Object.assign({}, sp.eff);
    if (a) m.eff.area = function (p, pt) { return Math.max(+a(p, pt) || 0, +a(V(-p.x, p.y, p.z), Object.assign({}, pt, { side: pt.side ? -pt.side : pt.side })) || 0); };
    var d0 = sp.eff.d || { tr: '', en: '' }; m.eff.d = { tr: d0.tr + ' Orta hat kesisinde blok iki tarafa da yapılır; şekilde etki iki taraflı, prob tek tarafta gösterilmiştir.', en: d0.en + ' With a midline incision the block is done on both sides; the effect is shown bilaterally and the probe on one side.' }; }
  return m;
}
function incSide(k) { var ic = INC[k]; if (!ic) return 0; var mx = 0, n = 0; ic.forEach(function (i) { (i.line || i.port).forEach(function (q) { mx += ptOf(q).p.x; n++; }); }); mx /= n; return Math.abs(mx) > 0.03 ? (mx > 0 ? 1 : -1) : 0; }

export function open(kind, key, ctx, source) {
  var spec = kind === 'p' ? (PROC[key] || makeProc(key)) : BLK[key]; if (!spec) return;
  if (kind === 'b' && ctx) { var cs = incSide(ctx); if (cs && spec.side && cs !== spec.side) spec = mirrorSpec(spec); else if (!cs && spec.side && BILOK[key]) spec = bilSpec(spec); }
  close();
  if (!document.getElementById('a3d-css')) { var st = document.createElement('style'); st.id = 'a3d-css'; st.textContent = CSS + ATLAS_CSS; document.head.appendChild(st); }
  var ov = document.createElement('div'); ov.className = 'a3d-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', t(spec.t));
  ov.innerHTML = '<div class="a3d-hd"><h2>' + esc(t(spec.t)) + '</h2><button type="button" class="a3d-x" aria-label="' + (L === 'en' ? 'Close' : 'Kapat') + '">×</button></div>' +
    '<div class="a3d-sp"><div class="a3d-cv"></div><div class="a3d-us" hidden></div></div><div class="a3d-tb"></div><div class="a3d-in"></div>';
  document.body.appendChild(ov); document.body.style.overflow = 'hidden';
  ov.querySelector('.a3d-x').onclick = close;
  ST = { ov: ov, kind: kind, key: key, ctx: ctx, spec: spec, onkey: function (e) { if (e.key === 'Escape') close(); } };
  document.addEventListener('keydown', ST.onkey);
  ov.querySelector('.a3d-x').focus();
  try { build(ST); } catch (e) { if (typeof window.BN_3dFallback === "function") { close(); window.BN_3dFallback(kind, key, ctx, source); return; } ov.querySelector('.a3d-cv').innerHTML = '<p class="a3d-err">' + (L === 'en' ? '3D view could not be started on this device.' : '3B görünüm bu cihazda başlatılamadı.') + '</p>'; console.warn(e); }
}
export function close() {
  if (!ST) return; var s = ST; ST = null;
  cancelAnimationFrame(s.raf); if (s.ro) s.ro.disconnect();
  document.removeEventListener('keydown', s.onkey);
  if (s.renderer) { s.renderer.dispose(); try { s.renderer.forceContextLoss(); } catch (e) {} if (s.scene) s.scene.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
  s.ov.remove(); document.body.style.overflow = '';
}

/* ---------- Renk ve malzeme standardı (tüm 3B modeller; docs/ANATOMI-3B.md "Renk ve malzeme standardı") ----------
   Sinir sarı, arter kırmızı, ven mavi, LA yeşil, fasya beyaz-gri, kemik fildişi, kas kırmızı-kahve.
   Malzeme dokuya göre: pürüzlülük (roughness) dokudan gelir, metal yok; parlama (emissive) yalnız LA'da. */
export var PAL = {
  skin: 0xe7c3a6, fat: 0xf0cf7a, fascia: 0xf4f4f0, apon: 0xf3eee4, ligament: 0xd9d2bd, pleura: 0xe7b3b3,
  muscle: 0xa8413a, bone: 0xf2ead8, disc: 0x9fc3d6, nerve: 0xf1c40f, cord: 0xf3e6a0, artery: 0xc0392b, vein: 0x3867c8,
  csf: 0x6fb7e0, la: 0x3fd07a, laGlow: 0x0d5a2a, incision: 0xb3121f, surface: 0x9fe0ea, mark: 0xfffaf0, target: 0x19c9e0
};
var ROUGH = {}; [['skin', 0.75], ['fat', 0.8], ['fascia', 0.5], ['apon', 0.45], ['ligament', 0.55], ['pleura', 0.45], ['muscle', 0.7], ['bone', 0.55], ['disc', 0.4],
  ['nerve', 0.4], ['cord', 0.45], ['artery', 0.35], ['vein', 0.35], ['csf', 0.3], ['la', 0.4], ['incision', 0.4], ['surface', 0.45], ['mark', 0.45]].forEach(function (a) { ROUGH[PAL[a[0]]] = a[1]; });
/* tek malzeme fabrikası: col PAL rengi ya da (kas tonları, organlar) özel renk; op < 1 ise yarı saydam */
export function stdMat(col, op, o) {
  o = o || {}; var tr = op != null && op < 1;
  var m = new THREE.MeshStandardMaterial({ color: col, roughness: ROUGH[col] != null ? ROUGH[col] : 0.65, metalness: 0, transparent: tr, opacity: tr ? op : 1 });
  if (col === PAL.la) m.emissive.setHex(PAL.laGlow);
  for (var k in o) if (k === 'emissive') m.emissive.setHex(o[k]); else m[k] = o[k];
  return m;
}
/* tek ışık düzeni */
export function stdLights(scene) {
  scene.add(new THREE.HemisphereLight(0xffffff, 0x334455, 1.55));
  var dl = new THREE.DirectionalLight(0xffffff, 1.35); dl.position.set(1, 2, 2); scene.add(dl);
  var dl2 = new THREE.DirectionalLight(0xffffff, 0.55); dl2.position.set(-1.5, 1, -2); scene.add(dl2);
}
/* yüzey işaretinin dokusu adından: arter kırmızı, ven mavi, sinir sarı, kas kırmızı-kahve, yüzey hattı camgöbeği, kemik/bağ işareti fildişi-beyaz */
export function lmKind(n) {
  var s = (n && n.tr) || n || '';
  if (/arter/i.test(s)) return 'artery';
  if (/\bven\b/i.test(s)) return 'vein';
  if (/sinir|genikülar/i.test(s)) return 'nerve';
  if (/Sartorius|Sternokleidomastoid|Pektoralis/i.test(s)) return 'muscle';
  if (/ligaman/i.test(s)) return 'ligament';
  if (/^Umbilikus|^Aksilla|kıvrım|–umbilikus hattı|aksiller hat$|orta hat$/i.test(s)) return 'surface';
  return 'mark';
}
function lmMat(kind) { return stdMat(PAL[kind], 1, kind === 'mark' || kind === 'ligament' ? { emissive: 0x2a2620 } : {}); }

function build(S) {
  var spec = S.spec, cv = S.ov.querySelector('.a3d-cv');
  var R = new THREE.WebGLRenderer({ antialias: true, alpha: true }); R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  cv.appendChild(R.domElement); S.renderer = R;
  var scene = new THREE.Scene(); S.scene = scene;
  var cam = new THREE.PerspectiveCamera(32, 1, 0.05, 20);
  stdLights(scene);

  // gövde ve pozisyon grubu
  var root = new THREE.Group(), body = new THREE.Group(); root.add(body); scene.add(root);
  var hiSet = {}, emSet = {}, side = spec.side || 0, PARTS = buildBody();
  // kesiler: noktaları çöz, kesi altındaki dermatomları maketten bul
  var incs = S.kind === 'p' ? (INC[S.key] || []) : (INC[S.ctx] || []), incPts = [], incLv = {};
  incs.forEach(function (ic) { ic.res = (ic.line ? densify(ic.line) : ic.port).map(ptOf); ic.res.forEach(function (q) { incPts.push(q); }); });
  if (incPts.length) {
    var allV = []; PARTS.forEach(function (pt) { var ps = pt.g.attributes.position; for (var i = 0; i < ps.count; i += 2) allV.push([ps.getX(i), ps.getY(i), ps.getZ(i), pt]); });
    incPts.forEach(function (q) { var best = null, bd = 1e9; allV.forEach(function (v) { if (!!v[3].trunk !== (q.k === 's') && !(q.k === 's' && v[3].g === PARTS[1].g)) return; var d = (v[0] - q.p.x) * (v[0] - q.p.x) + (v[1] - q.p.y) * (v[1] - q.p.y) + (v[2] - q.p.z) * (v[2] - q.p.z); if (d < bd) { bd = d; best = v; } }); var lv = best[3].f(V(best[0], best[1], best[2])); incLv[lv] = 1; });
    if (spec.auto && S.kind === 'p') { var mx = 0; incPts.forEach(function (q) { mx += q.p.x; }); mx /= incPts.length; side = Math.abs(mx) > 0.03 && !MIDP[S.key] ? (mx > 0 ? 1 : -1) : 0; spec.hi = Object.keys(incLv); spec.em = spec.hi; spec.side = side; }
  }
  var eff = S.kind === 'b' ? (spec.eff || {}) : null; if (eff) { spec.hi = eff.hi || []; spec.em = eff.em || []; }
  (spec.hi || []).forEach(function (n) { hiSet[n] = 1; }); (spec.em || []).forEach(function (n) { emSet[n] = 1; });
  var skin = new THREE.Color(PAL.skin), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0, transparent: true, opacity: 1 });
  var meshes = [], cent = {}, legPiv = {};
  var armUp = spec.armUp;
  PARTS.forEach(function (pt) {
    var g = pt.g, pos = g.attributes.position, n = pos.count, lev = new Float32Array(n), col = new Float32Array(n * 3);
    for (var i = 0; i < n; i++) {
      var p = V(pos.getX(i), pos.getY(i), pos.getZ(i)), lv = LI[pt.f(p)] || 0; lev[i] = lv;
      var sx = pt.side || (p.x > 0.01 ? 1 : (p.x < -0.01 ? -1 : 0));
      var c = cent[lv] || (cent[lv] = { s: V(0, 0, 0), n: 0, ty: 0, tn: 0 }); if (!side || sx === side || !sx) { if (pt.trunk) { c.ty += p.y; c.tn++; } else if (!(pt.arm && armUp)) { c.n++; if (!c.f || p.z > c.f.z) c.f = p.clone(); } }
      g.userData.sx = g.userData.sx || []; g.userData.sx[i] = sx;
      g.userData.am = g.userData.am || []; g.userData.am[i] = eff && eff.area ? (+eff.area(p, pt) || 0) : 1;
    }
    g.setAttribute('lev', new THREE.BufferAttribute(lev, 1)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    var m = new THREE.Mesh(g, mat);
    var KF = spec.kneeFlex;
    if (KF && pt.leg && pt.side === KF.sd) {
      /* Tek bacak: kalça abdüksiyon + fleksiyon + eksternal rotasyon, diz fleksiyonu (ör. sırtüstü "kurbağa bacak") */
      var sd2 = pt.side, hq = legPiv[sd2];
      if (!hq) { hq = legPiv[sd2] = new THREE.Group(); hq.position.set(0.088 * sd2, 0.90, 0); hq.rotation.z = (KF.abd || 0) * sd2; body.add(hq);
        var hf = new THREE.Group(); hf.rotation.x = -(KF.hip || 0); hq.add(hf); var hr = new THREE.Group(); hr.rotation.y = (KF.rot || 0) * sd2; hf.add(hr); hq.userData.r = hr;
        var kq = new THREE.Group(); kq.position.set(0.01 * sd2, -0.41, 0.012); kq.rotation.x = KF.knee || 0; hr.add(kq); hq.userData.k = kq; }
      if (pt.leg === 'thigh') { m.position.set(-0.088 * sd2, -0.90, 0); hq.userData.r.add(m); } else { m.position.set(-0.098 * sd2, -0.49, -0.012); hq.userData.k.add(m); }
    } else if (spec.legFlex && pt.leg) {
      var sd = pt.side, hp = legPiv[sd];
      if (!hp) { hp = legPiv[sd] = new THREE.Group(); hp.position.set(0.088 * sd, 0.90, 0); hp.rotation.x = -0.75; body.add(hp); var kp = new THREE.Group(); kp.position.set(0.01 * sd, -0.41, 0.012); kp.rotation.x = 1.15; hp.add(kp); hp.userData.k = kp; }
      if (pt.leg === 'thigh') { m.position.set(-0.088 * sd, -0.90, 0); hp.add(m); } else { m.position.set(-0.098 * sd, -0.49, -0.012); hp.userData.k.add(m); }
    } else if (pt.arm && armUp && pt.side === armUp) { var piv = new THREE.Group(); piv.position.set(0.19 * armUp, 1.43, 0); m.position.set(-0.19 * armUp, -1.43, 0); piv.add(m); if (spec.armFlex) piv.rotation.x = -1.45; else piv.rotation.z = 1.45 * armUp; body.add(piv); }
    else body.add(m);
    m.userData.pt = pt; meshes.push(m);
  });
  S.mode = 'hi'; S.reveal = 99; var FLAT = new THREE.Color(PAL.target), FLAT2 = new THREE.Color(0x0796ab);
  function paint(time) {
    var lvls = Object.keys(hiSet).map(function (k) { return LI[k]; }).sort(function (a, b) { return a - b; });
    meshes.forEach(function (m) {
      var g = m.geometry, lev = g.attributes.lev.array, col = g.attributes.color, sxa = g.userData.sx;
      for (var i = 0; i < lev.length; i++) {
        var lv = lev[i], name = LV[lv], c = skin.clone(), am = g.userData.am[i], on = hiSet[name] && (!side || sxa[i] === side) && lvls.indexOf(lv) < S.reveal && am;
        if (S.mode === 'all') c.lerp(lvColor(lv), 0.75);
        else if (eff) { if (am && (eff.flat || hiSet[name]) && (!side || sxa[i] === side) && S.reveal > 0) c.lerp(am === 1 && (emSet[name] || eff.d2) ? FLAT2 : FLAT, am === 1 ? (emSet[name] || eff.d2 ? 0.88 : 0.7) : 0.55); }
        else if (on) c.lerp(emSet[name] && Object.keys(emSet).length < Object.keys(hiSet).length ? FLAT2 : FLAT, 0.7);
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
  if (pose !== 'stand') {
    var bb = new THREE.Box3().setFromObject(body), bs = bb.getSize(V(0, 0, 0)), bc = bb.getCenter(V(0, 0, 0));
    var tbl = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.62, bs.x + 0.12), 0.05, bs.z + 0.25), new THREE.MeshStandardMaterial({ color: 0x3a3f44, roughness: 0.85 }));
    tbl.position.set(bc.x, bb.min.y - 0.026, bc.z); scene.add(tbl);
    var base = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.5, 16), new THREE.MeshStandardMaterial({ color: 0x3b4a52 })); base.position.set(bc.x, bb.min.y - 0.3, bc.z); scene.add(base);
    S.bodyC = bc;
  }

  // yapılar (organ, sinir, kesi)
  function tube(pts, r, color, op) { var cu = new THREE.CatmullRomCurve3(pts), m = new THREE.Mesh(new THREE.TubeGeometry(cu, 40, r, 8, false), stdMat(color, op)); body.add(m); return m; }
  function blob(c, s, color) { var m = new THREE.Mesh(ball(V(0, 0, 0), 1, s[0], s[1], s[2]), stdMat(color)); m.position.copy(c); body.add(m); return m; }
  var labels = [], ray = new THREE.Raycaster(), fr = 0;
  function label(p, txt, cls, occ) { var d = document.createElement('div'); d.className = 'a3d-lb' + (cls ? ' ' + cls : ''); d.textContent = txt; cv.appendChild(d); var o = { p: p, d: d, parent: body, occ: occ !== 0 }; labels.push(o); return o; }
  var ORG = {
    uterus: function () { blob(V(0, 0.99, 0.035), [0.075, 0.095, 0.06], 0xc4626d); label(V(0, 1.02, 0.11), 'Uterus', '', 0); },
    liver: function () { blob(V(-0.055, 1.17, 0.035), [0.11, 0.06, 0.07], 0x8e3b2e); label(V(-0.10, 1.21, 0.10), L === 'en' ? 'Liver' : 'Karaciğer', '', 0); },
    gb: function () { blob(V(-0.06, 1.115, 0.075), [0.018, 0.03, 0.016], 0x4f8f3a); label(V(-0.075, 1.095, 0.12), L === 'en' ? 'Gallbladder' : 'Safra kesesi', 'd', 0); },
    appx: function () { blob(V(-0.075, 0.955, 0.05), [0.035, 0.03, 0.03], 0xc98a6b); tube([V(-0.07, 0.93, 0.055), V(-0.062, 0.905, 0.06), V(-0.05, 0.895, 0.062)], 0.006, 0xd9785a, 1); label(V(-0.09, 0.90, 0.11), L === 'en' ? 'Caecum and appendix' : 'Çekum ve apendiks', 'd', 0); },
    bladder: function () { blob(V(0, 0.905, 0.05), [0.04, 0.03, 0.035], 0xe0b4a8); },
    pfann: function () { var pts = []; for (var i = -6; i <= 6; i++) pts.push(surf(0.905 + Math.abs(i) * 0.002, i * 5, 0.004).p); tube(pts, 0.0035, PAL.incision, 1); label(surf(0.9, 0, 0.01).p, 'Pfannenstiel', 'm'); },
    hip: function () { blob(V(-0.09, 0.885, 0.01), [0.026, 0.026, 0.026], PAL.bone); var r = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.006, 8, 24, Math.PI * 1.3), stdMat(PAL.bone)); r.position.set(-0.09, 0.885, 0.01); r.rotation.set(0, Math.PI / 2, 0.6); body.add(r); label(V(-0.12, 0.89, 0.06), L === 'en' ? 'Hip joint' : 'Kalça eklemi', '', 0); },
    fn: function () { tube([V(-0.06, 1.0, 0.02), V(-0.075, 0.93, 0.06), V(-0.085, 0.87, 0.1), V(-0.09, 0.78, 0.07)], 0.0045, PAL.nerve, 1); label(V(-0.085, 0.86, 0.12), L === 'en' ? 'Femoral n.' : 'Femoral s.', 'd', 0); },
    on: function () { tube([V(-0.035, 0.97, 0.0), V(-0.05, 0.9, 0.03), V(-0.06, 0.82, 0.04)], 0.0035, PAL.nerve, 1); label(V(-0.05, 0.82, 0.07), L === 'en' ? 'Obturator n.' : 'Obturator s.', 'd', 0); },
    sn: function () { tube([V(-0.06, 0.95, -0.06), V(-0.09, 0.86, -0.07), V(-0.095, 0.7, -0.05), V(-0.098, 0.52, -0.03)], 0.006, PAL.nerve, 1); label(V(-0.1, 0.72, -0.1), L === 'en' ? 'Sciatic n.' : 'Siyatik s.', 'd', 0); },
    lat_inc: function () { var pts = []; for (var i = 0; i <= 8; i++) { pts.push(V(-0.165 - 0.0 * i, 0.98 - i * 0.022, -0.015 + i * 0.002)); } tube(pts, 0.0035, PAL.incision, 1); label(V(-0.18, 0.93, 0), L === 'en' ? 'Lateral incision' : 'Lateral kesi', 'm'); },
    breast: function () { blob(surf(1.27, 32, -0.01).p, [0.068, 0.062, 0.05], 0xf0b8a0); label(surf(1.27, 32, 0.05).p, L === 'en' ? 'Breast' : 'Meme'); },
    pec: function () { var m = blob(surf(1.34, 25, -0.006).p, [0.11, 0.07, 0.018], PAL.muscle); m.rotation.z = 0.35; label(surf(1.37, 18, 0.02).p, L === 'en' ? 'Pectoralis major' : 'Pektoralis major'); },
    icn: function () { [1.36, 1.31, 1.26, 1.22, 1.18].forEach(function (y, k) { var pts = []; for (var a = 100; a >= 10; a -= 10) pts.push(surf(y - (100 - a) * 0.0002, a, 0.003).p); tube(pts, 0.0018, PAL.nerve, 0.9); }); label(surf(1.22, 95, 0.02).p, L === 'en' ? 'Intercostal nn. T2–T6' : 'İnterkostal s. T2–T6', 'd'); },
    ltn: function () { tube([surf(1.42, 95, 0.004).p, surf(1.30, 98, 0.004).p, surf(1.15, 98, 0.004).p], 0.002, PAL.nerve, 1); label(surf(1.15, 100, 0.03).p, L === 'en' ? 'Long thoracic n.' : 'Uzun torasik s.', 'd'); },
    tdn: function () { tube([surf(1.42, 115, 0.004).p, surf(1.30, 125, 0.004).p, surf(1.15, 130, 0.004).p], 0.002, PAL.nerve, 1); label(surf(1.15, 135, 0.03).p, L === 'en' ? 'Thoracodorsal n.' : 'Torakodorsal s.', 'd'); }
  };
  (spec.org || []).forEach(function (k) { if (ORG[k]) ORG[k](); });
  var incMat = stdMat(PAL.incision, 1, { emissive: 0x4a0008 });
  incs.forEach(function (ic) {
    var pts = ic.res.map(function (q) { return q.p.clone().addScaledVector(q.n, 0.002); });
    if (ic.line) { var m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(20, pts.length * 3), 0.0032, 8, false), incMat); body.add(m); }
    else pts.forEach(function (p) { var m = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 14, 10), incMat); m.position.copy(p); body.add(m); });
    var mid = ic.res[Math.floor(ic.res.length / 2)]; label(mid.p.clone().addScaledVector(mid.n, 0.015), t(ic.n), 'm');
  });

  // dermatom etiketleri
  var dLabels = [], effG = { visible: S.kind !== 'b' };
  function runs(set) { var ix = Object.keys(set).map(function (n) { return LI[n]; }).sort(function (a, b) { return a - b; }), out = [], cur = null; ix.forEach(function (i) { if (cur && i === cur[cur.length - 1] + 1) cur.push(i); else { cur = [i]; out.push(cur); } }); return out; }
  function rangeLabel(r, suffix) {
    var inR = {}, any = r === 'area'; if (!any) r.forEach(function (i) { inR[i] = 1; });
    var sum = V(0, 0, 0), cnt = 0, pts = [], inv = new THREE.Matrix4().copy(body.matrixWorld).invert();
    meshes.forEach(function (m) { var g = m.geometry, ps = g.attributes.position, lev = g.attributes.lev.array, sxa = g.userData.sx, am = g.userData.am; m.updateMatrixWorld(true);
      for (var i = 0; i < lev.length; i += 2) if ((any || inR[lev[i]]) && am[i] && (!side || sxa[i] === side)) { var q = V(ps.getX(i), ps.getY(i), ps.getZ(i)).applyMatrix4(m.matrixWorld).applyMatrix4(inv); sum.add(q); cnt++; pts.push(q); } });
    if (!cnt) return; sum.multiplyScalar(1 / cnt);
    var pref = S.kind === 'b' ? P0n.clone() : (incN || V(0, 0, 1)), best = null, bs = -1e9;
    pts.forEach(function (q) { if (Math.abs(q.y - sum.y) > 0.035) return; var sc = q.x * pref.x + q.z * pref.z; if (sc > bs) { bs = sc; best = q; } });
    if (!best) best = pts[0];
    var txt = any ? (L === 'en' ? 'Area of effect' : 'Etki alanı') : LV[r[0]] + (r.length > 1 ? '–' + LV[r[r.length - 1]] : '') + (suffix || '');
    var lb = label(best.clone().multiplyScalar(1.0), txt, 'd', 1); lb.fix = 1; if (S.kind === 'b') lb.grp = effG; dLabels.push(lb);
  }
  body.updateMatrixWorld(true);
  /* Uzuv noktalarını pozdaki (kol abdüksiyonu, bacak fleksiyonu) gövdeye taşı */
  var invB = new THREE.Matrix4().copy(body.matrixWorld).invert();
  function posed(q, r) { if (q[0] === 's') return r; var bm = null, bd = 1e9;
    var seg = q[0] === 'l' ? q[1] : 'leg', sd = q[0] === 'l' ? q[2] : q[1];
    meshes.forEach(function (m, mi) { var pt = PARTS[mi]; if (seg === 'arm' || seg === 'fore') { if (!pt.arm || pt.side !== sd) return; } else if (seg === 'thigh' || seg === 'leg') { if (!pt.leg || pt.side !== sd) return; } var ps = m.geometry.attributes.position; for (var i = 0; i < ps.count; i += 3) { var d = (ps.getX(i) - r.p.x) * (ps.getX(i) - r.p.x) + (ps.getY(i) - r.p.y) * (ps.getY(i) - r.p.y) + (ps.getZ(i) - r.p.z) * (ps.getZ(i) - r.p.z); if (d < bd) { bd = d; bm = m; } } });
    if (!bm) return r; var M = invB.clone().multiply(bm.matrixWorld); var o = { p: r.p.clone().applyMatrix4(M), n: r.n.clone().transformDirection(M), k: r.k }; if (r.a) o.a = r.a.clone().transformDirection(M); return o; }
  function ptP(q) { return posed(q, ptOf(q)); }
  /* Etki alanı kameradan görünmüyorsa (ör. arkadan yapılan blokta öndeki alan) sonda kamerayı alana çevir */
  var autoEnd = null;
  if (S.kind === 'b' && eff && !eff.endCam && !spec.at) { /* uzuv bloklarında kamera probda kalır */ var ec = V(0, 0, 0), en = V(0, 0, 0), ecn = 0;
    meshes.forEach(function (m) { var g = m.geometry, ps = g.attributes.position, nr = g.attributes.normal, am = g.userData.am, lev = g.attributes.lev.array, sxa = g.userData.sx, M = invB.clone().multiply(m.matrixWorld);
      for (var i = 0; i < ps.count; i += 2) { if (!am[i] || !(eff.flat || hiSet[LV[lev[i]]]) || (side && sxa[i] !== side)) continue; ec.add(V(ps.getX(i), ps.getY(i), ps.getZ(i)).applyMatrix4(M)); if (nr) en.add(V(nr.getX(i), nr.getY(i), nr.getZ(i)).transformDirection(M)); ecn++; } });
    if (ecn && en.length() > 0.001) { ec.multiplyScalar(1 / ecn); var wn = en.normalize().transformDirection(body.matrixWorld), cdir0 = V(spec.cam[0], spec.cam[1], spec.cam[2]).normalize();
      if (wn.dot(cdir0) < 0.55) { var hd = wn.clone().add(cdir0).normalize(); if (hd.y < 0.45) { hd.y = 0.45; hd.normalize(); } autoEnd = { d: hd, c: body.localToWorld(ec.clone()) }; } } } /* prob ve etki alanı birlikte görünsün: yarı yol açısı */
  var P0n = S.kind === 'b' ? (spec.at ? ptP(spec.at).n : surf(spec.y, spec.th, 0).n) : null, incN = null;
  if (incPts.length) { incN = V(0, 0, 0); incPts.forEach(function (q) { incN.add(q.n); }); incN.normalize(); if (Math.abs(incN.x) + Math.abs(incN.z) < 0.2) incN = V(0, 0, 1); }
  runs(hiSet).forEach(function (r) { rangeLabel(r); }); if (eff && eff.flat) rangeLabel('area');
  var emDiff = Object.keys(emSet).some(function (n) { return !hiSet[n]; }) || Object.keys(emSet).length < Object.keys(hiSet).length;
  if (emDiff && Object.keys(emSet).length) runs(emSet).forEach(function (r) { rangeLabel(r, S.kind === 'b' ? (L === 'en' ? ' (dense)' : ' (yoğun)') : (L === 'en' ? ' (incision)' : ' (kesi)')); });
  (spec.mark || []).forEach(function (mk) { var pts = []; var yy = { T4: 1.295 }[mk.lv]; for (var a = -80; a <= 80; a += 8) pts.push(surf(yy, a, 0.004).p); tube(pts, 0.0025, PAL.surface, 1); label(surf(yy, -60, 0.02).p, 'T4 – ' + (L === 'en' ? 'neuraxial target' : 'nöroaksiyel hedef'), 'd'); });

  // blok: landmark, prob, iğne
  var probe = null, needle = null, la = null, P0 = null, P1 = null, ax0 = null, ax1 = null;
  var lmG = new THREE.Group(); body.add(lmG);
  var caps = null; if (eff && eff.capsule) { caps = new THREE.Mesh(new THREE.SphereGeometry(0.036, 24, 16), new THREE.MeshStandardMaterial({ color: 0x2fb7c9, emissive: 0x0b6e7f, transparent: true, opacity: 0.75 })); caps.position.set(-0.09, 0.885, 0.01); caps.visible = false; body.add(caps); label(V(-0.05, 0.86, 0.1), L === 'en' ? 'Anterior hip capsule' : 'Anterior kalça kapsülü', 'd').grp = effG; }
  if (S.kind === 'b') {
    (spec.curves || []).forEach(function (c) { var pts = densify(c.pts).map(ptP).map(function (q) { return q.p.clone().addScaledVector(q.n, 0.002); }); var m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, c.w || 0.0028, 8, false), lmMat(lmKind(c.n))); lmG.add(m); var mq = ptOf(c.pts[c.at == null ? 1 : c.at]); var lb = label(mq.p.clone().addScaledVector(mq.n, 0.02), t(c.n), lmKind(c.n) === 'artery' ? 'm' : ''); lb.grp = lmG; });
    (spec.lm || []).forEach(function (l) { var s = l.at ? ptP(l.at) : surf(l.y, l.th, 0.006); var m = new THREE.Mesh(new THREE.SphereGeometry(0.008, 16, 12), lmMat(lmKind(l.n))); m.position.copy(s.p); lmG.add(m); label(s.p, t(l.n), lmKind(l.n) === 'artery' ? 'm' : '').grp = lmG; });
    (spec.lines || []).forEach(function (l) { var pts = []; for (var y = l.y0; y >= l.y1; y -= 0.02) pts.push(surf(y, l.th, 0.004).p); lmG.add(tube(pts, 0.0018, PAL.surface, 0.9)); label(surf((l.y0 + l.y1) / 2 + 0.08, l.th, 0.02).p, t(l.n)).grp = lmG; });
    P0 = spec.at ? ptP(spec.at) : surf(spec.y, spec.th, 0); P1 = spec.slide ? surf(spec.slide.y, spec.slide.th, 0) : null;
    function axisFor(sp, kind) {
      var n = sp.n, up = V(0, 1, 0), tng = V(0, 1, 0).cross(n).normalize(); // transvers teğet
      if (kind === 'long' || kind === 'cross') { var la0 = (sp.a || up).clone(); la0.sub(n.clone().multiplyScalar(la0.dot(n))).normalize(); return kind === 'long' ? la0 : n.clone().cross(la0).normalize(); }
      if (kind === 'line') { var tq = surf(spec.axTo[0], spec.axTo[1], 0).p.clone().sub(sp.p); return tq.sub(n.clone().multiplyScalar(tq.dot(n))).normalize(); } // uzun eksen iki yüzey noktası arasındaki hat boyunca (ör. SİAS–umbilikus)
      if (kind === 'tr') return tng;
      if (kind === 'sag') return up.clone().sub(n.clone().multiplyScalar(up.dot(n))).normalize();
      var ang = kind === 'peng' ? -0.8 : (kind === 'pecs' ? -0.9 : 0);
      var vsag = up.clone().sub(n.clone().multiplyScalar(up.dot(n))).normalize();
      return tng.clone().multiplyScalar(Math.cos(ang)).add(vsag.multiplyScalar(Math.sin(ang))).normalize();
    }
    ax1 = axisFor(P0, spec.ax);
    /* rot: prob normal etrafında döner (°); tg: iğne ucunun hedefi (gövde koordinatı, LA yayılım merkezi). Prob tg'yi tarama düzlemine alacak kadar eğilir,
       uç hedefe ulaşır; ent: iğne girişinin prob ekseni boyunca uzaklığı (m). Yol tools/igne-sinir-3b.mjs ile denetlenir (sinir, arter, ven, kemik, plevra). */
    if (spec.rot) ax1.applyAxisAngle(P0.n, spec.rot * Math.PI / 180);
    /* tgL: uzuv bloklarında uç hedefi segment dinlenme uzayında (atlas-limb laCenterInBody); atlas katmanının bağlandığı segment matrisiyle pozlanır. 4. öğe 'lo' ise alt segment (önkol, bacak). */
    if (spec.tgL) { var rgT = LAYK[S.key], sdT = spec.side || -1, loT = spec.tgL[3] === 'lo', mT = meshes.filter(function (m) { var pt = m.userData.pt; if (!pt || pt.side !== sdT) return false; m.geometry.computeBoundingBox(); var cy = (m.geometry.boundingBox.min.y + m.geometry.boundingBox.max.y) / 2;
        return rgT === 'arm' ? (loT ? pt.arm && cy > 0.95 && cy < 1.12 : pt.arm && cy > 1.2) : (loT ? pt.leg === 'lower' && cy > 0.15 && cy < 0.45 : pt.leg === 'thigh' && cy > 0.6); })[0];
      var TGL = V(spec.tgL[0], spec.tgL[1], spec.tgL[2]); if (mT) TGL.applyMatrix4(invB.clone().multiply(mT.matrixWorld)); spec = Object.assign({}, spec, { tg: [TGL.x, TGL.y, TGL.z] }); }
    if (spec.tg) { var TG = V(spec.tg[0], spec.tg[1], spec.tg[2]), dq = P0.p.clone().sub(TG); dq.sub(ax1.clone().multiplyScalar(dq.dot(ax1))); P0 = { p: P0.p, n: dq.normalize(), a: P0.a }; }
    ax0 = spec.ax === 'peng' ? axisFor(P0, 'tr') : ax1.clone();
    probe = new THREE.Group();
    var pm = new THREE.MeshStandardMaterial({ color: 0x2d3e48, roughness: 0.4, metalness: 0.2 });
    var cvx = spec.cvx, fg = new THREE.BoxGeometry(cvx ? 0.06 : 0.055, 0.016, 0.014, 16, 1, 1);
    if (cvx) { var fp = fg.attributes.position; for (var i = 0; i < fp.count; i++) if (fp.getY(i) < 0) { var xx = fp.getX(i) / 0.03; fp.setY(i, fp.getY(i) - 0.007 * (1 - xx * xx)); } fg.computeVertexNormals(); }
    var foot = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ color: 0x6fd0de, roughness: 0.3 })); foot.position.y = cvx ? 0.015 : 0.008; probe.add(foot); // tarama yüzü deriye temas eder
    var head = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.035, 0.02), pm); head.position.y = 0.033; probe.add(head);
    var hand = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.08, 16), pm); hand.position.y = 0.09; probe.add(hand);
    var mark = new THREE.Mesh(new THREE.SphereGeometry(0.004, 8, 8), stdMat(PAL.surface, 1, { emissive: 0x1d4a52 })); mark.position.set(0.032, 0.033, 0); probe.add(mark);
    body.add(probe);
    needle = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 1, 8), new THREE.MeshStandardMaterial({ color: 0xdfe6ea, metalness: 0.8, roughness: 0.2 })); body.add(needle); needle.visible = false;
    la = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), stdMat(PAL.la, 0.6)); body.add(la); la.visible = false;
    if (spec.nd2) { var needle2 = needle.clone(); needle2.material = needle.material; body.add(needle2); needle2.visible = false; var la2 = la.clone(); la2.material = la.material; body.add(la2); la2.visible = false; S.n2 = [needle2, la2]; }
  }
  function placeProbe(sp, ax, lift) {
    var n = sp.n.clone().normalize(), x = ax.clone().sub(n.clone().multiplyScalar(n.dot(ax))).normalize(), z = x.clone().cross(n).normalize(); // sağ elli eksen: prob yüzü deriye tam oturur, sap deriye 90°
    var m = new THREE.Matrix4().makeBasis(x, n, z); probe.quaternion.setFromRotationMatrix(m);
    probe.position.copy(sp.p).addScaledVector(n, lift + 0.003);
  }

  // kamera ve döndürme
  var tgt = V(0, 0, 0), yaw = 0, pitch = 0.12, dist = 2.6;
  function worldOf(p) { return body.localToWorld(p.clone()); }
  if (S.kind === 'b') { tgt = worldOf(P0.p); var cdir = V(spec.cam[0], spec.cam[1], spec.cam[2]).normalize(); yaw = Math.atan2(cdir.x, cdir.z); pitch = Math.asin(cdir.y); dist = spec.camDist || 0.85; }
  else if (incPts.length && S.kind === 'p') {
    var cc = V(0, 0, 0), nn = V(0, 0, 0); incPts.forEach(function (q) { cc.add(q.p); nn.add(q.n); }); cc.multiplyScalar(1 / incPts.length); nn.normalize();
    var spread = 0; incPts.forEach(function (q) { spread = Math.max(spread, q.p.distanceTo(cc)); });
    tgt = cc; yaw = Math.atan2(nn.x, nn.z); pitch = Math.max(-0.5, Math.min(0.6, Math.asin(Math.max(-1, Math.min(1, nn.y))) + 0.12)); dist = Math.max(0.9, Math.min(2.0, 0.8 + spread * 5));
    if (S.key === 'cs') { tgt.y = 1.02; dist = 1.6; }
  } else { tgt = V(0, 1.0, 0); dist = 1.6; }
  var home = { yaw: yaw, pitch: pitch, dist: dist };
  var drag = null, autoRot = false;
  R.domElement.addEventListener('pointerdown', function (e) { S.manual = true; drag = { x: e.clientX, y: e.clientY }; R.domElement.setPointerCapture(e.pointerId); });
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
    btn(L === 'en' ? 'Replay' : 'Yeniden oynat', function () { S.t0 = performance.now(); S.manual = false; });
    btn(L === 'en' ? 'Reset view' : 'Görünümü sıfırla', function () { yaw = home.yaw; pitch = home.pitch; dist = home.dist; S.manual = false; });
    btn(L === 'en' ? 'Zoom out' : 'Uzaklaş', function () { S.manual = true; dist = Math.min(4, dist * 1.6); });
    /* USG paneli: uygulamadaki şematik USG çizimi, 3B animasyonla eşzamanlı */
    var usH = typeof window.BN_usg === 'function' ? window.BN_usg(S.key) : '';
    if (usH) {
      var usEl = S.ov.querySelector('.a3d-us'), spEl = S.ov.querySelector('.a3d-sp');
      usEl.innerHTML = usH + '<p class="us-n">' + (L === 'en' ? 'Ultrasound schematic, synchronised with the 3D needle and LA.' : 'USG şeması; 3B iğne ve LA ile eşzamanlı ilerler.') + '</p>';
      function usOn(on) { usEl.hidden = !on; spEl.classList.toggle('has-us', on); S.usAn = null; if (on) requestAnimationFrame(function () { try { var an = usEl.getAnimations ? usEl.getAnimations({ subtree: true }) : document.getAnimations().filter(function (a) { return usEl.contains(a.effect && a.effect.target); }); an.forEach(function (a) { a.pause(); }); S.usAn = an; S.usSeq = !!usEl.querySelector('.q2'); } catch (e) { S.usAn = null; } }); }
      btn(L === 'en' ? 'Ultrasound' : 'USG', function (b) { var on = usEl.hidden; usOn(on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }, true);
      usOn(true);
    }
    /* Atlas katmanları blok yerinde: gövde yarı saydam, kas/sinir/damar/kemik içeride */
    var LREG = LAYK[S.key];
    if (LREG) {
      var layG = null, layOn = false, sdL = spec.side || -1, armW = spec.armUp && !spec.armFlex ? { s: spec.armUp } : null; /* ccb/icb: pleksus kolla birlikte */
      var deepL = LREG === 'abd' || /^(spine|lpb|shp|neck|plexus)$/.test(LREG);
      function seg(test) { return meshes.filter(function (m) { var pt = m.userData.pt; if (!pt || pt.side !== sdL) return false; m.geometry.computeBoundingBox(); var cy = (m.geometry.boundingBox.min.y + m.geometry.boundingBox.max.y) / 2; return test(pt, cy); })[0]; }
      function segU() { return LREG === 'arm' ? seg(function (pt, cy) { return pt.arm && cy > 1.2; }) : seg(function (pt, cy) { return pt.leg === 'thigh' && cy > 0.6; }); }
      function segL() { return LREG === 'arm' ? seg(function (pt, cy) { return pt.arm && cy > 0.95 && cy < 1.12; }) : seg(function (pt, cy) { return pt.leg === 'lower' && cy > 0.15 && cy < 0.45; }); }
      function att2(g, m) { if (!g || !m) return null; g.position.copy(m.position); g.quaternion.copy(m.quaternion); g.scale.copy(m.scale); m.parent.add(g); return g; }
      /* Evreli 3B yayılım (YAYILIM-KURALLARI.md): blok açılınca kurulur, katmanlar kapalıyken de animasyonda eski LA diskinin yerine gösterilir */
      function sprSet(stages, attachFn) { if (!stages || S.spr) return; S.spr = stages.map(function (o) { var arr = attachFn(o); arr.forEach(function (g) { g.visible = false; }); return arr; }); S.sprPre = true; }
      if (deepL) import('./atlas3d.js').then(function (mod) { if (LREG === 'abd' && !mod.evreSegs(S.key)) return; sprSet(mod.buildSpread(LREG, S.key, spec.side || 0, spec.y, armW), function (o) { body.add(o); return [o]; }); }).catch(function (e) { console.warn(e); });
      else import('./atlas-limb.js').then(function (mod) { var mU = segU(), mL = segL(); sprSet(mod.buildSpreadInBody(LREG, sdL, S.key, limbPt, segDef), function (o2) { return [att2(o2.up, mU), att2(o2.lo, mL)].filter(Boolean); }); }).catch(function (e) { console.warn(e); });
      btn(L === 'en' ? 'Atlas layers' : 'Atlas katmanları', function (b) {
        layOn = !layOn; b.setAttribute('aria-pressed', layOn ? 'true' : 'false'); mat.opacity = layOn ? 0.28 : 1; mat.depthWrite = !layOn; mat.needsUpdate = true;
        S.layOn = layOn; if (layG) { layG.forEach(function (g) { g.visible = layOn; }); return; }
        if (!layOn) return; layG = [];
        if (deepL) import('./atlas3d.js').then(function (mod) { var g = LREG === 'abd' ? mod.buildAbdLayers() : mod.buildDeepLayers(LREG, armW); body.add(g); layG.push(g); inkAdd(S, g, atlSkip);
          if (!S.spr) sprSet(mod.buildSpread(LREG, S.key, spec.side || 0, spec.y, armW), function (o) { body.add(o); return [o]; }); }).catch(function (e) { console.warn(e); });
        else import('./atlas-limb.js').then(function (mod) {
          var o = mod.buildInBody(LREG, sdL, limbPt, segDef); if (!o) return;
          var gU = att2(o.up, segU()), gL = att2(o.lo, segL()); if (gU) { layG.push(gU); inkAdd(S, gU, atlSkip); } if (gL) { layG.push(gL); inkAdd(S, gL, atlSkip); }
        }).catch(function (e) { console.warn(e); });
      }, false);
    }
  }
  btn(L === 'en' ? 'Auto-rotate' : 'Otomatik döndür', function (b) { autoRot = !autoRot; b.setAttribute('aria-pressed', autoRot ? 'true' : 'false'); }, false);

  // bilgi paneli
  var h = '';
  var disc = L === 'en' ? 'Schematic model; not a real patient image. Dermatome borders vary between individuals and overlap. Clinical judgment prevails.' : 'Şematik maket; gerçek hasta görüntüsü değildir. Dermatom sınırları kişiden kişiye değişir ve örtüşür. Hekim kararı esastır.';
  if (S.kind === 'p') {
    h += '<p class="src">' + (L === 'en' ? 'Coloured bands: dermatomes related to this surgery (darker = incision). Drag to rotate, pinch to zoom.' : 'Renkli bantlar: bu cerrahiyle ilgili dermatomlar (koyu olanlar kesi bölgesi). Döndürmek için sürükleyin, yakınlaştırmak için iki parmak kullanın.') + '</p>';
    if (spec.auto) spec.sec[1].b = { tr: 'Şematik haritada kesinin üzerine düştüğü dermatomlar: ' + lvRange(spec.hi) + (side ? (side < 0 ? ' (sağ)' : ' (sol)') : '') + '. Sınırlar kişiden kişiye değişir ve komşu segmentlerle örtüşür.', en: 'Dermatomes under the incision on the schematic map: ' + lvRange(spec.hi) + (side ? (side < 0 ? ' (right)' : ' (left)') : '') + '. Borders vary between individuals and overlap with adjacent segments.' };
    spec.sec.forEach(function (s) { h += '<h3>' + esc(t(s.h)) + '</h3><p>' + esc(t(s.b)) + '</p>'; });
  } else {
    h += '<h3>' + (L === 'en' ? 'Steps' : 'Adımlar') + '</h3><ol class="a3d-st">' + spec.steps[L].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
    if (spec.eff) { h += '<h3>' + (L === 'en' ? 'Area of effect (dermatomes)' : 'Etki alanı (dermatom)') + '</h3><p>' + esc(t(spec.eff.d)) + '</p><h3>' + (L === 'en' ? 'Myotomes / motor effect' : 'Miyotom / motor etki') + '</h3><p>' + esc(t(spec.eff.m)) + '</p><p class="src">' + (L === 'en' ? 'The area of effect is shaded on the model at the end of the animation (after the local anaesthetic).' : 'Etki alanı animasyonun sonunda (lokal anestezikten sonra) makette boyanır.') + '</p>'; }
    h += '<p class="src">' + (L === 'en' ? 'Yellow dot on the probe: orientation marker. Green: local anaesthetic.' : 'Probdaki sarı nokta: yön işareti. Yeşil: lokal anestezik.') + '</p>';
  }
  var ks = []; (spec.s || []).forEach(function (k) { if (ks.indexOf(k) < 0) ks.push(k); }); (spec.sec || []).forEach(function (s) { s.s.forEach(function (k) { if (ks.indexOf(k) < 0) ks.push(k); }); });
  if (ks.indexOf('lee') < 0) ks.push('lee');
  /* Kaynaklar ayrı düğmeyle açılır: yazılar kısa kalır, isteyen kaynakları aşağıda görür */
  h = '<div class="a3d-srcbox" style="display:none"><h3>' + (L === 'en' ? 'Sources' : 'Kaynaklar') + '</h3><ul class="src">' + ks.map(srcHtml).join('') + '</ul></div>' + h;
  h += '<p class="src">' + disc + (window.BN_metaLine ? ' ' + window.BN_metaLine('cerrahi_bloklar') : '') + '</p>';
  info.innerHTML = h;
  var srcBox = info.querySelector('.a3d-srcbox');
  /* Kutu bilgi panelinin en üstünde, düğmenin hemen altında açılır; uzun metnin sonuna kaydırmaya gerek kalmaz */
  var srcLbl = function (on) { return on ? (L === 'en' ? 'Hide sources' : 'Kaynakları gizle') : (L === 'en' ? 'Sources' : 'Kaynaklar') + ' (' + ks.length + ')'; };
  btn(srcLbl(false), function (b) {
    var on = srcBox.style.display === 'none';
    srcBox.style.display = on ? 'block' : 'none';
    b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = srcLbl(on);
    if (on) { info.scrollTop = 0; srcBox.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  }, false);
  var cap = null, pipBox = null, cam2 = new THREE.PerspectiveCamera(40, 1, 0.01, 5);
  if (S.kind === 'b') {
    cap = document.createElement('div'); cap.className = 'a3d-cap'; cap.setAttribute('aria-live', 'polite'); cv.appendChild(cap);
    pipBox = document.createElement('div'); pipBox.className = 'a3d-pip'; pipBox.innerHTML = '<span>' + (L === 'en' ? 'Top view · cranial ↑' : 'Üstten görünüm · kranial ↑') + '</span>'; cv.appendChild(pipBox);
  }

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
    // blok animasyonu (16 sn döngü): genel plan → bölgeye yaklaşma → prob → iğne (OpenMontage çekim dili)
    if (S.kind === 'b') {
      var T = el % 16, step = T < 3 ? 0 : T < 6 ? 1 : T < 10 ? 2 : 3;
      function ez(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
      lmG.visible = T >= 3.3;
      var lift = T < 6 ? 0.25 : 0.25 * (1 - ez((T - 6) / 1.5));
      var ax = ax1, sp = P0;
      if (spec.ax === 'peng') { var f = ez((T - 7.8) / 1.5); ax = ax0.clone().lerp(ax1, f).normalize(); }
      if (P1) { var g2 = ez((T - 8) / 1.5); sp = { p: P0.p.clone().lerp(P1.p, g2), n: P0.n.clone().lerp(P1.n, g2).normalize() }; }
      placeProbe(sp, ax, lift); probe.visible = T >= 6 && !spec.noProbe;
      var nf = Math.max(0, Math.min(1, (T - 10) / 2.2));
      if (S.spr) { var ns = T < 12.2 ? 0 : Math.min(S.spr.length, 1 + Math.floor((T - 12.2) / 0.35)); S.spr.forEach(function (arr, i) { arr.forEach(function (g) { g.visible = i === ns - 1; }); }); }
      if (S.usAn && S.usSeq) { var us2 = Math.max(0, Math.min(1, (T - 10) / 4.2)) * 5900; S.usAn.forEach(function (a) { try { a.currentTime = us2; } catch (e) {} }); }
      else if (S.usAn) { var ut = T < 10 ? 0 : T < 12.2 ? (T - 10) / 2.2 * 2280 : T < 12.4 ? 2280 + (T - 12.2) / 0.2 * 120 : T < 13.9 ? 2400 + (T - 12.4) / 1.5 * 2040 : 5900; S.usAn.forEach(function (a) { try { a.currentTime = ut; } catch (e) {} }); }
      needle.visible = nf > 0; la.visible = T > 12.2 && !S.spr;
      if (S.n2 && nf <= 0) { S.n2[0].visible = S.n2[1].visible = false; }
      if (nf > 0) {
        var dir = ax.clone().multiplyScalar(spec.nd), start = sp.p.clone().addScaledVector(dir, spec.ent || 0.11).addScaledVector(sp.n, 0.05);
        var tip = sp.p.clone().addScaledVector(dir, 0.006).addScaledVector(sp.n, -(spec.tdp || 0.018)); /* tdp: uç derinliği (m); iğne sinir tüpünün içinden geçmesin (tools/igne-sinir-3b.mjs) */
        if (spec.tg) tip = V(spec.tg[0], spec.tg[1], spec.tg[2]);
        /* nöraksiyel: uç orta hatta laminalar arası pencereye (nt[0] y, nt[1] kanal merkezine göre derinlik); giriş probun kaudal ucunun hemen altında (nt[2] y), paramedian (Conroy 2013) */
        if (spec.nt) { tip = V(0, spec.nt[0], -0.3 * tp(spec.nt[0])[1] - 0.03 + spec.nt[1]); var ent = surf(spec.nt[2], spec.th).p; start = ent.clone().addScaledVector(ent.clone().sub(tip).normalize(), 0.05); }
        var cur = start.clone().lerp(tip, nf), mid = start.clone().add(cur).multiplyScalar(0.5), len = start.distanceTo(cur) + 0.03;
        needle.position.copy(mid); needle.scale.set(1, len, 1);
        needle.quaternion.setFromUnitVectors(V(0, 1, 0), cur.clone().sub(start).normalize());
        if (la.visible) { var k = Math.min(1, (T - 12.2) / 1.5); la.position.copy(tip); if (spec.peri) { var rr = 0.004 + 0.011 * k; la.scale.set(rr, rr, rr); } else la.scale.set(0.006 + 0.03 * k, 0.003 + 0.004 * k, 0.006 + 0.03 * k); la.quaternion.setFromUnitVectors(V(0, 1, 0), sp.n); }
        /* ikinci iğne (ör. PASC: aynı girişten suprasartoryal kompartman) */
        if (S.n2) { var n2 = S.n2[0], l2 = S.n2[1], f2 = Math.max(0, Math.min(1, (T - 13.2) / 1.2)); n2.visible = f2 > 0; l2.visible = T > 14.4;
          if (f2 > 0) { var tip2 = sp.p.clone().addScaledVector(dir, spec.nd2[0]).addScaledVector(sp.n, -spec.nd2[1]), cur2 = start.clone().lerp(tip2, f2), mid2 = start.clone().add(cur2).multiplyScalar(0.5); n2.position.copy(mid2); n2.scale.set(1, start.distanceTo(cur2) + 0.03, 1); n2.quaternion.setFromUnitVectors(V(0, 1, 0), cur2.clone().sub(start).normalize());
            if (l2.visible) { var k2 = Math.min(1, (T - 14.4) / 1.0); l2.position.copy(tip2); l2.scale.set(0.005 + 0.022 * k2, 0.0025 + 0.003 * k2, 0.005 + 0.022 * k2); l2.quaternion.setFromUnitVectors(V(0, 1, 0), sp.n); } } }
      }
      var rvB = T > 13 ? 99 : 0; effG.visible = T > 13; if (caps) caps.visible = T > 13; if (rvB !== S.reveal) { S.reveal = rvB; paint(); }
      if (step !== lastStep) { lastStep = step; stepsEl.forEach(function (li, i) { li.className = i === step ? 'on' : ''; }); cap.textContent = (step + 1) + '. ' + spec.steps[L][step]; }
      var pw = worldOf(sp.p);
      if (!S.manual) { var zk = ez((T - 3) / 2.6), bc2 = S.bodyC || pw; tgt = bc2.clone().lerp(pw, zk); dist = 2.5 + (home.dist - 2.5) * zk; yaw = home.yaw; pitch = home.pitch + 0.25 * (1 - zk);
        if (autoEnd && T > 13) { var ak2 = ez((T - 13) / 1.8); tgt = tgt.clone().lerp(autoEnd.c.clone().lerp(pw, 0.5), ak2); var ay = Math.atan2(autoEnd.d.x, autoEnd.d.z), dy2 = ay - home.yaw; dy2 = Math.atan2(Math.sin(dy2), Math.cos(dy2)); dy2 = Math.max(-1.1, Math.min(1.1, dy2)); /* prob görüş alanında kalsın */ yaw = home.yaw + dy2 * ak2; pitch = home.pitch + (Math.asin(autoEnd.d.y) - home.pitch) * ak2; dist = home.dist + 0.55 * ak2; }
        if (eff && eff.endCam && T > 13) { var ek = ez((T - 13) / 1.6), ed = V(eff.endCam[0], eff.endCam[1], eff.endCam[2]).normalize(), ey = Math.atan2(ed.x, ed.z), dy = ey - home.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); yaw = home.yaw + dy * ek; pitch = home.pitch + (Math.asin(ed.y) - home.pitch) * ek; dist = home.dist + (eff.endDist || 0.45) * ek; } }
      else tgt = pw;
      S.pip = T >= 6.2 ? { p: pw, n: sp.n.clone().transformDirection(body.matrixWorld) } : null;
    }
    var cx = tgt.x + dist * Math.cos(pitch) * Math.sin(yaw), cy = tgt.y + dist * Math.sin(pitch), cz = tgt.z + dist * Math.cos(pitch) * Math.cos(yaw);
    cam.position.set(cx, cy, cz); cam.lookAt(tgt);
    var w0 = cv.clientWidth, h0 = cv.clientHeight;
    R.setScissorTest(false); R.setViewport(0, 0, w0, h0); R.render(scene, cam);
    if (S.kind === 'b') {
      pipBox.style.display = S.pip ? '' : 'none';
      if (S.pip) {
        var iw = Math.round(Math.min(w0, h0) * 0.42), hd = worldOf(V(0, 1.6, 0)).sub(worldOf(V(0, 1.0, 0))).normalize();
        cam2.position.copy(S.pip.p).addScaledVector(S.pip.n, 0.3); cam2.up.copy(hd); cam2.lookAt(S.pip.p);
        probe.children[1].visible = probe.children[2].visible = false;
        R.setScissorTest(true); R.setViewport(w0 - iw - 8, h0 - iw - 8, iw, iw); R.setScissor(w0 - iw - 8, h0 - iw - 8, iw, iw);
        R.setClearColor(S.atl ? 0xf5efe2 : 0x16242b, 1); R.clear(); R.render(scene, cam2); R.setClearColor(0x000000, 0); R.setScissorTest(false);
        probe.children[1].visible = probe.children[2].visible = true;
        pipBox.style.width = pipBox.style.height = iw + 'px';
      }
    }
    var w = cv.clientWidth, hh = cv.clientHeight; fr++;
    labels.forEach(function (o) {
      var wp = o.parent.localToWorld(o.p.clone()), v = wp.clone().project(cam);
      var toCam = cam.position.clone().sub(wp).normalize(), fwd = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
      if (o.grp && !o.grp.visible) fwd = false;
      o.d.style.display = fwd ? '' : 'none';
      o.d.style.left = ((v.x + 1) / 2 * w) + 'px'; o.d.style.top = ((1 - v.y) / 2 * hh) + 'px';
      if (fwd && o.occ && fr % 4 === 0) { ray.set(cam.position, wp.clone().sub(cam.position).normalize()); var hit = ray.intersectObjects(meshes, false)[0]; o.hid = hit && hit.distance < cam.position.distanceTo(wp) - 0.025; }
      o.d.style.opacity = (o.occ && o.hid) ? '0' : '1';
    });
    var placed = [], pipR = pipBox && pipBox.style.display !== 'none' && pipBox.offsetWidth ? { l: w - 8 - pipBox.offsetWidth, t: 8, b: 8 + pipBox.offsetHeight } : null;
    labels.filter(function (o) { return o.fix; }).concat(labels.filter(function (o) { return !o.fix; })).forEach(function (o) {
      if (o.d.style.display === 'none' || o.d.style.opacity === '0') return;
      var x = parseFloat(o.d.style.left), y = parseFloat(o.d.style.top), wd = o.d.offsetWidth, ht = o.d.offsetHeight + 2;
      for (var k = 0; k < 8; k++) { var clash = placed.some(function (q) { return Math.abs(q.x - x) < (q.w + wd) / 2 + 2 && Math.abs(q.y - y) < ht; }); if (!clash) break; if (o.fix) x += (k % 2 ? -1 : 1) * (wd + 4) * (k + 1); else y += ht; }
      /* etiket tuvalden taşmaz ve köşedeki üstten görünüm kutusunun üstüne binmez (Sln 27 Ara 2026, QL3 ekran görüntüsü) */
      x = Math.max(wd / 2 + 4, Math.min(w - wd / 2 - 4, x));
      if (pipR) { var top = y - 1.2 * ht, bot = y - 0.2 * ht; if (x + wd / 2 > pipR.l - 4 && top < pipR.b + 4 && bot > pipR.t - 4) { if (pipR.l - 6 - wd / 2 >= wd / 2 + 4) x = pipR.l - 6 - wd / 2; else y = pipR.b + 1.2 * ht + 6; } }
      o.d.style.top = y + 'px'; o.d.style.left = x + 'px'; placed.push({ x: x, y: y, w: wd });
    });
  }
  /* atlas görünümü (docs/ANATOMI-3B.md "Atlas görünümü"): LA, etki alanı, saydam katmanlar ve deri kontursuz */
  var atlSkip = function (o) { var m = o.material, c = m && m.color && m.color.getHex(); return m === mat || m.vertexColors || c === PAL.la || c === PAL.target || (m.transparent && m.opacity < 0.5); };
  var atlOn = atlasPref(); setAtlasLook(S, R, scene, root, cv, atlOn, atlSkip);
  btn(L === 'en' ? 'Atlas style' : 'Atlas görünümü', function (b) { setAtlasLook(S, R, scene, root, cv, !S.atl, atlSkip); saveAtlasPref(S.atl); b.setAttribute('aria-pressed', S.atl ? 'true' : 'false'); }, atlOn);
  S.raf = requestAnimationFrame(loop);
}

/* Atlas modülü (atlas3d.js) için ortak yardımcılar */
/* blok → gövde içi atlas bölgesi */
var LAYK = { ostap: 'abd', isb: 'plexus', scb: 'plexus', ccb: 'plexus', icb: 'plexus', ssn: 'plexus', ssna: 'plexus', axn: 'plexus', epidural: 'spine', spinal: 'spine', lpb: 'lpb', shp: 'shp', sgb: 'neck', scp: 'cerv', scpb: 'cerv', esp: 'abd', pvb: 'abd', itp: 'abd', rib: 'abd', spsip: 'abd', icnb: 'abd', sap: 'abd', pecs1: 'abd', pecs2: 'abd', tlip: 'abd', rifpb: 'abd', cpb: 'abd', tap: 'abd', rsb: 'abd', tfpb: 'abd', ql1: 'abd', ql2: 'abd', ql3: 'abd', ii: 'abd', mtapa: 'abd', eoi: 'abd', fnb: 'hip', lfcn: 'hip', peng: 'hip', sci: 'hip', sifib: 'hip', fib: 'leg', ftb: 'leg', pasc: 'leg', acb: 'leg', pop: 'leg', ipack: 'leg', gnb: 'leg', saphen: 'leg', ankle: 'leg', axb: 'arm', uas: 'arm', fam: 'arm' };
export { THREE, surf, tp, buildBody, V, t, esc, L, CSS, srcHtml, open as openBlock, BLK, limbPt, segDef, segBand, LAYK };
