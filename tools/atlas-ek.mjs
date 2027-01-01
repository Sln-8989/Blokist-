/* BlokNavi – 3B atlas ↔ gerçekçi anatomi birleştirme paketi ("ek" paket).
   Kullanım: node tools/atlas-ek.mjs <bp3d4-stl-klasörü> <paket> [<paket> ...]
   Her paket için app/anat/<paket>-ek.json|bin yazar. Ana paket (app/anat/<paket>.json|bin) hiç değişmez (Sln, 13 Ara 2026:
   "bütün yapılarımızdaki sıfırdan sürümü aynen bu yeni yapıda korunmasını istiyorum"): ek paket yalnız atlasta olup gerçekçi
   modelde olmayan yapıları ekler.
   - Kas ve kemik: BodyParts3D 4.0 STL (DBCLS, CC BY-SA 2.1 JP; FMA kimlikli). 3.0 tabanlı ana paketle birkaç mm farklı
     duruşta olduğu için her bölgede ortak kemiklerle benzerlik ICP'si yapılır ve aynı dönüşüm eklenen yapılara uygulanır.
     Ana paketin kutusu (+pay) içinde kalan üçgenler alınır, kesik ağızları kapatılır, köşe kümelemesiyle sadeleştirilir.
   - BodyParts3D'de olmayan sinir ve damarlar: şematik yol (BP3D mm), komşu kas yüzeylerinden hesaplanır (between()).
   - Bilgi kartı: atlas-limb.js ve atlas3d.js INFO metinleri (köken, yapışma, sinir, işlev, blokla ilişkisi) atlas anahtarıyla
     eşlenip pakete yazılır (hem ana paket yapıları hem eklenenler için). Koordinat ve biçim bp3d-paket.mjs ile aynı. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FL as FLT } from '../app/sanal-fasya.js';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ANAT = path.join(ROOT, 'app/anat');
const [, , STL, ...PKGS] = process.argv;

/* ---------- atlas bilgi metinleri ---------- */
function braceObj(src, at) { let d = 0, i = src.indexOf('{', at); const s = i; for (; i < src.length; i++) { if (src[i] === '{') d++; else if (src[i] === '}' && --d === 0) break; } return src.slice(s, i + 1); }
const N = (a, b) => [a, b];
function norm(o) { const r = {}; for (const k in o) { const v = o[k]; r[k] = {}; for (const f in v) { const x = v[f]; r[k][f] = Array.isArray(x) ? x : (x && x.tr ? [x.tr, x.en] : x); } } return r; }
const INFO = {};
{
  const s = fs.readFileSync(path.join(ROOT, 'app/atlas-limb.js'), 'utf8');
  for (const [reg, v] of [['LEG', 'var LEG'], ['ARM', 'var ARM'], ['HIP', 'var HIP'], ['PLX', 'var PLX']]) {
    const a = s.indexOf(v), b = s.indexOf('  INFO: {', a);
    INFO[reg] = norm(new Function('N', 'return ' + braceObj(s, b))(N));
    /* yapı adları (M, B, NV) */
    const blk = s.slice(a, s.indexOf('\nvar ', a + 10));
    for (const m of blk.matchAll(/\{ k: '(\w+)', (?:g|c): '(\w+)', n: N\('((?:[^'\\]|\\.)*)', '((?:[^'\\]|\\.)*)'\)/g)) {
      INFO[reg][m[1]] = INFO[reg][m[1]] || {}; INFO[reg][m[1]].n = [m[3], m[4]];
    }
  }
  const t = fs.readFileSync(path.join(ROOT, 'app/atlas3d.js'), 'utf8');
  INFO.GOV = norm(new Function('return ' + braceObj(t, t.indexOf('var INFO = {')))());
}
const EXTRA_INFO = {
  'HIP.fil': { n: ['Fasya iliaka', 'Fascia iliaca'], org: ['İliak kristanın iç dudağı, iliopsoasın ön yüzünü örter', 'Inner lip of the iliac crest; covers the anterior surface of iliopsoas'], ins: ['Medialde iliopektineal ark ve psoas fasyası, aşağıda inguinal ligamanın arkasından uyluğa devam eder', 'Medially the iliopectineal arch and psoas fascia; continues into the thigh behind the inguinal ligament'], blk: ['Femoral sinir ve LFKS bu fasyanın altındadır; femoral ve fasya iliaka bloklarında LA fasya iliaka ile iliopsoas arasına verilir.', 'The femoral nerve and LFCN lie beneath this fascia; in femoral and fascia iliaca blocks LA is placed between the fascia iliaca and iliopsoas.'] },
  'HIP.ilg': { n: ['İnguinal ligaman', 'Inguinal ligament'], org: ['SİAS', 'ASIS'], ins: ['Pubik tüberkül', 'Pubic tubercle'], blk: ['Femoral ve fasya iliaka bloklarında prob bu ligamanın hemen altında, ona paralel konur.', 'In femoral and fascia iliaca blocks the probe is placed just below and parallel to this ligament.'] },
  'LEG.vam': { n: ['Vastoadduktör membran', 'Vastoadductor membrane'], org: ['Vastus medialis ile adduktör longus/magnus arasında gerilen fasya; adduktör kanalın ön-medial tavanı', 'Fascia spanning vastus medialis and adductor longus/magnus; the anteromedial roof of the adductor canal'], blk: ['Adduktör kanal bloğunda LA sartoriusun derininde bu membranın altına, femoral arterin yanına verilir; safen sinir ve vastus medialise giden sinir buradadır.', 'In the adductor canal block LA is placed deep to sartorius beneath this membrane beside the femoral artery, where the saphenous nerve and the nerve to vastus medialis run.'] },
  'SHD.lev': { n: ['Levator skapula', 'Levator scapulae'], org: ['C1–C4 transvers çıkıntıları', 'Transverse processes of C1–C4'], ins: ['Skapulanın medial kenarı (üst açı ile spina arası)', 'Medial border of the scapula (superior angle to spine)'], inn: ['Dorsal skapular sinir (C5) ve C3–C4', 'Dorsal scapular nerve (C5) and C3–C4'], act: ['Skapulayı yükseltir, aşağı döndürür', 'Elevates and downwardly rotates the scapula'] },
  'SHD.ssp': { n: ['Supraspinatus', 'Supraspinatus'], org: ['Supraspinöz fossa', 'Supraspinous fossa'], ins: ['Humerus büyük tüberkülünün üst yüzü', 'Superior facet of the greater tubercle'], inn: ['Supraskapular sinir (C5–C6)', 'Suprascapular nerve (C5–C6)'], act: ['Abdüksiyonu başlatır; humerus başını glenoide bastırır', 'Initiates abduction; compresses the humeral head into the glenoid'], blk: ['Posterior supraskapular blokta iğne bu kasın içinden fossa tabanına ilerler.', 'In the posterior suprascapular block the needle passes through this muscle to the floor of the fossa.'] },
  'SHD.isp': { n: ['İnfraspinatus', 'Infraspinatus'], org: ['İnfraspinöz fossa', 'Infraspinous fossa'], ins: ['Büyük tüberkülün orta yüzü', 'Middle facet of the greater tubercle'], inn: ['Supraskapular sinir (C5–C6)', 'Suprascapular nerve (C5–C6)'], act: ['Kolun dış rotasyonu', 'External rotation of the arm'] },
  'SHD.tma': { n: ['Teres majör', 'Teres major'], org: ['Skapula alt açısının arka yüzü', 'Posterior surface of the inferior angle of the scapula'], ins: ['Humerus intertüberküler oluğun medial dudağı', 'Medial lip of the intertubercular groove'], inn: ['Alt subskapular sinir (C5–C7)', 'Lower subscapular nerve (C5–C7)'], act: ['Addüksiyon, iç rotasyon, ekstansiyon', 'Adduction, internal rotation, extension'] },
  'SHD.tmi': { n: ['Teres minör', 'Teres minor'], org: ['Skapula lateral kenarının üst 2/3\'ü', 'Upper two thirds of the lateral border of the scapula'], ins: ['Büyük tüberkülün alt yüzü', 'Inferior facet of the greater tubercle'], inn: ['Aksiller sinir (C5–C6)', 'Axillary nerve (C5–C6)'], act: ['Dış rotasyon', 'External rotation'], blk: ['Aksiller sinir kuadrangüler aralıkta bu kasın altından geçer.', 'The axillary nerve passes below this muscle through the quadrangular space.'] },
  'LGX.plt': { n: ['Popliteus', 'Popliteus'], org: ['Femur lateral kondili (lateral yüz)', 'Lateral surface of the lateral femoral condyle'], ins: ['Tibia arka yüzü, soleal çizginin üstü', 'Posterior tibia above the soleal line'], inn: ['Tibial sinir (L4–S1)', 'Tibial nerve (L4–S1)'], act: ['Ekstansiyondaki dizin kilidini açar (tibiayı içe döndürür)', 'Unlocks the extended knee (medially rotates the tibia)'], blk: ['iPACK bloğunda LA popliteal arter ile diz kapsülü arasında bu kasın üst kenarına yakın yayılır.', 'In the iPACK block LA spreads between the popliteal artery and the knee capsule near the upper border of this muscle.'] },
  'LGX.pln': { n: ['Plantaris', 'Plantaris'], org: ['Femur lateral suprakondiler çizgisi', 'Lateral supracondylar line of the femur'], ins: ['Kalkaneus (Aşil tendonunun medialinde)', 'Calcaneus (medial to the Achilles tendon)'], inn: ['Tibial sinir (S1–S2)', 'Tibial nerve (S1–S2)'], act: ['Ayak bileğine zayıf plantar fleksiyon', 'Weak plantar flexion of the ankle'] },
  'LGX.ehl': { n: ['Ekstansör hallusis longus', 'Extensor hallucis longus'], org: ['Fibula orta ön yüzü ve interosseöz membran', 'Middle anterior fibula and interosseous membrane'], ins: ['Başparmak distal falanksının tabanı', 'Base of the distal phalanx of the great toe'], inn: ['Derin peroneal sinir (L5)', 'Deep peroneal nerve (L5)'], act: ['Başparmağa ekstansiyon, ayağa dorsifleksiyon', 'Extension of the great toe, dorsiflexion of the foot'] },
  'LGX.oi': { n: ['Obturator internus', 'Obturator internus'], org: ['Obturator membranın iç yüzü ve çevresindeki kemik', 'Inner surface of the obturator membrane and surrounding bone'], ins: ['Büyük trokanterin medial yüzü', 'Medial surface of the greater trochanter'], inn: ['Obturator internus siniri (L5–S2)', 'Nerve to obturator internus (L5–S2)'], act: ['Kalçaya dış rotasyon', 'Lateral rotation of the hip'] },
  'LGX.oe': { n: ['Obturator eksternus', 'Obturator externus'], org: ['Obturator membranın dış yüzü', 'Outer surface of the obturator membrane'], ins: ['Trokanterik fossa', 'Trochanteric fossa'], inn: ['Obturator sinir (L3–L4)', 'Obturator nerve (L3–L4)'], act: ['Kalçaya dış rotasyon', 'Lateral rotation of the hip'] },
  'GEN.fas': { n: ['Derin fasya', 'Deep fascia'], org: ['Deri altı yağın altında bütün kasları saran fasya (uylukta fasya lata, kolda brakiyal fasya)', 'The fascia investing all muscles beneath the subcutaneous fat (fascia lata in the thigh, brachial fascia in the arm)'], blk: ['İğne deriden sonra ilk bu katmanı geçer; fasyayı geçerken hissedilen "pop" çoğu blokta yön göstericidir.', 'After the skin the needle first crosses this layer; the "pop" felt on crossing a fascia guides many blocks.'] }
};
const NCK = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/atlas-boyun-bilgi.json')));
function info(ref) { const [r, k] = ref.split('.'); if (r === 'NCK') { const o = NCK[k]; if (!o) return null; const z = {}; for (const f of ['n', 'org', 'ins', 'inn', 'act', 'blk']) if (o[f]) z[f] = o[f]; return z; } const o = (INFO[r] && INFO[r][k]) || EXTRA_INFO[ref]; if (!o) throw new Error('atlas bilgisi yok: ' + ref); const z = {}; for (const f of ['n', 'org', 'ins', 'inn', 'act', 'blk']) if (o[f]) z[f] = o[f]; return z; }

/* ---------- ağ yardımcıları ---------- */
function readStl(id) {
  const b = fs.readFileSync(path.join(STL, id + '.stl')), n = b.readUInt32LE(80), map = new Map(), v = [], i = [];
  for (let t = 0; t < n; t++) for (let j = 0; j < 3; j++) {
    const o = 84 + t * 50 + 12 + j * 12, p = [b.readFloatLE(o), b.readFloatLE(o + 4), b.readFloatLE(o + 8)], k = p.map(x => x.toFixed(3)).join();
    let q = map.get(k); if (q === undefined) { q = v.length / 3; map.set(k, q); v.push(...p); } i.push(q);
  }
  return { v, i };
}
function xf(m, T) { const v = m.v.slice(); for (let k = 0; k < v.length; k += 3) { const p = ap(T, v[k], v[k + 1], v[k + 2]); v[k] = p[0]; v[k + 1] = p[1]; v[k + 2] = p[2]; } return { v, i: m.i }; }
function compact(m) { const map = new Map(), v = [], i = []; for (const q of m.i) { let r = map.get(q); if (r === undefined) { r = v.length / 3; map.set(q, r); v.push(m.v[q * 3], m.v[q * 3 + 1], m.v[q * 3 + 2]); } i.push(r); } return { v, i }; }
function crop(m, keep) { const i = []; for (let t = 0; t < m.i.length; t += 3) { const a = m.i[t], b = m.i[t + 1], c = m.i[t + 2]; const cx = (m.v[a * 3] + m.v[b * 3] + m.v[c * 3]) / 3, cy = (m.v[a * 3 + 1] + m.v[b * 3 + 1] + m.v[c * 3 + 1]) / 3, cz = (m.v[a * 3 + 2] + m.v[b * 3 + 2] + m.v[c * 3 + 2]) / 3; if (keep(cx, cy, cz)) i.push(a, b, c); } return compact({ v: m.v, i }); }
/* sınır halkalarını merkezden yelpazeyle kapat (kesitte kapalı halka çıksın) */
function cap(m) {
  const E = new Map(); const key = (a, b) => a + ',' + b;
  for (let t = 0; t < m.i.length; t += 3) for (let e = 0; e < 3; e++) { const a = m.i[t + e], b = m.i[t + (e + 1) % 3]; E.set(key(a, b), b); }
  const nxt = new Map(); for (const [k, b] of E) { const a = +k.split(',')[0]; if (!E.has(key(b, a))) nxt.set(a, b); }
  const v = m.v.slice(), i = m.i.slice(), used = new Set(); let loops = 0;
  for (const s of nxt.keys()) {
    if (used.has(s)) continue; const L = []; let c = s;
    while (c !== undefined && !used.has(c)) { used.add(c); L.push(c); c = nxt.get(c); }
    if (L.length < 3 || c !== s) continue;
    const cx = [0, 0, 0]; for (const q of L) for (let a = 0; a < 3; a++) cx[a] += v[q * 3 + a] / L.length;
    const ci = v.length / 3; v.push(...cx);
    for (let j = 0; j < L.length; j++) i.push(L[(j + 1) % L.length], L[j], ci);
    loops++;
  }
  return { v, i, loops };
}
/* köşe kümelemesi: hücre büyüklüğü hedef üçgen sayısına göre ikili aramayla seçilir */
function cluster(m, cell) {
  const map = new Map(), sum = [], cnt = [], rep = new Int32Array(m.v.length / 3);
  for (let q = 0; q < m.v.length / 3; q++) { const k = Math.floor(m.v[q * 3] / cell) + ',' + Math.floor(m.v[q * 3 + 1] / cell) + ',' + Math.floor(m.v[q * 3 + 2] / cell); let r = map.get(k); if (r === undefined) { r = cnt.length; map.set(k, r); sum.push(0, 0, 0); cnt.push(0); } rep[q] = r; cnt[r]++; for (let a = 0; a < 3; a++) sum[r * 3 + a] += m.v[q * 3 + a]; }
  const v = sum.map((s, j) => s / cnt[Math.floor(j / 3)]), i = [], seen = new Set();
  for (let t = 0; t < m.i.length; t += 3) { const a = rep[m.i[t]], b = rep[m.i[t + 1]], c = rep[m.i[t + 2]]; if (a === b || b === c || a === c) continue; const k = [a, b, c].sort((x, y) => x - y).join(); if (seen.has(k)) continue; seen.add(k); i.push(a, b, c); }
  return compact({ v, i });
}
function simplify(m, tgt) { if (m.i.length / 3 <= tgt) return m; let lo = 0.2, hi = 40, best = m; for (let it = 0; it < 14; it++) { const c = (lo + hi) / 2, r = cluster(m, c); if (r.i.length / 3 > tgt) lo = c; else { hi = c; best = r; } } return best; }

/* ---------- benzerlik ICP (BP3D 4.0 → ana paket) ---------- */
function ap(T, x, y, z) { const { s, R, t } = T; return [s * (R[0][0] * x + R[0][1] * y + R[0][2] * z) + t[0], s * (R[1][0] * x + R[1][1] * y + R[1][2] * z) + t[1], s * (R[2][0] * x + R[2][1] * y + R[2][2] * z) + t[2]]; }
function grid(p, cell = 6) { const g = new Map(); for (let i = 0; i < p.length; i += 3) { const k = Math.floor(p[i] / cell) + ',' + Math.floor(p[i + 1] / cell) + ',' + Math.floor(p[i + 2] / cell); let a = g.get(k); if (!a) g.set(k, a = []); a.push(i); } return { g, cell, p }; }
function nn(G, x, y, z, R = 5) { const { g, cell, p } = G, cx = Math.floor(x / cell), cy = Math.floor(y / cell), cz = Math.floor(z / cell); let best = -1, bd = 1e18; for (let r = 0; r <= R; r++) { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) { if (Math.max(Math.abs(i), Math.abs(j), Math.abs(k)) !== r) continue; const a = g.get((cx + i) + ',' + (cy + j) + ',' + (cz + k)); if (a) for (const q of a) { const d = (p[q] - x) ** 2 + (p[q + 1] - y) ** 2 + (p[q + 2] - z) ** 2; if (d < bd) { bd = d; best = q; } } } if (best >= 0 && Math.sqrt(bd) < r * cell) break; } return [best, Math.sqrt(bd)]; }
function svdRot(C) {
  const A = [0, 1, 2].map(i => [0, 1, 2].map(j => C[0][i] * C[0][j] + C[1][i] * C[1][j] + C[2][i] * C[2][j])); let V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let it = 0; it < 60; it++) for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) { if (Math.abs(A[p][q]) < 1e-14) continue; const th = 0.5 * Math.atan2(2 * A[p][q], A[q][q] - A[p][p]), c = Math.cos(th), s = Math.sin(th); for (let k = 0; k < 3; k++) { const x = A[k][p], y = A[k][q]; A[k][p] = c * x - s * y; A[k][q] = s * x + c * y; } for (let k = 0; k < 3; k++) { const x = A[p][k], y = A[q][k]; A[p][k] = c * x - s * y; A[q][k] = s * x + c * y; } for (let k = 0; k < 3; k++) { const x = V[k][p], y = V[k][q]; V[k][p] = c * x - s * y; V[k][q] = s * x + c * y; } }
  const S = [0, 1, 2].map(i => Math.sqrt(Math.max(A[i][i], 0))), U = [0, 1, 2].map(i => [0, 1, 2].map(j => S[j] > 1e-9 ? (C[i][0] * V[0][j] + C[i][1] * V[1][j] + C[i][2] * V[2][j]) / S[j] : 0));
  return { U, S, V };
}
const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
function umeyama(P, Q) { const n = P.length, mp = [0, 0, 0], mq = [0, 0, 0]; for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) { mp[a] += P[i][a] / n; mq[a] += Q[i][a] / n; } const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; let vp = 0; for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) { vp += (P[i][a] - mp[a]) ** 2 / n; for (let b = 0; b < 3; b++) C[a][b] += (Q[i][a] - mq[a]) * (P[i][b] - mp[b]) / n; } const { U, S, V } = svdRot(C), D = [1, 1, det(U) * det(V) < 0 ? -1 : 1]; const R = [0, 1, 2].map(i => [0, 1, 2].map(j => U[i][0] * D[0] * V[j][0] + U[i][1] * D[1] * V[j][1] + U[i][2] * D[2] * V[j][2])); const s = (S[0] * D[0] + S[1] * D[1] + S[2] * D[2]) / vp; return { s, R, t: [0, 1, 2].map(a => mq[a] - s * (R[a][0] * mp[0] + R[a][1] * mp[1] + R[a][2] * mp[2])) }; }
function icp(pairs, T0, iters = 40) { let T = T0 || { s: 1, R: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], t: [0, 0, 0] }, err = 0; const G = pairs.map(p => grid(p.dst)); for (let it = 0; it < iters; it++) { const P = [], Q = [], D = []; pairs.forEach((p, pi) => { const st = Math.max(3, Math.floor(p.src.length / 3 / 1500) * 3); for (let i = 0; i < p.src.length; i += st) { const x = ap(T, p.src[i], p.src[i + 1], p.src[i + 2]), [j, d] = nn(G[pi], ...x, 6); if (j < 0) continue; P.push([p.src[i], p.src[i + 1], p.src[i + 2]]); Q.push([p.dst[j], p.dst[j + 1], p.dst[j + 2]]); D.push(d); } }); const o = D.map((d, i) => [d, i]).sort((a, b) => a[0] - b[0]).slice(0, Math.floor(D.length * 0.8)).map(x => x[1]); err = o.reduce((s, i) => s + D[i], 0) / o.length; T = umeyama(o.map(i => P[i]), o.map(i => Q[i])); } return { T, err }; }

