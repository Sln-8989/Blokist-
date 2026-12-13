/* 3B prob animasyonu denetimi, gövde bloklarında (atlas katmanı abd, spine, lpb, shp, neck): iğne yolu sinir, arter, ven ya da kemiğin içinden,
   plevra ya da periton yüzeyinden geçiyor mu; plan bloklarında uç LA yayılım merkezinde (evre bandının ortası, plan derinliği) mi?
   İğne anat3d.js'deki gibi kurulur: eksen (tr, sag, long, cross, line, pecs, peng) normal etrafında rot° döner; tg varsa prob tg'yi tarama düzlemine alacak kadar eğilir ve uç = tg;
   yoksa uç = P + 0.006·eksen·nd − tdp·n. Giriş = P + ent·eksen·nd + 0.05·n. Nöraksiyelde (nt) uç ve giriş anat3d.js'deki gibi.
   Tüp (sinir, arter, ven, kemik): eksene uzaklık yarıçaptan küçükse hata. Kemik küre, kutu, silindir: içine 0,05'ten derin girerse hata. Plevra/periton yüzeyi: iğne kesiyorsa hata.
   Kullanım: node tools/igne-3b-govde.mjs [blok ...]   (kurallar: docs/YAYILIM-KURALLARI.md, docs/ANATOMI-3B.md) */
globalThis.document = globalThis.document || { createElement: () => ({ getContext: () => null, style: {} }), getElementById: () => null, addEventListener() {}, querySelector: () => null };
globalThis.window = globalThis.window || globalThis;
const A = await import('../app/anat3d.js'), M = await import('../app/atlas3d.js');
const { THREE, surf, tp, BLK, PAL, LAYK } = A, V = (x, y, z) => new THREE.Vector3(x, y, z);
const KINDS = ['abd', 'spine', 'lpb', 'shp', 'neck'];
const KEYS = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(BLK).filter(k => KINDS.includes(LAYK[k]));
function axisFor(sp, s) { const kind = s.ax, n = sp.n, up = V(0, 1, 0), tng = V(0, 1, 0).cross(n).normalize();
  if (kind === 'long' || kind === 'cross') { const la0 = (sp.a || up).clone(); la0.sub(n.clone().multiplyScalar(la0.dot(n))).normalize(); return kind === 'long' ? la0 : n.clone().cross(la0).normalize(); }
  if (kind === 'line') { const tq = surf(s.axTo[0], s.axTo[1], 0).p.clone().sub(sp.p); return tq.sub(n.clone().multiplyScalar(tq.dot(n))).normalize(); }
  if (kind === 'tr') return tng; if (kind === 'sag') return up.clone().sub(n.clone().multiplyScalar(up.dot(n))).normalize();
  const ang = kind === 'peng' ? -0.8 : (kind === 'pecs' ? -0.9 : 0), vs = up.clone().sub(n.clone().multiplyScalar(up.dot(n))).normalize();
  return tng.clone().multiplyScalar(Math.cos(ang)).add(vs.multiplyScalar(Math.sin(ang))).normalize(); }
function segPt(p, a, b) { const ab = b.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq())); return a.clone().addScaledVector(ab, t).distanceTo(p); }
const col = c => new THREE.Color(c).getHex(), KIND = { [col(PAL.nerve)]: 'sinir', [col(PAL.artery)]: 'arter', [col(PAL.vein)]: 'ven', [col(PAL.bone)]: 'kemik' }, SURF = { [col(PAL.pleura)]: 'plevra/periton' };
export function needleOf(s) {
  const P = s.at ? A.limbPt(s.at[1], s.at[2], s.at[3], s.at[4]) : surf(s.y, s.th, 0), ax = axisFor(P, s); if (s.rot) ax.applyAxisAngle(P.n, s.rot * Math.PI / 180);
  const tA = s.tg || s.tgL, tg = tA ? V(tA[0], tA[1], tA[2]) : null; if (tg) { const dq = P.p.clone().sub(tg); dq.sub(ax.clone().multiplyScalar(dq.dot(ax))); P.n = dq.normalize(); }
  ax.multiplyScalar(s.nd); let a = P.p.clone().addScaledVector(ax, s.ent || 0.11).addScaledVector(P.n, 0.05), b = tg || P.p.clone().addScaledVector(ax, 0.006).addScaledVector(P.n, -(s.tdp || 0.018));
  if (s.nt) { b = V(0, s.nt[0], -0.3 * tp(s.nt[0])[1] - 0.03 + s.nt[1]); const e = surf(s.nt[2], s.th).p; a = e.clone().addScaledVector(e.clone().sub(b).normalize(), 0.05); }
  return { a, b, tg }; }
