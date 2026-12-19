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

if (REGION === 'esp' || REGION === 'pvb') {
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
  let m = readObj(fj);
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