/* ---------- ana paketi oku (BP3D mm) ---------- */
function readPkg(name) {
  const J = JSON.parse(fs.readFileSync(path.join(ANAT, name + '.json'))), buf = fs.readFileSync(path.join(ANAT, name + '.bin')), ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), P = {};
  for (const p of J.parts) { const q = new Int16Array(ab, p.vo, p.vc * 3), v = new Float32Array(p.vc * 3); for (let k = 0; k < p.vc; k++) { const X = J.lo[0] + ((q[k * 3] + 32767) / 65534) * J.span[0], Y = J.lo[1] + ((q[k * 3 + 1] + 32767) / 65534) * J.span[1], Z = J.lo[2] + ((q[k * 3 + 2] + 32767) / 65534) * J.span[2]; v[k * 3] = J.c[0] + X * 1000; v[k * 3 + 1] = J.c[1] - Z * 1000; v[k * 3 + 2] = J.c[2] + Y * 1000; } P[p.id] = { ...p, v, i: Array.from(p.i32 ? new Uint32Array(ab, p.io, p.ic) : new Uint16Array(ab, p.io, p.ic)) }; }
  const [cx, cy, cz] = J.c; const box = { x: [cx + J.lo[0] * 1000, cx + (J.lo[0] + J.span[0]) * 1000], y: [cy - (J.lo[2] + J.span[2]) * 1000, cy - J.lo[2] * 1000], z: [cz + J.lo[1] * 1000, cz + (J.lo[1] + J.span[1]) * 1000] };
  return { J, P, box };
}

