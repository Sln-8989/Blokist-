// BlokNavi – arama motorları için statik blok ve cerrahi sayfaları üretici.
// Uygulamanın onaylı içeriğinden (yeni klinik ifade eklemeden) her blok ve her cerrahi için
// ayrı adresli TR ve EN sayfalar yazar:
//   /blok/<ad>/  /en/block/<name>/  /cerrahi/<ad>/  /en/surgery/<name>/  ve dört dizin sayfası.
// Kaynaklar: app/sanal-prob.js (BLOK adları, BFAS hedef bölge ve katmanlar), app/usg-gercek.js (gerçek USG adımları,
// görüntü künyesi ve lisansı), app/data/(en/)cerrahi_bloklar.json ve kaynaklar.json, app.js USGRX (blok–cerrahi eşlemesi).
// Çıktı listesi tools/seo-sayfalar.json'a yazılır; tools/yayin-tarihleri.mjs site haritasını buradan üretir.
// Kullanım: node tools/seo-sayfalar.mjs   (içerik değişince ve her yayından önce; yayin-tarihleri.mjs bunu kendisi çağırır)
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://www.bloknavi.com';
const oku = f => readFileSync(join(KOK, f), 'utf8');
const json = f => JSON.parse(oku(f));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// --- Kaynak dosyalardan değişmez nesneleri çıkar (köşeli/süslü ayraç eşleştirerek; dizgeler ve düzenli ifadeler atlanır)
function dilim(src, bas) {
  const ac = src[bas], kap = ac === '{' ? '}' : ']';
  let d = 0, i = bas, q = null;
  for (; i < src.length; i++) {
    const c = src[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; }
    if (c === "'" || c === '"' || c === '`') { q = c; continue; }
    if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i + 2) + 1; continue; }
    if (c === '/' && src[i + 1] === '/') { i = src.indexOf('\n', i); continue; }
    if (c === '/' && /[(,=:\[|!&?]\s*$/.test(src.slice(Math.max(0, i - 3), i))) { // düzenli ifade
      for (i++; i < src.length && src[i] !== '/'; i++) { if (src[i] === '\\') i++; else if (src[i] === '[') { while (src[++i] !== ']') if (src[i] === '\\') i++; } }
      continue;
    }
    if (c === ac) d++; else if (c === kap && !--d) break;
  }
  return src.slice(bas, i + 1);
}
const degisken = (src, ad) => {
  const m = new RegExp('var\\s+' + ad + '\\s*=\\s*').exec(src);
  if (!m) throw new Error(ad + ' bulunamadı');
  return vm.runInNewContext('(' + dilim(src, m.index + m[0].length) + ')');
};
const SP = oku('app/sanal-prob.js'), UG = oku('app/usg-gercek.js'), APP = oku('app/app.js');
const BFAS = degisken(SP, 'BFAS'), R = degisken(UG, 'R'), USGRX = degisken(APP, 'USGRX'), GERC = degisken(APP, 'GERC');
// BLOK adları (nesne fonksiyon içerebildiği için yalnız name alanı okunur)
const AD = {};
{
  const m = /var BLOK = \{/.exec(SP), govde = dilim(SP, m.index + m[0].length - 1);
  let k = null;
  for (const satir of govde.split('\n')) {
    const a = /^ {2}(\w+): \{/.exec(satir); if (a) k = a[1];
    const n = /name: \['([^']*)', '([^']*)'\]/.exec(satir); if (n && k && !AD[k]) AD[k] = [n[1], n[2]];
  }
}
const KEYS = Object.keys(GERC);
for (const k of KEYS) if (!AD[k] || !R[k]) throw new Error('Eksik blok verisi: ' + k);
// Arama için eş anlamlı adlar ve kısaltmalar (tools/seo-adlar.json; yalnız adlar, klinik içerik değil)
const ADL = json('tools/seo-adlar.json');
for (const k of KEYS) if (!ADL.blok[k]) throw new Error('seo-adlar.json: blok eksik ' + k);
const kucuk = x => x.toLocaleLowerCase('tr');
// Başlıkta gösterilen ad: kısaltma adın içinde yoksa parantezle eklenir
const bAd = (k, l) => { const ad = AD[k][l === 'tr' ? 0 : 1], ks = ADL.blok[k].kisa; return !ks || ad.includes(ks) ? ad : /\)$/.test(ad) ? ad.replace(/\(([^()]*)\)$/, `(${ks}, $1)`) : `${ad} (${ks})`; };
const esAd = (kay, k, l, ad) => { const g = new Set([kucuk(ad)]); return [kay[k]?.kisa, ...(kay[k]?.[l] || [])].filter(x => x && !g.has(kucuk(x)) && g.add(kucuk(x))); };
const digerAd = (adlar, l) => adlar.length ? `<p class="tam">${l === 'tr' ? 'Diğer adları' : 'Also known as'}: ${adlar.map(esc).join(', ')}</p>` : '';

// --- Veriler
const C = { tr: json('app/data/cerrahi_bloklar.json'), en: json('app/data/en/cerrahi_bloklar.json') };
const K = { tr: json('app/data/kaynaklar.json').data.PRO, en: json('app/data/en/kaynaklar.json').data.PRO };
const PROC = { tr: C.tr.data.PROC, en: C.en.data.PROC };
const META = C.tr._meta;
// Bölge adları: uygulamanın seçim kutusundan, EN karşılığı i18n-ui çiftlerinden
const UI = new Map([...oku('app/i18n-ui.js').matchAll(/\["((?:[^"\\]|\\.)*)", "((?:[^"\\]|\\.)*)"\]/g)].map(m => [m[1], m[2]]));
const BOLGE = {};
for (const m of oku('app/index.html').matchAll(/<option value="(neck|thorax|breast|upper|mid|lower|groin|pelvis|perine|ue|limb|spine)"[^>]*>([^<]+)/g)) {
  if (!BOLGE[m[1]]) BOLGE[m[1]] = [m[2].trim(), UI.get(m[2].trim()) || m[2].trim()];
}
const ST = { tr: { rec: 'Önerilir', opt: 'İsteğe bağlı', no: 'Önerilmez', na: 'Değerlendirilmedi' }, en: { rec: 'Recommended', opt: 'Optional', no: 'Not recommended', na: 'Not evaluated' } };
const TECH = { tr: { neuraxial: 'nöroaksiyel', periph: 'periferik blok', plane: 'fasiyal plan bloğu', infil: 'lokal infiltrasyon', other: 'diğer' },
  en: { neuraxial: 'Neuraxial', periph: 'Peripheral block', plane: 'Fascial plane block', infil: 'Local infiltration', other: 'Other' } };
const SIRA = { rec: 0, opt: 1, no: 2, na: 3 };

// --- Adresler
const TRH = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
const slug = s => s.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, c => TRH[c]).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 72).replace(/-[^-]*$/, m => (m.length > 1 ? m : ''));
function benzersiz(adlar) { const g = new Set(), o = {}; for (const [k, s] of adlar) { let t = s, i = 2; while (g.has(t)) t = s + '-' + i++; g.add(t); o[k] = t; } return o; }
const BS = { tr: benzersiz(KEYS.map(k => [k, slug(AD[k][0])])), en: benzersiz(KEYS.map(k => [k, slug(AD[k][1])])) };
// Kısa cerrahi adı: parantez içindeki kaynak/kanıt notları (PROSPECT, ERAS, güncelleme, çalışma türü, branş) başlıktan çıkar; tam ad sayfada kalır
const KAYNAK_NOT = /PROSPECT|ERAS|güncelleme|update|özet|summary|RKÇ|RCT|meta-anal|derleme|review|çalışma|trial|stud|kılavuz|guideline|ortopedi|orthopedics|üst ekstremite|upper limb|veriler|data/i;
const kisa = ad => ad.replace(/\s*\(([^()]*)\)/g, (m, ic) => { const k = ic.split(';').map(x => x.trim()).filter(x => !KAYNAK_NOT.test(x)); return k.length ? ` (${k.join('; ')})` : ''; }).trim();
const KA = l => Object.fromEntries(Object.entries(PROC[l]).map(([k, v]) => [k, kisa(v.name)]));
const PK = Object.keys(PROC.tr);
const KAD = { tr: KA('tr'), en: KA('en') };
const CS = { tr: benzersiz(PK.map(k => [k, slug(KAD.tr[k])])), en: benzersiz(PK.map(k => [k, slug(KAD.en[k])])) };
const yol = {
  blok: (k, l) => l === 'tr' ? `/blok/${BS.tr[k]}/` : `/en/block/${BS.en[k]}/`,
  cer: (k, l) => l === 'tr' ? `/cerrahi/${CS.tr[k]}/` : `/en/surgery/${CS.en[k]}/`,
  bdiz: l => l === 'tr' ? '/blok/' : '/en/block/',
  cdiz: l => l === 'tr' ? '/cerrahi/' : '/en/surgery/',
};

