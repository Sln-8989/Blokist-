/* Atlas görünümü (klasik tıp atlası üslubu) — docs/ANATOMI-3B.md "Atlas görünümü".
   Renkler PAL'dan aynen gelir (sinir sarı, arter kırmızı, ven mavi, LA yeşil); bu modül yalnız sunumu değiştirir:
   kâğıt zemin, sol-üstten ışık, mürekkep kontur ve kesik kenar çizgileri, yan sütunlarda kılavuz çizgili etiketler. */
import * as THREE from './vendor/three.module.min.js';

export var ATLAS_BG = 0xf5efe2;
var INK = 0x2a1c14;

export var ATLAS_CSS =
  '.a3d-cv.atl-on{background:#f5efe2}' +
  '.a3d-cv.atl-on .a3d-lb{background:none;border:0;border-radius:0;padding:0 2px;color:#1d1410;font:600 12px/16px Georgia,"Times New Roman",serif;text-shadow:0 0 3px #f5efe2,0 0 3px #f5efe2,0 0 2px #f5efe2}' +
  '.a3d-cv.atl-on .a3d-lb.d{color:#4a3a00}.a3d-cv.atl-on .a3d-lb.m{color:#7a1010;background:none}' +
  '.atl-lead{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:visible}' +
  '.atl-lead line{stroke:#2a1c14;stroke-width:.8}.atl-lead circle{fill:#2a1c14}';

/* Kullanıcı tercihi: atlas görünümü açık mı (varsayılan açık; tüm 3B pencerelerde ortak) */
export function atlasPref() { try { return localStorage.getItem('bn-atlas') !== '0'; } catch (e) { return true; } }
export function saveAtlasPref(on) { try { localStorage.setItem('bn-atlas', on ? '1' : '0'); } catch (e) {} }

/* İnce kabuk (ters yüz) ile kontur: tüpler (sinir, damar) ve deri gibi kapalı yüzeyler için */
function hull(mesh, w) {
  var sm = mesh.material, m = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, transparent: !!sm.transparent, opacity: sm.transparent ? Math.min(1, sm.opacity + 0.15) : 1 });
  if (sm.clippingPlanes) { m.clippingPlanes = sm.clippingPlanes; m.clipIntersection = sm.clipIntersection; }
  m.onBeforeCompile = function (s) { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * ' + w.toFixed(4) + ';'); };
  var h = new THREE.Mesh(mesh.geometry, m); h.renderOrder = mesh.renderOrder; h.userData.atl = 1; return h;
}
/* Kenar çizgisi: kesilmiş katmanların serbest kenarı ve kıvrımlar (atlasın "kesik kenar" çizgisi) */
function edges(mesh, op) {
  var sm = mesh.material, m = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: op });
  if (sm.clippingPlanes) { m.clippingPlanes = sm.clippingPlanes; m.clipIntersection = sm.clipIntersection; }
  var l = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 32), m); l.renderOrder = mesh.renderOrder; l.userData.atl = 1; return l;
}

/* root içindeki ağların kontur katmanını bir kez kurar; skip(mesh) true ise atlar */
function inkUp(root, skip) {
  var list = [], meshes = [];
  root.traverse(function (o) { if (o.isMesh && !o.userData.atl && !o.userData.atlInked && !(skip && skip(o)) && o.material && o.material.depthTest !== false) meshes.push(o); });
  meshes.forEach(function (o) {
    var g = o.geometry, isTube = g.type === 'TubeGeometry', closed = isTube || g.type === 'SphereGeometry' || (o.userData.k === 'skin' && o.material.side !== THREE.DoubleSide);
    var ov = closed ? hull(o, o.userData.k === 'skin' ? 0.004 : (isTube ? Math.max(0.0012, (g.parameters.radius || 0.003) * 0.3) : 0.0016)) : edges(o, o.material.transparent ? 0.35 : 0.6);
    o.add(ov); o.userData.atlInked = 1; list.push(ov);
  });
  return list;
}

/* Sonradan eklenen katmanlara (ör. blok penceresinde "Atlas katmanları") kontur ekler */
export function inkAdd(st, obj, skip) { if (!obj || !st.atlInk) return; var l = inkUp(obj, skip); l.forEach(function (o) { o.visible = !!st.atl; }); st.atlInk = st.atlInk.concat(l); }