/* ---------- şematik yol yardımcıları (BP3D mm) ---------- */
/* iki ağ arasındaki aralığın ortası: z düzeyinde, ipucu noktaya en yakın A ve B yüzey noktalarının orta noktası */
function surfAt(m, z, tol = 5) { const r = []; for (let k = 0; k < m.v.length; k += 3) if (Math.abs(m.v[k + 2] - z) < tol) r.push([m.v[k], m.v[k + 1], m.v[k + 2]]); return r; }
function nearest(pts, h) { let b = null, bd = 1e18; for (const p of pts) { const d = (p[0] - h[0]) ** 2 + (p[1] - h[1]) ** 2; if (d < bd) { bd = d; b = p; } } return b; }
function between(A, B, z, hint) { const a = nearest(surfAt(A, z), hint), b = nearest(surfAt(B, z), hint); if (!a || !b) throw new Error('between: yüzey yok z=' + z); const a2 = nearest(surfAt(A, z), b), b2 = nearest(surfAt(B, z), a2); return [(a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2, z]; }

/* fasya tabakası: verilen kasların dışa (dir yönüne) bakan yüzeyi, normal boyunca off mm dışarı (Sln, 26 Ara 2026: "Fasyaları da 3Banatomiye ekle") */
function sheet(ms, dir, off = 1.2, minDot = 0.3, keep) {
  const v = [], i = [];
  for (const m of ms) {
    const n = new Float32Array(m.v.length);
    for (let t = 0; t < m.i.length; t += 3) { const a = m.i[t] * 3, b = m.i[t + 1] * 3, c = m.i[t + 2] * 3; const u = [0, 1, 2].map(q => m.v[b + q] - m.v[a + q]), w = [0, 1, 2].map(q => m.v[c + q] - m.v[a + q]); const N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const q of [a, b, c]) for (let k = 0; k < 3; k++) n[q + k] += N[k]; }
    const base = v.length / 3, map = new Map();
    for (let t = 0; t < m.i.length; t += 3) {
      const a = m.i[t] * 3, b = m.i[t + 1] * 3, c = m.i[t + 2] * 3; const u = [0, 1, 2].map(q => m.v[b + q] - m.v[a + q]), w = [0, 1, 2].map(q => m.v[c + q] - m.v[a + q]); const N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const L = Math.hypot(...N) || 1;
      if ((N[0] * dir[0] + N[1] * dir[1] + N[2] * dir[2]) / L < minDot) continue;
      if (keep && !keep((m.v[a] + m.v[b] + m.v[c]) / 3, (m.v[a + 1] + m.v[b + 1] + m.v[c + 1]) / 3, (m.v[a + 2] + m.v[b + 2] + m.v[c + 2]) / 3)) continue;
      for (const q of [a, b, c]) { let r = map.get(q); if (r === undefined) { const l = Math.hypot(n[q], n[q + 1], n[q + 2]) || 1; r = v.length / 3; map.set(q, r); v.push(m.v[q] + n[q] / l * off, m.v[q + 1] + n[q + 1] / l * off, m.v[q + 2] + n[q + 2] / l * off); } i.push(r); }
    }
  }
  return { v, i };
}
/* (x, z) çevresinde en öndeki (en küçük y) yapı noktası */
function frontY(ms, x, z, r = 6) { let y = 1e9; for (const m of ms) for (let k = 0; k < m.v.length; k += 3) if (Math.abs(m.v[k] - x) < r && Math.abs(m.v[k + 2] - z) < r) y = Math.min(y, m.v[k + 1]); return y; }

/* ---------- bölge tanımları ---------- */
/* add: [kimlik, FMA, grup, hedef üçgen, [tr, en], atlas bilgi anahtarı]
   reg: ICP için [ana paket parça kimliği, FMA] (ortak kemikler)
   info: ana paket parçası → atlas bilgi anahtarı
   paths(M): şematik sinir/damar yolları; M ana paket + eklenen ağlar (BP3D mm) */
/* omuz kasları (Sln 26 Ara 2026: "Ve omuz kasları eksik kalıyor. Üst bloklarda tüm omuz kasları yerinde olsun"): BP3D 4.0 sağ omuz kasları; kimlikler paketlerdeki karşılıklarıyla aynı, böylece var olan parça kutusunda yeniden çizilmez.
   7. alan: o yapı başka kimlikle duran paketler (gog: serratus 'sa', pektoraller pmi/pmc/pms). Bu ekler 3B'de görünür, kesite ve LA hesabına girmez (ns3). */