// Uygulamanın USGRX listesinde olmayan bloklar için ad eşlemesi (yalnız bu sayfalardaki bağlantılar için; TR kart adı üzerinde)
const EKRX = [['fnb', /femoral (sinir )?blo|femoral \+/i], ['ftb', /femoral üçgen/i], ['sifib', /uprainguinal fasya iliaka/i], ['itp', /intertransvers/i],
  ['gnb', /genikül/i], ['ankle', /ayak bileği bloğu\b/i], ['ccb', /kostoklavik/i], ['cpb', /klavipektoral/i], ['lfcn', /lateral femoral kutan/i],
  ['tlip', /\bTLIP\b/], ['fam', /önkol ortas/i]];
// --- Blok ↔ cerrahi eşlemesi (app.js item(): anim ∪ usgKeys(ad), suprainguinal fasya iliaka hariç)
const blokAnahtar = it => {
  const ak = (it.anim || []).filter(k => !(k === 'fib' && /uprainguinal/i.test(it.n)));
  const uk = USGRX.filter(r => r[1].test(it.n)).map(r => r[0]).filter(k => !ak.includes(k) && !(k === 'fib' && /uprainguinal/i.test(it.n)));
  const ek = EKRX.filter(r => r[1].test(it.n)).map(r => r[0]).filter(k => !ak.includes(k) && !uk.includes(k));
  return [...ak, ...uk, ...ek].filter(k => GERC[k]);
};
const KULLANIM = Object.fromEntries(KEYS.map(k => [k, []]));
const ITEMKEYS = {};
for (const pk of PK) PROC.tr[pk].items.forEach((it, ix) => {
  const ks = blokAnahtar(it); ITEMKEYS[pk + ':' + ix] = ks;
  for (const k of ks) KULLANIM[k].push({ pk, ix });
});

