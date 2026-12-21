/* BlokNavi – sanal prob (deneme, femoral sinir bloğu).
   Kullanıcı probu kasık modelinde kaydırır, döndürür ve eğer; prob düzleminde modelden canlı kesit çıkar
   (ultrason görünümünde). Prob literatürdeki uzman pozuna yaklaşınca görüntü o bloğun gerçek USG karesine geçer.
   Model: uygulamadaki "ing" kasık paketi (anat/ing.json|bin). Deri yüzeyi paketteki yapıların ön zarfından türetilir.
   Uzman pozu (fnb): inguinal kıvrım, transvers / kıvrıma paralel, femoral arterin lateralinde sinir görülür,
   derin femoral arter ayrılmadan proksimalde; iğne düzlem içi lateralden mediale.
   Kaynak: NYSORA, Ultrasound-guided femoral nerve block; Ogami 2017 Clin Anat 30:413 (10.1002/ca.22852);
   Marhofer 1997 Anesth Analg 85:854 (10.1097/00000539-199710000-00026). */
import * as THREE from './vendor/three.module.min.js';

var EN = window.BN_LANG === 'en';
function w(tr, en) { return EN ? en : tr; }

/* ---------- blok tanımı ---------- */
var BLOK = {
  fnb: {
    pkg: 'ing',
    title: ['Sanal prob · Femoral sinir bloğu (sağ kasık)', 'Virtual probe · Femoral nerve block (right groin)'],
    /* model koordinatı (m): +x hastanın solu (sağ kasıkta mediale), +y kraniale, +z öne */
    uzman: { x: 0.020, y: 0.003, yaw: 0, tilt: 8 }, /* inguinal ligamentin hemen distali; sinir iliopsoas üzerinde */
    tol: { pos: 12, yaw: 20, tilt: 15 }, /* mm, derece, derece; 1,8 katı içinde bırakınca prob uzman pozuna yakalanır */
    start: { x: -0.035, y: 0.035, yaw: 40, tilt: 18 },
    lat: -1, /* sağ kasık: lateral = -x */
    img: 'usg-fnb.jpg', size: [505, 490],
    anchor: { n: [196, 150], a: [330, 190] },
    lab: [
      ['n', 196, 150, 'FS', 'FN'], ['v', 330, 190, 'FA', 'FA'], ['ve', 455, 205, 'FV', 'FV'],
      ['m', 150, 365, 'İliopsoas', 'Iliopsoas'], ['o', 56, 466, 'Lateral', 'Lateral'], ['o', 450, 466, 'Medial', 'Medial']
    ],
    needle: [[0, 110], [175, 175]], tip: [180, 178], la: { cx: 200, cy: 188, rx: 62, ry: 22 },
    art: { cx: 332, cy: 183, r: 56 }, /* gerçek karede femoral arter lümeni: LA buraya girmez */
    src: ['Gerçek kare: Sonawane K ve ark. Cureus 2022;14(2):e21953, Şekil 5A. İğne ve LA çizimi temsilîdir.',
      'Real frame: Sonawane K et al. Cureus 2022;14(2):e21953, Figure 5A. Needle and LA drawing are illustrative.']
  }
};

/* USG'de doku türü */
var VEN = { fv: 1, eiv: 1, gsv: 1 };
var NAMES = { fa: ['FA', 'FA'], eia: ['FA', 'FA'], fv: ['FV', 'FV'], eiv: ['FV', 'FV'], ili: ['İliakus', 'Iliacus'], pso: ['Psoas', 'Psoas'],
  srt: ['Sartorius', 'Sartorius'], rf: ['Rektus femoris', 'Rectus femoris'], pec: ['Pektineus', 'Pectineus'], tfl: ['TFL', 'TFL'],
  fem: ['Femur başı', 'Femoral head'], hip: ['İlium', 'Ilium'], 'n:fn': ['FS', 'FN'] };

var S = null;

/* ---------- açılış ---------- */
export function open(key, host) {
  var B = BLOK[key || 'fnb']; if (!B) return Promise.reject(new Error('blok yok'));
  if (S) close();
  host = host || document.body;
  var root = document.createElement('div'); root.className = 'svp'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', w(B.title[0], B.title[1]));
  root.innerHTML = '<style>' + CSS + '</style>' +
    '<div class="svp-h"><b>' + w(B.title[0], B.title[1]) + '</b><span class="svp-tag">' + w('Deneme', 'Prototype') + '</span></div>' +
    '<div class="svp-m">' +
    '<div class="svp-3d"><canvas class="svp-c3"></canvas><div class="svp-load">' + w('Model yükleniyor…', 'Loading model…') + '</div>' +
    '<div class="svp-z"><button type="button" class="z-in" aria-label="' + w('Yakınlaştır', 'Zoom in') + '">+</button><button type="button" class="z-out" aria-label="' + w('Uzaklaştır', 'Zoom out') + '">−</button></div>' +
    '<div class="svp-help">' + w('Probu sürükleyerek kaydır · boş alanı sürükleyerek çevir · tekerlekle yakınlaştır', 'Drag the probe to slide · drag empty space to orbit · wheel to zoom') + '</div></div>' +
    '<div class="svp-us"><div class="svp-uw"><canvas class="svp-cu" width="505" height="490"></canvas><div class="svp-mode"></div></div>' +
    '<div class="svp-q"><div class="svp-qb"><i></i></div><span class="svp-qt"></span></div>' +
    '<ul class="svp-hint" aria-live="polite"></ul></div>' +
    '</div>' +
    '<div class="svp-k">' +
    '<label>' + w('Döndür', 'Rotate') + ' <input type="range" class="r-yaw" min="-90" max="90" step="1"><output class="o-yaw"></output></label>' +
    '<label>' + w('Eğ (kranial +)', 'Tilt (cranial +)') + ' <input type="range" class="r-tilt" min="-40" max="40" step="1"><output class="o-tilt"></output></label>' +
    '<label>' + w('Derinlik', 'Depth') + ' <input type="range" class="r-dep" min="30" max="60" step="5"><output class="o-dep"></output></label>' +
    '</div>' +
    '<div class="svp-pad" aria-label="' + w('Prob tuşları (basılı tutunca sürer)', 'Probe buttons (hold to repeat)') + '">' +
    '<button type="button" data-a="y+">↑ ' + w('Kranial', 'Cranial') + '</button><button type="button" data-a="y-">↓ ' + w('Kaudal', 'Caudal') + '</button>' +
    '<button type="button" data-a="x-">← ' + w('Lateral', 'Lateral') + '</button><button type="button" data-a="x+">→ ' + w('Medial', 'Medial') + '</button>' +
    '<button type="button" data-a="r-">⟲ ' + w('Döndür', 'Rotate') + '</button><button type="button" data-a="r+">⟳ ' + w('Döndür', 'Rotate') + '</button>' +
    '<button type="button" data-a="t+">' + w('Eğ kranial', 'Tilt cranial') + '</button><button type="button" data-a="t-">' + w('Eğ kaudal', 'Tilt caudal') + '</button>' +
    '</div>' +
    '<div class="svp-b">' +
    '<button type="button" class="b-fing"></button>' +
    '<button type="button" class="b-snap">' + w('Uzman pozuna götür', 'Go to expert pose') + '</button>' +
    '<button type="button" class="b-ghost" aria-pressed="false">' + w('Uzman pozunu göster', 'Show expert pose') + '</button>' +
    '<button type="button" class="b-lab" aria-pressed="true">' + w('Etiketler', 'Labels') + '</button>' +
    '<button type="button" class="b-cut" aria-pressed="true">' + w('3B kesit', '3D section') + '</button>' +
    '<button type="button" class="b-real" aria-pressed="true"></button>' +
    '<button type="button" class="b-ndl" disabled>' + w('İğne ve LA', 'Needle and LA') + '</button>' +
    '<button type="button" class="b-rst">' + w('Sıfırla', 'Reset') + '</button>' +
    '</div>' +
    '<p class="svp-s">' + w('Şematik maket ve modelden türetilmiş temsilî ultrason kesiti; gerçek kare uzman pozunda gösterilir. Hekim kararı esastır. ', 'Schematic model and an illustrative ultrasound section derived from it; the real frame appears at the expert pose. Clinical judgement prevails. ') +
    w(B.src[0], B.src[1]) + '</p>';
  host.appendChild(root);
  S = { B: B, root: root, key: key || 'fnb', parts: [], meshes: [], pose: Object.assign({}, B.start), depth: 40, ghost: false, labels: true, cut: true, real: true,
    dirty: true, snap: false, fmode: (window.matchMedia && matchMedia('(pointer: coarse)').matches) ? 'prob' : 'oto', sec: null, anim: null, alpha: 0, raf: 0, t0: performance.now() };
  var J = 'anat/' + B.pkg;
  return Promise.all([fetch(J + '.json').then(function (r) { if (!r.ok) throw new Error('json'); return r.json(); }),
    (window.BN_ANAT_B64 ? Promise.resolve(Uint8Array.from(atob(window.BN_ANAT_B64), function (c) { return c.charCodeAt(0); }).buffer) /* önizleme: ikili dosya sunulamayan ortam */
      : fetch(J + '.bin').then(function (r) { if (!r.ok) throw new Error('bin'); return r.arrayBuffer(); })),
    new Promise(function (res) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = B.img; })])
    .then(function (a) { build(a[0], a[1], a[2]); });
}

