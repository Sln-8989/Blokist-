/* BlokNavi dil katmanı.
   - Dil seçimi tanıtım sayfasıyla ortak: localStorage 'bn-lang' ('tr' | 'en').
   - İngilizcede klinik içerik data/en/*.json dosyalarından yüklenir (app.js).
   - Arayüz metinleri (app.js ve index.html içindeki Türkçe metinler) aşağıdaki
     sözlükle ekranda çevrilir; kod tek kalır, çeviri yalnızca görüntüdedir. */
(function () {
  var l;
  try { l = localStorage.getItem('bn-lang'); } catch (x) {}
  if (l !== 'tr' && l !== 'en') l = /^tr/i.test(navigator.language || 'tr') ? 'tr' : 'en';
  window.BN_LANG = l;
  document.documentElement.lang = l;

  window.bnSetLang = function (n) {
    if ((n !== 'tr' && n !== 'en') || n === l) return;
    if (typeof window.bnPrepareLanguageChange === 'function' && !window.bnPrepareLanguageChange(n)) return;
    try { localStorage.setItem('bn-lang', n); } catch (x) { return; }
    location.reload();
  };

  function addToggle() {
    if (document.getElementById('bn-lang-btn')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'bn-lang-btn';
    b.textContent = l === 'en' ? 'TR' : 'EN';
    b.setAttribute('aria-label', l === 'en' ? 'Türkçe' : 'English');
    b.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);right:8px;z-index:50;min-width:44px;min-height:44px;border-radius:10px;border:1px solid var(--line,#D3DDDF);background:var(--surface,#fff);color:var(--accent,#0B6E7F);font-weight:700;font-size:14px;cursor:pointer';
    b.onclick = function () { window.bnSetLang(l === 'en' ? 'tr' : 'en'); };
    var h = document.querySelector('header');
    if (h) { b.style.position = 'static'; b.style.alignSelf = 'flex-start'; h.appendChild(b); }
    else document.body.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addToggle); else addToggle();

  if (l !== 'en') return;

  /* ---- Arayüz sözlüğü: tam eşleşmeler ve metin içi parçalar ---- */
  var EXACT = window.BN_UI_EXACT || {};
  var PARTS = (window.BN_UI_PARTS || []).slice().sort(function (a, b) { return b[0].length - a[0].length; });
  var RX = (window.BN_UI_RX || []).map(function (r) { return [new RegExp(r[0], 'g'), r[1]]; });
  var L = /[\p{L}\p{N}]/u;
  function esc(x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  /* Parça başı/sonu harfse kelime sınırı aranır; "saat" gibi kısa parçalar başka kelimenin içinde değişmez. */
  PARTS.forEach(function (p) {
    var a = L.test(p[0].charAt(0)) ? '(?<![\\p{L}\\p{N}])' : '';
    var b = L.test(p[0].charAt(p[0].length - 1)) ? '(?![\\p{L}\\p{N}])' : '';
    p[2] = new RegExp(a + esc(p[0]) + b, 'gu');
  });

  function tr(s) {
    if (!s || !/\S/.test(s)) return s;
    var t = s.trim();
    if (EXACT.hasOwnProperty(t)) return s.replace(t, EXACT[t]);
    var o = s, i;
    for (i = 0; i < RX.length; i++) o = o.replace(RX[i][0], RX[i][1]);
    for (i = 0; i < PARTS.length; i++) if (o.indexOf(PARTS[i][0]) !== -1) o = o.replace(PARTS[i][2], PARTS[i][1]);
    return o;
  }
  var ATTR = ['title', 'aria-label', 'placeholder', 'alt'];
  function walk(n) {
    if (n.nodeType === 3) {
      var p = n.parentNode && n.parentNode.nodeName;
      if (p === 'SCRIPT' || p === 'STYLE') return;
      var v = tr(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v;
      return;
    }
    if (n.nodeType !== 1) return;
    if (n.nodeName === 'SCRIPT' || n.nodeName === 'STYLE') return;
    for (var a = 0; a < ATTR.length; a++) {
      var av = n.getAttribute(ATTR[a]);
      if (av) { var nv = tr(av); if (nv !== av) n.setAttribute(ATTR[a], nv); }
    }
    for (var c = n.firstChild; c; c = c.nextSibling) walk(c);
  }
  window.bnTr = tr;
  function start() {
    var st = document.createElement('style');
    st.textContent = '.fig .ft::after{content:" · tap to enlarge"!important}';
    document.head.appendChild(st);
    walk(document.body);
    document.title = tr(document.title);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'characterData') walk(m.target);
        else if (m.type === 'attributes') walk(m.target);
        else m.addedNodes.forEach(walk);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
