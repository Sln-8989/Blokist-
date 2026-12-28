// BlokNavi – lisanslar.html üretici.
// Gerçek USG görüntülerinin künye ve lisanslarını app/usg-gercek.js ve app/sanal-prob.js içindeki
// kaynak (src) kayıtlarından okur; sabit bölümlerle birlikte lisanslar.html dosyasını yeniden yazar.
// Kullanım: node tools/lisanslar-uret.mjs [YYYY-AA-GG]   (tarih verilmezse bugün)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
const TARIH = process.argv[2] || new Date().toISOString().slice(0, 10);
const AY_TR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const AY_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const [y, a, g] = TARIH.split('-').map(Number);
const tarihTR = `${g} ${AY_TR[a - 1]} ${y}`, tarihEN = `${g} ${AY_EN[a - 1]} ${y}`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Kaynak kayıtları: nesne biçimi {tr, en, url, lic, licUrl} ve dizi biçimi [tr, en, url, lic, licUrl, ...]
const kayit = new Map();
for (const f of ['app/usg-gercek.js', 'app/sanal-prob.js']) {
  const s = readFileSync(join(KOK, f), 'utf8');
  const nesne = /src:\s*\{\s*tr:\s*'([^']*)',\s*en:\s*'([^']*)',\s*url:\s*'([^']*)',\s*lic:\s*'([^']*)',\s*licUrl:\s*'([^']*)'/g;
  const dizi = /"src":\["([^"]*)","([^"]*)","([^"]*)","([^"]*)","([^"]*)"/g;
  const json = /"src":\{"tr":"([^"]*)","en":"([^"]*)","url":"([^"]*)","lic":"([^"]*)","licUrl":"([^"]*)"/g;
  for (const re of [nesne, json, dizi]) {
    let m;
    while ((m = re.exec(s))) {
      const [, tr, en, url, lic, licUrl] = m;
      if (!/^https:\/\/doi\.org\//.test(url) || !/^CC BY/.test(lic)) continue;
      if (!kayit.has(url)) kayit.set(url, { tr: tr.replace(/^Görüntü(ler)?:\s*/, ''), en: en.replace(/^Images?:\s*/, ''), url, lic, licUrl });
    }
  }
}
const liste = [...kayit.values()].sort((p, q) => p.en.localeCompare(q.en, 'en'));
if (liste.length < 40) { console.error('Beklenenden az görüntü kaydı bulundu: ' + liste.length); process.exit(1); }
const satir = (dil) => liste.map(k => `<li>${esc(dil === 'tr' ? k.tr : k.en)}. <a href="${esc(k.url)}" target="_blank" rel="noopener">${esc(k.url.replace('https://doi.org/', 'doi:'))}</a> · <a href="${esc(k.licUrl)}" target="_blank" rel="noopener">${esc(k.lic)}</a></li>`).join('\n');