export function close() {
  if (!S) return; cancelAnimationFrame(S.raf);
  if (S.ro) S.ro.disconnect();
  window.removeEventListener('keydown', S.onkey);
  if (S.renderer) { S.renderer.dispose(); S.scene.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(function (m) { m.dispose(); }); }); }
  S.root.remove(); S = null;
}

/* ---------- yapım ---------- */
function build(J, buf, img) {
  var root = S.root, c3 = root.querySelector('.svp-c3');
  root.querySelector('.svp-load').remove();
  S.img = img;
  var renderer = new THREE.WebGLRenderer({ canvas: c3, antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.localClippingEnabled = true; renderer.setClearColor(0x0d161a);
  var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, 0.005, 5);
  S.renderer = renderer; S.scene = scene; S.cam = cam;
  scene.add(new THREE.HemisphereLight(0xfff4ea, 0x283238, 1.0));
  var kl = new THREE.DirectionalLight(0xffffff, 2.0); kl.position.set(-0.5, 1, 0.6); scene.add(kl);
  var fl = new THREE.DirectionalLight(0xcfe6ff, 0.6); fl.position.set(0.8, 0.4, -0.5); scene.add(fl);

  /* hasta sırtüstü: modelin ön yüzü (+z) yukarı bakar, kranial uzağa */
  var M = new THREE.Group(); M.rotation.x = -Math.PI / 2; scene.add(M); S.M = M;
  S.clip = new THREE.Plane(); var clips = [S.clip];

  var COL = { bone: 0xE9DFC6, dm: 0xA83E38, sm: 0xBF5A4E, art: 0xC8262E, ven: 0x3A5FA6, nv: 0xF2C94C };
  J.parts.forEach(function (p) {
    var q = new Int16Array(buf, p.vo, p.vc * 3), pos = new Float32Array(p.vc * 3);
    for (var k = 0; k < q.length; k++) { var a = k % 3; pos[k] = J.lo[a] + ((q[k] + 32767) / 65534) * J.span[a]; }
    var idx = p.i32 ? new Uint32Array(buf, p.io, p.ic) : new Uint16Array(buf, p.io, p.ic);
    if (p.g === 'blk') return;
    var kind = p.g === 'ves' ? (VEN[p.id] ? 'ven' : 'art') : p.g;
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals();
    var m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: COL[kind], roughness: 0.55, side: THREE.DoubleSide, clippingPlanes: clips, transparent: kind === 'sm', opacity: kind === 'sm' ? 0.55 : 1 }));
    M.add(m);
    S.parts.push({ id: p.id, kind: kind, pos: pos, idx: idx, n: p.vc });
  });
  /* sinirler: paketteki şematik yollar, tüp olarak */
  ((J.x && J.x.nerves) || []).forEach(function (n) {
    var pts = n[3].map(function (p) { return new THREE.Vector3().fromArray(p); });
    var tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, n[1], 10, false);
    var m = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ color: COL.nv, roughness: 0.4, emissive: 0x3a2a00, clippingPlanes: clips })); M.add(m);
    S.parts.push({ id: 'n:' + n[0], kind: 'nv', pos: tg.attributes.position.array, idx: tg.index.array, n: tg.attributes.position.count });
  });

  buildSkin(M, clips);
  S.probe = makeProbe(false); M.add(S.probe);
  S.ghostP = makeProbe(true); S.ghostP.visible = false; M.add(S.ghostP);
  setProbeObj(S.ghostP, S.B.uzman);
  /* iğne ve LA (3B) */
  S.ndl = new THREE.Mesh(new THREE.CylinderGeometry(0.0006, 0.0006, 1, 8).translate(0, 0.5, 0).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xdde3e8, metalness: 0.9, roughness: 0.25 }));
  S.ndl.visible = false; M.add(S.ndl);
  S.la3 = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), new THREE.MeshStandardMaterial({ color: 0x27AE60, transparent: true, opacity: 0.5, depthWrite: false }));
  S.la3.visible = false; M.add(S.la3);

  /* kamera: hastanın sağında, ayak tarafından kasığa bakış */
  S.orb = { th: -0.75, ph: 0.85, r: 0.30, tg: new THREE.Vector3(0.0, 0.008, 0.02) };
  S.tgW = new THREE.Vector3(); M.updateMatrixWorld(true);

  /* ultrason kanvası ve desenleri */
  S.cu = root.querySelector('.svp-cu'); S.cx = S.cu.getContext('2d');
  S.noise = makeNoise(); S.stri = makeStriation(); S.honey = makeHoney();

  bindUI(); resize();
  S.ro = new ResizeObserver(resize); S.ro.observe(root.querySelector('.svp-3d'));
  loop();
}