const SHD = [
  ['dcl', 'FMA34680', 'sm', 900, ['Deltoid (klaviküler parça)', 'Deltoid (clavicular part)'], 'ARM.del'],
  ['dac', 'FMA34682', 'sm', 900, ['Deltoid (akromiyal parça)', 'Deltoid (acromial part)'], 'ARM.del'],
  ['dsp', 'FMA34684', 'sm', 900, ['Deltoid (spinal parça)', 'Deltoid (spinal part)'], 'ARM.del'],
  ['trd', 'FMA33586', 'sm', 900, ['Trapez (üst lifler)', 'Trapezius (descending part)'], 'GOV.trap'],
  ['trt', 'FMA33584', 'sm', 900, ['Trapez (orta lifler)', 'Trapezius (transverse part)'], 'GOV.trap'],
  ['trp', 'FMA33581', 'sm', 900, ['Trapez (alt lifler)', 'Trapezius (ascending part)'], 'GOV.trap'],
  ['rhm', 'FMA13381', 'dm', 800, ['Rhomboid majör', 'Rhomboid major'], 'GOV.rhom'],
  ['rhn', 'FMA13383', 'dm', 600, ['Rhomboid minör', 'Rhomboid minor'], 'GOV.rhom'],
  ['lev', 'FMA32540', 'dm', 700, ['Levator skapula', 'Levator scapulae'], 'SHD.lev'],
  ['lat', 'FMA13358', 'sm', 1100, ['Latissimus dorsi', 'Latissimus dorsi'], 'GOV.ld'],
  ['sra', 'FMA13398', 'dm', 1100, ['Serratus anterior', 'Serratus anterior'], 'GOV.sa', ['gog']],
  ['sub', 'FMA13414', 'dm', 900, ['Subskapularis', 'Subscapularis'], 'PLX.sub'],
  ['ssp', 'FMA32544', 'dm', 800, ['Supraspinatus', 'Supraspinatus'], 'SHD.ssp'],
  ['isp', 'FMA32547', 'dm', 900, ['İnfraspinatus', 'Infraspinatus'], 'SHD.isp'],
  ['tma', 'FMA32551', 'dm', 700, ['Teres majör', 'Teres major'], 'SHD.tma'],
  ['tmi', 'FMA32553', 'dm', 600, ['Teres minör', 'Teres minor'], 'SHD.tmi'],
  ['pmin', 'FMA13375', 'dm', 700, ['Pektoralis minör', 'Pectoralis minor'], 'PLX.pmi', ['gog']],
  ['pmk', 'FMA34690', 'sm', 800, ['Pektoralis majör (klavikuler parça)', 'Pectoralis major (clavicular part)'], 'PLX.pma', ['gog']],
  ['pmj', 'FMA79979', 'sm', 1000, ['Pektoralis majör', 'Pectoralis major'], 'PLX.pma', ['gog']],
  ['cbm', 'FMA37665', 'dm', 600, ['Korakobrakiyal kas', 'Coracobrachialis'], 'ARM.cb']
];
/* üst ekstremite bloklarında birlikte yüklenen paketler: omuz ekleri yalnız bunlardaki aynı yapıya göre kırpılır (esp/pvb'deki rhomboid burada yüklenmez) */
const UPK = ['ust', 'omz', 'isb', 'kol', 'gog', 'boy', 'onk'];
/* tam omuz ve kol kasları (Sln 26 Ara 2026: "Kaslar tam değil"): paket kutularında yarım kalan kaslar yerine BP3D 4.0'ın bütün kası; 3B'de bunlar çizilir, paketlerin kırpılmış parçaları yalnız kesitte kalır (x.tam). */
const TAM = SHD.map(a => a.slice(0, 6)).concat([
  ['bks', 'FMA37684', 'sm', 700, ['Biseps brakii (kısa baş)', 'Biceps brachii (short head)'], 'ARM.bic'],
  ['bkl', 'FMA37686', 'sm', 700, ['Biseps brakii (uzun baş)', 'Biceps brachii (long head)'], 'ARM.bic'],
  ['trl', 'FMA37699', 'sm', 800, ['Triseps brakii (uzun baş)', 'Triceps brachii (long head)'], 'ARM.tri'],
  ['trm', 'FMA37695', 'dm', 700, ['Triseps brakii (medial baş)', 'Triceps brachii (medial head)'], 'ARM.tri'],
  ['tlh', 'FMA37697', 'sm', 800, ['Triseps brakii (lateral baş)', 'Triceps brachii (lateral head)'], 'ARM.tri'],
  ['brl', 'FMA37668', 'dm', 700, ['Brakialis', 'Brachialis'], 'ARM.brl']
]);
/* aynı kasın paketlerde başka kimlikle duran kırpılmış parçaları da 3B'de gizlenir (omz 'trs' medial, kol 'trs' lateral triseps başıdır; göğüs paketinde pektoraller ve serratus) */
const TAM_HIDE = ['trs', 'pmi', 'pmc', 'pms', 'pma', 'sra', 'sa_serr'];
/* alt ekstremite tam kasları (grup 2: diz, popliteal, subgluteal, ayak bileği; yarım kas kalmasın) */
const LEGT = {
  rf: ['FMA38928', 'sm', 800, ['Rektus femoris', 'Rectus femoris'], 'LEG.rf'], vl: ['FMA38930', 'sm', 900, ['Vastus lateralis', 'Vastus lateralis'], 'LEG.vl'],
  vi: ['FMA38934', 'dm', 800, ['Vastus intermedius', 'Vastus intermedius'], 'LEG.vi'], vm: ['FMA38932', 'sm', 900, ['Vastus medialis', 'Vastus medialis'], 'LEG.vm'],
  srt: ['FMA22354', 'sm', 800, ['Sartorius', 'Sartorius'], 'LEG.sar'], gr: ['FMA43883', 'sm', 700, ['Grasilis', 'Gracilis'], 'LEG.gr'],
  al: ['FMA22456', 'sm', 700, ['Adduktör longus', 'Adductor longus'], 'LEG.al'], am: ['FMA22459', 'dm', 900, ['Adduktör magnus', 'Adductor magnus'], 'LEG.am'],
  st: ['FMA22358', 'sm', 800, ['Semitendinozus', 'Semitendinosus'], 'LEG.st'], smb: ['FMA22448', 'dm', 800, ['Semimembranozus', 'Semimembranosus'], 'LEG.smb'],
  bfl: ['FMA45888', 'sm', 800, ['Biseps femoris uzun başı', 'Biceps femoris long head'], 'LEG.bf'], bfs: ['FMA45891', 'dm', 700, ['Biseps femoris kısa başı', 'Biceps femoris short head'], 'LEG.bf'],
  gm: ['FMA45957', 'sm', 800, ['Gastroknemius medial başı', 'Gastrocnemius medial head'], 'LEG.gasm'], gl: ['FMA45960', 'sm', 800, ['Gastroknemius lateral başı', 'Gastrocnemius lateral head'], 'LEG.gasl'],
  sol: ['FMA22558', 'dm', 900, ['Soleus', 'Soleus'], 'LEG.sol'], pln: ['FMA22560', 'dm', 500, ['Plantaris', 'Plantaris'], 'LGX.pln'], plt: ['FMA22591', 'dm', 600, ['Popliteus', 'Popliteus'], 'LGX.plt'],
  ta: ['FMA22544', 'sm', 800, ['Tibialis anterior', 'Tibialis anterior'], 'LEG.ta'], edl: ['FMA22548', 'sm', 800, ['Ekstansör digitorum longus', 'Extensor digitorum longus'], 'LEG.edl'],
  ehl: ['FMA22546', 'dm', 600, ['Ekstansör hallusis longus', 'Extensor hallucis longus'], 'LGX.ehl'], flo: ['FMA22552', 'sm', 800, ['Fibularis longus', 'Fibularis longus'], 'LEG.per'],
  fbr: ['FMA22554', 'dm', 700, ['Fibularis brevis', 'Fibularis brevis'], 'LEG.per'], tp: ['FMA65018', 'dm', 700, ['Tibialis posterior', 'Tibialis posterior'], 'LEG.dp'],
  fdl: ['FMA65016', 'dm', 700, ['Fleksör digitorum longus', 'Flexor digitorum longus'], 'LEG.dp'], fhl: ['FMA65014', 'dm', 700, ['Fleksör hallusis longus', 'Flexor hallucis longus'], 'LEG.dp'],
  gmx: ['FMA22328', 'sm', 1000, ['Gluteus maksimus', 'Gluteus maximus'], 'HIP.gmax'], gmd: ['FMA22330', 'dm', 900, ['Gluteus medius', 'Gluteus medius'], 'HIP.gmed'],
  gmin: ['FMA22332', 'dm', 800, ['Gluteus minimus', 'Gluteus minimus'], 'HIP.gmin'], pir: ['FMA22340', 'dm', 600, ['Piriformis', 'Piriformis'], 'HIP.pir'],
  qf: ['FMA22338', 'dm', 600, ['Kuadratus femoris', 'Quadratus femoris'], 'HIP.qf'], oi: ['FMA22324', 'dm', 600, ['Obturator internus', 'Obturator internus'], 'LGX.oi'],
  oe: ['FMA22326', 'dm', 600, ['Obturator eksternus', 'Obturator externus'], 'LGX.oe'], tfl: ['FMA22425', 'sm', 600, ['Tensör fasya lata', 'Tensor fasciae latae'], 'HIP.tfl']
};
/* gövde kasları (grup 3: karın duvarı) bütün şekliyle */
Object.assign(LEGT, {
  eo: ['FMA13336', 'sm', 1400, ['Eksternal oblik kas', 'External oblique'], 'GOV.eo'], io: ['FMA13892', 'dm', 1200, ['İnternal oblik kas', 'Internal oblique'], 'GOV.io'],
  ta: ['FMA22344', 'dm', 1200, ['Transversus abdominis', 'Transversus abdominis'], 'GOV.ta'], ra: ['FMA13377', 'sm', 1000, ['Rektus abdominis', 'Rectus abdominis'], 'GOV.ra'],
  pyr: ['FMA22346', 'sm', 300, ['Piramidalis', 'Pyramidalis'], 'GOV.ra'], ql: ['FMA22348', 'dm', 900, ['Kuadratus lumborum', 'Quadratus lumborum'], 'GOV.ql'],
  lat: ['FMA13358', 'sm', 1400, ['Latissimus dorsi', 'Latissimus dorsi'], 'GOV.ld'], pso: ['FMA22342', 'dm', 1000, ['Psoas majör', 'Psoas major'], 'HIP.ip'],
  ili: ['FMA22322', 'dm', 900, ['İliakus', 'Iliacus'], 'HIP.ip'], ilc: ['FMA22740', 'dm', 900, ['İliokostalis lumborum', 'Iliocostalis lumborum'], 'GOV.esm'],
  lng: ['FMA22751', 'dm', 1000, ['Longissimus torasis', 'Longissimus thoracis'], 'GOV.esm'], mf: ['FMA22878', 'dm', 900, ['Multifidus', 'Multifidus'], 'GOV.esm'],
  spi: ['FMA13405', 'dm', 500, ['Serratus posterior inferior', 'Serratus posterior inferior'], 'GOV.esm'],
  pec: ['FMA22450', 'dm', 700, ['Pektineus', 'Pectineus'], 'LEG.pe'], abv: ['FMA22452', 'dm', 800, ['Adduktör brevis', 'Adductor brevis'], 'LEG.abv'],
  gmed: ['FMA22330', 'sm', 900, ['Gluteus medius', 'Gluteus medius'], 'HIP.gmed']
});
function oldPart(name, id, J) {
  const dir = process.env.OLD_EK || '/tmp/old-ek', jp = path.join(dir, name + '-ek.json');
  if (!fs.existsSync(jp)) return null;
  const O = JSON.parse(fs.readFileSync(jp)), b = fs.readFileSync(path.join(dir, name + '-ek.bin')), p = O.parts.find(q => q.id === id && !q.ns3);
  if (!p) return null;
  const ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), q = new Int16Array(ab, p.vo, p.vc * 3), v = [];
  const [cx, cy, cz] = J.c;
  for (let k = 0; k < p.vc; k++) { const l = [0, 1, 2].map(j => O.lo[j] + ((q[k * 3 + j] + 32767) / 65534) * O.span[j]); v.push(l[0] * 1000 + cx, -l[2] * 1000 + cy, l[1] * 1000 + cz); }
  const ii = p.i32 ? new Uint32Array(ab, p.io, p.ic) : new Uint16Array(ab, p.io, p.ic);
  return { v, i: Array.from(ii) };
}
/* servikal pleksus (Sln 1 Oca 2027: "Yüz boyun ve omuzlar tüm kas ve sinirler ve arter ve venler dahil"): BP3D 4.0 bütün yapılar, yalnız 3B (kesit ve LA ana paketten) */
const BOYADD = [
  ['c1', 'FMA12519', 'bone', 1400, ['Atlas (C1)', 'Atlas (C1)'], 'NCK.c1'],
  ['c2', 'FMA12520', 'bone', 1600, ['Aksis (C2)', 'Axis (C2)'], 'NCK.c2'],
  ['man', 'FMA52748', 'bone', 2400, ['Mandibula', 'Mandible'], 'NCK.man'],
  ['hyo', 'FMA52749', 'bone', 600, ['Hyoid kemik', 'Hyoid bone'], 'NCK.hyo'],
  ['thc', 'FMA55099', 'bone', 900, ['Tiroid kıkırdak', 'Thyroid cartilage'], 'NCK.thc'],
  ['frn', 'FMA52734', 'bone', 2200, ['Frontal kemik', 'Frontal bone'], 'NCK.frn'],
  ['occ', 'FMA52735', 'bone', 2200, ['Oksipital kemik', 'Occipital bone'], 'NCK.occ'],
  ['sph', 'FMA52736', 'bone', 1800, ['Sfenoid kemik', 'Sphenoid bone'], 'NCK.sph'],
  ['parr', 'FMA52788', 'bone', 1400, ['Parietal kemik (sağ)', 'Right parietal bone'], 'NCK.parr'],
  ['parl', 'FMA52789', 'bone', 1400, ['Parietal kemik (sol)', 'Left parietal bone'], 'NCK.parl'],
  ['temr', 'FMA52738', 'bone', 2000, ['Temporal kemik (sağ; mastoid çıkıntı)', 'Right temporal bone (mastoid process)'], 'NCK.temr'],
  ['teml', 'FMA52739', 'bone', 1600, ['Temporal kemik (sol)', 'Left temporal bone'], 'NCK.teml'],
  ['zygr', 'FMA52892', 'bone', 700, ['Zigomatik kemik (sağ)', 'Right zygomatic bone'], 'NCK.zygr'],
  ['zygl', 'FMA52893', 'bone', 700, ['Zigomatik kemik (sol)', 'Left zygomatic bone'], 'NCK.zygl'],
  ['maxr', 'FMA53649', 'bone', 1500, ['Maksilla (sağ)', 'Right maxilla'], 'NCK.maxr'],
  ['maxl', 'FMA53650', 'bone', 1500, ['Maksilla (sol)', 'Left maxilla'], 'NCK.maxl'],
  ['nasr', 'FMA53647', 'bone', 200, ['Nazal kemik (sağ)', 'Right nasal bone'], 'NCK.nasr'],
  ['nasl', 'FMA53648', 'bone', 200, ['Nazal kemik (sol)', 'Left nasal bone'], 'NCK.nasl'],
  ['mnb', 'FMA7486', 'bone', 900, ['Manubrium sterni', 'Manubrium of sternum'], 'NCK.mnb'],
  ['clav', 'FMA13322', 'bone', 900, ['Klavikula', 'Clavicle'], 'PLX.clav'],
  ['scap', 'FMA13395', 'bone', 1800, ['Skapula', 'Scapula'], 'NCK.scap'],
  ['hum', 'FMA23130', 'bone', 1400, ['Humerus', 'Humerus'], 'ARM.hum'],
  ['frt', 'FMA46759', 'sm', 500, ['Frontal kas (m. frontalis)', 'Frontalis'], 'NCK.frt'],
  ['ocp', 'FMA46761', 'sm', 400, ['Oksipital kas (m. occipitalis)', 'Occipitalis'], 'NCK.ocp'],
  ['tpp', 'FMA46763', 'sm', 400, ['Temporoparietal kas', 'Temporoparietalis'], 'NCK.tpp'],
  ['ooo', 'FMA46782', 'sm', 500, ['Orbikülaris okuli (orbital parça)', 'Orbicularis oculi (orbital part)'], 'NCK.ooo'],
  ['oop', 'FMA46785', 'sm', 300, ['Orbikülaris okuli (palpebral parça)', 'Orbicularis oculi (palpebral part)'], 'NCK.oop'],
  ['crg', 'FMA46796', 'sm', 200, ['Korrugator supersili', 'Corrugator supercilii'], 'NCK.crg'],
  ['prc', 'FMA55610', 'sm', 200, ['Proserus', 'Procerus'], 'NCK.prc'],
  ['nsl', 'FMA55606', 'sm', 300, ['Nazalis', 'Nasalis'], 'NCK.nsl'],
  ['lla', 'FMA46803', 'sm', 300, ['Levator labii superioris alaeque nasi', 'Levator labii superioris alaeque nasi'], 'NCK.lla'],
  ['lls', 'FMA46806', 'sm', 300, ['Levator labii superioris', 'Levator labii superioris'], 'NCK.lls'],
  ['zma', 'FMA46812', 'sm', 300, ['Zigomatikus majör', 'Zygomaticus major'], 'NCK.zma'],
  ['zmi', 'FMA46814', 'sm', 250, ['Zigomatikus minör', 'Zygomaticus minor'], 'NCK.zmi'],
  ['lao', 'FMA46823', 'sm', 250, ['Levator anguli oris', 'Levator anguli oris'], 'NCK.lao'],
  ['rsr', 'FMA46839', 'sm', 250, ['Risorius', 'Risorius'], 'NCK.rsr'],
  ['bcc', 'FMA46835', 'sm', 500, ['Bukkinator', 'Buccinator'], 'NCK.bcc'],
  ['oor', 'FMA46841', 'sm', 700, ['Orbikülaris oris', 'Orbicularis oris'], 'NCK.oor'],
  ['dao', 'FMA46829', 'sm', 250, ['Depressor anguli oris', 'Depressor anguli oris'], 'NCK.dao'],
  ['dli', 'FMA46817', 'sm', 250, ['Depressor labii inferioris', 'Depressor labii inferioris'], 'NCK.dli'],
  ['mnt', 'FMA46826', 'sm', 250, ['Mentalis', 'Mentalis'], 'NCK.mnt'],
  ['mss', 'FMA49001', 'sm', 700, ['Masseter (yüzeyel parça)', 'Masseter (superficial part)'], 'NCK.mss'],
  ['msd', 'FMA49004', 'dm', 500, ['Masseter (derin parça)', 'Masseter (deep part)'], 'NCK.msd'],
  ['tmp', 'FMA49007', 'sm', 900, ['Temporal kas (m. temporalis)', 'Temporalis'], 'NCK.tmp'],
  ['mpt', 'FMA49012', 'dm', 500, ['Medial pterigoid', 'Medial pterygoid'], 'NCK.mpt'],
  ['lpi', 'FMA49022', 'dm', 350, ['Lateral pterigoid (alt baş)', 'Lateral pterygoid (inferior head)'], 'NCK.lpi'],
  ['lps', 'FMA49024', 'dm', 300, ['Lateral pterigoid (üst baş)', 'Lateral pterygoid (superior head)'], 'NCK.lps'],
  ['pla', 'FMA45739', 'sm', 1200, ['Platisma', 'Platysma'], 'NCK.pla'],
  ['scm', 'FMA13408', 'sm', 1100, ['Sternokleidomastoid kas', 'Sternocleidomastoid'], 'PLX.scm'],
  ['dga', 'FMA46304', 'sm', 300, ['Digastrik kas (ön karın)', 'Digastric (anterior belly)'], 'NCK.dga'],
  ['dgp', 'FMA46306', 'dm', 400, ['Digastrik kas (arka karın)', 'Digastric (posterior belly)'], 'NCK.dgp'],
  ['sty', 'FMA45826', 'dm', 300, ['Stilohiyoid', 'Stylohyoid'], 'NCK.sty'],
  ['myl', 'FMA46321', 'sm', 500, ['Milohiyoid', 'Mylohyoid'], 'NCK.myl'],
  ['gnh', 'FMA46326', 'dm', 300, ['Geniohiyoid', 'Geniohyoid'], 'NCK.gnh'],
  ['sth', 'FMA13346', 'sm', 400, ['Sternohiyoid', 'Sternohyoid'], 'NCK.sth'],
  ['omo', 'FMA13348', 'sm', 450, ['Omohiyoid', 'Omohyoid'], 'PLX.omo'],
  ['stt', 'FMA13350', 'dm', 400, ['Sternotiroid', 'Sternothyroid'], 'NCK.stt'],
  ['thh', 'FMA13352', 'dm', 250, ['Tirohiyoid', 'Thyrohyoid'], 'NCK.thh'],
  ['asc', 'FMA13392', 'dm', 700, ['Anterior skalen kas', 'Anterior scalene'], 'PLX.asm'],
  ['msc', 'FMA13390', 'dm', 800, ['Orta skalen kas', 'Middle scalene'], 'PLX.msm'],
  ['psc', 'FMA13388', 'dm', 700, ['Posterior skalen kas', 'Posterior scalene'], 'NCK.psc'],
  ['lcs', 'FMA46283', 'dm', 350, ['Longus colli (üst oblik parça)', 'Longus colli (superior oblique part)'], 'NCK.lcs'],
  ['lcv', 'FMA46285', 'dm', 450, ['Longus colli (dikey ara parça)', 'Longus colli (vertical intermediate part)'], 'NCK.lcv'],
  ['lci', 'FMA46287', 'dm', 350, ['Longus colli (alt oblik parça)', 'Longus colli (inferior oblique part)'], 'NCK.lci'],
  ['lca', 'FMA46309', 'dm', 600, ['Longus kapitis', 'Longus capitis'], 'NCK.lca'],
  ['rca', 'FMA46313', 'dm', 200, ['Rektus kapitis anterior', 'Rectus capitis anterior'], 'NCK.rca'],
  ['rcl', 'FMA46317', 'dm', 200, ['Rektus kapitis lateralis', 'Rectus capitis lateralis'], 'NCK.rcl'],
  ['lev', 'FMA32540', 'dm', 700, ['Levator skapula', 'Levator scapulae'], 'SHD.lev'],
  ['spc', 'FMA22728', 'dm', 700, ['Splenius kapitis', 'Splenius capitis'], 'NCK.spc'],
  ['spv', 'FMA22726', 'dm', 600, ['Splenius servisis', 'Splenius cervicis'], 'NCK.spv'],
  ['ssc', 'FMA22876', 'dm', 700, ['Semispinalis kapitis', 'Semispinalis capitis'], 'NCK.ssc'],
  ['ssv', 'FMA22874', 'dm', 600, ['Semispinalis servisis', 'Semispinalis cervicis'], 'NCK.ssv'],
  ['lgc', 'FMA22754', 'dm', 500, ['Longissimus kapitis', 'Longissimus capitis'], 'NCK.lgc'],
  ['rpm', 'FMA32530', 'dm', 250, ['Rektus kapitis posterior majör', 'Rectus capitis posterior major'], 'NCK.rpm'],
  ['rpn', 'FMA32532', 'dm', 200, ['Rektus kapitis posterior minör', 'Rectus capitis posterior minor'], 'NCK.rpn'],
  ['ocs', 'FMA32534', 'dm', 250, ['Obliquus kapitis superior', 'Obliquus capitis superior'], 'NCK.ocs'],
  ['oci', 'FMA32536', 'dm', 250, ['Obliquus kapitis inferior', 'Obliquus capitis inferior'], 'NCK.oci'],
  ['trd', 'FMA33586', 'sm', 900, ['Trapez (desendan parça)', 'Trapezius (descending part)'], 'GOV.trap'],
  ['trt', 'FMA33584', 'sm', 800, ['Trapez (transvers parça)', 'Trapezius (transverse part)'], 'GOV.trap'],
  ['trp', 'FMA33581', 'sm', 700, ['Trapez (asendan parça)', 'Trapezius (ascending part)'], 'GOV.trap'],
  ['rhm', 'FMA13381', 'dm', 600, ['Rhomboid majör', 'Rhomboid major'], 'GOV.rhom'],
  ['rhn', 'FMA13383', 'dm', 400, ['Rhomboid minör', 'Rhomboid minor'], 'GOV.rhom'],
  ['dcl', 'FMA34680', 'sm', 700, ['Deltoid (klaviküler parça)', 'Deltoid (clavicular part)'], 'ARM.del'],
  ['dac', 'FMA34682', 'sm', 700, ['Deltoid (akromiyal parça)', 'Deltoid (acromial part)'], 'ARM.del'],
  ['dsp', 'FMA34684', 'sm', 700, ['Deltoid (spinal parça)', 'Deltoid (spinal part)'], 'ARM.del'],
  ['ssp', 'FMA32544', 'dm', 600, ['Supraspinatus', 'Supraspinatus'], 'SHD.ssp'],
  ['isp', 'FMA32547', 'dm', 700, ['İnfraspinatus', 'Infraspinatus'], 'SHD.isp'],
  ['tmi', 'FMA32553', 'dm', 400, ['Teres minör', 'Teres minor'], 'SHD.tmi'],
  ['tma', 'FMA32551', 'dm', 500, ['Teres majör', 'Teres major'], 'SHD.tma'],
  ['sub', 'FMA13414', 'dm', 700, ['Subskapularis', 'Subscapularis'], 'PLX.sub'],
  ['scl', 'FMA13412', 'dm', 300, ['Subklavius', 'Subclavius'], 'NCK.scl'],
  ['pmk', 'FMA34690', 'sm', 600, ['Pektoralis majör (klaviküler parça)', 'Pectoralis major (clavicular part)'], 'PLX.pma'],
  ['pmin', 'FMA13375', 'dm', 500, ['Pektoralis minör', 'Pectoralis minor'], 'PLX.pmi'],
  ['bct', 'FMA3932nsn', 'ves', 400, ['Brakiyosefalik trunkus', 'Brachiocephalic trunk'], 'NCK.bct'],
  ['scv', 'FMA4755', 'ves', 400, ['Subklavyen ven', 'Subclavian vein'], 'NCK.scv'],
  ['bcv', 'FMA4751', 'ves', 400, ['Brakiyosefalik ven (sağ)', 'Right brachiocephalic vein'], 'NCK.bcv']
];
import { boyunYollar } from './atlas-boyun-yol.mjs';
const BOYPATH = () => boyunYollar();
const LT = ids => ids.map(id => [id].concat(LEGT[id]));
const SHDREG = [['scap', 'FMA13395'], ['hum', 'FMA23130'], ['r1', 'FMA7857']];
/* her paketin fasya yaprakları (sheets) ve bantları (bands); W bütün kaslar, M ana paket + ek; ext(fma) BP3D kemiğini paket çerçevesine getirir */
const FLDEF = {
  kar({ M, W, ext }) {
    const g = id => W[id] || M[id], ver = ['l2', 'l3', 'l4'].map(k => M[k]), xm = vcen(merge(ver))[0], s = Math.sign(vcen(g('ql'))[0] - xm) || -1;
    const L3 = vcen(M.l3), L4 = vcen(M.l4), yc = L3[1] - 90, inn = (x, y) => nrm([xm - x, yc - y, 0]), out = (x, y) => nrm([x - xm, y - yc, 0]);
    const ES = [g('ilc'), g('lng'), g('mf')], ra = g('ra'), [raLo, raHi] = zr(ra), zU = (L3[2] + L4[2]) / 2, zA = zU - (zU - raLo) * 2 / 3;
    const L1 = ext('FMA13072'), L5 = ext('FMA13076'), hip = M.hip, [, hipHi] = zr(hip), r12 = M.r12, [r12Lo] = zr(r12);
    const asis = vmax(vpts(hip, q => q[2] > hipHi - 80), q => -q[1]), pt = vmax(vpts(hip, q => s * (q[0] - xm) > 12 && s * (q[0] - xm) < 38), q => -q[1] * 0.4 + q[2]);
    const ing = []; for (let k = 0; k <= 8; k++) { const t = k / 8; ing.push([asis[0] + (pt[0] - asis[0]) * t, asis[1] + (pt[1] - asis[1]) * t - 3 * Math.sin(Math.PI * t), asis[2] + (pt[2] - asis[2]) * t - 6 * Math.sin(Math.PI * t)]); }
    const tip5 = tpTip(L5, xm, s), crest = vmax(vpts(hip, q => q[2] > hipHi - 45), q => -Math.hypot(q[0] - tip5[0], q[1] - tip5[1], q[2] - tip5[2])), tip1 = tpTip(L1, xm, s);
    const rib = vmax(vpts(r12, q => Math.hypot(q[0] - tip1[0], q[1] - tip1[1], q[2] - tip1[2]) > 22), q => -Math.hypot(q[0] - tip1[0], q[1] - tip1[1], q[2] - tip1[2]));
    const nearLng = nearF(g('lng'), 14), pc = {}; [...Array(60)].forEach((_, j) => { const z = raHi - j * 10; const P = vpts(g('pso'), q => Math.abs(q[2] - z) < 5); if (P.length) pc[Math.round(z / 10)] = [P.reduce((a, q) => a + q[0], 0) / P.length, P.reduce((a, q) => a + q[1], 0) / P.length]; });
    const psC = (x, y, z) => { const c = pc[Math.round(z / 10)] || vcen(g('pso')); return nrm([x - c[0], y - c[1], 0]); };
    const arc = vpts(ra, q => Math.abs(q[2] - zA) < 4).filter(q => q[1] > vcen(ra)[1] - 4).sort((a, b) => a[0] - b[0]);
    const arcL = arc.length ? [0, 0.25, 0.5, 0.75, 1].map(t => arc[Math.round(t * (arc.length - 1))]) : [];
    return {
      sheets: [['tlfp', sheetF(ES, () => [0, 1, 0], 1.5, 0.35)], ['tlfm', sheetF([g('ql')], () => [0, 1, 0], 1.2, 0.35)], ['tlfa', sheetF([g('ql')], () => [0, -1, 0], 1.2, 0.35)],
        ['trf', sheetF([g('ta')], inn, 1.2, 0.3)], ['tapl', sheetF([g('ta')], out, 0.8, 0.3)], ['rka', sheetF([ra], () => [0, -1, 0], 1.2, 0.4)],
        ['scar', sheetF([g('eo')], out, 7, 0.4, (x, y, z) => z < zU && y < L3[1] - 50)], ['psf', sheetF([g('pso')], psC, 1, 0.15)],
        ['tlif', sheetF([g('mf')], () => nrm([s, 0.3, 0]), 1, 0.2, nearLng)]],
      bands: [['rafe', 2, edgeLine(g('ilc'), xm, s, r12Lo, hipHi, 8)], ['lsem', 1.4, edgeLine(ra, xm, s, raHi - 5, raLo + 5, 10)], ['lark', 1.4, arcL], ['ing', 2.2, ing],
        ['ilio', 2.6, [tip5, tip5.map((v, q) => (v + crest[q]) / 2), crest]], ['lumk', 2.2, [tip1, tip1.map((v, q) => (v + rib[q]) / 2), rib]],
        ['ssl', 2.4, [L1, M.l2, M.l3, M.l4, L5].map(m => spTip(m, xm)).filter(Boolean)]]
    };
  },
  tap({ M }) {
    const ver = ['l1', 'l2', 'l3'].map(k => M[k]), C = vcen(merge(ver)), xm = C[0], yc = C[1] - 90, inn = (x, y) => nrm([xm - x, yc - y, 0]), out = (x, y) => nrm([x - xm, y - yc, 0]);
    return { sheets: [['trf', sheetF([M.ta], inn, 1.2, 0.3)], ['tapl', sheetF([M.ta], out, 0.8, 0.3)], ['scar', sheetF([M.eo], out, 7, 0.4, (x, y, z) => y < C[1] - 50)]], bands: [] };
  },
  kos({ M }) {
    const R = ['r5', 'r6', 'r7', 'r8', 'r9', 'r10'].map(k => M[k]), C = vcen(merge(R)), xm = vcen(M.stn)[0], s = Math.sign(C[0] - xm) || -1;
    const inn = (x, y, z) => nrm([C[0] - x, C[1] - y, 0]), out = (x, y, z) => nrm([x - C[0], y - C[1], 0]), ra = merge([M.ra, M.rau].filter(Boolean)), [lo, hi] = zr(M.ra);
    return {
      sheets: [['rka', sheetF([M.ra, M.rau], () => [0, -1, 0], 1.2, 0.4)], ['rkp', sheetF([M.ra], () => [0, 1, 0], 1.2, 0.4)], ['trf', sheetF([M.ta], inn, 1.2, 0.3)],
        ['kpc', sheetF(['c5', 'c6', 'c7', 'c8', 'c9', 'c10'].map(k => M[k]), () => [0, 0, 1], 0.8, -2)], ['eic', sheetF([M.ei], out, 1.2, 0.3)]],
      bands: [['lsem', 1.4, edgeLine(ra, xm, s, hi - 5, lo + 5, 10)]]
    };
  },
  esp(a) { return FLDEF.pvb(a); },
  pvb({ M, ext, add }) {
    const V = ['t4', 't5', 't6', 't7'].map(k => M[k]), R = ['r4', 'r5', 'r6', 'r7'].map(k => M[k]), xm = vcen(merge(V))[0], Cr = vcen(merge(R)), s = Math.sign(Cr[0] - xm) || -1;
    const tips = V.map(m => tpTip(m, xm, s)), ES = [M.ilc, M.lng, M.spn], outR = (x, y, z) => nrm([x - Cr[0], y - Cr[1], 0]);
    const sctl = [], itl = [];
    for (let n = 1; n < 4; n++) { /* kosta n+4 boynu → üstteki vertebra (t n+3) transvers çıkıntısı */
      const t = tips[n], tu = tips[n - 1], rn = R[n];
      const p1 = vmax(vpts(rn, q => s * (q[0] - xm) < s * (t[0] - xm) - 3 && Math.hypot(q[0] - t[0], q[1] - t[1], q[2] - t[2]) < 30), q => q[2]);
      const p2 = vmax(vpts(V[n - 1], q => s * (q[0] - xm) > s * (tu[0] - xm) - 14), q => -q[2]);
      if (p1 && p2) sctl.push(merge([strip([p1, p2], [p1.map((v, q) => v + (q === 0 ? -s * 6 : 0)), p2.map((v, q) => v + (q === 0 ? -s * 6 : 0))])]));
      itl.push([tu, t]);
    }
    const ii = [], ei = [];
    for (let n = 0; n < 3; n++) {
      const d0 = s * (tips[n][0] - xm);
      const a = ribGap(R[n], R[n + 1], xm, s, d0 - 4, d0 + 45, q => -q[1], q => [q[0], q[1] - 2, q[2]]); if (a) ii.push(a);
      const b = ribGap(R[n], R[n + 1], xm, s, d0 + 25, d0 + 120, q => Math.hypot(q[0] - Cr[0], q[1] - Cr[1]), q => { const o = nrm([q[0] - Cr[0], q[1] - Cr[1], 0]); return [q[0] + o[0] * 2, q[1] + o[1] * 2, q[2]]; }); if (b) ei.push(b);
    }
    const sps = add && add.sps;
    const sheets = [['tlfp', sheetF(ES, () => [0, 1, 0], 1.5, 0.35)], ['esf', sheetF(ES, () => [0, -1, 0], 1.2, 0.35)], ['rhf', sheetF([M.rhm], () => [0, -1, 0], 1.2, 0.35)],
      ['sctl', merge(sctl)], ['iicm', merge(ii)], ['eic', merge(ei)]];
    if (M.pleura) sheets.push(['etf', sheetF([M.pleura], outR, 1, -2)]);
    if (sps) sheets.push(['spsf', sheetF([sps], () => [0, -1, 0], 1.2, 0.3)]);
    return { sheets, bands: itl.map((p, j) => ['itl' + (j ? j : ''), 1.4, [p[0], p[0].map((v, q) => (v + p[1][q]) / 2), p[1]]]) };
  },
  lom({ M }) {
    const V = ['l2', 'l3', 'l4', 'l5'].map(k => M[k]), xm = vcen(merge(V))[0], sac = M.sac, [, sHi] = zr(sac);
    const ssl = V.map(m => spTip(m, xm)).concat([vmax(vpts(sac, q => Math.abs(q[0] - xm) < 10 && q[2] > sHi - 45), q => q[1])]).filter(Boolean);
    const isl = [];
    for (let n = 0; n < 3; n++) {
      const a = V[n], b = V[n + 1], ya = vcen(a)[1] + 22, tA = spTip(a, xm), tB = spTip(b, xm), y1 = Math.min(tA[1], tB[1]) - 2, A = [], B = [];
      for (let y = ya; y <= y1; y += 3) { const pa = vpts(a, q => Math.abs(q[0] - xm) < 5 && Math.abs(q[1] - y) < 1.5), pb = vpts(b, q => Math.abs(q[0] - xm) < 5 && Math.abs(q[1] - y) < 1.5); if (!pa.length || !pb.length) continue; const za = Math.min(...pa.map(q => q[2])), zb = Math.max(...pb.map(q => q[2])); if (za - zb < 2) continue; A.push([xm, y, za]); B.push([xm, y, zb]); }
      if (A.length > 1) isl.push(strip(A, B));
    }
    return { sheets: [['isl', merge(isl)]], bands: [['ssl', 2.4, ssl]] };
  }
};

