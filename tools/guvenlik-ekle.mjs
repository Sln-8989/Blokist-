// BlokNavi – sayfalara güvenlik meta etiketlerini ekler (İçerik Güvenliği Politikası, CSP + Referrer-Policy).
// Site GitHub Pages'te yayınlandığı için HTTP başlığı eklenemez; bu yüzden politika her sayfanın <head> başına <meta> olarak yazılır.
// Sayfadaki her satır içi <script> bloğunun SHA-256 özeti politikaya eklenir; satır içi betik değişirse bu araç yeniden çalışmalıdır.
// tools/yayin-tarihleri.mjs bunu sayaç eklendikten sonra çağırır. Yalnız denetim için: node tools/guvenlik-ekle.mjs --denetle
// Meta ile verilemeyenler (HSTS, frame-ancestors/X-Frame-Options, X-Content-Type-Options) için docs/GUVENLIK.md'ye bakın.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
const DENETLE = process.argv.includes('--denetle');
const BAS = '<!-- guvenlik -->', SON = '<!-- /guvenlik -->';
const rx = /<!-- guvenlik -->[\s\S]*?<!-- \/guvenlik -->\n?/g;
// İzin verilen dış adresler: yalnız Cloudflare Web Analytics (tools/sayac.json). Yeni bir dış betik/servis eklenirse buraya da eklenmeli.
const SAYAC_BETIK = 'https://static.cloudflareinsights.com';
const SAYAC_VERI = 'https://cloudflareinsights.com';

function* html(d) {
  for (const a of readdirSync(d)) {
    if (a === '.git' || a === 'node_modules' || a === 'docs' || a === 'tools') continue;
    const p = join(d, a);
    if (statSync(p).isDirectory()) yield* html(p); else if (a.endsWith('.html')) yield p;
  }
}

// Çalıştırılan satır içi betikler (src yok; JSON-LD gibi veri blokları hariç).
function satirIci(s) {
  const ozet = [];
  for (const m of s.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)) {
    const at = m[1] || '';
    if (/\ssrc\s*=/i.test(at)) continue;
    const tur = /\stype\s*=\s*["']?([^"'\s>]+)/i.exec(at);
    if (tur && !/^(module|text\/javascript|application\/javascript)$/i.test(tur[1])) continue;
    ozet.push(`'sha256-${createHash('sha256').update(m[2], 'utf8').digest('base64')}'`);
  }
  return [...new Set(ozet)];
}

function politika(s) {
  const dis = /static\.cloudflareinsights\.com/.test(s);
  return [
    "default-src 'self'",
    `script-src 'self' ${satirIci(s).join(' ')}${dis ? ' ' + SAYAC_BETIK : ''}`.replace(/\s+/g, ' ').trim(),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${dis ? ' ' + SAYAC_VERI : ''}`,
    "media-src 'self'",
    "worker-src 'self'",
    "manifest-src 'self'",
    "frame-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    'upgrade-insecure-requests'
  ].join('; ');
}

function etiket(s) {
  return `${BAS}<meta http-equiv="Content-Security-Policy" content="${politika(s)}"><meta name="referrer" content="strict-origin-when-cross-origin">${SON}\n`;
}

let n = 0, hata = 0;
for (const p of html(KOK)) {
  const s = readFileSync(p, 'utf8');
  let t = s.replace(rx, '');
  // Politika, ilk betikten önce gelmeli: <meta charset> varsa hemen sonrasına, yoksa <head> açılışından sonra.
  const cs = /<meta\s+charset[^>]*>\s*/i.exec(t);
  const hd = /<head(\s[^>]*)?>\s*/i.exec(t);
  const yer = cs ? cs.index + cs[0].length : hd ? hd.index + hd[0].length : -1;
  if (yer < 0) { console.error(`✗ ${relative(KOK, p)}: <head> bulunamadı`); hata++; continue; }
  const ilkBetik = t.search(/<script[\s>]/i);
  if (ilkBetik >= 0 && ilkBetik < yer) { console.error(`✗ ${relative(KOK, p)}: betik <meta charset>'tan önce`); hata++; continue; }
  t = t.slice(0, yer) + etiket(t) + t.slice(yer);
  if (t !== s) {
    if (DENETLE) { console.error(`✗ ${relative(KOK, p)}: güvenlik etiketi güncel değil`); hata++; }
    else { writeFileSync(p, t); n++; }
  }
}
if (hata) { console.error(`✗ ${hata} sayfada sorun var${DENETLE ? '; node tools/guvenlik-ekle.mjs çalıştırın' : ''}.`); process.exit(1); }
console.log(DENETLE ? '✓ Güvenlik etiketleri bütün sayfalarda güncel.' : `✓ Güvenlik etiketleri ${n} sayfada güncellendi.`);
