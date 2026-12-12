/* Yakın görünüm denetimi (plan blokları ve pn:1 işaretli sinir/pleksus blokları): her sinirin LA'nın hangi evresinde ilk kez tutulduğu,
   yapılandırmadaki evreyle (1, 2, 3 = değişken, 0 = tutulmaz) karşılaştırılır; iğne ucu 1. evre alanında mı bakılır; pn bloklarında iğne sinir, arter ve ven kesitlerinin içinden geçmemelidir.
   Kullanım: node tools/plan-yayilim-kontrol.js   (kurallar: docs/YAYILIM-KURALLARI.md) */
const fs = require('fs'), path = require('path');
const app = fs.readFileSync(path.join(__dirname, '..', 'app', 'app.js'), 'utf8');
const a = app.indexOf('  /* Plan blokları yakın görünüm'), b = app.lastIndexOf('\n', app.indexOf('function blockFig('));
const src = o => o.t; let PLANE; eval(app.slice(a, b).replace('var PLANE', 'PLANE'));
const C = PLANE._C;
function pts(d) { const n = d.match(/-?[\d.]+/g).map(Number), P = []; for (let t = 0; t <= 1.0001; t += 0.02) { const u = 1 - t; P.push([u*u*u*n[0] + 3*u*u*t*n[2] + 3*u*t*t*n[4] + t*t*t*n[6], u*u*u*n[1] + 3*u*u*t*n[3] + 3*u*t*t*n[5] + t*t*t*n[7]]); } return P; }
function shape(d) { const n = d.match(/-?[\d.]+/g).map(Number);
  if (/ L/.test(d)) { const P = []; for (let i = 0; i < n.length; i += 2) P.push([n[i], n[i+1]]); return { poly: P }; }
  const cx = n[6], cy = n[1]; return { cx, cy, l: cx - n[0], r: n[12] - cx, t: cy - n[7], b: n[19] - cy }; }
function pip(p, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const A = P[i], B = P[j]; if ((A[1] > p[1]) !== (B[1] > p[1]) && p[0] < (B[0] - A[0]) * (p[1] - A[1]) / (B[1] - A[1]) + A[0]) c = !c; } return c; }
function inside(p, S) { if (S.poly) return pip(p, S.poly); const dx = p[0] - S.cx, dy = p[1] - S.cy, a = dx < 0 ? S.l : S.r, c = dy < 0 ? S.t : S.b; return (dx/a)**2 + (dy/c)**2 <= 1; }
function segDist(p, s) { const [x0, y0, x1, y1] = s, dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((p[0]-x0)*dx + (p[1]-y0)*dy) / (dx*dx + dy*dy))); return Math.hypot(x0 + t*dx - p[0], y0 + t*dy - p[1]); }
let bad = 0;
for (const k of Object.keys(C)) { if (k === 'tap') continue; const c = C[k], S = c.la.map(x => shape(typeof x === 'string' ? x : x[0])), out = [];
  for (const nv of c.nv) { const P = pts(nv[1]); let f = 0; for (let s = 0; s < 3; s++) if (P.some(p => inside(p, S[s]))) { f = s + 1; break; } if (f !== nv[4]) out.push(nv[0] + ' beklenen ' + nv[4] + ', çizim ' + f); }
  const tip = c.nd[0]; if (!inside([tip[2], tip[3]], S[0])) out.push('iğne ucu 1. evre alanının dışında');
  if (c.pn) { /* sinir ve pleksus blokları: perinöral enjeksiyonda 1. evre en az bir siniri sarar; şeritte iğne ucu 1. evre merceğindedir */
    if (!c.nv.some(n => n[4] === 1)) out.push('1. evrede tutulan sinir yok');
    const m = c.sl[0].match(/-?[\d.]+/g).map(Number), st = c.snd[0], th = Math.abs(m[1] - m[3]) * 4 / 3;
    if (!(st[2] > m[0] && st[2] < m[6] && Math.abs(st[3] - m[1]) <= th)) out.push('şeritte iğne ucu 1. evre merceğinin dışında');
    /* İğne hiçbir sinirin içinden geçmez ve ucu sinir halkasının içinde değildir (intranöral enjeksiyon); arter ve ven elipslerini de delmez */
    for (const s of c.nd) {
      for (const n of c.nv) { const r = Math.max(13, Math.round(n[0].length * 3.4 + 6)), d = segDist([n[2], n[3]], s); if (d < r) out.push('iğne ' + n[0] + ' sinirinin içinden geçiyor (' + d.toFixed(1) + ' < ' + r + ')'); }
      const re = /<ellipse cx="([\d.]+)" cy="([\d.]+)" rx="([\d.]+)" ry="([\d.]+)" class="pl-(arc|vnc)"/g; let e;
      while ((e = re.exec(c.ov || ''))) { let mn = 9; for (let t = 0; t <= 1; t += 0.005) mn = Math.min(mn, ((s[0] + t*(s[2]-s[0]) - e[1]) / e[3]) ** 2 + ((s[1] + t*(s[3]-s[1]) - e[2]) / e[4]) ** 2);
        if (mn < 1) out.push('iğne ' + (e[5] === 'arc' ? 'arterin' : 'venin') + ' içinden geçiyor'); } } }
  if (out.length) bad++; console.log((out.length ? 'HATA ' : 'tamam ') + k + (out.length ? ': ' + out.join('; ') : '')); }
process.exit(bad ? 1 : 0);