const REG = {
  diz: { reg: [['fem', 'FMA24474'], ['tib', 'FMA24477'], ['fib', 'FMA24480']], add: LT(['rf', 'vl', 'vi', 'vm', 'srt', 'gr', 'al', 'am', 'st', 'smb', 'bfl', 'bfs', 'gm', 'gl', 'sol', 'pln', 'plt', 'ta', 'edl', 'ehl', 'flo', 'fbr', 'tp', 'fdl', 'fhl']), tam: 1, ns3: 1, info: {} },
  aya: { reg: [['tib', 'FMA24477'], ['fib', 'FMA24480'], ['tal', 'FMA24482'], ['cal', 'FMA24497']], add: LT(['gm', 'gl', 'sol', 'pln', 'ta', 'edl', 'ehl', 'flo', 'fbr', 'tp', 'fdl', 'fhl']), tam: 1, ns3: 1, info: {} },
  glt: { reg: [['hip', 'FMA16586'], ['fem', 'FMA24474']], add: LT(['gmx', 'gmd', 'gmin', 'pir', 'qf', 'oi', 'oe', 'am', 'bfl', 'st', 'smb', 'tfl']), tam: 1, ns3: 1, info: {} },
  ust: { reg: SHDREG, add: TAM, tam: 1, ns3: 1, info: {} },
  omz: { reg: SHDREG, add: [], info: {}, init: 'ust' },
  isb: { reg: [['scap', 'FMA13395'], ['r1', 'FMA7857'], ['clav', 'FMA13322']], add: [], info: {}, init: 'ust' },
  kol: { reg: [['hum', 'FMA23130']], add: SHD, skipBase: 1, ns3: 1, blockOnly: UPK, info: {}, init: 'ust', useInit: 1 },
  acb: {
    reg: [['fem', 'FMA24474'], ['srt', 'FMA22354'], ['vm', 'FMA38932'], ['vl', 'FMA38930'], ['rf', 'FMA38928'], ['al', 'FMA22456'], ['am', 'FMA22459'], ['gr', 'FMA43883']], init: 'ing', tam: 1,
    add: LT(['srt', 'vm', 'vi', 'vl', 'rf', 'al', 'am', 'gr', 'abv']),
    paths(M) {
      /* obturator sinir uylukta: ön dal AL ile AB arasında, arka dal AB'nin arkasında AM önünde (atlas-limb oba/obp) */
      const ant = [778, 760, 742, 724, 706, 690, 672].map(z => between(M.al, M.abv, z, [-62, -100]));
      const post = [778, 760, 742, 724, 706, 690].map(z => between(M.abv, M.am, z, [-60, -70]));
      return {
        nerves: [['oba', 1.6, ['Obturator sinir (ön dal)', 'Obturator nerve (anterior division)'], 'LEG.oba', ant], ['obp', 1.5, ['Obturator sinir (arka dal)', 'Obturator nerve (posterior division)'], 'LEG.obp', post]],
        /* vastoadduktör membran: adduktör kanalın tavanı, sartoriusun derin yüzünde (Tubbs 2007; Andersen 2015) */
        fas: [['vam', ['Vastoadduktör membran (kanal tavanı)', 'Vastoadductor membrane (canal roof)'], 'LEG.vam', sheet([M.srt], [0.35, 1, 0], -1.2, 0.35, (x, y, z) => z > 470 && z < 700)]]
      };
    },
    info: { fem: 'LEG.fem', srt: 'LEG.sar', vm: 'LEG.vm', vi: 'LEG.vi', vl: 'LEG.vl', rf: 'LEG.rf', al: 'LEG.al', am: 'LEG.am', gr: 'LEG.gr', fa: 'LEG.fa', fv: 'LEG.fv', gsv: 'LEG.gsv', 'n:sn': 'LEG.saph', 'n:nvm': 'LEG.nvm', 'n:ifc': 'LEG.ifcn' } },
  /* servikal pleksus: yüz, boyun, omuz bütün yapılar (yalnız scp bloğunda yüklenir, sanal-prob.js EK_ONLY) */
  boy: { reg: [['c6', 'FMA12524'], ['c7', 'FMA12525'], ['r1', 'FMA7857']], add: BOYADD, tam: 1, ns3: 1, info: {},
    hide: ['sa', 'sm', 'sp', 'ccu'], paths: M => BOYPATH(M) },
  pel: { reg: [], add: [], info: {} },
  tap: { reg: [], add: [], info: {} },
  kos: { reg: [], add: [], info: {} },
  esp: { reg: [], add: [], info: {} },
  lom: { reg: [], add: [], info: {} },
  pvb: { reg: [['t4', 'FMA9248'], ['t5', 'FMA9922'], ['t6', 'FMA9945'], ['t7', 'FMA9968'], ['r4', 'FMA7957'], ['r5', 'FMA8066'], ['r6', 'FMA8175'], ['r7', 'FMA8229']], add: [], info: {},
    flAdd: [['sps', 'FMA13403', 'dm', 700, ['Serratus posterior superior', 'Serratus posterior superior'], 'GOV.esm']] },
  kar: { reg: [['hip', 'FMA16586'], ['l2', 'FMA13073'], ['l3', 'FMA13074'], ['l4', 'FMA13075'], ['r11', 'FMA8531'], ['r12', 'FMA8533']], add: LT(['eo', 'io', 'ta', 'ra', 'pyr', 'ql', 'lat', 'pso', 'ili', 'ilc', 'lng', 'mf', 'spi']), tam: 1, ns3: 1, info: { eo: 'GOV.eo', io: 'GOV.io', ta: 'GOV.ta', ra: 'GOV.ra', ql: 'GOV.ql', lat: 'GOV.ld', lng: 'GOV.esm', ilc: 'GOV.esm', pso: 'HIP.ip', ili: 'HIP.ip' } },
  ing: {
    reg: [['hip', 'FMA16586'], ['fem', 'FMA24474']], tam: 1, ktgt: { abv: 900, al: 900, oe: 700, gmin: 800, gmed: 900, vl: 900 }, /* grup 1 tam kas (Sln 27 Ara): ana pakette olan kaslar yalnız 3B, ek kaslar bütün */
    add: LT(['ili', 'pso', 'pec', 'srt', 'rf', 'tfl', 'abv', 'al', 'oe', 'gmin', 'gmed', 'vl']).map(a => a[5] === 'LGX.oe' ? a : a),
    info: { hip: 'HIP.ili', fem: 'LEG.fem', ili: 'HIP.ip', pso: 'HIP.ip', pec: 'LEG.pe', srt: 'LEG.sar', rf: 'LEG.rf', tfl: 'LEG.tfl', fa: 'LEG.fa', fv: 'LEG.fv', eia: null, eiv: null,
      'n:fn': 'LEG.fn', 'n:sap': 'LEG.saph', 'n:lfcn': 'LEG.lfcn', 'n:aon': 'HIP.aon', 'n:afn': 'HIP.fart' },
    paths(M) {
      /* obturator sinir: obturator kanaldan çıkar (foramenin üst-lateral köşesi), ön dal AL/pektineus ile AB arasında, arka dal AB ile AM arasında (Gray's; atlas-limb oba/obp) */
      const al = M.al, abv = M.abv, pec = M.pec;
      const top = [-58, -84, 792];
      const ant = [top].concat([[782, pec], [768, pec], [752, pec], [736, al], [718, al], [702, al]].map(([z, A]) => between(A, abv, z, [-62, -105])));
      const post = [top, [-60, -80, 784]].concat([772, 756, 740, 722, 704].map(z => { const b = nearest(surfAt(abv, z), [-62, -70]); return [b[0], b[1] + 3, z]; }));
      /* inguinal ligaman: SİAS → pubik tüberkül, damarların ve iliopsoasın önünden */
      const A = [-128, -138, 902], Pt = [-19, -138, 799], lig = [];
      for (let k = 0; k <= 8; k++) { const t = k / 8, x = A[0] + (Pt[0] - A[0]) * t, z = A[2] + (Pt[2] - A[2]) * t - 5 * Math.sin(Math.PI * t); const fy = frontY([M.fa, M.eia, M.fv, M.eiv, M.ili, M.pso], x, z); lig.push([x, Math.min(A[1] + (Pt[1] - A[1]) * t, fy - 3), z]); }
      return {
        fas: [['fil', ['Fasya iliaka', 'Fascia iliaca'], 'HIP.fil', sheet([M.ili, M.pso], [0, -1, 0], 1.2, 0.3, (x, y, z) => z < 965)]],
        ves: [['ilg', 'b', 2.2, ['İnguinal ligaman', 'Inguinal ligament'], 'HIP.ilg', lig]],
        nerves: [['oba', 1.8, ['Obturator sinir (ön dal)', 'Obturator nerve (anterior division)'], 'LEG.oba', ant], ['obp', 1.6, ['Obturator sinir (arka dal)', 'Obturator nerve (posterior division)'], 'LEG.obp', post]],
      };
    }
  }
};