/* deri: paketteki yapıların ön zarfı + ciltaltı kalınlığı, yumuşatılmış */
function buildSkin(M, clips) {
  var x0 = -0.095, y0 = -0.135, st = 0.004, nx = 44, ny = 69, E = new Float32Array(nx * ny).fill(-1);
  function put(x, y, z) {
    var ix = Math.round((x - x0) / st), iy = Math.round((y - y0) / st);
    if (ix < 0 || iy < 0 || ix >= nx || iy >= ny) return;
    var k = iy * nx + ix; if (z > E[k]) E[k] = z;
  }
  /* üçgen yüzeyinden yoğun örnek: köşeler, kenar ortaları, ağırlık merkezi ve ara noktalar */
  var BW = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [.5, .5, 0], [0, .5, .5], [.5, 0, .5], [1 / 3, 1 / 3, 1 / 3], [.67, .17, .16], [.16, .67, .17], [.17, .16, .67]];
  S.parts.forEach(function (p) {
    if (p.kind === 'nv' || !p.idx) return;
    var P = p.pos, I = p.idx;
    for (var t = 0; t < I.length; t += 3) {
      var a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
      for (var j = 0; j < BW.length; j++) { var u = BW[j]; put(P[a] * u[0] + P[b] * u[1] + P[c] * u[2], P[a + 1] * u[0] + P[b + 1] * u[1] + P[c + 1] * u[2], P[a + 2] * u[0] + P[b + 2] * u[1] + P[c + 2] * u[2]); }
    }
  });
  /* ön zarf: 8 mm yarıçaplı en büyük değer süzgeci (seyrek hücreleri kapatır) */
  var Mx = new Float32Array(E.length).fill(-1);
  for (var qy = 0; qy < ny; qy++) for (var qx = 0; qx < nx; qx++) {
    var mv = -1;
    for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) { var jx = qx + dx, jy = qy + dy; if (jx >= 0 && jy >= 0 && jx < nx && jy < ny && dx * dx + dy * dy <= 5) mv = Math.max(mv, E[jy * nx + jx]); }
    Mx[qy * nx + qx] = mv;
  }
  E = Mx;
  /* boş hücreleri komşulardan doldur */
  for (var pass = 0; pass < 80; pass++) {
    var ch = 0, F = E.slice();
    for (var iy = 0; iy < ny; iy++) for (var ix = 0; ix < nx; ix++) {
      var k = iy * nx + ix; if (E[k] > -1) continue; var m = -1;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var jx = ix + d[0], jy = iy + d[1]; if (jx >= 0 && jy >= 0 && jx < nx && jy < ny) m = Math.max(m, E[jy * nx + jx]); });
      if (m > -1) { F[k] = m - 0.0012; ch++; }
    }
    E = F; if (!ch) break;
  }
  var H = blur(blur(E, nx, ny, 5), nx, ny, 5);
  for (var k = 0; k < H.length; k++) H[k] = Math.max(H[k] + 0.011, E[k] + 0.006);
  H = blur(H, nx, ny, 2);
  for (k = 0; k < H.length; k++) H[k] = Math.max(H[k], E[k] + 0.005);
  H = blur(H, nx, ny, 1);
  S.sk = { x0: x0, y0: y0, st: st, nx: nx, ny: ny, H: H };
  var g = new THREE.PlaneGeometry((nx - 1) * st, (ny - 1) * st, nx - 1, ny - 1), P = g.attributes.position;
  for (var i = 0; i < P.count; i++) {
    var x = P.getX(i) + x0 + (nx - 1) * st / 2, y = P.getY(i) + y0 + (ny - 1) * st / 2;
    P.setXYZ(i, x, y, skinH(x, y));
  }
  g.computeVertexNormals();
  S.skin = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xE8B89A, roughness: 0.8, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide, clippingPlanes: clips }));
  S.skin.renderOrder = 3; M.add(S.skin);
}
function blur(A, nx, ny, r) {
  var B = new Float32Array(A.length), C = new Float32Array(A.length), x, y, k, s, c;
  for (y = 0; y < ny; y++) for (x = 0; x < nx; x++) { s = 0; c = 0; for (k = -r; k <= r; k++) { var j = x + k; if (j >= 0 && j < nx) { s += A[y * nx + j]; c++; } } B[y * nx + x] = s / c; }
  for (y = 0; y < ny; y++) for (x = 0; x < nx; x++) { s = 0; c = 0; for (k = -r; k <= r; k++) { var j = y + k; if (j >= 0 && j < ny) { s += B[j * nx + x]; c++; } } C[y * nx + x] = s / c; }
  return C;
}
function skinH(x, y) {
  var K = S.sk, fx = Math.min(K.nx - 1.001, Math.max(0, (x - K.x0) / K.st)), fy = Math.min(K.ny - 1.001, Math.max(0, (y - K.y0) / K.st));
  var ix = Math.floor(fx), iy = Math.floor(fy), ax = fx - ix, ay = fy - iy, H = K.H, n = K.nx;
  return (H[iy * n + ix] * (1 - ax) + H[iy * n + ix + 1] * ax) * (1 - ay) + (H[(iy + 1) * n + ix] * (1 - ax) + H[(iy + 1) * n + ix + 1] * ax) * ay;
}
function skinN(x, y) {
  /* prob yüzü ~4 cm: normal bu genişlikte ortalanır */
  var e = 0.015, dx = (skinH(x + e, y) - skinH(x - e, y)) / (2 * e), dy = (skinH(x, y + e) - skinH(x, y - e)) / (2 * e);
  return new THREE.Vector3(-dx, -dy, 1).normalize();
}

/* prob pozu → çerçeve: C deri noktası, L uzun eksen (ekranda sağa), D ışın (derine), E düzlem normali */
function frame(p) {
  var C = new THREE.Vector3(p.x, p.y, skinH(p.x, p.y)), N = skinN(p.x, p.y);
  var L = new THREE.Vector3(1, 0, 0); L.addScaledVector(N, -L.dot(N)).normalize();
  if (S.B.lat > 0) L.negate();
  L.applyAxisAngle(N, THREE.MathUtils.degToRad(p.yaw) * (S.B.lat < 0 ? 1 : -1));
  var D = N.clone().negate().applyAxisAngle(L, THREE.MathUtils.degToRad(p.tilt) * (S.B.lat < 0 ? 1 : -1));
  var E = new THREE.Vector3().crossVectors(L, D).normalize();
  return { C: C, L: L, D: D, E: E, N: N };
}