// --- Sayfa iskeleti
const T = {
  tr: { home: 'Ana sayfa', bloklar: 'Bloklar', cerrahiler: 'Cerrahiler', ac: 'Uygulamayı aç', other: 'English', lang: 'tr', locale: 'tr_TR',
    uyari: 'BlokNavi klinik değerlendirmenin, kurum protokollerinin veya hekim kararının yerini tutmaz. Doz ve teknik bilgilerini uygulamadan önce güncel kaynaklardan doğrulayın.',
    uyariB: 'Tıbbi uyarı', gizlilik: 'Gizlilik politikası', kosul: 'Kullanım koşulları', lisans: 'Lisanslar',
    surum: (m) => `İçerik sürümü ${m.surum} · ${tarih(m.tarih, 'tr')} · hekim kontrolü ${tarih(m.kontrol_tarihi, 'tr')}` },
  en: { home: 'Home', bloklar: 'Blocks', cerrahiler: 'Procedures', ac: 'Open the app', other: 'Türkçe', lang: 'en', locale: 'en_US',
    uyari: 'BlokNavi does not replace clinical assessment, institutional protocols, or professional judgement. Verify dose and technique against current sources before use.',
    uyariB: 'Medical disclaimer', gizlilik: 'Privacy policy', kosul: 'Terms of use', lisans: 'Licences',
    surum: (m) => `Content version ${m.surum} · ${tarih(m.tarih, 'en')} · physician review ${tarih(m.kontrol_tarihi, 'en')}` },
};
const AY = { tr: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
function tarih(t, l) { const [y, a, g] = t.split('-').map(Number); return l === 'tr' ? `${g} ${AY.tr[a - 1]} ${y}` : `${g} ${AY.en[a - 1]} ${y}`; }
const kisalt = (s, n = 158) => s.length <= n ? s : s.slice(0, n - 1).replace(/[\s,;:·–-]+\S*$/, '') + '…';

function sayfa({ l, path, alt, title, desc, h1, crumbs, body, ld, ogType = 'article' }) {
  const t = T[l], url = SITE + path, o = l === 'tr' ? 'en' : 'tr';
  const graph = [{ '@type': 'MedicalWebPage', '@id': url + '#sayfa', url, name: title, description: desc, inLanguage: l,
    isPartOf: { '@id': SITE + '/#website' }, author: { '@id': SITE + '/#yazar' }, publisher: { '@id': SITE + '/#yazar' },
    dateModified: META.tarih, lastReviewed: META.kontrol_tarihi, reviewedBy: { '@id': SITE + '/#yazar' },
    audience: { '@type': 'MedicalAudience', audienceType: 'Clinician' }, ...(ld || {}) },
  { '@type': 'BreadcrumbList', itemListElement: crumbs.map(([n, p], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE + p })) }];
  return `<!doctype html>
<html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="${l}" href="${url}">
<link rel="alternate" hreflang="${o}" href="${SITE + alt}">
<link rel="alternate" hreflang="x-default" href="${SITE + (l === 'tr' ? path : alt)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="${ogType}"><meta property="og:site_name" content="BlokNavi">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/img/og-cover.jpg"><meta property="og:locale" content="${t.locale}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="/icon-192.png" sizes="192x192"><link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180">
<meta name="theme-color" content="#0B6E7F">
<link rel="stylesheet" href="/rehber.css?v=1">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>
</head><body>
<header><nav class="ust" aria-label="${l === 'tr' ? 'Site' : 'Site'}"><a class="logo" href="${l === 'tr' ? '/' : '/en/'}"><img src="/icon-192.png" alt="" width="28" height="28">BlokNavi</a>
<a href="${yol.bdiz(l)}">${t.bloklar}</a><a href="${yol.cdiz(l)}">${t.cerrahiler}</a><a href="${alt}" hreflang="${o}" lang="${o}">${t.other}</a><a class="ac" href="/app/">${t.ac}</a></nav></header>
<main id="icerik">
<nav class="iz" aria-label="${l === 'tr' ? 'Konum' : 'Breadcrumb'}">${crumbs.map(([n, p], i) => i < crumbs.length - 1 ? `<a href="${p}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`).join(' › ')}</nav>
<h1>${esc(h1)}</h1>
${body}
<aside class="uyari"><strong>${t.uyariB}.</strong> ${t.uyari}</aside>
<p class="surum">${esc(t.surum(META))}</p>
</main>
<footer><a href="${l === 'tr' ? '/' : '/en/'}">BlokNavi™</a> · <a href="/gizlilik.html${l === 'en' ? '#en' : ''}">${t.gizlilik}</a> · <a href="/kullanim-kosullari.html${l === 'en' ? '#en' : ''}">${t.kosul}</a> · <a href="/lisanslar.html${l === 'en' ? '#en' : ''}">${t.lisans}</a></footer>
</body></html>
`;
}
const chip = (s, l) => `<span class="chip ${s}">${ST[l][s]}</span>`;
const lnk = (u, t) => /^https:\/\//.test(u) ? `<a href="${esc(u)}" rel="noopener">${esc(t)}</a>` : esc(t);

// --- Blok sayfaları
const cikti = [];
function yaz(p, html) { const d = join(KOK, p); mkdirSync(d, { recursive: true }); writeFileSync(join(d, 'index.html'), html); }
for (const d of ['blok', 'cerrahi', 'en/block', 'en/surgery']) rmSync(join(KOK, d), { recursive: true, force: true });

for (const k of KEYS) for (const l of ['tr', 'en']) {
  const i = l === 'tr' ? 0 : 1, t = T[l], ad = AD[k][i], r = R[k], F = BFAS[k];
  const kul = KULLANIM[k].slice().sort((a, b) => SIRA[PROC.tr[a.pk].items[a.ix].s] - SIRA[PROC.tr[b.pk].items[b.ix].s] || PK.indexOf(a.pk) - PK.indexOf(b.pk));
  const steps = r.steps.map(s => `<h3>${esc(s[i])}</h3><p>${esc(s[2 + i])}</p>`).join('\n');
  const [w, h] = r.size;
  const lab = r.lab.filter(x => x[0] !== 'o' && x[5 + i]).map(x => `<li><b>${esc(x[3 + i])}</b>: ${esc(x[5 + i])}</li>`).join('');
  const kulHtml = kul.length ? `<h2>${l === 'tr' ? 'Uygulamada yer aldığı cerrahiler' : 'Procedures where it appears in the app'}</h2>
<ul class="liste">${kul.map(({ pk, ix }) => { const it = PROC[l][pk].items[ix]; return `<li><a href="${yol.cer(pk, l)}">${esc(KAD[l][pk])}</a> ${chip(it.s, l)}<br><small>${esc(it.n)}${it.ev ? ' · ' + esc(it.ev) : ''}</small></li>`; }).join('\n')}</ul>` : '';
  const ilk = r.steps[0][2 + i], adK = bAd(k, l), es = esAd(ADL.blok, k, l, ad);
  const desc = kisalt(l === 'tr'
    ? `${adK}: ${F ? 'hedef bölge ' + F[0].split(' (')[0].toLocaleLowerCase('tr') + '; ' : ''}gerçek ultrason görüntüsünde sonoanatomi, iğne yolu ve lokal anestezik yayılımı, kaynaklarıyla. ${ilk}`
    : `${adK}: ${F ? 'target region ' + F[1].split(' (')[0].toLowerCase() + '; ' : ''}sonoanatomy, needle path and local anaesthetic spread on a real ultrasound image, with sources. ${ilk}`);
  const body = `${digerAd(es.filter(x => x !== ADL.blok[k].kisa || !adK.includes(x)), l)}
<p class="giris">${l === 'tr' ? 'Bu sayfa, BlokNavi uygulamasındaki bloğun gerçek USG eğitim katmanı ve hedef bölge metninin özetidir. Sanal prob, 3B anatomi ve diseksiyon görünümü uygulamadadır.' : 'This page summarises the real-ultrasound teaching layer and target-region text for this block in the BlokNavi app. The virtual probe, 3D anatomy and dissection views are in the app.'}</p>
<p><a class="btn" href="/app/">${l === 'tr' ? 'Uygulamada aç: USG, 3B anatomi ve diseksiyon' : 'Open in the app: ultrasound, 3D anatomy and dissection'}</a></p>
${F ? `<h2>${l === 'tr' ? 'Hedef bölge' : 'Target region'}</h2><p>${esc(F[i])}</p><h3>${l === 'tr' ? 'Katmanlar (deriden derine)' : 'Layers (skin to deep)'}</h3><p>${esc(F[2 + i])}</p>` : ''}
<h2>${l === 'tr' ? 'Gerçek USG görüntüsünde adım adım' : 'Step by step on a real ultrasound image'}</h2>
<figure><img src="/app/${esc(r.img)}" width="${w}" height="${h}" loading="lazy" alt="${esc(r.title[i])}">
<figcaption>${esc(r.title[i])}. ${lnk(r.src.url, r.src[l])}${r.src.lic ? ` · ${lnk(r.src.licUrl, r.src.lic)}` : ''}. ${l === 'tr' ? 'Uygulamadaki etiketler, iğne izi ve LA yayılımı bu statik görüntüde çizili değildir.' : 'The labels, needle trace and LA spread drawn in the app are not shown on this static image.'}</figcaption></figure>
${lab ? `<ul class="etiket">${lab}</ul>` : ''}
${steps}
${kulHtml}
<h2>${l === 'tr' ? 'Kaynak' : 'Source'}</h2><ul class="liste"><li>${lnk(r.src.url, r.src[l])}${r.src.lic ? ` (${esc(r.src.lic)})` : ''}</li></ul>`;
  const path = yol.blok(k, l), alt = yol.blok(k, l === 'tr' ? 'en' : 'tr');
  const title = l === 'tr' ? `${adK}: USG anatomisi, iğne yolu ve LA yayılımı | BlokNavi` : `${adK}: ultrasound anatomy, needle path and LA spread | BlokNavi`;
  yaz(path, sayfa({ l, path, alt, title, desc, h1: adK, crumbs: [[t.home, l === 'tr' ? '/' : '/en/'], [t.bloklar, yol.bdiz(l)], [ad, path]], body,
    ld: { about: { '@type': 'MedicalProcedure', name: ad, ...(es.length ? { alternateName: es } : {}) }, primaryImageOfPage: { '@type': 'ImageOfPage', contentUrl: SITE + '/app/' + r.img, license: r.src.licUrl, creditText: r.src[l] } } }));
  cikti.push({ loc: path, alt: { [l]: path, [l === 'tr' ? 'en' : 'tr']: alt }, dosya: path.slice(1) + 'index.html' });
}

// --- Cerrahi sayfaları
for (const pk of PK) for (const l of ['tr', 'en']) {
  const i = l === 'tr' ? 0 : 1, t = T[l], P = PROC[l][pk], Ptr = PROC.tr[pk], ad = KAD[l][pk];
  const items = P.items.map((it, ix) => ({ it, ix })).sort((a, b) => SIRA[a.it.s] - SIRA[b.it.s] || a.ix - b.ix);
  // Her seçeneğin başlığı sayfa içi bağlantı hedefi (arama sonuçlarında "sayfaya atla" bağlantıları için)
  const HID = benzersiz(items.map(({ ix }) => [ix, slug(P.items[ix].n.split(/\s*[(,;:]/)[0]) || 'secenek']));
  const kart = ({ it, ix }) => { const ks = ITEMKEYS[pk + ':' + ix];
    return `<li class="kart"><h3 id="${HID[ix]}">${esc(it.n)}</h3><p>${chip(it.s, l)} <span class="chip tek">${esc(TECH[l][it.tech] || '')}</span></p>${it.ev ? `<p class="kanit">${l === 'tr' ? 'Kanıt' : 'Evidence'}: ${esc(it.ev)}</p>` : ''}<p>${esc(it.w)}</p>${ks.length ? `<p class="bl">${ks.map(k => `<a href="${yol.blok(k, l)}">${esc(AD[k][i])}</a>`).join(' · ')}</p>` : ''}</li>`; };
  const anahtar = [Ptr.src, Ptr.src2, ...(Ptr.srcx || [])].filter(Boolean);
  for (const it of Ptr.items) for (const s of (Array.isArray(it.src) ? it.src : it.src ? [it.src] : [])) if (!anahtar.includes(s)) anahtar.push(s);
  const kay = anahtar.map(s => K[l][s] || K.tr[s]).filter(Boolean);
  const bolge = [Ptr.reg, Ptr.reg2].filter(Boolean).map(b => BOLGE[b] ? BOLGE[b][i] : b).join(', ');
  const ap = { open: ['açık', 'open'], closed: ['kapalı', 'closed'], both: ['açık ve kapalı', 'open and closed'] }[Ptr.ap]?.[i] || '';
  const ces = esAd(ADL.cerrahi, pk, l, ad), cesP = ces.length ? ' (' + ces.slice(0, 2).join(', ') + ')' : '';
  // Açıklamada önerilen ve isteğe bağlı seçeneklerin kısa adları (parantez ve virgülden sonrası çıkarılır)
  const secAd = [...new Set(items.filter(x => x.it.s === 'rec' || x.it.s === 'opt').map(x => x.it.n.split(/\s*[(,;:]/)[0].trim()).filter(Boolean))];
  const kucukBas = x => /^\p{Lu}\p{Ll}/u.test(x) ? x.charAt(0).toLocaleLowerCase(l) + x.slice(1) : x; // kısaltmalar (M-TAPA, TAP) olduğu gibi kalır
  const desc = kisalt(l === 'tr'
    ? `${ad}${cesP} için analjezi ve blok seçenekleri${secAd.length ? ': ' + secAd.map(kucukBas).join(', ') : ''}; öneri ve kanıt düzeyiyle.`
    : `Analgesia and nerve block options for ${kucukBas(ad)}${cesP}${secAd.length ? ': ' + secAd.map(kucukBas).join(', ') : ''}; with recommendation and evidence levels.`);
  const GB = { tr: { rec: 'Önerilen analjezi ve blok seçenekleri', opt: 'İsteğe bağlı analjezi ve blok seçenekleri', no: 'Önerilmeyen seçenekler', na: 'Değerlendirilmeyen seçenekler' },
    en: { rec: 'Recommended analgesia and block options', opt: 'Optional analgesia and block options', no: 'Not recommended', na: 'Not evaluated' } };
  const icindekiler = `<nav class="icindekiler" aria-label="${l === 'tr' ? 'Bu sayfadaki seçenekler' : 'Options on this page'}"><h2>${l === 'tr' ? 'Bu sayfadaki analjezi ve blok seçenekleri' : 'Analgesia and block options on this page'}</h2><ul class="liste">${items.map(({ it, ix }) => `<li><a href="#${HID[ix]}">${esc(it.n)}</a> ${chip(it.s, l)}</li>`).join('\n')}</ul></nav>`;
  const grup = s => { const g = items.filter(x => x.it.s === s); return g.length ? `<h2>${GB[l][s]}</h2><ul class="kartlar">${g.map(kart).join('\n')}</ul>` : ''; };
  const body = `${digerAd(ces, l)}
${ad !== P.name ? `<p class="tam">${l === 'tr' ? 'Uygulamadaki başlık' : 'Title in the app'}: ${esc(P.name)}</p>` : ''}
<p class="giris">${l === 'tr' ? `Bölge: ${esc(bolge)} · ${esc(ap)} cerrahi. Bu sayfa BlokNavi uygulamasındaki cerrahi kartının statik kopyasıdır; ilaç, antitrombotik süre ve doz hesapları uygulamadadır.` : `Region: ${esc(bolge)} · ${esc(ap)} surgery. This page is a static copy of the procedure card in the BlokNavi app; drug, antithrombotic timing and dose calculations are in the app.`}</p>
<p><a class="btn" href="/app/">${l === 'tr' ? 'Uygulamada aç' : 'Open in the app'}</a></p>
${icindekiler}
${['rec', 'opt', 'no', 'na'].map(grup).join('\n')}
<h2>${l === 'tr' ? 'Kaynaklar' : 'Sources'}</h2><ol class="liste">${kay.map(x => `<li>${lnk(x.u, x.t)}</li>`).join('\n')}</ol>`;
  const path = yol.cer(pk, l), alt = yol.cer(pk, l === 'tr' ? 'en' : 'tr');
  const title = l === 'tr' ? `${ad} için blok ve analjezi seçenekleri | BlokNavi` : `Nerve blocks and analgesia for ${kucukBas(ad)} | BlokNavi`;
  yaz(path, sayfa({ l, path, alt, title, desc, h1: l === 'tr' ? `${ad} için blok ve analjezi seçenekleri` : `${ad}: nerve block and analgesia options`,
    crumbs: [[t.home, l === 'tr' ? '/' : '/en/'], [t.cerrahiler, yol.cdiz(l)], [ad, path]], body,
    ld: { about: { '@type': 'SurgicalProcedure', name: ad, ...(ces.length ? { alternateName: ces } : {}) }, citation: kay.filter(x => /^https:/.test(x.u)).map(x => ({ '@type': 'CreativeWork', name: x.t, url: x.u })),
      mainEntity: { '@type': 'ItemList', name: l === 'tr' ? 'Analjezi ve blok seçenekleri' : 'Analgesia and block options', itemListElement: items.map(({ it, ix }, n) => ({ '@type': 'ListItem', position: n + 1, name: it.n, url: SITE + path + '#' + HID[ix] })) } } }));
  cikti.push({ loc: path, alt: { [l]: path, [l === 'tr' ? 'en' : 'tr']: alt }, dosya: path.slice(1) + 'index.html' });
}

// --- Dizin sayfaları
const coll = l => new Intl.Collator(l);
for (const l of ['tr', 'en']) {
  const i = l === 'tr' ? 0 : 1, t = T[l], o = l === 'tr' ? 'en' : 'tr';
  const bk = KEYS.slice().sort((a, b) => coll(l).compare(AD[a][i], AD[b][i]));
  const kadE = pk => { const e = esAd(ADL.cerrahi, pk, l, KAD[l][pk]); return e.length ? ` <small>(${e.map(esc).join(', ')})</small>` : ''; };
  const bbody = `<p class="giris">${l === 'tr' ? `BlokNavi'deki ${KEYS.length} bloğun her biri için hedef bölge, gerçek USG görüntüsünde sonoanatomi, iğne yolu ve LA yayılımı ile uygulamada yer aldığı cerrahiler.` : `For each of the ${KEYS.length} blocks in BlokNavi: target region, sonoanatomy, needle path and LA spread on a real ultrasound image, and the procedures where it appears in the app.`}</p>
<ul class="dizin">${bk.map(k => `<li><a href="${yol.blok(k, l)}">${esc(bAd(k, l))}</a>${BFAS[k] ? `<br><small>${esc(BFAS[k][i])}</small>` : ''}</li>`).join('\n')}</ul>`;
  const bp = yol.bdiz(l);
  yaz(bp, sayfa({ l, path: bp, alt: yol.bdiz(o), ogType: 'website', title: l === 'tr' ? `Rejyonel bloklar: ${KEYS.length} blok, USG anatomisi ve teknik | BlokNavi` : `Regional blocks: ${KEYS.length} blocks, ultrasound anatomy and technique | BlokNavi`,
    desc: l === 'tr' ? `BlokNavi'deki ${KEYS.length} rejyonel bloğun listesi: hedef bölge, gerçek USG görüntüsünde sonoanatomi, iğne yolu ve lokal anestezik yayılımı.` : `List of the ${KEYS.length} regional blocks in BlokNavi: target region, sonoanatomy, needle path and local anaesthetic spread on real ultrasound images.`,
    h1: l === 'tr' ? 'Rejyonel bloklar' : 'Regional blocks', crumbs: [[t.home, l === 'tr' ? '/' : '/en/'], [t.bloklar, bp]], body: bbody, ld: { '@type': ['MedicalWebPage', 'CollectionPage'] } }));
  cikti.push({ loc: bp, alt: { [l]: bp, [o]: yol.bdiz(o) }, dosya: bp.slice(1) + 'index.html' });

  const sira = ['neck', 'thorax', 'breast', 'upper', 'mid', 'lower', 'groin', 'pelvis', 'ue', 'limb', 'spine'];
  const cbody = `<p class="giris">${l === 'tr' ? `BlokNavi'deki ${PK.length} cerrahinin her biri için blok seçenekleri, öneri ve kanıt düzeyi, kaynakları.` : `For each of the ${PK.length} procedures in BlokNavi: block options, recommendation and evidence levels, and sources.`}</p>