/* ---------- fasya yaprakları ve ligaman bantları (Sln 27 Ara 2026: "Fasyaları karın ve dorsal grup bloklarında hepsini ayrı ayrı çiz"; kural 18) ----------
   mm çerçevesi: x sağ tarafta negatif (lateral), y negatif ön, z kraniyal. Yapraklar kas yüzeyinden ofsetle, bantlar kemik noktaları arasından üretilir. */
const vcen = m => { let s = [0, 0, 0], n = m.v.length / 3; for (let k = 0; k < m.v.length; k += 3) { s[0] += m.v[k]; s[1] += m.v[k + 1]; s[2] += m.v[k + 2]; } return s.map(q => q / n); };
const vpts = (m, f) => { const r = []; for (let k = 0; k < m.v.length; k += 3) { const p = [m.v[k], m.v[k + 1], m.v[k + 2]]; if (!f || f(p)) r.push(p); } return r; };
const vmax = (pts, f) => { let b = null, bv = -1e18; for (const p of pts) { const v = f(p); if (v > bv) { bv = v; b = p; } } return b; };
const zr = m => { let lo = 1e9, hi = -1e9; for (let k = 2; k < m.v.length; k += 3) { lo = Math.min(lo, m.v[k]); hi = Math.max(hi, m.v[k]); } return [lo, hi]; };
const nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function sheetF(ms, dirFn, off = 1.2, minDot = 0.3, keep) {
  const v = [], i = [];
  for (const m of ms.filter(Boolean)) {
    const n = new Float32Array(m.v.length);
    for (let t = 0; t < m.i.length; t += 3) { const a = m.i[t] * 3, b = m.i[t + 1] * 3, c = m.i[t + 2] * 3; const u = [0, 1, 2].map(q => m.v[b + q] - m.v[a + q]), w = [0, 1, 2].map(q => m.v[c + q] - m.v[a + q]); const N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const q of [a, b, c]) for (let r = 0; r < 3; r++) n[q + r] += N[r]; }
    const map = new Map();
    for (let t = 0; t < m.i.length; t += 3) {
      const a = m.i[t] * 3, b = m.i[t + 1] * 3, c = m.i[t + 2] * 3; const u = [0, 1, 2].map(q => m.v[b + q] - m.v[a + q]), w = [0, 1, 2].map(q => m.v[c + q] - m.v[a + q]); const N = nrm([u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]);
      const C = [0, 1, 2].map(q => (m.v[a + q] + m.v[b + q] + m.v[c + q]) / 3), D = dirFn(C[0], C[1], C[2]);
      if (N[0] * D[0] + N[1] * D[1] + N[2] * D[2] < minDot) continue;
      if (keep && !keep(C[0], C[1], C[2])) continue;
      for (const q of [a, b, c]) { let r = map.get(q); if (r === undefined) { const l = Math.hypot(n[q], n[q + 1], n[q + 2]) || 1; r = v.length / 3; map.set(q, r); v.push(m.v[q] + n[q] / l * off, m.v[q + 1] + n[q + 1] / l * off, m.v[q + 2] + n[q + 2] / l * off); } i.push(r); }
    }
  }
  return { v, i };
}
/* iki nokta dizisi arasında şerit (yaprak) */
function strip(A, B) { const v = [], i = []; const n = Math.min(A.length, B.length); for (let k = 0; k < n; k++) v.push(...A[k], ...B[k]); for (let k = 0; k < n - 1; k++) { const a = 2 * k; i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } return { v, i }; }
function merge(list) { const v = [], i = []; for (const m of list) { const o = v.length / 3; v.push(...m.v); for (const q of m.i) i.push(q + o); } return { v, i }; }
/* yakınlık süzgeci (10 mm ızgara) */
function nearF(m, d) { const H = new Map(), g = 10; for (let k = 0; k < m.v.length; k += 3) { const key = Math.floor(m.v[k] / g) + ',' + Math.floor(m.v[k + 1] / g) + ',' + Math.floor(m.v[k + 2] / g); if (!H.has(key)) H.set(key, []); H.get(key).push([m.v[k], m.v[k + 1], m.v[k + 2]]); }
  return (x, y, z) => { const r = Math.ceil(d / g), X = Math.floor(x / g), Y = Math.floor(y / g), Z = Math.floor(z / g); for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -r; c <= r; c++) { const L = H.get((X + a) + ',' + (Y + b) + ',' + (Z + c)); if (L) for (const p of L) if ((p[0] - x) ** 2 + (p[1] - y) ** 2 + (p[2] - z) ** 2 < d * d) return true; } return false; }; }