function makeProbe(ghost) {
  var g = new THREE.Group();
  var mat = ghost ? new THREE.MeshBasicMaterial({ color: 0x7CE3F0, wireframe: true, transparent: true, opacity: 0.7 }) : new THREE.MeshStandardMaterial({ color: 0xE6ECEF, roughness: 0.35 });
  var face = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.012, 0.011), mat); face.position.y = 0.006; g.add(face);
  var neck = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.016, 0.016), mat); neck.position.y = 0.020; g.add(neck);
  var hand = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, 0.07, 16), mat); hand.position.y = 0.062; g.add(hand);
  if (!ghost) {
    /* işaret çentiği: ekranın soluna (lateral) denk gelen uç */
    var mk = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.006, 0.013), new THREE.MeshStandardMaterial({ color: 0x2F80ED })); mk.position.set(-0.0185, 0.012, 0); g.add(mk);
    var beam = new THREE.Mesh(new THREE.PlaneGeometry(0.038, 0.06).translate(0, -0.03, 0), new THREE.MeshBasicMaterial({ color: 0x5ad1e6, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
    beam.renderOrder = 4; g.add(beam); g.userData.beam = beam;
    g.traverse(function (o) { o.userData.probe = 1; });
  }
  return g;
}
function setProbeObj(o, p) {
  var f = frame(p), Y = f.D.clone().negate(), Z = new THREE.Vector3().crossVectors(f.L, Y);
  var m = new THREE.Matrix4().makeBasis(f.L, Y, Z); m.setPosition(f.C);
  o.matrixAutoUpdate = false; o.matrix.copy(m); o.matrixWorldNeedsUpdate = true;
  return f;
}

/* ---------- kesit ---------- */
function section(f) {
  var out = [];
  S.parts.forEach(function (p) {
    var pos = p.pos, idx = p.idx, n = p.n, d = p.d || (p.d = new Float32Array(n)), mn = 1, mx = -1, C = f.C, E = f.E;
    for (var i = 0; i < n; i++) { var v = (pos[i * 3] - C.x) * E.x + (pos[i * 3 + 1] - C.y) * E.y + (pos[i * 3 + 2] - C.z) * E.z; if (v === 0) v = 1e-9; d[i] = v; if (v < mn) mn = v; if (v > mx) mx = v; }
    if (mn > 0 || mx < 0) return;
    var adj = new Map(), P = new Map();
    function key(a, b) { return a < b ? a * n + b : b * n + a; }
    function pt(a, b) {
      var k = key(a, b); if (P.has(k)) return k;
      var lo = Math.min(a, b), hi = Math.max(a, b), s = d[lo] / (d[lo] - d[hi]);
      var x = pos[lo * 3] + s * (pos[hi * 3] - pos[lo * 3]), y = pos[lo * 3 + 1] + s * (pos[hi * 3 + 1] - pos[lo * 3 + 1]), z = pos[lo * 3 + 2] + s * (pos[hi * 3 + 2] - pos[lo * 3 + 2]);
      var dx = x - C.x, dy = y - C.y, dz = z - C.z;
      P.set(k, [dx * f.L.x + dy * f.L.y + dz * f.L.z, dx * f.D.x + dy * f.D.y + dz * f.D.z]); return k;
    }
    function link(a, b) { (adj.get(a) || adj.set(a, []).get(a)).push(b); (adj.get(b) || adj.set(b, []).get(b)).push(a); }
    for (var t = 0; t < idx.length; t += 3) {
      var a = idx[t], b = idx[t + 1], c = idx[t + 2], ks = [];
      if ((d[a] > 0) !== (d[b] > 0)) ks.push(pt(a, b));
      if ((d[b] > 0) !== (d[c] > 0)) ks.push(pt(b, c));
      if ((d[c] > 0) !== (d[a] > 0)) ks.push(pt(c, a));
      if (ks.length === 2) link(ks[0], ks[1]);
    }
    var seen = new Set(), loops = [];
    adj.forEach(function (_, k0) {
      if (seen.has(k0)) return; var path = [k0], prev = -1, cur = k0; seen.add(k0);
      for (var g = 0; g < 100000; g++) {
        var nb = adj.get(cur), nx = nb[0] === prev && nb.length > 1 ? nb[1] : nb[0];
        if (nx === undefined || nx === k0 || seen.has(nx)) break; seen.add(nx); path.push(nx); prev = cur; cur = nx;
      }
      if (path.length > 2) loops.push(path.map(function (k) { return P.get(k); }));
    });
    if (loops.length) {
      var cx = 0, cy = 0, cn = 0; loops.forEach(function (l) { l.forEach(function (q) { cx += q[0]; cy += q[1]; cn++; }); });
      out.push({ id: p.id, kind: p.kind, loops: loops, c: [cx / cn, cy / cn] });
    }
  });
  return out;
}

/* paketteki sinir yolu şematiktir; kesitte femoral sinir iliopsoasın üstünden ≤7 mm uzaktaysa kasın yüzüne oturtulur
   (literatür: sinir fasya iliakanın altında, iliopsoasın üzerindedir) */
function seat(sec) {
  var nv = sec.find(function (o) { return o.id === 'n:fn'; }); if (!nv) return;
  var ip = sec.filter(function (o) { return o.id === 'ili' || o.id === 'pso'; }), ry = 0.0022;
  var tb = null; [-0.003, 0, 0.003].forEach(function (d) { var t = topT(ip, nv.c[0] + d); if (t != null && t > nv.c[1] && (tb == null || t < tb)) tb = t; });
  if (tb != null) { var gap = tb - (nv.c[1] + ry); if (gap > 0 && gap < 0.007) nv.c[1] = tb - ry - 0.0003; }
}

/* ---------- uzman pozuna yakınlık ---------- */
function match(p) {
  var U = S.B.uzman, T = S.B.tol;
  var dpos = Math.hypot(p.x - U.x, p.y - U.y) * 1000, dyaw = ((p.yaw - U.yaw + 540) % 360) - 180, dtilt = p.tilt - U.tilt;
  var e = Math.max(dpos / T.pos, Math.abs(dyaw) / T.yaw, Math.abs(dtilt) / T.tilt);
  /* yaklaşma yeterli: toleransın YAKIN katı içinde gerçek kare ve iğne/LA görünür; uzaklaşınca kesite dönülür */
  return { e: e, dpos: dpos, dx: (U.x - p.x) * 1000, dy: (U.y - p.y) * 1000, dyaw: dyaw, dtilt: dtilt,
    prox: 1 - smooth(YAKIN, YAKIN + 2.2, e), alpha: 1 - smooth(YAKIN, YAKIN + 0.6, e), ok: e <= YAKIN };
}
var YAKIN = 1.8;
function smooth(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

function hints(m) {
  var H = [], B = S.B, T = B.tol, med = B.lat < 0 ? 1 : -1;
  var ok = m.dpos <= T.pos * YAKIN;
  if (ok) H.push([1, w('Konum: inguinal kıvrımda, arter ile sinir görüntüde', 'Position: at the inguinal crease, artery and nerve in view')]);
  else {
    var parts = [];
    if (Math.abs(m.dx) > 3) parts.push(Math.round(Math.abs(m.dx)) + ' mm ' + (m.dx * med > 0 ? w('mediale', 'medially') : w('laterale', 'laterally')));
    if (Math.abs(m.dy) > 3) parts.push(Math.round(Math.abs(m.dy)) + ' mm ' + (m.dy > 0 ? w('kraniale', 'cranially') : w('kaudale', 'caudally')));
    H.push([0, w('Probu ', 'Slide the probe ') + parts.join(w(' ve ', ' and ')) + w(' kaydır.', '.')]);
  }
  if (Math.abs(m.dyaw) <= T.yaw * YAKIN) H.push([1, w('Yön: kıvrıma paralel, transvers', 'Orientation: parallel to the crease, transverse')]);
  else H.push([0, w('Probu ', 'Rotate the probe ') + Math.round(Math.abs(m.dyaw)) + '° ' + (m.dyaw > 0 ? w('lateral ucu kraniale gelecek şekilde', 'bringing the lateral end cranially') : w('lateral ucu kaudale gelecek şekilde', 'bringing the lateral end caudally')) + w(' döndür; uzun eksen kıvrıma paralel olsun.', ' so the long axis lies parallel to the crease.')]);
  if (Math.abs(m.dtilt) <= T.tilt * YAKIN) H.push([1, w('Eğim: deriye dik ya da hafif kranial; sinir en parlak görünüyor', 'Tilt: perpendicular or slightly cranial; the nerve looks brightest')]);
  else H.push([0, w('Işını ', 'Tilt the beam ') + Math.round(Math.abs(m.dtilt)) + '° ' + (m.dtilt > 0 ? w('kaudale eğ', 'caudally') : w('kraniale eğ', 'cranially')) + w('; sap deriye dik olsun.', ' so the handle is perpendicular to the skin.')]);
  return H;
}

/* ---------- çizim: ultrason ---------- */
function drawUS(now) {
  var g = S.cx, W = 505, Hh = 490, k = Hh / S.depth, half = 19 * k, cx0 = W / 2;
  var m = S.m, sec = S.sec, alpha = S.real ? S.alpha : 0;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, Hh);

  /* kesit → piksel; uzman pozunda gerçek karenin işaretlerine doğru ölçek/kaydırma (dönme yok) */
  var tr = { s: 1, tx: 0, ty: 0 };
  var nv = sec.find(function (o) { return o.id === 'n:fn'; }), ar = sec.find(function (o) { return o.id === 'fa'; }) || sec.find(function (o) { return o.id === 'eia'; });
  if (alpha > 0 && nv && ar && S.img) {
    var A = S.B.anchor, p1 = [cx0 + nv.c[0] * 1000 * k, nv.c[1] * 1000 * k], p2 = [cx0 + ar.c[0] * 1000 * k, ar.c[1] * 1000 * k];
    var sc = Math.max(0.5, Math.min(2, (A.a[0] - A.n[0]) / Math.max(20, p2[0] - p1[0])));
    var mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2, ix = (A.n[0] + A.a[0]) / 2, iy = (A.n[1] + A.a[1]) / 2;
    var a = smooth(0, 1, alpha); tr = { s: 1 + (sc - 1) * a, tx: (ix - mx * sc) * a, ty: (iy - my * sc) * a };
  }
  g.save();
  g.beginPath(); g.rect(cx0 - half, 0, 2 * half, Hh); g.clip();
  g.setTransform(tr.s, 0, 0, tr.s, tr.tx, tr.ty);
  function P(q) { return [cx0 + q[0] * 1000 * k, q[1] * 1000 * k]; }
  function path(o, scale) {
    g.beginPath();
    o.loops.forEach(function (l) {
      l.forEach(function (q, i) { var p = P(q); if (scale) { var c = P(o.c); p = [c[0] + (p[0] - c[0]) * scale, c[1] + (p[1] - c[1]) * scale]; } i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); });
      g.closePath();
    });
  }
  /* ciltaltı ve bağ dokusu */
  var bg = g.createLinearGradient(0, 0, 0, Hh); bg.addColorStop(0, '#363636'); bg.addColorStop(0.25, '#272727'); bg.addColorStop(1, '#1b1b1b');
  g.fillStyle = bg; g.fillRect(cx0 - half - 400, 0, 2 * half + 800, Hh * 3);
  g.save(); g.globalAlpha = 0.14; g.fillStyle = S.stri; g.fillRect(cx0 - half, 0, 2 * half, Hh); g.restore();
  /* kaslar */
  sec.filter(function (o) { return o.kind === 'dm' || o.kind === 'sm'; }).forEach(function (o) {
    path(o); g.fillStyle = '#626262'; g.fill('evenodd'); g.save(); g.clip('evenodd'); g.globalAlpha = 0.7; g.fillStyle = S.stri; g.fillRect(-400, -400, 1400, 1400); g.restore();
    g.strokeStyle = '#7a7a7a'; g.lineWidth = 1.2; g.stroke();
  });
  /* fasya lata: yapıların üst zarfı, geniş pencerede düzleştirilmiş, ~2 mm üstte */
  fasLata(g, P, sec.filter(function (o) { return o.kind !== 'bone' && o.kind !== 'nv'; }));
  /* fasya iliaka: lateralde iliopsoas yüzü → sinirin üstü → femoral damarların derini */
  fasIliaca(g, P, sec);
  /* damarlar: anekoik lümen, parlak duvar, arkasında akustik güçlenme; arter atımı */
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var puls = reduce ? 1 : 1 + 0.045 * Math.max(0, Math.sin(now / 1000 * 2 * Math.PI * 1.2));
  sec.filter(function (o) { return o.kind === 'art' || o.kind === 'ven'; }).forEach(function (o) {
    var sc = o.kind === 'art' ? puls : 1, c = P(o.c);
    var eg = g.createLinearGradient(0, c[1], 0, c[1] + 140); eg.addColorStop(0, 'rgba(255,255,255,.10)'); eg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = eg; g.fillRect(c[0] - 40, c[1], 80, 140);
    path(o, sc); g.fillStyle = '#050505'; g.fill('evenodd'); g.strokeStyle = '#a5a5a5'; g.lineWidth = 2; g.stroke();
  });
  /* sinirler: femoral sinir yassı-oval, bal peteği; diğerleri küçük parlak nokta */
  sec.filter(function (o) { return o.kind === 'nv'; }).forEach(function (o) {
    var c = P(o.c);
    g.save(); g.translate(c[0], c[1]);
    var rx = (o.id === 'n:fn' ? 4.5 : 1.4) * k, ry = (o.id === 'n:fn' ? 2.2 : 1.0) * k;
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = '#cfcfcf'; g.fill();
    if (o.id === 'n:fn') { g.save(); g.clip(); g.fillStyle = S.honey; g.fillRect(-rx, -ry, 2 * rx, 2 * ry); g.restore(); g.strokeStyle = '#f5f5f5'; g.lineWidth = 2; g.stroke(); }
    g.restore();
  });
  /* benek, derinlik zayıflaması, deri çizgisi */
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = S.noise; g.fillRect(0, 0, W, Hh); g.globalCompositeOperation = 'source-over';
  var at = g.createLinearGradient(0, 0, 0, Hh); at.addColorStop(0, 'rgba(0,0,0,0)'); at.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = at; g.fillRect(0, 0, W, Hh);
  g.fillStyle = 'rgba(235,235,235,.85)'; g.fillRect(cx0 - half, 0, 2 * half, 3);
  g.restore();

  /* etiketler (model kesiti) */
  if (S.labels && alpha < 0.6) {
    g.save(); g.globalAlpha = 1 - alpha / 0.6; g.font = '600 13px system-ui,sans-serif'; g.textAlign = 'center';
    var done = {};
    sec.forEach(function (o) {
      var nm = NAMES[o.id]; if (!nm) return; var t = w(nm[0], nm[1]); if (done[t]) return; done[t] = 1;
      var c = P(o.c); c = [c[0] * tr.s + tr.tx, c[1] * tr.s + tr.ty];
      if (c[0] < cx0 - half + 10 || c[0] > cx0 + half - 10 || c[1] < 14 || c[1] > Hh - 8) return;
      var col = o.kind === 'art' ? '#ff6b6b' : o.kind === 'ven' ? '#7fa8ff' : o.kind === 'nv' ? '#F2C94C' : '#e9e1cf';
      lbl(g, t, c[0], c[1] - (o.kind === 'nv' ? 14 : 0), col);
    });
    g.restore();
  }
  /* gerçek kare */
  if (alpha > 0 && S.img) {
    g.save(); g.globalAlpha = smooth(0.15, 1, alpha); g.drawImage(S.img, 0, 0, W, Hh);
    if (S.labels && alpha > 0.6) {
      g.globalAlpha = smooth(0.6, 1, alpha); g.font = '600 13px system-ui,sans-serif'; g.textAlign = 'center';
      S.B.lab.forEach(function (l) { var col = { n: '#F2C94C', v: '#ff6b6b', ve: '#7fa8ff', m: '#e9e1cf', o: '#ffffff' }[l[0]]; lbl(g, w(l[3], l[4]), l[1], l[2], col, l[0] === 'o'); });
    }
    g.restore();
    if (S.anim) drawAnim(g, now);
  }
  /* derinlik cetveli ve işaret noktası */
  g.fillStyle = '#9fb3ba'; g.font = '12px system-ui,sans-serif'; g.textAlign = 'right';
  if (alpha < 0.5) for (var cm = 1; cm * 10 < S.depth; cm++) { var y = cm * 10 * k; g.fillRect(W - 10, y - 1, 8, 2); g.fillText(cm + ' cm', W - 14, y + 4); }
  g.beginPath(); g.arc(cx0 - half + 10, 12, 4, 0, Math.PI * 2); g.fillStyle = '#2F80ED'; g.fill();
}
function topT(objs, sm) {
  var best = null;
  objs.forEach(function (o) { o.loops.forEach(function (l) { for (var i = 0; i < l.length; i++) { var a = l[i], b = l[(i + 1) % l.length]; if ((a[0] - sm) * (b[0] - sm) <= 0 && a[0] !== b[0]) { var t = a[1] + (sm - a[0]) / (b[0] - a[0]) * (b[1] - a[1]); if (t > 0.0005 && (best == null || t < best)) best = t; } } }); });
  return best;
}
function fasLata(g, P, objs) {
  var S0 = [], st = 0.0005;
  for (var sm = -0.0195; sm <= 0.0195 + 1e-9; sm += st) S0.push([sm, topT(objs, sm)]);
  var T1 = S0.map(function (q, i) { var m = null; for (var j = -16; j <= 16; j++) { var r = S0[i + j]; if (r && r[1] != null && (m == null || r[1] < m)) m = r[1]; } return m; });
  var T2 = T1.map(function (t, i) { var a = 0, c = 0; for (var j = -12; j <= 12; j++) { var r = T1[i + j]; if (r != null) { a += r; c++; } } return c ? a / c : null; });
  g.save(); g.strokeStyle = '#d6d6d6'; g.globalAlpha = 0.7; g.lineWidth = 2; g.beginPath(); var pen = false;
  T2.forEach(function (t, i) { if (t == null) { pen = false; return; } var raw = S0[i][1], tt = Math.min(t, raw == null ? t : raw) - 0.002; if (tt < 0.003) tt = 0.003; var p = P([S0[i][0], tt]); pen ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); pen = true; });
  g.stroke(); g.restore();
}
function fasIliaca(g, P, sec) {
  var nv = sec.find(function (o) { return o.id === 'n:fn'; }); if (!nv) return;
  var ar = sec.find(function (o) { return o.id === 'fa'; }) || sec.find(function (o) { return o.id === 'eia'; });
  var ip = sec.filter(function (o) { return o.id === 'ili' || o.id === 'pso'; });
  var ns = nv.c[0], nt = nv.c[1] - 0.0022 - 0.0012, sL = ns - 0.012, tL = topT(ip, sL);
  var pts = [[sL - 0.012, (topT(ip, sL - 0.012) || tL || nt + 0.002)], [sL, tL || nt + 0.0015], [ns - 0.005, nt + 0.0008], [ns, nt], [ns + 0.005, nt + 0.0006]];
  if (ar) { var ab = ar.loops[0].reduce(function (m, q) { return Math.max(m, q[1]); }, 0); pts.push([ar.c[0] - 0.004, ab + 0.0012], [ar.c[0] + 0.004, ab + 0.0015]); }
  else pts.push([ns + 0.012, nt + 0.002]);
  g.save(); g.strokeStyle = '#efefef'; g.lineWidth = 2.6; g.globalAlpha = 0.95; g.beginPath();
  var q = pts.map(P); g.moveTo(q[0][0], q[0][1]);
  for (var i = 1; i < q.length - 1; i++) { var mx = (q[i][0] + q[i + 1][0]) / 2, my = (q[i][1] + q[i + 1][1]) / 2; g.quadraticCurveTo(q[i][0], q[i][1], mx, my); }
  g.lineTo(q[q.length - 1][0], q[q.length - 1][1]); g.stroke(); g.restore();
}
function fasLine(g, P, fn, col, lw, a) {
  var pts = [];
  for (var sm = -0.0195; sm <= 0.0195; sm += 0.0005) { var t = fn(sm); pts.push(t == null ? null : P([sm, t])); }
  /* yumuşat */
  var sm2 = pts.map(function (p, i) { if (!p) return null; var x = 0, y = 0, c = 0; for (var j = -3; j <= 3; j++) { var q = pts[i + j]; if (q) { x += q[0]; y += q[1]; c++; } } return [x / c, y / c]; });
  g.save(); g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath();
  var pen = false; sm2.forEach(function (p) { if (!p) { pen = false; return; } pen ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); pen = true; });
  g.stroke(); g.restore();
}
function lbl(g, t, x, y, col, plain) {
  if (plain) { g.fillStyle = col; g.fillText(t, x, y); return; }
  var wd = g.measureText(t).width + 14;
  g.fillStyle = 'rgba(8,14,18,.78)'; g.strokeStyle = col; g.lineWidth = 1.4;
  g.beginPath(); g.roundRect(x - wd / 2, y - 11, wd, 22, 11); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.fillText(t, x, y + 4.5);
}

