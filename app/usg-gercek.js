/* BlokNavi – gerçek USG görüntüsü üzerinde adım adım eğitim katmanı.
   Görüntüler açık lisanslı (CC BY) makale şekillerinden alınır; kaynak ve lisans her şeklin altında yazılır.
   Yazarların görüntüye gömdüğü etiket harfleri tarayıcıda çevredeki dokuyla doldurulur (clean), yerine iki dilli etiketler,
   iğne izi ve lokal anestezik (LA) yayılımı çizilir. Etiket yerleri yazarların kendi etiket konumlarıdır;
   iğne izi görüntüdeki gerçek iğnenin üzerindedir. LA yayılımı temsilîdir (görüntüde enjeksiyon yok). */
(function () {
  'use strict';
  function EN() { return window.BN_LANG === 'en'; }
  function w(tr, en) { return EN() ? en : tr; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* tür → renk: sinir sarı, kas gül, kemik krem, damar kırmızı, yön gri */
  var KC = { n: '#F2C744', m: '#F0A39B', b: '#EDE3C4', v: '#FF7A6B', o: '#D9E2E4' };

  var R = {
    isb: {
      img: 'usg-isb.jpg', size: [770, 449], box: [6, 6, 758, 435],
      title: ['İnterskalen blok · gerçek USG (C5–C6 düzeyi)', 'Interscalene block · real ultrasound (C5–C6 level)'],
      /* yazarların gömülü etiketleri (piksel kutuları): örtülecek */
      mask: [[62, 11, 77, 25], [656, 70, 695, 83], [444, 99, 462, 110], [314, 101, 352, 113], [516, 101, 553, 113],
        [474, 152, 483, 161], [444, 198, 462, 209], [432, 237, 450, 248], [461, 291, 479, 302], [687, 372, 710, 396], [45, 373, 62, 396]],
      lab: [
        ['m', 333, 107, 'OSK', 'MS', 'Orta skalen kas', 'Middle scalene muscle'],
        ['m', 534, 107, 'ASK', 'AS', 'Anterior skalen kas', 'Anterior scalene muscle'],
        ['m', 676, 77, 'SKM', 'SCM', 'Sternokleidomastoid kas', 'Sternocleidomastoid muscle'],
        ['n', 453, 105, 'C5', 'C5', 'C5 kökü', 'C5 root'],
        ['n', 453, 204, 'C6', 'C6', 'C6 kökü', 'C6 root'],
        ['n', 441, 243, 'C6', 'C6', 'C6 kökü (ikinci fasikül)', 'C6 root (second fascicle)'],
        ['n', 470, 297, 'C7', 'C7', 'C7 kökü', 'C7 root'],
        ['o', 54, 385, 'Lateral', 'Lateral', '', ''],
        ['o', 698, 385, 'Medial', 'Medial', '', '']
      ],
      /* gerçek iğne: lateralden (solda) düzlem içi, uç C5 ile C6 arasında */
      needle: [[22, 150], [470, 153]], tip: [478, 156],
      la: { cx: 462, cy: 172, rx: 44, ry: 62 },
      steps: [
        ['Sonoanatomi', 'Sonoanatomy',
          'Lineer prob, boyunda transvers; lateral solda, medial sağda. Kökler ASK ile OSK arasında üst üste dizilmiş yuvarlak hipoekoik yapılar ("trafik ışığı"). SKM yüzeyde, medialde.',
          'Linear probe, transverse on the neck; lateral on the left, medial on the right. The roots are stacked round hypoechoic structures between AS and MS (the "traffic light"). SCM is superficial and medial.'],
        ['İğne yolu', 'Needle path',
          'İğne lateralden mediale, düzlem içi ilerler ve OSK\'nin arka kenarından geçer. İğnenin tamamı ve ucu her an görülmelidir.',
          'The needle advances lateral to medial, in plane, through the posterior border of MS. The whole shaft and the tip must be seen at all times.'],
        ['Uç konumu', 'Tip position',
          'Hedef: uç C5 ile C6 kökleri arasında, köklere değmeden. Kaynak çalışmada enjeksiyon öncesi ≤0,5 mA\'da motor yanıt olmaması ve açılış enjeksiyon basıncının 15 psi altında kalması arandı (≥15 psi intranöral enjeksiyonu düşündürür).',
          'Target: tip between the C5 and C6 roots, without touching them. In the source study, injection required no motor response at ≤0.5 mA and an opening injection pressure below 15 psi (≥15 psi suggests intraneural injection).'],
        ['LA yayılımı', 'LA spread',
          'LA kökleri çevreleyerek ASK–OSK arasındaki olukta yayılır. Hacim arttıkça önce C5–C6, sonra C7 ve ASK önüne taşar; frenik sinir tutulumu ve hemidiyafram parezisi riski artar. Yayılım çizimi temsilîdir.',
          'LA spreads in the groove between AS and MS around the roots. With more volume it covers C5–C6, then C7, and reaches in front of AS; phrenic involvement and hemidiaphragmatic paresis become more likely. The spread drawing is illustrative.']
      ],
      src: {
        tr: 'Görüntü: Pascarella G ve ark. J Clin Med 2021;10(4):781, Şekil 3',
        en: 'Image: Pascarella G et al. J Clin Med 2021;10(4):781, Figure 3',
        url: 'https://doi.org/10.3390/jcm10040781', lic: 'CC BY 4.0', licUrl: 'https://creativecommons.org/licenses/by/4.0/'
      }
    },

    /* ESP: parasagital kesit; görüntüde gerçek iğne ve gerçek LA var. Kaynak pediatrik lomber olgu. */
    esp: {
      img: 'usg-esp.jpg', size: [750, 723], box: [0, 0, 750, 723],
      title: ['Erektör spina plan bloğu · gerçek USG (parasagital)', 'Erector spinae plane block · real ultrasound (parasagittal)'],
      mask: [[106, 213, 197, 242], [183, 288, 240, 320], [220, 366, 277, 397], [481, 235, 622, 265], [593, 153, 680, 184], [488, 191, 574, 224], [370, 266, 460, 300]],
      lab: [
        ['m', 150, 228, 'ESK', 'ESM', 'Erektör spina kası', 'Erector spinae muscle'],
        ['b', 262, 382, 'TP', 'TP', 'Transvers çıkıntı', 'Transverse process'],
        ['o', 560, 250, 'İğne', 'Needle', 'Gerçek iğne gölgesi', 'Real needle shadow'],
        ['o', 70, 690, 'Parasagital', 'Parasagittal', '', '']
      ],
      needle: [[748, 92], [352, 297]], tip: [346, 300],
      la: { cx: 268, cy: 292, rx: 74, ry: 15 },
      steps: [
        ['Sonoanatomi', 'Sonoanatomy',
          'Lineer prob parasagital, orta hattın yaklaşık 3 cm lateralinde. Transvers çıkıntı (TP) düz, parlak bir çizgi ve altında akustik gölge olarak görülür; üstünde erektör spina kası (ESK) uzanır.',
          'Linear probe parasagittal, about 3 cm from the midline. The transverse process (TP) is a flat bright line with an acoustic shadow below; erector spinae muscle (ESM) lies above it.'],
        ['İğne yolu', 'Needle path',
          'İğne düzlem içi, ESK içinden TP\'ye doğru ilerler. Bu görüntüde iğne sağ üstten girer; parlak çizgi gerçek iğnedir.',
          'The needle advances in plane through ESM towards the TP. Here it enters from the upper right; the bright line is the real needle.'],
        ['Uç konumu', 'Tip position',
          'Uç TP\'nin üst yüzüne, ESK\'nin derin fasyasının altına ulaşır. Kemik teması güvenli bir son noktadır; enjeksiyon öncesi aspirasyon yapılır.',
          'The tip reaches the top of the TP, under the deep fascia of ESM. Bone contact is a safe end point; aspirate before injecting.'],
        ['LA yayılımı', 'LA spread',
          'LA, ESK\'yi TP\'den kaldıran anekoik bir şerit olarak görülür ve kraniokaudal yönde yayılır. Bu görüntüdeki LA gerçektir; yeşil alan yalnızca yerini gösterir.',
          'LA appears as an anechoic band lifting ESM off the TP and spreads craniocaudally. The LA in this image is real; the green area only marks it.']
      ],
      src: {
        tr: 'Görüntü: Balaban O, Koçulu R, Aydın T. Cureus 2019;11(7):e5148, Şekil 1 (pediatrik lomber ESP olgusu)',
        en: 'Image: Balaban O, Koçulu R, Aydın T. Cureus 2019;11(7):e5148, Figure 1 (paediatric lumbar ESP case)',
        url: 'https://doi.org/10.7759/cureus.5148', lic: 'CC BY 3.0', licUrl: 'https://creativecommons.org/licenses/by/3.0/',
        note: ['Görüntü kırpıldı, yazarların etiketleri kaldırıldı; iğne ve LA görüntüde gerçektir, etiketler ve işaretler BlokNavi\'nin eğitim katmanıdır.',
          'The image was cropped and the authors\' labels removed; the needle and LA are real, labels and marks are a BlokNavi teaching layer.']
      }
    },

    /* TAP (lateral): yazarların etiketsiz paneli; etiket ve iğne yerleri aynı şeklin etiketli panelinden aktarıldı */
    tap: {
      img: 'usg-tap.jpg', size: [564, 534], box: [0, 0, 564, 534],
      title: ['Lateral TAP bloğu · gerçek USG (midaksiller hat)', 'Lateral TAP block · real ultrasound (mid-axillary line)'],
      mask: [],
      lab: [
        ['m', 470, 158, 'DO', 'EO', 'Dış oblik kas', 'External oblique muscle'],
        ['m', 470, 258, 'İO', 'IO', 'İç oblik kas', 'Internal oblique muscle'],
        ['m', 470, 390, 'TA', 'TA', 'Transversus abdominis kası', 'Transversus abdominis muscle'],
        ['o', 56, 510, 'Medial', 'Medial', '', ''],
        ['o', 506, 510, 'Lateral', 'Lateral', '', '']
      ],
      needle: [[2, 150], [282, 314]], tip: [288, 320],
      la: { cx: 388, cy: 336, rx: 148, ry: 15 },
      steps: [
        ['Sonoanatomi', 'Sonoanatomy',
          'Prob midaksiller hatta, kosta kenarı ile iliak krest arasında transvers. Üç kas tabakası yüzeyden derine: dış oblik (DO), iç oblik (İO), transversus abdominis (TA); altında periton.',
          'Probe transverse on the mid-axillary line between the costal margin and the iliac crest. Three muscle layers from superficial to deep: external oblique (EO), internal oblique (IO), transversus abdominis (TA); peritoneum below.'],
        ['İğne yolu', 'Needle path',
          'İğne medialden, düzlem içi ilerler; DO ve İO\'yu geçer. İğne ucu her an görülmelidir.',
          'The needle advances in plane from medial, through EO and IO. Keep the tip in view at all times.'],
        ['Uç konumu', 'Tip position',
          'Hedef İO ile TA arasındaki fasyal düzlemdir. Küçük bir test dozu kas içine değil iki kas arasına açılmalıdır.',
          'The target is the fascial plane between IO and TA. A small test dose should open between the two muscles, not inside a muscle.'],
        ['LA yayılımı', 'LA spread',
          'LA iki kas arasında mercek biçiminde yayılır ve İO\'yu yukarı iter. Lateral yaklaşım çoğunlukla T10–T12 dermatomlarını, yani göbek altı ön karın duvarını kapsar. Yayılım çizimi yazarların işaretine göre çizilmiştir.',
          'LA spreads as a lens between the two muscles and pushes IO up. The lateral approach mostly covers T10–T12, the anterior abdominal wall below the umbilicus. The spread follows the authors\' marking.']
      ],
      src: {
        tr: 'Görüntü: Tsai HC ve ark. Biomed Res Int 2017;2017:8284363, Şekil 6b',
        en: 'Image: Tsai HC et al. Biomed Res Int 2017;2017:8284363, Figure 6b',
        url: 'https://doi.org/10.1155/2017/8284363', lic: 'CC BY 4.0', licUrl: 'https://creativecommons.org/licenses/by/4.0/',
        note: ['Yazarların etiketsiz paneli kırpıldı; etiketler, iğne izi ve LA yayılımı aynı şeklin etiketli panelinden aktarılmış BlokNavi eğitim katmanıdır.',
          'The authors\' unlabelled panel was cropped; labels, needle trace and LA spread are a BlokNavi teaching layer copied from the labelled panel of the same figure.']
      }
    },

    /* ACB (proksimal, Hi-PAC düzeyi): etiketsiz üst panel; etiketler alt etiketli panelden */
    acb: {
      img: 'usg-acb.jpg', size: [570, 684], box: [0, 0, 570, 684],
      title: ['Adduktor kanal bloğu · gerçek USG (uyluk ortası)', 'Adductor canal block · real ultrasound (mid-thigh)'],
      mask: [],
      lab: [
        ['m', 170, 320, 'Sartorius', 'Sartorius', 'Sartorius kası', 'Sartorius muscle'],
        ['v', 178, 400, 'FA', 'FA', 'Femoral arter', 'Femoral artery'],
        ['n', 52, 455, 'SS', 'SN', 'Safen sinir', 'Saphenous nerve'],
        ['m', 410, 486, 'ALK', 'ALM', 'Adduktor longus kası', 'Adductor longus muscle'],
        ['m', 60, 590, 'VMK', 'VMM', 'Vastus medialis kası', 'Vastus medialis muscle'],
        ['o', 80, 30, 'Anterolateral', 'Anterolateral', '', ''],
        ['o', 480, 30, 'Posteromedial', 'Posteromedial', '', '']
      ],
      needle: [[2, 300], [118, 448]], tip: [124, 454],
      la: { cx: 150, cy: 452, rx: 92, ry: 34 },
      steps: [
        ['Sonoanatomi', 'Sonoanatomy',
          'Uyluk ortasında prob transvers. Sartorius yüzeyde, altında femoral arter (FA); lateralde vastus medialis, medialde adduktor longus. Safen sinir FA\'nın hemen lateralinde, sartoriusun altındadır.',
          'Probe transverse at mid-thigh. Sartorius is superficial with the femoral artery (FA) below it; vastus medialis lies lateral and adductor longus medial. The saphenous nerve sits just lateral to the FA under sartorius.'],
        ['İğne yolu', 'Needle path',
          'İğne anterolateralden, düzlem içi; vastus medialis üzerinden sartoriusun altına, FA\'nın lateraline yönlendirilir.',
          'The needle enters in plane from anterolateral, over vastus medialis and under sartorius, towards the lateral side of the FA.'],
        ['Uç konumu', 'Tip position',
          'Uç, sartoriusun altındaki fasyanın altında, FA\'nın lateralinde ve safen sinire komşudur. Damara girmemek için her enjeksiyondan önce aspirasyon yapılır.',
          'The tip lies under the fascia beneath sartorius, lateral to the FA and next to the saphenous nerve. Aspirate before every injection to avoid the vessel.'],
        ['LA yayılımı', 'LA spread',
          'LA FA çevresinde ve sartoriusun altında yayılır, safen siniri ve vastus medialis sinirini çevreler. Uyluk ortası bloğunda kuadriseps gücü büyük ölçüde korunur. Yayılım çizimi temsilîdir.',
          'LA spreads around the FA and under sartorius, surrounding the saphenous nerve and the nerve to vastus medialis. Quadriceps strength is largely preserved at mid-thigh. The spread drawing is illustrative.']
      ],
      src: {
        tr: 'Görüntü: Sonawane K ve ark. Cureus 2022;14(2):e21953, Şekil 9A',
        en: 'Image: Sonawane K et al. Cureus 2022;14(2):e21953, Figure 9A',
        url: 'https://doi.org/10.7759/cureus.21953', lic: 'CC BY 3.0', licUrl: 'https://creativecommons.org/licenses/by/3.0/',
        note: ['Yazarların etiketsiz paneli kırpıldı; etiketler aynı şeklin etiketli panelinden aktarıldı. İğne izi ve LA yayılımı BlokNavi\'nin temsilî eğitim katmanıdır.',
          'The authors\' unlabelled panel was cropped; labels were copied from the labelled panel of the same figure. Needle trace and LA spread are an illustrative BlokNavi teaching layer.']
      }
    }
  };

  var CSS = '.usgr{margin:6px 0 14px;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--surface)}' +
    '.usgr .ur-h{display:flex;align-items:center;gap:8px;padding:9px 12px;font:600 14px var(--font-head,system-ui)}' +
    '.usgr .ur-h .ur-tag{margin-left:auto;font:600 11px var(--font-body,system-ui);color:var(--rec);background:var(--rec-bg);padding:2px 8px;border-radius:99px}' +
    '.usgr svg{display:block;width:100%;height:auto;background:#000}' +
    '.usgr .ur-lab,.usgr .ur-nd,.usgr .ur-tip,.usgr .ur-la{transition:opacity .45s ease}' +
    '.usgr .ur-nd path{stroke-dasharray:460;stroke-dashoffset:460;transition:stroke-dashoffset 1.8s ease-in-out}' +
    '.usgr[data-s="1"] .ur-nd path,.usgr[data-s="2"] .ur-nd path,.usgr[data-s="3"] .ur-nd path{stroke-dashoffset:0}' +
    '.usgr .ur-nd,.usgr .ur-tip,.usgr .ur-la{opacity:0}' +
    '.usgr[data-s="1"] .ur-nd,.usgr[data-s="2"] .ur-nd,.usgr[data-s="3"] .ur-nd{opacity:1}' +
    '.usgr[data-s="2"] .ur-tip,.usgr[data-s="3"] .ur-tip{opacity:1}' +
    '.usgr .ur-tip circle.p{transform-box:fill-box;transform-origin:center;animation:urp 1.6s ease-out infinite}' +
    '@keyframes urp{0%{transform:scale(.6);opacity:.9}100%{transform:scale(2.4);opacity:0}}' +
    '.usgr .ur-la ellipse{transform-box:fill-box;transform-origin:center;transform:scale(.12);transition:transform 2.6s cubic-bezier(.2,.7,.2,1)}' +
    '.usgr[data-s="3"] .ur-la{opacity:1}.usgr[data-s="3"] .ur-la ellipse{transform:scale(1)}' +
    '.usgr.nolab .ur-lab{opacity:0}.usgr.raw .ur-lay{display:none}' +
    '.usgr .ur-c{display:flex;flex-wrap:wrap;gap:6px;padding:10px 12px 4px}' +
    '.usgr .ur-c button{min-height:36px;padding:0 12px;border-radius:18px;border:1px solid var(--line);background:var(--soft);color:var(--fg);font:500 13px var(--font-body,system-ui);cursor:pointer}' +
    '.usgr .ur-c button[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.usgr .ur-c .ur-sp{flex:1}' +
    '.usgr .ur-t{padding:4px 12px 2px;font:14px/1.5 var(--font-body,system-ui);min-height:4.5em}' +
    '.usgr .ur-t b{font-family:var(--font-head,system-ui)}' +
    '.usgr .ur-s{padding:6px 12px 10px;font-size:12px;color:var(--muted)}.usgr .ur-s a{color:inherit}' +
    '@media (prefers-reduced-motion:reduce){.usgr *{transition:none!important;animation:none!important}}';

  function css() { if (document.getElementById('usgr-css')) return; var s = document.createElement('style'); s.id = 'usgr-css'; s.textContent = CSS; document.head.appendChild(s); }

  /* Gömülü etiketlerin yalnızca harf piksellerini bulup çevredeki dokudan içe doğru doldurur (basit inpainting).
     Etiket pikseli: kutu içinde belirgin renkli (sarı, turuncu, yeşil) ya da çok parlak beyaz piksel; kenar yumuşaması için 2 px genişletilir.
     Doldurma: bilinmeyen pikseller, bilinen komşularının ortalamasıyla katman katman doldurulur; ardından komşu dokunun
     dalgalanması kadar hafif gren eklenir ki yama düz görünmesin. Sonuç bellekte tutulur. */
  var CLEAN = {}, BUSY = {};
  function clean(k) {
    if (BUSY[k]) return; BUSY[k] = 1; var d = R[k], im = new Image();
    function show(url) {
      if (url) CLEAN[k] = url;
      document.querySelectorAll('.usgr[data-k="' + k + '"] image.ur-img').forEach(function (e) { if (url) e.setAttribute('href', url); e.removeAttribute('opacity'); });
    }
    im.onerror = function () { show(null); };
    im.onload = function () {
      try {
        var W = im.naturalWidth, H = im.naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = H;
        var g = c.getContext('2d'); g.drawImage(im, 0, 0); var D = g.getImageData(0, 0, W, H), px = D.data;
        var bad = new Uint8Array(W * H), seed = 7;
        function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; }
        d.mask.forEach(function (m) {
          var x0 = Math.max(0, m[0] - 3), y0 = Math.max(0, m[1] - 3), x1 = Math.min(W - 1, m[2] + 3), y1 = Math.min(H - 1, m[3] + 3), x, y, i, r, gg, bb, mx, mn, hit = [];
          for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
            i = (y * W + x) * 4; r = px[i]; gg = px[i + 1]; bb = px[i + 2]; mx = Math.max(r, gg, bb); mn = Math.min(r, gg, bb);
            if (mx - mn > 38 || mn > 205) hit.push(y * W + x);
          }
          hit.forEach(function (j) { var jx = j % W, jy = (j / W) | 0, ax, ay; for (ay = -2; ay <= 2; ay++) for (ax = -2; ax <= 2; ax++) { var nx = jx + ax, ny = jy + ay; if (nx >= 0 && ny >= 0 && nx < W && ny < H) bad[ny * W + nx] = 1; } });
        });
        /* komşu dokunun dalgalanmasını (gren genliği) ölç */
        var todo = [], j; for (j = 0; j < W * H; j++) if (bad[j]) todo.push(j);
        var guard = 0;
        while (todo.length && guard++ < 60) {
          var next = [], fill = [];
          todo.forEach(function (j) {
            var jx = j % W, jy = (j / W) | 0, s = [0, 0, 0], n = 0, v = 0, ax, ay;
            for (ay = -1; ay <= 1; ay++) for (ax = -1; ax <= 1; ax++) {
              var nx = jx + ax, ny = jy + ay; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; var q = ny * W + nx; if (bad[q]) continue;
              var o = q * 4; s[0] += px[o]; s[1] += px[o + 1]; s[2] += px[o + 2]; v += px[o] * px[o]; n++;
            }
            if (n >= 2) { var m0 = s[0] / n, sd = Math.sqrt(Math.max(0, v / n - m0 * m0)); fill.push([j, s[0] / n, s[1] / n, s[2] / n, Math.min(sd, 18)]); } else next.push(j);
          });
          fill.forEach(function (f) { var o = f[0] * 4, gr = rnd() * f[4] * 0.9, l = (f[1] + f[2] + f[3]) / 3 + gr; px[o] = px[o + 1] = px[o + 2] = Math.max(0, Math.min(255, l)); bad[f[0]] = 0; });
          if (!fill.length) break; todo = next;
        }
        g.putImageData(D, 0, 0); show(c.toDataURL('image/jpeg', 0.92));
      } catch (e) { show(null); }
    };
    im.src = d.img;
  }

  var N = 0;
  function chip(l) {
    var t = EN() ? l[4] : l[3], fs = 15, wd = t.length * fs * 0.62 + 12, c = KC[l[0]];
    var tip = (EN() ? l[6] : l[5]);
    return '<g class="ur-lab">' + (tip ? '<title>' + esc(tip) + '</title>' : '') +
      '<rect x="' + (l[1] - wd / 2) + '" y="' + (l[2] - 11) + '" width="' + wd + '" height="22" rx="11" fill="rgba(8,14,18,.78)" stroke="' + c + '" stroke-width="1.4"/>' +
      '<text x="' + l[1] + '" y="' + (l[2] + 5) + '" text-anchor="middle" font-size="' + fs + '" font-weight="600" font-family="Inter,system-ui,sans-serif" fill="' + c + '">' + esc(t) + '</text></g>';
  }

  function html(k) {
    var d = R[k]; if (!d) return '';
    css(); var id = 'ur' + (++N), b = d.box;
    if (!CLEAN[k] && d.mask.length) clean(k);
    var n0 = d.needle[0], n1 = d.needle[1], la = d.la, st = d.steps[0];
    var svg = '<svg viewBox="' + b.join(' ') + '" role="img" aria-label="' + esc(w(d.title[0], d.title[1])) + '">' +
      '<defs><radialGradient id="' + id + 'g"><stop offset="0" stop-color="#020604" stop-opacity=".92"/><stop offset=".7" stop-color="#03140b" stop-opacity=".75"/><stop offset="1" stop-color="#27AE60" stop-opacity=".0"/></radialGradient></defs>' +
      '<image class="ur-img" href="' + (CLEAN[k] || d.img) + '" x="0" y="0" width="' + d.size[0] + '" height="' + d.size[1] + '"' + (CLEAN[k] || !d.mask.length ? '' : ' opacity="0"') + '/>' +
      '<g class="ur-lay">' +
      '<g class="ur-la"><ellipse cx="' + la.cx + '" cy="' + la.cy + '" rx="' + la.rx + '" ry="' + la.ry + '" fill="url(#' + id + 'g)" stroke="#27AE60" stroke-width="1.5" stroke-dasharray="5 4"/></g>' +
      '<g class="ur-nd"><path d="M' + n0.join(' ') + 'L' + n1.join(' ') + '" stroke="#6FE3F5" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".85"/></g>' +
      '<g class="ur-tip"><circle class="p" cx="' + d.tip[0] + '" cy="' + d.tip[1] + '" r="9" fill="none" stroke="#6FE3F5" stroke-width="2"/><circle cx="' + d.tip[0] + '" cy="' + d.tip[1] + '" r="4.5" fill="#6FE3F5"/></g>' +
      d.lab.map(chip).join('') + '</g></svg>';
    var btns = d.steps.map(function (s, i) { return '<button type="button" data-ur="s" data-i="' + i + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + (i + 1) + '. ' + esc(w(s[0], s[1])) + '</button>'; }).join('');
    return '<div class="usgr" data-k="' + k + '" data-s="0">' +
      '<div class="ur-h">' + esc(w(d.title[0], d.title[1])) + '<span class="ur-tag">' + w('Gerçek görüntü', 'Real image') + '</span></div>' + svg +
      '<div class="ur-c">' + btns + '<span class="ur-sp"></span>' +
      '<button type="button" data-ur="play">▶ ' + w('Oynat', 'Play') + '</button>' +
      '<button type="button" data-ur="lab" aria-pressed="true">' + w('Etiketler', 'Labels') + '</button>' +
      '<button type="button" data-ur="raw" aria-pressed="false">' + w('Yalın görüntü', 'Plain image') + '</button></div>' +
      '<p class="ur-t" aria-live="polite"><b>' + esc(w(st[0], st[1])) + ':</b> ' + esc(w(st[2], st[3])) + '</p>' +
      '<p class="ur-s">' + esc(EN() ? d.src.en : d.src.tr) + ' · <a href="' + d.src.url + '" target="_blank" rel="noopener">' + d.src.url.replace('https://', '') + '</a> · <a href="' + d.src.licUrl + '" target="_blank" rel="noopener">' + d.src.lic + '</a>. ' +
      (d.src.note ? w(d.src.note[0], d.src.note[1]) : w('Yazarların etiketleri kaldırıldı; etiketler, iğne izi ve LA yayılımı BlokNavi\'nin eğitim katmanıdır.', 'The authors\' labels were removed; labels, needle trace and LA spread are a BlokNavi teaching layer.')) + '</p></div>';
  }

  function go(el, i) {
    var d = R[el.getAttribute('data-k')]; i = Math.max(0, Math.min(d.steps.length - 1, i));
    el.setAttribute('data-s', i);
    el.querySelectorAll('[data-ur="s"]').forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-i') === i ? 'true' : 'false'); });
    var s = d.steps[i]; el.querySelector('.ur-t').innerHTML = '<b>' + esc(w(s[0], s[1])) + ':</b> ' + esc(w(s[2], s[3]));
  }
  function stop(el) { if (el._ut) { clearInterval(el._ut); el._ut = 0; var b = el.querySelector('[data-ur="play"]'); if (b) b.textContent = '▶ ' + w('Oynat', 'Play'); } }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-ur]'); if (!b) return;
    var el = b.closest('.usgr'); if (!el) return; var a = b.getAttribute('data-ur');
    if (a === 's') { stop(el); go(el, +b.getAttribute('data-i')); }
    else if (a === 'lab' || a === 'raw') {
      var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on);
      el.classList.toggle(a === 'lab' ? 'nolab' : 'raw', a === 'lab' ? !on : on);
    } else if (a === 'play') {
      if (el._ut) { stop(el); return; }
      var n = R[el.getAttribute('data-k')].steps.length; go(el, 0);
      b.textContent = '■ ' + w('Durdur', 'Stop');
      el._ut = setInterval(function () { var s = +el.getAttribute('data-s'); if (s >= n - 1 || !el.isConnected) { stop(el); return; } go(el, s + 1); }, 3600);
    }
  });

  window.BNUSG = { html: html, has: function (k) { return !!R[k]; } };
})();
