/* 3B prob animasyonu denetimi: pleksus bloklarında (atlas katmanı 'plexus') iğne yolu sinir, arter ve ven tüplerinin içinden geçiyor mu?
   İğne anat3d.js'deki gibi kurulur (uzuv noktalı isb ve axn'de kol yanda olduğundan poz dönüşümü birim alınır): eksen normal etrafında rot° döner;
   tg varsa prob tg'yi tarama düzlemine alacak kadar eğilir ve uç = tg; yoksa uç = P + 0.006·eksen·nd − tdp·n (varsayılan 0,018). Giriş = P + ent·eksen·nd + 0.05·n (ent varsayılan 0,11).
   Sinir, arter, ven ya da kemik tüpünün içinden geçen, kemik küre ya da plağa (humerus başı, korakoid, skapula) giren (eksene uzaklığı yarıçaptan küçük) iğne ya da uç, plevra kubbesine giren iğne hata sayılır.
   tg olan bloklarda uç, atlas katmanındaki LA yayılım merkezlerinden birine 3 mm'den uzaksa da hata verilir. Kullanım: node tools/igne-sinir-3b.mjs   (kurallar: docs/YAYILIM-KURALLARI.md, 6. kural) */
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
const col = c => new THREE.Color(c).getHex(), KIND = { [col(PAL.nerve)]: 'sinir', [col(PAL.artery)]: 'arter', [col(PAL.vein)]: 'ven', [col(PAL.bone)]: 'kemik' }, PLV = col(PAL.pleura);
let bad = 0;
for (const k of KEYS) { const s = BLK[k]; if (!s) continue;
  const arm = s.armUp && !s.armFlex ? { s: s.armUp } : null, g = M.buildDeepLayers('plexus', arm);
  /* uzuv noktası (isb boyun, axn kol): kol kaldırılmadığı için poz dönüşümü birim kabul edilir */
  const P = s.at ? limbPt(s.at[1], s.at[2], s.at[3], s.at[4]) : surf(s.y, s.th, 0), ax = axisFor(P, s.ax);
  if (s.rot) ax.applyAxisAngle(P.n, s.rot * Math.PI / 180);
  const tg = s.tg ? V(s.tg[0], s.tg[1], s.tg[2]) : null; if (tg) { const dq = P.p.clone().sub(tg); dq.sub(ax.clone().multiplyScalar(dq.dot(ax))); P.n = dq.normalize(); }
  ax.multiplyScalar(s.nd); const a = P.p.clone().addScaledVector(ax, s.ent || 0.11).addScaledVector(P.n, 0.05), b = tg || P.p.clone().addScaledVector(ax, 0.006).addScaledVector(P.n, -(s.tdp || 0.018));
  g.updateMatrixWorld(true); const out = [];
  if (tg) { const sp = M.buildSpread('plexus', k, s.side, 0, arm), last = sp[sp.length - 1]; last.updateMatrixWorld(true); let mn = 9; last.children.forEach(c => { mn = Math.min(mn, c.position.distanceTo(tg)); }); if (mn > 0.003) out.push('uç LA merkezine ' + (mn * 1000).toFixed(1) + ' mm uzak'); }
  g.traverse(o => { if (!o.isMesh || !o.geometry.parameters) return; const hx = o.material.color && o.material.color.getHex();
    if (hx === PLV && o.geometry.type === 'SphereGeometry') { const r = o.geometry.parameters.radius, c = V(0, 0, 0).applyMatrix4(o.matrixWorld), d = segPt(c, a, b); if (d < r) out.push('plevra ' + ((r - d) * 1000).toFixed(1) + ' mm içinde'); return; }
    if (hx === col(PAL.bone) && (o.geometry.type === 'SphereGeometry' || o.geometry.type === 'BoxGeometry')) { /* humerus başı, korakoid, skapula plağı: iğne kemiğin içine girmemeli */
      const inv = o.matrixWorld.clone().invert(), gp = o.geometry.parameters; let mx = 0;
      for (let i = 0; i <= 200; i++) { const q = a.clone().lerp(b, i / 200).applyMatrix4(inv);
        const f = o.geometry.type === 'SphereGeometry' ? 1 - q.length() / gp.radius : Math.min(gp.width / 2 - Math.abs(q.x), gp.height / 2 - Math.abs(q.y), gp.depth / 2 - Math.abs(q.z)) / Math.min(gp.width, gp.height, gp.depth) * 2;
        mx = Math.max(mx, f); }
      if (mx > 0.05) out.push('kemik ' + (o.geometry.type === 'SphereGeometry' ? 'küre' : 'plak') + ' içinde (%' + Math.round(mx * 100) + ')'); return; }
    if (!o.geometry.parameters.path) return; const kd = KIND[hx]; if (!kd) return;
    const r = o.geometry.parameters.radius, pts = o.geometry.parameters.path.getSpacedPoints(80).map(p => p.clone().applyMatrix4(o.matrixWorld));
    let mn = 9; for (const p of pts) mn = Math.min(mn, segPt(p, a, b)); if (mn < r) out.push(kd + (o.name ? ' ' + o.name : '') + ' ' + (mn * 1000).toFixed(1) + ' mm < ' + (r * 1000).toFixed(1)); });
  if (out.length) bad++; console.log((out.length ? 'HATA ' : 'tamam ') + k + (out.length ? ': ' + out.join('; ') : '') + (tg ? '  (uç LA hedefinde)' : '') + '  uç ' + [b.x, b.y, b.z].map(v => v.toFixed(3)).join(','));
}
process.exit(bad ? 1 : 0);