/* iğne ve evreli LA yayılımı (gerçek kare üzerinde; 3B ile eş zamanlı) */
var EV = [
  [0, 3000, ['İğne lateralden düzlem içi ilerler, fasya iliakayı deler.', 'The needle advances in plane from lateral and pierces the fascia iliaca.']],
  [3000, 5200, ['1. Test dozu: LA fasya iliakanın altında, sinirin lateral kenarında görünür.', '1. Test dose: LA appears under the fascia iliaca at the lateral edge of the nerve.']],
  [5200, 7800, ['2. LA fasya iliaka ile iliopsoas arasında açılır, siniri kaldırır.', '2. LA opens between fascia iliaca and iliopsoas, lifting the nerve.']],
  [7800, 11000, ['3. LA fasya iliakanın altında siniri çevreler ve arterin lateralinde kalır; arter lümenine geçmez.', '3. LA surrounds the nerve under the fascia iliaca and stays lateral to the artery; it does not enter the lumen.']]
];
function drawAnim(g, now) {
  var t = now - S.anim.t0, B = S.B, n0 = B.needle[0], tip = B.tip, la = B.la;
  var u = Math.min(1, t / 3000), nx = n0[0] + (tip[0] - n0[0]) * u, ny = n0[1] + (tip[1] - n0[1]) * u;
  var ph = t < 3000 ? 0 : t < 5200 ? 0.28 : t < 7800 ? 0.28 + 0.4 * smooth(5200, 7800, t) : 0.68 + 0.6 * smooth(7800, 11000, t);
  if (t >= 3000 && t < 5200) ph = 0.28 * smooth(3000, 5200, t);
  if (ph > 0) {
    /* LA fasya iliakanın altında sinirin çevresinde ve arterin lateralinde kalır: medial kenar arter duvarının 10 px lateralinde sabit,
       büyüdükçe laterale açılır; arter lümeni ayrıca kırpma ile dışarıda bırakılır */
    var A = B.art, lim = A.cx - A.r - 10, rx = la.rx * 1.3 * ph, ry = la.ry * 1.3 * Math.max(ph, 0.35), cx = Math.min(la.cx, lim - rx);
    g.save();
    g.beginPath(); g.rect(0, 0, 505, 490); g.arc(A.cx, A.cy, A.r + 8, 0, Math.PI * 2, true); g.clip('evenodd');
    g.translate(cx, la.cy);
    var rg = g.createRadialGradient(0, 0, 2, 0, 0, rx); rg.addColorStop(0, 'rgba(39,174,96,.55)'); rg.addColorStop(1, 'rgba(39,174,96,.12)');
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    g.fillStyle = rg; g.fill(); g.setLineDash([5, 4]); g.strokeStyle = '#27AE60'; g.lineWidth = 1.5; g.stroke(); g.restore();
  }
  g.save(); g.strokeStyle = '#eef3f6'; g.lineWidth = 3; g.shadowColor = '#fff'; g.shadowBlur = 6;
  g.beginPath(); g.moveTo(n0[0], n0[1]); g.lineTo(nx, ny); g.stroke();
  g.beginPath(); g.arc(nx, ny, 3.5, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill(); g.restore();
  var ev = EV.filter(function (e) { return t >= e[0]; }).pop();
  if (ev) { g.font = '600 13px system-ui,sans-serif'; g.textAlign = 'left'; wrapText(g, w(ev[2][0], ev[2][1]), 12, 30, 480); }
  /* 3B */
  var f = S.f, la3 = S.la3d;
  if (la3) {
    S.ndl.visible = true; S.ndl.position.copy(la3.entry); S.ndl.lookAt(S.M.localToWorld(la3.tip.clone())); S.ndl.scale.set(1, 1, la3.len * Math.max(0.001, u));
    S.ndl.matrixAutoUpdate = true;
    S.la3.visible = ph > 0; var r = Math.max(0.001, ph);
    /* 3B: LA'nın medial kenarı femoral arterin lateral duvarından 2 mm uzakta kalır */
    var hw = 0.012 * r, cs = la3.ts + 0.004 * r; if (la3.lim != null) cs = Math.min(cs, la3.lim - hw);
    S.la3.position.copy(f.C).addScaledVector(f.L, cs).addScaledVector(f.D, la3.tt);
    S.la3.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(f.L, f.E, f.D.clone().negate()));
    S.la3.scale.set(hw, 0.018 * r, 0.005 * Math.max(r, 0.4));
  }
}
function wrapText(g, s, x, y, mw) {
  var words = s.split(' '), line = '', lines = [];
  words.forEach(function (wd) { var tl = line ? line + ' ' + wd : wd; if (g.measureText(tl).width > mw) { lines.push(line); line = wd; } else line = tl; });
  lines.push(line);
  var h = lines.length * 18 + 10; g.fillStyle = 'rgba(8,14,18,.82)'; g.fillRect(x - 6, y - 16, mw + 12, h);
  g.fillStyle = '#fff'; lines.forEach(function (l, i) { g.fillText(l, x, y + i * 18); });
}

