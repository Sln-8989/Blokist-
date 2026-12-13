/* 3B prob animasyonu denetimi, uzuv bloklarında (atlas katmanı hip, leg, arm): iğne yolu sinir, arter, ven tüpünün ya da kemik çubuğunun içinden geçiyor mu;
   uç LA yayılımının içinde ve bir LA sektörünün merkezine (atlas-limb laCenterInBody) en çok 8 mm uzakta mı? Sinir çevresi bloklarda merkez sinirin kendisidir; uç sinirin probe bakan kenarında, sinir ve kemik dışında durur. Uzuv katmanları ve iğne, segment dinlenme uzayında aynı limbPt ile kurulur;
   sahnede ikisi de aynı segment matrisiyle pozlandığından mesafeler korunur. İğne tools/igne-3b-govde.mjs içindeki needleOf ile kurulur.
   Kullanım: node tools/igne-3b-uzuv.mjs [blok ...]   (kurallar: docs/YAYILIM-KURALLARI.md, docs/ANATOMI-3B.md) */
const G = await import('./igne-3b-govde.mjs');
const A = await import('../app/anat3d.js'), L = await import('../app/atlas-limb.js');
const { THREE, BLK, PAL, LAYK, limbPt, segDef } = A;
const REGS = ['hip', 'leg', 'arm'], KEYS = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(BLK).filter(k => REGS.includes(LAYK[k]));
const col = c => new THREE.Color(c).getHex(), KIND = { [col(PAL.nerve)]: 'sinir', [col(PAL.artery)]: 'arter', [col(PAL.vein)]: 'ven' }, BONE = col(PAL.bone);
function segPt(p, a, b) { const ab = b.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq())); return a.clone().addScaledVector(ab, t).distanceTo(p); }
export function checkLimb(k, s) {
  const reg = LAYK[k], sd = s.side || -1, o = L.buildInBody(reg, sd, limbPt, segDef), out = [];
  const { a, b } = G.needleOf(s), dir = b.clone().sub(a), len = dir.length(); dir.normalize();
  const rc = new THREE.Raycaster(a, dir, 0, len - 0.0005);
  [o.up, o.lo].forEach(g => { g.updateMatrixWorld(true); g.traverse(m => { if (!m.isMesh) return; const hx = m.material.color.getHex();
    if (m.geometry.type === 'TubeGeometry' && KIND[hx]) { const r = m.geometry.parameters.radius, pts = m.geometry.parameters.path.getSpacedPoints(80);
      let mn = 9; for (const p of pts) mn = Math.min(mn, segPt(p, a, b)); if (mn < r) out.push(KIND[hx] + ' ' + (mn * 1000).toFixed(1) + ' mm < ' + (r * 1000).toFixed(1)); return; }
    if (hx === BONE) { m.material.side = THREE.DoubleSide; if (rc.intersectObject(m, false).length) out.push('kemik çubuğunu kesiyor'); } }); });
  const cs = L.laCenterInBody(reg, sd, k, limbPt, segDef) || [], dc = cs.length ? Math.min(...cs.map(c => c.distanceTo(b))) : 9;
  if (dc > 0.008) out.push('uç LA merkezine ' + (dc * 1000).toFixed(0) + ' mm');
  const st = L.buildSpreadInBody(reg, sd, k, limbPt, segDef); let la = null;
  if (st) { const last = st[st.length - 1], bb = new THREE.Box3(); let ctr = null, mn = 9;
    [last.up, last.lo].forEach(g => g.traverse(m => { if (!m.isMesh) return; m.geometry.computeBoundingBox(); const b2 = m.geometry.boundingBox.clone(); const c = b2.getCenter(new THREE.Vector3());
      const d = b2.distanceToPoint(b); if (d < mn) { mn = d; ctr = c; } }));
    la = { box: mn, ctr: dc }; if (mn > 0.001) out.push('uç LA yayılımının dışında (' + (mn * 1000).toFixed(0) + ' mm)'); }
  else out.push('LA yayılımı tanımsız');
  const P = s.at ? limbPt(s.at[1], s.at[2], s.at[3], s.at[4]) : A.surf(s.y, s.th, 0);
  return { out: [...new Set(out)], la, a, b, depth: P.p.distanceTo(b) };
}
if (import.meta.url === 'file://' + process.argv[1]) { let bad = 0;
  for (const k of KEYS) { const s = BLK[k]; const r = checkLimb(k, s); if (r.out.length) bad++;
    console.log((r.out.length ? 'HATA ' : 'tamam ') + k + ' [' + LAYK[k] + ']' + (r.out.length ? ': ' + r.out.join('; ') : '') + '  derinlik ' + (r.depth * 1000).toFixed(0) + ' mm'); }
  process.exit(bad ? 1 : 0); }