const LAY = {};
export function check(k, s) { const kind = LAYK[k];
  const g = LAY[kind] || (LAY[kind] = kind === 'abd' ? M.buildAbdLayers() : M.buildDeepLayers(kind)); g.updateMatrixWorld(true);
  const { a, b, tg } = needleOf(s), out = [], skin = (s.at ? A.limbPt(s.at[1], s.at[2], s.at[3], s.at[4]) : surf(s.y, s.th, 0)).p;
  if (kind === 'abd' && M.evreSegs(k)) { const c = M.evreCenter(k, s.side, s.y); if (!tg || c.distanceTo(tg) > 0.003) out.push('uç LA merkezine ' + (b.distanceTo(c) * 1000).toFixed(0) + ' mm'); }
  const dir = b.clone().sub(a), len = dir.length(); dir.normalize(); const rc = new THREE.Raycaster(a, dir, 0, len);
  g.traverse(o => { if (!o.isMesh) return; const hx = o.material.color && o.material.color.getHex(), gt = o.geometry.type, gp = o.geometry.parameters || {};
    if (SURF[hx] && gt === 'BufferGeometry') { const sd = o.material.side; o.material.side = THREE.DoubleSide; if (rc.intersectObject(o, false).length) out.push(SURF[hx] + ' yüzeyini kesiyor'); o.material.side = sd; return; }
    if (SURF[hx] && gt === 'SphereGeometry') { const r = gp.radius, c = V(0, 0, 0).applyMatrix4(o.matrixWorld); if (segPt(c, a, b) < r) out.push('plevra kubbesi'); return; }
    if (hx === col(PAL.bone) && /^(Sphere|Box|Cylinder)Geometry$/.test(gt)) { const inv = o.matrixWorld.clone().invert(); let mx = 0;
      for (let i = 0; i <= 200; i++) { const q = a.clone().lerp(b, i / 200).applyMatrix4(inv); let f;
        if (gt === 'SphereGeometry') f = 1 - q.length() / gp.radius;
        else if (gt === 'BoxGeometry') f = Math.min(gp.width / 2 - Math.abs(q.x), gp.height / 2 - Math.abs(q.y), gp.depth / 2 - Math.abs(q.z)) / Math.min(gp.width, gp.height, gp.depth) * 2;
        else { const r = Math.max(gp.radiusTop, gp.radiusBottom); f = Math.min(1 - Math.hypot(q.x, q.z) / r, (gp.height / 2 - Math.abs(q.y)) / (gp.height / 2)); }
        mx = Math.max(mx, f); }
      if (mx > 0.05) out.push('kemik ' + gt.replace('Geometry', '').toLowerCase() + ' içinde (%' + Math.round(mx * 100) + ')'); return; }
    if (gt !== 'TubeGeometry' || !gp.path) return; const kd = KIND[hx]; if (!kd) return;
    const r = gp.radius, pts = gp.path.getSpacedPoints(120).map(p => p.clone().applyMatrix4(o.matrixWorld));
    let mn = 9; for (const p of pts) mn = Math.min(mn, segPt(p, a, b)); if (mn < r) out.push(kd + ' ' + (mn * 1000).toFixed(1) + ' mm < ' + (r * 1000).toFixed(1)); });
  return { out: [...new Set(out)], depth: b.distanceTo(skin), a, b };
}
if (import.meta.url === 'file://' + process.argv[1]) { let bad = 0;
  for (const k of KEYS) { const s = BLK[k], kind = LAYK[k]; if (!s || !KINDS.includes(kind)) continue; const r = check(k, s); if (r.out.length) bad++;
    console.log((r.out.length ? 'HATA ' : 'tamam ') + k + ' [' + kind + ']' + (r.out.length ? ': ' + r.out.join('; ') : '') + '  derinlik ' + (r.depth * 1000).toFixed(0) + ' mm'); }
  process.exit(bad ? 1 : 0); }
