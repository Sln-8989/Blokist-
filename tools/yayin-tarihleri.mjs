// BlokNavi – yayın öncesi tarih eşitleme ve denetimi.
// Her yayından (main'e push) önce çalıştırın:  node tools/yayin-tarihleri.mjs [YYYY-AA-GG]
//  1. app/data/*.json içerik tarihleri ile doğrulama kaydının tarihini karşılaştırır. Doğrulama kaydı
//     en yeni içerik tarihinden eskiyse durur: önce o yayının satırını dogrulama.json (TR+EN) dosyasına ekleyin.
//  2. TR ve EN veri dosyalarının sürüm/tarihlerinin aynı olduğunu denetler.
//  3. lisanslar.html'yi USG kaynaklarından yeniden üretir; liste değiştiyse tarihini yayın günü yapar.
//  4. sitemap.xml'yi yeniden yazar: origin/main'e göre değişen sayfaların lastmod değeri yayın günü olur,
//     değişmeyenler önceki değerini korur. Yeni sayfa eklenince SAYFALAR listesine yazın.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
const GUN = process.argv[2] || new Date().toISOString().slice(0, 10);
if (!/^\d{4}-\d{2}-\d{2}$/.test(GUN)) { console.error('Tarih biçimi YYYY-AA-GG olmalı'); process.exit(1); }
const git = (...a) => execFileSync('git', ['-C', KOK, ...a], { encoding: 'utf8' });
let hata = 0;

// 1–2. İçerik ve doğrulama kaydı tarihleri
const meta = (d) => Object.fromEntries(readdirSync(join(KOK, d)).filter(f => f.endsWith('.json'))
  .map(f => [f.replace('.json', ''), JSON.parse(readFileSync(join(KOK, d, f), 'utf8'))._meta]));
const tr = meta('app/data'), en = meta('app/data/en');
const icerik = Object.entries(tr).filter(([k]) => k !== 'dogrulama').map(([, m]) => m.tarih).sort().pop();
const dog = tr.dogrulama.tarih;
console.log(`En yeni içerik tarihi: ${icerik} · doğrulama kaydı: ${dog} · yayın günü: ${GUN}`);
if (dog < icerik) { console.error(`✗ Doğrulama kaydı (${dog}) içerikten (${icerik}) eski. Bu yayının satırını app/data/dogrulama.json ve app/data/en/dogrulama.json dosyalarına ekleyip tarihini güncelleyin.`); hata = 1; }
for (const [k, m] of Object.entries(tr)) {
  const e = en[k];
  if (!e) { console.error(`✗ EN dosyası yok: ${k}`); hata = 1; continue; }
  if (e.surum !== m.surum || e.tarih !== m.tarih) { console.error(`✗ TR/EN farklı: ${k} (${m.surum} ${m.tarih} / ${e.surum} ${e.tarih})`); hata = 1; }
}
if (hata) process.exit(1);

// 3. Lisanslar sayfası
const lisYol = join(KOK, 'lisanslar.html');
const eskiLisTarih = (() => {
  if (!existsSync(lisYol)) return GUN;
  const m = /Last updated: (\d+) (\w+) (\d{4})/.exec(readFileSync(lisYol, 'utf8'));
  const AY = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return m ? `${m[3]}-${String(AY.indexOf(m[2]) + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}` : GUN;
})();
const eskiLis = existsSync(lisYol) ? readFileSync(lisYol, 'utf8') : '';
execFileSync('node', [join(KOK, 'tools/lisanslar-uret.mjs'), eskiLisTarih], { stdio: 'inherit' });
if (readFileSync(lisYol, 'utf8') !== eskiLis && eskiLisTarih !== GUN) {
  execFileSync('node', [join(KOK, 'tools/lisanslar-uret.mjs'), GUN], { stdio: 'inherit' });
}

// 4. Site haritası
const SAYFALAR = [
  { loc: '/', izle: ['index.html', 'site.css', 'img/'], alt: true },
  { loc: '/en/', izle: ['en/index.html', 'site.css', 'img/'], alt: true },
  { loc: '/app/', izle: ['app/'] },
  { loc: '/gizlilik.html', izle: ['gizlilik.html'] },
  { loc: '/kullanim-kosullari.html', izle: ['kullanim-kosullari.html'] },
  { loc: '/lisanslar.html', izle: ['lisanslar.html'] },
];
// Statik blok ve cerrahi sayfaları (arama motorları için) önce yeniden üretilir; listeleri site haritasına eklenir.
execFileSync('node', [join(KOK, 'tools/seo-sayfalar.mjs')], { stdio: 'inherit' });
execFileSync('node', [join(KOK, 'tools/sayac-ekle.mjs')], { stdio: 'inherit' });
// Güvenlik meta etiketleri (CSP) en son: satır içi betiklerin özetleri son hâllerinden hesaplanır.
execFileSync('node', [join(KOK, 'tools/guvenlik-ekle.mjs')], { stdio: 'inherit' });
for (const p of JSON.parse(readFileSync(join(KOK, 'tools/seo-sayfalar.json'), 'utf8'))) SAYFALAR.push({ loc: p.loc, izle: [p.dosya], alt: p.alt });
const SITE = 'https://www.bloknavi.com';
const smYol = join(KOK, 'sitemap.xml');
const eski = {};
for (const m of readFileSync(smYol, 'utf8').matchAll(/<loc>([^<]+)<\/loc>[\s\S]*?<lastmod>([^<]+)<\/lastmod>/g)) eski[m[1].replace(SITE, '')] = m[2];
let degisen = [];
try { git('fetch', '-q', 'origin', 'main'); } catch { /* çevrimdışı: yerel origin/main kullanılır */ }
try {
  const taban = git('merge-base', 'HEAD', 'origin/main').trim();
  degisen = (git('diff', '--name-only', taban) + git('ls-files', '--others', '--exclude-standard')).split('\n').filter(Boolean);
} catch { console.error('origin/main bulunamadı; bütün sayfalar yayın günüyle işaretlenecek.'); degisen = null; }
const alt = `\n    <xhtml:link rel="alternate" hreflang="tr" href="${SITE}/"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${SITE}/en/"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/"/>`;
const govde = SAYFALAR.map(s => {
  const degisti = degisen === null || !eski[s.loc] || degisen.some(f => s.izle.some(i => i.endsWith('/') ? f.startsWith(i) : f === i));
  const lm = degisti ? GUN : eski[s.loc];
  if (!s.izle[0].endsWith('/index.html')) console.log(`${s.loc.padEnd(26)} ${lm}${degisti ? ' (güncellendi)' : ''}`);
  const a = s.alt === true ? alt : s.alt ? `\n    <xhtml:link rel="alternate" hreflang="tr" href="${SITE}${s.alt.tr}"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${s.alt.en}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${s.alt.tr}"/>` : '';
  return `  <url>\n    <loc>${SITE}${s.loc}</loc>${a}\n    <lastmod>${lm}</lastmod>\n  </url>`;
}).join('\n');
writeFileSync(smYol, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${govde}\n</urlset>\n`);
console.log('✓ Tarihler tutarlı; sitemap.xml güncellendi.');