/* kenar çizgisi: her z diliminde en lateral nokta */
function edgeLine(m, xm, s, z0, z1, step = 8, f) { const out = []; for (let z = z0; z >= z1; z -= step) { const p = vmax(vpts(m, q => Math.abs(q[2] - z) < step / 2 && (!f || f(q))), q => s * (q[0] - xm)); if (p) out.push(p); } return out; }
const tpTip = (m, xm, s) => vmax(vpts(m), q => s * (q[0] - xm));
const spTip = (m, xm) => vmax(vpts(m, q => Math.abs(q[0] - xm) < 12), q => q[1]);
/* iki kosta arası şerit: lateral mesafe aralığında üst kostanın alt kenarı ile alt kostanın üst kenarı */
function ribGap(rA, rB, xm, s, d0, d1, pick, push) {
  const A = [], B = [];
  for (let d = d0; d <= d1; d += 4) {
    const a = vpts(rA, q => Math.abs(s * (q[0] - xm) - d) < 2.5), b = vpts(rB, q => Math.abs(s * (q[0] - xm) - d) < 2.5); if (!a.length || !b.length) continue;
    const az = Math.min(...a.map(q => q[2])), bz = Math.max(...b.map(q => q[2])); if (az - bz < 4) continue;
    const pa = vmax(a.filter(q => q[2] < az + 3), pick), pb = vmax(b.filter(q => q[2] > bz - 3), pick); A.push(push(pa)); B.push(push(pb));
  }
  return A.length > 1 ? strip(A, B) : null;
}

/* ---------- paketleme ----------
   Aynı yapı iki kez çizilmez: bir paketteki ek parça = 4.0 ağı ∩ paket kutusu − (o yapıyı ana paketinde taşıyan bütün
   paketlerin kutuları) − (o yapıyı ekinde taşıyan ve alfabede önce gelen paketlerin kutuları). Motor ek parçaları ayıklamadan ekler. */