${sira.map(b => { const ps = PK.filter(pk => PROC.tr[pk].reg === b); return ps.length ? `<h2>${esc(BOLGE[b][i])}</h2><ul class="dizin">${ps.map(pk => `<li><a href="${yol.cer(pk, l)}">${esc(KAD[l][pk])}</a>${kadE(pk)}</li>`).join('\n')}</ul>` : ''; }).join('\n')}`;
  const cp = yol.cdiz(l);
  yaz(cp, sayfa({ l, path: cp, alt: yol.cdiz(o), ogType: 'website', title: l === 'tr' ? `Cerrahiye göre rejyonel blok seçenekleri: ${PK.length} cerrahi | BlokNavi` : `Procedure-specific regional block options: ${PK.length} procedures | BlokNavi`,
    desc: l === 'tr' ? `${PK.length} cerrahi için rejyonel anestezi seçenekleri; öneri düzeyi, kanıt düzeyi ve kaynaklarıyla (PROSPECT ve güncel çalışmalar).` : `Regional anaesthesia options for ${PK.length} procedures, with recommendation level, evidence and sources (PROSPECT and recent studies).`,
    h1: l === 'tr' ? 'Cerrahiye göre blok seçenekleri' : 'Block options by procedure', crumbs: [[t.home, l === 'tr' ? '/' : '/en/'], [t.cerrahiler, cp]], body: cbody, ld: { '@type': ['MedicalWebPage', 'CollectionPage'] } }));
  cikti.push({ loc: cp, alt: { [l]: cp, [o]: yol.cdiz(o) }, dosya: cp.slice(1) + 'index.html' });
}
writeFileSync(join(KOK, 'tools/seo-sayfalar.json'), JSON.stringify(cikti, null, 1) + '\n');
const eslesmeyen = KEYS.filter(k => !KULLANIM[k].length);
console.log(`✓ ${cikti.length} sayfa yazıldı (${KEYS.length} blok × 2, ${PK.length} cerrahi × 2, 4 dizin). Cerrahi kartında adı geçmeyen blok: ${eslesmeyen.length} (${eslesmeyen.join(', ')})`);

// --- Ana sayfadan blok ve cerrahi sayfalarına bağlantılar (index.html ve en/index.html içindeki <!-- seo-baglanti --> işaretleri arasına)
const ONE_B = ['isb', 'scb', 'esp', 'tap', 'ql2', 'peng', 'fib', 'acb', 'pop', 'pvb', 'sap', 'rsb', 'tfpb', 'ostap', 'mtapa', 'ipack'];
const ONE_C = ['cs', 'tka', 'tha', 'hip', 'chole', 'hernia', 'breast_major', 'shoulder', 'vats', 'appy'];
for (const pk of PK) if (!ADL.cerrahi[pk]) throw new Error('seo-adlar.json: cerrahi eksik ' + pk);
for (const [dosya, l] of [['index.html', 'tr'], ['en/index.html', 'en']]) {
  const i = l === 'tr' ? 0 : 1, yolu = join(KOK, dosya), html = readFileSync(yolu, 'utf8');
  const blok = `<!-- seo-baglanti -->
