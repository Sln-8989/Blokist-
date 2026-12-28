// BlokNavi – çerezsiz ziyaret sayacı (Cloudflare Web Analytics) betiğini sayfalara ekler.
// Jeton tools/sayac.json içindedir (Cloudflare panelindeki JS parçasındaki "token"; gizli değildir, sayfa kaynağında görünür).
// Jeton boşsa betik bütün sayfalardan kaldırılır. tools/yayin-tarihleri.mjs bunu statik sayfalar üretildikten sonra çağırır.
// Gizlilik metni (gizlilik.html) sayacı anlatır; sayaç kaldırılırsa metin de güncellenmelidir.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
const { token } = JSON.parse(readFileSync(join(KOK, 'tools/sayac.json'), 'utf8'));
if (token && !/^[0-9a-f]{32}$/i.test(token)) { console.error('✗ tools/sayac.json: jeton 32 karakterlik onaltılık olmalı'); process.exit(1); }
const ATLA = new Set(['app/sanal-prob-onizleme.html']);
const BAS = '<!-- sayac -->', SON = '<!-- /sayac -->';
const etiket = token ? `${BAS}<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${token}"}'></script>${SON}\n` : '';
const rx = /<!-- sayac -->[\s\S]*?<!-- \/sayac -->\n?/g;

function* html(d) {
  for (const a of readdirSync(d)) {
    if (a === '.git' || a === 'node_modules' || a === 'docs' || a === 'tools') continue;
    const p = join(d, a);
    if (statSync(p).isDirectory()) yield* html(p); else if (a.endsWith('.html')) yield p;
  }
}
let n = 0;
for (const p of html(KOK)) {
  if (ATLA.has(relative(KOK, p))) continue;
  const s = readFileSync(p, 'utf8');
  let t = s.replace(rx, '');
  if (etiket) { const i = t.lastIndexOf('</body>'); if (i < 0) continue; t = t.slice(0, i) + etiket + t.slice(i); }
  if (t !== s) { writeFileSync(p, t); n++; }
}
console.log(token ? `✓ Sayaç ${n} sayfada güncellendi.` : `✓ Sayaç jetonu yok; ${n} sayfadan kaldırıldı.`);