const ALIAS = { asc: 'sa', msc: 'sm' }, BASE = {};
for (const f of fs.readdirSync(ANAT)) if (/^[a-z]+\.json$/.test(f)) { const n = f.slice(0, -5), J = JSON.parse(fs.readFileSync(path.join(ANAT, f))), [cx, cy, cz] = J.c; BASE[n] = { ids: new Set(J.parts.map(q => ALIAS[q.id] || q.id).concat(((J.x && J.x.nerves) || []).map(q => 'n:' + q[0]))), box: { x: [cx + J.lo[0] * 1000, cx + (J.lo[0] + J.span[0]) * 1000], y: [cy - (J.lo[2] + J.span[2]) * 1000, cy - J.lo[2] * 1000], z: [cz + J.lo[1] * 1000, cz + (J.lo[1] + J.span[1]) * 1000] } }; }
const TCACHE = {};
const inside = (b, x, y, z) => x >= b.x[0] && x <= b.x[1] && y >= b.y[0] && y <= b.y[1] && z >= b.z[0] && z <= b.z[1];
function blockers(name, id) { const r = [], only = REG[name].blockOnly; for (const q in BASE) if (q !== name && BASE[q].ids.has(id) && (!only || only.includes(q))) r.push(BASE[q].box); for (const q in REG) if (q < name && REG[q].add.some(a => a[0] === id)) r.push(BASE[q].box); const a = (REG[name].add.find(x => x[0] === id) || [])[6]; (a || []).forEach(q => { if (BASE[q] && q !== name) r.push(BASE[q].box); }); return r; }
const ORDER = PKGS.filter(n => !(REG[n] && REG[n].init)).concat(PKGS.filter(n => REG[n] && REG[n].init));
for (const name of ORDER) {
  const R = REG[name]; if (!R) throw new Error('bölge yok: ' + name);
  const { J, P, box } = readPkg(name), PAD = 6;
  const inBox = (x, y, z) => x >= box.x[0] - PAD && x <= box.x[1] + PAD && y >= box.y[0] - PAD && y <= box.y[1] + PAD && z >= box.z[0] - PAD && z <= box.z[1] + PAD;
  const inBox0 = (x, y, z) => x >= box.x[0] && x <= box.x[1] && y >= box.y[0] && y <= box.y[1] && z >= box.z[0] && z <= box.z[1];
  /* kayıt: ana paket kemikleri ↔ 4.0 kemikleri (kutu içindeki kısım) */
  const pairs = !R.add.length && !R.flAdd ? [] : R.reg.map(([pid, f]) => { const m = crop(readStl(f), inBox); return { src: Float32Array.from(m.v), dst: P[pid].v }; });
  /* uzun kemik (femur cismi) tek başına kayabilir: R.init komşu bölgenin dönüşümüyle başlar, ölçek ve yön ondan gelir, yalnız ince ayar yapılır */
  let { T, err } = pairs.length ? (R.init ? icp(pairs, TCACHE[R.init], 30) : icp(pairs)) : { T: null, err: 0 };
  if (R.init && T) console.log('  ICP adayı', err.toFixed(2), T.t.map(v => v.toFixed(1)).join(','), T.s.toFixed(3));
  if (R.init && T && (() => { const a = ap(T, ...J.c), b = ap(TCACHE[R.init], ...J.c); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); })() > 20) { T = TCACHE[R.init]; err = icp(pairs, T, 1).err; console.log('  ince ayar kaydı, komşu dönüşüm kullanıldı'); }
  if (R.useInit) { T = TCACHE[R.init]; err = icp(pairs, T, 1).err; console.log('  komşu dönüşüm doğrudan kullanıldı'); }
  if (T) TCACHE[name] = T;
  if (T) console.log(name, 'ICP kalan hata', err.toFixed(2), 'mm, öteleme', T.t.map(x => x.toFixed(1)).join(','), 'ölçek', T.s.toFixed(3));
  const M = {}; for (const id in P) M[id] = { v: P[id].v, i: P[id].i };
  const meshes = [], inf = {}, W = {};
  for (const [id, f, g, tgt, n, ak] of R.add) {
    if (P[id] && !R.tam) { if (R.skipBase) continue; throw new Error('ana pakette zaten var: ' + id); }
    const bl = blockers(name, id);
    const full = R.tam ? xf(readStl(f), T) : crop(xf(readStl(f), T), inBox); if (!(R.tam && P[id])) M[id] = full; W[id] = full; /* şematik yollar ana paketteki ağdan */ /* şematik yollar için bütün ağ */
    let m = R.tam ? full : crop(full, (x, y, z) => inBox0(x, y, z) && !bl.some(b => inside(b, x, y, z)));
    if (!m.i.length) { console.log('  ', id, 'başka paketlerde var, atlandı'); continue; }
    m = simplify(m, tgt); const c = cap(m); m = { v: c.v, i: c.i };
    if (R.tam && !R.ns3 && !P[id]) { /* ek kas: kesit için eski kırpılmış parça (3B'de gizli) + 3B için bütün parça; kesit ve LA değişmez */
      const k = oldPart(name, id, J); /* eski ek paketteki kırpılmış parça aynen: kesit birebir aynı kalır */
      if (k) meshes.push({ id, g, n, m: k, h3: 1 });
    }
    meshes.push({ id, g, n, m, b: R.tam && !R.ns3 ? 1 : 0 }); { const z = ak ? info(ak) : null; inf[id] = z ? (z.n ? z : Object.assign({ n }, z)) : { n }; } /* ana pakette olan bütün kas yalnız 3B (kesitte özgün parça kalır) */
    console.log('  ', id.padEnd(5), f, 'üçgen', m.i.length / 3, 'kapatılan halka', c.loops);
  }
  for (const id in R.info) if (R.info[id]) inf[id] = info(R.info[id]);
  if (process.env.BB) for (const id in M) { const v = M[id].v, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let k = 0; k < v.length; k++) { lo[k % 3] = Math.min(lo[k % 3], v[k]); hi[k % 3] = Math.max(hi[k % 3], v[k]); } console.log("BB", id, lo.map(Math.round).join(","), "→", hi.map(Math.round).join(",")); }
  const X = Object.assign({ nerves: [], ves: [], fas: [] }, R.paths ? R.paths(M) : {});
  for (const [id, n, ak, m0] of X.fas) { let m = compact(m0); m = simplify(m, 1500); meshes.push({ id, g: 'fas', n, m }); inf[id] = info(ak); console.log('  ', id.padEnd(5), 'fasya üçgen', m.i.length / 3); }
  if (FLDEF[name] && R.fl !== 0) { /* fasya yaprakları ve bantları: yalnız 3B diseksiyonda (ns3, ds3), kesit ve LA değişmez */
    const ext = fma => { if (!T) throw new Error('fasya: ' + name + ' için kayıt (T) yok'); return xf(readStl(fma), T); };
    const add = {}; if (R.flAdd) for (const [k, fma, g, tgt, n, ak] of R.flAdd) { let m = simplify(ext(fma), tgt); const c = cap(m); m = { v: c.v, i: c.i }; add[k] = m; meshes.push({ id: k, g, n, m, b: 1 }); inf[k] = ak ? info(ak) : { n }; console.log('  ', k.padEnd(5), fma, 'üçgen', m.i.length / 3); }
    const G = FLDEF[name]({ M, W, ext, add });
    for (const [k, m0] of G.sheets) { if (!m0 || !m0.i.length) { console.log('   fl:' + k, 'BOŞ'); continue; } let m = compact(m0); m = simplify(m, 1500); meshes.push({ id: 'fl:' + k, g: 'fas', n: FLT[k].n, m, b: 1, ds3: 1 }); inf['fl:' + k] = { n: FLT[k].n }; console.log('   fl:' + k.padEnd(5), 'yaprak üçgen', m.i.length / 3); }
    for (const [k, r, pts] of G.bands) { const key = k.replace(/\d+$/, ''); if (!pts || pts.length < 2) { console.log('   fl:' + k, 'BANT YOK'); continue; } X.ves.push(['fl:' + key, 'bd', r, FLT[key].n, null, pts]); console.log('   fl:' + k.padEnd(5), 'bant', pts.length, 'nokta'); }
  }
  /* yolu yumuşat (uçlar sabit, iki geçiş üç noktalı ortalama) */
  const smooth = P => { let a = P.map(p => p.slice()); for (let it = 0; it < 2; it++) a = a.map((p, j) => j === 0 || j === a.length - 1 ? p : p.map((v, q) => (a[j - 1][q] + 2 * v + a[j + 1][q]) / 4)); return a; };
  X.nerves.forEach(nv => { nv[4] = smooth(nv[4]); }); X.ves.forEach(nv => { nv[5] = smooth(nv[5]); });
  for (const nv of X.nerves) { const z = nv[3] ? info(nv[3]) : null; inf['n:' + nv[0]] = z ? Object.assign({ n: nv[2] }, z) : { n: nv[2] }; }
  for (const nv of X.ves) { const z = nv[4] ? info(nv[4]) : null; inf['d:' + nv[0]] = z ? Object.assign({ n: nv[3] }, z) : { n: nv[3] }; }
  /* yaz: ana paketle aynı merkez ve eksenler (paket metre, Y yukarı, +Z ön) */
  const [cx, cy, cz] = J.c, Tm = p => [(p[0] - cx) / 1000, (p[2] - cz) / 1000, -(p[1] - cy) / 1000];
  let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; const loc = meshes.map(o => { const a = []; for (let k = 0; k < o.m.v.length; k += 3) { const t = Tm([o.m.v[k], o.m.v[k + 1], o.m.v[k + 2]]); for (let q = 0; q < 3; q++) { lo[q] = Math.min(lo[q], t[q]); hi[q] = Math.max(hi[q], t[q]); } a.push(...t); } return a; });
  if (!meshes.length) { lo = J.lo; hi = J.lo.map((v, q) => v + J.span[q]); }
  const span = hi.map((h, q) => h - lo[q]), parts = [], chunks = []; let off = 0;
  const pad = b => { const r = (4 - (b.byteLength % 4)) % 4, bb = Buffer.from(b.buffer, b.byteOffset, b.byteLength); return r ? Buffer.concat([bb, Buffer.alloc(r)]) : bb; };
  meshes.forEach((o, j) => { const v = loc[j], n = v.length / 3, q = new Int16Array(n * 3); for (let k = 0; k < v.length; k++) q[k] = Math.round(((v[k] - lo[k % 3]) / span[k % 3]) * 65534 - 32767); const big = n > 65535, pb = pad(q), xb = pad(big ? new Uint32Array(o.m.i) : new Uint16Array(o.m.i)); parts.push({ id: o.id, g: o.g, n: o.n, vo: off, vc: n, io: off + pb.length, ic: o.m.i.length, i32: big ? 1 : 0, ek: 1, ns3: o.b ? 1 : undefined, h3: o.h3 ? 1 : undefined, ds3: o.ds3 ? 1 : undefined }); chunks.push(pb, xb); off += pb.length + xb.length; });
  /* diseksiyon katmanı (tools/atlas-katman.json: belirsiz adlar Jev ile, arter/ven adı kodla) */
  const KAT = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/atlas-katman.json'))).yapilar, cat = {};
  const L = { muscle: null, bone_cartilage_or_disc: 'bone', ligament_fascia_or_sheath: 'bag', organ_or_membrane: 'org', artery: 'art', vein: 'ven', nerve: 'nv' };
  for (const q of J.parts.concat(meshes.map(o => ({ id: o.id, g: o.g, n: o.n })))) { if (q.g === 'blk') continue; const k = KAT[q.n[1]], c = k ? L[k.jev || k.code] : null; cat[q.id] = c || (q.g === 'fas' ? 'bag' : q.g === 'ves' ? (/\bvein\b|vena/i.test(q.n[1]) ? 'ven' : 'art') : q.g); }
  const r4 = p => p.map(v => +v.toFixed(4));
  const x = { ns3: R.ns3 ? 1 : undefined, tam: R.tam ? meshes.map(o => o.id).concat(TAM_HIDE, R.hide || []) : undefined, cat, nerves: X.nerves.map(([id, r, n, , pts]) => [id, r / 1000, n, pts.map(p => r4(Tm(p)))]), ves: X.ves.map(([id, t, r, n, , pts]) => [id, t, r / 1000, n, pts.map(p => r4(Tm(p)))]), info: inf };
  fs.writeFileSync(path.join(ANAT, name + '-ek.bin'), chunks.length ? Buffer.concat(chunks) : Buffer.alloc(0));
  fs.writeFileSync(path.join(ANAT, name + '-ek.json'), JSON.stringify({ v: 1, c: J.c, lo, span, parts, x, reg: { err: +err.toFixed(2) },
    lic: 'BodyParts3D © The Database Center for Life Science (DBCLS), CC BY-SA 2.1 JP; BlokNavi tarafından sadeleştirildi. Bilgi metinleri BlokNavi 3B atlası.' }));
  console.log('  ek paket', name, (off / 1024).toFixed(0) + ' KB');
}