const html = `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><link rel="icon" href="/icon-192.png" sizes="192x192"><link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>BlokNavi – Lisanslar ve atıflar / Licences and attributions</title>
<meta name="description" content="BlokNavi'de kullanılan üçüncü taraf içeriklerin (3B anatomi modelleri, gerçek ultrason görüntüleri, LAST kontrol listeleri, yazılım kütüphaneleri) kaynakları ve lisansları.">
<link rel="canonical" href="https://www.bloknavi.com/lisanslar.html">
<link rel="icon" href="/favicon.ico" sizes="any">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta property="og:type" content="article">
<meta property="og:site_name" content="BlokNavi">
<meta property="og:title" content="BlokNavi – Lisanslar ve atıflar">
<meta property="og:url" content="https://www.bloknavi.com/lisanslar.html">
<meta property="og:image" content="https://www.bloknavi.com/img/og-cover.jpg">
<meta name="twitter:card" content="summary_large_image">
<style>body{font:16px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;max-width:720px;margin:0 auto;padding:24px 18px;color:#1d2b2b}h1{font-size:24px;color:#0B6E7F}h2{font-size:18px;margin-top:28px}small{color:#5b6b6b}a{color:#0B6E7F;overflow-wrap:anywhere}li{margin:4px 0}ol.kaynak{font-size:15px;padding-left:22px}</style></head>
<body>
<!-- Bu dosya tools/lisanslar-uret.mjs ile üretilir; elle düzenlemeyin. -->
<p style="font-size:14px"><a href="/">← BlokNavi ana sayfa</a> · <a href="#en" hreflang="en">English</a></p>
<h1>BlokNavi – Lisanslar ve atıflar</h1>
<p><small>Son güncelleme: ${tarihTR}</small></p>
<p>Bu sayfa, BlokNavi – Rejyonel Blok Rehberi'nde (“Uygulama”) kullanılan üçüncü taraf içeriklerin kaynağını, telif sahibini ve lisansını listeler. Her içerik kendi lisansının koşullarına tabidir; Uygulamanın kendi metin ve çizimleri için <a href="/kullanim-kosullari.html">Kullanım koşulları</a> geçerlidir.</p>

<h2>1. 3B anatomi modelleri</h2>
<p>Üç boyutlu anatomi ve diseksiyon görünümlerindeki modeller BodyParts3D veri tabanından türetilmiştir: BodyParts3D, © The Database Center for Life Science (DBCLS), <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en" target="_blank" rel="noopener">CC BY-SA 2.1 JP</a>. Modeller BlokNavi tarafından sadeleştirilmiştir; uyarlanmış modeller aynı lisansla (CC BY-SA 2.1 JP) paylaşılır.</p>

<h2>2. Gerçek ultrason görüntüleri</h2>
<p>Gerçek USG kareleri açık erişimli makalelerin Creative Commons Atıf (CC BY) lisanslı şekillerinden alınmıştır. Yazarların görüntüye gömdüğü etiketler kaldırılmış ya da kırpılmış; yerine iki dilli etiketler, iğne izi ve temsilî lokal anestezik yayılımı çizilmiştir. Bu değişiklikler özgün yazarlara atfedilemez. Kaynak ve lisans ayrıca her görüntünün altında yazılıdır.</p>
<ol class="kaynak">
${satir('tr')}
</ol>

<h2>3. LAST kontrol listeleri (PDF)</h2>
<ul>
<li><a href="/app/asra-last-checklist-2020.pdf">Checklist for Treatment of Local Anesthetic Systemic Toxicity (LAST)</a>, © 2020 American Society of Regional Anesthesia and Pain Medicine, v1.1; grafik: Erin Jane Neal. ASRA Pain Medicine, kontrol listesinin eğitim veya klinik amaçla ücretsiz basılmasına, çoğaltılmasına ve dağıtılmasına telif ibaresi değiştirilmemek koşuluyla izin verir; ticari kullanım yazılı izin gerektirir (<a href="https://asra.com/advisory-guidelines/article/3/local-anesthetic-systemic-toxicity" target="_blank" rel="noopener">yayıncı sayfası</a>). Dosya değiştirilmeden sunulur.</li>
<li><a href="/app/qrh-last-3-10-2023.pdf">Quick Reference Handbook 3-10: Local anaesthetic toxicity</a> (v2, Haziran 2023), © Association of Anaesthetists 2023, <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a> (<a href="https://anaesthetists.org/qrh" target="_blank" rel="noopener">yayıncı sayfası</a>). Dosya değiştirilmeden, ticari olmayan amaçla sunulur.</li>
</ul>

<h2>4. Yazılım</h2>
<ul>
<li><a href="https://threejs.org/" target="_blank" rel="noopener">three.js</a>, © 2010–2024 three.js Authors, <a href="https://opensource.org/license/mit" target="_blank" rel="noopener">MIT lisansı</a>.</li>
</ul>

<h2>5. Bağlantı verilen kaynaklar</h2>
<p>Kılavuzlar, makaleler ve görüntü arşivleri (ör. ESRA PROSPECT, PubMed, Radiopaedia) Uygulamada yalnızca bağlantı olarak verilir; içerikleri kendi sitelerinde ve kendi lisanslarıyla açılır.</p>

<h2>6. Bildirim</h2>
<p>Bir atıfın eksik ya da hatalı olduğunu düşünüyorsanız <a href="mailto:info@bloknavi.com?subject=BlokNavi%20-%20Lisans%20bildirimi">info@bloknavi.com</a> adresine yazın.</p>

<hr>
<h1 id="en">BlokNavi – Licences and attributions</h1>
<p><small>Last updated: ${tarihEN}</small></p>
<p>This page lists the source, copyright holder and licence of third-party content used in BlokNavi – Regional Block Guide (“the App”). Each item is subject to the terms of its own licence; the App's own text and drawings are covered by the <a href="/kullanim-kosullari.html#en">Terms of use</a>.</p>

<h2>3D anatomy models</h2>
<p>The models in the 3D anatomy and dissection views are derived from BodyParts3D: BodyParts3D, © The Database Center for Life Science (DBCLS), <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en" target="_blank" rel="noopener">CC BY-SA 2.1 JP</a>. BlokNavi simplified the models; the adapted models are shared under the same licence (CC BY-SA 2.1 JP).</p>

<h2>Real ultrasound images</h2>
<p>Real ultrasound frames are taken from Creative Commons Attribution (CC BY) figures of open-access articles. Labels embedded by the authors were removed or cropped out; bilingual labels, a needle path and an illustrative local anaesthetic spread were drawn instead. These changes cannot be attributed to the original authors. Source and licence are also given under each image.</p>
<ol class="kaynak">
${satir('en')}
</ol>

<h2>LAST checklists (PDF)</h2>
<ul>
<li><a href="/app/asra-last-checklist-2020.pdf">Checklist for Treatment of Local Anesthetic Systemic Toxicity (LAST)</a>, © 2020 American Society of Regional Anesthesia and Pain Medicine, v1.1; graphic: Erin Jane Neal. ASRA Pain Medicine allows the checklist to be printed, reproduced and disseminated free of charge for educational or clinical purposes, provided the copyright statement is not edited or removed; commercial use requires written permission (<a href="https://asra.com/advisory-guidelines/article/3/local-anesthetic-systemic-toxicity" target="_blank" rel="noopener">publisher page</a>). The file is provided unmodified.</li>
<li><a href="/app/qrh-last-3-10-2023.pdf">Quick Reference Handbook 3-10: Local anaesthetic toxicity</a> (v2, June 2023), © Association of Anaesthetists 2023, <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a> (<a href="https://anaesthetists.org/qrh" target="_blank" rel="noopener">publisher page</a>). The file is provided unmodified and for non-commercial purposes.</li>
</ul>

<h2>Software</h2>
<ul>
<li><a href="https://threejs.org/" target="_blank" rel="noopener">three.js</a>, © 2010–2024 three.js Authors, <a href="https://opensource.org/license/mit" target="_blank" rel="noopener">MIT licence</a>.</li>
</ul>

<h2>Linked sources</h2>
<p>Guidelines, articles and image archives (e.g. ESRA PROSPECT, PubMed, Radiopaedia) are only linked from the App; they open on their own websites under their own licences.</p>

<h2>Notice</h2>
<p>If you believe an attribution is missing or incorrect, please write to <a href="mailto:info@bloknavi.com?subject=BlokNavi%20-%20Licence%20notice">info@bloknavi.com</a>.</p>
</body></html>
`;
writeFileSync(join(KOK, 'lisanslar.html'), html);
console.log(`lisanslar.html yazıldı: ${liste.length} USG görüntü kaynağı, tarih ${TARIH}`);
