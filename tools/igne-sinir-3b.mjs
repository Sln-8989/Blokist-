/* 3B prob animasyonu denetimi: pleksus bloklarında (atlas katmanı 'plexus') iğne yolu sinir, arter ve ven tüplerinin içinden geçiyor mu?
   İğne anat3d.js'deki gibi kurulur (uzuv noktalı isb ve axn'de kol yanda olduğundan poz dönüşümü birim alınır): giriş = P + 0.11·eksen·nd + 0.05·n, uç = P + 0.006·eksen·nd − tdp·n (varsayılan 0,018) (nt/at/slide olmayan bloklar).
   Tüpün içinden geçen (eksene uzaklığı yarıçaptan küçük) iğne ya da uç hata sayılır. Kullanım: node tools/igne-sinir-3b.mjs   (kurallar: docs/YAYILIM-KURALLARI.md, 6. kural) */
globalThis.document = globalThis.document || { createElement: () => ({ getContext: () => null, style: {} }), getElementById: () => null, addEventListener() {}, querySelector: () => null };
globalThis.window = globalThis.window || globalThis;
const A = await import('../app/anat3d.js'), M = await import('../app/atlas3d.js');
const { THREE, surf, BLK, PAL, limbPt } = A, V = (x, y, z) => new THREE.Vector3(x, y, z);
const KEYS = ['isb', 'scb', 'icb', 'ccb', 'ssn', 'ssna', 'axn'];
function axisFor(sp, kind) { const n = sp.n, up = V(0, 1, 0), tng = V(0, 1, 0).cross(n).normalize();
  if (kind === 'long' || kind === 'cross') { const la0 = (sp.a || up).clone(); la0.sub(n.clone().multiplyScalar(la0.dot(n))).normalize(); return kind === 'long' ? la0 : n.clone().cross(la0).normalize(); }
  if (kind === 'tr') return tng; if (kind === 'sag') return up.clone().sub(n.clone().multiplyScalar(up.dot(n))).normalize();
  throw new Error('eksen ' + kind); }
function segPt(p, a, b) { const ab = b.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq())); return a.clone().addScaledVector(ab, t).distanceTo(p); }
const col = c => new THREE.Color(c).getHex(), KIND = { [col(PAL.nerve)]: 'sinir', [col(PAL.artery)]: 'arter', [col(PAL.vein)]: 'ven' };
let bad = 0;
for (const k of KEYS) { const s = BLK[k]; if (!s) continue;
  const arm = s.armUp && !s.armFlex ? { s: s.armUp } : null, g = M.buildDeepLayers('plexus', arm);
  /* uzuv noktası (isb boyun, axn kol): kol kaldırılmadığı için poz dönüşümü birim kabul edilir */
  const P = s.at ? limbPt(s.at[1], s.at[2], s.at[3], s.at[4]) : surf(s.y, s.th, 0), ax = axisFor(P, s.ax).multiplyScalar(s.nd), a = P.p.clone().addScaledVector(ax, 0.11).addScaledVector(P.n, 0.05), b = P.p.clone().addScaledVector(ax, 0.006).addScaledVector(P.n, -(s.tdp || 0.018));
  g.updateMatrixWorld(true); const out = [];
  g.traverse(o => { if (!o.isMesh || !o.geometry.parameters || !o.geometry.parameters.path) return; const kd = KIND[o.material.color && o.material.color.getHex()]; if (!kd) return;
    const r = o.geometry.parameters.radius, pts = o.geometry.parameters.path.getSpacedPoints(80).map(p => p.clone().applyMatrix4(o.matrixWorld));
    let mn = 9; for (const p of pts) mn = Math.min(mn, segPt(p, a, b)); if (mn < r) out.push(kd + (o.name ? ' ' + o.name : '') + ' ' + (mn * 1000).toFixed(1) + ' mm < ' + (r * 1000).toFixed(1)); });
  if (out.length) bad++; console.log((out.length ? 'HATA ' : 'tamam ') + k + (out.length ? ': ' + out.join('; ') : '') + '  uç ' + [b.x, b.y, b.z].map(v => v.toFixed(3)).join(','));
}
process.exit(bad ? 1 : 0);