/* ---------- arayüz ---------- */
function bindUI() {
  var R = S.root, c3 = R.querySelector('.svp-c3');
  var ry = R.querySelector('.r-yaw'), rt = R.querySelector('.r-tilt'), rd = R.querySelector('.r-dep');
  function syncSliders() { ry.value = S.pose.yaw; rt.value = S.pose.tilt; rd.value = S.depth; R.querySelector('.o-yaw').textContent = Math.round(S.pose.yaw) + '°'; R.querySelector('.o-tilt').textContent = Math.round(S.pose.tilt) + '°'; R.querySelector('.o-dep').textContent = (S.depth / 10) + ' cm'; }
  S.syncSliders = syncSliders; syncSliders();
  ry.oninput = function () { S.pose.yaw = +ry.value; changed(); };
  rt.oninput = function () { S.pose.tilt = +rt.value; changed(); };
  rd.oninput = function () { S.depth = +rd.value; syncSliders(); };
  function tog(sel, prop, after) { var b = R.querySelector(sel); b.onclick = function () { S[prop] = !S[prop]; b.setAttribute('aria-pressed', S[prop]); if (after) after(); }; }
  tog('.b-ghost', 'ghost', function () { S.ghostP.visible = S.ghost; });
  tog('.b-lab', 'labels'); tog('.b-cut', 'cut', changed);
  /* gerçek kare anahtarı: durumu yazıyla gösterir (önceki "Gerçek kareye geç" etiketi dokununca kareyi kapatıyordu) */
  function realLabel() { R.querySelector('.b-real').textContent = S.real ? w('Uzman pozunda gerçek kare: açık', 'Real frame at expert pose: on') : w('Uzman pozunda gerçek kare: kapalı', 'Real frame at expert pose: off'); }
  S.realLabel = realLabel; realLabel();
  tog('.b-real', 'real', function () { S.anim = null; realLabel(); changed(); });
  R.querySelector('.z-in').onclick = function () { S.orb.r = clamp(S.orb.r * 0.85, 0.15, 0.8); };
  R.querySelector('.z-out').onclick = function () { S.orb.r = clamp(S.orb.r / 0.85, 0.15, 0.8); };
  R.querySelector('.b-rst').onclick = function () { S.pose = Object.assign({}, S.B.start); S.anim = null; S.snap = false; S.locked = false; S.real = true; R.querySelector('.b-real').setAttribute('aria-pressed', 'true'); S.realLabel(); changed(); };
  R.querySelector('.b-ndl').onclick = function () { if (S.m && S.m.ok) { S.anim = { t0: performance.now() }; prepNeedle3d(); } };

  /* sürükleme: probta → kaydır; boşlukta → kamerayı çevir */
  var ray = new THREE.Raycaster(), mv = new THREE.Vector2(), drag = null;
  function ndc(e) { var r = c3.getBoundingClientRect(); mv.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(mv, S.cam); }
  function skinHit() { var h = ray.intersectObject(S.skin, false)[0]; return h ? S.M.worldToLocal(h.point.clone()) : null; }
  /* parmak/fare: "prob" kipinde deriye her dokunuş probu kaydırır (göreli); "kamera" kipinde çevirir;
     "oto" (fare) kipinde proba yakın başlayan sürükleme probu, uzak olan kamerayı oynatır */
  function fingLabel() { var b = R.querySelector('.b-fing'); b.textContent = S.fmode === 'kamera' ? w('Parmak: kamera', 'Finger: camera') : w('Parmak: prob', 'Finger: probe'); b.setAttribute('aria-pressed', S.fmode !== 'kamera'); }
  fingLabel();
  R.querySelector('.b-fing').onclick = function () { S.fmode = S.fmode === 'kamera' ? 'prob' : 'kamera'; fingLabel(); };
  c3.addEventListener('pointerdown', function (e) {
    ndc(e); try { c3.setPointerCapture(e.pointerId); } catch (_) {}
    S.snap = false;
    var sh = skinHit(), onP = ray.intersectObject(S.probe, true).length > 0;
    if (!onP && sh && Math.hypot(sh.x - S.pose.x, sh.y - S.pose.y) < 0.035) onP = true;
    var probe = S.fmode === 'prob' || (S.fmode === 'oto' && onP);
    if (S.fmode === 'kamera') probe = false;
    drag = probe ? { mode: 'p', ox: sh ? S.pose.x - sh.x : null, oy: sh ? S.pose.y - sh.y : null } : { mode: 'o', x: e.clientX, y: e.clientY };
    c3.style.cursor = drag.mode === 'p' ? 'grabbing' : 'move';
  });
  c3.addEventListener('pointermove', function (e) {
    if (!drag) { ndc(e); c3.style.cursor = ray.intersectObject(S.probe, true).length ? 'grab' : 'default'; return; }
    if (drag.mode === 'p') {
      ndc(e); var h = skinHit(); if (!h) return;
      if (drag.ox == null) { drag.ox = S.pose.x - h.x; drag.oy = S.pose.y - h.y; return; }
      S.pose.x = clamp(h.x + drag.ox, -0.075, 0.06); S.pose.y = clamp(h.y + drag.oy, -0.115, 0.115); changed();
    }
    else { S.orb.th -= (e.clientX - drag.x) * 0.008; S.orb.ph = clamp(S.orb.ph - (e.clientY - drag.y) * 0.008, 0.15, 1.45); drag.x = e.clientX; drag.y = e.clientY; }
  });
  S.cancelDrag = function () { drag = null; c3.style.cursor = 'default'; };
  function endDrag() { if (drag && drag.mode === 'p') trySnap(); drag = null; c3.style.cursor = 'default'; }
  c3.addEventListener('pointerup', endDrag); c3.addEventListener('pointercancel', endDrag);
  /* yön tuşları: basılı tutunca tekrar eder */
  var rep = null;
  function step(a) {
    var p = S.pose, med = S.B.lat < 0 ? 1 : -1;
    if (a === 'y+') p.y += 0.002; else if (a === 'y-') p.y -= 0.002; else if (a === 'x+') p.x += 0.002 * med; else if (a === 'x-') p.x -= 0.002 * med;
    else if (a === 'r+') p.yaw += 3; else if (a === 'r-') p.yaw -= 3; else if (a === 't+') p.tilt += 2; else if (a === 't-') p.tilt -= 2;
    p.x = clamp(p.x, -0.075, 0.06); p.y = clamp(p.y, -0.115, 0.115); p.yaw = clamp(p.yaw, -90, 90); p.tilt = clamp(p.tilt, -40, 40); changed();
  }
  [].forEach.call(R.querySelectorAll('.svp-pad button'), function (b) {
    var a = b.getAttribute('data-a');
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); S.snap = false; step(a); clearInterval(rep); var t0 = setTimeout(function () { rep = setInterval(function () { step(a); }, 70); }, 300); b._t = t0; });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, function () { clearTimeout(b._t); if (rep) { clearInterval(rep); rep = null; } if (ev === 'pointerup') trySnap(); }); });
    b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); step(a); trySnap(); } });
  });
  R.querySelector('.b-snap').onclick = function () { S.snap = true; };
  ry.addEventListener('change', trySnap); rt.addEventListener('change', trySnap);
  c3.addEventListener('wheel', function (e) { e.preventDefault(); S.orb.r = clamp(S.orb.r * (1 + Math.sign(e.deltaY) * 0.1), 0.15, 0.8); }, { passive: false });
  S.onkey = function (e) {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'range') return;
    var p = S.pose, st = 0.002, u = true;
    switch (e.key) {
      case 'ArrowLeft': p.x -= st; break; case 'ArrowRight': p.x += st; break; case 'ArrowUp': p.y += st; break; case 'ArrowDown': p.y -= st; break;
      case 'q': case 'Q': p.yaw -= 3; break; case 'e': case 'E': p.yaw += 3; break; case 'w': case 'W': p.tilt += 2; break; case 's': case 'S': p.tilt -= 2; break;
      default: u = false;
    }
    if (u) { e.preventDefault(); S.snap = false; p.yaw = clamp(p.yaw, -90, 90); p.tilt = clamp(p.tilt, -40, 40); changed(); }
  };
  window.addEventListener('keydown', S.onkey);
}
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function changed() { S.dirty = true; S.syncSliders(); }
/* yakalama: bırakıldığında uzman pozuna toleransın 1,8 katı kadar yakınsa prob yumuşakça yerine oturur */
function trySnap() { if (match(S.pose).e <= YAKIN) S.snap = true; }