/* Sahneyi atlas görünümüne alır ya da eski hâline döndürür. st: pencere durum nesnesi (S) */
export function setAtlasLook(st, R, scene, root, cv, on, skip) {
  if (!st.atl0) {
    st.atl0 = { lights: scene.children.filter(function (o) { return o.isLight; }), tm: R.toneMapping, exp: R.toneMappingExposure };
    var g = new THREE.Group(); g.userData.atl = 1;
    g.add(new THREE.HemisphereLight(0xfffaf2, 0x5b4636, 1.0));
    var k = new THREE.DirectionalLight(0xfff1dc, 2.1); k.position.set(-1.6, 2.4, 2.2); g.add(k);
    var f = new THREE.DirectionalLight(0xdfe8ff, 0.55); f.position.set(1.8, 0.4, 1.2); g.add(f);
    var r = new THREE.DirectionalLight(0xffffff, 0.35); r.position.set(0.5, 1.2, -2.5); g.add(r);
    scene.add(g); st.atlLights = g;
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'atl-lead'); svg.setAttribute('aria-hidden', 'true'); cv.appendChild(svg); st.atlSvg = svg;
  }
  if (on && !st.atlInk) st.atlInk = inkUp(root, skip);
  st.atl = !!on;
  st.atl0.lights.forEach(function (l) { l.visible = !on; }); st.atlLights.visible = !!on;
  (st.atlInk || []).forEach(function (o) { o.visible = !!on; });
  scene.background = on ? new THREE.Color(ATLAS_BG) : null;
  R.toneMapping = on ? THREE.ACESFilmicToneMapping : st.atl0.tm; R.toneMappingExposure = on ? 1.1 : st.atl0.exp;
  cv.classList.toggle('atl-on', !!on); st.atlSvg.style.display = on ? '' : 'none';
  if (!on) st.atlSvg.innerHTML = '';
}

/* Etiketleri iki yan sütuna dizer, çakışmayı açar ve kılavuz çizgilerini çizer.
   items: [{ x, y, d (etiket öğesi), o (etiket kaydı; genişlik önbelleği) }] ekran koordinatlarında */
export function leaderLayout(st, items, w, h) {
  var gap = 18, pad = 8, parts = [];
  [items.filter(function (it) { return it.x < w / 2; }), items.filter(function (it) { return it.x >= w / 2; })].forEach(function (arr, right) {
    arr.sort(function (a, b) { return a.y - b.y; }); var n = arr.length, i;
    arr.forEach(function (it) { it.ly = it.y; });
    for (i = 1; i < n; i++) if (arr[i].ly < arr[i - 1].ly + gap) arr[i].ly = arr[i - 1].ly + gap;
    if (n && arr[n - 1].ly > h - 10) { arr[n - 1].ly = h - 10; for (i = n - 2; i >= 0; i--) if (arr[i].ly > arr[i + 1].ly - gap) arr[i].ly = arr[i + 1].ly - gap; }
    if (n && arr[0].ly < 10) { arr[0].ly = 10; for (i = 1; i < n; i++) if (arr[i].ly < arr[i - 1].ly + gap) arr[i].ly = arr[i - 1].ly + gap; }
    arr.forEach(function (it) {
      var wd = it.o.wd || (it.o.wd = it.d.offsetWidth || 80);
      var lx = right ? w - pad - wd : pad, ex = right ? lx - 4 : lx + wd + 4;
      it.d.style.transform = 'translate(' + lx.toFixed(0) + 'px,' + (it.ly - 8).toFixed(0) + 'px)';
      parts.push('<line x1="' + it.x.toFixed(1) + '" y1="' + it.y.toFixed(1) + '" x2="' + ex.toFixed(1) + '" y2="' + it.ly.toFixed(1) + '"/><circle cx="' + it.x.toFixed(1) + '" cy="' + it.y.toFixed(1) + '" r="2"/>');
    });
  });
  var s = parts.join(''); if (s !== st.atlLast) { st.atlSvg.innerHTML = s; st.atlLast = s; }
}
