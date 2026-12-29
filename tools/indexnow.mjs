// BlokNavi – IndexNow bildirimi (Bing, Yandex, Seznam, Naver vb. aynı anda alır).
// Yayından (main'e push) ve canlı sitede kontrolden SONRA çalıştırılır; site haritasındaki bütün adresleri bildirir.
// Anahtar dosyası site kökünde: /ba2bea0fc2dd5109c7145e661525f0d6.txt (içinde yalnız anahtar). Google IndexNow kullanmaz; Google için Search Console site haritası yeterli.
// Kullanım: node tools/indexnow.mjs           (yalnız listeyi gösterir)
//           node tools/indexnow.mjs --gonder  (api.indexnow.org'a gönderir)
//           --degisen ile yalnız son yayında değişen adresler. GitHub'da .github/workflows/indexnow.yml her main yayınından sonra bunu çalıştırır.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
const ANAHTAR = 'ba2bea0fc2dd5109c7145e661525f0d6';
// --degisen: yalnız lastmod'u site haritasındaki en yeni tarih olan adresler (son yayında değişenler); yoksa hepsi
const kayit = [...readFileSync(join(KOK, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>[\s\S]*?<lastmod>([^<]+)<\/lastmod>/g)].map(m => [m[1], m[2]]);
const enYeni = kayit.map(x => x[1]).sort().pop();
const urlList = kayit.filter(x => !process.argv.includes('--degisen') || x[1] === enYeni).map(x => x[0]);
console.log(urlList.length + ' adres');
if (process.argv.includes('--gonder')) {
  const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: 'www.bloknavi.com', key: ANAHTAR, keyLocation: 'https://www.bloknavi.com/' + ANAHTAR + '.txt', urlList }) });
  console.log('IndexNow yanıtı:', r.status, r.statusText, '(200 ya da 202 = alındı)');
  if (r.status !== 200 && r.status !== 202) process.exit(1);
}