function prepNeedle3d() {
  var f = S.f, nv = S.sec.find(function (o) { return o.id === 'n:fn'; });
  if (!nv) { S.la3d = null; return; }
  var ts = nv.c[0] - 0.005, tt = nv.c[1], es = -0.026;
  var tip = f.C.clone().addScaledVector(f.L, ts).addScaledVector(f.D, tt), entry = f.C.clone().addScaledVector(f.L, es).addScaledVector(f.D, 0.002);
  var ar = S.sec.find(function (o) { return o.id === 'fa'; }) || S.sec.find(function (o) { return o.id === 'eia'; }), lim = null;
  if (ar) { lim = Infinity; ar.loops.forEach(function (l) { l.forEach(function (q) { if (q[0] < lim) lim = q[0]; }); }); lim -= 0.002; }
  S.la3d = { tip: tip, entry: entry, len: tip.distanceTo(entry), ts: ts, tt: tt, lim: lim };
}

function resize() {
  var box = S.root.querySelector('.svp-3d'), w0 = box.clientWidth, h0 = box.clientHeight;
  S.renderer.setSize(w0, h0, false); S.cam.aspect = w0 / Math.max(1, h0); S.cam.updateProjectionMatrix();
}

function loop() {
  S.raf = requestAnimationFrame(loop);
  var now = performance.now();
  if (S.snap) {
    var U = S.B.uzman, p = S.pose, k = 0.18, done = true;
    ['x', 'y', 'yaw', 'tilt'].forEach(function (q) { var d = U[q] - p[q]; if (Math.abs(d) > (q === 'x' || q === 'y' ? 0.0002 : 0.3)) { p[q] += d * k; done = false; } else p[q] = U[q]; });
    if (done) { S.snap = false; S.locked = true; }
    changed();
  }
  if (S.dirty) {
    S.dirty = false;
    S.f = setProbeObj(S.probe, S.pose);
    S.sec = section(S.f);
    /* dış iliak parçaları femoral damarla üst üste binerse kesitte yalnız femoral damar kalır */
    var ids = S.sec.map(function (o) { return o.id; });
    S.sec = S.sec.filter(function (o) { return !(o.id === 'eia' && ids.indexOf('fa') > -1) && !(o.id === 'eiv' && ids.indexOf('fv') > -1); });
    seat(S.sec);
    S.m = match(S.pose);
    /* 3B kesit: prob düzleminin kranial yarısı kaldırılır */
    if (S.cut) { var nW = S.f.E.clone().negate().transformDirection(S.M.matrixWorld), cW = S.f.C.clone().applyMatrix4(S.M.matrixWorld); S.clip.setFromNormalAndCoplanarPoint(nW, cW); }
    else S.clip.set(new THREE.Vector3(0, 1, 0), 10);
    var R = S.root, m = S.m;
    R.querySelector('.svp-qb i').style.width = Math.round(m.prox * 100) + '%';
    R.querySelector('.svp-qb').classList.toggle('ok', m.ok);
    var pc = Math.round(m.prox * 100); S.pc = pc;
    R.querySelector('.svp-qt').textContent = m.ok ? w('%100 · Uzman pozundasın', '100% · At the expert pose') : w('Uzman pozuna yakınlık: %' + pc + (pc < 50 ? ' (%50\'de prob kendiliğinden oturur)' : ''), 'Closeness to expert pose: ' + pc + '%' + (pc < 50 ? ' (the probe settles itself at 50%)' : ''));
    R.querySelector('.svp-hint').innerHTML = hints(m).map(function (h) { return '<li class="' + (h[0] ? 'ok' : '') + '">' + (h[0] ? '✓ ' : '→ ') + h[1] + '</li>'; }).join('');
    R.querySelector('.b-ndl').disabled = !(m.ok && S.real);
    if (!m.ok && S.anim) { S.anim = null; }
    /* uzman bölgesine girince iğne ve LA kendiliğinden oynar (bir kez); düğme tekrar oynatır */
    if (m.ok && !S.wasOk && S.real && !S.anim) { S.anim = { t0: performance.now() + 600 }; prepNeedle3d(); }
    S.wasOk = m.ok;
    /* yakınlık %50'yi geçince prob kendiliğinden uzman pozuna oturur; oturduktan sonra %35'in altına uzaklaşana dek yeniden çekilmez */
    if (S.locked && m.prox < 0.35) S.locked = false;
    if (!S.snap && !S.locked && m.prox > 0.5) { S.snap = true; if (S.cancelDrag) S.cancelDrag(); }
    if (!S.anim) { S.ndl.visible = false; S.la3.visible = false; }
  }
  /* yumuşak geçiş */
  var target = S.real ? S.m.alpha : 0; S.alpha += (target - S.alpha) * 0.12; if (Math.abs(target - S.alpha) < 0.002) S.alpha = target;
  S.root.querySelector('.svp-mode').textContent = S.alpha > 0.5 ? w('Gerçek USG (uzman pozu)', 'Real ultrasound (expert pose)') : w('Modelden canlı kesit · %', 'Live section from model · ') + S.pc + (EN ? '%' : '');
  /* kamera */
  var o = S.orb; S.tgW.copy(o.tg).applyMatrix4(S.M.matrixWorld);
  S.cam.position.set(S.tgW.x + o.r * Math.sin(o.ph) * Math.sin(o.th), S.tgW.y + o.r * Math.cos(o.ph), S.tgW.z + o.r * Math.sin(o.ph) * Math.cos(o.th));
  S.cam.lookAt(S.tgW);
  S.renderer.render(S.scene, S.cam);
  drawUS(now);
}

