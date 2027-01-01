

/* İçerik data/ klasöründeki JSON dosyalarından yüklenir; kod ile içerik ayrıdır. */
var DATA_FILES=["kaynaklar","cerrahi_bloklar","antitrombotik","komorbidite","kanit_panelleri","usg_baglantilari","dogrulama"];
/* İçerik sürümü ve son hekim kontrolü: her ekranın altında ilgili dosyalar, Doğrulama sekmesinde tümü, 3B pencerelerde cerrahi_bloklar (window.BN_metaLine). */
var MAY={tr:['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'],en:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']};
var DLAB={kaynaklar:['Kaynaklar','References'],cerrahi_bloklar:['Cerrahi ve bloklar','Surgeries and blocks'],antitrombotik:['Antitrombotik','Antithrombotics'],komorbidite:['Hasta faktörleri, doz ve güvenlik','Patient factors, dosing and safety'],kanit_panelleri:['Kanıt panelleri','Evidence panels'],usg_baglantilari:['USG bağlantıları','Ultrasound links'],dogrulama:['Doğrulama kaydı','Verification log']};
function bnEN(){return window.BN_LANG==='en'}
function fmtD(d){var p=String(d||'').split('-');if(p.length<3)return d||'–';return (+p[2])+' '+MAY[bnEN()?'en':'tr'][+p[1]-1]+' '+p[0]}
function contentLabel(m){var n=DLAB[m.dosya];return n?n[bnEN()?1:0]:(bnEN()?'Other content':'Diğer içerik')}
function metaLine(m){var en=bnEN();return contentLabel(m)+(en?' · version ':' · sürüm ')+m.surum+(en?' · updated ':' · güncellendi ')+fmtD(m.tarih)+(en?' · physician check recorded on ':' · kayıtlı hekim kontrolü ')+fmtD(m.kontrol_tarihi)+(m.durum!=='onaylandı'?(en?' (source review pending)':' (kaynak kontrolü bekleniyor)'):'')}
function showMeta(M){window.BN_META=M;var en=bnEN();
  window.BN_metaLine=function(f){var m=M.filter(function(x){return x.dosya===f})[0];return m?(en?'Content version: ':'İçerik sürümü: ')+metaLine(m)+'.':''};
  var last=M.map(function(m){return m.tarih}).concat(window.BNUSG?BNUSG.tarih:[]).filter(Boolean).sort().pop();
  var el=document.getElementById('datameta');
  if(el)el.textContent=(en?'Clinical content last updated: ':'Klinik içerik son güncellemesi: ')+fmtD(last);
  var log=document.getElementById('content-history'),heading=document.getElementById('content-history-title');
  if(heading)heading.textContent=en?'Updates and recorded checks by category':'Kategoriye göre güncellemeler ve kontrol tarihleri';
  if(log){
    var fragment=document.createDocumentFragment();
    M.forEach(function(m){var li=document.createElement('li');li.textContent=metaLine(m);fragment.appendChild(li)});
    log.replaceChildren(fragment);
  }
  function stamp(id,files){var sec=document.getElementById(id);if(!sec)return;var p=sec.querySelector('.vstamp');if(!p){p=document.createElement('p');p.className='src vstamp';sec.appendChild(p)}
    p.textContent=(en?'Content version:\n':'İçerik sürümü:\n')+M.filter(function(m){return files.indexOf(m.dosya)>=0}).map(metaLine).join('\n')}
  stamp('view-guide',['cerrahi_bloklar','antitrombotik','kanit_panelleri','kaynaklar']);
  stamp('view-dose',['komorbidite']);stamp('view-safe',['komorbidite']);
  var dv=M.filter(function(m){return m.dosya==='dogrulama'})[0],vh=document.getElementById('ver-last');
  if(dv&&vh)vh.textContent=(en?'Verification log last updated: ':'Doğrulama kaydı son güncellemesi: ')+fmtD(dv.tarih);
}
function showClinicalUse(){
  var title=document.getElementById('clinical-use-title'),note=document.getElementById('clinical-use-note');
  if(!bnEN())return;
  if(title)title.textContent='Education and decision support for physicians only.';
  if(note)note.textContent=' It does not replace clinical judgment or institutional protocols. It is not registered as a medical device. Before applying any recommendation, verify it against the primary source. The illustrations and animations are schematic: they are not live ultrasound and do not replace an anatomical atlas.';
}
showClinicalUse();
function APP(D){

  /* ---------- Kaynaklar ---------- */
  var ESAIC=D.ESAIC;
  var ASRA_NEURO=D.ASRA_NEURO;
  var ASA_OSA=D.ASA_OSA;
  var NYS_SYS=D.NYS_SYS;
  var NYS_AS=D.NYS_AS;
  var PRO=D.PRO;
  var ST={rec:'Önerilir',opt:'İsteğe bağlı',no:'Önerilmez',na:'Değerlendirilmedi'};
  var TECH={neuraxial:'nöroaksiyel',periph:'periferik blok',plane:'fasiyal plan bloğu',infil:'lokal infiltrasyon',other:'diğer'};

  /* ---------- Cerrahi katalogu (PROSPECT özetleri) ---------- */
  /* s: rec|opt|no|na  tech  n  w  anim: [anahtarlar]  opi: opioid içerir */
  var PROC=D.PROC;
  var EMPTY={
    'thorax-open':'',
    'lower-open':'Açık kolorektal cerrahi için özet henüz eklenmedi.',
    'upper-open':'Açık üst batın cerrahisi için özet henüz eklenmedi.',
    'breast-closed':'Kapalı meme cerrahisi için özet bulunmadı.',
    'limb-closed':'Alt ekstremitede kapalı (artroskopik) cerrahi için özet eklenmedi.',
    'spine-closed':'Kapalı (endoskopik, minimal invaziv) omurga cerrahisi için özet eklenmedi.',
    'neck-closed':'Kapalı (endoskopik, robotik) boyun cerrahisi için özet eklenmedi.'
  };

  /* ---------- Antitrombotik kurallar (ESAIC/ESRA 2022) ---------- */
  var NX_COMMON=D.NX_COMMON;
  var CATH=D.CATH;
  var AFTER_NA=D.AFTER_NA;
  var ACG=D.ACG;
  var SUP=D.SUP;
  var DEPTH=D.DEPTH, TSUI19=D.TSUI19;
  var MONITOR=D.MONITOR;
  var ASRA5SRC=D.ASRA5SRC;
  var EGY=D.EGY;
  var GIST=D.GIST;
  var NYSDOAC=D.NYSDOAC;
  var PMCLLM=D.PMCLLM;
  var ESRANEWS=D.ESRANEWS;
  var EV_RULE=D.EV_RULE;
  var A5TH=D.A5TH;
  var A5=D.A5;
  var CASES=D.CASES;
  var EVCH={'Güçlü':'rec','Orta':'opt','Zayıf':'na'};
  var FOOT=D.FOOT;
  var RENAL=D.RENAL;
  var RENAL_NOTE=D.RENAL_NOTE;
  function renalHtml(a){
    if(a.id!=='lmwh_lo'&&a.id!=='lmwh_hi')return '';
    return '<details style="margin-top:12px"><summary>Böbrek fonksiyonu ve DMAH: nefroloji ve farmakoloji kaynakları</summary><ul class="notes" style="margin-top:10px">'+RENAL.map(function(r){return '<li><span class="chip '+(EVCH[r.e]||'na')+'">'+(r.e==='Dolaylı'?'Dolaylı':'Kanıt gücü: '+r.e)+'</span> <a href="https://doi.org/'+r.d+'" target="_blank" rel="noopener">'+esc(r.a)+'</a><br>'+esc(r.k)+'</li>'}).join('')+'</ul><p class="src" style="margin:10px 0 0">'+esc(RENAL_NOTE)+' '+esc(EV_RULE)+'</p></details>';
  }
  function fnRefs(id){var n=[];FOOT.forEach(function(f,i){if(f[0].indexOf(id)>=0)n.push(i+1)});return n.length?'<br><span class="src">Dipnot: '+n.join(', ')+'</span>':''}
  function a5html(a){
    var x=A5[a.id];
    if(x&&x.none)return '<dt>ASRA 5. baskı (2025)</dt><dd>'+esc(x.t)+'<br><span class="chip na">Ayrı süre önerisi yok</span>'+fnRefs(a.id)+'<br><span class="src">İki kılavuz arasında fark varsa karar hekime aittir.</span></dd>';
    if(!x)return '<dt>ASRA 5. baskı</dt><dd class="src">Bu ilaç için ayrı ASRA değeri eklenmedi; yalnızca ESAIC/ESRA gösteriliyor.</dd>';
    return '<dt>ASRA 5. baskı (2025)</dt><dd>'+esc(x.t)+'<br><span class="chip '+(EVCH[x.e]||'na')+'">'+(x.e==='?'?'Kesinlik belirtilmemiş':'Kanıt gücü: '+x.e)+'</span> <span class="src">ASRA etiketi: '+esc(x.g)+'</span>'+(x.th?'<br><span class="src">'+esc(A5TH)+'</span>':'')+'<br><span class="src">Kaynak metin: '+src(EGY)+'. Ek doğrulama: '+(x.x?x.x.map(src).join(' · '):'yok (yalnızca uyarlama metni)')+'.</span>'+fnRefs(a.id)+'<br><span class="src">İki kılavuz arasında fark varsa karar hekime aittir.</span></dd>';
  }

  /* ---------- Hasta faktörleri ---------- */
  var COM=D.COM;
  var COMIDS=['osa','copd','as','card','sten','neuro','sed','hypo','anem'];

  /* ---------- Yardımcılar ---------- */
  function $(id){return document.getElementById(id)}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function src(o){return '<a href="'+o.u+'" target="_blank" rel="noopener">'+esc(o.t)+'</a>'}
  function fmt(d){return d.toLocaleString('tr-TR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}
  function on(id){return $('c-'+id).checked}

  /* ---------- Şematik animasyonlu çizimler ---------- */
  function B(y0,y1,c,l){return '<rect x="0" y="'+y0+'" width="420" height="'+(y1-y0)+'" class="'+c+'"/>'+(l?'<text x="8" y="'+((y0+y1)/2+3.5)+'" class="lb">'+l+'</text>':'')}
  function R(x,y,w,h,c,r){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(r||0)+'" class="'+c+'"/>'}
  function E(cx,cy,rx,ry,c){return '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" class="'+c+'"/>'}
  function LN(x1,y1,x2,y2,c){return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" class="'+c+'"/>'}
  function N(x1,y1,x2,y2){var L=Math.round(Math.hypot(x2-x1,y2-y1));return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" style="stroke:var(--fg);stroke-width:2.6;stroke-linecap:round;opacity:.4"/><line class="nd" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke-dasharray="'+L+'" style="--len:'+L+'"/>'}
  function LA(cx,cy,rx,ry){return '<ellipse class="la" cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'"/>'}
  var SW={bone:'t-bone',peri:'t-peri',fat:'t-fat',musc:'t-musc2',lung:'t-lung',csf:'t-csf',lig:'t-lig',vessel:'t-vessel',vein:'t-vein',nerve:'t-nerve',la:'t-la'};
  var SWC={cart:'#DCE6EA',bone:'#F2ECDD',peri:'#F7EEE9',fat:'#FFF6DC',musc:'#C8553D',lung:'#E3F0F7',csf:'#DDEFF8',lig:'#F3E6BD',vessel:'#F0141E',vein:'#1F6FFF',nerve:'#F1C40F',la:'#2ECC40'};
  function leg(items){return '<div class="leg">'+items.map(function(i){return '<span><i style="background:'+(SWC[i[0]]||'var(--'+SW[i[0]]+')')+'"></i>'+i[1]+'</span>'}).join('')+'<span><i style="background:#111"></i>iğne</span></div>'}
  function fig(title,svgInner,caption,legend){return '<div class="fig"><p class="ft">'+title+'</p><svg class="sch" viewBox="0 0 420 220" role="img" aria-label="'+title+' şematik çizimi">'+svgInner+'</svg>'+leg(legend)+'<p class="fc">'+caption+'</p></div>'}
  var ANIM={
    esp:function(){return fig('Erektör spina plan bloğu',
      B(18,26,'t-skin','Cilt')+B(26,52,'t-fat','Deri altı')+B(52,78,'t-musc','Trapezius')+B(78,118,'t-musc2','Erektör spina kası')+B(118,148,'t-peri','')+
      R(60,118,64,26,'t-bone',8)+R(190,118,64,26,'t-bone',8)+R(320,118,64,26,'t-bone',8)+B(148,205,'t-lung','Akciğer / plevra')+LN(0,148,420,148,'fas')+
      LA(222,114,104,5)+N(40,26,222,117),
      'Parasagital şematik görünüm. Enjektat, erektör spina kası ile transvers çıkıntı arasındaki planda yayılır.',[['bone','transvers çıkıntı'],['la','lokal anestezik']])},
    tap:function(){return fig('TAP bloğu',
      B(18,26,'t-skin','Cilt')+B(26,60,'t-fat','Deri altı')+B(60,84,'t-musc','Eksternal oblik')+B(84,110,'t-musc2','İnternal oblik')+B(110,126,'t-musc','Transversus abdominis')+B(126,134,'t-peri','Periton')+B(134,205,'t-lung','Karın boşluğu')+
      LA(250,110,88,5)+N(30,32,250,110),
      'Enine şematik görünüm. Enjektat, internal oblik ile transversus abdominis arasındaki fasiyal planda yayılır.',[['la','lokal anestezik']])},
    fib:function(){return fig('Fasya iliaka bloğu',
      B(18,26,'t-skin','Cilt')+B(26,62,'t-fat','Deri altı yağ')+B(62,96,'t-peri','')+B(96,150,'t-musc','İliakus kası')+B(150,205,'t-bone','Pelvis kemiği')+LN(0,96,420,96,'fas')+
      E(150,80,9,9,'t-vein')+E(190,80,10,10,'t-vessel')+E(230,82,10,6,'t-nerve')+
      '<text x="412" y="91" class="lb" text-anchor="end">Fasya iliaka</text><text x="8" y="215" class="lb">medial</text><text x="412" y="215" class="lb" text-anchor="end">lateral</text>'+
      LA(250,98,86,5)+N(400,40,262,98),
      'Kasık bölgesi, enine şematik görünüm. Enjektat, fasya iliaka ile iliakus kası arasında yayılır.',[['vein','femoral ven'],['vessel','femoral arter'],['nerve','femoral sinir'],['la','lokal anestezik']])},
    acb:function(){return fig('Adduktör kanal bloğu',
      B(18,26,'t-skin','Cilt')+B(26,50,'t-fat','Deri altı')+E(210,68,82,17,'t-musc')+E(332,114,70,34,'t-musc2')+E(88,114,64,30,'t-musc2')+E(210,186,34,30,'t-bone')+
      E(188,114,8,8,'t-vein')+E(206,100,9,9,'t-vessel')+E(226,98,6,5,'t-nerve')+
      '<text x="210" y="72" class="lb" text-anchor="middle">Sartorius</text><text x="332" y="118" class="lb" text-anchor="middle">Vastus medialis</text><text x="88" y="118" class="lb" text-anchor="middle">Addüktör longus</text><text x="210" y="190" class="lb" text-anchor="middle">Femur</text>'+
      LA(208,104,38,22)+N(40,34,222,90),
      'Orta uyluk, enine şematik görünüm. Enjektat, sartorius altında femoral arteri çevreleyen kanalda yayılır.',[['vessel','femoral arter'],['vein','femoral ven'],['nerve','safen sinir'],['la','lokal anestezik']])},
    spinal:function(){return spinalFig('Spinal (intratekal) uygulama',150,'Enjektat, BOS içinde yayılır.',['la','lokal anestezik / opioid'])},
    epidural:function(){return spinalFig('Epidural uygulama',112,'Enjektat, dura dışındaki epidural boşlukta yayılır.',['la','lokal anestezik'])},
    pvb:function(){return fig('Paravertebral blok',
      B(18,26,'t-skin','Cilt')+B(26,52,'t-fat','Deri altı')+B(52,112,'t-musc2','Trapezius ve erektör spina kası')+B(112,148,'t-fat','')+
      R(40,112,80,26,'t-bone',8)+R(300,112,80,26,'t-bone',8)+R(120,112,180,5,'t-lig',2)+B(148,205,'t-lung','Akciğer / plevra')+LN(0,148,420,148,'fas')+
      LA(200,132,66,15)+N(60,26,190,128),
      'Parasagital şematik görünüm. İğne, komşu transvers çıkıntılar arasından geçip plevra üstündeki paravertebral boşlukta enjektat bırakır.',[['bone','transvers çıkıntı'],['lig','kostotransvers bağ'],['fat','paravertebral boşluk'],['la','lokal anestezik']])}
  };
  function spinalFig(title,tipY,cap,la){
    var inner=B(14,22,'t-skin','Cilt')+B(22,40,'t-fat','Deri altı')+R(0,40,420,135,'t-peri')+
      R(108,36,44,70,'t-bone',10)+R(248,36,44,70,'t-bone',10)+R(96,98,56,28,'t-bone',6)+R(248,98,56,28,'t-bone',6)+
      R(152,96,96,8,'t-lig')+R(152,104,96,16,'t-fat')+R(152,120,96,52,'t-csf')+LN(152,120,248,120,'fas')+
      '<path d="M186 128 V166 M200 126 V168 M214 128 V166" class="rootl"/>'+R(60,176,300,36,'t-bone',12)+
      '<text x="8" y="19" class="lb">Cilt</text><text x="8" y="34" class="lb">Deri altı</text><text x="200" y="196" class="lb" text-anchor="middle">Vertebra cismi</text><text x="8" y="215" class="lb">posterior üstte</text>';
    var cy=tipY, rx=tipY>130?46:56, ry=tipY>130?17:6;
    return fig(title,inner+LA(200,cy,rx,ry)+N(200,8,200,tipY),'Orta hat, sagital şematik görünüm. '+cap,[['bone','spinöz çıkıntı / lamina'],['peri','interspinöz bağ'],['lig','ligamentum flavum'],['fat','epidural boşluk'],['csf','BOS'],['nerve','sinir kökleri'],la]);
  }
  var ANAME={scpb:'Yüzeyel servikal pleksus',ostap:'OSTAP',sgb:'Stellat ganglion',scp:'Servikal pleksus',shp:'Süperior hipogastrik pleksus',ii:'İlioinguinal/iliohipogastrik',pop:'Popliteal siyatik',saphen:'Safen',ipack:'IPACK',esp:'ESP',tap:'TAP',fib:'Fasya iliaka',lfcn:'LFKS',acb:'Adduktör kanal',spinal:'Spinal',epidural:'Epidural',pvb:'Paravertebral'};
  /* ---------- Ek blok animasyonları (şematik) ---------- */
  function T(x,y,s,a){return '<text x="'+x+'" y="'+y+'" class="lb"'+(a?' text-anchor="'+a+'"':'')+'>'+s+'</text>'}
  function SK(f){return B(18,26,'t-skin','Cilt')+B(26,f||40,'t-fat','Deri altı')}
  function QLB2(){return SK()+R(0,40,420,172,'t-fat')+R(0,40,200,22,'t-musc')+R(0,62,200,22,'t-musc2')+R(0,84,200,18,'t-musc')+LN(200,93,240,100,'fas')+
    R(200,26,220,24,'t-musc')+E(120,172,70,28,'t-peri')+E(270,172,58,30,'t-musc')+R(330,142,90,12,'t-bone',4)+E(400,112,40,46,'t-musc')+E(290,104,70,30,'t-musc2')+
    T(8,55,'Eksternal oblik')+T(8,77,'İnternal oblik')+T(8,97,'Transversus abd.')+T(412,42,'Latissimus dorsi','end')+T(290,108,'QL','middle')+T(270,176,'Psoas','middle')+T(410,100,'ESK','end')+T(380,166,'TP','middle')+T(120,176,'Böbrek','middle')+T(8,215,'lateral')+T(412,215,'posterior','end')}
  var QLLEG=[['bone','transvers çıkıntı (L4)'],['fat','retroperitoneal yağ'],['la','lokal anestezik']];
  var ANIM2={
    isb:function(){return fig('İnterskalen blok',
      SK(44)+R(0,44,420,168,'t-peri')+E(110,60,96,16,'t-musc')+E(150,130,34,46,'t-musc2')+E(304,130,54,52,'t-musc2')+E(60,122,18,18,'t-vessel')+E(84,90,20,11,'t-vein')+R(150,188,180,24,'t-bone',8)+
      LA(226,128,26,42)+E(222,104,9,9,'t-nerve')+E(226,128,10,10,'t-nerve')+E(228,152,10,10,'t-nerve')+
      T(110,64,'SKM','middle')+T(150,134,'Ön skalen','middle')+T(304,134,'Orta skalen','middle')+T(240,107,'C5')+T(244,131,'C6')+T(246,155,'C7')+T(240,204,'Vertebra','middle')+N(412,60,242,128),
      'Boyun, enine şematik görünüm. İğne orta skalen kastan geçer; enjektat C5–C6 kökleri çevresinde, ön ve orta skalen arasında yayılır.',[['nerve','C5–C7 kökleri'],['vessel','karotis'],['vein','internal juguler ven'],['la','lokal anestezik']])},
    scb:function(){return fig('Supraklaviküler blok',
      SK(40)+R(0,40,420,172,'t-peri')+E(70,96,70,44,'t-musc2')+R(300,168,120,44,'t-lung')+R(140,168,160,22,'t-bone',10)+
      LA(228,138,44,24)+E(300,130,18,16,'t-vessel')+[[208,124],[224,116],[240,128],[218,140],[234,148],[250,140],[206,152]].map(function(p){return E(p[0],p[1],7,7,'t-nerve')}).join('')+
      T(70,100,'Orta skalen','middle')+T(220,204,'1. kosta','middle')+T(360,196,'Plevra','middle')+T(300,108,'SA','middle')+N(10,150,200,164),
      'Supraklaviküler fossa, şematik görünüm. Pleksus subklavyen arterin lateralinde; enjektat pleksus ile birinci kosta arasındaki köşeden başlayarak yayılır.',[['nerve','brakiyal pleksus'],['vessel','subklavyen arter'],['bone','1. kosta'],['lung','plevra'],['la','lokal anestezik']])},
    icb:function(){return fig('İnfraklaviküler blok',
      SK(40)+B(40,80,'t-musc','Pektoralis majör')+B(80,112,'t-musc2','Pektoralis minör')+B(112,212,'t-peri','')+R(320,190,100,22,'t-bone',8)+
      LA(212,164,34,22)+E(210,150,16,15,'t-vessel')+E(272,160,14,11,'t-vein')+E(186,128,7,6,'t-nerve')+E(212,178,7,6,'t-nerve')+E(236,162,6,5,'t-nerve')+
      T(176,124,'LK','end')+T(224,198,'PK','middle')+T(244,178,'MK')+T(210,153,'AA','middle')+T(272,163,'AV','middle')+N(16,30,200,170),
      'Parasagital şematik görünüm, kranial solda. İğne arterin arkasına (saat 6) ilerler; enjektat aksiller arteri U biçiminde sarar ve üç kordu kapsar.',[['vessel','aksiller arter'],['vein','aksiller ven'],['nerve','lateral, posterior, medial kord'],['la','lokal anestezik']])},
    axb:function(){return fig('Aksiller blok',
      SK(40)+R(0,40,420,172,'t-peri')+E(110,66,104,22,'t-musc')+E(60,120,62,30,'t-musc2')+R(0,170,420,42,'t-musc2')+LN(0,168,420,168,'fas')+
      LA(222,110,44,32)+E(222,110,13,12,'t-vessel')+E(258,96,10,7,'t-vein')+E(264,128,9,6,'t-vein')+E(196,92,8,6,'t-nerve')+E(252,72,7,5,'t-nerve')+E(222,140,7,5,'t-nerve')+E(60,120,7,5,'t-nerve')+
      T(110,70,'Biseps','middle')+T(60,104,'Korakobrakiyal','middle')+T(8,194,'Triseps')+T(186,90,'M','end')+T(262,70,'U')+T(234,150,'R')+T(72,124,'MK')+T(222,113,'AA','middle')+N(8,44,198,104),
      'Aksilla, enine şematik görünüm. Median, ulnar ve radial sinir aksiller arter çevresinde; muskulokutan sinir korakobrakiyal kas içinde. Enjektat her sinirin çevresine verilir.',[['vessel','aksiller arter'],['vein','aksiller venler'],['nerve','M, U, R, MK sinirleri'],['la','lokal anestezik']])},
    ssn:function(){return fig('Supraskapular sinir bloğu (posterior)',
      SK(40)+B(40,80,'t-musc','Trapezius')+B(80,140,'t-musc2','Supraspinatus')+R(0,140,420,72,'t-peri')+'<path d="M0 150 Q210 214 420 144 L420 220 L0 220Z" class="t-bone"/>'+
      LA(212,172,50,9)+E(224,176,6,5,'t-vessel')+E(204,176,5,5,'t-nerve')+T(210,206,'Supraskapular fossa','middle')+N(16,30,206,172),
      'Koronal şematik görünüm. Sinir ve supraskapular arter fossa tabanında; enjektat supraspinatus ile kemik arasına verilir.',[['nerve','supraskapular sinir'],['vessel','supraskapular arter'],['bone','skapula'],['la','lokal anestezik']])},
    pecs:function(){return fig('PECS bloğu (interpektoral + pektoserratus)',
      SK(40)+B(40,80,'t-musc','Pektoralis majör')+B(80,112,'t-musc2','Pektoralis minör')+B(112,140,'t-musc','Serratus anterior')+B(140,212,'t-lung','Plevra / akciğer')+R(40,140,110,22,'t-bone',10)+R(250,140,110,22,'t-bone',10)+
      LA(190,80,72,6)+LA(290,112,80,6)+E(230,80,7,6,'t-vessel')+T(190,70,'PECS I','middle')+T(300,102,'PECS II','middle')+N(16,30,300,110),
      'Ön aksiller hat, şematik görünüm. PECS I: enjektat pektoralis majör ile minör arasına (torakoakromiyal arter yanında). PECS II: pektoralis minör ile serratus anterior arasına.',[['vessel','torakoakromiyal arter'],['bone','kosta'],['la','lokal anestezik']])},
    sap:function(){return fig('Serratus anterior plan bloğu',
      SK(40)+B(40,80,'t-musc','Latissimus dorsi')+B(80,120,'t-musc2','Serratus anterior')+B(120,212,'t-lung','Plevra / akciğer')+R(60,120,110,22,'t-bone',10)+R(260,120,110,22,'t-bone',10)+
      LA(230,80,80,6)+LA(316,120,58,5)+E(180,80,6,5,'t-vessel')+T(230,70,'yüzeyel','middle')+T(316,110,'derin','middle')+N(412,30,316,118),
      'Orta aksiller hat, 4–5. kosta, şematik görünüm. Yüzeyel: enjektat latissimus dorsi ile serratus arasına. Derin: serratus ile kosta arasına.',[['vessel','torakodorsal arter'],['bone','kosta'],['la','lokal anestezik']])},
    spsip:function(){return fig('SPSIP bloğu',
      SK(38)+B(38,66,'t-musc','Trapezius')+B(66,94,'t-musc2','Romboid')+B(94,108,'t-musc','Serratus posterior superior')+B(108,140,'t-peri','İnterkostal kaslar')+B(140,212,'t-lung','Plevra / akciğer')+R(50,108,110,24,'t-bone',10)+R(250,108,110,24,'t-bone',10)+
      LA(300,107,80,5)+T(105,124,'2. kosta','middle')+T(305,124,'3. kosta','middle')+N(412,20,300,106),
      'Skapula medial kenarı, 2.–3. kosta düzeyi, şematik görünüm. İğne kostaya temas eder; enjektat serratus posterior superior kası ile kosta/interkostal kaslar arasındaki fasyal plana verilir ve kostalar boyunca kraniyokaudal yayılır.',[['bone','kosta'],['la','lokal anestezik']])},
    rib:function(){return fig('Romboid interkostal blok',
      SK(40)+B(40,68,'t-musc','Trapezius')+B(68,110,'t-musc2','Romboid majör')+B(110,140,'t-peri','İnterkostal kaslar')+B(140,212,'t-lung','Plevra / akciğer')+R(362,40,58,70,'t-bone',12)+R(120,110,100,24,'t-bone',10)+R(260,110,96,24,'t-bone',10)+
      LA(240,110,92,6)+T(391,80,'Skapula','middle')+N(350,26,240,108),
      'Skapula ile omurga arası, şematik görünüm. Enjektat romboid majör ile interkostal kaslar arasındaki planda yayılır.',[['bone','skapula / kosta'],['la','lokal anestezik']])},
    mtapa:function(){return fig('M-TAPA (perikondriyal)',
      SK(44)+B(44,84,'t-musc','Eksternal oblik / rektus')+B(84,122,'t-fat','')+B(122,140,'t-musc2','Transversus abdominis')+B(140,212,'t-peri','Karaciğer / periton')+E(262,102,96,18,'t-bone')+
      LA(250,122,96,6)+T(262,106,'Kostal kıkırdak','middle')+N(20,44,186,121),
      'Kostal kenar, sagital oblik şematik görünüm. İğne kostokondral kıkırdağın alt yüzüne ilerler; enjektat kıkırdak ile transversus abdominis arasına verilir.',[['bone','kostal kıkırdak'],['la','lokal anestezik']])},
    ostap:function(){return fig('Oblik subkostal TAP (OSTAP)',
      SK(44)+B(44,110,'t-musc','Rektus abdominis')+B(110,124,'t-fat','')+B(124,140,'t-musc2','Transversus abdominis')+B(140,212,'t-peri','Karaciğer / periton')+
      LA(230,122,120,7)+N(412,40,250,121),
      'Kosta kenarına paralel oblik şematik görünüm; kaudolateral solda, kraniomedial (ksifoid) sağda. İğne ksifoidin yanından girer; enjektat rektus abdominis ile transversus abdominis arasına verilir ve hidrodiseksiyonla kosta kenarı boyunca kaudolaterale yayılır.',[['la','lokal anestezik']])},
    rsb:function(){return fig('Rektus kılıf bloğu',
      SK(60)+B(60,124,'t-musc','')+R(0,60,14,72,'t-lig')+T(22,95,'Rektus abdominis')+B(124,132,'t-lig','')+B(132,140,'t-peri','')+B(140,212,'t-lung','Karın boşluğu')+
      LA(250,124,92,6)+E(300,118,6,5,'t-vessel')+T(412,130,'Arka kılıf / periton','end')+N(412,30,240,123),
      'Göbek düzeyi, enine şematik görünüm; linea alba solda. Enjektat rektus kası ile posterior rektus kılıfı arasına verilir; inferior epigastrik artere dikkat.',[['lig','linea alba / arka kılıf'],['vessel','inferior epigastrik arter'],['la','lokal anestezik']])},
    eoi:function(){return fig('Eksternal oblik interkostal (EOI) bloğu',
      SK(44)+B(44,80,'t-musc','Eksternal oblik')+B(80,112,'t-peri','İnterkostal kaslar')+B(112,212,'t-lung','Plevra / akciğer')+R(40,80,110,24,'t-bone',10)+R(260,80,110,24,'t-bone',10)+
      LA(205,80,92,6)+T(95,96,'6. kosta','middle')+N(20,30,200,79),
      'Ön aksiller hat, 6. kosta, parasagital şematik görünüm. Enjektat eksternal oblik kas ile kosta/interkostal kaslar arasındaki planda yayılır.',[['bone','kosta'],['la','lokal anestezik']])},
    rifpb:function(){return fig('Rektointerkostal fasiyal plan bloğu (RIFPB)',
      SK(40)+B(40,88,'t-musc','Rektus abdominis')+B(88,120,'t-peri','İnterkostal kaslar')+B(120,132,'t-musc2','Transversus torasis')+B(132,212,'t-peri','Periton')+E(90,104,60,15,'t-bone')+E(320,104,60,15,'t-bone')+
      LA(205,88,92,6)+T(90,108,'Kıkırdak','middle')+T(320,108,'Kıkırdak','middle')+N(20,30,205,87),
      '6–7. kostal kıkırdaklar, parasagital şematik görünüm. Enjektat rektus abdominis ile 6.–7. kostal kıkırdaklar arasındaki planda yayılır.',[['bone','kostal kıkırdak'],['la','lokal anestezik']])},
    ql1:function(){return fig('QL1 (lateral kuadratus lumborum)',QLB2()+LA(222,104,16,22)+N(10,30,214,100),
      'Flank, enine şematik görünüm. Enjektat QL kasının anterolateral kenarına, transversus abdominis aponerozu ile transversalis fasya arasına verilir.',QLLEG)},
    ql2:function(){return fig('QL2 (posterior kuadratus lumborum)',QLB2()+LA(310,76,52,6)+N(10,30,300,74),
      'Flank, enine şematik görünüm. Enjektat QL kasının posterior yüzeyine, QL ile latissimus dorsi/ESK arasındaki torakolomber fasya katmanına verilir.',QLLEG)},
    ql3:function(){return fig('QL3 (transmüsküler / anterior kuadratus lumborum)',QLB2()+LA(276,140,48,8)+N(412,34,280,136),
      'Flank, enine şematik görünüm. İğne QL kasını geçer; enjektat QL ile psoas arasındaki fasiyal plana verilir.',QLLEG)},
    tfpb:function(){return fig('Transversalis fasya plan bloğu',
      SK(40)+R(0,40,420,172,'t-fat')+R(0,40,300,22,'t-musc')+R(0,62,300,24,'t-musc2')+R(0,86,250,18,'t-musc')+E(372,112,58,52,'t-musc2')+LN(0,106,320,106,'fas')+
      LA(290,106,42,5)+T(8,55,'Eksternal oblik')+T(8,78,'İnternal oblik')+T(8,99,'Transversus abd.')+T(372,116,'QL','middle')+T(150,124,'Transversalis fasya','middle')+T(150,170,'Retroperitoneal yağ','middle')+N(10,30,252,104),
      'İliak krista üzeri, enine şematik görünüm. İğne ucu transversus abdominis kasının bittiği uca getirilir; enjektat kasın ucundan itibaren TA aponevrozu ile transversalis fasya arasına verilir.',[['fat','retroperitoneal yağ'],['la','lokal anestezik']])},
    peng:function(){return fig('PENG bloğu',
      SK(46)+R(0,46,420,166,'t-peri')+R(60,60,260,84,'t-musc')+'<path d="M0 160 Q60 120 120 145 Q200 180 280 150 Q330 135 420 148 L420 220 L0 220Z" class="t-bone"/>'+
      LA(220,158,52,6)+E(220,150,22,7,'t-lig')+E(320,70,13,12,'t-vessel')+E(352,74,11,9,'t-vein')+E(290,82,9,6,'t-nerve')+
      T(190,100,'İliopsoas','middle')+T(60,150,'AİİS','middle')+T(300,166,'İPE','middle')+T(220,140,'Psoas tendonu','middle')+N(8,40,200,158),
      'İnguinal ligament altı, pubik ramusa paralel şematik görünüm. Enjektat psoas tendonu ile pubik ramus arasına, kemik üzerine verilir.',[['bone','AİİS / iliopubik eminens'],['lig','psoas tendonu'],['vessel','femoral arter'],['vein','femoral ven'],['nerve','femoral sinir'],['la','lokal anestezik']])}
  };
  for(var _k in ANIM2)ANIM[_k]=ANIM2[_k];
  /* ---------- Diz altı ve diz arkası blokları: animasyon ---------- */
  var ANIM3={
    pop:function(){return fig('Popliteal siyatik sinir bloğu',
      SK(60)+R(0,60,420,152,'t-fat')+E(80,104,82,40,'t-musc')+E(344,104,80,42,'t-musc2')+R(40,182,320,30,'t-bone',12)+
      E(212,136,12,9,'t-vein')+E(226,158,11,10,'t-vessel')+LA(200,96,44,20)+E(184,96,10,8,'t-nerve')+E(214,94,12,9,'t-nerve')+
      T(80,108,'Biseps femoris','middle')+T(344,108,'Semimembranöz','middle')+T(184,80,'OPS','middle')+T(214,78,'TS','middle')+T(240,140,'PV')+T(242,162,'PA')+T(200,202,'Femur','middle')+
      T(8,215,'lateral')+T(412,215,'medial','end')+N(8,66,198,84),
      'Popliteal fossa, bifurkasyon düzeyi, enine şematik görünüm. Tibial ve kommon peroneal sinir ortak paranöral kılıf içinde; iğne lateralden girer, enjektat kılıf içinde iki siniri çevreler.',[['nerve','tibial ve kommon peroneal sinir'],['vessel','popliteal arter'],['vein','popliteal ven'],['la','lokal anestezik']])},
    ii:function(){return fig('İlioinguinal / iliohipogastrik sinir bloğu',
      SK(50)+B(50,74,'t-musc','Eksternal oblik aponörozu')+B(74,106,'t-musc2','İnternal oblik')+B(106,130,'t-musc','Transversus abdominis')+B(130,205,'t-peri','Periton / barsak')+R(332,30,88,120,'t-bone',14)+
      LA(252,106,42,6)+E(238,106,6,5,'t-nerve')+E(266,106,6,5,'t-nerve')+E(298,112,4,3,'t-vessel')+
      T(376,94,'SİAS','middle')+T(238,124,'İH','middle')+T(266,124,'İİ','middle')+T(8,215,'medial')+T(412,215,'lateral','end')+N(20,40,214,104),
      'SİAS ile göbeği birleştiren çizgide, SİAS\'in hemen medialinde enine şematik görünüm. İlioinguinal ve iliohipogastrik sinirler internal oblik ile transversus abdominis arasındaki planda seyreder; iğne medialden girer, enjektat bu planda iki siniri çevreler. Derin sirkumfleks iliak arter komşudur.',[['nerve','ilioinguinal ve iliohipogastrik sinir'],['vessel','derin sirkumfleks iliak arter'],['bone','SİAS'],['la','lokal anestezik']])},
    sgb:function(){return fig('Stellat ganglion bloğu (C6, lateral yaklaşım)',
      SK(36)+R(0,36,420,170,'t-fat')+E(300,58,96,18,'t-musc')+R(0,60,46,84,'t-peri',18)+E(84,86,48,28,'t-peri')+R(110,168,170,32,'t-bone',10)+E(304,160,20,14,'t-bone')+E(180,150,52,16,'t-musc2')+LN(110,134,272,134,'fas')+
      LA(200,131,42,6)+E(176,130,7,5,'t-nerve')+E(200,92,16,16,'t-vessel')+E(252,84,22,13,'t-vein')+E(264,184,7,6,'t-vessel')+
      T(300,62,'SKM','middle')+T(84,90,'Tiroid','middle')+T(23,104,'Trakea','middle')+T(200,70,'KA','middle')+T(252,66,'İJV','middle')+T(180,156,'Longus kolli','middle')+T(164,124,'SZ','end')+T(196,196,'C6','middle')+T(276,190,'VA')+T(304,164,'AT','middle')+
      T(8,215,'medial')+T(412,215,'lateral','end')+N(412,110,224,131),
      'C6 düzeyinde enine şematik görünüm (lateral yaklaşım). Servikal sempatik zincir longus kolli kasının önünde, prevertebral fasyanın altındadır. İğne lateralden, internal juguler ven ve karotisin arkasından geçer; enjektat prevertebral fasyanın altında longus kolli üzerinde yayılır. Vertebral arter, tiroid damarları ve özofagusa dikkat; damar yolu Doppler ile kontrol edilir. AT: C6 anterior tüberkülü.',[['nerve','servikal sempatik zincir'],['vessel','karotis ve vertebral arter'],['vein','internal juguler ven'],['bone','C6 transvers çıkıntı'],['la','lokal anestezik']])},
    scp:function(){return fig('Servikal pleksus bloğu (ara yaklaşım, C4)',
      SK(34)+R(0,34,420,172,'t-fat')+E(262,60,112,18,'t-musc')+LN(150,80,380,84,'fas')+E(120,98,16,16,'t-vessel')+E(160,86,22,12,'t-vein')+E(178,140,26,22,'t-musc2')+E(244,140,40,26,'t-musc2')+E(336,132,50,32,'t-musc2')+LN(150,108,400,110,'fas')+R(150,176,110,26,'t-bone',10)+
      LA(318,94,52,6)+E(334,92,5,4,'t-nerve')+E(310,94,5,4,'t-nerve')+E(176,116,4,3,'t-nerve')+
      T(262,64,'SKM','middle')+T(120,78,'KA','middle')+T(160,70,'İJV','middle')+T(178,144,'AS','middle')+T(244,144,'OS','middle')+T(336,136,'LS','middle')+T(205,194,'C4','middle')+T(346,80,'SSP')+T(402,104,'prevertebral fasya','end')+
      T(8,215,'medial')+T(412,215,'lateral','end')+N(412,66,324,93),
      'C4 düzeyinde, sternokleidomastoid kasın (SKM) arka kenarının orta noktasında enine şematik görünüm. Ara blokta iğne lateralden girer; uç SKM’nin derin yüzü ile prevertebral fasya arasındaki plana (C2–C4 kompartmanı) yerleşir. LA bu planda kraniokaudal yayılır ve süperfisyal servikal pleksus (SSP) dallarını sarar: büyük aurikular, küçük oksipital, transvers servikal ve supraklaviküler sinirler. Yüzeyel blokta LA yatırım fasyasının hemen altına ya da deri altına verilir. Prevertebral fasya geçilmez; derin bloğa göre frenik sinir tutulumu daha azdır. AS: anterior skalen, OS: orta skalen, LS: levator skapula.',[['musc','kaslar'],['nerve','servikal pleksus dalları ve frenik sinir'],['vessel','karotis arter'],['vein','internal juguler ven'],['bone','C4 transvers çıkıntı'],['la','lokal anestezik']])},
    scpb:function(){return fig('Yüzeyel servikal pleksus bloğu',
      SK(36)+R(0,36,420,170,'t-fat')+E(190,58,120,16,'t-musc')+'<path d="M40 78Q200 84 410 74" class="fas"/>'+'<path d="M120 128Q260 114 410 124" class="fas"/>'+E(330,148,72,16,'t-musc2')+E(150,152,40,14,'t-musc2')+R(110,178,90,28,'t-bone',10)+E(242,176,22,12,'t-bone')+E(100,98,15,15,'t-vessel')+E(142,92,20,11,'t-vein')+E(300,98,5,4,'t-nerve')+E(313,104,4,3,'t-nerve')+E(324,97,3,3,'t-nerve')+LA(336,68,42,6)+T(190,62,'SKM','middle')+T(100,124,'KA','middle')+T(142,112,'İJV','middle')+T(330,152,'Orta skalen','middle')+T(150,156,'Longus kapitis','middle')+T(242,200,'TÇ','middle')+T(312,118,'pleksus','middle')+T(412,90,'yüzeyel fasya','end')+T(412,140,'prevertebral fasya','end')+T(8,215,'medial')+T(412,215,'lateral','end')+N(412,52,342,68),
      'Orta boyun düzeyinde enine şematik görünüm, medial solda. Yüzeyel blokta LA SKM arka kenarında deri altına, yüzeyel servikal fasyanın üstüne verilir ve buradan servikal pleksusun yüzeyel dallarına (küçük oksipital, büyük aurikuler, transvers servikal ve supraklaviküler sinirler) ulaşır. Yayınlarda blok adlandırması farklıdır; burada fasya katmanına göre sınıflama kullanıldı (Kim 2018). Tiroid cerrahisinde iki taraflı yapılır.',[['nerve','servikal pleksus dalları'],['vessel','karotis arter'],['vein','internal juguler ven'],['bone','servikal transvers çıkıntı (TÇ)'],['la','lokal anestezik']])},
    shp:function(){return fig('Süperior hipogastrik pleksus bloğu (intraoperatif)',
      B(18,96,'t-peri','Periton boşluğu (açık karın)')+R(0,100,420,40,'t-fat')+LN(0,100,420,100,'fas')+R(40,142,168,60,'t-bone',10)+R(210,150,18,46,'t-peri',4)+R(230,146,180,56,'t-bone',10)+
      LA(214,124,48,9)+E(180,124,8,4,'t-nerve')+E(212,122,8,4,'t-nerve')+E(244,124,8,4,'t-nerve')+E(118,118,16,9,'t-vein')+E(312,130,4,3,'t-vessel')+
      T(8,112,'Arka periton altı')+T(124,176,'L5','middle')+T(320,178,'S1','middle')+T(220,142,'Promontoryum','middle')+T(118,106,'Sol oİV','middle')+T(212,114,'SHP','middle')+T(320,124,'MSA','middle')+
      T(8,215,'kranial')+T(412,215,'kaudal','end')+N(196,24,214,116),
      'Orta hat sagital şematik görünüm, açık abdominal histerektomi. Süperior hipogastrik pleksus L5–S1 (sakral promontoryum) önünde, retroperitoneal yerleşimlidir. Cerrah arka peritonu görerek promontoryum önüne enjeksiyon yapar; sol kommon iliak ven (Sol oİV) ve median sakral arter (MSA) komşudur, enjeksiyondan önce aspirasyon gerekir.',[['nerve','süperior hipogastrik pleksus'],['vein','sol kommon iliak ven'],['vessel','median sakral arter'],['bone','L5 ve S1 omur'],['la','lokal anestezik']])},
    saphen:function(){return fig('Safen sinir bloğu (distal uyluk)',
      SK(40)+R(0,40,420,172,'t-peri')+E(70,132,80,48,'t-musc2')+E(346,132,70,46,'t-musc')+E(210,72,96,28,'t-musc')+R(20,186,180,26,'t-bone',12)+
      LA(214,104,42,10)+E(210,104,6,5,'t-nerve')+E(232,108,5,4,'t-vessel')+
      T(210,76,'Sartorius','middle')+T(70,136,'Vastus medialis','middle')+T(346,136,'Grasilis','middle')+T(110,202,'Femur','middle')+T(198,100,'SS','end')+N(8,44,200,100),
      'Distal uyluk medialinde (adduktör kanal distali) enine şematik görünüm. Safen sinir sartorius altında, inen genikuler artere komşu; enjektat sartorius altında siniri çevreler.',[['nerve','safen sinir'],['vessel','inen genikuler arter'],['la','lokal anestezik']])},
    ipack:function(){return fig('IPACK bloğu',
      SK(50)+R(0,50,420,162,'t-fat')+E(90,96,90,36,'t-musc2')+E(336,96,84,36,'t-musc')+'<path d="M20 196 Q90 150 170 176 Q210 188 250 176 Q330 150 400 196 L400 220 L20 220Z" class="t-bone"/>'+
      LA(210,172,70,8)+E(214,148,12,11,'t-vessel')+E(240,138,11,8,'t-vein')+E(206,104,10,8,'t-nerve')+
      T(90,100,'Semimembranöz','middle')+T(336,100,'Biseps femoris','middle')+T(214,151,'PA','middle')+T(254,134,'PV')+T(222,100,'TS')+T(96,206,'Medial kondil','middle')+T(330,206,'Lateral kondil','middle')+
      T(8,215,'medial')+T(412,215,'lateral','end')+N(8,150,228,172),
      'Diz arkası, femur kondilleri düzeyi, enine şematik görünüm. İğne medialden girer; enjektat popliteal arter ile femur arasındaki boşlukta, diz kapsülünün arkasında yayılır.',[['bone','femur kondilleri'],['vessel','popliteal arter'],['vein','popliteal ven'],['nerve','tibial sinir'],['la','lokal anestezik']])}
  };
  for(var _k3 in ANIM3)ANIM[_k3]=ANIM3[_k3];
  var ANIM4={
    ccb:function(){return fig('Kostoklaviküler brakiyal pleksus bloğu',
      SK(40)+B(40,84,'t-musc','Pektoralis majör')+E(300,96,92,13,'t-musc2')+B(162,188,'t-musc2','Serratus anterior / göğüs duvarı')+R(0,188,420,24,'t-lung')+
      LA(210,129,32,22)+E(198,128,9,7,'t-nerve')+E(216,119,9,7,'t-nerve')+E(218,139,9,7,'t-nerve')+E(266,130,15,14,'t-vessel')+E(330,134,20,12,'t-vein')+
      T(330,100,'Subklavius','middle')+T(188,112,'LK','end')+T(230,112,'PK')+T(232,152,'MK')+T(266,112,'AA','middle')+T(330,118,'AV','middle')+T(210,204,'Plevra','middle')+
      T(8,215,'lateral')+T(412,215,'medial','end')+N(8,56,196,126),
      'İnfraklaviküler fossa, klavikulaya paralel ve hafif sefalad eğik enine şematik görünüm. Lateral, posterior ve medial kordlar subklavius ile serratus anterior arasındaki kostoklaviküler aralıkta, aksiller arterin lateralinde bir arada bulunur. İğne lateralden in-plane girer; enjektat kord kümesinin ortasından üç kordu birlikte sarar.',[['musc','kaslar'],['nerve','kordlar'],['vessel','aksiller arter'],['vein','aksiller ven'],['lung','plevra'],['la','lokal anestezik']])},
    cpb:function(){return fig('Klavipektoral fasyal plan bloğu',
      SK(42)+R(0,42,420,170,'t-fat')+B(42,66,'t-musc','Platisma')+E(86,150,86,40,'t-musc2')+E(354,150,70,34,'t-musc')+E(210,148,58,34,'t-bone')+E(206,194,42,11,'t-musc2')+
      '<path d="M140 120 Q210 96 280 120" class="fas" fill="none"/>'+LA(210,108,64,8)+
      T(86,154,'Pektoralis majör','middle')+T(354,154,'Deltoid / trapez','middle')+T(210,152,'Klavikula','middle')+T(206,212,'Subklavius','middle')+T(300,96,'Klavipektoral fasya')+T(148,100,'LA','end')+
      T(8,215,'kaudal')+T(412,215,'kranial','end')+N(8,56,172,106),
      'Klavikulanın kısa ekseninde, kırık hattının medial ve lateralinde ayrı ayrı alınan şematik kesit. Klavipektoral fasya klavikulanın üst yüzeyini sarar; iğne kemiğe değene dek ilerler, enjektat fasya ile periost arasında kemiğin üst yüzeyine yayılır. Supraklaviküler sinirlerle innerve olan deri için ayrıca süperfisyal servikal veya supraklaviküler sinir bloğu gerekebilir.',[['musc','kaslar'],['bone','klavikula'],['la','lokal anestezik']])},
    ftb:function(){return fig('Femoral üçgen bloğu',
      SK(40)+R(0,40,420,172,'t-fat')+E(220,74,104,26,'t-musc')+E(82,142,86,50,'t-musc2')+E(354,142,64,50,'t-musc')+R(20,188,170,24,'t-bone',12)+
      LA(198,116,40,12)+E(170,118,6,5,'t-nerve')+E(196,112,6,5,'t-nerve')+E(222,124,13,12,'t-vessel')+E(248,144,15,10,'t-vein')+
      T(220,78,'Sartorius','middle')+T(82,146,'Vastus medialis','middle')+T(354,146,'Adduktör longus','middle')+T(104,204,'Femur','middle')+T(196,104,'SS','end')+T(162,132,'VMS','middle')+T(238,122,'FA')+T(266,148,'FV')+
      T(8,215,'lateral')+T(412,215,'medial','end')+N(8,48,190,112),
      'Uyluk ortası ile kasık arasında, femoral üçgenin apeksine yakın enine şematik görünüm: sartoriusun medial kenarı adduktör longusun medial kenarıyla kesişmeden hemen önce. Safen sinir ve vastus medialis siniri femoral arterin lateralinde, sartorius altındadır. İğne lateralden girer; enjektat arterin lateralinde, sartorius altında yayılır. Büyük hacim femoral sinire ulaşıp kuadriseps güçsüzlüğü yapabilir.',[['musc','kaslar'],['bone','femur'],['nerve','safen sinir ve vastus medialis siniri'],['vessel','femoral arter'],['vein','femoral ven'],['la','lokal anestezik']])},
    gnb:function(){return fig('Genikülar sinir bloğu (superomedial hedef)',
      SK(40)+B(40,96,'t-musc','Vastus medialis')+R(0,96,420,50,'t-fat')+'<path d="M0 156 Q150 152 240 138 Q320 124 420 122 L420 220 L0 220Z" class="t-bone"/>'+
      LA(190,141,40,7)+E(176,142,5,4,'t-nerve')+E(200,140,6,5,'t-vessel')+
      T(176,130,'SMGS','end')+T(208,132,'SMGA')+T(90,190,'Femur metafizi','middle')+T(330,176,'Medial epikondil','middle')+
      T(8,215,'proksimal')+T(412,215,'distal','end')+N(40,40,186,140),
      'Dizin medialinde koronal şematik görünüm. Superomedial genikülar sinir, femurun metafiz-diyafiz bileşkesinde vastus medialis ile kemik arasında, superomedial genikülar arterin yanında seyreder; iğne kemik temasına kadar ilerler. Diğer hedefler: superolateral (vastus lateralis ile femur arası), inferolateral (lateral kollateral bağın derini, fibula başının üstü) ve inferomedial (medial kollateral bağın altı, tibia metafizi). Sinirler genellikle görülmez; arter ve kemik işaretleri kullanılır.',[['musc','vastus medialis'],['bone','femur'],['nerve','genikülar sinir'],['vessel','genikülar arter'],['la','lokal anestezik']])},
    fnb:function(){return fig('Femoral sinir bloğu',
      SK(40)+R(0,40,420,172,'t-fat')+LN(0,54,420,54,'fas')+E(110,142,104,44,'t-musc2')+LN(10,98,236,98,'fas')+E(350,160,62,30,'t-musc')+R(30,190,200,22,'t-bone',10)+
      LA(192,108,40,10)+E(190,108,17,7,'t-nerve')+E(256,90,14,13,'t-vessel')+E(300,96,18,12,'t-vein')+
      T(110,146,'İliopsoas','middle')+T(350,164,'Pektineus','middle')+T(130,204,'Femur başı','middle')+T(60,50,'Fasya lata','middle')+T(40,94,'Fasya iliaka','middle')+T(190,126,'FS','middle')+T(256,72,'FA','middle')+T(300,80,'FV','middle')+
      T(8,215,'lateral')+T(412,215,'medial','end')+N(8,64,172,108),
      'İnguinal kıvrımda enine şematik görünüm. Femoral sinir fasya iliakanın altında, iliopsoasın üzerinde ve femoral arterin lateralindedir; arter ve ven fasya iliakanın üstünde kalır. İğne lateralden in-plane girer; enjektat fasya iliakanın altında siniri sarar. Kuadriseps güçsüzlüğü ve düşme riski vardır.',[['musc','kaslar'],['bone','femur başı'],['nerve','femoral sinir'],['vessel','femoral arter'],['vein','femoral ven'],['la','lokal anestezik']])},
    ankle:function(){return fig('Ayak bileği bloğu: tibial sinir',
      SK(36)+R(0,36,420,176,'t-fat')+LN(70,62,390,62,'fas')+E(30,132,72,72,'t-bone')+E(112,94,13,10,'t-lig')+E(148,90,11,9,'t-lig')+E(262,164,74,30,'t-musc2')+E(372,104,40,20,'t-lig')+
      LA(232,100,36,14)+E(188,96,6,5,'t-vein')+E(206,92,8,8,'t-vessel')+E(224,96,6,5,'t-vein')+E(240,106,12,9,'t-nerve')+
      T(40,140,'Medial malleol','middle')+T(112,80,'TP','middle')+T(148,76,'FDL','middle')+T(206,78,'PTA','middle')+T(254,112,'TS')+T(262,168,'FHL','middle')+T(372,108,'Aşil','middle')+T(300,58,'Fleksör retinakulum','middle')+
      T(8,215,'anterior')+T(412,215,'posterior','end')+N(412,40,250,102),
      'Medial malleol ile Aşil tendonu arasında enine şematik görünüm. Tibial sinir fleksör retinakulumun derininde, posterior tibial arter ve venlerin posteriorundadır; en büyük ve en geç etki eden sinir olduğu için önce bloke edilir. Diğer dört sinir: derin peroneal (ekstansör retinakulum düzeyinde anterior tibial arterin yanında), yüzeyel peroneal (lateral malleolün 5–10 cm proksimalinde, krural fasyadan çıkmadan), sural (lateral malleol ile Aşil arasında, küçük safen venin yanında), safen (medial malleolün proksimalinde, büyük safen venin yanında).',[['bone','medial malleol'],['lig','tendonlar'],['musc','FHL kası'],['nerve','tibial sinir'],['vessel','posterior tibial arter'],['vein','venler'],['la','lokal anestezik']])},
    tlip:function(){return fig('Torakolomber interfasyal plan (TLIP) bloğu',
      SK(36)+LN(0,46,420,46,'fas')+R(0,46,28,150,'t-bone',8)+E(86,122,58,56,'t-musc')+E(212,114,66,54,'t-musc2')+E(344,106,70,46,'t-musc')+'<path d="M0 196 Q120 190 200 180 Q320 172 420 180 L420 220 L0 220Z" class="t-bone"/>'+
      LA(146,118,9,42)+E(146,166,5,4,'t-nerve')+
      T(14,120,'SP','middle')+T(86,126,'Multifidus','middle')+T(212,118,'Longissimus','middle')+T(344,110,'İliokostalis','middle')+T(158,170,'DR')+T(300,42,'Torakolomber fasya','middle')+T(200,204,'Lamina / transvers çıkıntı','middle')+
      T(30,215,'medial (orta hat)')+T(412,215,'lateral','end')+N(412,40,152,116),
      'L3 düzeyinde, orta hattın 2–3 cm lateralinde enine şematik görünüm. Klasik yaklaşımda enjektat multifidus ile longissimus arasına, modifiye (lateral) yaklaşımda longissimus ile iliokostalis arasına verilir; hedef dorsal ramilerdir. İğne lateralden mediale ilerler; orta hat insizyonunda blok bilateral yapılır.',[['bone','spinöz çıkıntı ve lamina'],['musc','paraspinal kaslar'],['nerve','dorsal rami'],['la','lokal anestezik']])}
  };
  for(var _k4 in ANIM4)ANIM[_k4]=ANIM4[_k4];

  /* ---------- Seçiciler ---------- */
  var acgSel=$('acg');
  (function(){var o=document.createElement('option');o.value='';o.textContent='Seçiniz';acgSel.appendChild(o)})();
  ACG.forEach(function(a){
    if(a.g){var og=document.createElement('optgroup');og.label=a.g;acgSel.appendChild(og);return}
    var o=document.createElement('option');o.value=a.id;o.textContent=a.label;
    (a.id==='none'?acgSel:acgSel.lastChild.tagName==='OPTGROUP'?acgSel.lastChild:acgSel).appendChild(o);
  });
  function current(){var id=acgSel.value;return ACG.filter(function(a){return a.id===id})[0]}
  function acgFor(a){var c=$('crcl').value;var renal=c!==''&&a.renal&&(a.renalLt50?(c!=='ge50'):(c==='lt30'));return {h:renal&&a.hRenal?a.hRenal:a.h,renal:renal}}
  function procList(){var r=$('reg').value,p=$('appr').value;return Object.keys(PROC).filter(function(k){return (PROC[k].reg===r||PROC[k].reg2===r)&&(PROC[k].ap===p||PROC[k].ap==='both')})}
  function fillProc(){
    var sel=$('proc'),l=procList();sel.textContent='';
    if(!$('reg').value){var o0=document.createElement('option');o0.value='';o0.textContent='Önce kesi yerini seçin';sel.appendChild(o0);return}
    if(!l.length){var o=document.createElement('option');o.value='';o.textContent='Özet henüz eklenmedi';sel.appendChild(o);return}
    var prompt=document.createElement('option');prompt.value='';prompt.textContent=window.BN_LANG==='en'?'Select surgery':'Cerrahi seçiniz';sel.appendChild(prompt);
    l.forEach(function(k){var o=document.createElement('option');o.value=k;o.textContent=PROC[k].name;sel.appendChild(o)});
  }

  /* ---------- Cerrahi arama (akademik ada ya da bölgeye göre) ---------- */
  var araEl=$('ara'),araList=$('ara-sonuc'),araDurum=$('ara-durum');
  function sade(s){return String(s).toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
  function regLabel(r){var o=$('reg').querySelector('option[value="'+r+'"]');return o?o.textContent.replace(/\s*\(.*\)\s*/,''):''}
  function araClear(){araEl.value='';araList.textContent='';araList.hidden=true;araDurum.hidden=true}
  function araPick(k){
    var P=PROC[k],r=$('reg').value;
    if(r!==P.reg&&r!==P.reg2)$('reg').value=P.reg;
    if(P.ap!=='both')$('appr').value=P.ap;
    fillProc();$('proc').value=k;araClear();renderAll();$('proc').focus({preventScroll:true});
  }
  function araRender(){
    var q=sade(araEl.value).split(' ').filter(Boolean);araList.textContent='';
    if(!q.length){araList.hidden=true;araDurum.hidden=true;return}
    var found=Object.keys(PROC).filter(function(k){
      var P=PROC[k],hay=' '+sade([P.name,regLabel(P.reg),P.reg2?regLabel(P.reg2):''].join(' '));
      return q.every(function(t){return hay.indexOf(' '+t)!==-1});
    });
    found.forEach(function(k){
      var P=PROC[k],li=document.createElement('li'),b=document.createElement('button'),sp=document.createElement('span');
      b.type='button';b.setAttribute('data-k',k);b.textContent=P.name;sp.textContent=regLabel(P.reg);b.appendChild(sp);li.appendChild(b);araList.appendChild(li);
    });
    araList.hidden=!found.length;araDurum.hidden=false;
    araDurum.textContent=found.length?(bnEN()?found.length+' result'+(found.length>1?'s':''):found.length+' sonuç'):(bnEN()?'No matching surgery. You can also choose by incision site below.':'Eşleşen cerrahi yok. Aşağıdan kesi yeriyle de seçebilirsiniz.');
  }
  if(bnEN()){$('ara-etiket').textContent='Search surgery';araEl.placeholder='E.g. arthroplasty, cholecystectomy'}
  araEl.addEventListener('input',araRender);
  araEl.addEventListener('keydown',function(e){
    if(e.key==='Enter'){e.preventDefault();var b=araList.querySelector('button');if(b)araPick(b.getAttribute('data-k'))}
    else if(e.key==='Escape')araClear();
  });
  araList.addEventListener('click',function(e){var b=e.target.closest('button[data-k]');if(b)araPick(b.getAttribute('data-k'))});

  /* ---------- Çıktı 1: blok seçenekleri ---------- */
  function hspan(r){return r.h[0]===r.h[1]?r.h[0]+' saat':r.h[0]+'–'+r.h[1]+' saat'}
  function acLine(it,a){
    if(!a||a.id==='none')return '';
    if(it.tech==='infil'||it.tech==='other')return '<div class="ac"><b>Antitrombotik:</b> kaynakta bu seçenek için kural verilmemiş.</div>';
    var r=acgFor(a);
    /* ASRA uyarısı (ör. yüksek doz dabigatran, KrKl 30–49 için 120 saat) süre gösterilen her yerde görünür. */
    var uy=a.a5Uyari&&a.a5Uyari[$('crcl').value];
    var uyH=uy?'<div class="flag" role="alert" style="color:var(--no)"><b>ASRA uyarısı:</b> '+esc(uy)+'</div>':'';
    if(!$('crcl').value&&(a.renal||a.a5Uyari))uyH+='<div class="flag">Kreatinin klirensi seçilmedi; süre normal böbrek fonksiyonu içindir.</div>';
    if(it.tech==='neuraxial')return '<div class="ac"><b>Antitrombotik ('+esc(a.label)+'):</b> nöroaksiyel için '+(a.h[1]===0?'ek bekleme yok':hspan(r))+'. '+(a.id==='fon_hi'?'Önerilmez.':'')+uyH+'</div>';
    var dc=depthOf(it.n), nxT=(a.h[1]===0?'ek bekleme yok':hspan(r)), ek=depthEk(it.n);
    if(dc==='deep')return '<div class="ac"><b>Antitrombotik ('+esc(a.label)+'):</b> '+esc(DEPTH.deep_l)+' ('+nxT+').'+ek+uyH+'</div>';
    if(dc==='sup')return '<div class="ac"><b>Antitrombotik ('+esc(a.label)+'):</b> '+esc(DEPTH.sup_l)+' '+esc(SUP[a.cls])+ek+uyH+'</div>';
    return '<div class="ac"><b>Antitrombotik ('+esc(a.label)+'):</b> derin blok ise nöroaksiyel aralık ('+nxT+'); yüzeysel blok ise: '+esc(SUP[a.cls])+' <span class="flag">'+esc(dc==='mixed'?DEPTH.mixed:DEPTH.none)+'</span>'+ek+uyH+'</div>';
  }
  /* Derin/yüzeysel sınıfı: ESAIC/ESRA 2022 Tablo 2 örnekleri (data DEPTH). Tabloda adı geçmeyen blok 'none';
     hem derin hem yüzeysel blok adı geçen seçenek listesi 'mixed' ('+' ile birleşik uygulamada derin geçerli). */
  function depthNorm(n){return String(n||'').replace(/İ/g,'i')}
  function depthOf(n){
    if(!DEPTH)return 'none';
    var t=depthNorm(n);
    if(new RegExp(DEPTH.unk,'i').test(t))return 'none';
    var d=new RegExp(DEPTH.deep,'i').test(t), s=new RegExp(DEPTH.sup,'i').test(t);
    if(d&&s)return t.indexOf('+')>=0?'deep':'mixed';
    return d?'deep':(s?'sup':'none');
  }
  function depthEk(n){
    if(!DEPTH||!DEPTH.ek||depthOf(n)==='none')return '';
    var t=depthNorm(n), o=DEPTH.ek.filter(function(e){return new RegExp(e.re,'i').test(t)}).map(function(e){return esc(e.t)});
    return o.length?'<br><span class="src">'+o.join(' ')+' '+esc(DEPTH.not)+'</span>':'';
  }
  function cmLines(it){
    var o='';
    if(on('osa')&&it.opi)o+='<div class="cm"><b>Uyku apnesi:</b> nöroaksiyel opioidin yararı, rostral yayılımla solunum depresyonu riskine karşı tartılmalı; sistemik opioid için sürekli arka plan infüzyonundan kaçının (ASA 2014).</div>';
    if(on('as')&&it.tech==='neuraxial')o+='<div class="cm"><b>Aort stenozu:</b> nöroaksiyel için mutlak kontrendikasyon sayılmaz; hipotansiyona hazırlıklı olun, ağır veya semptomatik hastada dikkatli seçim ve invaziv izlem (NYSORA, ikincil kaynak).</div>';
    if(on('copd')&&(it.tech==='periph'||it.tech==='plane')&&/interskalen|supraklav|infraklav|kostoklav|aksiller/i.test(it.n))o+='<div class="cm"><b>KOAH:</b> diyafram tutulumu riskini düşünün.</div>';
    return o;
  }
  var openAnim={}, cmpPos={};
  /* Aynı koordinatlı etiketli çizim ve USG benzetimini üst üste koyan karşılaştırma kaydırıcısı */
  function inner(h){var a=h.indexOf('<svg'),b=h.indexOf('</svg>')+6;return {svg:h.slice(a,b),after:h.slice(b)}}
  var A3T=Date.now();
  var A3P={thyroid:1,cea:1,chole_open:1,appy:1,appy_open:1,umb:1,pd:1,sleeve:1,thor:1,vats:1,shoulder:1,hand_forearm:1,breast_major:1,breast_minor:1,chole:1,hernia:1,hernia_lap:1,iliac_graft:1,varicocele:1,ddh:1,lhyst:1,colo_open:1,hyst_open:1,upper_open:1,prost_open:1,prost_vats:1,cs:1,tka:1,tha:1,colo_lap:1,hip:1,ankle:1,tibia:1,clavicle:1,acl:1,forefoot:1,amput:1,spine_lumbar:1,femur_shaft:1,ankle_arth:1},A3B={scpb:1,ostap:1,pasc:1,shp:1,icnb:1,itp:1,lpb:1,sci:1,tap:1,ql1:1,esp:1,peng:1,pecs1:1,pecs2:1,sap:1,pvb:1,rib:1,spsip:1,mtapa:1,eoi:1,rifpb:1,rsb:1,ql2:1,ql3:1,tfpb:1,ii:1,tlip:1,epidural:1,spinal:1,isb:1,scb:1,icb:1,ccb:1,axb:1,ssn:1,ssna:1,axn:1,cpb:1,sgb:1,scp:1,fam:1,uas:1,fib:1,sifib:1,fnb:1,ftb:1,acb:1,saphen:1,pop:1,ipack:1,gnb:1,ankle:1,lfcn:1};
  function a3dBtn(kind,k,lbl){return '<button type="button" class="play a3d" data-a3d="'+kind+':'+k+'">'+lbl+'</button>'}
  /* Kaynak listeleri: hiçbir yerde uzun liste açık durmaz; "Kaynaklar (n)" düğmesiyle yerinde açılır */
  function srcBtn(id,n,sm){return '<button type="button" class="srcbtn'+(sm?' sm':'')+'" aria-expanded="false" aria-controls="'+id+'"><span>Kaynaklar <span class="srccnt">('+n+')</span></span><span aria-hidden="true" class="srcarr">▾</span></button>'}
  window.BN_srcBtn=srcBtn;
  document.addEventListener('click',function(e){var sb=e.target.closest&&e.target.closest('.srcbtn');if(!sb)return;var t=document.getElementById(sb.getAttribute('aria-controls'));if(!t)return;var op=sb.getAttribute('aria-expanded')!=='true';sb.setAttribute('aria-expanded',op?'true':'false');t.hidden=!op;var a=sb.querySelector('.srcarr');if(a)a.textContent=op?'▴':'▾'});
  var SRCP=['p-img','p-png','p-fib','p-crd','p-tfb','p-new','p-grk','p-orig'];
  function foldPanel(p){if(!p||!p.firstElementChild)return;if(p.querySelector(':scope > .srcbtn'))return;var kids=[].slice.call(p.children),i=0;
    while(i<kids.length&&(/^H[1-3]$/.test(kids[i].tagName)&&i===0||kids[i].classList.contains('sec-h')||(i<=1&&kids[i].tagName==='P')))i++;
    var rest=kids.slice(i);if(!rest.length)return;var n=0;rest.forEach(function(k){n+=k.tagName==='A'?1:k.querySelectorAll('a').length});if(n<6)return;
    var w=document.createElement('div');w.id=p.id+'-src';w.hidden=true;rest.forEach(function(k){w.appendChild(k)});
    var tmp=document.createElement('div');tmp.innerHTML=srcBtn(w.id,n);p.appendChild(tmp.firstChild);p.appendChild(w)}
  SRCP.forEach(function(id){var p=$(id);if(!p)return;foldPanel(p);new MutationObserver(function(){foldPanel(p)}).observe(p,{childList:true})});
  /* Üç boyutlu dosya hiç yüklenemese de mevcut 2B çizimler bu sayfadan açılır. */
  function fallback3D(kind,k,ctx,source){
    var old=document.getElementById('a3d-fallback');if(old)old.remove();
    var en=bnEN(),word=function(tr,enText){return en?enText:tr};
    var d=document.createElement('dialog');d.id='a3d-fallback';d.setAttribute('aria-labelledby','a3d-fallback-title');
    d.innerHTML='<div class="sec-h"><h2 id="a3d-fallback-title">'+word('3B görünüm açılamadı','3D view unavailable')+'</h2><button type="button" class="play fallback-close">'+word('Kapat','Close')+'</button></div>'+
      '<p>'+word('3B için WebGL desteği gerekir. Çevrimdışı kullanmadan önce ilgili görünümü internetle açın; güncelleme sonrası yeniden açmak gerekebilir.','3D requires WebGL. Open this view while online before using it offline; you may need to do this again after an update.')+'</p>'+
      '<div class="fallback-choices"></div><div class="fallback-drawing"></div>';
    var choices=d.querySelector('.fallback-choices'),drawing=d.querySelector('.fallback-drawing');
    function has(v){return v&&(CZ[v]||USGS[v]||ANIM[v])}
    function draw(v){
      drawing.innerHTML=usgSim(v)||(ANIM[v]?ANIM[v]():'');
      /* Aynı çizim vaka kartında da açıksa SVG tanımlarıyla çakışmayı önle. */
      drawing.querySelectorAll('[id]').forEach(function(el){var id=el.id,n='fallback-'+id;el.id=n;
        drawing.querySelectorAll('*').forEach(function(x){Array.from(x.attributes).forEach(function(a){
          var val=a.value,next=val.split('url(#'+id+')').join('url(#'+n+')');
          if((a.name==='href'||a.name==='xlink:href')&&val==='#'+id)next='#'+n;
          if(next!==val)x.setAttribute(a.name,next);
        })});
      });
    }
    var block=kind==='b'?k:kind==='a'?ctx:'';
    if(has(block)){
      var caption=document.createElement('p');caption.className='src';caption.textContent=word('Şematik 2B/USG çizimi · gerçek hasta görüntüsü değildir.','Schematic 2D / ultrasound drawing · not an actual patient image.');choices.appendChild(caption);draw(block);
    }else if(!block){
      var proc=$('proc').value,opts=PROC[proc]&&PROC[proc].items,sel=document.createElement('select'),seen={};
      sel.setAttribute('aria-label',word('Seçili cerrahideki 2B çizimler','2D drawings for the selected surgery'));
      sel.add(new Option(word('2B/USG çizimi seçin','Choose a 2D / ultrasound drawing'),''));
      (opts||[]).forEach(function(it){(it.anim||[]).concat(usgKeys(it.n)).forEach(function(v){
        if(!has(v)||seen[v])return;seen[v]=true;var label=(CZ[v]&&(CZ[v].tu||CZ[v].t))||(USGS[v]&&USGS[v].t)||it.n;
        sel.add(new Option(window.bnTr?window.bnTr(label):label,v));
      })});
      if(sel.options.length>1){choices.appendChild(sel);sel.onchange=function(){if(has(sel.value))draw(sel.value);else drawing.textContent=''}}
    }
    if(!choices.childElementCount){choices.textContent=word('Bu görünüm için eşleşen bir 2B çizim yok. Blok kartlarından mevcut çizimlere dönebilirsiniz.','No matching 2D drawing for this view. Return to the block cards for available illustrations.')}
    document.body.appendChild(d);d.querySelector('.fallback-close').onclick=function(){d.close()};
    d.addEventListener('close',function(){d.remove();if(source&&source.isConnected&&!source.disabled)source.focus()});
    d.showModal();
  }
  window.BN_3dFallback=fallback3D;
  /* Sanal prob (sanal-prob.js) tam ekran açılır; üst çubuğa Kapat düğmesi eklenir, blok değişince de yeniden eklenir; geri hareketi ve Esc kapatır. */
  function svpOpen(m,k,src){
    var de=document.documentElement,ov=de.style.overflow,done=false;
    function fin(){if(done)return;done=true;mo.disconnect();window.removeEventListener('popstate',onpop);document.removeEventListener('keydown',onkey);de.style.overflow=ov;if(src&&src.isConnected)src.focus()}
    function shut(){if(done)return;m.close();fin();if(history.state&&history.state.svp)history.back()}
    function onpop(){if(!done){m.close();fin()}}
    function onkey(e){if(e.key==='Escape')shut()}
    function addX(){var r=document.querySelector('.svp');if(!r){fin();return}var h=r.querySelector('.svp-h');if(!h||h.querySelector('.svp-x'))return;
      var x=document.createElement('button');x.type='button';x.className='svp-x';x.textContent='✕ '+(bnEN()?'Close':'Kapat');x.setAttribute('aria-label',bnEN()?'Close virtual probe':'Sanal probu kapat');
      x.style.cssText='margin-left:auto;min-height:40px;padding:6px 12px;border-radius:8px;border:1px solid #4a6a73;background:#16252b;color:#E5EEF0;font:inherit;cursor:pointer';
      x.onclick=shut;var t=h.querySelector('b');h.insertBefore(x,t?t.nextSibling:null)}
    var mo=new MutationObserver(addX);
    return m.open(k,document.body).then(function(){
      de.style.overflow='hidden';mo.observe(document.body,{childList:true});addX();
      try{history.pushState({svp:1},'')}catch(e){}
      window.addEventListener('popstate',onpop);document.addEventListener('keydown',onkey);
    },function(e){var r=document.querySelector('.svp');if(r)m.close();throw e});
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-a3d]');if(!b)return;var v=b.getAttribute('data-a3d').split(':');
    b.disabled=true;
    (v[0]==='v'?import('./sanal-prob.js?t='+A3T).then(function(m){return svpOpen(m,v[1],b)}):v[0]==='g'?import('./anat-gercek.js?t='+A3T).then(function(m){return m.open(v[1],b)}):v[0]==='a'&&/^(leg|arm|hip|plexus)$/.test(v[1])?import('./atlas-limb.js?t='+A3T).then(function(m){m.openLimb(v[1],v[2],b)}):
      v[0]==='a'?import('./atlas3d.js?t='+A3T).then(function(m){m.openAtlas(v[1],v[2],b)}):
      import('./anat3d.js?t='+A3T).then(function(m){m.open(v[0],v[1],v[2],b)}))
    .catch(function(){fallback3D(v[0],v[1],v[2],b)}).finally(function(){b.disabled=false});
  });
  var GERC={ostap:1,isb:1,esp:1,tap:1,acb:1,fnb:1,fib:1,sifib:1,peng:1,pop:1,pvb:1,pecs1:1,pecs2:1,sap:1,ql1:1,ql2:1,ql3:1,rsb:1,ii:1,mtapa:1,eoi:1,tlip:1,tfpb:1,itp:1,rib:1,spsip:1,icnb:1,rifpb:1,scb:1,icb:1,axb:1,ssn:1,saphen:1,ipack:1,gnb:1,ankle:1,ccb:1,cpb:1,ssna:1,axn:1,ftb:1,sci:1,lfcn:1,lpb:1,sgb:1,scp:1,fam:1,uas:1,epidural:1,spinal:1,pasc:1,shp:1};
  var ATLB={tap:'tap',ostap:'ostap',rsb:'rsb',tfpb:'tfpb',ql1:'ql1',ql2:'ql2',ql3:'ql3',ii:'ii',mtapa:'mtapa',eoi:'eoi',esp:'esp',pvb:'pvb',itp:'itp',rib:'rib',spsip:'spsip',icnb:'icnb',sap:'sap',pecs1:'pecs1',pecs2:'pecs2',tlip:'tlip',rifpb:'rifpb'};
  var ATLL={fnb:'leg',fib:'leg',lfcn:'leg',ftb:'leg',pasc:'leg',acb:'leg',pop:'leg',ipack:'leg',gnb:'leg',saphen:'leg',ankle:'leg',axb:'arm',uas:'arm',fam:'arm',peng:'hip',sci:'hip',sifib:'hip',isb:'plexus',scb:'plexus',ccb:'plexus',icb:'plexus',ssn:'plexus',ssna:'plexus',axn:'plexus'};
  var ATLN={leg:'3B atlas: alt ekstremite katmanları',arm:'3B atlas: üst ekstremite katmanları',hip:'3B atlas: kalça ve gluteal bölge',plexus:'3B atlas: brakiyal pleksus yolu ve omuz'};

  /* Plan blokları yakın görünüm (önizleme dalı): üstte plan yüzeyi ve sinirler, altta aynı hizada kesit. Evreler: pl-s1/2/3 sinirleri LA ulaşınca sarıdan yeşile döner; 3. evre değişken (kesik çizgi). */
  var PLANE=(function(){
    var R=function(v){return Math.round(v*10)/10},
    B=function(cx,cy,l,r,t,b){var k=.55;return 'M'+R(cx-l)+' '+cy+' C'+R(cx-l)+' '+R(cy-t*k)+' '+R(cx-l*k)+' '+R(cy-t)+' '+cx+' '+R(cy-t)+' C'+R(cx+r*k)+' '+R(cy-t)+' '+R(cx+r)+' '+R(cy-t*k)+' '+R(cx+r)+' '+cy+' C'+R(cx+r)+' '+R(cy+b*k)+' '+R(cx+r*k)+' '+R(cy+b)+' '+cx+' '+R(cy+b)+' C'+R(cx-l*k)+' '+R(cy+b)+' '+R(cx-l)+' '+R(cy+b*k)+' '+R(cx-l)+' '+cy+'Z'},
    L=function(x0,x1,y,th){var a=R(x0+(x1-x0)*.3),c=R(x0+(x1-x0)*.7);return 'M'+x0+' '+y+' C'+a+' '+R(y-th)+' '+c+' '+R(y-th)+' '+x1+' '+y+' C'+c+' '+R(y+th)+' '+a+' '+R(y+th)+' '+x0+' '+y+'Z'},
    V=function(x,y0,y1,th){var a=R(y0+(y1-y0)*.3),c=R(y0+(y1-y0)*.7);return 'M'+x+' '+y0+' C'+R(x+th)+' '+a+' '+R(x+th)+' '+c+' '+x+' '+y1+' C'+R(x-th)+' '+c+' '+R(x-th)+' '+a+' '+x+' '+y0+'Z'},
    H=function(x0,x1,y,dy){return 'M'+x0+' '+y+' C'+R(x0+(x1-x0)*.33)+' '+R(y+dy*.2)+' '+R(x0+(x1-x0)*.66)+' '+R(y+dy*.65)+' '+x1+' '+R(y+dy)},
    BL=function(d){return '<path class="pl-cm" d="'+d+'"/>'},
    T=function(x,y,s){return '<text x="'+x+'" y="'+y+'" class="lb">'+s+'</text>'},
    RC=function(x,y,w,h,c){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" class="'+(c||'pl-mu')+'"/>'},
    EL=function(x,y,rx,ry,c){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" class="'+(c||'pl-mu')+'"/>'},
    LN=function(x1,y1,x2,y2,c){return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" class="'+(c||'pl-fs')+'"/>'},
    ND=function(n){var l=Math.round(Math.sqrt(Math.pow(n[2]-n[0],2)+Math.pow(n[3]-n[1],2))),a='x1="'+n[0]+'" y1="'+n[1]+'" x2="'+n[2]+'" y2="'+n[3]+'" stroke-dasharray="'+l+'" style="--len:'+l+'"';return '<line '+a+' class="pl-nd pl-ndo"/><line '+a+' class="pl-nd"/>'},
    NV=function(n){var r=Math.max(13,Math.round(n[0].length*3.4+6));return '<g class="pl-n'+(n[4]?' pl-s'+n[4]:'')+(n[5]?' pl-dp':'')+'"><path d="'+n[1]+'"/><circle cx="'+n[2]+'" cy="'+n[3]+'" r="'+r+'"/><text x="'+n[2]+'" y="'+(n[3]+4)+'" text-anchor="middle">'+n[0]+'</text></g>'},
    LA=function(a,o){return '<g class="pl-la">'+a.map(function(d,i){var p=typeof d==='string'?[d,o[0],o[1]]:d;return '<path class="pl-la'+(i+1)+'" style="transform-origin:'+p[1]+'px '+p[2]+'px" d="'+p[0]+'"/>'}).join('')+'</g>'},
    DOT=function(d){return '<g class="pl-n pl-s'+d[2]+'"><circle cx="'+d[0]+'" cy="'+d[1]+'" r="4"/></g>'},
    /* Fasya planı boyunca uzanan şerit: orta çizgi ikinci derece eğri (p0,p1,p2), wu üst / wl alt yarı genişlik; uçlarda incelir */
    BD=function(p,wu,wl){var A=[],Z=[];for(var i=0;i<=24;i++){var t=i/24,u=1-t,x=u*u*p[0]+2*u*t*p[2]+t*t*p[4],y=u*u*p[1]+2*u*t*p[3]+t*t*p[5],dx=2*u*(p[2]-p[0])+2*t*(p[4]-p[2]),dy=2*u*(p[3]-p[1])+2*t*(p[5]-p[3]),n=Math.sqrt(dx*dx+dy*dy)||1,nx=-dy/n,ny=dx/n,f=Math.max(.18,Math.pow(Math.sin(Math.PI*t),.6));A.push(R(x-nx*wu*f)+' '+R(y-ny*wu*f));Z.unshift(R(x+nx*wl*f)+' '+R(y+ny*wl*f))}return 'M'+A.join(' L')+' L'+Z.join(' L')+'Z'},
    SFX=' Şematik çizimdir. Büyütmek için çizime dokunun.',
    gen=function(c){
      var h='<rect x="0" y="0" width="420" height="240" fill="#C8553D" opacity=".16"/>'+(c.top||'')+LA(c.la,c.o)+(c.ov||'')+c.nv.map(NV).join('')+c.nd.map(ND).join('')+
        '<rect x="0" y="244" width="420" height="56" fill="#C8553D" opacity=".08"/><line x1="0" y1="244" x2="420" y2="244" class="pl-sep"/><g class="pl-sg">'+c.sg+'</g>'+LA(c.sl,c.so)+(c.sdot||[]).map(DOT).join('')+c.snd.map(ND).join('');
      return '<div class="fig plfig"><p class="ft">'+(c.ft||c.t+(c.pn?', yakın görünüm: perinöral yayılım':', yakın görünüm: sinirler ve yayılım'))+'</p><svg class="pln" viewBox="0 0 420 300" role="img" aria-label="'+(c.aria||c.t+' yakın görünüm: sinirler, iğne ucundan yayılan lokal anestezik ve bloke olan sinirler')+'">'+h+'</svg>'+
        '<div class="leg"><span><i style="background:#F1C40F"></i>sinir (henüz bloke değil)</span><span><i style="background:#14832A"></i>LA ulaştı (bloke)</span><span><i style="background:#2ECC40"></i>lokal anestezik</span><span><i style="background:#2ECC40;opacity:.45"></i>değişken yayılım</span><span><i style="background:#DFE6EA;box-shadow:inset 0 0 0 1px #6E7F87"></i>iğne</span></div>'+
        '<p class="fc">'+c.fc+(c.ft?'':SFX)+'</p><p class="src">'+c.src.map(function(s){return src({u:s[1],t:s[0]})}).join(' · ')+'</p></div>'},
    D='https://doi.org/',
    /* Ortak çizimler */
    FLK=BL('M0 14 Q150 4 420 26')+T(250,30,'Kosta kenarı')+'<path d="M0 236 Q60 206 150 222" class="pl-ic"/>'+T(8,222,'İliak krista'),
    TAPN=[['T9',30],['T10',72],['T11',114],['T12',156],['L1',198]],
    fl=function(st){return TAPN.map(function(n,i){return [n[0],H(40,404,n[1],42),24,n[1],st[i]]})},
    QLS=EL(40,268,30,16)+EL(108,268,32,13)+EL(96,290,38,8)+RC(26,283,40,6,'pl-bn')+RC(142,250,278,7)+RC(142,259,278,7)+RC(142,268,278,6)+
      T(30,272,'ES')+T(100,272,'QL')+T(80,293,'psoas')+T(330,256,'eksternal oblik')+T(330,265,'internal oblik')+T(330,275,'transversus abdominis'),
    PEC=BL('M20 22 Q200 8 390 26')+T(150,40,'klavikula')+'<path d="M332 44 L190 150 L214 190 L246 214 Z" class="pl-fs pl-dsh"/>'+T(226,176,'pektoralis minör'),
    PECN=function(st){return [['LPS','M258 46 C248 66 232 82 212 98',258,46,st[0]],['MPS','M318 66 C302 96 280 126 252 152',318,66,st[1]]].concat([['T2',100],['T3',132],['T4',164],['T5',196],['T6',228]].map(function(n,i){return [n[0],H(386,300,n[1],8),400,n[1],st[i+2]]}))},
    PECS=RC(0,249,380,12)+RC(130,264,200,9)+RC(230,276,190,8)+RC(0,288,420,7,'pl-bn')+T(8,258,'pektoralis majör')+T(140,271,'pektoralis minör')+T(330,283,'serratus anterior')+T(8,296,'kosta'),
    C={};
    C.tap={aria:'TAP planı yakın görünüm: T9 ile L1 arası sinirler, iğne ucundan yayılan lokal anestezik ve bloke olan sinirler',ft:'TAP planı, yakın görünüm: sinirler ve yayılım',t:'TAP',
      top:FLK+'<line x1="180" y1="4" x2="180" y2="298" class="pl-mx"/>'+T(186,62,'Orta aksiller hat'),
      la:['M172 126 C178 116 214 114 232 120 C244 126 238 138 222 141 C200 144 176 138 172 126Z','M166 124 C168 104 196 92 236 86 C280 82 322 94 338 114 C350 138 340 172 312 184 C276 196 222 188 192 168 C172 156 164 140 166 124Z','M190 150 C230 170 300 176 340 160 C372 146 398 150 408 172 C414 200 392 228 356 234 C300 240 236 214 204 190 C190 178 184 164 190 150Z'],o:[180,128],
      nv:TAPN.map(function(n,i){return [n[0],'M40 '+n[1]+' C160 '+(n[1]+8)+' 280 '+(n[1]+28)+' 404 '+(n[1]+42),24,n[1],[0,2,1,2,3][i]]}),nd:[[414,126,184,128]],
      sg:RC(0,250,420,11)+RC(0,265,420,13)+RC(0,286,420,10)+'<text x="6" y="259" class="lb pl-ml">eksternal oblik</text><text x="6" y="275" class="lb pl-ml">internal oblik</text><text x="6" y="294" class="lb pl-ml">transversus abdominis</text>',
      sl:['M176 282 C190 277 226 277 236 282 C226 287 190 287 176 282Z','M170 282 C200 274 300 274 340 282 C300 290 200 290 170 282Z','M200 282 C260 277 370 277 410 282 C370 287 260 287 200 282Z'],so:[180,282],sdot:[[262,282,1]],snd:[[414,246,184,281]],
      fc:'Üstte yan görünüm (internal oblik kaldırılmış, transversus abdominis yüzeyi), altta aynı hizada kesit. Kranial üstte, anterior sağda. Orta aksiller hatta verilen LA kasın içine değil, internal oblik ile transversus abdominis fasyaları arasına ince bir tabaka olarak yayılır; kesitte iğ şeklinde görünür. Yayılım çoğunlukla öne doğrudur, arkaya az gider. Önce T11, sonra T10 ve T12 tutulur; L1 değişkendir, T9 genellikle dışında kalır. Duyusal etki dermatomal değildir, yan karın duvarında bir alan şeklindedir ve orta hattı geçmez. Şematik çizimdir. Büyütmek için çizime dokunun.',
      src:[['Carney 2011',D+'10.1111/j.1365-2044.2011.06855.x'],['Rozen 2008',D+'10.1002/ca.20621'],['Milan 2011','https://pubmed.ncbi.nlm.nih.gov/21849936/'],['Støving 2015',D+'10.1097/AAP.0000000000000252']]};
    C.esp={t:'ESP',
      top:LN(60,2,60,240,'pl-mx')+T(64,12,'orta hat')+[24,58,92,126,160,194,228].map(function(y){return RC(80,y-16,56,9,'pl-bn')}).join('')+T(140,15,'transvers çıkıntı'),
      nv:['T2','T3','T4','T5','T6','T7','T8'].map(function(l,i){return [l,H(38,300,24+34*i,20),24,24+34*i,[3,2,2,1,2,2,3][i]]}),
      la:[B(110,118,30,40,18,26),B(112,122,42,100,86,88),B(112,124,48,190,118,114)],o:[110,118],nd:[[124,2,110,114]],
      sg:RC(46,248,16,50,'pl-bn')+RC(62,248,358,8)+RC(66,258,264,8)+RC(66,268,134,16)+RC(66,286,84,8,'pl-bn')+RC(150,288,270,7,'pl-bn')+T(346,255,'trapezius')+T(232,265,'romboid majör')+T(206,280,'erektör spina')+T(330,296,'kosta'),
      sl:[L(86,146,285,3),L(70,196,285,4),L(68,300,286,4)],so:[112,285],sdot:[[136,285,1]],snd:[[170,246,114,283]],
      fc:'Arkadan görünüm, kranial üstte, orta hat solda; altta T5 düzeyinde kesit. LA erektör spina ile transvers çıkıntı arasında yassı bir tabaka olarak kraniokaudal yönde yayılır. En olası yayılım erektör spina planı boyuncadır; önce T5, sonra T3–T7 dorsal dalları tutulur. Daha az olası olarak T2 ve T8’e, paravertebral ve interkostal aralıklara ve epidural aralığa yayılır; ön ve yan göğüs duvarı analjezisi bu yayılıma bağlıdır.',
      src:[['Ivanusic 2018',D+'10.1097/AAP.0000000000000789'],['Schwartzmann 2020',D+'10.1007/s12630-020-01613-8']]};
    var QLTOP=FLK+RC(40,20,56,206,'pl-mt')+T(60,40,'QL'),QLFC='Yandan görünüm, kranial üstte, anterior sağda; altta L2 düzeyinde kesit (ES: erektör spina, QL: kuadratus lumborum). ';
    C.ql1={t:'QL1',top:QLTOP,nv:fl([0,3,2,1,2]),la:[B(100,150,14,40,20,22),B(100,152,26,130,50,60),B(100,148,40,220,108,80)],o:[100,150],nd:[[340,200,104,152]],
      sg:QLS,sl:[L(138,190,271,3),L(132,250,271,4),L(124,330,271,4)],so:[140,271],snd:[[330,246,144,268]],
      fc:QLFC+'QL1’de LA kuadratus lumborumun lateral kenarına, transversus abdominis aponevrozu boyunca verilir ve ince tabaka olarak anteriora, TAP planının posterior kısmına yayılır. En olası yayılım T12 ve L1 sinirlerinedir. Daha az olası olarak T10–T11’e ve paravertebral aralığa yayılır.',
      src:[['Elsharkawy 2019',D+'10.1097/ALN.0000000000002524'],['Carney 2011',D+'10.1111/j.1365-2044.2011.06855.x']]};
    C.ql2={t:'QL2',top:QLTOP+LN(40,24,40,228,'pl-fs pl-dsh')+T(4,240,'QL arka yüzü / TLF'),nv:fl([0,3,2,1,2]),la:[BD([42,132,43,157,42,182],6,5),BD([42,90,43,156,42,222],8,6),BD([42,56,44,150,42,230],10,7)],o:[43,157],nd:[[340,210,46,158]],
      sg:QLS,sl:[V(73,261,275,1.8),V(73,257,279,2.4),V(73,254,283,3)],so:[73,268],snd:[[330,246,76,266]],
      fc:QLFC+'QL2’de LA kuadratus lumborumun posterior yüzü ile erektör spina arasına, torakolomber fasyanın orta tabakası boyunca verilir ve bu plan boyunca QL’nin posterior yüzünde dar bir şerit halinde kalır. En olası yayılım T12 ve L1 sinirlerinedir. Daha az olası olarak T10–T11’e, TAP planına ve paravertebral aralığa yayılır.',
      src:[['Balocco 2021',D+'10.1136/rapm-2020-101554'],['Carline 2016',D+'10.1093/bja/aew224'],['Elsharkawy 2019',D+'10.1097/ALN.0000000000002524']]};
    C.ql3={t:'QL3',top:QLTOP+LN(100,30,100,232,'pl-fs pl-dsh')+T(104,236,'QL–psoas planı'),nv:fl([3,2,2,1,1]),la:[BD([100,206,101,180,100,146],7,9),BD([100,228,102,150,98,62],9,13),BD([100,234,104,130,96,4],11,20)],o:[100,180],nd:[[0,198,98,182]],
      sg:QLS,sl:[L(90,130,282,2.5),L(76,140,282,3.5),L(60,150,283,4)],so:[100,282],snd:[[10,246,100,280]],
      fc:QLFC+'QL3’te (transmüsküler; transvers probla “shamrock” görüntüsü) LA kuadratus lumborum ile psoas majör arasındaki fasya planına verilir ve bu plan boyunca QL’nin ön yüzünde kraniokaudal ince bir tabaka olarak yayılır. En olası yayılım T12 ve L1 sinirlerinedir (subkostal, iliohipogastrik, ilioinguinal). Daha az olası olarak LA lomber paravertebral alana ve lomber pleksusun üst dallarına, arkuat ligamanların posteriorundan torasik paravertebral aralığa (T10–T11) ve lateralde transversalis fasya boyunca yayılır.',
      src:[['Dam 2017',D+'10.1213/ANE.0000000000001922'],['Sondekoppam 2018',D+'10.1007/s12630-017-1021-y'],['Adhikary 2017',D+'10.1111/anae.13647']]};
    var PFC='Önden görünüm, kranial üstte, lateral (aksilla) sağda; altta 3. kosta düzeyinde kesit (LPS ve MPS: lateral ve medial pektoral sinir). ';
    C.pecs1={t:'PECS I',top:PEC,nv:PECN([1,2,0,0,0,0,0]),la:[B(226,98,26,32,22,24),B(236,104,50,60,50,66),B(240,104,80,58,84,100)],o:[226,98],nd:[[300,0,228,94]],
      sg:PECS,sl:[L(200,260,262,3),L(160,300,262,4),L(140,330,262,4)],so:[226,262],sdot:[[214,262,1]],snd:[[300,246,228,261]],
      fc:PFC+'PECS I’de LA pektoralis majör ile minör arasındaki fasyal plana verilir; önce lateral pektoral sinir, sonra medial pektoral sinir tutulur. Lateral göğüs duvarındaki interkostal dallara ulaşmaz.',
      src:[['Blanco 2011',D+'10.1111/j.1365-2044.2011.06838.x']]};
    C.pecs2={t:'PECS II',top:PEC,nv:PECN([1,1,3,2,2,2,3]),la:[B(226,98,30,66,26,62),[B(340,160,44,60,40,50),340,160],[B(336,160,60,84,78,84),340,160]],o:[226,98],nd:[[300,0,228,94],[420,200,344,162]],
      sg:PECS,sl:[L(170,300,262,3.5),[L(300,380,275,3.5),340,275],[L(270,410,275,4.5),340,275]],so:[226,262],sdot:[[214,262,1],[350,275,2]],snd:[[300,246,228,261],[420,252,344,274]],
      fc:PFC+'PECS II’de ilk enjeksiyon PECS I ile aynıdır; ikincisi pektoralis minör ile serratus anterior arasına yapılır. Buradan LA lateral kutanöz dallara yayılır: önce T3–T5, değişken olarak T2 (interkostobrakiyal) ve T6. Ön göğüs orta hattı tutulmaz.',
      src:[['Blanco 2012',D+'10.1016/j.redar.2012.07.003'],['Blanco 2011',D+'10.1111/j.1365-2044.2011.06838.x']]};
    C.sap={t:'Serratus anterior planı',top:LN(210,2,210,236,'pl-mx')+T(214,238,'Orta aksiller hat')+'<path d="M130 240 C110 170 80 100 40 40" class="pl-fs"/>'+T(52,238,'latissimus dorsi'),
      nv:['T2','T3','T4','T5','T6','T7','T8','T9'].map(function(l,i){return [l,H(38,404,20+30*i,10),24,20+30*i,[3,2,2,1,2,2,3,3][i]]}),
      la:[B(210,114,26,30,26,26),B(210,116,50,60,64,62),B(210,120,80,110,118,116)],o:[210,114],nd:[[236,0,212,110]],
      sg:RC(0,250,200,10)+RC(40,262,380,10)+RC(0,280,420,9,'pl-bn')+T(8,258,'latissimus dorsi')+T(250,270,'serratus anterior')+T(8,288,'kosta'),
      sl:[L(180,240,261,3),L(150,280,261,4),L(90,350,261,4.5)],so:[210,261],sdot:[[226,261,1]],snd:[[250,246,212,260]],
      fc:'Yandan görünüm, kranial üstte, anterior sağda; altta 5. kosta düzeyinde kesit. Yüzeyel serratus anterior plan bloğunda LA latissimus dorsi ile serratus anterior arasında ince tabaka olarak kraniokaudal yönde yayılır ve lateral kutanöz dalları tutar: önce T5, sonra T3–T7; T2 ve T8–T9 değişkendir. Ön ve arka orta hat korunur.',
      src:[['Blanco 2013',D+'10.1111/anae.12344']]};
    C.rsb={t:'Rektus kılıfı',top:LN(50,0,50,240)+T(56,12,'linea alba')+'<path d="M300 0 C306 80 306 160 296 240" class="pl-mx"/>'+T(308,236,'linea semilunaris')+'<circle cx="50" cy="152" r="6" class="pl-um"/>'+T(60,168,'göbek'),
      nv:['T7','T8','T9','T10','T11','T12'].map(function(l,i){return [l,H(386,64,16+36*i,30),400,16+36*i,[3,3,3,1,2,2][i]]}),
      la:[B(180,140,36,40,20,22),B(178,150,120,118,36,86),B(178,140,122,120,130,96)],o:[180,140],nd:[[380,150,184,140]],
      sg:LN(56,250,300,250)+RC(56,252,244,24)+LN(56,280,300,280)+LN(56,248,56,296)+RC(300,252,120,8)+RC(300,262,120,8)+RC(300,272,120,8)+T(110,268,'rectus abdominis')+T(64,294,'posterior rektus kılıfı'),
      sl:[L(150,212,278,2.5),L(66,292,278,3.5),L(60,298,278,4.5)],so:[180,278],sdot:[[200,278,1]],snd:[[330,246,184,276]],
      fc:'Önden görünüm, kranial üstte, orta hat solda; altta göbek düzeyinde kesit. LA rectus abdominis ile posterior rektus kılıfı arasına verilir ve kılıf içinde, linea alba ile linea semilunaris arasında kalarak kraniokaudal yayılır; önce T10, sonra T11–T12. Kadavrada tek enjeksiyonla kaudale yayılım tutarlı, kraniale (T7–T9) yayılım değişkendi; üst karın için ikinci enjeksiyon gerekebilir. Etki orta hatla sınırlıdır, yan karın duvarını kapsamaz.',
      src:[['Rojas 2023',D+'10.7759/cureus.34142'],['Lee 2008',D+'10.1002/ca.20636']]};
    C.ii={t:'İlioinguinal / iliohipogastrik',top:'<circle cx="340" cy="150" r="8" class="pl-bn"/>'+T(352,168,'SİAS')+'<path d="M340 156 C260 190 160 220 70 238" class="pl-fs"/>'+T(110,236,'inguinal ligaman')+'<path d="M340 150 C370 130 400 110 420 104" class="pl-ic"/>',
      nv:[['T12',H(386,40,56,40),400,56,3],['İH',H(386,40,96,56),400,96,1],['İİ',H(386,110,124,92),400,124,1]],
      la:[B(300,128,30,30,24,24),B(296,132,70,50,40,50),B(290,130,110,70,78,80)],o:[300,128],nd:[[150,100,296,128]],
      sg:RC(0,250,420,6)+RC(0,259,420,12)+RC(0,274,420,10)+EL(378,272,30,14,'pl-bn')+T(8,256,'eksternal oblik')+T(8,268,'internal oblik')+T(8,283,'transversus abdominis')+T(366,276,'SİAS'),
      sl:[L(270,334,272.5,3),L(220,344,272.5,4),L(150,346,272.5,4.5)],so:[300,272],sdot:[[290,272,1],[316,272,1]],snd:[[150,246,296,271]],
      fc:'Önden görünüm, kranial üstte, medial solda, SİAS sağda; altta SİAS medialinde kesit (İH: iliohipogastrik, İİ: ilioinguinal sinir). LA SİAS’ın 1–2 cm medialinde internal oblik ile transversus abdominis arasına verilir; iki sinir bu planda yan yana seyrettiği için birlikte tutulur (L1: kasık ve uyluk üst-iç). Hacim arttıkça LA TAP planı boyunca yayılır, T12 değişkendir; genitofemoral sinir tutulmaz.',
      src:[['Rozen 2008',D+'10.1002/ca.20621'],['Lee 2008',D+'10.1002/ca.20636']]};
    C.fib={t:'Fasya iliaka (infrainguinal)',top:'<circle cx="30" cy="30" r="7" class="pl-bn"/>'+T(40,22,'SİAS')+'<path d="M30 30 Q200 48 400 84" class="pl-fs"/>'+T(150,58,'inguinal ligaman')+'<path d="M300 70 C302 130 306 190 310 240" class="pl-ar"/><path d="M332 74 C334 130 338 190 342 240" class="pl-vn"/>'+T(290,100,'FA')+T(346,110,'FV'),
      nv:[['Fem','M262 60 C262 120 266 180 270 226',270,226,1],['LFKS','M64 46 C70 110 80 170 90 226',90,226,2],['Obt','M392 96 C394 150 396 190 398 226',398,226,0,1]],
      la:[B(160,130,30,110,28,40),B(160,126,100,130,70,90),B(170,110,120,170,96,110)],o:[160,130],nd:[[0,150,156,130]],
      sg:LN(0,250,420,250)+RC(30,268,262,24)+LN(0,266,300,266)+'<circle cx="302" cy="258" r="7" class="pl-arc"/><circle cx="330" cy="261" r="8" class="pl-vnc"/>'+T(8,249,'fasya lata')+T(8,262,'fasya iliaka')+T(120,284,'iliopsoas'),
      sl:[L(130,232,267.5,2.5),L(70,282,267.5,3.5),L(56,296,267.5,4)],so:[160,267],sdot:[[264,268,1],[84,268,2]],snd:[[20,246,156,266]],
      fc:'Önden görünüm, kranial üstte, lateral solda; altta inguinal kıvrım düzeyinde kesit (Fem: femoral sinir, LFKS: lateral femoral kutanöz sinir, Obt: obturator sinir, FA ve FV: femoral arter ve ven). LA lateral üçte birde fasya iliakanın altına, iliopsoas üzerine verilir ve bu plan boyunca mediale (femoral sinir) ve laterale (LFKS) yayılır. Femoral sinir tutarlı, LFKS çoğunlukla tutulur; obturator sinire yayılım nadirdir, üç sinirin birlikte bloğu yaklaşık %30’dur.',
      src:[['Vermeylen 2019',D+'10.1136/rapm-2018-100092']]};
    C.tfpb={t:'Transversalis fasya planı',top:FLK+LN(96,24,96,226,'pl-fs pl-dsh')+T(14,118,'QL lateral kenarı'),nv:fl([0,0,3,2,1]),la:[BD([112,220,113,200,112,182],8,7),BD([110,226,112,190,108,144],11,9),BD([108,230,112,170,104,100],13,10)],o:[112,204],nd:[[340,214,114,204]],
      sg:RC(0,250,420,8)+RC(0,260,420,10)+RC(0,272,420,10)+LN(0,285,420,285)+T(300,257,'eksternal oblik')+T(300,268,'internal oblik')+T(300,280,'transversus abdominis')+T(8,296,'transversalis fasya'),
      sl:[L(84,140,283.5,2.5),L(64,184,283.5,3.5),L(44,236,283.5,4)],so:[112,283],snd:[[330,246,116,282]],
      fc:'Yandan görünüm, kranial üstte, anterior sağda; altta iliak kristanın üstünde kesit. LA transversus abdominisin arka ucunda, TA ile transversalis fasya arasına verilir. Transversalis fasya QL’nin lateral kenarında TA kılıfından ayrılıp QL’nin önünden devam eder; T12 ve L1 sinirleri bu dar üçgende seyreder. LA bu fasya boyunca arkaya ve kraniokaudal yönde ince tabaka halinde yayılır: önce L1 (iliohipogastrik ve ilioinguinal), sonra T12 tutulur; T11 değişkendir. Etki alt karın ve kasıkla sınırlıdır.',
      src:[['Hebbard 2009',D+'10.1007/s12630-009-9110-1'],['Vasques 2019',D+'10.23736/S0375-9393.18.12479-5']]};
    C.eoi={t:'EOI',top:BL('M20 200 Q200 150 420 110')+T(24,190,'Kosta kenarı')+'<line x1="330" y1="0" x2="330" y2="240" class="pl-mx"/>'+T(250,238,'ön aksiller hat'),
      nv:['T6','T7','T8','T9','T10','T11'].map(function(l,i){return [l,H(386,70,20+38*i,34),400,20+38*i,[1,1,2,2,3,0][i]]}),
      la:[B(260,34,30,40,24,40),B(256,60,60,70,40,96),B(256,70,90,100,56,150)],o:[260,34],nd:[[290,0,262,30]],
      sg:RC(0,252,420,10)+RC(0,266,420,7)+RC(0,275,420,10,'pl-bn')+T(8,260,'eksternal oblik')+T(8,272,'interkostal kaslar')+T(8,283,'kosta'),
      sl:[L(230,300,264,2.5),L(190,330,264,3.5),L(150,370,264,4)],so:[260,264],snd:[[330,246,262,263]],
      fc:'Önden görünüm, kranial üstte, lateral sağda; altta 6. kosta düzeyinde kesit. LA 6. kosta üzerinde, eksternal oblik kas ile interkostal kaslar arasına verilir ve eksternal oblik kasın derininde kaudale doğru yayılır. En olası yayılım T6–T9 lateral kutanöz dallarınadır. Daha az olası olarak T10’a ve orta hattaki anterior kutanöz dallara yayılır.',
      src:[['Elsharkawy 2021',D+'10.1093/pm/pnab296']]};
    C.rib={t:'Romboid interkostal (RIB)',top:LN(40,2,40,240,'pl-mx')+'<path d="M188 14 C182 80 176 150 170 214 L330 150 L340 20 Z" class="pl-bn" opacity=".6"/>'+T(260,90,'skapula'),
      nv:['T3','T4','T5','T6','T7','T8','T9'].map(function(l,i){return [l,H(50,404,20+32*i,24),24,20+32*i,[3,2,1,1,2,3,3][i]]}),
      la:[B(168,100,26,40,24,26),B(170,104,40,110,64,64),B(172,112,46,200,104,110)],o:[168,100],nd:[[150,0,166,98]],
      sg:RC(26,248,14,50,'pl-bn')+RC(40,249,380,8)+RC(40,259,150,10)+RC(200,260,190,9,'pl-bn')+RC(40,271,380,6)+RC(40,278,380,9,'pl-bn')+T(300,256,'trapezius')+T(48,267,'romboid majör')+T(270,267,'skapula')+T(300,286,'kosta'),
      sl:[L(130,214,270,2.5),L(90,280,270,3.5),L(60,380,270,4)],so:[168,270],snd:[[120,246,166,269]],
      fc:'Arkadan görünüm, kranial üstte, orta hat solda; altta T5–T6 düzeyinde kesit. LA skapulanın medial kenarında romboid majör ile interkostal kaslar arasına verilir; bu plan boyunca kraniokaudal ve skapulanın altından laterale yayılır. Önce T5–T6, sonra T4 ve T7; T3 ve T8–T9 değişkendir. Gönüllü duyu haritası yoktur; kanıt olgu serilerine dayanır.',
      src:[['Elsharkawy 2016',D+'10.1111/anae.13498']]};
    C.mtapa={t:'M-TAPA',top:BL('M40 40 Q220 60 400 170')+T(44,30,'kosta kıkırdağı'),
      nv:['T7','T8','T9','T10','T11'].map(function(l,i){return [l,H(386,70,20+42*i,50),400,20+42*i,[0,3,2,1,2][i]]}),
      la:[[BD([330.2, 143.7, 360.0, 159.1, 389.9, 176.9],9,9),356,160],[BD([248.8, 109.5, 324.4, 139.8, 400.0, 186.0],14,30),356,160],[BD([169.6, 84.1, 284.8, 117.6, 400.0, 188.0],16,34),356,160]],o:[356,160],nd:[[420,214,358,162]],
      sg:RC(0,254,420,12,'pl-bn')+RC(0,270,420,12)+T(8,263,'kosta kıkırdağı')+T(8,279,'transversus abdominis'),
      sl:[L(310,370,268,2.5),L(240,400,268,3.5),L(160,418,268,4)],so:[340,268],snd:[[418,292,344,268]],
      fc:'Önden görünüm, kranial üstte, lateral sağda; altta 10. kosta kıkırdağı düzeyinde kesit. LA kosta kıkırdağının alt yüzü (perikondriyum) ile transversus abdominis arasına verilir ve bu plan boyunca kosta kenarını izleyerek medial ve laterale, oradan TAP planına doğru ince tabaka halinde yayılır. Önce T10, sonra T9 ve T11; T8 değişkendir (kadavrada yaklaşık dörtte bir), T7’ye ulaşmaz. Kadavrada göğüs kafesi içindeki interkostal aralığa yayılım görülmedi.',
      src:[['Sawada 2023',D+'10.1136/rapm-2022-104275'],['Tanaka 2022',D+'10.1186/s12871-022-01652-2'],['Tanaka 2024',D+'10.1186/s12871-024-02878-y']]};
    C.ostap={t:'OSTAP',top:BL('M40 12 Q200 40 404 160')+T(46,32,'kosta kenarı')+LN(40,0,40,240,'pl-mx')+T(46,236,'linea alba')+'<path d="M150 50 C156 120 156 180 148 240" class="pl-mx"/>'+T(156,236,'linea semilunaris')+T(46,14,'ksifoid'),
      nv:[['T7',90,45],['T8',130,57],['T9',170,72],['T10',230,98],['T11',280,122],['T12',370,174]].map(function(n,i){var x0=i===5?n[1]+35:n[1]+45;return [n[0],H(x0,n[1]-45,n[2]-30,70),x0,n[2]-30,[1,1,1,2,2,3][i]]}),
      la:[[BD([52,34,121.7,51.8,190.1,80.1],7,9),72,40],[BD([52,34,180.5,66.8,305,135.4],10,16),72,40],[BD([52,34,232,80,404,196],12,22),72,40]],o:[72,40],nd:[[8,16,70,40]],
      sg:RC(0,250,420,11)+RC(0,267,420,9)+T(8,259,'rektus abdominis (lateralde internal oblik)')+T(8,276,'transversus abdominis'),
      sl:[L(300,380,264,2.5),L(200,400,264,3.5),L(40,412,264,4)],so:[380,264],snd:[[418,252,382,263]],
      fc:'Önden görünüm, kranial üstte, medial (ksifoid ve linea alba) solda; altta kosta kenarına paralel oblik kesit. İğne ksifoidin yanından girer; LA rektus abdominis ile transversus abdominis arasına verilir ve hidrodiseksiyonla kosta kenarı boyunca kaudolaterale, lateralde internal oblik ile transversus abdominis arasındaki plana yayılır. Duyusal tutulum çoğunlukla T7–T11 dermatomlarındadır; enjeksiyon hattı laterale uzatıldıkça T12–L1 değişken olarak tutulabilir.',
      src:[['Hebbard 2008',D+'10.1213/ane.0b013e318161a88f'],['Hebbard 2010',D+'10.1097/AAP.0b013e3181e66702'],['Bilge 2023',D+'10.1186/s12871-023-02106-z']]};
    C.tlip={t:'TLIP',top:LN(50,2,50,240,'pl-mx')+T(54,12,'orta hat')+[40,90,140,190].map(function(y){return RC(42,y-24,16,12,'pl-bn')}).join('')+LN(150,0,150,226,'pl-fs pl-dsh')+T(64,236,'multifidus')+T(160,236,'longissimus'),
      nv:['L1','L2','L3','L4'].map(function(l,i){return [l,H(64,330,40+50*i,40),24,40+50*i,[3,2,1,2][i]]}),
      la:[B(150,140,26,30,30,30),B(150,128,40,50,76,74),B(150,120,60,70,110,90)],o:[150,140],nd:[[330,150,154,140]],
      sg:RC(40,248,18,50,'pl-bn')+RC(58,252,92,34)+RC(152,252,98,30)+RC(252,254,88,26)+RC(120,290,140,7,'pl-bn')+T(64,268,'multifidus')+T(160,268,'longissimus')+T(258,268,'iliocostalis'),
      sl:[V(151,262,282,3),V(151,256,286,4),V(151,252,289,5.5)],so:[151,272],snd:[[330,246,155,270]],
      fc:'Arkadan görünüm, kranial üstte, orta hat solda; altta L3 düzeyinde kesit. LA multifidus ile longissimus arasındaki fasyal plana verilir ve bu plan boyunca kraniale (yaklaşık 6,5 cm) kaudale göre (yaklaşık 3,9 cm) daha çok yayılır. En olası yayılım L3, ardından L2 ve L4 dorsal dallarınadır. Daha az olası olarak L1’e yayılır. Etki sırt bölgesiyle sınırlıdır.',
      src:[['Hand 2015',D+'10.1007/s12630-015-0431-y']]};
    C.rifpb={t:'RIFPB',top:LN(40,0,40,240,'pl-mx')+'<path class="pl-bn" d="M24 0 L56 0 L54 96 L40 124 L26 96Z"/>'+T(60,20,'sternum')+T(46,140,'ksifoid')+'<path class="pl-cm" d="M56 100 Q200 140 400 228"/>'+T(250,200,'Kosta kenarı'),
      nv:['T6','T7','T8','T9'].map(function(l,i){return [l,H(386,70,40+40*i,10),400,40+40*i,[2,1,1,2][i]]}),
      la:[BD([78,68,79,110,78,152],8,7),BD([77,30,80,110,82,190],9,8),BD([76,24,82,110,90,200],12,9)],o:[79,110],nd:[[300,0,81,108]],
      sg:RC(0,250,34,46,'pl-bn')+RC(40,250,380,12)+RC(40,266,380,10,'pl-bn')+RC(40,280,380,8)+T(150,259,'rectus abdominis')+T(150,275,'kosta kıkırdağı')+T(150,293,'transversus thoracis / abdominis')+T(4,296,'sternum'),
      sl:[L(60,120,264,1.6),L(50,150,264,2),L(46,180,264,2.4)],so:[80,264],snd:[[300,246,84,263]],
      fc:'Önden görünüm, kranial üstte, orta hat solda; altta ksifoid düzeyinde kesit. LA ksifoidin lateralinde rectus abdominis ile 6.–7. kosta kıkırdakları arasındaki fasyal plana verilir ve bu plan boyunca rektusun arka yüzünde kraniokaudal ince bir tabaka olarak yayılır. Önce T7 ve T8, sonra T6 ve T9 ön ve yan kutanöz dalları tutulur. Alt sternum, dren yerleri ve üst karın orta hattı için tarif edilmiştir; kanıt kadavra çalışması, olgu serileri ve küçük RKÇ’lerle sınırlıdır.',
      src:[['Tulgar 2023',D+'10.1016/j.jclinane.2023.111163'],['Çiftçi 2024',D+'10.1213/XAA.0000000000001794'],['Danışan 2026',D+'10.1007/s00464-026-12787-5']]};
    C.spsip={t:'SPSIP',top:LN(40,2,40,240,'pl-mx')+'<path d="M188 14 C182 80 176 150 170 214 L330 150 L340 20 Z" class="pl-bn" opacity=".6"/>'+T(260,90,'skapula'),
      nv:['T2','T3','T4','T5','T6','T7'].map(function(l,i){return [l,H(50,404,20+32*i,24),24,20+32*i,[2,1,2,3,3,3][i]]}),
      la:[B(168,52,24,34,16,18),B(170,54,36,100,48,46),B(172,74,42,180,66,124)],o:[168,52],nd:[[150,0,166,50]],
      sg:RC(26,248,14,50,'pl-bn')+RC(40,249,380,8)+RC(40,259,180,9)+RC(200,260,190,9,'pl-bn')+RC(40,271,380,6)+RC(40,278,380,9,'pl-bn')+T(300,256,'trapezius')+T(48,267,'serratus posterior superior')+T(290,267,'skapula')+T(300,286,'kosta'),
      sl:[L(130,210,270,2.5),L(90,280,270,3.5),L(60,380,270,4)],so:[168,270],snd:[[120,246,166,269]],
      fc:'Arkadan görünüm, kranial üstte, orta hat solda; altta T2–T3 düzeyinde kesit. LA skapulanın üst medialinde serratus posterior superior ile kosta arasına verilir; önce T3, sonra T2 ve T4, değişken olarak T5–T7. Kadavrada servikal köklere ve aşağı torasik düzeylere değişken yayılım bildirilmiştir; kanıt sınırlıdır.',
      src:[['Tulgar 2023',D+'10.7759/cureus.34582']]};
    /* Sinir ve pleksus blokları (pn:1): üstte kısa eksen kesit (yüzey üstte), altta sinir ya da arter boyunca uzun eksen.
       Sinir kesitte noktadır (yol tek nokta); LA sinirin altına çizilir, sinir halkası "doughnut" görünümü verir. Damarlar ov ile LA'nın üstüne çizilir. Kurallar: docs/YAYILIM-KURALLARI.md */
    var PN=function(l,x,y,s,d){return [l,'M'+x+' '+y+' C'+x+' '+y+' '+x+' '+y+' '+x+' '+y,x,y,s,d]},
    SM=function(x,y,s){return '<text x="'+x+'" y="'+y+'" class="lb pl-ml">'+s+'</text>'},
    AR=function(x,y,r,l){return EL(x,y,r,r,'pl-arc')+(l?'<text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" class="lb" fill="#fff">'+l+'</text>':'')},
    VN=function(x,y,rx,ry,l){return EL(x,y,rx,ry,'pl-vnc')+(l?'<text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" class="lb" fill="#fff">'+l+'</text>':'')},
    SP=function(a,b,n,col,bb){return RC(0,248,420,16)+SM(6,259,a)+'<line x1="0" y1="272" x2="420" y2="272" stroke="'+(col||'#F1C40F')+'" stroke-width="4"/>'+RC(0,283,420,15,bb)+SM(6,294,b)+SM(300,268,n)},
    LS=function(a){return a.map(function(r){return L(r[0],r[1],272,r[2])})};
    C.isb={pn:1,t:'ISB',
      top:EL(150,26,150,18)+SM(14,30,'sternocleidomastoid')+EL(118,140,34,56)+SM(70,212,'skalenus anterior')+EL(310,140,62,74)+SM(268,228,'skalenus medius'),
      ov:AR(36,172,22,'KA')+VN(54,112,22,14,'V'),
      nv:[PN('C5',210,80,1),PN('C6',210,118,1),PN('C7',212,158,2),PN('C8',214,196,3,1),PN('FS',128,62,2)],
      la:[B(212,99,24,24,36,36),B(175,100,80,60,56,76),B(185,120,92,66,82,102)],o:[212,99],nd:[[420,24,224,99]],
      sg:SP('skalenus anterior','skalenus medius','C5–C6 kökleri'),sl:LS([[160,250,4],[100,330,6],[40,400,7]]),so:[205,272],snd:[[420,246,214,271]],
      fc:'Kısa eksen kesit, C6 düzeyi; medial solda, yüzey üstte; altta kökler boyunca uzun eksen. İğne lateralden skalenus medius kasını geçer, uç C5 ile C6 arasında, ortak kılıfın içindedir. LA kökleri halka gibi sarar: önce C5 ve C6, tam hacimde C7 ve skalenus anterior kasının önüne taşarak frenik sinir; C8 çoğu kez korunur. Frenik tutulumu hacme bağlıdır: ultrason eşliğinde 10 mL ile hemidiyafram parezisi belirgin azalır.',
      src:[['Renes 2009',D+'10.1097/AAP.0b013e3181b49256']]};
    C.scp={t:'Servikal pleksus',top:'<path d="M300 0 L356 0 L164 238 L104 238 Z" class="pl-mu"/>'+T(246,40,'sternokleidomastoid')+RC(40,228,340,10,'pl-bn')+T(300,224,'klavikula')+T(352,14,'mastoid')+'<circle cx="262" cy="118" r="5" class="pl-mx"/>'+T(276,130,'punctum nervosum'),
      nv:[['KOS','M262 118 C292 92 330 56 372 20',372,20,1],['BAS','M262 118 C258 88 248 56 236 22',236,22,1],['TSS','M262 118 C214 116 150 112 74 106',74,106,1],['SKS','M262 118 C286 150 316 180 340 206',340,206,2],['SKS','M262 118 C250 154 232 184 212 208',212,208,2]],
      la:[[BD([244,140,262,118,282,96],8,8),262,118],[BD([222,168,262,118,306,66],11,12),262,118],[BD([200,196,262,118,330,36],14,16),262,118]],o:[262,118],nd:[[420,150,266,120]],
      sg:RC(0,249,420,12)+RC(0,278,420,12)+T(8,258,'sternokleidomastoid (yatırım fasyası içinde)')+T(8,288,'prevertebral fasya / levator skapula ve skalen kaslar'),
      sl:[L(300,380,270,2.5),L(220,400,270,3.5),L(140,412,270,4)],so:[380,270],snd:[[418,258,382,269]],
      fc:'Yandan görünüm (sağ boyun), kranial üstte, anterior solda; altta C4 düzeyinde enine kesit. Süperfisyal servikal pleksusun dalları SKM’nin arka kenarının orta noktasından (punctum nervosum) çıkar. Ara blokta LA SKM’nin derin yüzü ile prevertebral fasya arasındaki plana verilir ve bu planda kraniokaudal yayılır. En olası tutulum küçük oksipital, büyük aurikular ve transvers servikal sinirlerdir (C2–C3); supraklaviküler sinirler (C3–C4) daha az olasıdır ve hacme bağlıdır. Prevertebral fasya kadavrada boya geçirmemiştir; frenik sinir ve derin servikal pleksus çoğunlukla korunur.',
      src:[['Seidel 2015',D+'10.1007/s00101-015-0018-6'],['Kim 2018',D+'10.4097/kja.d.18.00143'],['Opperer 2022',D+'10.1136/rapm-2021-102851']]};
    C.scb={pn:1,t:'SCB',
      top:EL(80,150,28,40)+SM(10,104,'skalenus anterior')+EL(340,150,60,40)+SM(300,206,'skalenus medius')+EL(170,200,130,14,'pl-bn')+T(150,204,'Kosta')+LN(0,226,420,232,'pl-fs')+SM(8,224,'Plevra'),
      ov:AR(150,150,22,'A'),
      nv:[PN('AT',204,160,1),PN('OT',220,130,2),PN('ÜT',238,102,2),PN('SSS',276,80,3),PN('FS',96,100,3)],
      la:[B(186,176,30,34,30,10),B(208,148,44,56,72,38),B(205,124,120,90,96,62)],o:[180,178],nd:[[420,148,180,178]],
      sg:SP('Platisma','Kosta','Pleksus',0,'pl-bn'),sl:LS([[160,240,4],[110,300,6],[60,360,7]]),so:[200,272],snd:[[420,246,206,271]],
      fc:'Kısa eksen kesit, birinci kosta üzerinde; medial solda, yüzey üstte. Pleksus subklavyen arterin lateralinde ve üstünde bir küme olarak görünür. İğne lateralden trunkusların altından ilerler, hiçbir trunkusu delmez; uç arter ile kostanın birleştiği köşe cebinde, alt trunkusun altındadır. LA önce alt trunkusu sarar, tam hacimde orta ve üst trunkusa yayılır; supraskapular ve frenik sinire yayılım hacme bağlıdır ve değişkendir. Köşe cebi yaklaşımında bile ulnar korunması tamamen ortadan kalkmaz.',
      src:[['Diwan 2025',D+'10.4103/jmu.jmu_1_24'],['Jo 2021',D+'10.4097/kja.21028'],['Trivedi 2023',D+'10.4103/ija.ija_45_23']]};
    C.icb={pn:1,t:'ICB',
      top:RC(0,8,420,36)+SM(8,30,'pektoralis majör')+RC(0,52,420,30)+SM(8,72,'pektoralis minör')+EL(210,224,200,14)+SM(8,232,'subscapularis'),
      ov:AR(200,140,20,'A')+VN(262,150,16,16,'V'),
      nv:[PN('LK',166,118,2),PN('PK',200,186,1),PN('MK',232,176,2)],
      la:[B(198,178,26,30,20,18),B(200,150,52,52,50,42),B(200,150,80,80,74,56)],o:[198,178],nd:[[0,30,186,176]],
      sg:SP('pektoralis minör','subscapularis','aksiller arter','#C0392B'),sl:LS([[160,240,4],[110,300,6],[60,360,7]]),so:[200,272],snd:[[30,246,196,271]],
      fc:'Parasagital kesit, korakoidin medialinde; kranial solda, yüzey üstte. Kordlar pektoralis minör altında aksiller arteri çevreler: lateral kord kranialde, posterior kord arterin arkasında, medial kord arter ile ven arasında. İğne ucu arterin arkasına (saat 6) bırakılır; LA arterin arkasında ve iki yanında U şeklinde yayılır. Önce posterior kord, sonra lateral ve medial kord tutulur. Arter arkasındaki U yayılımı başarılı bloğu gösterir; tek enjeksiyon çoğu hastada yeterlidir.',
      src:[['Dingemans 2007',D+'10.1213/01.ane.0000226101.63736.20']]};
    C.ccb={pn:1,t:'CCB',
      top:RC(0,4,420,26)+SM(8,22,'pektoralis majör')+EL(260,52,90,16)+SM(310,40,'Subklavius')+RC(0,204,420,14)+SM(8,214,'serratus anterior')+EL(210,230,170,8,'pl-bn')+LN(176,128,246,124,'pl-fs pl-dsh')+SM(250,122,'septum'),
      ov:AR(286,132,20,'A')+VN(346,142,18,18,'V'),
      nv:[PN('LK',210,104,3),PN('PK',196,148,1),PN('MK',228,154,1)],
      la:[B(211,140,26,26,18,20),B(212,156,46,46,28,26),B(212,140,62,64,52,36)],o:[211,135],nd:[[0,40,211,135]],
      sg:SP('Subklavius','serratus anterior','kordlar'),sl:LS([[160,240,4],[100,290,6],[40,330,7]]),so:[200,272],snd:[[20,246,198,271]],
      fc:'Kısa eksen kesit, klavikula ortasının hemen altında, kostoklavikular aralık; lateral solda, yüzey üstte. Üç kord aksiller arterin lateralinde sıkı bir küme oluşturur: lateral kord yüzeyde, posterior ve medial kord derinde. Çoğu hastada aralarında bir septum vardır. İğne lateralden lateral kord ile posterior kordun arasından geçer, hiçbir korda değmez; uç septumun hemen derininde, üç kordun ortasındadır: önce posterior ve medial kord tutulur; lateral korda geçiş septum nedeniyle değişkendir ve gerekirse ikinci enjeksiyon yapılır. Kadavrada LA kraniale, supraklaviküler pleksusa ve supraskapular sinire ulaştı; frenik sinire ulaşmadı (alt şerit, kranial solda).',
      src:[['Li 2017',D+'10.1097/AAP.0000000000000566'],['Monzó 2021',D+'10.1002/ca.23665'],['Koyyalamudi 2021',D+'10.1136/rapm-2020-101585'],['Lee 2020',D+'10.1097/MD.0000000000022739']]};
    C.axb={pn:1,t:'Aksiller',
      top:EL(90,50,90,36)+SM(14,22,'Biseps')+EL(80,132,58,32)+SM(30,176,'Korakobrakiyal')+EL(300,212,120,24)+SM(330,236,'Triseps')+LN(150,196,300,182,'pl-fs')+SM(150,206,'latissimus dorsi'),
      ov:AR(212,130,16,'A')+VN(250,142,12,12)+VN(188,152,10,10),
      nv:[PN('M',186,104,1),PN('U',244,108,1),PN('R',212,166,2),PN('MKS',80,132,0)],
      la:[B(212,108,40,42,22,26),B(212,132,52,54,46,46),B(214,134,64,64,58,56)],o:[212,104],nd:[[0,0,212,96]],
      sg:SP('Biseps','Triseps','aksiller arter','#C0392B'),sl:LS([[150,250,4],[90,320,6],[40,380,7]]),so:[200,272],snd:[[20,246,196,271]],
      fc:'Kısa eksen kesit, aksillada; lateral solda, yüzey üstte. Median sinir arterin yüzeyinde ve lateralinde, ulnar sinir yüzeyde ve medialde, radial sinir arterin arkasındadır; muskulokutanöz sinir ayrı olarak korakobrakiyal kas içinde seyreder. Perivasküler teknikte LA arterin saat 12 hizasına verilir ve arteri sararak yayılır: önce median ve ulnar, sonra radial sinir tutulur. Muskulokutanöz sinir bu bölmede olmadığı için ayrı enjeksiyon gerekir. Perivasküler tek enjeksiyon, sinir sinir yapılan perinöral tekniğe benzer başarı verir.',
      src:[['Cho 2015',D+'10.3349/ymj.2015.56.3.838']]};
    C.fnb={pn:1,t:'Femoral sinir',
      top:LN(0,40,420,40,'pl-fs')+SM(8,34,'fasya lata')+EL(150,176,140,52)+SM(100,212,'iliopsoas')+'<path class="pl-fs" d="M0 112 Q140 100 262 124"/>'+SM(8,104,'fasya iliaka')+EL(376,184,46,40)+SM(330,234,'Pektineus'),
      ov:AR(290,108,16,'A')+VN(336,118,18,16,'V'),
      nv:[PN('Fem',232,132,1),PN('LFKS',60,118,3),PN('Obt',384,196,0,1)],
      la:[B(228,134,24,26,14,14),B(200,130,80,40,16,18),B(160,128,120,70,20,22)],o:[228,134],nd:[[0,70,210,136]],
      sg:SP('fasya iliaka','iliopsoas','femoral sinir'),sl:LS([[160,240,4],[110,300,5],[60,360,6]]),so:[200,272],snd:[[20,246,198,271]],
      fc:'Kısa eksen kesit, inguinal kıvrım; lateral solda, yüzey üstte. Femoral sinir fasya iliakanın altında, arterin lateralinde iliopsoas üzerindedir; arter ve ven fasya iliakanın üstünde ayrı bir kılıftadır. İğne ucu fasya iliakanın altında sinirin lateralindedir; LA siniri sarar ve fasya iliaka altında laterale yayılır. Lateral femoral kutanöz sinir değişken tutulur. Obturator sinire yayılım nadirdir: radyografide LA lomber pleksusa nadiren ulaşır.',
      src:[['Capdevila 1998',D+'10.1097/00000539-199805000-00025']]};
    C.acb={pn:1,t:'Adduktör kanal',
      top:EL(220,54,100,30)+SM(250,24,'sartorius')+EL(70,160,90,64)+SM(20,226,'vastus medialis')+EL(350,164,80,58)+SM(310,232,'adductor longus'),
      ov:AR(214,128,15,'A')+VN(228,160,13,13,'V'),
      nv:[PN('Saf',188,112,1),PN('VMS',140,150,3)],
      la:[B(200,122,24,28,20,20),B(214,132,40,42,40,46),B(196,128,70,50,50,52)],o:[200,122],nd:[[0,50,194,134]],
      sg:SP('sartorius','adductor longus','safen sinir'),sl:LS([[150,260,4],[80,360,6],[40,420,7]]),so:[200,272],snd:[[20,246,198,271]],
      fc:'Kısa eksen kesit, uyluk ortası; lateral solda, yüzey üstte. Adduktör kanalın tavanı sartorius ve vastoadduktör membrandır; kanalda femoral arter, ven ve safen sinir bulunur. İğne ucu arterin lateralinde, safen sinirin yanındadır; LA kanalı doldurur ve arteri sarar. Önce safen sinir tutulur; vastus medialis sinirine yayılım değişkendir. Kadavrada boya kanal boyunca proksimalde femoral üçgene, distalde popliteal fossaya ulaştı (alt şerit, distal sağda).',
      src:[['Andersen 2015',D+'10.1111/aas.12451'],['Goffin 2016',D+'10.1213/ANE.0000000000001441']]};
    C.pop={pn:1,t:'Popliteal siyatik',
      top:EL(90,90,80,50)+SM(20,156,'biceps femoris')+EL(340,90,80,50)+SM(300,156,'semimembranosus')+EL(206,116,58,34,'pl-fs')+SM(150,166,'paranöral kılıf'),
      ov:VN(226,190,12,12,'V')+AR(244,214,13,'A'),
      nv:[PN('OPS',182,114,1),PN('TS',232,118,1)],
      la:[B(207,116,46,48,26,26),B(207,116,54,56,32,32),B(207,118,68,70,42,40)],o:[207,116],nd:[[110,0,205,108]],
      sg:SP('biceps femoris','popliteal damarlar','siyatik sinir'),sl:LS([[150,240,4],[60,250,6],[10,270,7]]),so:[200,272],snd:[[300,246,212,271]],
      fc:'Kısa eksen kesit, siyatik sinirin ayrıldığı düzeyde, popliteal fossanın üstünde; lateral solda, yüzey üstte. Tibial ve kommon peroneal sinir ortak bir paranöral kılıf içindedir. İğne ucu iki sinirin arasında, kılıfın altındadır (subparanöral). LA her iki siniri sarar ve kılıf içinde ağırlıkla proksimale, siyatik gövdenin içine doğru ilerler (alt şerit, proksimal solda). Bu enjeksiyon MR’da nadiren intrafasiküler bulundu.',
      src:[['Karmakar 2021',D+'10.1136/rapm-2020-101709'],['Büttner 2019',D+'10.1515/med-2019-0034']]};
    C.sci={pn:1,t:'Subgluteal siyatik',
      top:EL(210,46,220,38)+SM(150,22,'Gluteus maksimus')+EL(40,170,50,40,'pl-bn')+SM(4,226,'Trokanter majör')+EL(380,170,50,40,'pl-bn')+SM(300,226,'Tuber iskiadikum')+EL(210,172,120,20)+SM(160,206,'Kuadratus femoris')+LN(60,100,360,100,'pl-fs pl-dsh')+SM(260,96,'derin fasya'),
      nv:[PN('SS',212,130,1),PN('PFKS',186,88,3)],
      la:[B(212,130,26,30,18,18),B(212,132,60,60,26,24),B(206,118,76,70,40,34)],o:[212,130],nd:[[0,60,196,130]],
      sg:SP('Gluteus maksimus','Kuadratus femoris','siyatik sinir'),sl:LS([[160,240,4],[100,300,6],[50,350,7]]),so:[200,272],snd:[[20,246,198,271]],
      fc:'Kısa eksen kesit, gluteal kıvrımın hemen üstü; lateral solda, yüzey üstte. Siyatik sinir gluteus maksimus altında, trokanter majör ile tuber iskiadikum arasında, kuadratus femoris üzerindedir. İğne ucu sinirin lateraline, subgluteal aralığa bırakılır; LA bu aralıkta siniri sarar ve mediolateral yayılır. Arka femoral kutanöz sinir derin fasyanın üstünde kaldığı için tutulumu değişkendir (yaklaşık üçte iki); gerekirse ayrı enjeksiyon yapılır.',
      src:[['Johnson 2018',D+'10.1002/jum.14429'],['Ota 2009',D+'10.1213/ane.0b013e31818fc252']]};
    C.ankle={pn:1,t:'Ayak bileği: tibial sinir',
      top:EL(56,150,56,60,'pl-bn')+SM(14,226,'Medial malleol')+'<path class="pl-fs" d="M100 46 Q250 34 410 64"/>'+SM(300,46,'Retinakulum')+EL(140,112,20,16,'pl-mt')+SM(128,140,'TP')+EL(186,120,16,13,'pl-mt')+SM(174,146,'FDL')+EL(330,160,32,24,'pl-mt')+SM(318,196,'FHL'),
      ov:AR(240,110,9)+VN(226,102,6,6)+VN(254,104,6,6),
      nv:[PN('TS',278,120,1)],
      la:[B(278,120,26,26,22,22),B(270,122,50,40,32,30),B(266,124,70,56,44,40)],o:[278,120],nd:[[420,60,292,122]],
      sg:SP('Retinakulum','FHL','tibial sinir'),sl:LS([[160,240,4],[110,290,5],[70,330,6]]),so:[200,272],snd:[[400,246,206,271]],
      fc:'Kısa eksen kesit, medial malleolün arkasında; anterior solda, yüzey üstte. Tibial sinir fleksör retinakulum altında, posterior tibial arter ve venlerin arkasında, FDL ile FHL tendonları arasındadır. İğne ucu sinirin arkasındadır; LA siniri halka gibi sarar ve nörovasküler demet boyunca proksimale ve distale yayılır. Dalların ayrılma düzeyi kişiden kişiye değişir; bu nedenle enjeksiyon malleolün biraz üstünde de yapılabilir.',
      src:[['Delbos 2019',D+'10.1016/j.bpa.2019.05.002']]};
    var P={};Object.keys(C).forEach(function(k){P[k]=function(){return gen(C[k])}});P._C=C;P._B=B;return P;
  })();
  function blockFig(k,key){return blockFig0(k,key)+(PLANE[k]?PLANE[k]():'')+(A3B[k]?a3dBtn('b',k+':'+String(key).split(':')[0],'3B prob yerleşimi'):'')+(ATLB[k]?a3dBtn('a','abdwall:'+ATLB[k],'3B atlas: gövde duvarı katmanları'):'')+(ATLL[k]?a3dBtn('a',ATLL[k]+':'+k,ATLN[ATLL[k]]):'')+(GERC[k]?a3dBtn('v',k,bnEN()?'Ultrasound: 3D Anatomy and Dissection':'USG: 3B Anatomi ve Diseksiyon'):'')}
  function blockFig0(k,key){
    if(!CZ[k])return (ANIM[k]?ANIM[k]():'')+usgLinks(k);
    var s=CZ[k],sk=inner(czSk(s)),us=inner(czUs(s)),id=key+':'+k,p=cmpPos[id]==null?50:cmpPos[id];
    return '<div class="fig cmpfig"><p class="ft">'+s.t+'</p><div class="cmp" style="--pos:'+p+'%">'+us.svg+sk.svg+'<span class="cmpline" aria-hidden="true"></span></div>'+
      '<input type="range" class="cmprange" min="0" max="100" step="1" value="'+p+'" data-id="'+id+'" aria-label="'+s.t+': USG görünümü ile etiketli çizim arasında kaydır">'+
      '<div class="cmpbtns"><button type="button" class="cmpbtn" data-v="100">USG görünümü</button><button type="button" class="cmpbtn" data-v="0">Etiketli çizim</button></div>'+
      sk.after.replace(/<\/div>$/,'')+'<p class="fc">USG: '+s.c+' Şematik benzetimdir, gerçek hasta görüntüsü değildir.</p></div>'+usgReal(k);
  }
  /* Study design is not a certainty rating or a guideline recommendation. Strip
     the old design-based Strong/Moderate/Weak labels without grading the studies. */
  function evDesign(txt){
    return String(txt||'').replace(/(^|\s\/\s)(?:Güçlü|Orta|Zayıf|Yüksek|Strong|Moderate|Weak|High)\s*·\s*/gi,'$1');
  }
  function evOf(it){
    var en=bnEN();
    var fields={design:[],quality:[],recommendation:[]};
    var ev=evDesign(it.ev);
    ev.split(/\s+·\s+/).filter(Boolean).forEach(function(t){
      if(/^(?:(?:Yüksek|Orta|Düşük) kanıt|(?:High|Moderate|Low) evidence)$/i.test(t)){fields.quality.push(t);return}
      if(/^(?:AAHKS|PROSPECT|ERAS|Derece\s+[A-D]|Grade\s+[A-D]|(?:Güçlü|Orta|Zayıf|Sınırlı) öneri|(?:Strong|Moderate|Weak|Limited) recommendation)\b/i.test(t)){fields.recommendation.push(t);return}
      /* These phrases come verbatim from the stored evidence description. */
      var stated=t.match(/(?:çoğunda kanıt kalitesi düşük|kanıt kalitesi düşük|kanıt kesinliği orta-düşük|düşük–çok düşük kesinlik|most with low evidence quality|low evidence quality|moderate-to-low certainty of evidence|low to very low certainty)/i);
      if(stated){fields.quality.push(stated[0]);t=t.replace(stated[0],'').replace(/\s*;\s*\)/g,')').replace(/\s*\(\s*\)/g,'')}
      if(t)fields.design.push(t);
    });
    if(it.evidenceQuality)fields.quality=[it.evidenceQuality];
    if(it.guidelineNote)fields.recommendation=[it.guidelineNote];
    if(!fields.recommendation.length){
      var m=/(?:derece|grade) ([A-D])\b/i.exec(it.n+' '+it.w);
      if(m)fields.recommendation.push(en?'PROSPECT grade '+m[1]:'PROSPECT derece '+m[1]);
    }
    return {design:fields.design.join(' · '),quality:fields.quality.join(' · '),recommendation:fields.recommendation.join(' · ')};
  }
  /* Yalnızca bilgisi olan satırlar gösterilir; üçü de boşsa kutu hiç çizilmez. */
  function evidenceHtml(ev){
    var en=bnEN();
    var rows=[[en?'Study design:':'Çalışma türü:',ev.design],[en?'Evidence certainty / quality:':'Kanıt kesinliği / kalitesi:',ev.quality],[en?'Guideline recommendation / grade:':'Kılavuz önerisi / derecesi:',ev.recommendation]]
      .filter(function(r){return r[1]}).map(function(r){return '<div><b>'+r[0]+'</b> '+esc(r[1])+'</div>'}).join('');
    return rows?'<div class="ev">'+rows+'</div>':'';
  }
  /* Blok kartında kaynaklar: önerinin dayandığı kılavuz + bu bloğa ait literatür (kanıt panellerinden). */
  function linkOf(t,u){return u?'<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(t)+'</a>':esc(t)}
  function hit(txt,keys){return usgKeys(txt).some(function(k){return keys.indexOf(k)>=0})}
  var STOP={'cerrahi':1,'cerrahisi':1,'majör':1,'minör':1,'açık':1,'kapalı':1,'onarımı':1,'ameliyatı':1,'veya':1,'güncelleme':1,'özeti':1,'özet':1};
  function procWords(name){return String(name||'').replace(/\([^)]*\)/g,' ').toLocaleLowerCase('tr').split(/[^a-zçğıöşü]+/i).filter(function(w){return w.length>=4&&!STOP[w]})}
  function blockRefs(n,pname){
    var keys=usgKeys(n),out=[],seen={},pw=procWords(pname);if(!keys.length)return out;
    var rel=function(c){c=String(c||'').toLocaleLowerCase('tr');return pw.some(function(w){return c.indexOf(w)>=0})?0:1};
    function add(ctx,lbl,id,rt){var r=PRO[id];if(!r||!r.u||seen[r.u])return;seen[r.u]=1;out.push({c:ctx,l:evDesign(lbl),t:r.t,u:r.u,p:rel((rt==null?ctx:rt)+' '+r.t)})}
    [['peng',PGB],['tfpb',TFB],['fib',FIBD]].forEach(function(p){if(keys.indexOf(p[0])>=0&&p[1])p[1].forEach(function(r){add(r[0],r[2],r[3])})});
    (NEWB||[]).forEach(function(b){if(hit(b[0],keys))(b[2]||[]).forEach(function(r){add(r[0],r[1],r[2])})});
    (CRD||[]).forEach(function(r){if(hit(r[0]+' '+r[1],keys))add(r[0],r[2],r[3],r[0]+' '+r[1])});
    /* Gürkan panelindeki grup başlıkları geniştir (ör. "(meme)" altında lomber çalışma); ilgi sırası makalenin kendi özetiyle belirlenir, başlık gösterilmez. */
    (GRK||[]).forEach(function(r){if(hit(r[0]+' '+r[1],keys))add('',r[2],r[3],r[1])});
    (USGIMG||[]).forEach(function(g){if(hit(g[0],keys))(g[1]||[]).forEach(function(l){if(!seen[l[1]]&&usgLinkKind(l[1])!=='image-search'){seen[l[1]]=1;out.push({c:'',l:'',t:l[0],u:l[1],p:rel(l[0])})}})});
    return out.sort(function(x,y){return x.p-y.p});
  }
  function refsHtml(it,pk,key){
    var s=PROC[pk];if(!s)return '';
    /* it.src: maddenin kendi öneri kaynakları (ör. PROSPECT'te olmayan OSTAP); varsa kartın PROSPECT kaynakları bu maddede gösterilmez */
    var keys=usgKeys(it.n),g=(it.src?it.src.map(function(k){return PRO[k]}):[s.src,s.src2].filter(Boolean).map(function(k){return PRO[k]}).concat((s.srcx||[]).map(function(k){return PRO[k]}).filter(function(r){return r&&keys.length&&hit(r.t,keys)}))).filter(Boolean);
    var gu={};g.forEach(function(r){gu[r.u]=1});var L=blockRefs(it.n,s.name).filter(function(r){return !gu[r.u]}),li=function(r){return '<li>'+linkOf(r.t,r.u)+(r.c||r.l?' <span class="rc">'+esc([r.c,r.l].filter(Boolean).join(' · '))+'</span>':'')+'</li>'};
    var rid='refs-'+String(key||pk).replace(/[^a-z0-9_-]/gi,'-');if(!g.length&&!L.length)return '';
    return srcBtn(rid,g.length+L.length,1)+'<div class="refs" id="'+rid+'" hidden aria-label="Bu bloğun kaynakları">'+
      (g.length?'<div class="refs-g"><b>Öneri kaynağı</b><ul>'+g.map(function(r){return '<li>'+linkOf(r.t,r.u)+'</li>'}).join('')+'</ul></div>':'')+
      (L.length?'<div class="refs-l"><b>Bu blokla ilgili literatür</b> <span class="rc">'+(bnEN()?'(references related to this surgery first; some are not specific to it)':'(önce bu cerrahiyle ilgili kaynaklar; tümü bu cerrahiye özgü olmayabilir)')+'</span><ul>'+L.slice(0,3).map(li).join('')+'</ul>'+
        (L.length>3?'<details><summary>'+(L.length-3)+' kaynak daha</summary><ul>'+L.slice(3).map(li).join('')+'</ul></details>':'')+'</div>':'')+
      '</div>';
  }
  function blockTitle(name){
    // Preserve the dose from the existing title; only separate it typographically.
    return name.replace(/^((?:İntratekal morfin|Intrathecal morphine)) (\d+(?:[,.]\d+)?\s*(?:µg|mcg|mg))$/i,'$1 ($2)');
  }
  function blockReport(name,pk){
    var en=bnEN(), surgery=PROC[pk].name, verb=en?'Report an Error':'Hata Bildir';
    var subject=(en?'BlokNavi error report: ':'BlokNavi hata bildirimi: ')+surgery+' / '+name;
    var body=(en?'Procedure: ':'Cerrahi: ')+surgery+'\r\n'+(en?'Block: ':'Blok: ')+name+'\r\n';
    return '<a class="block-report" href="mailto:info@bloknavi.com?subject='+encodeURIComponent(subject)+'&amp;body='+encodeURIComponent(body)+'" aria-label="'+esc(verb+' — '+name)+'">'+verb+'</a>';
  }
  var TECH_EN={neuraxial:'Neuraxial',periph:'Peripheral block',plane:'Fascial plane block',infil:'Local infiltration',other:'Other'};
  var STATUS_EN={rec:'Recommended',opt:'Optional',no:'Not recommended',na:'Not evaluated'};
  function item(o,a,pk){
    var it=o.it,key=pk+':'+o.ix,ak=(it.anim||[]).filter(function(k){return !(k==='fib'&&/uprainguinal/i.test(it.n))}),uk=usgKeys(it.n).filter(function(k){return ak.indexOf(k)<0&&!(k==='fib'&&/uprainguinal/i.test(it.n))}),hasA=(ak.length||uk.length),bl=(ak.length||uk.some(function(k){return ANIM[k]}))?'Animasyonu':'USG görünümünü';
    return '<li class="opt block-card"><div class="block-card-heading"><h4 class="nm">'+esc(blockTitle(it.n))+'</h4> <div class="block-badges"><span class="chip technique">'+esc((bnEN()?TECH_EN:TECH)[it.tech])+'</span> <span class="chip '+esc(it.s)+'">'+esc((bnEN()?STATUS_EN:ST)[it.s])+'</span></div></div>'+evidenceHtml(o.ev)+'<div class="why">'+esc(it.w)+'</div>'+
      (it.s==='rec'||it.s==='opt'?acLine(it,a):'')+cmLines(it)+refsHtml(it,pk,key)+
      (hasA?'<button type="button" class="play" data-k="'+key+'" aria-expanded="'+(openAnim[key]?'true':'false')+'">'+(openAnim[key]?bl+' gizle':bl+' göster')+'</button>'+(openAnim[key]?'<div class="anim">'+ak.concat(uk).map(function(k){return blockFig(k,key)}).join('')+'</div>':''):'')+blockReport(it.n,pk)+'</li>';
  }
  function group(list,title,pk,a){
    if(!list.length)return '';
    return '<h3 class="grp">'+title+'</h3><ul class="opt-list">'+list.map(function(o){return item(o,a,pk)}).join('')+'</ul>';
  }
  function closedGroup(all,status,title,pk,a){
    var list=all.filter(function(o){return o.it.s===status});
    return list.length?'<details style="margin-top:12px"><summary>'+title+' ('+list.length+')</summary><ul class="opt-list">'+list.map(function(o){return item(o,a,pk)}).join('')+'</ul></details>':'';
  }
  function renderBlock(){
    var k=$('proc').value, a=current(), el=$('p-block');
    if(!$('reg').value){el.innerHTML='<h2>Blok seçenekleri</h2><p class="empty">Kesi yeri ve cerrahi seçildiğinde blok seçenekleri burada görünür. Değerleri görmek için "Örnek vakayı aç" düğmesini kullanabilirsiniz.</p>';return}
    if(!k||!PROC[k]){
      if(procList().length){el.innerHTML='<h2>Blok seçenekleri</h2><p class="empty">'+(window.BN_LANG==='en'?'Select the surgery to see block options.':'Blok seçeneklerini görmek için cerrahiyi seçin.')+'</p>';return}
      var ek=$('reg').value+'-'+$('appr').value, msg=EMPTY[ek]||'Bu kesi yeri ve yaklaşım için PROSPECT özeti henüz eklenmedi.';
      var avail=Object.keys(PROC).map(function(x){return PROC[x].name+' ('+(PROC[x].ap==='open'?'açık':PROC[x].ap==='both'?'açık/kapalı':'kapalı')+')'}).join(', ');
      el.innerHTML='<h2>Blok seçenekleri</h2><p class="empty">'+esc(msg)+'</p><p class="src" style="margin:8px 0 0">Eklenen cerrahiler: '+esc(avail)+'. Antitrombotik ve hasta faktörü bölümleri cerrahiden bağımsız çalışır.</p>';
      return;
    }
    var s=PROC[k], all=s.items.map(function(i,ix){return {it:i,ix:ix,ev:evOf(i)}});
    var good=all.filter(function(o){return o.it.s==='rec'||o.it.s==='opt'}).sort(function(x,y){
      var sx=x.it.s==='rec'?0:1, sy=y.it.s==='rec'?0:1; return sx-sy||x.ix-y.ix});
    var nx=good.filter(function(o){return o.it.tech==='neuraxial'}), pr=good.filter(function(o){return o.it.tech!=='neuraxial'});
    el.innerHTML='<div class="sec-h"><h2>Blok seçenekleri: '+esc(s.name)+'</h2>'+srcBtn('procsrc',[s.src,s.src2].concat(s.srcx||[]).filter(Boolean).length,1)+'</div><ul class="notes" id="procsrc" hidden style="margin-top:8px">'+[s.src,s.src2].concat(s.srcx||[]).filter(Boolean).map(function(k){return '<li>'+src(PRO[k])+'</li>'}).join('')+'</ul>'+
      (A3P[k]?'<p style="margin:0 0 10px">'+a3dBtn('p',k,'3B anatomi: dermatom, miyotom ve innervasyon')+'</p>':'')+(PROC[k]&&/^(upper|mid|lower|groin|pelvis)$/.test(PROC[k].reg)?'<p style="margin:0 0 10px">'+a3dBtn('a','abdwall','3B atlas: gövde duvarı katmanları, kaslar ve sinirler')+'</p>':'')+(PROC[k]&&/^(limb|ue)$/.test(PROC[k].reg)?'<p style="margin:0 0 10px">'+(PROC[k].reg==='ue'?a3dBtn('a','plexus','3B atlas: brakiyal pleksus yolu ve omuz')+' '+a3dBtn('a','arm','3B atlas: üst ekstremite katmanları, kaslar ve sinirler'):a3dBtn('a','hip','3B atlas: kalça ve gluteal bölge')+' '+a3dBtn('a','leg','3B atlas: alt ekstremite katmanları, kaslar ve sinirler'))+'</p>':'')+
      '<p class="src" style="margin:0">'+(bnEN()?'Recommended options are listed first. Study design is not a certainty rating. Guideline recommendations and grades are shown without conversion between scales.':'Önerilen seçenekler önce gösterilir. Çalışma türü, kanıt kesinliği değildir. Kılavuzların öneri ve dereceleri başka bir ölçeğe çevrilmeden gösterilir.')+'</p>'+
      group(nx,'Nöroaksiyel seçenekler',k,a)+group(pr,'Periferik blok, plan bloğu ve infiltrasyon',k,a)+
      (!good.length?'<p class="empty">Bu cerrahi için önerilen veya isteğe bağlı bir seçenek yok.</p>':'')+
      closedGroup(all,'no',bnEN()?'Not recommended':'Önerilmeyen',k,a)+
      closedGroup(all,'na',bnEN()?'Not evaluated':'Değerlendirilmeyen',k,a);
  }

  /* ---------- Çıktı 2: antitrombotik ---------- */
  var DER=D.DER;
  function derHtml(a){var d=DER[a.id];if(!d)return '';
    return '<dt>Çıkarım önerisi</dt><dd><span class="chip na">'+esc(d.l)+'</span> <b>'+esc(d.n)+'</b><br>'+esc(d.m)+'<br><span class="src">Kaynakta doğrudan değer yok; atıflı komşu değerlerin ortalaması, kanıt etiketi değildir. Hekim doğrulaması şart. Kaynak: '+esc(d.s)+'</span></dd>'}
  function renderAcg(){
    var a=current(), el=$('p-acg');
    if(!a||a.id==='none'){el.innerHTML='<h2>Antitrombotik rehberi</h2><p class="empty">İlaç seçildiğinde nöroaksiyel ve blok için aralıklar burada görünür.</p>';return}
    var r=acgFor(a), last=$('last').value, when='';
    var crNo=(!$('crcl').value&&(a.renal||a.a5Uyari))?'<div role="alert" style="border:1px solid var(--opt);border-left-width:4px;border-radius:8px;padding:10px 14px;margin-bottom:14px"><b>Kreatinin klirensi seçilmedi.</b> Bu ilaçta böbrek fonksiyonu azalmışsa bekleme süresi uzar; süreler normal böbrek fonksiyonu için gösterilmiştir.</div>':'';
    var uy=a.a5Uyari&&a.a5Uyari[$('crcl').value];
    if(last){var d=new Date(last);if(!isNaN(d)){var e1=new Date(d.getTime()+r.h[0]*36e5),e2=new Date(d.getTime()+r.h[1]*36e5);
      when='<dt>En erken zaman</dt><dd><span class="big">'+(r.h[0]===r.h[1]?fmt(e1):fmt(e1)+' – '+fmt(e2))+'</span><br><span class="src">Yalnızca zaman koşulu. Laboratuvar ve klinik koşullar ayrıca sağlanmalıdır.</span>'+(uy?'<br><b style="color:var(--no)">Yukarıdaki ASRA uyarısı ayrıca geçerlidir.</b>':'')+'</dd>'}}
    el.innerHTML='<div class="sec-h"><h2>Antitrombotik: '+esc(a.label)+'</h2><span class="src">'+src(ESAIC)+'</span></div>'+crNo+
      (uy?'<div role="alert" style="border:1px solid var(--no);border-left-width:4px;background:var(--no-bg);color:var(--no);border-radius:8px;padding:10px 14px;margin-bottom:14px"><b>ASRA uyarısı</b><br>'+esc(uy)+'</div>':'')+
      '<dl class="kv"><dt>Nöroaksiyel</dt><dd><span class="big">'+(a.h[1]===0?'0 saat':hspan(r))+'</span><br>'+esc(a.txt)+'</dd>'+a5html(a)+derHtml(a)+
      (r.renal?'<dt>Böbrek uyarısı</dt><dd>'+esc(a.renal)+'</dd>':(a.renal?'<dt>Böbrek</dt><dd class="src">Seçili klirenste ek ayar yok. '+esc(a.renal)+'</dd>':''))+
      '<dt>Derin blok</dt><dd>'+esc(NX_COMMON)+(DEPTH?'<br><span class="src">'+esc(DEPTH.ornek_l)+' '+esc(DEPTH.ornek_deep)+'</span>':'')+'</dd><dt>Yüzeysel blok</dt><dd>'+esc(SUP[a.cls])+(DEPTH?'<br><span class="src">'+esc(DEPTH.ornek_l)+' '+esc(DEPTH.ornek_sup)+' '+esc(DEPTH.asra)+' '+esc(DEPTH.not)+' '+esc(DEPTH.kaynak_l||'Kaynak:')+' '+src(ESAIC)+(TSUI19?' · '+src(TSUI19):'')+'</span>':'')+'</dd>'+
      '<dt>Girişim sonrası</dt><dd>'+esc(a.after)+'</dd><dt>Kateter</dt><dd>'+esc(CATH)+'</dd>'+when+'</dl>'+
      renalHtml(a)+'<details style="margin-top:12px"><summary>İzlem ve ek notlar (ESAIC/ESRA)</summary><ul class="notes" style="margin-top:10px">'+MONITOR.map(function(m){return '<li>'+esc(m)+'</li>'}).join('')+'</ul></details>'+
      '<details style="margin-top:12px"><summary>Olgu serileri ve gözlemsel veriler (ASRA 5. baskı metninde anılanlar)</summary><ul class="notes" style="margin-top:10px">'+CASES.map(function(c){return '<li><span class="chip '+EVCH[c[1]]+'">'+c[1]+'</span> '+esc(c[0])+' <span class="src">('+esc(c[2])+')</span></li>'}).join('')+'</ul><p class="src" style="margin:10px 0 0">'+esc(EV_RULE)+' Kaynak: '+src(ASRA5SRC)+'. Veriler ASRA metninin aktardığı biçimdedir.</p></details>';
  }

  /* ---------- Çıktı 3: hasta faktörleri ---------- */
  function renderCom(){
    var ids=COMIDS.filter(on), el=$('p-comorb'), en=bnEN();
    var scope='<p class="src" style="margin:10px 0 0">'+(en?'Creatinine clearance (CrCl) is used in the medication timing assessment when relevant. This tool does not assess infection, coagulopathy, or obesity. Use standard clinical criteria and your institutional protocols for these conditions.':'Kreatinin klirensi (KrKl), gerektiğinde ilaç zamanlaması değerlendirmesinde kullanılır. Bu araç enfeksiyon, koagülopati ve obeziteyi değerlendirmez. Bu durumlar için standart klinik ölçütleri ve kurumunuzun protokollerini kullanın.')+'</p>';
    var heading='<div class="sec-h"><h2>'+(en?'Patient factors':'Hasta faktörleri')+'</h2></div>';
    if(!ids.length){el.innerHTML=heading+'<p class="empty">'+(en?'Select an applicable patient factor to see related, source-linked notes.':'Kaynaklı uyarıları görmek için hastaya uyan faktörleri seçin.')+'</p>'+scope;return}
    el.innerHTML=heading+'<ul class="notes">'+ids.map(function(i){var c=COM[i];
      return '<li><b>'+esc(c.n)+'</b> <span class="chip na">'+(c.scope==='nx'?'nöroaksiyel':'tüm bloklar')+'</span><br>'+esc(c.t)+(c.src?'<br><span class="src">Kaynak: '+src(c.src)+'</span>':'')+'</li>'}).join('')+'</ul>'+scope;
  }
  function renderSrc(){
    var k=$('proc').value,en=bnEN();
    var list=[
      {u:ESAIC.u,t:(en?'ESAIC/ESRA joint guideline':'ESAIC/ESRA ortak kılavuzu')+' (Kietaibl '+(en?'et al.':'ve ark.')+', Eur J Anaesthesiol. 2022;39(2):100–132; DOI: 10.1097/EJA.0000000000001600; PMID: 34980845)',note:(en?'Primary guideline':'Birincil kılavuz')},
      {u:ASRA5SRC.u,t:(en?'ASRA guideline, fifth edition':'ASRA kılavuzu, 5. baskı')+' (Kopp '+(en?'et al.':'ve ark.')+', Reg Anesth Pain Med. 2026;51(11):1233–1261; DOI: 10.1136/rapm-2024-105766; PMID: 39880411)',note:(en?'Primary guideline; published online first on 29 Jan 2025':'Birincil kılavuz; ilk çevrimiçi yayın 29 Oca 2025')},
      ASRA_NEURO,
      {u:EGY.u,t:(en?'Egyptian Board of Anesthesia adaptation of the ASRA fifth edition':'Mısır Anestezi Kurulu: ASRA 5. baskı uyarlaması')+' (2026)',note:(en?'Secondary source for ASRA figures attributed to the adaptation; not the original guideline':'Uyarlamaya atfedilen ASRA sayıları için ikincil kaynak; özgün kılavuz değildir')}
    ];
    if(k&&PROC[k]){(PROC[k].srcx||[]).forEach(function(x){list.unshift(PRO[x])});if(PROC[k].src2)list.unshift(PRO[PROC[k].src2]);list.unshift(PRO[PROC[k].src])}
    COMIDS.filter(on).forEach(function(i){var s=COM[i].src;if(s&&!list.some(function(o){return o&&o.u===s.u}))list.push(s)});
    list=list.filter(Boolean);
    $('srclist').innerHTML=list.map(function(o){return '<li>'+src(o)+(o.note?' <span class="src">· '+esc(o.note)+'</span>':'')+'</li>'}).join('');
    var sc=$('srccnt');if(sc)sc.textContent='('+list.length+')';
  }
  function renderFoot(){$('p-foot').innerHTML='<h2>Dipnotlar: ESAIC/ESRA 2022 ile ASRA 5. baskı farkları</h2><ol class="notes" style="margin-top:10px">'+FOOT.map(function(f){return '<li>'+esc(f[1])+'</li>'}).join('')+'</ol><p class="src" style="margin:10px 0 0">ASRA tarafı: '+src(ASRA5SRC)+' ve uyarlama metni: '+src(EGY)+'. ESAIC/ESRA tarafı: '+src(ESAIC)+'. Terminoloji değişikliği için: '+src(ESRANEWS)+'.</p>'}
  function renderOrig(){
    var L=function(o,n){return '<li>'+(n?'<span class="src">'+esc(n)+'</span><br>':'')+src(o)+'</li>'};
    var pro=Object.keys(PRO).map(function(k){return L(PRO[k])}).join('');
    var ren=RENAL.map(function(r){return L({t:r.a,u:'https://doi.org/'+r.d})}).join('');
    $('p-orig').innerHTML='<h2>Orijinal metinler</h2><p class="src" style="margin:6px 0 10px">Kılavuz metinleri telif nedeniyle sayfaya kopyalanmadı; aşağıdaki bağlantılar yayıncıya veya kurumun kendi barındırmasına gider. Erişim koşulları (açık erişim veya abonelik) yayıncıya göre değişir.</p>'+
      '<h3 class="grp">Antitrombotik ve rejyonel anestezi</h3><ul class="notes">'+
      L(ESAIC,'ESAIC/ESRA 2022, PubMed kaydı')+
      L({t:'ESAIC/ESRA 2022 tam metin PDF (İsveç Anestezi Derneği barındırması)',u:'https://sfai.se/wp-content/uploads/2022/12/Regional_anaesthesia_in_patients_on_antithrombotic.4-1.pdf'})+
      L(ASRA5SRC,'ASRA 5. baskı, PubMed kaydı; bu oturumda tam metne ulaşılamadı')+
      L({t:'ASRA 5. baskı, DOI (BMJ / Reg Anesth Pain Med)',u:'https://doi.org/10.1136/rapm-2024-105766'})+
      L({t:'ASRA 5. baskı, ASRA duyuru sayfası',u:'https://asra.com/news-publications/asra-updates/blog-landing/guidelines/2025/01/31/regional-anesthesia-in-the-patient-receiving-antithrombotic-or-thrombolytic-therapy-american-society-of-regional-anesthesia-and-pain-medicine-evidence-based-guidelines-(fifth-edition)'})+
      L(EGY,'ASRA değerlerinin kaynağı (uyarlama metni)')+
      L(ASRA_NEURO)+L(ASA_OSA)+'</ul>'+
      '<h3 class="grp">Prosedüre özgü analjezi ve ortopedi kılavuzları</h3><ul class="notes">'+pro+'</ul>'+
      '<h3 class="grp">DMAH ve böbrek (PubMed)</h3><ul class="notes">'+ren+'</ul>'+
      '<h3 class="grp">İkincil kaynaklar</h3><ul class="notes">'+L(NYS_SYS)+L(NYS_AS)+L(GIST)+L(NYSDOAC)+L(PMCLLM)+L(ESRANEWS)+'</ul>';
  }

  /* ---------- Yeni nesil fasiyal plan blokları (Tulgar / Çiftçi yayınları) ---------- */
  var NEWB=D.NEWB;
  var GRK=D.GRK;
  var GRKSRC=D.GRKSRC;
  var ULSRC=D.ULSRC;
  Object.keys(ULSRC).forEach(function(k){PRO[k]={t:ULSRC[k][0],u:ULSRC[k][1]}});
  Object.keys(GRKSRC).forEach(function(k){PRO[k]={t:GRKSRC[k][0],u:GRKSRC[k][1]}});
  var TFB=D.TFB;
  var TFBSRC=D.TFBSRC;
  Object.keys(TFBSRC).forEach(function(k){PRO[k]={t:TFBSRC[k][0],u:TFBSRC[k][1]}});
  var PGB=D.PGB;
  var PGBSRC=D.PGBSRC;
  Object.keys(PGBSRC).forEach(function(k){PRO[k]={t:PGBSRC[k][0],u:PGBSRC[k][1]}});
  var USGIMG=D.USGIMG;
  USGIMG=USGIMG.concat([["Brakiyal pleksus: interskalen, supraklaviküler, infraklaviküler, aksiller", [["Paravertebral + interskalen blok, mastektomi (olgu serisi, PMC açık erişim)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC9258351/"], ["Paravertebral + interskalen blok, mastektomi (olgu, PMC açık erişim)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC10591238/"], ["Uyanık mastektomi: paravertebral + pekto-interkostal + supraklaviküler blok (olgu, PMC açık erişim)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12819576/"], ["Aksiller blok ve diğer teknikler, distal üst ekstremite (derleme, PMC açık erişim)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC11173314/"]]], ["Supraskapular sinir bloğu", [["Omuz cerrahisinde supraskapular blok: Gürkan ve ark. çalışmaları (kaynak makaleler panelde)", "https://pubmed.ncbi.nlm.nih.gov/?term=suprascapular+nerve+block+Gurkan+Y%5BAuthor%5D"]]]]);
  var USGFIG=D.USGFIG;
  var USGMAP={esp:'ESP (erektör spina plan)',tap:'TAP / subkostal TAP',pvb:'Romboid interkostal blok (RIB) / paravertebral',fib:'Fasya iliaka bloğu',acb:'Adduktör kanal bloğu',spinal:'Spinal ve epidural (nöroaksiyel)',epidural:'Spinal ve epidural (nöroaksiyel)'};
  Object.keys(USGFIG).forEach(function(k){
    var name=USGMAP[k],row=USGIMG.filter(function(b){return b[0]===name})[0];
    if(!row){row=[name,[]];USGIMG.push(row)}
    USGFIG[k].forEach(function(l){if(!row[1].some(function(x){return x[1]===l[1]}))row[1].unshift(l)});
  });
  /* ---------- Şematik USG benzetimleri (özgün çizim, gerçek görüntü değil) ---------- */
  var USGF='<filter id="usgsp" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1.6 -.7"/></filter><filter id="usgbl"><feGaussianBlur stdDeviation="1.4"/></filter>';
  function sg(v){return 'rgb('+v+','+v+','+v+')'}
  function sB(y1,y2,v){return '<rect x="0" y="'+y1+'" width="320" height="'+(y2-y1)+'" fill="'+sg(v)+'"/>'}
  function sP(d,v){return '<path d="'+d+'" fill="'+sg(v)+'"/>'}
  function sL(d,w,v){return '<path d="'+d+'" fill="none" stroke="'+sg(v)+'" stroke-width="'+w+'" stroke-linecap="round"/>'}
  function sT(x,y,s,a){return '<text x="'+x+'" y="'+y+'"'+(a?' text-anchor="'+a+'"':'')+' fill="#ffe680" font-size="9" font-weight="600" font-family="Inter,sans-serif" paint-order="stroke" stroke="#000" stroke-width="2.5" stroke-linejoin="round">'+s+'</text>'}
  function sN(x1,y1,x2,y2,q){var L=Math.round(Math.hypot(x2-x1,y2-y1));q=q?' '+q:'';return '<line class="und'+q+'" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="#fafafa" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="'+L+'" style="--len:'+L+'"/><circle class="undt'+q+'" cx="'+x2+'" cy="'+y2+'" r="2.4" fill="#fff"/>'}
  function sLA(d){return '<path class="ula" d="'+d+'" fill="#030303" stroke="'+sg(150)+'" stroke-width=".8"/>'}
  function sSk(){return sL('M0 5H320',3,205)}
  function sStr(y1,y2,v){var s='';for(var y=y1+6;y<y2-2;y+=7)s+=sL('M0 '+y+'Q80 '+(y-2)+' 160 '+y+'T320 '+y,.7,v);return s}
  function sNerve(cx,cy,rx,ry){var s='<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+sg(185)+'"/>';for(var i=-1;i<=1;i++)for(var j=-1;j<=1;j+=2)s+='<circle cx="'+(cx+i*rx*.45)+'" cy="'+(cy+j*ry*.35)+'" r="'+Math.min(rx,ry)*.22+'" fill="'+sg(45)+'"/>';return s}
  function sVes(cx,cy,rx,ry,enh){return (enh?'<rect x="'+(cx-rx)+'" y="'+(cy+ry)+'" width="'+2*rx+'" height="60" fill="#fff" opacity=".07"/>':'')+'<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="#040404" stroke="'+sg(200)+'" stroke-width="1.2"/>'}
  function sBone(d,sh){return '<path d="'+sh+'" fill="#010101"/>'+sL(d,4,238)}
  var USGTK=(function(){var s='';for(var y=20;y<220;y+=20)s+='<circle cx="314" cy="'+y+'" r="'+(y%40?1:1.6)+'" fill="#bbb"/>';return s})();
  var NEURAX={
    a:sB(0,96,62)+sStr(10,92,90)+sL('M0 40Q160 34 320 42',1.2,150)+sB(96,220,20)+sL('M0 124H320',3.5,215)+'<rect x="0" y="127" width="320" height="22" fill="#030303"/>'+sL('M0 152H320',4,225),
    lam:(function(){var s='';[12,100,188,276].forEach(function(x){s+=sBone('M'+x+' 110L'+(x+44)+' 95','M'+x+' 110L'+(x+44)+' 95L'+(x+44)+' 220L'+x+' 220Z')});return s})(),
    clip:'M128 0H192L320 196Q160 236 0 196Z'
  };
  var USGS={
    esp:{t:'ESP bloğu, T4 parasagital',c:'Lineer prob, parasagital; kranial solda. İğne in-plane kaudalden, ucu transvers çıkıntıya; LA erektör spina kası ile çıkıntı arasında kranio-kaudal yayılır.',
      a:sB(6,22,48)+sB(22,48,78)+sB(48,72,68)+sB(72,128,84)+sStr(72,128,108)+sB(128,220,22)+[40,150,260].map(function(x){return sBone('M'+(x-38)+' 138Q'+x+' 119 '+(x+38)+' 138','M'+(x-38)+' 138Q'+x+' 119 '+(x+38)+' 138L'+(x+38)+' 220L'+(x-38)+' 220Z')}).join(''),
      b:sSk()+sL('M0 22H320',1.4,170)+sL('M0 48H320',1.6,180)+sL('M0 72H320',1.8,185)+sLA('M92 129Q150 106 208 129Q150 133 92 129Z')+sN(305,10,160,121),
      l:sT(6,38,'Trapez')+sT(6,63,'Romboid')+sT(6,100,'Erektör spina')+sT(150,160,'Transvers çıkıntı','middle')+sT(150,111,'LA','middle')+sT(300,26,'İğne','end')},
    tap:{t:'TAP bloğu, orta aksiller hat',c:'Lineer prob, transvers; medial solda. İğne in-plane medialden; LA internal oblik ile transversus abdominis arasındaki fasya planında mercek biçiminde yayılır.',
      a:sB(6,40,42)+sL('M0 18Q100 22 200 16T320 20',.8,120)+sL('M0 30Q120 26 220 32T320 28',.8,110)+sB(40,70,80)+sStr(40,70,105)+sB(70,108,90)+sStr(70,108,112)+sB(108,128,66)+sStr(108,128,92)+sB(130,220,26)+sL('M0 178Q40 168 80 178T160 178T240 178T320 178',3,175)+sL('M0 196Q40 188 80 196T160 196T240 196T320 196',1,80),
      b:sSk()+sL('M0 40H320',1.6,185)+sL('M0 70H320',1.6,185)+sL('M0 108H320',1.8,190)+sL('M0 130H320',2.2,205)+sLA('M95 108Q172 92 250 108Q172 118 95 108Z')+sN(8,8,172,104),
      l:sT(312,30,'Cilt altı yağ','end')+sT(312,58,'Eksternal oblik','end')+sT(312,92,'İnternal oblik','end')+sT(312,122,'Transversus abd.','end')+sT(312,143,'Periton','end')+sT(312,172,'Barsak','end')+sT(172,100,'LA','middle')},
    pvb:{t:'Torasik paravertebral blok, transvers',c:'Lineer prob, transvers interkostal; medial solda. İğne in-plane lateralden, internal interkostal membranı geçer; LA paravertebral boşluğu doldurup plevrayı aşağı iter.',
      a:sB(6,42,74)+sStr(6,42,98)+sB(42,98,60)+sStr(42,98,84)+sB(98,220,24)+sP('M70 100L320 130L320 166L200 160L70 150Z',58)+sBone('M0 92Q40 86 72 98','M0 92Q40 86 72 98L72 220L0 220Z')+sL('M84 196H320',1,90)+sL('M84 212H320',.8,70),
      b:sSk()+sL('M0 42H320',1.4,170)+sL('M72 100L320 130',1.6,190)+sLA('M73 104L188 118Q176 150 73 152Z')+sL('M72 156Q150 172 200 162L320 168',3.2,225)+sN(312,28,118,124),
      l:sT(6,30,'Trapez / romboid')+sT(150,70,'Eksternal interkostal kas','middle')+sT(30,112,'TP','middle')+sT(250,124,'İnternal interkostal membran','middle')+sT(110,136,'LA','middle')+sT(250,182,'Plevra (itildi)','middle')+sT(250,206,'Akciğer','middle')},
    fib:{t:'Fasya iliaka bloğu, inguinal transvers',c:'Lineer prob, transvers inguinal; lateral solda. İğne in-plane lateralden; LA fasya iliaka altında iliyak kas üzerinde mediale, femoral sinire doğru yayılır.',
      a:sB(6,30,46)+sP('M0 30L130 30Q100 58 0 70Z',84)+sB(72,220,74)+sP('M0 72Q120 58 210 70Q260 78 320 76L320 30L130 30Q100 58 0 70Z',60)+sStr(80,170,96)+sBone('M0 186Q140 160 260 192L320 200','M0 186Q140 160 260 192L320 200L320 220L0 220Z'),
      b:sSk()+sL('M0 30H320',1.4,170)+sL('M0 72Q120 58 210 70Q260 78 320 76',2.6,218)+sLA('M58 74Q120 60 188 72Q120 90 58 80Z')+sNerve(212,84,14,9)+sVes(262,56,15,13,1)+'<ellipse cx="300" cy="62" rx="12" ry="9" fill="#050505" stroke="'+sg(150)+'" stroke-width=".8"/>'+sN(6,14,118,72),
      l:sT(8,48,'Sartorius')+sT(30,120,'İliyak kas')+sT(150,56,'Fasya iliaka','middle')+sT(110,84,'LA','middle')+sT(212,104,'FS','middle')+sT(262,40,'FA','middle')+sT(300,82,'FV','middle')+sT(120,200,'İlium','middle')},
    acb:{t:'Adduktör kanal bloğu, orta uyluk',c:'Lineer prob, transvers orta uyluk; lateral solda. İğne in-plane lateralden sartorius altına; LA femoral arter çevresinde, safen sinirin bulunduğu kanalda yayılır.',
      a:sB(6,26,46)+sB(26,220,70)+sP('M0 40Q60 90 120 150L0 170Z',82)+sP('M220 60Q260 120 320 120L320 26L250 26Z',76)+sP('M58 28Q160 10 262 28Q240 72 160 80Q92 74 58 28Z',88)+sStr(30,74,104)+sBone('M0 178Q50 152 112 172','M0 178Q50 152 112 172L112 220L0 220Z'),
      b:sSk()+sL('M58 28Q160 10 262 28Q240 72 160 80Q92 74 58 28',1.6,190)+sL('M100 80Q130 110 150 140',1.2,170)+sLA('M128 84Q165 72 200 90Q206 118 166 126Q126 120 128 84Z')+sVes(166,101,13,12,1)+'<ellipse cx="192" cy="124" rx="11" ry="7" fill="#050505" stroke="'+sg(150)+'" stroke-width=".8"/>'+'<circle cx="142" cy="92" r="4" fill="'+sg(200)+'"/>'+sN(8,24,140,90),
      l:sT(160,44,'Sartorius','middle')+sT(10,130,'Vastus medialis')+sT(310,100,'Adduktör longus','end')+sT(166,104,'FA','middle')+sT(214,140,'FV','middle')+sT(128,106,'SS','end')+sT(50,196,'Femur','middle')},
    spinal:{t:'Spinal, paramedian sagital oblik (L3–L4)',c:'Konveks prob, paramedian sagital oblik; kranial solda. Laminalar arası pencerede posterior kompleks (ligamentum flavum + dura) ve anterior kompleks görülür; spinal iğne posterior kompleksi geçip intratekal boşluğa (BOS, anekoik) ulaşır.',clip:NEURAX.clip,
      a:NEURAX.a+NEURAX.lam,b:sN(128,2,170,140),
      l:sT(60,30,'Paraspinal kaslar','middle')+sT(122,92,'Lamina','middle')+sT(172,120,'Posterior kompleks','start')+sT(250,142,'İntratekal (BOS)','middle')+sT(250,168,'Anterior kompleks','middle')},
    epidural:{t:'Epidural, paramedian sagital oblik (lomber)',c:'Konveks prob, paramedian sagital oblik; kranial solda. Ön tarama ile orta hat, derinlik ve laminalar arası pencere belirlenir; Tuohy iğnesi direnç kaybıyla posterior kompleksin hemen önündeki epidural aralıkta durur.',clip:NEURAX.clip,
      a:NEURAX.a+NEURAX.lam,b:sN(128,2,166,122),
      l:sT(60,30,'Paraspinal kaslar','middle')+sT(122,92,'Lamina','middle')+sT(172,118,'Epidural aralık / LF','start')+sT(250,142,'İntratekal (BOS)','middle')+sT(250,168,'Anterior kompleks','middle')}
  };
  function usgSim(k){if(CZ[k])return czUs(CZ[k]);var s=USGS[k];if(!s)return '';var cp=s.clip?' clip-path="url(#usgc-'+k+')"':'';
    return '<div class="fig"><p class="ft">USG benzetimi · '+s.t+'</p><svg class="usgsv" viewBox="0 0 320 220" role="img" aria-label="'+s.t+', USG benzetimi: iğne ilerleyişi ve lokal anestezik yayılımı"><defs>'+USGF+(s.clip?'<clipPath id="usgc-'+k+'"><path d="'+s.clip+'"/></clipPath>':'')+'</defs><rect width="320" height="220" fill="#000"/><g'+cp+'><g filter="url(#usgbl)">'+s.a+'</g><rect width="320" height="220" filter="url(#usgsp)" opacity=".5"/>'+s.b+'</g>'+USGTK+s.l+'</svg><p class="fc">'+s.c+' Şematik benzetimdir, gerçek hasta görüntüsü değildir.</p></div>'}
  function sR(cx,cy,r){return '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="#151515" stroke="'+sg(205)+'" stroke-width="1.6"/>'}
  function sVn(cx,cy,rx,ry){return '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="#060606" stroke="'+sg(140)+'" stroke-width=".8"/>'}
  function sRibs(xs,y,w){return xs.map(function(x){return sBone('M'+(x-w)+' '+(y+4)+'Q'+x+' '+(y-8)+' '+(x+w)+' '+(y+4),'M'+(x-w)+' '+(y+4)+'Q'+x+' '+(y-8)+' '+(x+w)+' '+(y+4)+'L'+(x+w)+' 220L'+(x-w)+' 220Z')}).join('')}
  function sCart(cx,cy,rx,ry){return '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+sg(38)+'" stroke="'+sg(205)+'" stroke-width="1.8"/>'}
  function sLen(x1,x2,y,h){var m=(x1+x2)/2;return sLA('M'+x1+' '+y+'Q'+m+' '+(y-h)+' '+x2+' '+y+'Q'+m+' '+(y+h*.45)+' '+x1+' '+y+'Z')}
  var QLB={
    a:sB(0,220,52)+sB(6,22,44)+sP('M0 22L120 22Q160 34 176 56L0 48Z',82)+sP('M0 48L176 56Q150 64 0 76Z',90)+sP('M0 76Q150 64 176 60Q150 82 0 98Z',70)+sP('M150 22L320 22L320 52Q240 46 170 40Z',78)+'<ellipse cx="240" cy="102" rx="60" ry="30" fill="'+sg(86)+'"/>'+'<ellipse cx="236" cy="168" rx="52" ry="28" fill="'+sg(72)+'"/>'+sP('M290 54L320 54L320 136Q298 124 290 54Z',80)+'<ellipse cx="86" cy="164" rx="62" ry="26" fill="'+sg(60)+'"/>'+sBone('M262 146L320 138','M262 146L320 138L320 220L262 220Z'),
    b:sSk()+sL('M176 58Q200 62 232 72',1.6,200)+'<ellipse cx="240" cy="102" rx="60" ry="30" fill="none" stroke="'+sg(180)+'" stroke-width="1.3"/>'+sL('M0 100Q150 84 184 96Q190 130 196 160',1.4,185)+'<ellipse cx="86" cy="164" rx="62" ry="26" fill="none" stroke="'+sg(205)+'" stroke-width="1.6"/>',
    l:sT(6,40,'Eksternal oblik')+sT(6,64,'İnternal oblik')+sT(6,90,'Transversus abd.')+sT(312,38,'Latissimus dorsi','end')+sT(240,106,'QL','middle')+sT(236,172,'Psoas','middle')+sT(312,100,'ESK','end')+sT(296,160,'TP','middle')+sT(86,168,'Böbrek','middle')+sT(100,116,'Transversalis fasya','middle')};
  Object.assign(USGS,{
    isb:{t:'İnterskalen blok, C5–C6 transvers',c:'Lineer prob, transvers boyun; medial solda. Kökler anterior ve orta skalen kas arasında hipoekoik "trafik ışığı" dizisi; iğne in-plane lateralden orta skalenden geçer, LA kökler çevresinde yayılır.',
      a:sB(6,24,46)+sB(24,220,58)+sP('M0 24L170 24Q140 52 0 62Z',84)+sP('M72 72Q110 62 138 76L134 186Q98 194 72 180Z',80)+sP('M196 70Q252 60 320 80L320 200Q244 202 200 186Z',86)+sStr(70,190,74)+sBone('M88 204Q160 188 236 204','M88 204Q160 188 236 204L236 220L88 220Z'),
      b:sSk()+sL('M0 62Q140 52 170 24',1.4,170)+sLA('M146 86Q198 78 202 120Q194 162 150 154Q140 120 146 86Z')+sR(166,100,8)+sR(170,124,9)+sR(172,148,9)+sVes(34,112,15,14,1)+sVn(64,82,16,9)+sN(316,40,198,118),
      l:sT(20,42,'SKM')+sT(104,130,'ASK','middle')+sT(262,140,'OSK','middle')+sT(160,103,'C5','end')+sT(162,127,'C6','end')+sT(164,151,'C7','end')+sT(34,138,'KA','middle')+sT(64,70,'İJV','middle')+sT(190,170,'LA','middle')},
    scb:{t:'Supraklaviküler blok',c:'Lineer prob, supraklaviküler fossada koronal oblik; lateral solda. Pleksus subklavyen arterin lateralinde "üzüm salkımı"; birinci kosta ve plevra derinde. İğne in-plane lateralden, ucu pleksus ile kosta köşesine.',
      a:sB(6,24,46)+sB(24,220,60)+sP('M0 24L90 24Q70 80 0 110Z',82)+sP('M210 172L320 178L320 220L210 220Z',30)+sBone('M60 172Q140 150 212 170','M60 172Q140 150 212 170L212 220L60 220Z')+sL('M222 196H320',1,90),
      b:sSk()+sL('M0 24H320',1.3,160)+sL('M214 170Q268 182 320 178',3,220)+sLA('M110 104Q150 86 200 112Q196 150 140 152Q108 140 110 104Z')+[[134,112],[150,108],[164,118],[142,126],[158,132],[172,136],[130,138]].map(function(p){return sR(p[0],p[1],6)}).join('')+sVes(236,128,18,16,1)+sN(6,40,142,148),
      l:sT(18,60,'Orta skalen')+sT(150,96,'Pleksus','middle')+sT(236,104,'SA','middle')+sT(136,182,'1. kosta','middle')+sT(272,172,'Plevra','middle')+sT(108,150,'LA','end')},
    icb:{t:'İnfraklaviküler blok, parasagital',c:'Lineer prob, korakoid medialinde parasagital; kranial solda. Kordlar aksiller arter çevresinde (lateral, posterior, medial); iğne in-plane kranialden arterin arkasına (saat 6) ilerler, LA arteri U biçiminde sarar.',
      a:sB(6,24,46)+sB(24,70,82)+sStr(24,70,104)+sB(70,106,72)+sStr(70,106,94)+sB(106,220,56)+sRibs([268],196,40),
      b:sSk()+sL('M0 24H320',1.3,165)+sL('M0 70H320',1.6,180)+sL('M0 106H320',1.6,180)+sLA('M132 140Q132 184 164 186Q196 184 196 150Q186 172 164 172Q144 170 140 140Z')+sVes(162,140,16,15,1)+sVn(210,150,14,11)+sNerve(138,122,8,6)+sNerve(166,170,8,6)+sNerve(186,156,7,5)+sN(8,30,154,168),
      l:sT(6,48,'Pektoralis majör')+sT(6,92,'Pektoralis minör')+sT(162,143,'AA','middle')+sT(210,153,'AV','middle')+sT(132,112,'LK','end')+sT(178,204,'PK','middle')+sT(196,172,'MK','start')+sT(120,190,'LA','end')},
    axb:{t:'Aksiller blok, transvers',c:'Lineer prob, aksillada transvers; lateral solda. Aksiller arter çevresinde median, ulnar ve radial sinir; muskulokutan sinir korakobrakiyal kas içinde. İğne in-plane lateralden, LA her sinirin çevresine ayrı ayrı verilir.',
      a:sB(6,22,46)+sB(22,220,62)+sP('M0 22L120 22Q110 70 60 90L0 92Z',84)+sP('M0 92L60 90Q100 110 110 150L0 160Z',78)+sP('M0 160L110 150Q200 160 320 150L320 220L0 220Z',74)+sL('M100 158Q200 166 320 156',2.4,215),
      b:sSk()+sLA('M118 96Q160 70 204 96Q206 134 162 140Q118 134 118 96Z')+sVes(162,104,13,12,1)+sVn(196,90,10,7)+sVn(198,122,9,6)+sNerve(138,88,8,6)+sNerve(204,66,7,5)+sNerve(166,132,7,5)+sNerve(70,110,7,5)+sN(6,30,140,112),
      l:sT(6,44,'Biseps')+sT(6,124,'Korakobrakiyal')+sT(6,186,'Triseps / konjoint tendon')+sT(162,107,'AA','middle')+sT(130,80,'M','end')+sT(212,62,'U','start')+sT(166,152,'R','middle')+sT(70,98,'MK','middle')+sT(218,124,'AV','start')},
    ssn:{t:'Supraskapular sinir bloğu, posterior fossa',c:'Lineer prob, spina skapula üzerinde koronal; medial solda. Sinir ve supraskapular arter fossa tabanında, supraspinatus altında; iğne in-plane medialden laterale, fossa tabanına, LA kas ile kemik arasına verilir.',
      a:sB(6,24,46)+sB(24,62,80)+sStr(24,62,100)+sB(62,220,74)+sStr(62,150,96)+sBone('M0 140Q160 210 320 134','M0 140Q160 210 320 134L320 220L0 220Z'),
      b:sSk()+sL('M0 62H320',1.6,180)+sLen(110,220,174,22)+sVes(176,168,6,5)+'<circle cx="160" cy="168" r="4" fill="'+sg(215)+'"/>'+sN(312,26,166,164),
      l:sT(6,44,'Trapez')+sT(6,110,'Supraspinatus')+sT(160,206,'Supraskapular fossa','middle')+sT(186,160,'SSA','start')+sT(150,160,'SSS','end')+sT(126,182,'LA','end')},
    pecs:{t:'PECS (interpektoral + pektoserratus)',c:'Lineer prob, 3–4. kosta düzeyinde ön aksiller hatta oblik; medial solda. PECS I: LA pektoralis majör ile minör arasına (torakoakromiyal arterin pektoral dalı yanında). PECS II: pektoralis minör ile serratus anterior arasına.',
      a:sB(6,22,46)+sB(22,62,82)+sStr(22,62,104)+sB(62,100,72)+sStr(62,100,94)+sB(100,128,78)+sB(128,220,52)+sP('M0 152L320 152L320 220L0 220Z',28)+sRibs([70,230],132,40),
      b:sSk()+sL('M0 62H320',1.6,182)+sL('M0 100H320',1.6,182)+sL('M110 150H190',2.8,220)+sLen(100,200,62,12)+sLen(150,260,100,12)+sVes(154,58,5,4)+sN(6,10,212,98),
      l:sT(312,44,'Pektoralis majör','end')+sT(312,84,'Pektoralis minör','end')+sT(312,118,'Serratus anterior','end')+sT(150,44,'PECS I','middle')+sT(205,90,'PECS II','middle')+sT(70,168,'Kosta','middle')+sT(150,166,'Plevra','middle')},
    sap:{t:'Serratus anterior plan bloğu',c:'Lineer prob, orta aksiller hatta 4–5. kosta üzerinde; kranial solda. Yüzeyel: LA latissimus dorsi ile serratus anterior arasına (torakodorsal arter yanında). Derin: serratus ile kosta arasına.',
      a:sB(6,22,46)+sB(22,58,82)+sStr(22,58,104)+sB(58,100,74)+sStr(58,100,96)+sB(100,220,54)+sP('M0 132L320 132L320 220L0 220Z',28)+sRibs([80,240],112,42),
      b:sSk()+sL('M0 58H320',1.6,182)+sL('M122 130H198',2.8,220)+sLen(100,210,58,12)+sLen(200,290,100,10)+sVes(150,56,5,4)+sN(310,10,252,98),
      l:sT(6,42,'Latissimus dorsi')+sT(6,84,'Serratus anterior')+sT(150,44,'Yüzeyel','middle')+sT(250,88,'Derin','middle')+sT(80,140,'Kosta','middle')+sT(160,146,'Plevra','middle')},
    spsip:{t:'SPSIP bloğu',c:'Lineer prob, skapula medial kenarında 2–3. kosta üzerinde oblik; kranial solda. İğne in-plane kaudalden kraniyale ilerleyip kostaya temas eder; LA serratus posterior superior kası ile interkostal kaslar arasındaki fasyal plana verilir ve kostalar boyunca yayılır. Trapez ve romboid yüzeyeldedir.',
      a:sB(6,22,46)+sB(22,52,78)+sStr(22,52,100)+sB(52,80,70)+sStr(52,80,92)+sB(80,96,84)+sB(96,220,54)+sP('M0 140L320 140L320 220L0 220Z',28)+sRibs([80,236],114,44),
      b:sSk()+sL('M0 52H320',1.5,178)+sL('M0 80H320',1.5,178)+sL('M0 96H320',1.5,178)+sL('M124 138H192',2.8,220)+sLen(170,290,100,10)+sN(312,12,236,98),
      l:sT(6,40,'Trapez')+sT(6,68,'Romboid')+sT(6,92,'SPS kası')+sT(236,88,'LA','middle')+sT(80,142,'2. kosta','middle')+sT(158,152,'Plevra','middle')},
    rib:{t:'Romboid interkostal blok (RIB)',c:'Lineer prob, skapula medial kenarı ile omurga arasında oblik; skapula solda. LA romboid majör ile interkostal kaslar arasındaki plana verilir.',
      a:sB(6,22,46)+sB(22,50,76)+sStr(22,50,98)+sB(50,92,82)+sStr(50,92,104)+sB(92,220,56)+sP('M0 146L320 146L320 220L0 220Z',28)+sBone('M0 74Q24 70 46 80','M0 74Q24 70 46 80L46 220L0 220Z')+sRibs([130,268],118,40),
      b:sSk()+sL('M46 50H320',1.5,176)+sL('M46 92H320',1.7,184)+sL('M170 144H228',2.8,220)+sLen(150,280,92,12)+sN(312,14,210,92),
      l:sT(312,38,'Trapez','end')+sT(312,74,'Romboid majör','end')+sT(24,96,'Skapula','middle')+sT(210,80,'LA','middle')+sT(130,146,'Kosta','middle')+sT(200,158,'Plevra','middle')},
    mtapa:{t:'M-TAPA (perikondriyal)',c:'Lineer prob, kostal kenar üzerinde sagital oblik; kranial solda. Kostokondral kıkırdak hipoekoik oval; iğne in-plane kıkırdağın alt yüzüne, LA kıkırdak ile transversus abdominis arasına verilir.',
      a:sB(6,26,44)+sB(26,64,82)+sStr(26,64,104)+sB(64,220,64)+sP('M0 104Q160 98 320 106L320 124Q160 116 0 122Z',74)+sB(126,220,60)+sStr(130,214,74),
      b:sSk()+sL('M0 26H320',1.3,165)+sCart(206,82,60,18)+sL('M0 124Q160 116 320 126',2.2,205)+sLen(124,262,102,9)+sN(8,40,150,102),
      l:sT(6,46,'Eksternal oblik / rektus')+sT(206,85,'Kostal kıkırdak','middle')+sT(196,116,'LA','middle')+sT(312,116,'Transversus abd.','end')+sT(160,170,'Karaciğer','middle')},
    ostap:{t:'Oblik subkostal TAP (OSTAP)',c:'Lineer prob, ksifoidin hemen altında kosta kenarına paralel oblik; kraniomedial (ksifoid) sağda. İğne ksifoidin yanından in-plane; LA rektus abdominis ile transversus abdominis arasına verilir, hidrodiseksiyonla kaudolaterale ilerletilir.',
      a:sB(6,26,44)+sB(26,110,84)+sStr(26,110,106)+sB(110,118,50)+sB(118,132,70)+sB(132,220,60)+sStr(136,214,74),
      b:sSk()+sL('M0 26H320',1.3,165)+sL('M0 112Q160 108 320 114',2,198)+sL('M0 132Q160 128 320 134',2.2,205)+sLen(118,250,122,10)+sN(312,12,170,120),
      l:sT(6,70,'Rektus abdominis')+sT(176,126,'LA','middle')+sT(312,148,'Transversus abd.','end')+sT(160,182,'Karaciğer / periton','middle')},
    rsb:{t:'Rektus kılıf bloğu',c:'Lineer prob, göbek düzeyinde transvers; linea alba solda. LA rektus abdominis ile posterior rektus kılıfı arasına verilir; inferior epigastrik arter yakınlığına dikkat.',
      a:sB(6,40,42)+sL('M0 22Q120 26 320 20',.8,110)+sB(40,110,84)+sStr(40,110,106)+sP('M0 40L26 40L22 110L0 110Z',52)+sB(110,220,30)+sL('M0 176Q40 166 80 176T160 176T240 176T320 176',3,170),
      b:sSk()+sL('M0 40H320',1.6,185)+sL('M0 110H320',2,198)+sL('M0 118H320',1.8,185)+sL('M24 40L22 112',2.2,200)+sLen(110,260,110,12)+sVes(210,98,5,4)+sN(312,12,172,106),
      l:sT(12,30,'Linea alba')+sT(312,62,'Rektus abdominis','end')+sT(172,128,'Posterior kılıf / periton','middle')+sT(150,98,'LA','middle')+sT(214,90,'İEA','start')+sT(312,170,'Barsak','end')},
    eoi:{t:'Eksternal oblik interkostal (EOI) bloğu',c:'Lineer prob, ön aksiller hatta 6. kosta üzerinde parasagital; kranial solda. LA eksternal oblik kas ile kosta/interkostal kaslar arasındaki plana verilir.',
      a:sB(6,30,44)+sB(30,64,82)+sStr(30,64,104)+sB(64,220,58)+sP('M0 122L320 122L320 220L0 220Z',28)+sRibs([70,230],88,40),
      b:sSk()+sL('M0 30H320',1.3,165)+sL('M0 64H320',1.7,184)+sL('M112 118H188',2.8,220)+sLen(96,250,66,12)+sN(8,12,150,64),
      l:sT(312,50,'Eksternal oblik','end')+sT(150,56,'LA','middle')+sT(70,116,'6. kosta','middle')+sT(150,110,'İnterkostal','middle')+sT(150,136,'Plevra','middle')},
    rifpb:{t:'Rektointerkostal fasiyal plan bloğu (RIFPB)',c:'Lineer prob, 6–7. kostal kıkırdaklar üzerinde parasagital, rektus lateral kenarına yakın; kranial solda. LA rektus abdominis ile 6.–7. kostal kıkırdaklar arasındaki plana verilir.',
      a:sB(6,26,44)+sB(26,72,84)+sStr(26,72,106)+sB(72,220,62)+sStr(76,126,80)+sB(128,220,56),
      b:sSk()+sL('M0 26H320',1.3,165)+sL('M0 72H320',1.7,186)+sCart(80,98,52,16)+sCart(242,98,52,16)+sL('M0 128H320',2,200)+sLen(110,240,72,12)+sN(8,14,160,72),
      l:sT(6,50,'Rektus abdominis')+sT(160,62,'LA','middle')+sT(80,101,'Kıkırdak','middle')+sT(242,101,'Kıkırdak','middle')+sT(160,104,'İnterkostal','middle')+sT(160,142,'Transversus torasis / periton','middle')},
    ql1:{t:'QL1 (lateral kuadratus lumborum)',c:'Konveks prob, iliak krista üzerinde flankta transvers; lateral solda, posterior sağda. İğne in-plane anterolateralden; LA QL kasının anterolateral kenarına, transversus abdominis aponerozu ile transversalis fasya arasına verilir.',
      a:QLB.a,b:QLB.b+sLA('M176 66Q198 58 208 78Q198 98 180 88Q172 76 176 66Z')+sN(8,30,192,76),l:QLB.l+sT(214,58,'LA','start')},
    ql2:{t:'QL2 (posterior kuadratus lumborum)',c:'Konveks prob, iliak krista üzerinde flankta transvers; lateral solda, posterior sağda. İğne in-plane anterolateralden; LA QL kasının posterior yüzeyine, QL ile latissimus dorsi/ESK arasındaki torakolomber fasya katmanına verilir.',
      a:QLB.a,b:QLB.b+sLen(198,292,72,12)+sN(8,22,244,67),l:QLB.l+sT(296,64,'LA','start')},
    ql3:{t:'QL3 (transmüsküler / anterior kuadratus lumborum, shamrock)',c:'Konveks prob, flank üzerinde transvers, L4 düzeyi; posterior solda. Transvers çıkıntı yonca sapı; QL lateralde, psoas anteriorda, ESK posteriorda. İğne QL kasını geçer; LA QL ile psoas arasına verilir.',
      a:sB(0,220,52)+sP('M0 20L320 20L320 60L0 70Z',70)+'<ellipse cx="264" cy="44" rx="44" ry="22" fill="'+sg(60)+'"/>'+'<ellipse cx="160" cy="104" rx="56" ry="30" fill="'+sg(84)+'"/>'+'<ellipse cx="244" cy="118" rx="42" ry="34" fill="'+sg(72)+'"/>'+'<ellipse cx="66" cy="136" rx="62" ry="34" fill="'+sg(80)+'"/>'+sBone('M128 162L212 152','M128 162L212 152L212 220L128 220Z')+sBone('M252 164Q290 146 320 152','M252 164Q290 146 320 152L320 220L252 220Z'),
      b:sL('M220 44A44 22 0 0 1 308 44',1.6,200)+sL('M246 44H284',2,190)+sLen(196,236,104,10)+sN(8,24,206,104),
      l:sT(160,96,'QL','middle')+sT(250,124,'Psoas','middle')+sT(66,140,'ESK','middle')+sT(170,178,'TP (L4)','middle')+sT(264,22,'Böbrek','middle')+sT(214,94,'LA','start')},
    tfpb:{t:'Transversalis fasya plan bloğu (TFPB)',c:'Lineer veya konveks prob, iliak krista üzerinde transvers, orta-arka aksiller hat; QL sağda. İğne ucu transversus abdominis kasının bittiği uca getirilir; LA kasın ucundan itibaren TA aponevrozu ile transversalis fasya arasına verilir.',
      a:sB(6,28,44)+sB(28,52,80)+sB(52,78,88)+sB(78,100,68)+sStr(28,100,100)+sB(100,220,40)+sP('M246 40L320 30L320 150L240 140Q250 90 246 40Z',80),
      b:sSk()+sL('M0 28H246',1.3,165)+sL('M0 52H246',1.5,180)+sL('M0 78H246',1.5,180)+sL('M0 102H248',2,205)+sL('M246 40Q252 90 240 140',1.6,190)+sLen(140,244,101,10)+sN(8,14,200,98),
      l:sT(6,44,'Eksternal oblik')+sT(6,70,'İnternal oblik')+sT(6,94,'Transversus abd.')+sT(286,96,'QL','middle')+sT(196,90,'LA','middle')+sT(120,120,'Transversalis fasya','middle')+sT(120,170,'Retroperitoneal yağ','middle')},
    peng:{t:'PENG bloğu',c:'Konveks prob, inguinal ligament altında pubik ramusa paralel transvers oblik; lateral solda. AİİS ile iliopubik eminens arasında psoas tendonu; LA tendon ile pubik ramus arasına, kemik üzerine verilir.',
      a:sB(6,26,44)+sB(26,220,62)+sP('M60 70Q160 60 240 76L240 146Q160 150 60 136Z',74)+sStr(70,140,94)+sBone('M0 150Q50 116 104 138Q170 168 236 150Q274 138 320 146','M0 150Q50 116 104 138Q170 168 236 150Q274 138 320 146L320 220L0 220Z'),
      b:sSk()+sL('M60 70Q160 60 240 76',1.5,180)+sLen(146,240,146,10)+'<ellipse cx="192" cy="132" rx="16" ry="6" fill="'+sg(210)+'"/>'+sVes(264,74,13,12,1)+sNerve(228,90,9,6)+sN(8,30,176,146),
      l:sT(52,120,'AİİS','middle')+sT(286,136,'İPE','middle')+sT(150,96,'İliopsoas','middle')+sT(192,122,'Psoas tendonu','middle')+sT(264,56,'FA','middle')+sT(228,106,'FS','middle')+sT(200,176,'LA','middle')}
  });
  var USGRX=[['mtapa',/M-TAPA/],['ostap',/OSTAP|blik subkostal TAP|ubkostal TAP/i],['rifpb',/ektointerkostal|RIFPB/i],['rsb',/ektus kılıf/i],['eoi',/\bEOI\b|xternal oblique intercostal/i],['spsip',/SPSIP/],['rib',/omboid interkostal|\(RIB\)/i],['pecs1',/PECS ?I\b|PECS 1\b|nterpektoral|nterpectoral|Torasik duvar|horacic wall/i],['pecs2',/PECS ?II\b|PECS 2\b|pektoserratus|pectoserratus|\(PECS\)/i],['sap',/erratus anterior/i],['ql1',/uadratus lumborum|\bQL\b/i],['ql2',/uadratus lumborum|\bQL\b/i],['ql3',/uadratus lumborum|\bQL\b/i],['tfpb',/ransversalis fasya|TFPB/i],['peng',/PENG/],['isb',/nterskalen/i],['scb',/upraklaviküler (brakiyal|blok)|interskalen, supraklaviküler/i],['icb',/nfraklavik/i],['axb',/ksiller brakiyal|infraklaviküler, aksiller/i],['ssn',/^(?!.*nterior supras[ck]apular).*upras[ck]apular/i],['ssna',/nterior supras[ck]apular/i],['axn',/ksiller sinir blo|\+ aksiller sinir/i],['esp',/\bESP\b(?! ile)|rector spinae/i],['tap',/\bTAP\b/],['pvb',/aravertebral(?! blokla)/i],['fib',/fas(i)?ya iliaka/i],['acb',/d+uktör kanal(?!ın proksimali)/i],['pop',/opliteal(?! siyatiğe ek)/i],['saphen',/afen (sinir|blok)|[±+] safen/i],['ipack',/IPACK/i],['ii',/lioinguinal|liohipogastrik/i],['sgb',/tellat/i],['scpb',/üzeyel servikal pleksus/i],['scp',/^(?!(İki taraflı )?yüzeyel servikal pleksus bloğu$).*ervikal pleksus/i],['shp',/hipogastrik pleksus/i]];
  Object.assign(USGS,{
    ccb:{t:'Kostoklaviküler blok',c:'Lineer prob, klavikulanın hemen altında ona paralel, hafif sefalad eğik; lateral solda. Üç kord subklavius ile serratus anterior arasında, aksiller arterin lateralinde küme halinde; iğne in-plane lateralden kümenin ortasına, LA üç kordu birlikte sarar.',
      a:sB(6,24,46)+sB(24,220,56)+sB(24,64,82)+sStr(24,64,104)+'<ellipse cx="232" cy="74" rx="72" ry="11" fill="'+sg(78)+'"/>'+sB(140,164,76)+sStr(140,164,96)+sB(170,220,30),
      b:sSk()+sL('M0 64H320',1.6,180)+sL('M0 168Q160 162 320 166',3,225)+sLA('M134 96Q160 80 182 98Q182 124 158 126Q134 120 134 96Z')+sNerve(150,98,7,5)+sNerve(166,92,7,5)+sNerve(166,112,7,5)+sVes(202,100,12,11,1)+sVn(252,104,15,9)+sN(6,40,154,100),
      l:sT(6,44,'Pektoralis majör')+sT(250,62,'Subklavius','middle')+sT(140,90,'LK','end')+sT(178,86,'PK')+sT(152,128,'MK','end')+sT(202,124,'AA','middle')+sT(252,124,'AV','middle')+sT(6,152,'Serratus anterior')+sT(312,182,'Plevra','end')},
    cpb:{t:'Klavipektoral fasyal plan bloğu',c:'Lineer prob, klavikulanın kısa ekseninde (kırığın medial ve lateralinde); kaudal solda. Klavikula parlak kavisli kemik çizgisi ve altında akustik gölge; iğne in-plane kaudalden kemiğe değene dek, LA fasya ile periost arasında kemiğin üst yüzeyine yayılır.',
      a:sB(6,24,46)+sB(24,220,50)+sB(24,46,84)+sStr(24,46,104)+'<ellipse cx="62" cy="120" rx="66" ry="34" fill="'+sg(80)+'"/>'+'<ellipse cx="272" cy="118" rx="56" ry="30" fill="'+sg(74)+'"/>'+sBone('M110 112Q160 82 210 112','M110 112Q160 82 210 112L210 220L110 220Z'),
      b:sSk()+sL('M104 104Q160 70 216 104',1.3,170)+sLA('M110 106Q160 74 210 106Q160 86 110 106Z')+sN(6,40,128,98),
      l:sT(6,38,'Platisma')+sT(62,124,'Pektoralis majör','middle')+sT(272,122,'Deltoid / trapez','middle')+sT(160,150,'Klavikula','middle')+sT(160,72,'Klavipektoral fasya','middle')+sT(108,96,'LA','end')},
    ftb:{t:'Femoral üçgen bloğu',c:'Lineer prob, uyluğun anteromedialinde enine; lateral solda. Sartoriusun medial kenarı adduktör longusun medial kenarıyla kesişmeden hemen proksimalde; safen sinir ve vastus medialis siniri femoral arterin lateralinde, sartorius altında. İğne in-plane lateralden, LA arterin lateraline.',
      a:sB(6,28,46)+sB(28,220,54)+'<ellipse cx="168" cy="54" rx="80" ry="22" fill="'+sg(86)+'"/>'+'<ellipse cx="62" cy="122" rx="68" ry="44" fill="'+sg(78)+'"/>'+'<ellipse cx="272" cy="124" rx="50" ry="44" fill="'+sg(82)+'"/>'+sStr(36,70,100)+sBone('M14 178Q80 166 146 178','M14 178Q80 166 146 178L146 220L14 220Z'),
      b:sSk()+sLA('M128 92Q152 82 164 94Q158 106 136 104Q126 100 128 92Z')+sNerve(132,96,5,4)+sNerve(150,92,5,4)+sVes(170,100,10,9,1)+sVn(190,116,12,8)+sN(6,36,144,92),
      l:sT(168,48,'Sartorius','middle')+sT(62,124,'Vastus medialis','middle')+sT(272,126,'Adduktör longus','middle')+sT(80,198,'Femur','middle')+sT(146,84,'SS','end')+sT(130,114,'VMS','end')+sT(182,94,'FA')+sT(204,122,'FV')},
    gnb:{t:'Genikülar sinir bloğu, superomedial',c:'Lineer prob, dizin medialinde koronal; proksimal solda. Femur metafiz-diyafiz bileşkesinde kemik kortikal çizgisi; superomedial genikülar arter kemiğe komşu (Doppler). İğne kemik temasına kadar; LA vastus medialis ile kemik arasında yayılır.',
      a:sB(6,28,46)+sB(28,220,52)+sB(28,76,84)+sStr(28,76,104)+sBone('M0 120Q120 116 190 104Q250 92 320 90','M0 120Q120 116 190 104Q250 92 320 90L320 220L0 220Z'),
      b:sSk()+sL('M0 76H320',1.4,170)+sLA('M110 110Q150 98 184 104Q150 114 110 110Z')+sVes(154,106,4,3,1)+sN(30,30,140,104),
      l:sT(6,58,'Vastus medialis')+sT(140,100,'SMGA','end')+sT(60,150,'Femur metafizi','middle')+sT(250,128,'Medial epikondil','middle')+sT(186,96,'LA','start')},
    fnb:{t:'Femoral sinir bloğu, inguinal kıvrım',c:'Lineer prob, inguinal kıvrımda enine; lateral solda. Femoral sinir fasya iliakanın altında, iliopsoasın üzerinde, femoral arterin lateralinde üçgen hiperekoik yapı. İğne in-plane lateralden fasya iliakayı geçer; LA siniri fasya altında sarar.',
      a:sB(6,24,46)+sB(24,220,50)+'<ellipse cx="80" cy="128" rx="82" ry="40" fill="'+sg(82)+'"/>'+'<ellipse cx="270" cy="146" rx="50" ry="26" fill="'+sg(78)+'"/>'+sBone('M20 182Q90 166 170 182','M20 182Q90 166 170 182L170 220L20 220Z'),
      b:sSk()+sL('M0 38H320',1.2,160)+sL('M6 84Q90 82 180 84',1.6,190)+sLA('M126 88Q148 80 170 88Q150 98 126 88Z')+'<path d="M132 88L148 82L164 90Z" fill="'+sg(190)+'"/>'+sVes(196,74,11,10,1)+sVn(230,80,14,9)+sN(6,46,130,88),
      l:sT(80,132,'İliopsoas','middle')+sT(270,150,'Pektineus','middle')+sT(96,204,'Femur başı','middle')+sT(40,34,'Fasya lata','middle')+sT(40,80,'Fasya iliaka','middle')+sT(148,104,'FS','middle')+sT(196,62,'FA','middle')+sT(234,66,'FV','middle')},
    ankle:{t:'Ayak bileği bloğu, tibial sinir',c:'Lineer prob, medial malleol ile Aşil arasında enine; anterior solda. Tibial sinir fleksör retinakulumun derininde, posterior tibial arter ve venlerin posteriorunda bal peteği görünümlü. İğne in-plane posteriordan (veya out-of-plane), LA siniri sarar; prob basıncı en az tutulur.',
      a:sB(6,20,46)+sB(20,220,52)+sBone('M0 70Q40 60 70 90','M0 70Q40 60 70 90L70 220L0 220Z')+'<ellipse cx="202" cy="126" rx="56" ry="24" fill="'+sg(78)+'"/>'+'<ellipse cx="290" cy="80" rx="30" ry="14" fill="'+sg(120)+'"/>',
      b:sSk()+sL('M56 44Q180 40 300 46',1.4,175)+'<ellipse cx="88" cy="70" rx="10" ry="8" fill="'+sg(150)+'"/>'+'<ellipse cx="114" cy="68" rx="8" ry="7" fill="'+sg(150)+'"/>'+sLA('M162 72Q182 58 204 72Q196 88 178 88Q160 84 162 72Z')+sVes(156,68,6,6)+sVn(144,72,4,3)+sVn(170,72,4,3)+sNerve(184,76,9,7)+sN(314,30,196,74),
      l:sT(30,118,'Malleol','middle')+sT(88,92,'TP','middle')+sT(116,92,'FDL','middle')+sT(152,58,'PTA','middle')+sT(196,94,'TS','middle')+sT(202,130,'FHL','middle')+sT(290,104,'Aşil','middle')+sT(250,38,'Retinakulum','middle')},
    tlip:{t:'TLIP bloğu, L3 transvers',c:'Lineer veya konveks prob, L3 düzeyinde orta hattın 2–3 cm lateralinde enine; medial solda. Medialden laterale multifidus, longissimus ve iliokostalis; aralarında hiperekoik fasya çizgileri. İğne in-plane lateralden; klasikte LA multifidus ile longissimus arasını ayırır, modifiyede longissimus ile iliokostalis arasına verilir.',
      a:sB(6,20,46)+sB(20,220,50)+'<ellipse cx="66" cy="98" rx="46" ry="46" fill="'+sg(80)+'"/>'+'<ellipse cx="162" cy="94" rx="50" ry="44" fill="'+sg(86)+'"/>'+'<ellipse cx="262" cy="88" rx="54" ry="38" fill="'+sg(80)+'"/>'+sBone('M0 40L18 40L18 160L0 160','M0 40L18 40L18 220L0 220Z')+sBone('M18 160Q120 154 200 146Q260 140 320 146','M18 160Q120 154 200 146Q260 140 320 146L320 220L18 220Z'),
      b:sSk()+sL('M0 32H320',1.6,185)+sL('M112 52Q114 100 112 146',1.2,170)+sL('M212 52Q214 92 214 132',1.2,170)+sLA('M106 60Q120 98 106 140Q100 98 106 60Z')+sN(314,26,112,96),
      l:sT(12,190,'SP','middle')+sT(66,100,'Multifidus','middle')+sT(162,96,'Longissimus','middle')+sT(262,90,'İliokostalis','middle')+sT(160,28,'Torakolomber fasya','middle')+sT(160,180,'Lamina / TP','middle')+sT(100,150,'LA','end')}
  });
  USGRX.push(['ccb',/ostoklaviküler/i],['cpb',/lavipektoral/i],['ftb',/emoral üçgen/i],['gnb',/enikülar/i],['fnb',/emoral (sinir )?blo|emoral \+ siyatik/i],['ankle',/^Ayak bileği bloğu/],['pasc',/arasartoryal|PASC/i],['icb',/radius kırığı: brakiyal pleksus/i],['axb',/radius kırığı: brakiyal pleksus/i],['fnb',/emoral sinir \+ siyatik/i],['pop',/emoral sinir \+ siyatik|öroaksiyel veya periferik blok/i],['spinal',/öroaksiyel veya periferik blok/i],['epidural',/pidural(?!.*(adjuvan|esketamin|deksmedetomidin))/i],['spinal',/\bSpinal\b|\bspinal (anestezi|ile)|ntratekal (morfin|opioid)/i],['icnb',/nterkostal sinir bloğu/i],['itp',/ntertransvers/i],['lpb',/umbar pleksus|omber pleksus/i],['sci',/^Siyatik sinir bloğu|siyatik sinir bloğu$/i],['tlip',/TLIP/]);
  /* USGRX Türkçe blok adlarına göre yazılmıştır; İngilizcede aynı bloğun Türkçe adı (D.__ntr) kullanılır */
  function usgKeys(n){n=(D.__ntr&&D.__ntr[n])||n;return USGRX.filter(function(r){return r[1].test(n)}).map(function(r){return r[0]})}
  function usgRow(n,ph){var rk=Object.keys(USGMAP).filter(function(k){return USGMAP[k]===n});usgKeys(n).forEach(function(k){if(rk.indexOf(k)<0)rk.push(k)});return rk.length?'<div class="anim">'+rk.map(usgSim).join('')+'</div>':ph}
  Object.assign(USGS,{
    pop:{t:'Popliteal siyatik blok, bifurkasyon düzeyi',c:'Lineer prob, popliteal fossada transvers; lateral solda. Tibial ve kommon peroneal sinir ortak paranöral kılıf içinde; iğne in-plane lateralden, LA kılıf içinde iki siniri çevreler.',
      a:sB(6,30,46)+sB(30,220,56)+'<ellipse cx="70" cy="90" rx="82" ry="40" fill="'+sg(84)+'"/>'+'<ellipse cx="262" cy="92" rx="70" ry="42" fill="'+sg(80)+'"/>'+sStr(56,130,74)+sBone('M40 192Q160 178 280 194','M40 192Q160 178 280 194L280 220L40 220Z'),
      b:sSk()+sLA('M148 92Q188 60 232 84Q238 116 190 120Q150 116 148 92Z')+sNerve(176,92,10,8)+sNerve(208,88,12,9)+'<ellipse cx="200" cy="142" rx="12" ry="8" fill="#060606" stroke="'+sg(140)+'" stroke-width=".8"/>'+sVes(214,162,11,10,1)+sN(6,44,192,78),
      l:sT(10,72,'Biseps femoris')+sT(312,72,'Semimembranöz','end')+sT(176,76,'OPS','middle')+sT(208,72,'TS','middle')+sT(216,140,'PV','start')+sT(230,164,'PA','start')+sT(160,210,'Femur','middle')+sT(240,104,'LA','start')},
    ii:{t:'İlioinguinal / iliohipogastrik blok, SİAS medialinde',c:'Lineer prob, SİAS ile göbeği birleştiren çizgide oblik; lateral sağda (SİAS ve akustik gölgesi). Sinirler internal oblik ile transversus abdominis arasında; iğne in-plane medialden, LA bu planda sinirleri çevreler.',
      a:sB(6,40,42)+sB(40,66,80)+sStr(40,66,105)+sB(66,104,90)+sStr(66,104,112)+sB(104,124,66)+sStr(104,124,92)+sB(126,220,26)+sBone('M262 70Q290 52 320 50','M262 70Q290 52 320 50L320 220L262 220Z'),
      b:sSk()+sL('M0 40H262',1.6,185)+sL('M0 66H262',1.6,185)+sL('M0 104H262',1.8,190)+sL('M0 126H262',2.2,205)+sLA('M160 104Q200 92 240 104Q200 114 160 104Z')+sNerve(204,104,7,5)+sNerve(228,104,7,5)+sVes(248,110,4,3)+sN(8,8,176,100),
      l:sT(6,58,'Eksternal oblik')+sT(6,92,'İnternal oblik')+sT(6,118,'Transversus abd.')+sT(6,152,'Periton / barsak')+sT(292,42,'SİAS','middle')+sT(200,92,'İH','end')+sT(232,92,'İİ','start')+sT(216,124,'LA','middle')},
    sgb:{t:'Stellat ganglion bloğu, C6 transvers',c:'Lineer prob, C6 düzeyinde transvers; medial solda. Hedef longus kolli önünde, prevertebral fasyanın altı; iğne in-plane lateralden, İJV ve karotisin arkasından geçer. Tiroid ve vertebral damarlar Doppler ile kontrol edilir.',
      a:sB(0,220,30)+sB(6,30,46)+'<ellipse cx="250" cy="44" rx="80" ry="15" fill="'+sg(88)+'"/>'+sStr(30,60,104)+'<ellipse cx="50" cy="84" rx="58" ry="32" fill="'+sg(112)+'"/>'+'<ellipse cx="150" cy="152" rx="52" ry="17" fill="'+sg(72)+'"/>'+sStr(136,168,96)+sBone('M90 180Q150 170 210 178Q236 160 262 170','M90 180Q150 170 210 178Q236 160 262 170L262 220L90 220Z'),
      b:sSk()+sL('M100 134Q150 128 214 136',1.4,190)+sLA('M118 134Q160 124 204 134Q160 142 118 134Z')+sNerve(146,130,5,4)+sVes(160,86,15,15,1)+sVn(206,80,20,11)+sN(312,60,198,132),
      l:sT(250,40,'SKM','middle')+sT(50,86,'Tiroid','middle')+sT(160,62,'KA','middle')+sT(210,62,'İJV','middle')+sT(150,164,'Longus kolli','middle')+sT(176,150,'LA','middle')+sT(140,124,'SZ','end')+sT(150,206,'C6','middle')},
    scp:{t:'Servikal pleksus bloğu, C4 transvers',c:'Lineer prob, C4 düzeyinde SKM’nin arka kenarının orta noktasında transvers; medial solda. İğne in-plane lateralden; uç SKM’nin derin yüzü ile prevertebral fasya arasında. LA bu planda ince tabaka hâlinde yayılır; prevertebral fasya geçilmez.',
      a:sB(0,220,30)+sB(6,30,46)+'<ellipse cx="200" cy="50" rx="100" ry="16" fill="'+sg(88)+'"/>'+'<ellipse cx="150" cy="120" rx="34" ry="22" fill="'+sg(70)+'"/>'+'<ellipse cx="250" cy="116" rx="44" ry="26" fill="'+sg(72)+'"/>'+sStr(100,140,96)+sBone('M110 186Q160 176 210 184','M110 186Q160 176 210 184L210 220L110 220Z'),
      b:sSk()+sL('M100 70Q200 66 300 72',1.4,200)+sL('M90 92Q200 90 310 94',1.2,170)+sLA('M210 80Q250 72 292 80Q250 88 210 80Z')+sNerve(262,78,5,4)+sNerve(242,80,5,4)+sVes(56,90,14,14,1)+sVn(90,76,18,10)+sN(312,40,252,79),
      l:sT(200,46,'SKM','middle')+sT(56,70,'KA','middle')+sT(92,62,'İJV','middle')+sT(150,124,'AS/OS','middle')+sT(250,120,'LS','middle')+sT(250,96,'LA','middle')+sT(160,206,'C4','middle')},
    scpb:{t:'Yüzeyel servikal pleksus bloğu, transvers',c:'Lineer prob, orta boyunda SKM arka kenarı üzerinde transvers; medial solda. LA SKM arka kenarında deri altına, yüzeyel servikal fasyanın (YSF) üstüne verilir. İğne lateralden in-plane, yüzeyel ilerler.',
      a:sB(0,220,30)+sB(6,30,46)+'<ellipse cx="150" cy="44" rx="104" ry="14" fill="'+sg(88)+'"/>'+sStr(30,58,104)+'<ellipse cx="252" cy="132" rx="70" ry="15" fill="'+sg(72)+'"/>'+sStr(118,148,96)+sBone('M150 166Q180 156 212 164','M150 166Q180 156 212 164L212 220L150 220Z'),
      b:sSk()+sL('M20 62Q150 68 320 58',1.5,200)+sL('M90 112Q200 100 320 108',1.5,200)+sVes(70,84,14,14,1)+sVn(104,76,16,9)+sNerve(230,80,4,3)+sNerve(242,86,3,3)+sLA('M240 50Q264 43 292 50Q264 58 240 50Z')+sN(316,38,252,50),
      l:sT(150,40,'SKM','middle')+sT(70,110,'KA','middle')+sT(104,96,'İJV','middle')+sT(252,136,'Orta skalen','middle')+sT(181,180,'TÇ','middle')+sT(316,56,'YSF','end')+sT(316,104,'PVF','end')+sT(266,40,'LA','middle')},
    saphen:{t:'Safen sinir bloğu, distal uyluk',c:'Lineer prob, distal uyluk medialinde transvers (adduktör kanal distali); lateral solda. Safen sinir sartorius altında, inen genikuler artere komşu; LA sartorius altında siniri çevreler.',
      a:sB(6,26,46)+sB(26,220,62)+'<ellipse cx="70" cy="130" rx="80" ry="50" fill="'+sg(80)+'"/>'+'<ellipse cx="280" cy="132" rx="62" ry="46" fill="'+sg(76)+'"/>'+'<ellipse cx="200" cy="58" rx="92" ry="28" fill="'+sg(88)+'"/>'+sStr(34,84,104)+sBone('M0 198Q60 178 140 194','M0 198Q60 178 140 194L140 220L0 220Z'),
      b:sSk()+sL('M108 58Q200 22 292 58Q260 86 200 88Q140 86 108 58',1.4,185)+sLen(170,244,92,10)+'<circle cx="204" cy="92" r="4" fill="'+sg(205)+'"/>'+sVes(226,96,5,4)+sN(8,30,198,90),
      l:sT(200,58,'Sartorius','middle')+sT(14,140,'Vastus medialis')+sT(300,140,'Grasilis','middle')+sT(196,84,'SS','end')+sT(236,92,'İGA','start')+sT(210,112,'LA','middle')+sT(60,210,'Femur','middle')},
    ipack:{t:'IPACK bloğu, femur kondilleri düzeyi',c:'Konveks veya lineer prob, diz arkasında transvers, kondiller düzeyi; medial solda. İğne in-plane medialden, popliteal arter ile femur arasına; LA diz kapsülünün arkasında yayılır.',
      a:sB(6,30,46)+sB(30,220,56)+'<ellipse cx="80" cy="86" rx="80" ry="36" fill="'+sg(80)+'"/>'+'<ellipse cx="256" cy="86" rx="70" ry="36" fill="'+sg(84)+'"/>'+sBone('M0 192Q70 148 150 172Q170 178 190 172Q260 148 320 190','M0 192Q70 148 150 172Q170 178 190 172Q260 148 320 190L320 220L0 220Z'),
      b:sSk()+sLen(120,230,170,9)+sVes(172,144,11,10,1)+'<ellipse cx="198" cy="134" rx="10" ry="7" fill="#060606" stroke="'+sg(140)+'" stroke-width=".8"/>'+sNerve(168,104,9,7)+sN(6,132,170,170),
      l:sT(80,90,'Semimembranöz','middle')+sT(256,90,'Biseps femoris','middle')+sT(172,148,'PA','middle')+sT(212,132,'PV','start')+sT(182,104,'TS','start')+sT(60,206,'Medial kondil','middle')+sT(270,206,'Lateral kondil','middle')+sT(176,188,'LA','middle')}
  });
  var USGKEY={};
  Object.keys(USGMAP).forEach(function(k){if(!USGKEY[USGMAP[k]])USGKEY[USGMAP[k]]=k});
  function CZDATA(){
    var LAT=['lateral','medial'],MED=['medial','lateral'],KR=['kranial','kaudal'];
    function fatTop(y){return ['band','f',8,y]}
    return {
    isb:{t:'İnterskalen blok',tu:'İnterskalen blok, C5–C7 transvers',o:MED,
      el:[fatTop(28),['path','m','M0 28L190 28Q170 62 0 76Z'],['ell','m2',128,140,40,58],['ell','m',318,138,92,62],['line','fs','M0 78Q160 66 200 34'],['bone','M90 204Q200 186 320 204',90,320],['ell','v',70,98,24,12],['ell','a',42,132,16,15],['ell','n',206,104,9,8],['ell','n',210,132,10,9],['ell','n',214,160,10,9]],
      la:'M182 92Q224 84 226 128Q226 176 190 178Q172 132 182 92Z',nd:[412,52,224,122],
      lb:[[40,46,'SKM'],[128,144,'ASK','middle'],[318,142,'OSK','middle'],[194,108,'C5','end'],[196,136,'C6','end'],[198,164,'C7','end'],[70,86,'İJV','middle'],[42,158,'KA','middle'],[250,190,'C7 TP','middle'],[244,92,'LA']],
      cap:'Boyun, krikoid kıkırdak düzeyinin altında enine kesit. Kökler (C5–C7) ön skalen (medialde) ile orta skalen (lateralde) arasında dizilir; karotis ve internal juguler ven medialde kalır. İğne lateralden orta skalenden geçer; enjektat kökler çevresinde, iki skalen arasında yayılır.',
      c:'Lineer prob, boyunda transvers; medial solda. Kökler ön ve orta skalen arasında hipoekoik "trafik ışığı" dizisi. İğne in-plane lateralden; LA kökleri çevreler.'},
    scb:{t:'Supraklaviküler blok',tu:'Supraklaviküler blok, koronal oblik',o:LAT,
      el:[fatTop(26),['path','m','M0 26L120 26Q100 84 0 112Z'],['bone','M110 188Q220 164 330 186',110,330],['line','pl','M0 200Q60 196 110 192'],['line','pl','M330 190Q380 196 420 200'],['ell','a',292,146,22,20],
        ['ell','n',168,120,8,7],['ell','n',186,112,8,7],['ell','n',202,124,8,7],['ell','n',176,138,8,7],['ell','n',196,142,8,7],['ell','n',214,148,8,7],['ell','n',158,140,7,6]],
      la:'M146 118Q190 96 232 128Q240 172 196 170Q150 162 146 118Z',nd:[8,70,180,162],
      lb:[[40,60,'Orta skalen','middle'],[186,100,'Pleksus','middle'],[292,120,'SA','middle'],[220,204,'1. kosta','middle'],[400,182,'Plevra','end'],[142,158,'LA','end']],
      cap:'Supraklaviküler fossada koronal oblik kesit. Pleksus "üzüm salkımı" halinde subklavyen arterin lateralinde, birinci kostanın üzerindedir; plevra kostanın iki yanında derindedir. Enjektat pleksus ile kosta arasındaki köşeden ("köşe cebi") başlayarak salkımı sarar.',
      c:'Lineer prob, supraklaviküler fossada koronal oblik; lateral solda. Pleksus subklavyen arterin lateralinde; birinci kosta parlak çizgi ve akustik gölge, plevra kayan parlak çizgi. İğne in-plane lateralden köşe cebine.'},
    icb:{t:'İnfraklaviküler blok',tu:'İnfraklaviküler blok, parasagital',o:KR,
      el:[fatTop(28),['band','m',28,78],['band','m2',80,118],['band','m2',186,198],['line','pl','M0 202Q210 198 420 202'],['band','lu',203,220],['ell','a',212,140,16,15],['ell','v',272,152,14,11],['ell','n',190,120,8,6],['ell','n',214,174,8,6],['ell','n',238,156,7,5]],
      la:'M184 138Q184 186 214 186Q246 184 248 150Q236 180 214 180Q194 178 190 138Z',nd:[8,32,204,162],
      lb:[[8,54,'Pektoralis majör'],[8,100,'Pektoralis minör'],[212,144,'AA','middle'],[272,156,'AV','middle'],[180,114,'LK','end'],[214,188,'PK','middle'],[248,176,'MK'],[8,184,'Serratus anterior'],[300,212,'Plevra','middle']],
      cap:'Korakoidin medialinde parasagital kesit, kranial solda. Kordlar aksiller arter çevresindedir: lateral kord kraniyalde, posterior kord arterin arkasında, medial kord arter ile ven arasında. İğne arterin arkasına (saat 6) ilerler; enjektat arteri U biçiminde sarar.',
      c:'Lineer prob, korakoidin medialinde parasagital; kranial solda. İğne in-plane kranialden arterin arkasına; LA arteri U biçiminde sarar ve üç kordu kapsar.'},
    ccb:{t:'Kostoklaviküler blok',tu:'Kostoklaviküler blok',o:LAT,
      el:[fatTop(28),['band','m',28,80],['ell','m2',318,96,96,13],['band','m2',160,186],['line','pl','M0 188Q210 182 420 188'],['band','lu',189,220],['ell','a',268,130,15,14],['ell','v',334,134,20,12],['ell','n',196,136,9,7],['ell','n',212,118,9,7],['ell','n',220,140,9,7]],
      la:'M176 128Q200 102 236 122Q240 150 208 154Q178 150 176 128Z',nd:[8,50,208,129],
      lb:[[8,56,'Pektoralis majör'],[320,90,'Subklavius','middle'],[184,142,'LK','end'],[226,110,'PK'],[232,156,'MK'],[268,154,'AA','middle'],[334,154,'AV','middle'],[8,176,'Serratus anterior'],[300,208,'Plevra','middle']],
      cap:'İnfraklaviküler fossada klavikulaya paralel kesit. Lateral, posterior ve medial kordlar subklavius ile serratus anterior arasındaki kostoklaviküler aralıkta, aksiller arterin lateralinde küme halindedir. İğne lateralden kümenin ortasına; enjektat üç kordu birlikte sarar.',
      c:'Lineer prob, klavikulanın hemen altında ona paralel, hafif sefalad eğik; lateral solda. Kordlar aksiller arterin lateralinde küme halinde. İğne in-plane lateralden; LA kümenin ortasından yayılır.'},
    axb:{t:'Aksiller blok',tu:'Aksiller blok, transvers',o:LAT,
      el:[fatTop(24),['band','m',24,76],['ell','m2',70,128,74,32],['line','fs','M0 172Q210 180 420 168'],['band','m',176,220],['ell','a',212,122,14,13],['ell','v',262,104,11,8],['ell','v',264,144,10,7],['ell','n',182,106,9,7],['ell','n',262,84,8,6],['ell','n',214,154,8,6],['ell','n',78,128,8,6]],
      la:'M160 118Q208 80 260 114Q262 160 212 164Q160 158 160 118Z',nd:[8,50,190,124],
      lb:[[8,50,'Biseps'],[70,104,'Korakobrakiyal','middle'],[8,198,'Triseps / konjoint tendon'],[212,126,'AA','middle'],[172,100,'M','end'],[276,82,'U'],[214,174,'R','middle'],[78,148,'MK','middle'],[278,150,'AV']],
      cap:'Aksillada enine kesit. Median, ulnar ve radial sinir aksiller arter çevresinde; muskulokutan sinir korakobrakiyal kas içindedir. Konjoint tendon radial sinirin derininde parlak bir çizgi oluşturur. Enjektat her sinirin çevresine ayrı ayrı verilir.',
      c:'Lineer prob, aksillada transvers; lateral solda. İğne in-plane lateralden; LA arter çevresindeki sinirleri ve korakobrakiyal kastaki muskulokutan siniri ayrı ayrı sarar.'},
    ssn:{t:'Supraskapular sinir bloğu (posterior)',tu:'Supraskapular sinir bloğu, posterior fossa',o:MED,
      el:[fatTop(26),['band','m',26,62],['band','m2',62,160],['bone','M0 150Q210 224 420 140',0,420],['ell','a',224,180,7,6],['ell','n',206,182,5,4]],
      la:'M150 184Q214 152 290 178Q214 196 150 184Z',nd:[8,34,205,170],
      lb:[[8,46,'Trapez'],[8,110,'Supraspinatus'],[232,174,'SSA'],[198,176,'SSS','end'],[300,204,'Supraspinöz fossa','middle']],
      cap:'Spina skapulanın üzerinde koronal kesit. Supraskapular sinir ve arter fossa tabanında, supraspinatusun altında seyreder; enjektat kas ile kemik arasına verilir.',
      c:'Lineer prob, spina skapula üzerinde koronal; medial solda. İğne in-plane medialden laterale, fossa tabanına; LA supraspinatus ile kemik arasında yayılır.'},
    cpb:{t:'Klavipektoral fasyal plan bloğu',tu:'Klavipektoral fasyal plan bloğu',o:['kaudal','kranial'],
      el:[fatTop(40),['band','m',40,62],['ell','m2',80,150,84,40],['ell','m',356,148,70,34],['rbone',210,132,58,40],['ell','m2',206,196,40,10],['line','fs','M140 116Q210 82 280 116']],
      la:'M152 108Q210 50 268 108Q210 80 152 108Z',nd:[8,52,180,90],
      lb:[[8,54,'Platisma'],[80,154,'Pektoralis majör','middle'],[356,152,'Deltoid / trapez','middle'],[210,150,'Klavikula','middle'],[206,214,'Subklavius','middle'],[300,98,'Klavipektoral fasya'],[150,104,'LA','end']],
      cap:'Klavikulanın kısa ekseninde kesit; kırık hattının medial ve lateralinde ayrı ayrı yapılır. Klavipektoral fasya klavikulanın üst yüzeyini sarar; iğne kemiğe değene dek ilerler, enjektat fasya ile periost arasında yayılır. Deri için ayrıca supraklaviküler sinir bloğu gerekebilir.',
      c:'Lineer prob, klavikulanın kısa ekseninde; kaudal solda. Klavikula parlak kavisli çizgi ve akustik gölge. İğne in-plane kaudalden kemiğe; LA fasya ile periost arasında kemiğin üst yüzeyine yayılır.'},
    pecs1:{t:'PECS I (interpektoral)',tu:'PECS I',o:MED,
      el:[fatTop(26),['band','m',26,68],['path','m2','M90 78L420 78L420 110L140 110Q100 100 90 78Z'],['band','m',120,150],['rbone',120,158,60,16],['rbone',330,156,60,16],['path','m2','M180 150L270 150L270 172L180 172Z'],['line','pl','M180 178Q225 174 270 176'],['ell','a',210,73,4,3]],
      la:'M150 73Q216 63 286 73Q216 83 150 73Z',nd:[8,30,214,72],
      lb:[[8,48,'Pektoralis majör'],[300,94,'Pektoralis minör','middle'],[8,136,'Serratus anterior'],[120,186,'3. kosta','middle'],[330,184,'4. kosta','middle'],[222,66,'TAA'],[290,60,'LA (PECS I)']],
      cap:'Klavikulanın lateral 1/3\'ü altında, 3. kosta düzeyinde oblik kesit. Enjektat pektoralis majör ile minör arasına, torakoakromiyal arterin (TAA) pektoral dalı yanına verilir; hedef medial ve lateral pektoral sinirlerdir. Cilt anestezisi beklenmez; göğüs kaslarının gerilmesiyle ilgili ağrıda (ekspander, subpektoral protez) kullanılır.',
      c:'Lineer prob, klavikula lateral 1/3\'ü altında oblik; medial solda. İğne in-plane medialden laterale; LA pektoralis majör ile minör arasında, TAA pektoral dalının yanında açılır.'},
    pecs2:{t:'PECS II (interpektoral + pektoserratus)',tu:'PECS II',o:MED,
      el:[fatTop(26),['band','m',26,68],['path','m2','M90 78L420 78L420 110L140 110Q100 100 90 78Z'],['band','m',120,150],['rbone',120,158,60,16],['rbone',330,156,60,16],['path','m2','M180 150L270 150L270 172L180 172Z'],['line','pl','M180 178Q225 174 270 176'],['ell','a',210,73,4,3]],
      la:'M150 73Q216 63 286 73Q216 83 150 73Z M220 115Q300 105 380 115Q300 125 220 115Z',nd:[8,32,336,114],
      lb:[[8,48,'Pektoralis majör'],[300,94,'Pektoralis minör','middle'],[8,136,'Serratus anterior'],[120,186,'3. kosta','middle'],[330,184,'4. kosta','middle'],[222,66,'TAA'],[390,124,'LA (PECS II)','end']],
      cap:'Ön aksiller hatta 3–4. kosta düzeyinde oblik kesit. PECS I: enjektat pektoralis majör ile minör arasına, torakoakromiyal arterin pektoral dalı yanında. PECS II: ikinci enjeksiyon pektoralis minör ile serratus anterior arasına.',
      c:'Lineer prob, ön aksiller hatta oblik; medial solda. İğne in-plane medialden laterale; önce minör ile serratus arası (PECS II), çekilirken majör ile minör arası (PECS I).'},
    sap:{t:'Serratus anterior plan bloğu',tu:'Serratus anterior plan bloğu',o:KR,
      el:[fatTop(26),['band','m',26,66],['band','m2',76,106],['rbone',110,130,60,16],['rbone',310,128,60,16],['path','m','M170 122L250 122L250 146L170 146Z'],['line','pl','M170 152Q210 148 250 150'],['ell','a',212,71,4,3]],
      la:'M100 71Q212 61 330 71Q212 81 100 71Z',nd:[8,34,268,71],
      lb:[[8,48,'Latissimus dorsi'],[8,90,'Serratus anterior'],[110,160,'Kosta','middle'],[310,158,'Kosta','middle'],[224,66,'TDA'],[210,170,'Plevra','middle']],
      cap:'Orta aksiller hatta 4–5. kosta üzerinde kesit, kranial solda. Yüzeyel yaklaşımda enjektat latissimus dorsi ile serratus anterior arasına (torakodorsal arter yanında), derin yaklaşımda serratus ile kosta arasına verilir.',
      c:'Lineer prob, orta aksiller hatta; kranial solda. İğne in-plane; LA latissimus ile serratus arasında (yüzeyel) mercek biçiminde yayılır.'},
    esp:{t:'Erektör spina plan bloğu',tu:'ESP bloğu, parasagital',o:KR,
      el:[fatTop(26),['band','m',26,52],['band','m2',52,76],['band','m',76,120],['bone','M40 132L130 132L130 140',40,130],['bone','M170 132L260 132L260 140',170,260],['bone','M300 132L390 132L390 140',300,390]],
      la:'M40 127Q215 113 390 127Q215 141 40 127Z',nd:[8,30,196,127],
      lb:[[8,44,'Trapez'],[8,68,'Romboid majör'],[8,104,'Erektör spina'],[85,160,'TP','middle'],[215,160,'TP','middle'],[345,160,'TP','middle'],[300,124,'LA']],
      cap:'Orta hattın yaklaşık 3 cm lateralinde parasagital kesit, kranial solda. T5 üzerinde trapez, romboid ve erektör spina üç katman görülür. İğne kranialden transvers çıkıntıya değer; enjektat kas ile çıkıntılar arasında kraniokaudal yayılır.',
      c:'Lineer prob, parasagital; kranial solda. Transvers çıkıntılar kare parlak kenar ve gölge. İğne in-plane kranialden kaudale, ucu çıkıntıya; LA kasın altında çıkıntılar boyunca yayılır.'},
    pvb:{t:'Torasik paravertebral blok',tu:'Torasik paravertebral blok, parasagital',o:KR,
      el:[fatTop(24),['band','m',24,58],['band','m',58,102],['bone','M40 112L130 112L130 120',40,130],['bone','M170 112L260 112L260 120',170,260],['bone','M300 112L390 112L390 120',300,390],['line','fs','M130 124L170 124'],['line','fs','M260 124L300 124'],['line','pl','M0 170Q120 166 134 172Q150 190 166 172Q180 166 420 170'],['band','lu',178,220]],
      la:'M134 128Q150 124 166 128Q160 160 150 170Q140 160 134 128Z',nd:[8,30,150,146],
      lb:[[8,44,'Trapez / romboid'],[8,84,'Erektör spina'],[85,138,'TP','middle'],[215,138,'TP','middle'],[345,138,'TP','middle'],[128,132,'SKTL','end'],[150,152,'PVA','middle'],[270,188,'Plevra','middle']],
      cap:'Orta hattın yaklaşık 2,5 cm lateralinde parasagital kesit, kranial solda. İki transvers çıkıntı arasında süperior kostotransvers ligaman (SKTL), onun önünde paravertebral aralık (PVA) ve plevra uzanır. İğne kranialden SKTL\'yi geçer; enjektat aralığı doldurup plevrayı aşağı iter.',
      c:'Lineer prob, parasagital; kranial solda. İğne in-plane kranialden kaudale, SKTL\'yi geçip paravertebral aralığa; LA plevrayı aşağı iterken görülür.'},
    rib:{t:'Romboid interkostal blok',tu:'Romboid interkostal blok (RIB), oblik sagital',o:KR,
      el:[fatTop(26),['band','m',26,52],['band','m2',52,84],['rbone',90,112,62,16],['rbone',310,112,62,16],['path','m','M152 102L248 102L248 132L152 132Z'],['line','pl','M152 138Q200 134 248 136']],
      la:'M60 90Q200 80 360 90Q200 100 60 90Z',nd:[8,30,170,90],
      lb:[[8,44,'Trapez'],[8,74,'Romboid majör'],[90,134,'Kosta','middle'],[310,134,'Kosta','middle'],[200,120,'İK','middle'],[200,152,'Plevra','middle'],[300,86,'LA','middle']],
      cap:'Skapulanın medial kenarı ile omurga arasında, T5–T6 düzeyinde oblik sagital kesit; kranial solda. Yüzeyden derine trapez, romboid majör, interkostal kaslar ve kostalar; kostalar arasında plevra görülür. İğne kranialden kaudale ilerler; enjektat romboid majör ile interkostal kaslar arasındaki planda kostalar boyunca yayılır.',
      c:'Lineer prob, skapula medial kenarının medialinde oblik sagital; kranial solda. Kostalar parlak kavis ve akustik gölge, aralarında plevra kayan parlak çizgi. İğne in-plane kranialden; LA romboid majör ile interkostal kaslar arasında, kostaların üstünde yayılır.'},
    spsip:{t:'SPSIP bloğu',tu:'SPSIP bloğu',o:KR,
      el:[fatTop(26),['band','m',26,50],['band','m2',50,76],['band','m',76,96],['rbone',160,124,60,16],['rbone',350,124,60,16],['path','m2','M220 114L290 114L290 144L220 144Z'],['line','pl','M220 150Q255 146 290 148']],
      la:'M120 102Q220 92 320 102Q220 112 120 102Z',nd:[412,40,250,102],
      lb:[[8,42,'Trapez'],[8,66,'Romboid'],[8,90,'Serratus posterior superior'],[160,146,'2. kosta','middle'],[350,146,'3. kosta','middle'],[255,164,'Plevra','middle']],
      cap:'Skapula medial kenarında 2.–3. kosta düzeyinde kesit. İğne kaudalden kostaya temas eder; enjektat serratus posterior superior ile kosta ve interkostal kaslar arasındaki planda yayılır.',
      c:'Lineer prob, skapula medial kenarında oblik; kranial solda. İğne in-plane kaudalden kraniyale, kostaya temas; LA fasyal planda yayılır.'},
    tap:{t:'TAP bloğu',tu:'TAP bloğu, orta aksiller hat',o:MED,
      el:[fatTop(34),['band','m',34,62],['band','m2',62,100],['band','m',110,128],['line','fs','M0 130H420'],['band','p',131,220]],
      la:'M140 105Q220 95 310 105Q220 115 140 105Z',nd:[8,40,196,104],
      lb:[[8,52,'Eksternal oblik'],[8,88,'İnternal oblik'],[8,118,'Transversus abd.'],[8,170,'Periton / barsak'],[300,98,'LA']],
      cap:'Orta aksiller hatta enine kesit. Enjektat internal oblik ile transversus abdominis arasındaki fasyal planda mercek biçiminde yayılır.',
      c:'Lineer prob, transvers; medial solda. İğne in-plane medialden; LA internal oblik ile transversus abdominis arasında mercek biçiminde yayılır.'},
    ostap:{t:'Oblik subkostal TAP (OSTAP)',tu:'Oblik subkostal TAP (OSTAP)',o:['kaudolateral','kraniomedial (ksifoid)'],
      el:[fatTop(30),['band','m',30,112],['line','fs','M0 114H420'],['band','m2',118,136],['band','p',138,220]],
      la:'M120 116Q250 104 380 116Q250 128 120 116Z',nd:[412,40,262,115],
      lb:[[8,70,'Rektus abdominis'],[8,130,'Transversus abd.'],[8,180,'Karaciğer / periton'],[262,110,'LA']],
      cap:'Kosta kenarına paralel oblik kesit, ksifoid sağda. Enjektat rektus abdominis ile transversus abdominis arasına verilir, hidrodiseksiyonla kosta kenarı boyunca kaudolaterale yayılır.',
      c:'Lineer prob, ksifoidin altında kosta kenarına paralel oblik. İğne ksifoid yanından in-plane; LA rektus ile transversus abdominis arasında, kaudolaterale yayılır.'},
    rsb:{t:'Rektus kılıf bloğu',tu:'Rektus kılıf bloğu, göbek düzeyi',o:['medial (linea alba)','lateral'],
      el:[fatTop(32),['line','fs','M0 34H420'],['path','m','M40 36L420 36L420 120L40 120Q20 78 40 36Z'],['line','fs','M30 130H420'],['band','f',131,146],['band','p',146,220],['ell','a',290,125,5,4]],
      la:'M150 125Q240 115 340 125Q240 135 150 125Z',nd:[412,40,262,124],
      lb:[[230,84,'Rektus abdominis','middle'],[14,84,'Linea alba','start'],[300,118,'İEA'],[8,180,'Periton / barsak'],[150,142,'Arka kılıf','end']],
      cap:'Göbek düzeyinde enine kesit, linea alba solda. Enjektat rektus kası ile posterior rektus kılıfı arasına verilir; inferior epigastrik artere dikkat.',
      c:'Lineer prob, göbek düzeyinde transvers; linea alba solda. İğne in-plane; LA rektus ile arka kılıf arasında yayılır.'},
    mtapa:{t:'M-TAPA (perikondriyal)',tu:'M-TAPA',o:KR,
      el:[fatTop(30),['band','m',30,62],['ell','k',150,98,74,30],['band','m2',140,160],['band','p',160,220]],
      la:'M84 134Q160 124 240 134Q160 144 84 134Z',nd:[412,40,178,134],
      lb:[[8,48,'Rektus / eksternal oblik'],[150,104,'Kostal kıkırdak','middle'],[8,152,'Transversus abd.'],[260,130,'LA']],
      cap:'Kostal kenar üzerinde sagital oblik kesit. İğne kostokondral kıkırdağın alt yüzüne ilerler; enjektat kıkırdak ile transversus abdominis arasına verilir.',
      c:'Lineer prob, kostal kenar üzerinde sagital oblik; kranial solda. Kıkırdak hipoekoik oval. İğne in-plane kıkırdağın alt yüzüne; LA kıkırdak ile transversus arasında yayılır.'},
    eoi:{t:'Eksternal oblik interkostal (EOI) bloğu',tu:'EOI bloğu',o:KR,
      el:[fatTop(28),['band','m',28,68],['rbone',120,100,60,16],['rbone',320,100,60,16],['path','m2','M180 92L260 92L260 124L180 124Z'],['line','pl','M180 130Q220 126 260 128']],
      la:'M60 76Q215 66 390 76Q215 86 60 76Z',nd:[8,34,220,76],
      lb:[[8,52,'Eksternal oblik'],[120,124,'6. kosta','middle'],[320,124,'7. kosta','middle'],[220,108,'İK','middle'],[220,144,'Plevra','middle']],
      cap:'Ön aksiller hatta 6. kosta üzerinde parasagital kesit. Enjektat eksternal oblik kas ile kosta ve interkostal kaslar arasındaki planda yayılır.',
      c:'Lineer prob, parasagital; kranial solda. İğne in-plane; LA eksternal oblik ile kosta arasında yayılır.'},
    rifpb:{t:'Rektointerkostal fasyal plan bloğu (RIFPB)',tu:'RIFPB',o:KR,
      el:[fatTop(30),['band','m',30,84],['ell','k',120,120,66,24],['ell','k',310,120,66,24],['band','m2',150,170],['band','p',170,220]],
      la:'M80 90Q215 80 360 90Q215 100 80 90Z',nd:[8,34,200,90],
      lb:[[8,60,'Rektus abdominis'],[120,122,'6. kıkırdak','middle'],[310,122,'7. kıkırdak','middle'],[8,162,'Transversus abd.']],
      cap:'6–7. kostal kıkırdaklar üzerinde parasagital kesit. Enjektat rektus abdominis ile 6.–7. kostal kıkırdaklar arasındaki planda yayılır.',
      c:'Lineer prob, kostal kıkırdaklar üzerinde parasagital; kranial solda. İğne in-plane; LA rektus ile kıkırdaklar arasında yayılır.'}
    };
  }
  function CZDATA2(){
    var LAT=['lateral','medial'],MED=['medial','lateral'],KR=['kranial','kaudal'];
    function fatTop(y){return ['band','f',8,y]}
    /* QL3 transmüsküler, shamrock görünümü (Børglum; Dam 2017; Wang 2023): prob flankta posterior aksiller hatta transvers, ışın mediale.
     Üst = deri (lateral), sol = anterior, sağ = posterior. Transvers çıkıntı (sap) omur gövdesinden yüzeye uzanır; ucunda QL, önde psoas, arkada ESK. */
  function QLS(){return [fatTop(8),['path','m','M0 26L150 26Q160 30 164 36L0 40Z'],['path','m2','M0 40L164 36Q166 42 160 46L0 54Z'],['path','m','M0 54L160 46Q158 52 152 58L0 66Z'],['path','m','M178 8L420 8L420 26Q300 28 186 24Z'],
    ['ell','p',46,102,40,28],['ell','m',120,152,48,36],['ell','m',332,124,72,50],['ell','m',212,82,55,27],
    ['bone','M146 204Q160 190 186 188L199 150L203 122Q207 114 212 121L224 160L242 186Q272 188 300 198L312 206',146,312],
    ['line','fs','M152 58Q156 68 158 78'],['line','fs','M0 72Q100 70 157 82']]}
  var QLSL=[[8,36,'Eksternal oblik'],[8,50,'İnternal oblik'],[8,64,'Transversus abd.'],[412,40,'Latissimus dorsi','end'],[212,86,'QL','middle'],[110,160,'Psoas','middle'],[340,128,'ESK','middle'],[232,146,'TP'],[230,212,'Omur gövdesi','middle'],[46,105,'Böbrek','middle']];
  function QL(){return [fatTop(22),['path','m','M0 22L170 22Q200 30 216 46L0 48Z'],['path','m2','M0 48L216 46Q198 60 0 74Z'],['path','m','M0 74Q170 64 216 58L224 70Q170 84 0 96Z'],['path','m','M200 22L420 22L420 52Q330 44 232 40Z'],
      ['ell','p',96,168,82,30],['ell','m',256,170,46,28],['ell','m',390,106,44,46],['bone','M302 154Q360 144 420 148',302,420],['ell','m2',300,98,56,26],
      ['line','fs','M216 64Q238 72 246 90'],['line','fs','M0 102Q180 92 244 100'],['line','fs','M248 88Q300 62 352 76']]}
    var QLL=[[8,40,'Eksternal oblik'],[8,64,'İnternal oblik'],[8,90,'Transversus abd.'],[412,40,'Latissimus dorsi','end'],[300,102,'QL','middle'],[256,174,'Psoas','middle'],[390,110,'ESK','middle'],[372,172,'TP','middle'],[96,172,'Böbrek','middle']];
    return {
    ql1:{t:'QL1 (lateral kuadratus lumborum)',tu:'QL1',o:['lateral (anterior)','posterior'],el:QL(),la:'M110 94Q180 87 238 91Q246 95 250 104Q258 118 296 128Q298 132 292 132Q256 124 244 108Q240 99 232 97Q180 94 110 98ZM238 91Q246 84 254 77Q258 77 256 81Q249 87 243 94Z',nd:[8,30,240,98],lb:QLL,
      cap:'İliak krista üzerinde flankta enine kesit. Enjektat QL kasının anterolateral kenarına, transversus abdominis aponevrozu ile transversalis fasya arasına verilir. Enjektat bu noktadan transversalis fasya boyunca anteriora ve QL\'nin lateral kenarı boyunca derine yayılır.',
      c:'Konveks prob, iliak krista üzerinde transvers; lateral solda, posterior sağda. İğne in-plane anterolateralden; LA QL kasının anterolateral kenarında.'},
    ql2:{t:'QL2 (posterior kuadratus lumborum)',tu:'QL2',o:['lateral (anterior)','posterior'],el:QL(),la:'M248 88Q262 69 300 67Q340 69 356 88Q352 89 350 86Q338 73 300 72Q264 74 252 89Z',nd:[8,26,290,67],lb:QLL,
      cap:'Flankta enine kesit. Enjektat QL kasının posterior yüzeyine, QL ile latissimus dorsi ve erektör spina arasındaki torakolomber fasya katmanına verilir.',
      c:'Konveks prob, flankta transvers; lateral solda. İğne in-plane anterolateralden; LA QL kasının posterior yüzeyinde yayılır.'},
    ql3:{t:'QL3 (transmüsküler kuadratus lumborum)',tu:'QL3',o:['lateral (anterior)','posterior'],el:QLS(),la:'M92 72Q130 71 157 81L158 88L166 97L173 102L181 105L188 107L196 109L203 110L211 110L219 110L226 109L234 108L241 106L249 103L256 99L264 92L264 96L256 103L249 107L241 111L234 114L226 116L219 119L211 123L203 127L196 128L188 126L181 124L173 121L166 116L158 95L154 88Q128 77 92 76Z',nd:[405,22,178,110],lb:QLSL,
      cap:'Flankta, iliak krista üzerinde posterior aksiller hatta enine kesit (yonca/shamrock: transvers çıkıntı sapı, önde psoas, üstte QL, arkada ESK). İğne posteriordan QL kasını geçer; uç QL ile psoas arasındaki fasyalar arası plandadır. Enjektat bu planda açılır; QL\'nin alt (ön) yüzünün tamamı boyunca, medialden lateral kenarına kadar sararak lateral kenarına ve transversalis fasya boyunca öne (QL1 alanına) uzanır, kraniale de arkuat ligamanların arkasından torasik paravertebral alana değişken ölçüde yayılabilir.',
      c:'Konveks prob, flankta transvers, iliak krista üzerinde posterior aksiller hat; posterior sağda. Transvers çıkıntı sapı, QL, psoas ve ESK yonca (shamrock) biçimi. İğne in-plane posteriordan QL\'yi geçer; LA QL ile psoas arasındaki fasya planında, transvers çıkıntı ucunun önünde açılır.'},
    icnb:{t:'İnterkostal sinir bloğu',tu:'İnterkostal sinir bloğu, kosta açısı parasagital',o:KR,
      el:[fatTop(24),['band','m',24,70],['bone','M20 100Q70 90 120 100',20,120],['bone','M300 100Q350 90 400 100',300,400],['path','m','M120 96L300 96L300 108L120 108Z'],['path','m2','M120 108L300 108L300 122L120 122Z'],['line','pl','M0 146Q210 138 420 146'],['band','lu',148,220],['ell','n',132,116,6,5],['ell','a',132,104,5,4]],
      la:'M122 112Q170 104 214 114Q170 126 124 120Z',nd:[412,34,150,114],
      lb:[[8,50,'Latissimus / ESK'],[70,126,'Üst kosta','middle'],[350,126,'Alt kosta','middle'],[210,92,'Eksternal interkostal','middle'],[260,130,'İnternal interkostal','middle'],[210,162,'Plevra','middle'],[150,100,'İKA/İKS']],
      cap:'Kosta açısında (orta hattın 5–7 cm lateralinde) parasagital kesit, kranial solda. İki kosta, aralarında eksternal ve internal interkostal kaslar, derinde plevra görülür. İnterkostal sinir ve damarlar üst kostanın alt kenarındaki olukta, internal ve innermost interkostal kaslar arasındadır. İğne kaudalden üst kostanın alt kenarına ilerler; enjektat internal ile innermost interkostal kas arasında yayılır ve kolayca ekstraplevral-paravertebral alana sızabilir.',
      c:'Lineer prob, parasagital, kosta açısında; kranial solda. İğne in-plane kaudalden, ucu üst kostanın alt kenarına; LA internal ve innermost interkostal kaslar arasında, plevranın hemen üstünde.'},
    itp:{t:'İntertransvers proses bloğu',tu:'İTP bloğu, parasagital',o:KR,
      el:[fatTop(24),['band','m',24,58],['band','m',58,102],['bone','M40 112L130 112L130 120',40,130],['bone','M170 112L260 112L260 120',170,260],['bone','M300 112L390 112L390 120',300,390],['line','fs','M130 124L170 124'],['line','fs','M260 124L300 124'],['line','pl','M0 172Q210 162 420 172'],['band','lu',174,220]],
      la:'M132 112Q150 104 168 112Q150 124 132 119Z',nd:[8,30,150,113],
      lb:[[8,44,'Trapez / romboid'],[8,84,'Erektör spina'],[85,138,'TP','middle'],[215,138,'TP','middle'],[345,138,'TP','middle'],[150,140,'SKTL','middle'],[210,188,'Plevra','middle']],
      cap:'Orta hattın yaklaşık 2,5 cm lateralinde parasagital kesit, kranial solda. Transvers çıkıntılar arasında süperior kostotransvers ligaman (SKTL) uzanır. İğne kranialden iki transvers çıkıntı arasına, ligamanın arkasına ilerler; enjektat ligamanın arkasında açılır, fasya düzlemi boyunca kraniokaudal yayılır ve değişken ölçüde öne, paravertebral alana geçer. Uç ligamanı geçmez, bu yüzden plevraya uzak kalır.',
      c:'Lineer prob, parasagital; kranial solda. İğne in-plane kranialden kaudale, ucu iki transvers çıkıntı arasında SKTL\'nin arkasına; LA ligamanın arkasında açılır.'},
    lpb:{t:'Lomber pleksus (psoas) bloğu, Shamrock',tu:'Lomber pleksus, Shamrock',o:['lateral (anterior)','posterior'],el:QLS().concat([['ell','n',150,142,6,5],['ell','n',160,154,6,5]]),
      la:'M136 142Q148 126 172 132Q182 148 162 160Q140 158 136 142Z',nd:[405,22,160,140],lb:QLSL,
      cap:'L4 düzeyinde flankta enine kesit (yonca/shamrock): transvers çıkıntı sapı, önde psoas, üstte QL, arkada ESK. Lomber pleksus psoasın arka kısmında, transvers çıkıntı köküne yakındır. İğne posteriordan QL\'yi geçerek psoasın arka kısmına ilerler; enjektat pleksusun çevresinde, psoas içinde yayılır. Epidural yayılım ve retroperitoneal kanama riski vardır.',
      c:'Konveks prob, iliak krista üzerinde flankta transvers; posterior sağda. İğne in-plane posteriordan; LA psoasın arka kısmında, pleksus çevresinde.'},
    sci:{t:'Siyatik sinir bloğu (subgluteal)',tu:'Subgluteal siyatik blok, transvers',o:LAT,
      el:[fatTop(24),['band','m',24,92],['line','fs','M0 94Q210 100 420 94'],['band','m2',104,190],['bone','M0 140Q40 116 96 124',0,96],['bone','M330 124Q380 114 420 136',330,420],['ell','n',210,108,28,9]],
      la:'M172 108Q210 86 250 108Q210 128 172 108Z',nd:[8,40,180,104],
      lb:[[8,58,'Gluteus maksimus'],[48,150,'Trokanter majör','middle'],[376,150,'Tuber iskiadikum','middle'],[210,112,'Siyatik','middle'],[210,160,'Kuadratus femoris','middle']],
      cap:'Trokanter majör ile tuber iskiadikum arasındaki hatta enine kesit, lateral solda. Siyatik sinir gluteus maksimusun altında, iki kemik çıkıntı arasında yassı-oval hiperekoik yapıdır. İğne lateralden; enjektat sinirin çevresinde, gluteus maksimus altındaki fasyada yayılır.',
      c:'Lineer veya konveks prob, subgluteal transvers; lateral solda. İğne in-plane lateralden; LA siniri sarar.'},
    shp:{t:'Süperior hipogastrik pleksus bloğu (intraoperatif)',tu:'SHP, intraoperatif şematik',o:['ön (karın açık)','arka'],
      el:[['ell','p',210,40,170,34],['line','fs','M0 100Q210 92 420 100'],['ell','a',160,124,18,16],['ell','a',262,124,18,16],['ell','v',208,150,22,10],['bone','M80 200Q210 160 340 200',80,340],['ell','n',200,126,4,3],['ell','n',212,132,4,3],['ell','n',222,124,4,3]],
      la:'M184 128Q210 112 238 126Q212 146 186 136Z',nd:[210,4,212,126],
      lb:[[210,44,'Ekarte edilen barsak','middle'],[8,96,'Retroperiton'],[160,104,'Sağ AİA','middle'],[262,104,'Sol AİA','middle'],[208,170,'Sol kommon iliak ven','middle'],[210,210,'Sakral promontoryum (L5–S1)','middle'],[246,140,'SHP']],
      cap:'Şematik görünüm: USG ile yapılmaz; açık abdominal histerektomide karın açıkken cerrah tarafından uygulanır. Aortik bifurkasyonun altında, iki kommon iliak arter arasında sakral promontoryumun önündeki retroperitoneal dokuda süperior hipogastrik pleksus bulunur. İğne önden retroperitona ilerletilir; aspirasyon negatifse enjektat pleksusun çevresine verilir. Sol kommon iliak ven bu bölgede promontoryumun hemen önündedir.',
      c:'İntraoperatif, doğrudan görüşle; USG kullanılmaz. Hedef sakral promontoryum önündeki retroperitoneal doku.'},
    pasc:{t:'Parasartoryal kompartman (PASC) bloğu',tu:'PASC, femoral üçgen proksimali transvers',o:LAT,
      el:[fatTop(22),['line','fs','M0 30Q210 24 420 30'],['line','fs','M0 36Q210 30 420 36'],['ell','m',214,74,92,30],['line','fs','M124 68Q140 44 214 43Q290 44 305 68'],['line','fs','M124 82Q140 104 214 105Q288 104 305 82'],['ell','m',70,150,70,56],['ell','m2',350,150,72,56],['ell','a',236,118,13,12],['ell','v',262,128,11,8],['ell','n',214,112,5,4],['ell','n',204,124,5,4],['ell','n',172,32,6,4],['bone','M40 214Q120 192 200 210',40,200]],
      la:'M96 30Q170 20 250 30Q176 45 96 36ZM132 96Q178 106 226 108Q262 108 284 98Q270 116 236 122Q190 124 150 114Q136 108 132 96Z',nd:[8,40,222,112],
      seq:[[[8,40,222,110],'M132 96Q178 106 226 108Q262 108 284 98Q270 116 236 122Q190 124 150 114Q136 108 132 96Z'],[[8,40,170,31],'M96 30Q170 20 250 30Q176 45 96 36Z']],
      lb:[[214,78,'Sartorius','middle'],[70,154,'Vastus medialis','middle'],[350,154,'Adduktör longus','middle'],[236,122,'FA','middle'],[268,134,'FV'],[196,22,'İFKS'],[180,104,'SS / VMS','end'],[120,206,'Femur','middle'],[300,22,'Fasya lata'],[312,98,'Sartorius derin fasyası']],
      cap:'Uyluk medialinde, SİAS ile patella tabanının orta noktasından biraz kranialde enine kesit; lateral solda. Sartorius kasının üstünde fasya lata katlantısı içinde intermedier femoral kutanöz sinir (İFKS), altında femoral üçgen içinde femoral arterin lateralinde safen sinir ve vastus medialise giden sinir bulunur. İğne lateralden tek girişle önce arterin lateraline (intrakanaler, ~10 mL), geri çekilerek sartorius altına (subsartoryal, 10 mL) ve son olarak sartoriusun üstüne İFKS çevresine (suprasartoryal, 10 mL) ilerletilir. Fasyal plan bloğudur: LA sartoriusun derin fasyası boyunca ve fasya lata katlantısı içinde yayılır.',
      c:'Lineer prob, uyluk medialinde transvers; lateral solda. İğne in-plane lateralden mediale; LA üç kompartmana: arterin lateralinde intrakanaler, sartorius altında ve sartoriusun üstünde İFKS çevresinde; LA iğne ucundan fasya boyunca yayılır.'},
    tfpb:{t:'Transversalis fasya plan bloğu (TFPB)',tu:'TFPB, iliak krista üzeri transvers',o:['lateral (anterior)','posterior'],
      el:[fatTop(24),['path','m','M0 24L300 24Q322 30 334 42L0 48Z'],['path','m2','M0 48L334 42Q300 60 0 74Z'],['path','m','M0 74Q160 66 236 70L246 84Q160 90 0 96Z'],['path','m','M330 24L420 24L420 66Q378 58 338 46Z'],
        ['path','f','M0 102Q200 94 300 100Q334 110 344 150L0 150Z'],['path','p','M0 150L344 150Q330 186 322 220L0 220Z'],['ell','m2',378,124,48,36],
        ['line','fs','M236 76Q300 80 346 94'],['line','fs','M0 100Q200 92 300 98Q338 106 350 132']],
      la:'M240 90Q290 84 338 99Q292 114 240 96Z',nd:[8,32,242,92],
      lb:[[8,40,'Eksternal oblik'],[8,64,'İnternal oblik'],[8,88,'Transversus abd.'],[300,72,'TA aponevrozu','middle'],[412,42,'Latissimus','end'],[378,128,'QL','middle'],[60,114,'Transversalis fasya'],[150,138,'Retroperitoneal yağ','middle'],[150,190,'Periton / barsak','middle'],[292,100,'LA']],
      cap:'İliak kristanın hemen üstünde, orta–arka aksiller hatta enine kesit; anterior solda. Transversus abdominis kası posteriora doğru incelip aponevroza döner; transversalis fasya kasın derininde, retroperitoneal yağın üstünde ince parlak bir çizgidir. İğne anteriordan posteriora ilerler ve ucu transversus abdominis kasının iyice ucuna, kasın sonlanıp aponevroza döndüğü noktaya getirilir. Lokal anestezik kasın bittiği yerden itibaren, TA aponevrozu ile transversalis fasya arasına verilir; fasyayı aşağı iterek posteriora doğru açılır. Kadavra çalışmasına göre fasya çok incedir (0,1–0,2 mm); LA büyük olasılıkla retroperitoneal aralıktan fasyayı geçerek T12–L1 sinirlerine ulaşır. Hedef T12–L1 sinirlerinin (iliohipogastrik, ilioinguinal) proksimal seyridir.',
      c:'Lineer veya konveks prob, iliak krista üstünde transvers; anterior solda, QL sağda. Üç kas katmanı ve TA aponevrozu görülür. İğne in-plane anteriordan; uç TA kasının bittiği uca getirilir. LA kasın ucundan itibaren TA aponevrozu ile transversalis fasya arasında mercek biçiminde yayılır, fasyayı ve retroperitoneal yağı aşağı iter.'},
    sifib:{t:'Fasya iliaka bloğu (suprainguinal)',tu:'Suprainguinal fasya iliaka, sagital oblik',o:KR,
      el:[fatTop(26),['path','m','M0 26L176 26Q160 48 0 62Z'],['path','m2','M0 62Q160 48 176 28L190 34Q168 72 0 98Z'],['path','m','M420 26L232 26Q248 52 420 70Z'],
        ['path','m2','M0 124Q48 122 96 120Q222 128 336 92Q380 89 420 88L420 220L0 220Z'],['bone','M300 220Q312 176 360 168Q404 166 420 184',300,420],['line','fs','M0 122Q200 96 420 86'],['ell','a',70,112,8,7]],
      la:'M96 120Q210 100 336 92Q222 128 96 120Z',nd:[412,44,268,104],
      lb:[[8,46,'İnternal oblik'],[8,82,'Transversus abd.'],[412,46,'Sartorius','end'],[200,150,'İliakus kası','middle'],[364,190,'AİİS','middle'],[70,134,'DSİA','middle'],[250,82,'Fasya iliaka','middle'],[200,126,'LA','middle']],
      cap:'İnguinal ligamanın hemen üstünde, SİAS medialinde sagital oblik kesit; kranial solda. İnternal oblik ve transversus abdominis kranialden, sartorius kaudalden gelip papyon (kum saati) görüntüsü oluşturur; derinde iliakus kası ve onu örten fasya iliaka, kaudalde AİİS görülür. Derin sirkumfleks iliak arter (DSİA) fasya iliakanın hemen üstünde bir işarettir. İğne kaudalden kraniale ilerler; enjektat fasya iliaka ile iliakus arasında kraniale, iliak fossaya yayılır.',
      c:'Lineer prob, SİAS medialinde inguinal ligamente dik sagital oblik; kranial solda. AİİS görülene dek mediale kaydırılır; papyon görüntüsü ve DSİA doğrular. İğne in-plane kaudalden; LA fasya iliakayı iliakustan ayırarak kraniale yayılır. Enjeksiyon sırasında prob basıncı azaltılır.'},
    ii:{t:'İlioinguinal / iliohipogastrik blok',tu:'İlioinguinal / iliohipogastrik blok',o:['medial','lateral (SİAS)'],
      el:[fatTop(40),['band','m',40,66],['band','m2',66,104],['band','m',104,124],['line','fs','M0 126H340'],['band','p',127,220],['bone','M340 80Q380 58 420 56',340,420],['ell','a',316,110,4,3],['ell','n',262,104,7,5],['ell','n',292,104,7,5]],
      la:'M210 104Q262 90 318 104Q262 116 210 104Z',nd:[8,8,232,100],
      lb:[[8,58,'Eksternal oblik aponevrozu'],[8,90,'İnternal oblik'],[8,118,'Transversus abd.'],[8,170,'Periton / barsak'],[384,48,'SİAS','middle'],[262,94,'İH','end'],[296,94,'İİ']],
      cap:'SİAS\'in hemen medialinde, SİAS ile göbeği birleştiren çizgide enine kesit. İlioinguinal ve iliohipogastrik sinirler internal oblik ile transversus abdominis arasındaki planda seyreder.',
      c:'Lineer prob, SİAS medialinde oblik; SİAS sağda. İğne in-plane medialden; LA internal oblik ile transversus arasında sinirleri sarar.'},
    peng:{t:'PENG bloğu',tu:'PENG bloğu',o:LAT,
      el:[fatTop(30),['ell','m2',230,96,150,36],['ell','l',236,124,22,6],['bone','M0 150Q60 112 120 138Q220 172 320 132Q370 116 420 146',0,420],['ell','a',352,66,13,12],['ell','v',390,72,15,10],['ell','n',318,72,9,6]],
      la:'M170 150Q232 132 292 152Q232 164 170 150Z',nd:[8,30,232,148],
      lb:[[230,90,'İliopsoas','middle'],[262,126,'Psoas tendonu'],[60,170,'AİİS','middle'],[340,170,'İliopubik eminens','middle'],[352,50,'FA','middle'],[392,58,'FV','middle'],[310,64,'FS','end']],
      cap:'İnguinal ligamanın altında pubik ramusa paralel kesit. Psoas tendonu AİİS ile iliopubik eminens arasında, kemiğin üzerindedir. İğne lateralden kemiğe değer; enjektat tendon ile pubik ramus arasına verilir.',
      c:'Konveks prob, pubik ramusa paralel transvers oblik; lateral solda. İğne in-plane lateralden kemiğe; LA psoas tendonunu kemikten kaldırarak yayılır.'},
    fib:{t:'Fasya iliaka bloğu (infrainguinal)',tu:'Fasya iliaka bloğu, inguinal transvers',o:LAT,
      el:[fatTop(30),['line','fs','M0 40H420'],['ell','m',80,64,80,20],['line','fs','M0 90Q200 84 330 92'],['ell','m2',190,144,200,50],['ell','a',350,74,13,12],['ell','v',392,80,16,10],['ell','n',302,98,16,6]],
      la:'M60 90Q190 76 300 94Q190 98 60 90Z',nd:[8,40,180,90],
      lb:[[30,36,'Fasya lata'],[80,68,'Sartorius','middle'],[24,86,'Fasya iliaka'],[190,148,'İliakus kası','middle'],[350,58,'FA','middle'],[392,64,'FV','middle'],[302,116,'FS','middle']],
      cap:'Kasıkta enine kesit. Enjektat fasya iliaka ile iliakus kası arasında lateralden mediale, femoral sinire doğru yayılır. Suprainguinal yaklaşımda prob inguinal ligamanın üstünde sagitaldir.',
      c:'Lineer prob, kasıkta transvers; lateral solda. İğne in-plane lateralden fasya iliakayı geçer; LA fasya altında mediale yayılır.'},
    fnb:{t:'Femoral sinir bloğu',tu:'Femoral sinir bloğu, inguinal kıvrım',o:LAT,
      el:[fatTop(30),['line','fs','M0 46H420'],['ell','m2',120,152,110,44],['line','fs','M10 98Q140 94 250 98'],['ell','m',360,160,62,30],['rbone',130,196,90,22],['ell','a',268,90,14,13],['ell','v',312,96,18,12],['ell','n',200,105,16,6]],
      la:'M150 102Q200 92 248 103Q200 116 150 102Z',nd:[8,60,180,104],
      lb:[[40,42,'Fasya lata','middle'],[40,92,'Fasya iliaka','middle'],[110,146,'İliopsoas','middle'],[360,164,'Pektineus','middle'],[130,214,'Femur başı','middle'],[200,128,'FS','middle'],[268,72,'FA','middle'],[312,80,'FV','middle']],
      cap:'İnguinal kıvrımda enine kesit. Femoral sinir fasya iliakanın altında, iliopsoasın üzerinde ve femoral arterin lateralindedir; arter ve ven fasya iliakanın üstünde kalır. Enjektat fasya altında siniri sarar. Kuadriseps güçsüzlüğü yapar.',
      c:'Lineer prob, inguinal kıvrımda enine; lateral solda. İğne in-plane lateralden fasya iliakayı geçer; LA siniri fasya altında sarar.'},
    acb:{t:'Adduktör kanal bloğu',tu:'Adduktör kanal bloğu, orta uyluk',o:LAT,
      el:[fatTop(30),['ell','m',232,62,112,30],['ell','m2',80,142,92,56],['ell','m',362,148,70,58],['rbone',120,198,60,26],['ell','a',240,124,13,12],['ell','v',262,148,13,9],['ell','n',216,112,6,5]],
      la:'M198 108Q236 96 272 112Q262 136 222 136Q196 130 198 108Z',nd:[8,48,206,118],
      lb:[[232,58,'Sartorius','middle'],[80,146,'Vastus medialis','middle'],[362,152,'Adduktör longus','middle'],[120,214,'Femur','middle'],[206,106,'SS','end'],[256,120,'FA'],[278,152,'FV']],
      cap:'Uyluk ortasında enine kesit. Sartorius altındaki kanalda femoral arter, ven ve arterin lateralinde safen sinir bulunur. Enjektat sartorius altında arterin çevresinde yayılır.',
      c:'Lineer prob, uyluk ortasında transvers; lateral solda. İğne in-plane lateralden sartorius altına; LA arterin lateralinden kanal içinde yayılır.'},
    ftb:{t:'Femoral üçgen bloğu',tu:'Femoral üçgen bloğu, apeksin proksimali',o:LAT,
      el:[fatTop(30),['path','m','M0 40Q210 26 420 44L420 78Q330 96 250 100Q180 104 120 96Q60 88 0 84Z'],['path','m2','M0 96Q60 102 120 108Q170 116 196 132Q200 170 170 220L0 220Z'],['ell','m',362,160,76,52],['rbone',70,210,74,26],
        ['ell','a',268,124,13,12],['ell','v',292,150,14,9],['ell','n',210,114,6,5],['ell','n',236,114,6,5]],
      la:'M200 110Q224 104 250 112Q256 124 246 134Q222 140 204 132Q196 120 200 110Z',nd:[8,40,222,128],
      lb:[[210,62,'Sartorius','middle'],[80,168,'Vastus medialis','middle'],[362,164,'Adduktör longus','middle'],[206,104,'VMS','middle'],[240,104,'SS','middle'],[284,120,'FA'],[310,154,'FV'],[226,152,'LA','middle']],
      cap:'Uyluk ortası ile kasık arasında enine kesit, lateral solda: femoral üçgenin apeksinin hemen proksimali, yani sartoriusun medial kenarının adduktör longusun medial kenarıyla kesişmesinden önce. Sartorius üstte geniş bir bant, derinde lateralde vastus medialis, medialde adduktör longus bulunur. Safen sinir ve vastus medialis siniri femoral arterin lateralinde, sartoriusun altındaki yağ dokusundadır; femoral ven arterin derininde ve medialindedir. İğne lateralden sartoriusu geçer, ucu sinirlerin altında arter ile vastus medialis arasında durur; arter ve sinirlere girmez. Enjektat sinirleri sararak arterin lateralinde yayılır. Büyük hacim femoral sinire ulaşıp kuadriseps güçsüzlüğü yapabilir.',
      c:'Lineer prob, uyluğun anteromedialinde enine; lateral solda. Sartorius trapez biçimli üst kas, altında pulsatil femoral arter; prob basıncı bırakılınca femoral ven belirginleşir. İğne in-plane lateralden; ucu sinirlerin altında, arterin lateralinde. LA safen sinir ve vastus medialis sinirini sararak arterin lateraline yayılır.'},
    saphen:{t:'Safen sinir bloğu (distal uyluk)',tu:'Safen sinir bloğu, distal uyluk',o:LAT,
      el:[fatTop(32),['ell','m',220,74,100,28],['ell','m2',80,142,86,52],['ell','m',362,142,64,48],['rbone',110,200,62,24],['ell','a',236,108,5,4],['ell','n',214,104,6,5]],
      la:'M180 104Q216 92 254 106Q216 118 180 104Z',nd:[8,46,204,104],
      lb:[[220,70,'Sartorius','middle'],[80,146,'Vastus medialis','middle'],[362,146,'Grasilis','middle'],[110,216,'Femur','middle'],[202,100,'SS','end'],[246,114,'İGA']],
      cap:'Distal uyluk medialinde, adduktör kanalın distalinde enine kesit. Safen sinir sartorius altında, inen genikülar artere komşudur; enjektat sartorius altında siniri sarar.',
      c:'Lineer prob, distal uyluk medialinde transvers; lateral solda. İğne in-plane lateralden; LA sartorius altında siniri sarar.'},
    pop:{t:'Popliteal siyatik sinir bloğu',tu:'Popliteal siyatik blok, bifurkasyon',o:LAT,
      el:[fatTop(30),['ell','m',72,94,82,40],['ell','m2',350,94,74,42],['bone','M60 196Q210 180 360 196',60,360],['ell','v',206,140,12,8],['ell','a',220,162,11,10],['ell','n',182,92,10,8],['ell','n',214,90,12,9]],
      la:'M154 92Q194 60 238 86Q242 116 196 120Q154 116 154 92Z',nd:[8,46,194,80],
      lb:[[72,98,'Biseps femoris','middle'],[350,98,'Semimembranöz','middle'],[182,76,'OPS','middle'],[214,74,'TS','middle'],[222,138,'PV'],[236,166,'PA'],[210,212,'Femur','middle']],
      cap:'Popliteal kıvrımın 3–5 cm proksimalinde, bifurkasyon düzeyinde enine kesit. Tibial ve kommon peroneal sinir arter ve venin yüzeyelinde, Vloka (paranöral) kılıfı içindedir. İğne lateralden; enjektat kılıf içinde iki siniri ayırarak çevreler.',
      c:'Lineer prob, popliteal fossada transvers; lateral solda. İğne in-plane lateralden iki sinir arasına; LA kılıf içinde sinirleri ayırır.'},
    ipack:{t:'IPACK bloğu',tu:'IPACK bloğu, femur kondilleri düzeyi',o:MED,
      el:[fatTop(40),['ell','m2',90,96,90,36],['ell','m',336,96,84,36],['bone','M20 196Q90 150 170 176Q210 188 250 176Q330 150 400 196',20,400],['ell','a',214,148,12,11],['ell','v',240,138,11,8],['ell','n',206,104,10,8]],
      la:'M140 172Q210 156 280 172Q210 184 140 172Z',nd:[8,150,228,172],
      lb:[[90,100,'Semimembranöz','middle'],[336,100,'Biseps femoris','middle'],[214,151,'PA','middle'],[254,134,'PV'],[222,100,'TS'],[96,206,'Medial kondil','middle'],[330,206,'Lateral kondil','middle']],
      cap:'Diz arkasında femur kondilleri düzeyinde enine kesit. İğne medialden girer; enjektat popliteal arter ile femur arasındaki boşlukta, diz kapsülünün arkasında yayılır.',
      c:'Konveks veya lineer prob, diz arkasında transvers; medial solda. İğne in-plane medialden arter ile femur arasına; LA kapsülün arkasında yayılır.'},
    gnb:{t:'Genikülar sinir bloğu (superomedial hedef)',tu:'Genikülar sinir bloğu, superomedial',o:['proksimal','distal'],
      el:[fatTop(40),['band','m',40,96],['bone','M0 156Q150 152 240 138Q320 124 420 122',0,420],['ell','a',200,140,6,5],['ell','n',178,142,5,4]],
      la:'M150 142Q190 130 230 140Q190 150 150 142Z',nd:[40,40,186,140],
      lb:[[8,70,'Vastus medialis'],[170,132,'SMGS','end'],[208,132,'SMGA'],[90,186,'Femur metafizi','middle'],[330,170,'Medial epikondil','middle']],
      cap:'Dizin medialinde koronal kesit. Superomedial genikülar sinir femur metafiz-diyafiz bileşkesinde vastus medialis ile kemik arasında, aynı adlı arterin yanındadır; iğne kemiğe değer. Diğer hedefler: superolateral, inferolateral (lateral kollateral bağın derini) ve inferomedial (medial kollateral bağın altı).',
      c:'Lineer prob, dizin medialinde koronal; proksimal solda. Kemik kortikal çizgisi; arter Doppler ile. İğne kemik temasına kadar; LA kas ile kemik arasında.'},
    ankle:{t:'Ayak bileği bloğu: tibial sinir',tu:'Ayak bileği bloğu, tibial sinir',o:['anterior','posterior'],
      el:[fatTop(36),['line','fs','M70 60Q230 54 390 62'],['rbone',40,120,70,60],['ell','l',112,94,13,10],['ell','l',148,90,11,9],['ell','m2',262,160,74,30],['ell','l',372,100,40,20],['ell','v',188,96,6,5],['ell','a',206,92,8,8],['ell','v',224,96,6,5],['ell','n',240,106,12,9]],
      la:'M210 100Q236 84 268 98Q264 120 238 122Q210 118 210 100Z',nd:[412,40,252,102],
      lb:[[40,150,'Medial malleol','middle'],[112,80,'TP','middle'],[148,76,'FDL','middle'],[206,78,'PTA','middle'],[256,124,'TS'],[262,164,'FHL','middle'],[372,104,'Aşil','middle'],[300,52,'Fleksör retinakulum','middle']],
      cap:'Medial malleol ile Aşil tendonu arasında enine kesit. Tibial sinir fleksör retinakulumun derininde, posterior tibial arter ve venlerin posteriorundadır; en büyük ve en geç etki eden sinir olduğu için önce bloke edilir. Derin peroneal, yüzeyel peroneal, sural ve safen sinirler kendi düzeylerinde ayrıca bloke edilir.',
      c:'Lineer prob, medial malleol ile Aşil arasında enine; anterior solda. Tibial sinir arterin posteriorunda bal peteği. İğne in-plane posteriordan; LA siniri sarar; prob basıncı en az.'},
    tlip:{t:'Torakolomber interfasyal plan (TLIP) bloğu',tu:'TLIP bloğu, L3 transvers',o:['medial (orta hat)','lateral'],
      el:[fatTop(36),['line','fs','M0 46H420'],['path','b','M0 46L28 46L28 196L0 196Z'],['ell','m',86,122,52,56],['ell','m2',218,114,60,54],['ell','m',344,106,70,46],['bone','M0 196Q120 190 200 180Q320 172 420 180',0,420],['ell','n',146,166,5,4]],
      la:'M147 78Q155 118 147 158Q139 118 147 78Z',nd:[412,40,152,118],
      lb:[[14,120,'SP','middle'],[86,126,'Multifidus','middle'],[212,118,'Longissimus','middle'],[344,110,'İliokostalis','middle'],[158,170,'DR'],[300,42,'Torakolomber fasya','middle'],[220,206,'Lamina / TP','middle']],
      cap:'L3 düzeyinde orta hattın 2–3 cm lateralinde enine kesit. Klasik yaklaşımda enjektat multifidus ile longissimus arasına, modifiye yaklaşımda longissimus ile iliokostalis arasına verilir; hedef dorsal ramilerdir. Orta hat insizyonunda bilateral yapılır.',
      c:'Lineer veya konveks prob, L3 düzeyinde enine; medial solda. İğne in-plane lateralden; klasikte LA multifidus ile longissimus arasını ayırır.'},
    sgb:{t:'Stellat ganglion bloğu (C6, lateral yaklaşım)',tu:'Stellat ganglion bloğu, C6 transvers',o:MED,
      el:[fatTop(34),['ell','m',300,58,96,18],['path','p','M0 60L46 60L46 144L0 144Z'],['ell','p',84,86,48,28],['line','fs','M110 134H272'],['ell','m2',180,150,52,16],['bone','M110 176Q190 166 270 176',110,270],['rbone',304,166,20,14],['ell','a',200,92,16,16],['ell','v',252,84,22,13],['ell','a',266,186,7,6],['ell','n',176,130,7,5]],
      la:'M158 131Q200 122 242 131Q200 140 158 131Z',nd:[412,110,224,131],
      lb:[[300,62,'SKM','middle'],[84,90,'Tiroid','middle'],[23,104,'Trakea','middle'],[200,70,'KA','middle'],[252,66,'İJV','middle'],[180,156,'Longus kolli','middle'],[164,124,'SZ','end'],[190,196,'C6','middle'],[278,194,'VA'],[304,150,'AT','middle']],
      cap:'C6 düzeyinde enine kesit (lateral yaklaşım). Servikal sempatik zincir longus kolli kasının önünde, prevertebral fasyanın altındadır. İğne lateralden internal juguler ven ve karotisin arkasından geçer; enjektat prevertebral fasyanın altında yayılır.',
      c:'Lineer prob, C6 düzeyinde transvers; medial solda. İğne in-plane lateralden İJV ve karotisin arkasından; LA longus kolli önünde, fasya altında. Tiroid ve vertebral damarlar Doppler ile kontrol edilir.'},
    scp:{t:'Servikal pleksus bloğu (ara yaklaşım, C4)',tu:'Servikal pleksus bloğu, C4 transvers',o:MED,
      el:[fatTop(34),['ell','m',262,60,112,18],['line','fs','M150 80L380 84'],['ell','a',120,98,16,16],['ell','v',160,86,22,12],['ell','m2',178,140,26,22],['ell','m2',244,140,40,26],['ell','m2',336,132,50,32],['line','fs','M150 108L400 110'],['rbone',205,188,54,14],['ell','n',334,92,5,4],['ell','n',310,94,5,4],['ell','n',176,116,4,3]],
      la:'M266 94Q318 84 370 94Q318 102 266 94Z',nd:[412,66,324,93],
      lb:[[262,64,'SKM','middle'],[120,78,'KA','middle'],[160,70,'İJV','middle'],[178,144,'AS','middle'],[244,144,'OS','middle'],[336,136,'LS','middle'],[205,194,'C4','middle'],[346,80,'SSP']],
      cap:'C4 düzeyinde enine kesit, SKM’nin arka kenarının orta noktası. Uç SKM’nin derin yüzü ile prevertebral fasya arasındaki planda (ara blok); LA bu planda yayılır ve süperfisyal servikal pleksus (SSP) dallarını sarar.',
      c:'Lineer prob, C4 düzeyinde transvers; medial solda. İğne in-plane lateralden; LA SKM’nin derin yüzünde ince tabaka; prevertebral fasya geçilmez.'},
    scpb:{t:'Yüzeyel servikal pleksus bloğu',tu:'Yüzeyel servikal pleksus bloğu, transvers',o:MED,
      el:[fatTop(34),['ell','m',190,58,120,16],['line','fs','M40 78Q200 84 410 74'],['line','fs','M120 128Q260 114 410 124'],['ell','m2',330,148,72,16],['ell','m2',150,152,40,14],['bone','M110 180Q160 174 200 180',110,200],['rbone',242,176,22,12],['ell','a',100,98,15,15],['ell','v',142,92,20,11],['ell','n',300,98,5,4],['ell','n',313,104,4,3],['ell','n',324,97,3,3]],
      la:'M294 68Q336 60 378 68Q336 76 294 68Z',nd:[412,52,342,68],
      lb:[[190,62,'SKM','middle'],[100,124,'KA','middle'],[142,112,'İJV','middle'],[330,152,'Orta skalen','middle'],[150,156,'Longus kapitis','middle'],[242,200,'TÇ','middle'],[312,118,'pleksus','middle'],[412,90,'yüzeyel fasya','end'],[412,140,'prevertebral fasya','end']],
      cap:'Orta boyun düzeyinde enine kesit, medial solda. Yüzeyel blokta LA SKM arka kenarında deri altına, yüzeyel servikal fasyanın üstüne verilir ve servikal pleksusun yüzeyel dallarına ulaşır.',
      c:'Lineer prob, orta boyunda SKM arka kenarı üzerinde transvers; medial solda. İğne in-plane lateralden, yüzeyel; LA yüzeyel servikal fasyanın üstünde, deri altında.'},
    spinal:{t:'Spinal anestezi (paramedian sagital oblik)',tu:'Spinal, paramedian sagital oblik (L3–L4)',o:KR,
      el:[fatTop(30),['band','m',30,104],['band','c',142,176],['bone','M20 118L120 104L130 112',20,130,134],['bone','M170 118L270 104L280 112',170,280,134],['bone','M320 118L420 104',320,420,134],['line','fs','M130 140H170'],['line','fs','M130 178H170'],['bone','M0 190H420',0,420]],
      la:'',nd:[226,30,139,160],
      lb:[[8,70,'Erektör spina'],[70,96,'Lamina','middle'],[220,96,'Lamina','middle'],[150,136,'LF + dura','middle'],[150,166,'BOS','middle'],[150,186,'Ön kompleks','middle'],[300,206,'Vertebra cismi','middle']],
      cap:'Paramedian sagital oblik kesit, kranial solda. Laminalar arasındaki pencerede posterior kompleks (ligamentum flavum ve dura) ve anterior kompleks görülür. Spinal iğne posterior kompleksi geçip intratekal boşluğa (BOS) ulaşır. İğne kaudalden, sefale açılanarak bu pencereye yönlendirilir.',
      c:'Konveks prob, paramedian sagital oblik, ışın 10–15° mediale eğik; kranial solda. Laminalar "testere dişi"; pencerede posterior ve anterior kompleks. Rutinde ön tarama ile orta hat, derinlik ve aralık işaretlenir; gerçek zamanlı yöntemde iğne probun kaudal ucundan in-plane, sefale açılanarak girer.'},
    epidural:{t:'Epidural (paramedian sagital oblik)',tu:'Epidural, paramedian sagital oblik (lomber)',o:KR,
      el:[fatTop(30),['band','m',30,104],['band','c',142,176],['bone','M20 118L120 104L130 112',20,130,134],['bone','M170 118L270 104L280 112',170,280,134],['bone','M320 118L420 104',320,420,134],['line','fs','M130 140H170'],['line','fs','M130 178H170'],['bone','M0 190H420',0,420]],
      la:'M136 139Q150 132 166 139Q150 144 136 139Z',nd:[237,30,152,134],
      lb:[[8,70,'Erektör spina'],[70,96,'Lamina','middle'],[220,96,'Lamina','middle'],[198,136,'LF'],[150,166,'BOS','middle'],[150,186,'Ön kompleks','middle'],[300,206,'Vertebra cismi','middle']],
      cap:'Paramedian sagital oblik kesit, kranial solda. Tuohy iğnesi kaudalden, sefale açılanarak ilerler; direnç kaybıyla ligamentum flavumu geçer ve posterior kompleksin hemen önündeki epidural aralıkta durur.',
      c:'Konveks prob, paramedian sagital oblik, ışın 10–15° mediale eğik; kranial solda. Rutinde ön tarama ile orta hat, derinlik ve laminalar arası pencere işaretlenir; gerçek zamanlı yöntemde Tuohy iğnesi probun kaudal ucundan in-plane girer ve direnç kaybıyla epidural aralıkta durur.'}
    };
  }
  function CZDATA3(){
    return {
    fam:{t:'Önkol ortası blokları (median, ulnar, radial)',tu:'Önkol ortası, median sinir',o:['radial (lateral)','ulnar (medial)'],
      el:[['band','f',8,26],['path','m','M0 26L420 26L420 70L0 70Z'],['ell','m2',110,98,104,26],['ell','m',300,96,110,28],['line','fs','M60 124Q210 116 360 124'],['ell','m2',210,158,200,24],['rbone',40,186,52,22],['rbone',380,188,52,22],['ell','n',210,122,13,6]],
      la:'M180 122Q210 110 242 122Q210 134 180 122Z',nd:[8,40,192,120],
      lb:[[8,48,'FCR / PL / FCU'],[110,102,'FDS','middle'],[300,104,'FDS','middle'],[210,162,'FDP','middle'],[210,114,'MS','middle'],[52,198,'Radius','middle'],[368,200,'Ulna','middle']],
      cap:'Önkol ortasında enine kesit. Median sinir yüzeyel (FDS) ve derin (FDP) fleksörler arasındaki fasyal planda seyreder. Ulnar sinir ulnar arterin ulnar tarafında, FCU altında; radial sinirin yüzeyel dalı radial arterin radial tarafında, brakioradialis altındadır. Her sinire 3–5 mL ayrı ayrı verilir.',
      c:'Lineer prob, önkol ortasında enine; radial solda. Median sinir FDS ile FDP arasında bal peteği görünümünde, arter eşliği yok. İğne in-plane; LA siniri çevreler. Ulnar ve radial sinir aynı düzeyde, kendi arterlerinin yanında ayrıca bloke edilir.'},
    ssna:{t:'Supraskapular sinir bloğu (anterior, supraklaviküler)',tu:'Anterior supraskapular blok, supraklaviküler fossa',o:['lateral','medial'],
      el:[['band','f',8,26],['ell','m',150,50,92,12],['ell','m2',300,150,86,36],['bone','M200 214Q300 196 420 206',200,420],['ell','a',176,86,6,5],['ell','n',126,82,7,6],['ell','n',248,98,9,8],['ell','n',268,90,9,8],['ell','n',264,112,9,8]],
      la:'M98 82Q126 66 158 80Q128 98 98 82Z',nd:[8,40,114,86],
      lb:[[150,46,'Omohyoid','middle'],[126,104,'SSS','middle'],[186,82,'TSA'],[268,76,'Üst trunkus','middle'],[300,154,'Orta skalen','middle'],[330,206,'1. kosta','middle']],
      cap:'Supraklaviküler fossada, klavikulanın hemen üstünde enine oblik kesit; lateral solda. Supraskapular sinir üst trunkustan ayrılıp omohyoid kasının altında laterale, supraskapular çentiğe doğru seyreder; pleksustan ayrı, küçük yuvarlak bir yapıdır. Enjektat omohyoidin altında siniri sarar. Transvers servikal artere (TSA) dikkat.',
      c:'Lineer prob, supraklaviküler fossada; lateral solda. Supraskapular sinir pleksustan laterale doğru izlenir, omohyoid altında. İğne in-plane lateralden; LA siniri omohyoid altında sarar. Damarlar Doppler ile kontrol edilir.'},
    axn:{t:'Aksiller sinir bloğu (posterior, kuadrilateral aralık)',tu:'Aksiller sinir bloğu, posterior kol',o:['kranial','kaudal'],
      el:[['band','f',8,26],['band','m',26,92],['ell','m2',100,122,96,22],['bone','M150 182Q270 150 420 158',150,420],['ell','a',240,146,8,7],['ell','n',214,150,7,5]],
      la:'M186 148Q238 130 286 146Q236 162 186 148Z',nd:[412,40,256,144],
      lb:[[8,60,'Deltoid'],[100,126,'Teres minör','middle'],[300,190,'Humerus cerrahi boynu','middle'],[214,166,'AS','middle'],[252,140,'PSHA']],
      cap:'Kolun posteriorunda, humerus cerrahi boynu düzeyinde sagital kesit; kranial solda. Aksiller sinir posterior sirkumfleks humeral arterle (PSHA) birlikte kuadrilateral aralıktan çıkar ve deltoidin derininde humerus boynunu sarar. Enjektat deltoid ile humerus arasında, arterin çevresine verilir.',
      c:'Lineer prob, kolun posteriorunda sagital, akromiyonun altında; kranial solda. PSHA Doppler ile bulunur, aksiller sinir yanındadır. İğne in-plane kaudalden; LA arterin çevresinde, deltoidin derininde yayılır.'},
    lfcn:{t:'Lateral femoral kutanöz sinir (LFKS) bloğu',tu:'LFKS bloğu, SİAS distalinde transvers',o:['lateral','medial'],
      el:[['band','f',8,30],['line','fs','M0 40Q210 34 420 40'],['path','m','M0 44L150 44Q178 54 184 78Q166 100 0 108Z'],['path','m','M420 44L252 44Q226 54 220 76Q238 100 420 106Z'],
        ['line','fs','M150 44Q202 40 252 44'],['line','fs','M0 112Q200 92 420 110'],['path','m2','M0 116Q200 98 420 114L420 220L0 220Z'],['ell','n',196,62,6,5],['ell','n',208,78,5,4]],
      la:'M176 56Q202 46 230 56Q228 84 206 92Q184 86 176 56Z',nd:[8,26,190,62],leg:{n:'lateral femoral kutanöz sinir'},
      lb:[[8,36,'Fasya lata'],[80,80,'TFL','middle'],[340,78,'Sartorius','middle'],[216,60,'LFKS'],[210,160,'Rektus femoris / iliopsoas','middle'],[232,94,'LA']],
      cap:'SİAS\'in hemen distalinde enine kesit; lateral solda. LFKS, tensor fasya lata (TFL) ile sartorius arasında, fasya latanın iki katının oluşturduğu yağ dolu yassı tünelde seyreder; dallanması kişiden kişiye değişir. Enjektat bu tünelin içinde siniri çevreler (Nielsen ve ark., Reg Anesth Pain Med 2018).',
      c:'Lineer prob, SİAS distalinde enine; lateral solda. TFL ile sartorius arasındaki yağ dolu tünelde sinir küçük hipoekoik nokta(lar) olarak görülür. İğne in-plane lateralden tünele; iğne ucu izlenerek LA tünel boyunca yayılır.'},
    uas:{t:'Kolda seçici sinir blokları (kol orta–üst 1/3)',tu:'Kol orta–üst 1/3, transvers',o:['lateral','medial'],
      el:[['band','f',8,26],['ell','m',140,64,140,36],['ell','m2',100,150,120,40],['rbone',150,196,56,22],['ell','a',300,96,12,11],['ell','v',330,108,10,7],['ell','n',282,84,8,6],['ell','n',326,84,7,5],['ell','n',356,72,5,4]],
      la:'M264 88Q300 66 344 84Q348 118 304 122Q264 116 264 88Z',nd:[412,70,316,100],
      lb:[[140,60,'Biseps','middle'],[100,154,'Triseps / brakiyalis','middle'],[150,214,'Humerus','middle'],[300,100,'BA','middle'],[270,78,'M','end'],[332,76,'U'],[362,66,'MAKS']],
      cap:'Kolun orta–üst üçte birinde enine kesit. Median ve ulnar sinir brakiyal arter çevresinde, medial antebrakiyal kutanöz sinir yüzeyelde bloke edilir; radial ve muskulokutan sinirler kolun daha distalinde ayrıca bloke edilir. Aksiller bloğa göre dirsekte motor blok daha azdır.',
      c:'Lineer prob, kolun medialinde transvers; lateral solda. Brakiyal arter çevresinde median ve ulnar sinir. İğne in-plane medialden; LA sinirleri arterin çevresinde ayrı ayrı sarar.'}
    };
  }
  /* ---------- Ortak geometriden çizim: kitapçık tarzı kesit + USG animasyonu ---------- */
  var CZK={m:['t-musc','kas'],m2:['t-musc2','kas'],f:['t-fat','yağ'],b:['t-bone','kemik'],n:['t-nerve','sinir'],a:['t-vessel','arter'],v:['t-vein','ven'],l:['t-lig','tendon / bağ'],lu:['t-lung','akciğer'],p:['t-peri','periton / organ'],c:['t-csf','BOS'],k:['t-cart','kıkırdak']};
  var CZLEG={m:'musc',m2:'musc',b:'bone',n:'nerve',a:'vessel',v:'vein',l:'lig',lu:'lung',p:'peri',c:'csf',k:'cart'};
  var CZU={f:sg(44),m:'url(#um1)',m2:'url(#um2)',l:'url(#ulg)',lu:sg(64),p:sg(56)};
  var USGP='<pattern id="um1" width="16" height="7" patternUnits="userSpaceOnUse"><rect width="16" height="7" fill="'+sg(84)+'"/><path d="M0 3.5Q4 2.3 8 3.5T16 3.5" stroke="'+sg(118)+'" stroke-width=".8" fill="none"/></pattern><pattern id="um2" width="16" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(8)"><rect width="16" height="7" fill="'+sg(74)+'"/><path d="M0 3.5Q4 2.3 8 3.5T16 3.5" stroke="'+sg(106)+'" stroke-width=".8" fill="none"/></pattern><pattern id="ulg" width="10" height="4" patternUnits="userSpaceOnUse"><rect width="10" height="4" fill="'+sg(132)+'"/><path d="M0 2H10" stroke="'+sg(190)+'" stroke-width=".9"/></pattern>';
  function czShape(e,cls,fill){var a=' class="'+cls+'"'+(fill?' fill="'+fill+'"':'');
    if(e[0]==='band')return '<rect x="0" y="'+e[2]+'" width="420" height="'+(e[3]-e[2])+'"'+a+'/>';
    if(e[0]==='ell')return '<ellipse cx="'+e[2]+'" cy="'+e[3]+'" rx="'+e[4]+'" ry="'+e[5]+'"'+a+'/>';
    if(e[0]==='path')return '<path d="'+e[2]+'"'+a+'/>';return ''}
  function czBoneD(e,sk){var b=(sk&&e[4])?e[4]:220;return e[0]==='bone'?e[1]+'L'+e[3]+' '+b+'L'+e[2]+' '+b+'Z':''}
  function czSk(s){var o=R(0,0,420,220,'t-fat')+R(0,0,420,8,'t-skin'),bn='',ln='',late='';
    s.el.forEach(function(e){var k=e[1];
      if(e[0]==='bone'){bn+='<path d="'+czBoneD(e,1)+'" class="t-bone"/>';return}
      if(e[0]==='rbone'){bn+=E(e[1],e[2],e[3],e[4],'t-bone');return}
      if(e[0]==='line'){ln+='<path d="'+e[2]+'" fill="none" class="'+(k==='pl'?'czpl':'fas')+'"/>';return}
      var sh=czShape(e,CZK[k][0]);if(k==='n'||k==='a'||k==='v')late+=sh;else o+=sh});
    o+=ln;if(s.la)o+='<path class="la" d="'+s.la+'"/>';o+=bn;
    o+=late+(s.seq?s.seq.map(function(q){return N(q[0][0],q[0][1],q[0][2],q[0][3])}).join(''):s.nd?N(s.nd[0],s.nd[1],s.nd[2],s.nd[3]):'')+s.lb.map(function(l){return T(l[0],l[1],l[2],l[3])}).join('')+T(8,20,s.o[0])+T(412,20,s.o[1],'end')+mlBadge(s,false);
    var seen={},lg=[];s.el.forEach(function(e){var k=e[0]==='bone'||e[0]==='rbone'?'b':e[0]==='line'?(e[1]==='pl'?'lu':''):e[1];if(k&&k!=='f'&&!seen[CZLEG[k]]){seen[CZLEG[k]]=1;lg.push([CZLEG[k],(s.leg&&s.leg[k])||CZK[k][1]])}});
    if(s.la)lg.push(['la','lokal anestezik']);
    return '<div class="fig"><p class="ft">'+s.t+'</p><svg class="sch" viewBox="0 0 420 220" role="img" aria-label="'+s.t+' şematik kesit çizimi">'+o+'</svg>'+leg(lg)+'<p class="fc">'+s.cap+'</p></div>'}
  function czUs(s){var base='',sharp='',late='';
    s.el.forEach(function(e){var k=e[1];
      if(e[0]==='bone'){sharp+='<path d="'+czBoneD(e)+'" fill="#020202"/>'+sL(e[1],4,238);return}
      if(e[0]==='rbone'){var x1=e[1]-e[3],x2=e[1]+e[3],y=e[2],arc='M'+x1+' '+y+'A'+e[3]+' '+e[4]+' 0 0 1 '+x2+' '+y;sharp+='<path d="'+arc+'L'+x2+' 220L'+x1+' 220Z" fill="#020202"/>'+sL(arc,4,238);return}
      if(e[0]==='line'){sharp+=k==='pl'?sL(e[2],2.6,232)+'<path d="'+e[2]+'" transform="translate(0 22)" fill="none" stroke="'+sg(120)+'" stroke-width="1.4"/><path d="'+e[2]+'" transform="translate(0 44)" fill="none" stroke="'+sg(90)+'" stroke-width="1.2"/>':sL(e[2],1.6,196);return}
      if(k==='n'){late+=sNerve(e[2],e[3],e[4],e[5]);return}
      if(k==='a'){late+=sVes(e[2],e[3],e[4],e[5],1);return}
      if(k==='v'){late+=sVn(e[2],e[3],e[4],e[5]);return}
      if(k==='c'){sharp+=czShape(e,'','#040404');return}
      if(k==='k'){sharp+=czShape(e,'',sg(34)).replace('/>',' stroke="'+sg(175)+'" stroke-width="1.3"/>');return}
      base+=czShape(e,'',CZU[k]||sg(60))});
    var la=s.seq?s.seq.map(function(q,i){return '<path class="ula q'+(i+1)+'" style="transform-box:view-box;transform-origin:'+q[0][2]+'px '+q[0][3]+'px" d="'+q[1]+'" fill="#030303" stroke="'+sg(150)+'" stroke-width=".8"/>'}).join(''):s.la?'<path class="ula" d="'+s.la+'" fill="#030303" stroke="'+sg(150)+'" stroke-width=".8"/>':'';
    var tk='';for(var y=20;y<220;y+=20)tk+='<circle cx="414" cy="'+y+'" r="'+(y%100?1:1.8)+'" fill="#bbb"/>';
    return '<div class="fig"><p class="ft">USG animasyonu · '+s.tu+'</p><svg class="usgsv" viewBox="0 0 420 220" role="img" aria-label="'+s.tu+', USG benzetimi: iğne ilerleyişi ve lokal anestezik yayılımı"><defs>'+USGF+USGP+'</defs><rect width="420" height="220" fill="#000"/><g filter="url(#usgbl)"><rect width="420" height="220" fill="'+sg(44)+'"/>'+base+'</g><rect width="420" height="220" filter="url(#usgsp)" opacity=".5"/>'+sL('M0 4H420',3,205)+la+sharp+late+(s.seq?s.seq.map(function(q,i){return sN(q[0][0],q[0][1],q[0][2],q[0][3],'q'+(i+1))}).join(''):s.nd?sN(s.nd[0],s.nd[1],s.nd[2],s.nd[3]):'')+tk+s.lb.map(function(l){return sT(l[0],l[1],l[2],l[3])}).join('')+sT(6,19,s.o[0])+sT(404,19,s.o[1],'end')+mlBadge(s,true)+'</svg><p class="fc">'+s.c+' Şematik benzetimdir, gerçek hasta görüntüsü değildir.</p></div>'}
  // Medial–lateral göstergesi: köşelerde medial/lateral yazamayan kesitler için (sagital, derinlik ekseni medial–lateral olanlar)
  var MLB={kr:['medial–lateral: kesite dik','medial–lateral: out of plane'],ds:['yüzeyel: medial · derin: lateral','superficial: medial · deep: lateral'],dm:['derin: medial','deep: medial']};
  function mlType(s){var o=(s.o||[]).join(' ');if(s.ml)return s.ml;if(/kranial/.test(o))return 'kr';if(/^lateral \(anterior\)/.test((s.o||[])[0]))return 'dm';if(/^(anterior|proksimal)$/.test((s.o||[])[0]))return 'ds';return ''}
  function mlBadge(s,us){var k=mlType(s);if(!k)return '';var t=MLB[k][0],w=Math.max(t.length,MLB[k][1].length)*5.1+30,x0=210-w/2,c=us?'#ffe680':'#0B6E7F';
    var ic=k==='kr'?'<circle cx="'+(x0+11)+'" cy="15" r="4.2" fill="none" stroke="'+c+'" stroke-width="1.4"/><circle cx="'+(x0+11)+'" cy="15" r="1.4" fill="'+c+'"/>':'<path d="M'+(x0+11)+' 10.5V19M'+(x0+8)+' 16.2L'+(x0+11)+' 19.4L'+(x0+14)+' 16.2" fill="none" stroke="'+c+'" stroke-width="1.4" stroke-linecap="round"/>';
    return '<g class="mlb"><rect x="'+x0+'" y="7" width="'+w+'" height="16" rx="8" fill="'+(us?'rgba(0,0,0,.55)':'rgba(255,255,255,.88)')+'" stroke="'+c+'" stroke-width=".8"/>'+ic+'<text x="'+(x0+20)+'" y="18.4" font-size="9" font-weight="600" font-family="Inter,sans-serif" fill="'+c+'">'+t+'</text></g>'}
  var CZ=Object.assign(CZDATA(),CZDATA2(),CZDATA3());USGRX.push(['fam',/nkol ortasında/],['uas',/olda seçici/],['sifib',/fas(i)?ya iliaka/i],['lfcn',/LFCN|ateral femoral kutan/i]);
  Object.keys(CZ).forEach(function(k){ANIM[k]=function(){return czSk(CZ[k])}});
  window.BN_usg=function(k){return CZ[k]?czUs(CZ[k]):''};
  function usgReal(k){
    var real=window.BNUSG&&BNUSG.has(k)?BNUSG.html(k):'';
    var a=USGFIG[k];if(!a)return real;
    return real+'<div class="src" style="margin:4px 0 12px"><b>'+(bnEN()?'Published ultrasound references:':'Yayımlanmış USG kaynakları:')+'</b><ul class="notes" style="margin-top:4px">'+a.map(usgSourceItem).join('')+'</ul></div>';
  }
  function usgLinks(k){return usgSim(k)+usgReal(k)}
  function usgLinkKind(href){
    var u;try{u=new URL(href,location.href)}catch(e){return 'external'}
    var host=u.hostname.toLowerCase(), figure=/\/figures?\//i.test(u.pathname);
    if((host==='google.com'||host.endsWith('.google.com')||host==='images.google.com')&&u.pathname==='/search')return 'image-search';
    if(host==='pmc.ncbi.nlm.nih.gov'||(host==='www.ncbi.nlm.nih.gov'&&u.pathname.indexOf('/pmc/')===0))return figure?'pmc-figure':'pmc-article';
    if(host==='pubmed.ncbi.nlm.nih.gov')return u.searchParams.has('term')?'pubmed-search':'pubmed-article';
    if(host==='radiopaedia.org')return 'radiopaedia';
    if(/(?:^|\.)(?:springeropen\.com|biomedcentral\.com|springer\.com)$/.test(host))return figure?'publisher-figure':'publisher-article';
    return 'external';
  }
  function usgLinkNote(href){
    var kinds={
      'pmc-figure':['PubMed Central · Makale şekli','PubMed Central · Article figure'],
      'pmc-article':['PubMed Central · Makale','PubMed Central · Article'],
      'publisher-figure':['Yayıncı sitesi · Makale şekli','Publisher site · Article figure'],
      'publisher-article':['Yayıncı sitesi · Makale','Publisher site · Article'],
      'pubmed-search':['PubMed · Literatür araması','PubMed · Literature search'],
      'pubmed-article':['PubMed · Makale kaydı','PubMed · Article record'],
      'radiopaedia':['Radiopaedia · Eğitim kaynağı','Radiopaedia · Educational resource'],
      external:['Dış kaynak','External reference']
    };
    return (kinds[usgLinkKind(href)]||kinds.external)[bnEN()?1:0];
  }
  function usgSourceItem(l){
    if(usgLinkKind(l[1])==='image-search')return '';
    return '<li>'+linkOf(l[0],l[1])+' <span class="src">'+esc(usgLinkNote(l[1]))+'</span></li>';
  }
  function renderImg(){
    var en=bnEN();
    $('p-img').innerHTML='<h2>'+(en?'Ultrasound & Doppler':'USG ve Doppler')+'</h2>'+
      '<p class="src" style="margin:6px 0 10px">'+(en?'Drawings are schematic teaching aids, not patient images. Links open published figures, articles, or reference resources. Check reuse permissions at the original source.':'Çizimler eğitim amaçlı şemalardır; gerçek hasta görüntüsü değildir. Bağlantılar yayımlanmış şekillere, makalelere veya başvuru kaynaklarına gider. Yeniden kullanım iznini özgün kaynaktan kontrol edin.')+'</p>'+
      '<p class="src" style="margin:6px 0 10px">'+(en?'Safety reminder: Consider Doppler, when appropriate, to help identify vessels near the planned needle path.':'Güvenlik hatırlatması: Planlanan iğne yolu yakınındaki damarları değerlendirmek için uygun olduğunda Doppler kullanmayı düşünün.')+'</p>'+
      USGIMG.map(function(b){
        var refs=b[1].map(usgSourceItem).join(''), drawing=usgRow(b[0],'');
        return refs||drawing?'<div class="usg-source-card"><h3>'+esc(b[0])+'</h3>'+drawing+(refs?'<ul class="notes" style="margin-top:8px">'+refs+'</ul>':'')+'</div>':'';
      }).join('');
  }
  function renderPng(){
    var by={},order=[];PGB.forEach(function(r){if(!by[r[0]]){by[r[0]]=[];order.push(r[0])}by[r[0]].push(r)});
    $('p-png').innerHTML='<h2>PENG bloğu (pericapsular nerve group)</h2><p class="src" style="margin:6px 0 10px">PubMed taraması: başlıkta PENG ve pericapsular nerve group (403 kayıttan meta-analiz, randomize çalışma, olgu serisi ve bildirimleri seçildi; hepsi taranmadı). Kılavuz önerisi değildir; kanıt etiketi sayfadaki kurala göre. Olumsuz sonuçlu çalışmalar da dahil. Birçok çalışma bloğun kuadriseps zayıflığına yol açabildiğini ve hacim ve konsantrasyonun ayarlanması gerektiğini ele alıyor.</p>'+
      order.map(function(k){return '<h3 class="grp">'+esc(k)+'</h3><ul class="notes">'+by[k].map(function(r){return '<li>'+esc(r[1])+' <span class="chip na">'+esc(evDesign(r[2]))+'</span><br>'+src(PRO[r[3]])+'</li>'}).join('')+'</ul>'}).join('')}
  var CRD=D.CRD;
  var CRDSRC=D.CRDSRC;
  Object.keys(CRDSRC).forEach(function(k){PRO[k]={t:CRDSRC[k][0],u:CRDSRC[k][1]}});
  var CRDNOTE=D.CRDNOTE;
  var FIBD=D.FIBD;
  var FIBSRC=D.FIBSRC;
  Object.keys(FIBSRC).forEach(function(k){PRO[k]={t:FIBSRC[k][0],u:FIBSRC[k][1]}});
  var FIBNOTE=D.FIBNOTE;
  function renderFib(){
    var by={},order=[];FIBD.forEach(function(r){if(!by[r[0]]){by[r[0]]=[];order.push(r[0])}by[r[0]].push(r)});
    $('p-fib').innerHTML='<h2>Fasiya iliaka bloğu: cerrahi kapsamı</h2><p class="src" style="margin:6px 0 10px">'+esc(FIBNOTE)+'</p>'+
      order.map(function(k){return '<h3 class="grp">'+esc(k)+'</h3><ul class="notes">'+by[k].map(function(r){return '<li>'+esc(r[1])+' <span class="chip na">'+esc(evDesign(r[2]))+'</span><br>'+src(PRO[r[3]])+'</li>'}).join('')+'</ul>'}).join('')}
  function renderCrd(){
    var by={},order=[];CRD.forEach(function(r){if(!by[r[0]]){by[r[0]]=[];order.push(r[0])}by[r[0]].push(r)});
    $('p-crd').innerHTML='<h2>Kalp cerrahisi ve kateter laboratuvarı: ESP, TTP, PENG</h2><p class="src" style="margin:6px 0 10px">'+esc(CRDNOTE)+'</p>'+
      order.map(function(k){return '<h3 class="grp">'+esc(k)+'</h3><ul class="notes">'+by[k].map(function(r){return '<li>'+esc(r[1])+' <span class="chip na">'+esc(evDesign(r[2]))+'</span><br>'+src(PRO[r[3]])+'</li>'}).join('')+'</ul>'}).join('')}
  function renderTfb(){
    var by={},order=[];TFB.forEach(function(r){if(!by[r[0]]){by[r[0]]=[];order.push(r[0])}by[r[0]].push(r)});
    $('p-tfb').innerHTML='<h2>Transversalis fasya plan bloğu (TFPB)</h2><p class="src" style="margin:6px 0 10px">Obstetride (sezaryen) en çok çalışılan alan. PubMed taraması: başlıkta "transversalis fascia plane block" kayıtları; olgu serisi ve bildirimleri ayrıca listelendi. Kılavuz önerisi değildir; kanıt etiketi sayfadaki kurala göre. Olumsuz sonuçlu çalışmalar da dahil.</p>'+
      order.map(function(k){return '<h3 class="grp">'+esc(k)+'</h3><ul class="notes">'+by[k].map(function(r){return '<li>'+esc(r[1])+' <span class="chip na">'+esc(evDesign(r[2]))+'</span><br>'+src(PRO[r[3]])+'</li>'}).join('')+'</ul>'}).join('')}
  function renderGrk(){
    var by={},order=[];GRK.forEach(function(r){if(!by[r[0]]){by[r[0]]=[];order.push(r[0])}by[r[0]].push(r)});
    $('p-grk').innerHTML='<h2>Türkiye\'den yayınlar: rejyonel anestezi ve güncel blok yazıları</h2><p class="src" style="margin:6px 0 10px">'+(bnEN()?'Scope: this list comes from a single-author search (Yavuz Gürkan, Koç University); it does not cover all publications from Türkiye and does not imply a preference or recommendation. The same studies also appear on the related block cards under "Literature on this block". PubMed search: author searches for "Gurkan Y", "Gürkan Yavuz" and "Yavuz Gürkan" plus a Koç University affiliation query; records without a DOI (and without PMC full text) were excluded; only records with Yavuz as the first name or with the name order reversed were included (the earlier period is mostly Kocaeli University). Name collisions are possible. Labels describe study design, not certainty.':'Kapsam: bu liste tek bir yazar taramasından derlendi (Yavuz Gürkan, Koç Üniversitesi); Türkiye\'deki bütün yayınları kapsamaz, bir tercih ya da öneri anlamı taşımaz. Aynı çalışmalar ilgili blok kartlarında "Bu blokla ilgili literatür" altında da gösterilir. PubMed taraması: "Gurkan Y", "Gürkan Yavuz" ve "Yavuz Gürkan" yazar aramaları ve Koç Üniversitesi bağlantılı sorgu; DOI\'si olmayan kayıtlar (PMC tam metni de yoksa) alınmadı; yalnızca ilk adı Yavuz olan veya ters yazımlı kayıtlar alındı (eski dönem çoğunlukla Kocaeli Üniversitesi). Ad benzerliği olabilir. Etiketler kanıt kesinliğini değil, çalışma türünü gösterir.')+'</p>'+
      order.map(function(k){return '<h3 class="grp">'+esc(k)+'</h3><ul class="notes">'+by[k].map(function(r){return '<li>'+esc(r[1])+' <span class="chip na">'+esc(evDesign(r[2]))+'</span><br>'+src(PRO[r[3]])+'</li>'}).join('')+'</ul>'}).join('')}
  function renderNew(){
    $('p-new').innerHTML='<h2>Yeni nesil fasiyal plan blokları</h2><p class="src" style="margin:6px 0 10px">'+(bnEN()?'PubMed search by author name (Tulgar and Çiftçi for M-TAPA, RIFPB and SPSIP; Elsharkawy and Altıparmak for RIB). Most studies come from the groups that developed the blocks. Labels describe study design, not certainty.':'PubMed taraması, yazar adlarıyla (M-TAPA, RIFPB ve SPSIP için Tulgar ve Çiftçi; RIB için Elsharkawy ve Altıparmak). Çalışmaların çoğu bloğu geliştiren gruptan çıkıyor. Etiketler kanıt kesinliğini değil, çalışma türünü gösterir.')+'</p>'+
      NEWB.map(function(b){return '<h3 class="grp">'+esc(b[0])+'</h3><p class="src">'+esc(b[1])+'</p><ul class="notes">'+b[2].map(function(r){return '<li><b>'+esc(r[0])+'</b> <span class="chip na">'+esc(evDesign(r[1]))+'</span><br>'+src(PRO[r[2]])+'</li>'}).join('')+'</ul>'}).join('')}
  function renderAll(){renderImg();renderCrd();renderFib();renderPng();renderTfb();renderGrk();renderNew();renderBlock();renderAcg();renderCom();renderSrc();renderFoot();renderOrig()}

  var demoActive=false, caseTransferKey='bn-language-case-transfer-v1';
  function setDemo(on){
    demoActive=on;
    var badge=$('vaka-ornek-etiket');
    badge.hidden=!on;
    badge.textContent=on?(window.BN_LANG==='en'?'Example case':'Örnek vaka'):'';
  }
  function snapshotCase(){
    return {reg:$('reg').value,appr:$('appr').value,proc:$('proc').value,
      acg:acgSel.value,crcl:$('crcl').value,last:$('last').value,demo:demoActive,
      factors:COMIDS.filter(function(c){return $('c-'+c).checked})};
  }
  function hasCase(v){return Boolean(v.reg||v.appr!=='open'||v.proc||v.acg||v.crcl||v.last||v.factors.length)}
  function setCase(v){
    $('reg').value=v.reg;$('appr').value=v.appr;fillProc();
    if(procList().indexOf(v.proc)!==-1)$('proc').value=v.proc;
    acgSel.value=v.acg;$('crcl').value=v.crcl;$('last').value=v.last||'';
    COMIDS.forEach(function(c){$('c-'+c).checked=(v.factors||[]).indexOf(c)!==-1});
    setDemo(v.demo===true);renderAll();
  }
  /* One-shot, tab-scoped transfer: never keep case values in localStorage or a URL. */
  window.bnPrepareLanguageChange=function(lang){
    var v=snapshotCase();
    try{sessionStorage.setItem(caseTransferKey,JSON.stringify({at:Date.now(),lang:lang,path:location.pathname,v:v}));return true}
    catch(x){
      if(!hasCase(v)&&!v.demo)return true;
      return window.confirm(window.BN_LANG==='en'?'The case cannot be transferred. Switch language and clear it?':'Vaka aktarılamıyor. Dili değiştirip bu vakayı temizlemek istiyor musunuz?');
    }
  };
  function restoreLanguageCase(){
    try{
      var raw=sessionStorage.getItem(caseTransferKey);sessionStorage.removeItem(caseTransferKey);
      var t=raw&&JSON.parse(raw), age=t&&Date.now()-t.at;
      if(t&&t.v&&t.path===location.pathname&&t.lang===window.BN_LANG&&age>=0&&age<120000){setCase(t.v);return true}
    }catch(x){}
    return false;
  }
  ['reg','appr'].forEach(function(id){$(id).addEventListener('change',function(){fillProc();renderAll()})});
  $('vaka-yeni').addEventListener('click',function(){araClear();setCase({reg:'',appr:'open',proc:'',acg:'',crcl:''})});
  $('vaka-ornek').addEventListener('click',function(){
    if(!demoActive&&hasCase(snapshotCase())&&!window.confirm(window.BN_LANG==='en'?'Opening the example replaces the current case. Continue?':'Örnek vaka mevcut vakanın yerine geçecek. Devam edilsin mi?'))return;
    setCase({reg:'limb',appr:'open',proc:'tka',acg:'riv_lo',crcl:'30-49',demo:true});
    var b=$('vaka-ornek-etiket');if(b&&window.innerWidth<900)b.scrollIntoView({behavior:'smooth',block:'start'});
  });
  ['proc','acg','crcl','last'].concat(COMIDS.map(function(c){return 'c-'+c})).forEach(function(id){$(id).addEventListener('input',renderAll);$(id).addEventListener('change',renderAll)});
  /* Şema açılınca ekrana getir; düğmenin odağını koru */
  function showFig(k){var b=$('p-block').querySelector('.play[data-k="'+k+'"]');if(!b)return;
    var d=b.closest('details');if(d)d.open=true;
    try{b.focus({preventScroll:true})}catch(x){}
    if(openAnim[k])b.scrollIntoView({block:'start',behavior:window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
  function setCmp(r,v){r.value=v;cmpPos[r.getAttribute('data-id')]=+v;r.parentNode.querySelector('.cmp').style.setProperty('--pos',v+'%')}
  $('p-block').addEventListener('input',function(e){if(e.target.classList.contains('cmprange'))setCmp(e.target,e.target.value)});
  $('p-block').addEventListener('click',function(e){var c=e.target.closest&&e.target.closest('.cmpbtn');if(c)setCmp(c.closest('.cmpfig').querySelector('.cmprange'),c.getAttribute('data-v'))});
  $('p-block').addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('.play');if(!b||b.hasAttribute('data-a3d'))return;
    var k=b.getAttribute('data-k');openAnim[k]=!openAnim[k];renderBlock();showFig(k);
  });

  /* ---------- Sekmeler ---------- */
  var TABS=['guide','dose','safe','ver'];
  function show(w){TABS.forEach(function(t){$('view-'+t).hidden=(t!==w);$('tab-'+t).setAttribute('aria-selected',String(t===w));$('tab-'+t).tabIndex=(t===w)?0:-1})}
  TABS.forEach(function(t,i){var b=$('tab-'+t);b.addEventListener('click',function(){show(t)});b.addEventListener('keydown',function(e){var k=e.key,n=null;if(k==='ArrowRight'||k==='ArrowDown')n=TABS[(i+1)%TABS.length];else if(k==='ArrowLeft'||k==='ArrowUp')n=TABS[(i+TABS.length-1)%TABS.length];else if(k==='Home')n=TABS[0];else if(k==='End')n=TABS[TABS.length-1];if(n){e.preventDefault();show(n);$('tab-'+n).focus()}})});

  /* ---------- Doğrulama kaydı ---------- */
  var VS={ok:['rec','Doğrulandı'],part:['opt','Kısmen'],no:['no','Doğrulanamadı'],x:['na','Not']};
  var VER=D.VER;
  $('verlist').innerHTML=VER.map(function(v){var s=VS[v[0]];return '<li class="v"><span class="chip '+s[0]+'">'+s[1]+'</span><div><b>'+esc(v[1])+'</b></div><div class="d">'+esc(v[2])+'</div></li>'}).join('');

  function safeList(L){return '<ul class="notes" style="margin-top:10px">'+L.map(function(r){return '<li><b>'+esc(r[0])+':</b> '+esc(r[1])+(PRO[r[2]]?'<br><span class="src">'+src(PRO[r[2]])+'</span>':'')+'</li>'}).join('')+'</ul>'}
  function renderSafe(){
    $('p-dose').innerHTML='<div class="sec-h"><h2>Lokal anestezik en yüksek dozları</h2><span class="src">Erişkin, tek doz. Yaşlı, kırılgan, gebe ve organ yetmezliği olan hastada ve çoklu blokta daha düşük doz hedefleyin.</span></div>'+safeList(D.DOSE||[]);
    $('p-safe').innerHTML='<div class="sec-h"><h2>Güvenlik</h2><span class="src">Toplam doz, LAST tedavisi, enjeksiyon basıncı ve kompartman sendromu.</span></div>'+safeList(D.SAFE||[])}
  function closeZoom(){var o=document.getElementById('zoomv');if(o){o.remove();if(closeZoom.ret)try{closeZoom.ret.focus()}catch(x){}}}
  document.addEventListener('click',function(e){
    var z=e.target.closest&&e.target.closest('#zoomv');if(z){closeZoom();return}
    var sv=e.target.closest&&e.target.closest('.fig svg');if(!sv||sv.closest('#a3d-fallback'))return;
    var o=document.createElement('div');o.id='zoomv';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',(sv.getAttribute('aria-label')||'Çizim')+' (büyütülmüş)');
    var b=document.createElement('button');b.type='button';b.className='zx';b.textContent='Kapat ✕';o.appendChild(b);var zf=document.createElement('div');zf.className='fig zf';zf.appendChild(sv.cloneNode(true));o.appendChild(zf);
    closeZoom.ret=sv;document.body.appendChild(o);b.focus();
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeZoom()});
  showMeta(D.__meta);
  if(!restoreLanguageCase()){fillProc();renderAll()}renderSafe();


}
(window.__DATA?Promise.resolve(window.__DATA):Promise.all(DATA_FILES.map(function(f){return fetch((window.BN_LANG==='en'?'data/en/':'data/')+f+'.json').then(function(r){if(!r.ok)throw new Error(f);return r.json()})}))).then(function(arr){
  var D={__meta:[]};arr.forEach(function(x){D.__meta.push(x._meta);for(var k in x.data)D[k]=x.data[k]});
  if(window.BN_LANG!=='en'||window.__DATA)return APP(D);
  /* İngilizce blok adı → Türkçe ad; dosya alınamazsa uygulama yine açılır */
  return fetch('data/cerrahi_bloklar.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(t){var m={},P=t.data.PROC;Object.keys(D.PROC).forEach(function(k){var q=P[k]&&P[k].items;if(!q||q.length!==D.PROC[k].items.length)return;D.PROC[k].items.forEach(function(it,i){m[it.n]=q[i].n})});D.__ntr=m},function(){}).then(function(){APP(D)});
}).catch(function(e){document.body.insertAdjacentHTML('afterbegin','<p style="padding:16px;color:#A92F2A">İçerik dosyası yüklenemedi: '+e.message+'. Uygulamayı bir web sunucusu üzerinden açın.</p>')});
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')&&!window.Capacitor){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').then(function(reg){var had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',function(){if(!had){had=true;return}var b=document.getElementById('upd');if(b)return;b=document.createElement('div');b.id='upd';b.setAttribute('role','status');b.innerHTML='Yeni sürüm hazır. <button type="button">Yenile</button>';b.querySelector('button').onclick=function(){location.reload()};document.body.appendChild(b)});setInterval(function(){reg.update().catch(function(){})},36e5);document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')reg.update().catch(function(){})})}).catch(function(){})})}
/* Çevrimdışıyken uygulama dışındaki sayfalara (ana sayfa, gizlilik) giden bağlantılar hata sayfası yerine not gösterir. */
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||navigator.onLine)return;var u=new URL(a.href,location.href);if(u.origin!==location.origin||u.pathname.indexOf('/app/')===0)return;e.preventDefault();var n=document.getElementById('offmsg');if(!n){n=document.createElement('div');n.id='offmsg';n.setAttribute('role','status');document.body.appendChild(n)}n.textContent='İnternet bağlantısı yok: bu sayfa açılamıyor. Uygulama çevrimdışı çalışmaya devam ediyor.';clearTimeout(n._t);n._t=setTimeout(function(){n.remove()},5000)});