<section id="${l === 'tr' ? 'rehber' : 'guide'}"><div class="w rehber-bag">
  <h2>${l === 'tr' ? 'Blok ve cerrahi rehberi' : 'Block and procedure guide'}</h2>
  <p>${l === 'tr' ? `Her blok için gerçek USG görüntüsünde sonoanatomi, iğne yolu ve LA yayılımı; her cerrahi için öneri ve kanıt düzeyiyle blok seçenekleri. Tümü: <a href="${yol.bdiz(l)}">${KEYS.length} blok</a> · <a href="${yol.cdiz(l)}">${PK.length} cerrahi</a>.` : `For each block: sonoanatomy, needle path and LA spread on a real ultrasound image; for each procedure: block options with recommendation and evidence levels. All: <a href="${yol.bdiz(l)}">${KEYS.length} blocks</a> · <a href="${yol.cdiz(l)}">${PK.length} procedures</a>.`}</p>
  <h3>${l === 'tr' ? 'Bloklar' : 'Blocks'}</h3>
  <ul>${ONE_B.map(k => `<li><a href="${yol.blok(k, l)}">${esc(bAd(k, l))}</a></li>`).join('')}</ul>
  <h3>${l === 'tr' ? 'Cerrahiler' : 'Procedures'}</h3>
  <ul>${ONE_C.map(pk => `<li><a href="${yol.cer(pk, l)}">${esc(KAD[l][pk])}</a></li>`).join('')}</ul>
</div></section>
<!-- /seo-baglanti -->`;
  const yeni = html.replace(/<!-- seo-baglanti -->[\s\S]*?<!-- \/seo-baglanti -->/, () => blok);
  if (yeni === html && !html.includes(blok)) throw new Error(dosya + ': seo-baglanti işareti yok');
  writeFileSync(yolu, yeni);
}