/* ---------- desenler ---------- */
function makeNoise() {
  var c = document.createElement('canvas'); c.width = 256; c.height = 256; var g = c.getContext('2d'), d = g.createImageData(256, 256);
  for (var y = 0; y < 256; y++) for (var x = 0; x < 256; x++) {
    var v = Math.random(); v = 150 + 105 * Math.pow(v, 0.6) * (0.6 + 0.4 * Math.random());
    var i = (y * 256 + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  /* yanal çözünürlük düşük: benekleri yatay uzat */
  var c2 = document.createElement('canvas'); c2.width = 512; c2.height = 256; c2.getContext('2d').drawImage(c, 0, 0, 512, 256);
  return S.cx.createPattern(c2, 'repeat');
}
function makeStriation() {
  var c = document.createElement('canvas'); c.width = 128; c.height = 64; var g = c.getContext('2d');
  for (var i = 0; i < 26; i++) { g.strokeStyle = 'rgba(200,200,200,' + (0.25 + Math.random() * 0.35) + ')'; g.lineWidth = 1 + Math.random(); var y = Math.random() * 64; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(40, y - 3, 88, y + 3, 128, y); g.stroke(); }
  return S.cx.createPattern(c, 'repeat');
}
function makeHoney() {
  var c = document.createElement('canvas'); c.width = 12; c.height = 10; var g = c.getContext('2d');
  g.fillStyle = 'rgba(40,40,40,.75)'; g.beginPath(); g.ellipse(4, 4, 2.2, 1.6, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(10, 9, 2, 1.4, 0, 0, Math.PI * 2); g.fill();
  return S.cx.createPattern(c, 'repeat');
}

var CSS =
  '.svp{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;background:#0d161a;color:#E5EEF0;font:14px var(--font-body,system-ui,-apple-system,sans-serif)}' +
  '.svp-h{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid #22343b}' +
  '.svp-tag{font-size:12px;font-weight:600;padding:2px 8px;border-radius:9px;background:#3b2f12;color:#F2C94C}' +
  '.svp-m{flex:1;min-height:0;display:flex;gap:8px;padding:8px}' +
  '.svp-3d{flex:1.15;position:relative;min-width:0;border-radius:10px;overflow:hidden;background:#0a1215}' +
  '.svp-3d canvas{width:100%;height:100%;display:block;touch-action:none}' +
  '.svp-load{position:absolute;inset:0;display:grid;place-items:center;color:#9AADB4}' +
  '.svp-z{position:absolute;right:8px;top:8px;display:flex;flex-direction:column;gap:6px}.svp-z button{width:44px;height:44px;border-radius:22px;border:1px solid #2c444c;background:rgba(21,36,43,.9);color:#E5EEF0;font-size:22px;cursor:pointer}' +
  '.svp-help{position:absolute;left:10px;bottom:8px;right:10px;font-size:13px;color:#9AADB4;pointer-events:none}' +
  '.svp-us{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}' +
  '.svp-uw{position:relative;aspect-ratio:505/490;max-height:calc(100% - 120px);background:#000;border-radius:10px;overflow:hidden}' +
  '.svp-cu{width:100%;height:100%;display:block}' +
  '.svp-mode{position:absolute;right:8px;top:6px;font:600 12.5px system-ui;background:rgba(9,16,19,.8);border:1px solid #2c444c;border-radius:9px;padding:3px 9px}' +
  '.svp-q{display:flex;align-items:center;gap:10px}.svp-qb{flex:1;height:10px;border-radius:5px;background:#1d2d33;overflow:hidden}' +
  '.svp-qb i{display:block;height:100%;width:0;background:#c98b2b;transition:width .2s}.svp-qb.ok i{background:#27AE60}.svp-qt{font-weight:600;min-width:13em;text-align:right}' +
  '.svp-hint{margin:0;padding:0;list-style:none;font-size:13.5px;line-height:1.45}.svp-hint li{color:#F2C94C}.svp-hint li.ok{color:#7fd39a}' +
  '.svp-k{display:flex;flex-wrap:wrap;gap:6px 18px;padding:4px 14px}.svp-k label{display:flex;align-items:center;gap:8px;min-height:44px}.svp-k input{width:150px}.svp-k output{min-width:3.2em;color:#9AADB4}' +
  '.svp-pad{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding:2px 14px 6px}.svp-pad button{min-height:44px;border-radius:10px;border:1px solid #2c444c;background:#15242b;color:#E5EEF0;font:inherit;font-size:14px;font-weight:600;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none}.svp-pad button:active{background:#0B6E7F}' +
  '.svp-b{display:flex;flex-wrap:wrap;gap:8px;padding:2px 14px 6px}.svp-b button{min-height:44px;padding:0 14px;border-radius:22px;border:1px solid #2c444c;background:#15242b;color:#E5EEF0;font:inherit;font-size:14px;font-weight:500;cursor:pointer}' +
  '.svp-b button[aria-pressed=true]{background:#0B6E7F;border-color:#0B6E7F}.svp-b button:disabled{opacity:.45;cursor:not-allowed}.svp-b .b-ndl:not(:disabled){background:#1f7a46;border-color:#27AE60}' +
  '.svp-s{margin:0;padding:4px 14px 10px;font-size:13px;color:#9AADB4}' +
  '@media (max-width:820px){.svp{overflow-y:auto;-webkit-overflow-scrolling:touch}.svp-m{flex-direction:column;flex:none}.svp-3d{height:42vh;min-height:260px;flex:none}.svp-us{flex:none;width:100%}.svp-uw{width:100%;max-height:none}.svp-qt{min-width:0;font-size:13.5px}.svp-k input{width:120px}}';

/* yalnız test için (tarayıcısız doğrulama) */
export var __test = { set: function (s) { S = s; }, drawUS: drawUS, seat: seat, drawAnim: drawAnim, buildSkin: buildSkin, frame: frame, section: section, match: match, hints: hints, skinH: skinH };
