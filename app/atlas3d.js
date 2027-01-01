/* BlokNavi – 3B anatomi atlası (karın duvarı pilotu)
   Kendi şematik modelimiz: katman katman diseksiyon, kas işlevi, kompartman/plan, sinir seyri ve enine kesit.
   Gövde yüzeyi anat3d.js içindeki surf() ile aynıdır; katmanlar yüzeyden içe doğru ofsetle çizilir.
   Kaynaklar: Rozen 2008 (sinir seyri), Chin 2017 (karın duvarı blokları), standart anatomi (Gray's Anatomy for Students). */
import { THREE, surf, tp, buildBody, V, t, esc, L, CSS, srcHtml, openBlock, PAL, stdMat, stdLights, segBand } from './anat3d.js';
import { setAtlasLook, leaderLayout, ATLAS_CSS, atlasPref, saveAtlasPref } from './atlas-style.js';

var EN = L === 'en';
function tx(tr, en) { return EN ? en : tr; }

/* ---------- Katmanlar (sağ taraf açıları negatif; sol tarafa aynalanır) ---------- */
/* seg: [th0, th1, tip]  tip m = kas, a = aponeuroz ; off: yüzeyden içe derinlik (m) */
var LAY = [
  { k: 'skin', n: { tr: 'Deri', en: 'Skin' } },
  { k: 'fat', n: { tr: 'Cilt altı yağ (Camper/Scarpa)', en: 'Subcutaneous fat (Camper/Scarpa)' }, off: 0.004, y: [0.885, 1.235], seg: [[-178, 0, 'f']], col: PAL.fat, op: 0.55 },
  { k: 'eo', n: { tr: 'Eksternal oblik kas', en: 'External oblique' }, off: 0.009, y: [0.90, 1.215], seg: [[-150, -17, 'm'], [-17, -0.5, 'a']], col: 0xb4473f, fib: [1, -1] },
  { k: 'ra', n: { tr: 'Rektus abdominis', en: 'Rectus abdominis' }, off: 0.0125, y: [0.895, 1.225], seg: [[-13, -2, 'm']], col: 0xa63a35, fib: [0, 1], thick: 1 },
  { k: 'io', n: { tr: 'İnternal oblik kas', en: 'Internal oblique' }, off: 0.0145, y: [0.905, 1.18], seg: [[-145, -18, 'm'], [-18, -0.5, 'a']], col: 0xc2594d, fib: [1, 1] },
  { k: 'ta', n: { tr: 'Transversus abdominis', en: 'Transversus abdominis' }, off: 0.0195, y: [0.91, 1.19], seg: [[-152, -126, 'a'], [-126, -22, 'm'], [-22, -0.5, 'a']], col: 0xcf6b5c, fib: [1, 0] },
  { k: 'tf', n: { tr: 'Transversalis fasya', en: 'Transversalis fascia' }, off: 0.0225, post: 0.018, y: [0.90, 1.20], seg: [[-162, -0.5, 'fs']], col: PAL.fascia, op: 0.5 },
  { k: 'per', n: { tr: 'Periton', en: 'Peritoneum' }, off: 0.0255, post: 0.018, y: [0.90, 1.20], seg: [[-150, -0.5, 'p']], col: PAL.pleura, op: 0.35 },
  { k: 'esm', n: { tr: 'Erector spinae', en: 'Erector spinae' }, off: 0.008, y: [0.97, 1.32], seg: [[-178, -158, 'm']], col: 0xa8413a, fib: [0, 1] },
  { k: 'ql', n: { tr: 'Kuadratus lumborum', en: 'Quadratus lumborum' }, off: 0.034, y: [1.0, 1.19], seg: [[-157, -138, 'm']], col: 0x9c3e38, fib: [0, 1] }
];
/* Göğüs duvarı ve sırt (gövde duvarı atlası, 2026-12-11) */
LAY.push(
  { k: 'ld', n: { tr: 'Latissimus dorsi', en: 'Latissimus dorsi' }, off: 0.007, y: [1.0, 1.31], seg: [[-172, -128, 'm']], col: 0xb4473f, fib: [0.8, 1] },
  { k: 'trap', n: { tr: 'Trapezius', en: 'Trapezius' }, off: 0.006, y: [1.30, 1.47], seg: [[-180, -140, 'm']], col: 0xb4473f, fib: [1, 0.4] },
  { k: 'rhom', n: { tr: 'Romboid majör', en: 'Rhomboid major' }, off: 0.012, y: [1.31, 1.42], seg: [[-178, -152, 'm']], col: 0xa63a35, fib: [1, -0.7] },
  { k: 'esmT', n: { tr: 'Erector spinae (torasik)', en: 'Erector spinae (thoracic)' }, off: 0.02, y: [1.30, 1.46], seg: [[-177, -160, 'm']], col: 0xa8413a, fib: [0, 1] },
  { k: 'pecM', n: { tr: 'Pektoralis majör', en: 'Pectoralis major' }, off: 0.008, y: [1.26, 1.44], seg: [[-80, -3, 'm']], col: 0xb4473f, fib: [1, 0.25] },
  { k: 'pecm', n: { tr: 'Pektoralis minör', en: 'Pectoralis minor' }, off: 0.016, y: [1.27, 1.39], seg: [[-62, -28, 'm']], col: 0x9c3e38, fib: [0.3, 1] },
  { k: 'sa', n: { tr: 'Serratus anterior', en: 'Serratus anterior' }, off: 0.013, y: [1.14, 1.37], seg: [[-122, -62, 'm']], col: 0xc2594d, fib: [1, -0.4] },
  { k: 'icm', n: { tr: 'İnterkostal kaslar', en: 'Intercostal muscles' }, off: 0.027, y: [1.22, 1.45], seg: [[-174, -8, 'm']], col: 0x8e3530, op: 0.75, fib: [1, -1] },
  { k: 'pl', n: { tr: 'Paryetal plevra', en: 'Parietal pleura' }, off: 0.033, y: [1.20, 1.45], seg: [[-172, -6, 'p']], col: PAL.pleura, op: 0.35 }
);
var RISE = { fat: 1, eo: 1, io: 1, ta: 1, tf: 1, per: 1 }; /* arkada kostalar boyunca katmanlar yukarı uzanır */
var GROUPS = [
  { k: 'skin', n: { tr: 'Deri', en: 'Skin' }, ls: ['skin'] },
  { k: 'fat', n: { tr: 'Yağ', en: 'Fat' }, ls: ['fat'] },
  { k: 'tho', n: { tr: 'Göğüs/sırt yüzeyel kasları', en: 'Chest/back superficial muscles' }, ls: ['ld', 'trap', 'pecM'] },
  { k: 'tho2', n: { tr: 'Göğüs/sırt derin kasları', en: 'Chest/back deep muscles' }, ls: ['rhom', 'pecm', 'sa', 'esmT'] },
  { k: 'icm', n: { tr: 'İnterkostal, plevra', en: 'Intercostal, pleura' }, ls: ['icm', 'pl'] },
  { k: 'eo', n: { tr: 'Eksternal oblik', en: 'Ext. oblique' }, ls: ['eo'] },
  { k: 'ra', n: { tr: 'Rektus', en: 'Rectus' }, ls: ['ra'] },
  { k: 'io', n: { tr: 'İnternal oblik', en: 'Int. oblique' }, ls: ['io'] },
  { k: 'ta', n: { tr: 'Transversus', en: 'Transversus' }, ls: ['ta'] },
  { k: 'tf', n: { tr: 'Transversalis f.', en: 'Transversalis f.' }, ls: ['tf'] },
  { k: 'per', n: { tr: 'Periton', en: 'Peritoneum' }, ls: ['per'] },
  { k: 'post', n: { tr: 'Sırt kasları, QL', en: 'Back muscles, QL' }, ls: ['esm', 'ql'] },
  { k: 'nv', n: { tr: 'Sinirler', en: 'Nerves' }, ls: ['nv'] },
  { k: 'bone', n: { tr: 'Kemik', en: 'Bone' }, ls: ['bone'] },
  { k: 'art', n: { tr: 'Arter', en: 'Artery' }, ls: ['art'] }
];
/* Diseksiyon sırası: yüzeyden derine */
var PEEL = ['skin', 'fat', 'tho', 'tho2', 'eo', 'ra', 'io', 'ta', 'icm', 'tf', 'per'];

/* ---------- Yapı bilgileri ---------- */
var GRAY = { tr: 'Standart anatomi (Gray\'s Anatomy for Students, 4. baskı)', en: 'Standard anatomy (Gray\'s Anatomy for Students, 4th ed.)' };
var INFO = {
  skin: { o: null, d: { tr: 'Karın derisi segmenter olarak T6–L1 sinirlerinin ön ve lateral kutanöz dallarından innerve olur: ksifoid T6, umbilikus T10, kasık L1.', en: 'Abdominal skin is supplied segmentally by the anterior and lateral cutaneous branches of T6–L1: xiphoid T6, umbilicus T10, groin L1.' }, s: ['rozen08'] },
  fat: { d: { tr: 'Yüzeyel yağlı (Camper) ve derin membranöz (Scarpa) katman. Kalınlığı USG\'de derinliği belirler; bloklar bu katmanın altında yapılır.', en: 'Superficial fatty (Camper) and deep membranous (Scarpa) layers. Its thickness sets the depth on ultrasound; the blocks lie beneath it.' } },
  eo: { org: { tr: '5.–12. kostaların dış yüzü', en: 'External surfaces of ribs 5–12' }, ins: { tr: 'Linea alba, pubik tüberkül, iliak kristanın ön yarısı (alt kenarı inguinal ligamanı oluşturur)', en: 'Linea alba, pubic tubercle, anterior half of the iliac crest (its lower border forms the inguinal ligament)' }, inn: { tr: 'T7–T11 torakoabdominal sinirler ve subkostal sinir (T12)', en: 'T7–T11 thoracoabdominal nerves and subcostal nerve (T12)' }, act: { tr: 'Karın içeriğini sıkıştırır; iki taraflı kasılınca gövdeyi öne büker; tek taraflı kasılınca gövdeyi karşı tarafa döndürür ve aynı tarafa yan büker.', en: 'Compresses the abdominal contents; bilaterally flexes the trunk; unilaterally rotates the trunk to the opposite side and bends it to the same side.' }, fibTx: { tr: 'Lifler aşağı ve içe ("eller cepte" yönü).', en: 'Fibres run downwards and medially ("hands in pockets").' }, blk: { tr: 'TAP ve EOI bloklarında en yüzeyel kas katmanıdır; EOI bloğu bu kasın altına yapılır.', en: 'The most superficial muscle layer in TAP and EOI blocks; the EOI block is placed beneath this muscle.' } },
  io: { org: { tr: 'Torakolomber fasya, iliak kristanın ön 2/3\'ü, inguinal ligamanın lateral yarısı', en: 'Thoracolumbar fascia, anterior two-thirds of the iliac crest, lateral half of the inguinal ligament' }, ins: { tr: '10.–12. kostaların alt kenarı, linea alba, konjoint tendonla pubik krista', en: 'Inferior borders of ribs 10–12, linea alba, pubic crest via the conjoint tendon' }, inn: { tr: 'T7–T12, L1 (iliohipogastrik ve ilioinguinal)', en: 'T7–T12, L1 (iliohypogastric and ilioinguinal)' }, act: { tr: 'Karın içeriğini sıkıştırır; gövdeyi öne büker; tek taraflı kasılınca gövdeyi aynı tarafa döndürür.', en: 'Compresses the abdominal contents; flexes the trunk; unilaterally rotates the trunk to the same side.' }, fibTx: { tr: 'Lifler yukarı ve içe; eksternal oblik liflerine dik.', en: 'Fibres run upwards and medially, perpendicular to the external oblique.' }, blk: { tr: 'TAP planı bu kasın altındadır (internal oblik ile transversus arası). İliohipogastrik ve ilioinguinal sinirler SİAS\'in medialinde bu kası deler.', en: 'The TAP plane lies beneath this muscle (between internal oblique and transversus). The iliohypogastric and ilioinguinal nerves pierce it medial to the ASIS.' } },
  ta: { org: { tr: '7.–12. kosta kıkırdaklarının iç yüzü, torakolomber fasya, iliak krista, inguinal ligamanın lateral 1/3\'ü', en: 'Internal surfaces of costal cartilages 7–12, thoracolumbar fascia, iliac crest, lateral third of the inguinal ligament' }, ins: { tr: 'Linea alba, konjoint tendonla pubik krista', en: 'Linea alba, pubic crest via the conjoint tendon' }, inn: { tr: 'T7–T12, L1', en: 'T7–T12, L1' }, act: { tr: 'Karın içeriğini sıkıştırır, karın içi basıncı artırır (öksürük, ıkınma); gövdeyi hareket ettirmez, korse gibi sarar.', en: 'Compresses the abdominal contents and raises intra-abdominal pressure (cough, straining); it does not move the trunk but wraps it like a corset.' }, fibTx: { tr: 'Lifler yataydır.', en: 'Fibres are horizontal.' }, blk: { tr: 'Arkada kas sonlanıp aponeuroza döner ve torakolomber fasyaya katılır. TFPB\'de iğne ucu kasın bittiği bu uca getirilir; LA kasın ucundan itibaren TA aponeurozu ile transversalis fasya arasına verilir. Önde rektus kılıfının arka yaprağına katılır.', en: 'Posteriorly the muscle ends and becomes aponeurosis, joining the thoracolumbar fascia. In TFPB the needle tip is brought to this end of the muscle; LA is given from the muscle\'s end between the TA aponeurosis and the transversalis fascia. Anteriorly it joins the posterior layer of the rectus sheath.' } },
  ra: { org: { tr: 'Pubik simfiz ve pubik krista', en: 'Pubic symphysis and pubic crest' }, ins: { tr: 'Ksifoid çıkıntı ve 5.–7. kosta kıkırdakları', en: 'Xiphoid process and costal cartilages 5–7' }, inn: { tr: 'T6–L1 segmentleri (L1\'den sabit bir dal)', en: 'Segments T6–L1 (a constant branch from L1)' }, act: { tr: 'Gövdeyi öne büker (fleksiyon), pelvisi stabilize eder, karın içeriğini sıkıştırır.', en: 'Flexes the trunk, stabilises the pelvis and compresses the abdominal contents.' }, fibTx: { tr: 'Lifler dikeydir; üç tendinöz kesi ile bölünür.', en: 'Fibres are vertical, divided by three tendinous intersections.' }, blk: { tr: 'Rektus kılıf bloğunda LA kas ile arka kılıf arasına verilir; ön kutanöz dallar burada kılıfa girer. Arkuat hattın altında arka kılıf yoktur, yalnız transversalis fasya kalır.', en: 'In the rectus sheath block LA is given between the muscle and the posterior sheath, where the anterior cutaneous branches enter. Below the arcuate line there is no posterior sheath, only the transversalis fascia.' }, s: ['rozen08'] },
  tf: { d: { tr: 'Transversus abdominisin derin yüzünü örten ince fasya (kadavrada 0,1–0,2 mm). Arkada QL\'nin önünden geçer. TFPB ve QL3\'te LA bu fasyanın çevresinde yayılır; LA büyük olasılıkla retroperitoneal aralıktan fasyayı geçerek T12–L1 sinirlerine ulaşır.', en: 'A thin fascia covering the deep surface of transversus abdominis (0.1–0.2 mm in cadavers). Posteriorly it passes in front of QL. In TFPB and QL3 local anaesthetic spreads around this fascia; it most likely reaches the T12–L1 nerves by crossing it from the retroperitoneal space.' }, s: ['vasques19', 'chin17'] },
  per: { d: { tr: 'Parietal periton somatik olarak karın duvarı sinirlerinden (T6–L1) innerve olur; visseral periton otonomiktir. Karın duvarı blokları visseral ağrıyı engellemez.', en: 'The parietal peritoneum is supplied somatically by the abdominal wall nerves (T6–L1); the visceral peritoneum is autonomic. Abdominal wall blocks do not prevent visceral pain.' }, s: ['chin17'] },
  esm: { org: { tr: 'Sakrum, iliak krista, lomber ve torasik spinöz çıkıntılar', en: 'Sacrum, iliac crest, lumbar and thoracic spinous processes' }, ins: { tr: 'Kostalar, transvers ve spinöz çıkıntılar, oksiput', en: 'Ribs, transverse and spinous processes, occiput' }, inn: { tr: 'Spinal sinirlerin dorsal dalları', en: 'Dorsal rami of the spinal nerves' }, act: { tr: 'Omurgayı ekstansiyona getirir ve postürü korur.', en: 'Extends the spine and maintains posture.' }, fibTx: { tr: 'Lifler dikeydir.', en: 'Fibres are vertical.' }, blk: { tr: 'ESP bloğunda LA bu kasın derinine, transvers çıkıntı üzerine verilir.', en: 'In the ESP block local anaesthetic is given deep to this muscle, on the transverse process.' } },
  ql: { org: { tr: 'İliak krista ve iliolomber ligaman', en: 'Iliac crest and iliolumbar ligament' }, ins: { tr: '12. kosta ve L1–L4 transvers çıkıntıları', en: '12th rib and L1–L4 transverse processes' }, inn: { tr: 'T12–L4 ventral dalları', en: 'Ventral rami T12–L4' }, act: { tr: 'Gövdeyi aynı tarafa yan büker; inspirasyonda 12. kostayı sabitler; iki taraflı kasılınca lomber ekstansiyona yardım eder.', en: 'Bends the trunk to the same side, fixes the 12th rib during inspiration and assists lumbar extension bilaterally.' }, fibTx: { tr: 'Lifler dikey-oblik.', en: 'Fibres are vertical to oblique.' }, blk: { tr: 'QL1 kasın lateraline (TA aponeurozunun ucuna), QL2 arkasına, QL3 (transmüsküler) kas ile psoas arasına yapılır.', en: 'QL1 is placed lateral to the muscle (at the end of the TA aponeurosis), QL2 behind it and QL3 (transmuscular) between it and psoas.' }, s: ['chin17'] },
  ld: { org: { tr: 'T7–L5 spinöz çıkıntılar, torakolomber fasya, iliak krista, alt kostalar', en: 'T7–L5 spinous processes, thoracolumbar fascia, iliac crest, lower ribs' }, ins: { tr: 'Humerus intertüberküler oluğun tabanı', en: 'Floor of the intertubercular groove' }, inn: { tr: 'Torakodorsal sinir (C6–C8)', en: 'Thoracodorsal nerve (C6–C8)' }, act: { tr: 'Kol ekstansiyon, addüksiyon, internal rotasyonu', en: 'Arm extension, adduction, medial rotation' }, blk: { tr: 'Serratus anterior plan bloğunda (yüzeyel) LA latissimus ile serratus arasına verilebilir.', en: 'In the (superficial) serratus anterior plane block LA may be placed between latissimus and serratus.' } },
  trap: { org: { tr: 'Oksiput, nukal ligaman, C7–T12 spinöz çıkıntılar', en: 'Occiput, nuchal ligament, C7–T12 spinous processes' }, ins: { tr: 'Klavikula lateral 1/3, akromiyon, spina skapula', en: 'Lateral clavicle, acromion, scapular spine' }, inn: { tr: 'Aksesuar sinir (XI)', en: 'Accessory nerve (XI)' }, act: { tr: 'Skapula elevasyon, retraksiyon, rotasyonu', en: 'Scapular elevation, retraction, rotation' } },
  rhom: { org: { tr: 'T2–T5 spinöz çıkıntılar', en: 'T2–T5 spinous processes' }, ins: { tr: 'Skapula medial kenarı', en: 'Medial border of scapula' }, inn: { tr: 'Dorsal skapular sinir (C5)', en: 'Dorsal scapular nerve (C5)' }, act: { tr: 'Skapula retraksiyonu', en: 'Scapular retraction' }, blk: { tr: 'Romboid interkostal blokta LA romboid ile interkostal kaslar arasına verilir.', en: 'In the rhomboid intercostal block LA is placed between rhomboid and the intercostal muscles.' } },
  esmT: { org: { tr: 'Sakrum, iliak krista, spinöz çıkıntılar', en: 'Sacrum, iliac crest, spinous processes' }, ins: { tr: 'Kostalar, transvers ve spinöz çıkıntılar', en: 'Ribs, transverse and spinous processes' }, inn: { tr: 'Spinal sinirlerin dorsal dalları', en: 'Dorsal rami of spinal nerves' }, act: { tr: 'Omurga ekstansiyonu', en: 'Spinal extension' }, blk: { tr: 'ESP blokta LA bu kasın derininde, transvers çıkıntı üzerine verilir.', en: 'In the ESP block LA is placed deep to this muscle, onto the transverse process.' } },
  pecM: { org: { tr: 'Klavikula, sternum, kosta kıkırdakları', en: 'Clavicle, sternum, costal cartilages' }, ins: { tr: 'Humerus intertüberküler oluğun lateral dudağı', en: 'Lateral lip of the intertubercular groove' }, inn: { tr: 'Medial ve lateral pektoral sinirler', en: 'Medial and lateral pectoral nerves' }, act: { tr: 'Kol addüksiyon ve internal rotasyonu', en: 'Arm adduction and medial rotation' }, blk: { tr: 'PECS I\'de LA pektoralis majör ile minör arasına verilir (pektoral sinirler).', en: 'In PECS I LA is placed between pectoralis major and minor (pectoral nerves).' } },
  pecm: { org: { tr: '3.–5. kostalar', en: 'Ribs 3–5' }, ins: { tr: 'Korakoid çıkıntı', en: 'Coracoid process' }, inn: { tr: 'Medial pektoral sinir', en: 'Medial pectoral nerve' }, act: { tr: 'Skapulayı öne-aşağı çekme', en: 'Protracts and depresses the scapula' }, blk: { tr: 'PECS II\'nin ikinci enjeksiyonu pektoralis minör ile serratus anterior arasındadır.', en: 'The second injection of PECS II is between pectoralis minor and serratus anterior.' } },
  sa: { org: { tr: '1.–8. kostalar', en: 'Ribs 1–8' }, ins: { tr: 'Skapula medial kenarının ön yüzü', en: 'Anterior medial border of scapula' }, inn: { tr: 'Uzun torasik sinir (C5–C7)', en: 'Long thoracic nerve (C5–C7)' }, act: { tr: 'Skapula protraksiyonu', en: 'Scapular protraction' }, blk: { tr: 'Serratus anterior plan bloğunda LA kasın yüzeyine (veya derinine) verilir; interkostal sinirlerin lateral kutanöz dalları hedeflenir.', en: 'In the serratus anterior plane block LA is placed superficial (or deep) to the muscle; the lateral cutaneous branches of the intercostal nerves are targeted.' } },
  icm: { d: { tr: 'Dış, internal ve innermost interkostal kaslar. İnterkostal sinir ve damarlar internal ve innermost interkostal kas arasında, kostanın alt kenarındaki olukta seyreder.', en: 'External, internal and innermost intercostals. The intercostal nerve and vessels run between the internal and innermost intercostals in the groove at the lower border of the rib.' } },
  pl: { d: { tr: 'Paryetal plevra; paravertebral ve interkostal bloklarda iğne ucunun bunun yüzeyinde kalması gerekir (pnömotoraks riski).', en: 'Parietal pleura; in paravertebral and intercostal blocks the needle tip must stay superficial to it (pneumothorax risk).' } },
  nv: { d: { tr: 'T7–T11 torakoabdominal sinirler interkostal aralıktan çıkıp internal oblik ile transversus arasındaki TAP planında öne ilerler, rektus kılıfına girer ve ön kutanöz dal verir. Orta aksiller hat civarında lateral kutanöz dal verir (orta aksiller TAP bloğu bu dalları çoğu zaman kaçırır). Sinirler TAP planında birbirleriyle geniş bağlantı yapar; umbilikus her zaman T10 dalı alır. İliohipogastrik ve ilioinguinal sinirler (L1) iliak kristanın üstünde TA\'yı deler, SİAS\'in medialinde internal obliği deler.', en: 'The T7–T11 thoracoabdominal nerves leave the intercostal spaces, run forward in the TAP plane between internal oblique and transversus, enter the rectus sheath and give anterior cutaneous branches. Around the mid-axillary line they give lateral cutaneous branches (often missed by a mid-axillary TAP block). The nerves communicate widely within the TAP plane; the umbilicus always receives a T10 branch. The iliohypogastric and ilioinguinal nerves (L1) pierce TA above the iliac crest and internal oblique medial to the ASIS.' }, s: ['rozen08', 'chin17'] },
  bone: { d: { tr: 'Kosta kenarı (7.–10. kıkırdaklar), iliak krista, SİAS, pubik tüberkül ve inguinal ligaman: karın duvarı bloklarının yüzey işaretleri.', en: 'Costal margin (cartilages 7–10), iliac crest, ASIS, pubic tubercle and inguinal ligament: the surface landmarks of abdominal wall blocks.' } },
  art: { d: { tr: 'Derin inferior epigastrik arter rektus kasının arkasında yukarı çıkar ve süperior epigastrik arterle birleşir; rektus kılıf bloğunda iğne bu arterden uzak tutulur. Derin sirkumfleks iliak arter TAP planında iliak kristaya paralel seyreder.', en: 'The deep inferior epigastric artery ascends behind the rectus muscle and joins the superior epigastric artery; the needle is kept away from it in the rectus sheath block. The deep circumflex iliac artery runs in the TAP plane parallel to the iliac crest.' }, s: ['rozen08'] }
};

/* Blok planları: LA nerede açılır (3B ve kesitte yeşil) */
var BLOCKS = {
  tap: { n: { tr: 'TAP (lateral)', en: 'TAP (lateral)' }, th: [-112, -72], off: 0.017, y: [1.06, 1.13], d: { tr: 'LA internal oblik ile transversus abdominis arasında (TAP planı), orta aksiller hatta açılır; T10–T12 ön dalları, lateral kutanöz dalları çoğu zaman korur.', en: 'LA opens between internal oblique and transversus abdominis (TAP plane) at the mid-axillary line; anterior branches of T10–T12, often sparing the lateral cutaneous branches.' } },
  rsb: { n: { tr: 'Rektus kılıf', en: 'Rectus sheath' }, th: [-12, -4], off: 0.0205, y: [1.0, 1.075], d: { tr: 'LA rektus kası ile arka rektus kılıfı arasında; ön kutanöz dallar (orta hat).', en: 'LA between the rectus muscle and the posterior rectus sheath; anterior cutaneous branches (midline).' } },
  tfpb: { n: { tr: 'TFPB', en: 'TFPB' }, th: [-132, -118], off: 0.0212, y: [1.005, 1.065], d: { tr: 'İğne ucu transversus abdominis kasının bittiği uca getirilir; LA kasın ucundan itibaren TA aponeurozu ile transversalis fasya arasında açılır (T12–L1).', en: 'The needle tip is brought to the end of transversus abdominis; LA opens from the muscle\'s end between the TA aponeurosis and the transversalis fascia (T12–L1).' } },
  ql1: { n: { tr: 'QL1', en: 'QL1' }, th: [-142, -134], off: 0.03, y: [1.02, 1.10], d: { tr: 'LA QL\'nin lateral kenarında, TA aponeurozunun ucunda.', en: 'LA at the lateral border of QL, at the end of the TA aponeurosis.' } },
  ql2: { n: { tr: 'QL2', en: 'QL2' }, th: [-158, -146], off: 0.027, y: [1.02, 1.12], d: { tr: 'LA QL\'nin arka yüzünde, torakolomber fasyada.', en: 'LA on the posterior surface of QL, in the thoracolumbar fascia.' } },
  ql3: { n: { tr: 'QL3', en: 'QL3' }, th: [-158, -146], off: 0.043, y: [1.02, 1.12], d: { tr: 'LA QL ile psoas arasında (transmüsküler).', en: 'LA between QL and psoas (transmuscular).' } },
  ii: { n: { tr: 'İİ/İH', en: 'II/IH' }, th: [-56, -40], off: 0.017, y: [0.94, 0.975], d: { tr: 'LA SİAS\'in medialinde internal oblik ile transversus arasında; iliohipogastrik ve ilioinguinal sinirler (L1).', en: 'LA medial to the ASIS between internal oblique and transversus; iliohypogastric and ilioinguinal nerves (L1).' } }
};
Object.assign(BLOCKS, {
  esp: { n: { tr: 'ESP', en: 'ESP' }, th: [-175, -163], off: 0.031, y: [1.33, 1.42], d: { tr: 'LA erector spinaenin derininde, transvers çıkıntı üzerinde kraniokaudal yayılır; dorsal ve (değişken) ventral dallar.', en: 'LA spreads craniocaudally deep to erector spinae on the transverse processes; dorsal and (variably) ventral rami.' } },
  pvb: { n: { tr: 'Paravertebral', en: 'Paravertebral' }, th: [-170, -163], off: 0.031, y: [1.36, 1.42], d: { tr: 'LA transvers çıkıntılar arasında, süperior kostotransvers ligamanın derininde, plevranın yüzeyinde (paravertebral aralık).', en: 'LA between the transverse processes, deep to the superior costotransverse ligament and superficial to the pleura (paravertebral space).' } },
  itp: { n: { tr: 'İntertransvers', en: 'Intertransverse' }, th: [-172, -165], off: 0.028, y: [1.35, 1.40], d: { tr: 'LA iki transvers çıkıntı arasındaki dokuya, paravertebral aralığın arkasına verilir.', en: 'LA is placed in the tissue between two transverse processes, posterior to the paravertebral space.' } },
  rib: { n: { tr: 'Romboid interkostal', en: 'Rhomboid intercostal' }, th: [-160, -148], off: 0.019, y: [1.31, 1.39], d: { tr: 'LA romboid majör ile interkostal kaslar arasında, skapula medial kenarı yakınında.', en: 'LA between rhomboid major and the intercostal muscles, near the medial border of the scapula.' } },
  spsip: { n: { tr: 'SPSIP', en: 'SPSIP' }, th: [-162, -150], off: 0.021, y: [1.40, 1.45], d: { tr: 'LA serratus posterior süperior ile interkostal kaslar/kostalar arasında, üst sırtta.', en: 'LA between serratus posterior superior and the intercostal muscles/ribs in the upper back.' } },
  icnb: { n: { tr: 'İnterkostal', en: 'Intercostal' }, th: [-163, -153], off: 0.029, y: [1.28, 1.305], d: { tr: 'LA kostanın alt kenarında internal ve innermost interkostal kas arasında, interkostal sinir çevresinde.', en: 'LA at the lower border of the rib between the internal and innermost intercostals, around the intercostal nerve.' } },
  sap: { n: { tr: 'Serratus anterior', en: 'Serratus anterior' }, th: [-100, -78], off: 0.0105, y: [1.27, 1.35], d: { tr: 'LA orta aksiller hatta latissimus ile serratus anterior arasında (yüzeyel); lateral kutanöz dallar.', en: 'LA in the mid-axillary line between latissimus and serratus anterior (superficial); lateral cutaneous branches.' } },
  pecs1: { n: { tr: 'PECS I', en: 'PECS I' }, th: [-48, -30], off: 0.012, y: [1.33, 1.38], d: { tr: 'LA pektoralis majör ile minör arasında; medial ve lateral pektoral sinirler.', en: 'LA between pectoralis major and minor; medial and lateral pectoral nerves.' } },
  pecs2: { n: { tr: 'PECS II', en: 'PECS II' }, th: [-68, -46], off: 0.02, y: [1.30, 1.36], d: { tr: 'PECS I\'e ek olarak LA pektoralis minör ile serratus anterior arasında; interkostal sinirlerin lateral dalları, uzun torasik ve torakodorsal sinir.', en: 'In addition to PECS I, LA between pectoralis minor and serratus anterior; lateral branches of the intercostal nerves, long thoracic and thoracodorsal nerves.' } },
  tlip: { n: { tr: 'TLIP', en: 'TLIP' }, th: [-176, -168], off: 0.02, y: [1.08, 1.13], d: { tr: 'LA lomber bölgede multifidus ile longissimus arasında; dorsal dallar.', en: 'LA between multifidus and longissimus in the lumbar region; dorsal rami.' } },
  rifpb: { n: { tr: 'RIFPB', en: 'RIFPB' }, th: [-16, -6], off: 0.021, y: [1.17, 1.21], d: { tr: 'LA kosta kenarı düzeyinde rektus kası ile kosta kıkırdağı/interkostal kas arasında; T6–T9 ön dalları.', en: 'LA at the costal margin between the rectus muscle and the costal cartilage/intercostal muscles; anterior branches of T6–T9.' } },
  mtapa: { n: { tr: 'M-TAPA', en: 'M-TAPA' }, th: [-45, -32], off: 0.021, y: [1.13, 1.17], d: { tr: 'LA kosta kıkırdağının alt yüzünde, transversus abdominis ile kıkırdak arasında; torakoabdominal sinirlerin ön ve lateral dalları.', en: 'LA on the undersurface of the costal cartilage, between transversus abdominis and the cartilage; anterior and lateral branches of the thoracoabdominal nerves.' } },
  ostap: { n: { tr: 'OSTAP', en: 'OSTAP' }, th: [-40, -12], off: 0.017, y: [1.125, 1.185], d: { tr: 'LA kosta kenarına paralel, medialde rektus abdominis ile transversus abdominis arasında, lateralde internal oblik ile transversus abdominis arasında; T7–T11 ön dalları.', en: 'LA parallel to the costal margin, medially between rectus abdominis and transversus abdominis and laterally between internal oblique and transversus abdominis; anterior branches of T7–T11.' } },
  eoi: { n: { tr: 'EOI', en: 'EOI' }, th: [-65, -50], off: 0.0105, y: [1.2, 1.25], d: { tr: 'LA 6. kosta düzeyinde eksternal oblik kas ile interkostal kaslar arasında; T6–T10 lateral kutanöz dalları.', en: 'LA at the 6th rib level between external oblique and the intercostal muscles; lateral cutaneous branches of T6–T10.' } }
});
var BLK3D = { ostap: 'ostap', tap: 'tap', rsb: 'rsb', tfpb: 'tfpb', ql1: 'ql1', ql2: 'ql2', ql3: 'ql3', ii: 'ii', esp: 'esp', pvb: 'pvb', itp: 'itp', rib: 'rib', spsip: 'spsip', icnb: 'icnb', sap: 'sap', pecs1: 'pecs1', pecs2: 'pecs2', tlip: 'tlip', rifpb: 'rifpb', mtapa: 'mtapa', eoi: 'eoi' };

/* Sinir seyri: ön (DA) ve arka (DP) seviye orta noktaları */
var NV = [['T7', 1.17, 1.318], ['T8', 1.13, 1.293], ['T9', 1.088, 1.265], ['T10', 1.04, 1.235], ['T11', 0.992, 1.205], ['T12', 0.95, 1.175]];

var CSSA = '.atl-ch{display:flex;flex-wrap:wrap;gap:6px}.atl-ch button{min-height:44px}.atl-row{display:flex;align-items:center;gap:8px;width:100%;flex-wrap:wrap}.atl-row label{font-size:14px}.atl-row input[type=range]{flex:1;min-width:140px;height:44px}' +
  '.atl-sec svg{width:100%;height:auto;background:#10181c;border-radius:10px}.atl-sec text{font:12px system-ui,sans-serif;fill:#eef3f5}.atl-tbl{width:100%;border-collapse:collapse;margin:4px 0 8px}.atl-tbl th{text-align:left;color:#9fe0ea;font-weight:600;padding:4px 8px 4px 0;vertical-align:top;width:32%}.atl-tbl td{padding:4px 0}' +
  '.atl-note{font-size:13px;color:#a9b8bf}';

var AS = null;
export function openAtlas(key, blk, source) {
  closeAtlas();
  if (!document.getElementById('a3d-css')) { var st = document.createElement('style'); st.id = 'a3d-css'; st.textContent = CSS; document.head.appendChild(st); }
  if (!document.getElementById('atl-css')) { var s2 = document.createElement('style'); s2.id = 'atl-css'; s2.textContent = CSSA + ATLAS_CSS; document.head.appendChild(s2); }
  var title = tx('3B atlas: gövde duvarı (göğüs, sırt, karın)', '3D atlas: trunk wall (chest, back, abdomen)');
  var ov = document.createElement('div'); ov.className = 'a3d-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', title);
  ov.innerHTML = '<div class="a3d-hd"><h2>' + esc(title) + '</h2><button type="button" class="a3d-x" aria-label="' + tx('Kapat', 'Close') + '">×</button></div><div class="a3d-cv"></div><div class="a3d-tb"></div><div class="a3d-in"></div>';
  document.body.appendChild(ov); document.body.style.overflow = 'hidden';
  AS = { ov: ov, onkey: function (e) { if (e.key === 'Escape') closeAtlas(); } };
  ov.querySelector('.a3d-x').onclick = closeAtlas; document.addEventListener('keydown', AS.onkey); ov.querySelector('.a3d-x').focus();
  try { buildAtlas(AS, blk); } catch (e) { if (typeof window.BN_3dFallback === "function") { closeAtlas(); window.BN_3dFallback('a', key, blk, source); return; } ov.querySelector('.a3d-cv').innerHTML = '<p class="a3d-err">' + tx('3B görünüm bu cihazda başlatılamadı.', '3D view could not be started on this device.') + '</p>'; console.warn(e); }
}
export function closeAtlas() {
  if (!AS) return; var s = AS; AS = null; cancelAnimationFrame(s.raf); if (s.ro) s.ro.disconnect();
  document.removeEventListener('keydown', s.onkey);
  if (s.R) { s.R.dispose(); try { s.R.forceContextLoss(); } catch (e) {} if (s.scene) s.scene.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
  s.ov.remove(); document.body.style.overflow = '';
}

/* karın duvarı katmanları (deri hariç): atlas ve blok 3B görünümü ortak kullanır */
function abdLayers(grp, pick) {
  /* katman yamaları */
  function patch(L0, th0, th1, tip, sd) {
    var ny = 26, nt = Math.max(4, Math.ceil(Math.abs(th1 - th0) / 3)), pos = [], idx = [];
    for (var j = 0; j <= ny; j++) for (var i = 0; i <= nt; i++) {
      var thr = th0 + (th1 - th0) * i / nt, top = L0.y[1] + (RISE[L0.k] && thr < -90 ? Math.min(0.11, (-90 - thr) / 70 * 0.11) : 0), y = L0.y[0] + (top - L0.y[0]) * j / ny, th = thr * sd;
      var off = L0.off + (L0.post && thr < -118 ? Math.min(1, (-118 - thr) / 22) * L0.post : 0); if (L0.thick) { var u = (i / nt - 0.5) * 2; off = L0.off - 0.003 * (1 - u * u); }
      var p = surf(y, th, -off).p; pos.push(p.x, p.y, p.z);
    }
    for (var j2 = 0; j2 < ny; j2++) for (var i2 = 0; i2 < nt; i2++) { var a = j2 * (nt + 1) + i2, b = a + 1, c = a + nt + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    var col = new THREE.Color(L0.col); if (tip === 'a') col.lerp(new THREE.Color(PAL.apon), 0.72);
    var m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: col, roughness: tip === 'a' ? 0.45 : (tip === 'm' ? 0.7 : (tip === 'f' ? 0.8 : 0.5)), metalness: 0, side: THREE.DoubleSide, transparent: L0.op != null, opacity: L0.op != null ? L0.op : 1, depthWrite: L0.op == null }));
    m.userData.k = L0.k; m.userData.tip = tip; grp(L0.k).add(m); pick.push(m); return m;
  }
  /* kas lifleri: kısa çizgi dokusu */
  var fibLines = {};
  function fibers(L0, th0, th1, sd) {
    if (!L0.fib) return; var pts = [], h = L0.fib[0], v = L0.fib[1], n = Math.hypot(h, v) || 1; h /= n; v /= n;
    for (var y = L0.y[0] + 0.012; y < L0.y[1] + 0.1; y += 0.014) for (var th = th0 + 2; th < th1 - 1; th += 4.2) { var topF = L0.y[1] + (RISE[L0.k] && th < -90 ? Math.min(0.11, (-90 - th) / 70 * 0.11) : 0); if (y > topF - 0.006) continue;
      var r = tp(y)[0], dth = h * 0.009 / r * 180 / Math.PI, dy = v * 0.009;
      var a = surf(y - dy, (th - dth) * sd, -L0.off + 0.0012).p, b = surf(y + dy, (th + dth) * sd, -L0.off + 0.0012).p; pts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    var ls = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x5a1612, transparent: true, opacity: 0.55 })); grp(L0.k).add(ls);
    (fibLines[L0.k] = fibLines[L0.k] || []).push(ls);
  }
  LAY.forEach(function (L0) { if (!L0.seg) return; [-1, 1].forEach(function (sd) { L0.seg.forEach(function (s) { patch(L0, s[0], s[1], s[2], sd); if (s[2] === 'm') fibers(L0, s[0], s[1], sd); }); }); });
  /* rektus tendinöz kesileri */
  [1.19, 1.12, 1.045].forEach(function (y) { [-1, 1].forEach(function (sd) { var pts = []; for (var th = -13; th <= -2; th += 1) pts.push(surf(y, th * sd, -0.0115).p); grp('ra').add(tubeM(pts, 0.0012, PAL.apon)); }); });

  function tubeM(pts, r, col, op) { var m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(8, pts.length * 3), r, 6, false), stdMat(col, op == null ? 1 : op)); return m; }

  /* sinirler */
  function nervePath(ya, yp, sd) {
    var pts = [];
    for (var th = -168; th <= -4; th += 6) {
      var post = (1 - Math.cos(th * Math.PI / 180)) / 2, w = post * post * (3 - 2 * post), y = ya + (yp - ya) * w;
      var off = th < -150 ? 0.03 : (th < -16 ? 0.0168 : 0.0168 - (th + 16) / 12 * 0.0045); pts.push(surf(y, th * sd, -off).p);
    }
    return pts;
  }
  var nvLab = [];
  NV.forEach(function (n) { [-1, 1].forEach(function (sd) {
    var pts = nervePath(n[1], n[2], sd), m = tubeM(pts, 0.0016, PAL.nerve); m.userData.k = 'nv'; grp('nv').add(m); pick.push(m);
    /* lateral kutanöz dal */
    var yl = n[1] + (n[2] - n[1]) * 0.5; grp('nv').add(tubeM([surf(yl, -98 * sd, -0.0168).p, surf(yl - 0.006, -94 * sd, -0.008).p, surf(yl - 0.012, -90 * sd, -0.001).p], 0.0011, PAL.nerve));
    /* ön kutanöz dal */
    grp('nv').add(tubeM([surf(n[1], -5 * sd, -0.012).p, surf(n[1], -4 * sd, -0.006).p, surf(n[1], -3 * sd, -0.001).p], 0.0011, PAL.nerve));
    if (sd < 0 && /^(T7|T10|T12)$/.test(n[0])) nvLab.push({ p: surf(n[1], -45, -0.0168).p, t: n[0] + (n[0] === 'T12' ? tx(' subkostal', ' subcostal') : '') });
  }); });
  /* iliohipogastrik ve ilioinguinal */
  [[0, tx('İliohipogastrik (L1)', 'Iliohypogastric (L1)')], [-0.016, tx('İlioinguinal (L1)', 'Ilioinguinal (L1)')]].forEach(function (q, qi) { [-1, 1].forEach(function (sd) {
    var pts = [[1.15, -165, 0.03], [1.08, -140, 0.022], [1.01 + q[0], -110, 0.0168], [0.985 + q[0], -80, 0.0168], [0.955 + q[0], -50, 0.013], [0.925 + q[0], -25, 0.009], [0.905 + q[0] * 0.5, -10, 0.004]].map(function (a) { return surf(a[0], a[1] * sd, -a[2]).p; });
    var m = tubeM(pts, 0.0015, PAL.nerve); m.userData.k = 'nv'; grp('nv').add(m); pick.push(m);
    if (sd < 0) nvLab.push({ p: surf(0.95 + q[0] * 2, -38, -0.012).p, t: q[1] });
  }); });

  /* kemik işaretleri */
  [-1, 1].forEach(function (sd) {
    var cm = [[1.20, 0], [1.18, -14], [1.15, -30], [1.12, -50], [1.09, -75], [1.07, -100], [1.075, -120]].map(function (a) { return surf(a[0], a[1] * sd, -0.003).p; });
    grp('bone').add(tubeM(cm, 0.0028, PAL.bone));
    var ic = [[1.02, -170], [1.04, -150], [1.05, -125], [1.035, -95], [1.0, -70], [0.968, -55]].map(function (a) { return surf(a[0], a[1] * sd, -0.012).p; });
    grp('bone').add(tubeM(ic, 0.006, PAL.bone));
    var il = [[0.965, -55], [0.94, -40], [0.915, -25], [0.895, -10]].map(function (a) { return surf(a[0], a[1] * sd, -0.006).p; });
    grp('bone').add(tubeM(il, 0.0022, PAL.bone));
    /* derin inferior epigastrik ve derin sirkumfleks iliak arter */
    grp('art').add(tubeM([[0.90, -16], [0.96, -11], [1.03, -8], [1.10, -7], [1.19, -7]].map(function (a) { return surf(a[0], a[1] * sd, -0.021).p; }), 0.0018, PAL.artery));
    grp('art').add(tubeM([[0.955, -40], [0.985, -70], [1.01, -100], [1.03, -125]].map(function (a) { return surf(a[0], a[1] * sd, -0.0172).p; }), 0.0013, PAL.artery));
  });
  /* kostalar, interkostal sinirler (T2–T7), transvers çıkıntılar */
  for (var ri = 0; ri < 8; ri++) { var yr = 1.45 - ri * 0.034; [-1, 1].forEach(function (sd) {
    var rp = [], np = []; for (var th = -172; th <= -12; th += 8) { var yy = yr - 0.065 * (180 - Math.abs(th)) / 168; rp.push(surf(yy, th * sd, -0.023).p); np.push(surf(yy - 0.011, th * sd, -0.029).p); }
    grp('bone').add(tubeM(rp, 0.0038, PAL.bone)); if (ri < 6) grp('nv').add(tubeM(np, 0.0011, PAL.nerve)); }); }
  for (var ty = 1.20; ty < 1.46; ty += 0.027) [-1, 1].forEach(function (sd) { var tpB = new THREE.Mesh(new THREE.SphereGeometry(0.007, 10, 8), stdMat(PAL.bone)); tpB.position.copy(surf(ty, -170 * sd, -0.04).p); grp('bone').add(tpB); });
  /* omurga */
  for (var vy = 0.96; vy < 1.47; vy += 0.04) { var vb = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 16), stdMat(PAL.bone)); var vc = surf(vy, 180, 0).p; vb.position.set(0, vy, vc.z * 0.5); grp('bone').add(vb); }
  grp('bone').children.forEach(function (m) { m.userData.k = 'bone'; pick.push(m); });
  grp('art').children.forEach(function (m) { m.userData.k = 'art'; pick.push(m); });

  return { patch: patch, nvLab: nvLab, fibLines: fibLines };
}

/* ---------- Derin yapılar (3B blok görünümünde gövde içi katman): omurga/nöraksiyel, lomber pleksus, süperior hipogastrik pleksus, boyun (stellat ganglion) ----------
   Gövde koordinatları: x + hastanın solu, z + ön, y yükseklik. Vertebra düzeyleri anat3d DP haritasıyla uyumlu (T12 ≈ 1.19, L1 ≈ 1.16, L4 ≈ 1.06, S1 ≈ 0.985).
   Standart anatomi (Gray's Anatomy for Students); şematik boyutlar. */
/* Kol abdüksiyonu (anat3d: omuz pivotu x 0.19·s, y 1.43; rotation.z 1.45·s). Pleksus modelinde korakoidin distali (aksilla) kolla birlikte döner;
   korakoid düzeyinde arter ve kordlar yer değiştirmez ama 7 mm yüzeyelleşir (Ruíz 2009, 10.1213/ane.0b013e31818c94da; Wang 2007). */
function ssm(a, b, x) { var u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); }
export function armWarp(v, arm, nv) {
  if (!arm || !arm.s || Math.sign(v.x) !== arm.s) return v;
  var d = Math.abs(v.x); if (nv) v.z += 0.007 * ssm(0.11, 0.15, d);
  var w = ssm(0.165, 0.19, d); if (w > 0) { var th = w * 1.45 * arm.s, c = Math.cos(th), sn = Math.sin(th), px = 0.19 * arm.s, py = 1.43, dx = v.x - px, dy = v.y - py; v.x = px + dx * c - dy * sn; v.y = py + dx * sn + dy * c; }
  return v;
}
export function buildDeepLayers(kind, arm) {
  var root = new THREE.Group();
  function M(c, op) { return stdMat(c, op == null ? 1 : op, { transparent: op != null, depthWrite: op == null }); }
  function tube(pts, r, c, op) { var m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(10, pts.length * 6), r, 8, false), M(c, op)); root.add(m); return m; }
  function sph(p, r, c, sx, sy, sz) { var g = new THREE.SphereGeometry(r, 14, 10); g.scale(sx || 1, sy || 1, sz || 1); var m = new THREE.Mesh(g, M(c)); m.position.copy(p); root.add(m); return m; }
  function box(p, w, h, d, c, op) { var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c, op)); m.position.copy(p); root.add(m); return m; }
  var BONE = PAL.bone, NRV = PAL.nerve, ART = PAL.artery, VEN = PAL.vein, MUS = PAL.muscle;
  function zb(y) { return -0.30 * tp(y)[1]; }            /* vertebra cismi merkezi */
  function zc(y) { return zb(y) - 0.03; }               /* spinal kanal merkezi */
  if (kind === 'neck' || kind === 'plexus' || kind === 'cerv') {
    for (var y = 1.475; y < 1.565; y += 0.02) { var c = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.015, 16), M(BONE)); c.position.set(0, y, -0.014); root.add(c); [-1, 1].forEach(function (sd) { sph(V(0.022 * sd, y, -0.006), 0.005, BONE); }); }
    [-1, 1].forEach(function (sd) {
      tube([V(0.009 * sd, 1.47, 0.0), V(0.009 * sd, 1.565, -0.002)], 0.0042, MUS);                     /* longus colli */
      tube([V(0.015 * sd, 1.462, 0.004), V(0.012 * sd, 1.51, 0.008), V(0.012 * sd, 1.565, 0.007)], 0.0013, PAL.nerve); /* servikal sempatik zincir (longus colli üstünde, fasya altında; Gofeld 2009) */
      sph(V(0.015 * sd, 1.47, 0.004), 0.0042, PAL.nerve, 1, 1.5, 0.8);                                  /* stellat ganglion: C7–T1, 1. kosta boynu önü, VA arkası (Samrid 2024) */
      sph(V(0.012 * sd, 1.505, 0.008), 0.0026, PAL.nerve, 1, 1.4, 1);                                   /* orta servikal ganglion (C6) */
      tube([V(0.02 * sd, 1.465, 0.014), V(0.02 * sd, 1.565, 0.016)], 0.0045, ART);                      /* ana karotis */
      tube([V(0.031 * sd, 1.465, 0.012), V(0.03 * sd, 1.565, 0.012)], 0.006, VEN, 0.85);                /* İJV */
      tube([V(0.014 * sd, 1.458, 0.0095), V(0.016 * sd, 1.478, 0.009), V(0.021 * sd, 1.496, -0.003), V(0.022 * sd, 1.51, -0.006), V(0.022 * sd, 1.565, -0.007)], 0.0024, ART); /* vertebral arter: C7'de ganglionun önünde, C6 foramenine girer */
      sph(V(0.016 * sd, 1.495, 0.031), 0.009, 0xb56a5a, 0.95, 2.4, 0.8);                                /* tiroid lobu: tiroid kıkırdaktan 5.–6. trakea halkasına */
      tube([V(0.045 * sd, 1.47, 0.035), V(0.04 * sd, 1.52, 0.02), V(0.035 * sd, 1.575, -0.01)], 0.008, 0xb4473f); /* SKM */
    });
    tube([V(0, 1.465, 0.033), V(0, 1.565, 0.035)], 0.009, 0xd8dde0, 0.7);  /* trakea */
    tube([V(0.006, 1.465, 0.016), V(0.005, 1.565, 0.016)], 0.005, 0xd98c8c); /* özofagus (sola deviye) */
    box(V(0, 1.483, 0.041), 0.026, 0.011, 0.006, 0xb56a5a);                   /* tiroid isthmusu: 2.–4. trakea halkası (Mangalgiri 2014) */
    if (kind === 'cerv') {
      /* süperfisyal servikal pleksus: C2–C4 ön dalları SKM'nin arka kenarının orta noktasında (punctum nervosum) yüzeyelleşir; dallar küçük oksipital, büyük aurikular, transvers servikal ve supraklaviküler sinirler (Kim 2018; Seidel 2015). Şematiktir. */
      [-1, 1].forEach(function (sd) {
        var P = V(0.048 * sd, 1.525, 0.006);
        tube([V(0.024 * sd, 1.548, -0.004), V(0.036 * sd, 1.538, 0.0), P], 0.0018, NRV);                                     /* C2–C4 ön dalları (pleksus) */
        tube([P, V(0.05 * sd, 1.56, -0.01), V(0.045 * sd, 1.6, -0.035)], 0.0009, NRV);                                          /* küçük oksipital sinir (C2) */
        tube([P, V(0.052 * sd, 1.55, 0.012), V(0.055 * sd, 1.585, 0.01), V(0.058 * sd, 1.62, 0.0)], 0.0011, NRV);              /* büyük aurikular sinir (C2–C3) */
        tube([P, V(0.045 * sd, 1.523, 0.03), V(0.025 * sd, 1.52, 0.045)], 0.0009, NRV);                                         /* transvers servikal sinir (C2–C3) */
        tube([P, V(0.06 * sd, 1.49, 0.0), V(0.075 * sd, 1.455, 0.015)], 0.0011, NRV);                                          /* supraklaviküler sinirler (C3–C4), lateral dal */
        tube([P, V(0.045 * sd, 1.49, 0.024), V(0.035 * sd, 1.458, 0.04)], 0.0009, NRV);                                         /* supraklaviküler sinirler, medial dal */
        tube([V(0.028 * sd, 1.555, 0.004), V(0.027 * sd, 1.5, 0.006), V(0.026 * sd, 1.46, 0.01)], 0.0009, NRV);                /* frenik sinir (C3–C5): anterior skalenin önünde, prevertebral fasyanın derininde */
      });
      return root;
    }
    if (kind === 'neck') {
      [-1, 1].forEach(function (sd) {
        tube([V(0.012 * sd, 1.46, -0.016), V(0.045 * sd, 1.452, -0.004), V(0.075 * sd, 1.442, 0.024)], 0.0045, BONE);                 /* 1. kosta (boyun ve gövde) */
        tube([V(0.015 * sd, 1.428, 0.022), V(0.045 * sd, 1.455, 0.026), V(0.075 * sd, 1.452, 0.032)], 0.0045, ART);                  /* subklavyen arter */
        var pl = sph(V(0.035 * sd, 1.438, 0.004), 0.022, PAL.pleura); pl.material.transparent = true; pl.material.opacity = 0.35;     /* plevra kubbesi (ganglionun altında) */
      });
      return root;
    }
    /* Brakiyal pleksus ve omuz: sağ taraf koordinatlarıyla yazılır (x < 0), sol için aynalanır. Kord dizilimi Sala-Blanch 2016; köşe cebi Tran 2011. */
    [-1, 1].forEach(function (sd) {
      function R(x, y, z, c) { return armWarp(V(-sd * x, y, z), arm, c === NRV || c === ART || c === VEN); }   /* kol abdüksiyondaysa aksilla kolla döner */
      function T(pts, r, c, op) { return tube(pts.map(function (q) { return R(q[0], q[1], q[2], c); }), r, c, op); }
      T([[-0.018, 1.545, 0.002], [-0.03, 1.49, 0.012], [-0.045, 1.445, 0.026]], 0.0058, MUS);                 /* anterior skalen */
      T([[-0.022, 1.545, -0.018], [-0.04, 1.49, -0.014], [-0.062, 1.44, -0.004]], 0.008, MUS);                /* orta skalen */
      T([[-0.025, 1.535, 0.011], [-0.03, 1.49, 0.019], [-0.04, 1.455, 0.03]], 0.0011, NRV);                   /* frenik sinir (anterior skalen önünde) */
      T([[-0.012, 1.445, -0.018], [-0.045, 1.452, -0.004], [-0.075, 1.442, 0.024], [-0.065, 1.428, 0.065], [-0.035, 1.415, 0.085]], 0.0045, BONE); /* 1. kosta */
      sph(R(-0.05, 1.432, 0.0), 0.028, PAL.pleura); root.children[root.children.length - 1].material.transparent = true; root.children[root.children.length - 1].material.opacity = 0.35; /* plevra kubbesi */
      T([[-0.022, 1.455, 0.078], [-0.1, 1.452, 0.072], [-0.17, 1.47, 0.0]], 0.0062, BONE);                   /* klavikula */
      T([[-0.06, 1.445, 0.065], [-0.11, 1.445, 0.058]], 0.004, MUS);                                           /* subklavius */
      T([[-0.03, 1.38, 0.098], [-0.12, 1.39, 0.085], [-0.2, 1.40, 0.035]], 0.012, 0xb4473f, 0.6);             /* pektoralis majör */
      T([[-0.165, 1.43, 0.035], [-0.13, 1.40, 0.052], [-0.09, 1.355, 0.08]], 0.0085, 0x9c3e38, 0.85);           /* pektoralis minör */
      sph(R(-0.165, 1.432, 0.035), 0.006, BONE);                                                                /* korakoid */
      sph(R(-0.19, 1.42, -0.005), 0.025, BONE);                                                                 /* humerus başı */
      T([[-0.06, 1.40, -0.085], [-0.12, 1.425, -0.07], [-0.17, 1.455, -0.02]], 0.0045, BONE);                  /* spina skapula → akromiyon */
      var sc = box(R(-0.105, 1.43, -0.048), 0.1, 0.07, 0.006, BONE); sc.rotation.y = -sd * 0.35;                 /* skapula plağı: fossa tabanı ciltten ~2 cm derinde, spina subkutan (Harmon 2007) */
      sph(R(-0.109, 1.445, -0.061), 1, 0xa8413a, 0.045, 0.018, 0.0105).rotation.y = -sd * 0.35;                                        /* supraspinatus */
      /* subklavyen → aksiller arter ve ven */
      T([[-0.015, 1.425, 0.022], [-0.045, 1.452, 0.028], [-0.075, 1.454, 0.032], [-0.092, 1.427, 0.05], [-0.15, 1.398, 0.03], [-0.19, 1.37, 0.0]], 0.0045, ART);
      T([[-0.19, 1.365, 0.012], [-0.15, 1.393, 0.04], [-0.09, 1.423, 0.064], [-0.048, 1.44, 0.056], [-0.03, 1.445, 0.032]], 0.0055, VEN, 0.85);
      /* kökler → gövdeler → kordlar → terminal sinirler (üst = C5–C6 → lateral kord, orta = C7 → posterior kord, alt = C8–T1 → medial kord) */
      T([[-0.018, 1.522, -0.01], [-0.032, 1.506, 0.001], [-0.06, 1.476, 0.02], [-0.088, 1.459, 0.04], [-0.103, 1.429, 0.058], [-0.152, 1.407, 0.037], [-0.19, 1.378, 0.012]], 0.0028, NRV);
      T([[-0.018, 1.492, -0.012], [-0.034, 1.493, -0.006], [-0.066, 1.47, 0.015], [-0.093, 1.455, 0.036], [-0.111, 1.427, 0.05], [-0.15, 1.398, 0.019], [-0.19, 1.37, -0.006]], 0.0028, NRV);
      T([[-0.018, 1.47, -0.012], [-0.04, 1.465, -0.004], [-0.07, 1.456, 0.02], [-0.078, 1.449, 0.029], [-0.104, 1.424, 0.05], [-0.148, 1.392, 0.025], [-0.185, 1.365, 0.0]], 0.0028, NRV);
      T([[-0.088, 1.459, 0.04], [-0.12, 1.466, 0.022], [-0.116, 1.468, -0.044], [-0.123, 1.452, -0.046], [-0.146, 1.43, -0.038], [-0.139, 1.41, -0.04]], 0.0016, NRV); /* supraskapular sinir: çentikten fossa tabanına, spinoglenoid çentikten infraspinöz fossaya */
      T([[-0.18, 1.378, 0.002], [-0.19, 1.385, -0.034], [-0.214, 1.392, -0.02]], 0.0018, NRV);               /* aksiller sinir (kuadrilateral aralık) */
      T([[-0.18, 1.373, 0.004], [-0.19, 1.38, -0.032], [-0.214, 1.387, -0.018]], 0.0016, ART);               /* posterior sirkumfleks humeral arter (sinirin kaudalinde; Rothe 2014) */
      T([[-0.17, 1.39, 0.03], [-0.19, 1.38, 0.04]], 0.0016, NRV);                                              /* muskulokutanöz sinir */
    });
    return root;
  }
  /* omurga: T2–S2 */
  for (var vy = 0.965; vy < 1.465; vy += 0.0285) {
    var b = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.022, 18), M(BONE)); b.position.set(0, vy, zb(vy)); root.add(b);
    var dk = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.005, 18), M(PAL.disc)); dk.position.set(0, vy + 0.0143, zb(vy)); root.add(dk); /* disk */
    box(V(0, vy, zc(vy) - 0.026), 0.006, 0.014, 0.03, BONE);                       /* spinöz çıkıntı */
    [-1, 1].forEach(function (sd) { box(V(0.012 * sd, vy, zc(vy) - 0.009), 0.012, 0.016, 0.006, BONE); box(V(0.034 * sd, vy, zb(vy) - 0.022), 0.03, 0.008, 0.008, BONE); }); /* lamina, transvers çıkıntı */
    box(V(0, vy + 0.0143, zc(vy) - 0.009), 0.02, 0.009, 0.004, PAL.ligament, 0.9);     /* ligamentum flavum */
  }
  var yt = 1.465, ys = 0.965;
  tube([V(0, yt, zc(yt)), V(0, 1.2, zc(1.2)), V(0, 1.05, zc(1.05)), V(0, ys, zc(ys))], 0.0125, PAL.fat, 0.35);   /* epidural aralık (yağ) */
  tube([V(0, yt, zc(yt)), V(0, 1.2, zc(1.2)), V(0, 1.05, zc(1.05)), V(0, 0.958, zc(0.958))], 0.0085, PAL.csf, 0.45); /* dura / tekal kese (S2'de sonlanır; Nasr 2017) */
  tube([V(0, yt, zc(yt)), V(0, 1.25, zc(1.25)), V(0, 1.16, zc(1.16))], 0.0045, PAL.cord);                         /* medulla spinalis, konus L1 */
  [-0.004, -0.002, 0, 0.002, 0.004].forEach(function (dx) { tube([V(dx, 1.16, zc(1.16)), V(dx, 1.06, zc(1.06)), V(dx * 1.4, 0.962, zc(0.962))], 0.0007, NRV); }); /* kauda ekuina */
  for (var ry = 1.43; ry > 0.98; ry -= 0.0285) [-1, 1].forEach(function (sd) { tube([V(0.006 * sd, ry - 0.004, zc(ry)), V(0.02 * sd, ry - 0.012, zc(ry) + 0.006), V(0.04 * sd, ry - 0.02, zb(ry) - 0.006)], 0.0011, NRV); }); /* spinal sinir kökleri */
  [-1, 1].forEach(function (sd) { tube([V(0.025 * sd, 0.985, zc(1.2) - 0.03), V(0.026 * sd, 1.2, zc(1.2) - 0.03), V(0.022 * sd, 1.46, zc(1.46) - 0.028)], 0.014, MUS, 0.8); }); /* erector spinae */
  if (kind === 'lpb') {
    [-1, 1].forEach(function (sd) {
      tube([V(0.028 * sd, 1.18, zb(1.18)), V(0.035 * sd, 1.10, zb(1.10)), V(0.045 * sd, 1.03, zb(1.03) + 0.01), V(0.06 * sd, 0.96, 0.03), V(0.075 * sd, 0.9, 0.07)], 0.015, 0xb4473f, 0.85); /* psoas majör */
      tube([V(0.062 * sd, 1.19, zb(1.19) - 0.018), V(0.066 * sd, 1.1, zb(1.1) - 0.018), V(0.075 * sd, 1.0, zb(1.0) - 0.014)], 0.012, 0x9c3e38, 0.85); /* kuadratus lumborum */
      [1.155, 1.125, 1.095, 1.065].forEach(function (ly) { tube([V(0.01 * sd, ly, zc(ly)), V(0.025 * sd, ly - 0.012, zb(ly) - 0.012), V(0.036 * sd, ly - 0.025, zb(ly) - 0.008)], 0.0013, NRV); }); /* L1–L4 kökleri psoas içine */
      tube([V(0.036 * sd, 1.11, zb(1.11) - 0.008), V(0.043 * sd, 1.04, zb(1.04) - 0.002), V(0.065 * sd, 0.95, 0.03), V(0.08 * sd, 0.9, 0.072)], 0.0028, NRV); /* femoral sinir (psoas lateralinden) */
      tube([V(0.03 * sd, 1.08, zb(1.08) - 0.004), V(0.026 * sd, 1.02, zb(1.02) + 0.008), V(0.04 * sd, 0.95, 0.03)], 0.0022, NRV);  /* obturator sinir (medialden) */
      tube([V(0.04 * sd, 1.13, zb(1.13) - 0.01), V(0.1 * sd, 1.0, 0.0), V(0.13 * sd, 0.96, 0.06)], 0.0014, NRV);                  /* LFKS */
    });
  }
  if (kind === 'shp') {
    tube([V(0.008, 1.32, zb(1.32) + 0.03), V(0.008, 1.06, zb(1.06) + 0.03)], 0.009, ART);            /* aorta (L4'te bifurkasyon) */
    tube([V(-0.018, 1.32, zb(1.32) + 0.028), V(-0.016, 1.04, zb(1.04) + 0.028)], 0.01, VEN, 0.85);    /* VCI */
    [-1, 1].forEach(function (sd) {
      tube([V(0.008, 1.06, zb(1.06) + 0.03), V(0.03 * sd, 1.01, zb(1.01) + 0.034), V(0.05 * sd, 0.96, zb(0.96) + 0.036)], 0.006, ART); /* ana iliak arter */
      tube([V(-0.016, 1.04, zb(1.04) + 0.028), V(0.03 * sd, 0.995, zb(0.995) + 0.03), V(0.048 * sd, 0.955, zb(0.955) + 0.03)], 0.0065, VEN, 0.85); /* ana iliak ven */
      tube([V(0.008 * sd, 0.99, zb(0.99) + 0.025), V(0.025 * sd, 0.95, zb(0.95) + 0.018), V(0.04 * sd, 0.91, zb(0.91) + 0.01)], 0.0013, NRV); /* hipogastrik sinirler */
    });
    for (var px = -0.014; px <= 0.0141; px += 0.007) tube([V(0.006 + px * 0.6, 1.06, zb(1.06) + 0.024), V(0.005 + px, 1.02, zb(1.02) + 0.025), V(0.003 + px * 1.2, 0.985, zb(0.985) + 0.025)], 0.0009, NRV); /* süperior hipogastrik pleksus ağı: aort bifurkasyonunun önünde, orta hattın hafif solunda (Shiozawa 2010) */
    sph(V(0, 0.985, zb(0.985) + 0.016), 0.012, BONE, 1.6, 0.6, 0.6); /* sakral promontoryum */
  }
  return root;
}


/* ---------- Modele uygun LA yayılımı (3B blok görünümü, atlas katmanları açıkken): aşamalı büyüyen yeşil alan ---------- */
function laMat() { return stdMat(PAL.la, 0.78, { side: THREE.DoubleSide, depthTest: false, depthWrite: false }); }
function surfPatch(y0, y1, th0, th1, off, sd) {
  var ny = 14, nt = Math.max(4, Math.ceil(Math.abs(th1 - th0) / 3)), pos = [], idx = [];
  for (var j = 0; j <= ny; j++) for (var i = 0; i <= nt; i++) { var p = surf(y0 + (y1 - y0) * j / ny, (th0 + (th1 - th0) * i / nt) * sd, -off).p; pos.push(p.x, p.y, p.z); }
  for (var j2 = 0; j2 < ny; j2++) for (var i2 = 0; i2 < nt; i2++) { var a = j2 * (nt + 1) + i2, b = a + 1, c = a + nt + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  var m = new THREE.Mesh(g, laMat()); m.renderOrder = 6; return m;
}
/* Evre tablosu (docs/YAYILIM-KURALLARI.md "Blok blok kurallar"): 1. evre, 2. evre, 3. evre (değişken) segmentler.
   3B'de LA bandı enjeksiyon seviyesinde (BLK y, iğne ucu) ortalanır: 1. evre segmentleri ucun çevresinde, 2. ve 3. evre segmentleri
   tablodaki sıralarına göre kraniale ya da kaudale eklenir (segment yüksekliği o açıdaki dermatom bandı kadar). 3. evre açık (yarı saydam). */
var EVRE = {
  tap: [['T11'], ['T10', 'T12'], ['L1']], esp: [['T5'], ['T3', 'T4', 'T6', 'T7'], ['T2', 'T8']],
  ql1: [['T12'], ['T11', 'L1'], ['T10']], ql2: [['T12'], ['T11', 'L1'], ['T10']], ql3: [['T12', 'L1'], ['T10', 'T11'], ['T9']],
  pecs2: [['T5'], ['T3', 'T4', 'T6'], ['T2', 'T7']], sap: [['T5'], ['T3', 'T4', 'T6', 'T7'], ['T2', 'T8', 'T9']],
  rsb: [['T10'], ['T11', 'T12'], ['T7', 'T8', 'T9']], ii: [['L1'], [], ['T12']], tfpb: [['L1'], ['T12'], ['T11']],
  eoi: [['T6', 'T7'], ['T8', 'T9'], ['T10']], rib: [['T5', 'T6'], ['T4', 'T7'], ['T3', 'T8', 'T9']], mtapa: [['T10'], ['T9', 'T11'], ['T8']], ostap: [['T7', 'T8', 'T9'], ['T10', 'T11'], ['T6', 'T12']],
  tlip: [['L3'], ['L2', 'L4'], ['L1']], rifpb: [['T7', 'T8'], ['T6', 'T9'], []], spsip: [['T3'], ['T2', 'T4'], ['T5', 'T6', 'T7']]
};
var SORD = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12', 'L1', 'L2', 'L3', 'L4', 'L5'];
function segH(th) { var h = 0, n = 0; ['T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11'].forEach(function (k) { var q = segBand(k, th); h += q[0] - q[1]; n++; }); return h / n; }
/* segmentler → [üst y, alt y] (enjeksiyon seviyesi yc'de, 1. evre ortası) */
function evreY(e, segs, yc, th) { var i0 = 0; e[0].forEach(function (k) { i0 += SORD.indexOf(k); }); i0 /= e[0].length;
  var lo = 99, hi = -99; segs.forEach(function (k) { var i = SORD.indexOf(k); lo = Math.min(lo, i); hi = Math.max(hi, i); }); var h = segH(th);
  return [yc + (i0 - lo + 0.5) * h, yc + (i0 - hi - 0.5) * h]; }
function evreBand(yy, th0, th1, off, sd, op) {
  var nt = Math.max(4, Math.ceil(Math.abs(th1 - th0) / 3)), ny = 12, pos = [], idx = [];
  for (var i = 0; i <= nt; i++) { var th = th0 + (th1 - th0) * i / nt; for (var j = 0; j <= ny; j++) { var p = surf(yy[1] + (yy[0] - yy[1]) * j / ny, th * sd, -off).p; pos.push(p.x, p.y, p.z); } }
  for (var i2 = 0; i2 < nt; i2++) for (var j2 = 0; j2 < ny; j2++) { var a = i2 * (ny + 1) + j2, b2 = a + 1, c = a + ny + 1, d = c + 1; idx.push(a, b2, c, b2, d, c); }
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  var m = new THREE.Mesh(g, stdMat(PAL.la, op, { side: THREE.DoubleSide, depthTest: false, depthWrite: false })); m.renderOrder = op < 0.6 ? 5 : 6; return m;
}
/* Blok için LA merkezi: enjeksiyon seviyesi (BLK y), açı aralığının ortası, plan derinliği. İğne ucu (tg) buraya gelir. */
export function evreCenter(key, side, yc) { var b = BLOCKS[key]; if (!b) return null; return surf(yc, (b.th[0] + b.th[1]) / 2 * -(side || -1), -b.off).p; }
export function evreSegs(key) { return EVRE[key] || null; }
export function buildSpread(kind, key, side, yc0, arm) {
  var N = 6, st = [];
  function zb(y) { return -0.30 * tp(y)[1]; } function zc(y) { return zb(y) - 0.03; }
  function tubeS(pts, r) { var m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 10, false), laMat()); m.renderOrder = 6; return m; }
  function ell(p, rx, ry, rz) { var g = new THREE.SphereGeometry(1, 16, 12); g.scale(rx, ry, rz); var m = new THREE.Mesh(g, laMat()); m.position.copy(p); m.renderOrder = 6; return m; }
  for (var i = 0; i < N; i++) {
    var f = (i + 1) / N, g = new THREE.Group();
    if (kind === 'abd' && EVRE[key]) { var bE = BLOCKS[key], eE = EVRE[key], tcE = (bE.th[0] + bE.th[1]) / 2, htE = (bE.th[1] - bE.th[0]) / 2 * [0.5, 0.75, 0.85, 1, 1, 1][i], ycE = yc0 || 1.1;
      var core = i < 2 ? eE[0] : eE[0].concat(eE[1]), vr = i < 4 ? core : core.concat(eE[2]), yC = evreY(eE, core, ycE, tcE), sh = i === 0 ? 0.6 : 1;
      if (sh < 1) { var mC = (yC[0] + yC[1]) / 2, hC = (yC[0] - yC[1]) / 2 * sh; yC = [mC + hC, mC - hC]; }
      (side ? [-side] : [1, -1]).forEach(function (sd) { if (vr.length > core.length) g.add(evreBand(evreY(eE, vr, ycE, tcE), tcE - htE, tcE + htE, bE.off, sd, 0.32)); g.add(evreBand(yC, tcE - htE, tcE + htE, bE.off, sd, 0.78)); }); }
    else if (kind === 'abd') { var b = BLOCKS[key]; if (!b) return null; var yc = (b.y[0] + b.y[1]) / 2, hy = (b.y[1] - b.y[0]) / 2 * (0.3 + 0.7 * f), tc = (b.th[0] + b.th[1]) / 2, ht = (b.th[1] - b.th[0]) / 2 * (0.35 + 0.65 * f);
      (side ? [-side] : [1, -1]).forEach(function (sd) { g.add(surfPatch(yc - hy, yc + hy, tc - ht, tc + ht, b.off, sd)); }); }
    else if (kind === 'spine' && key === 'spinal') { var y1 = yc0 || 1.085; g.add(tubeS([V(0, y1 + 0.16 * f, zc(y1 + 0.16 * f)), V(0, y1, zc(y1)), V(0, y1 - (y1 - 0.96) * f, zc(y1 - (y1 - 0.96) * f))], 0.0078)); }   /* intratekal: BOS içinde, hiperbarik ilaç kaudale ve kraniale */
    else if (kind === 'spine') { var y2 = yc0 || 1.115, L = 0.09 * f; g.add(tubeS([V(0, y2 + L, zc(y2 + L)), V(0, y2, zc(y2)), V(0, y2 - L, zc(y2 - L))], 0.0122)); }   /* epidural aralıkta kraniokaudal yayılım */
    else if (kind === 'lpb') { var x3 = (side || -1) * 0.034; g.add(ell(V(x3, 1.09, zb(1.09) - 0.004), 0.011, 0.012 + 0.035 * f, 0.011)); }     /* psoas arka kısmında pleksus çevresi */
    else if (kind === 'shp') { g.add(ell(V(0.004, 1.0, zb(1.0) + 0.025), 0.006 + 0.02 * f, 0.006 + 0.035 * f, 0.0035)); }                  /* L5–S1 önünde, retroperitoneal */
    else if (kind === 'plexus') { var q = -(side || -1), P = { isb: [[-0.033, 1.5, -0.002, 0.008, 0.02, 0.008]], scb: [[-0.087, 1.457, 0.037, 0.013, 0.008, 0.012], [-0.079, 1.447, 0.025, 0.006, 0.005, 0.006]], ccb: [[-0.106, 1.427, 0.053, 0.01, 0.007, 0.009]], icb: [[-0.15, 1.396, 0.023, 0.013, 0.011, 0.009]], ssna: [[-0.115, 1.465, 0.022, 0.008, 0.006, 0.008]], ssn: [[-0.125, 1.446, -0.045, 0.008, 0.007, 0.0035], [-0.136, 1.442, -0.041, 0.009, 0.008, 0.0035], [-0.114, 1.451, -0.049, 0.009, 0.008, 0.0035]], axn: [[-0.19, 1.3825, -0.0355, 0.009, 0.008, 0.008]] }[key] || [];
      P.forEach(function (e) { g.add(ell(armWarp(V(q * e[0], e[1], e[2]), arm, 1), e[3] * (0.35 + 0.65 * f), e[4] * (0.35 + 0.65 * f), e[5] * (0.35 + 0.65 * f))); }); }
    else if (kind === 'neck') { var x5 = (side || -1) * 0.012; g.add(ell(V(x5, 1.505 - 0.022 * f, 0.007), 0.006, 0.01 + 0.03 * f, 0.0035)); } /* prevertebral fasya altında, longus colli önünde kaudale (stellat ganglion) */
    else if (kind === 'cerv') { var x6 = (side || -1) * 0.043; g.add(ell(V(x6, 1.53, 0.004), 0.003 + 0.002 * f, 0.012 + 0.024 * f, 0.007 + 0.007 * f)); } /* SKM'nin derin yüzü ile prevertebral fasya arası (ara servikal pleksus bloğu), punctum nervosumdan kraniokaudal */
    st.push(g);
  }
  return st;
}

export function buildAbdLayers() { var root = new THREE.Group(), gs = {}; function grp(k) { if (!gs[k]) { gs[k] = new THREE.Group(); root.add(gs[k]); } return gs[k]; } abdLayers(grp, []); if (gs.la) root.remove(gs.la); return root; }

function buildAtlas(S, preBlk) {
  var cv = S.ov.querySelector('.a3d-cv'), tb = S.ov.querySelector('.a3d-tb'), inf = S.ov.querySelector('.a3d-in');
  var R = new THREE.WebGLRenderer({ antialias: true, alpha: true }); R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); cv.appendChild(R.domElement); S.R = R;
  var scene = new THREE.Scene(); S.scene = scene; var cam = new THREE.PerspectiveCamera(30, 1, 0.02, 20);
  stdLights(scene);
  var body = new THREE.Group(); scene.add(body);
  var groups = {}; function grp(k) { if (!groups[k]) { groups[k] = new THREE.Group(); body.add(groups[k]); } return groups[k]; }
  var pick = [];

  /* deri: mevcut gövde */
  R.localClippingEnabled = true;
  var clipBand = [new THREE.Plane(V(0, 1, 0), -1.47), new THREE.Plane(V(0, -1, 0), 0.885)];
  var skinMat = stdMat(PAL.skin, 1, { clipIntersection: true });
  buildBody().forEach(function (pt) { var m = new THREE.Mesh(pt.g, skinMat); m.userData.k = 'skin'; grp('skin').add(m); if (pt.trunk) pick.push(m); });

  var AL = abdLayers(grp, pick), patch = AL.patch, nvLab = AL.nvLab, fibLines = AL.fibLines;

  /* blok planı (LA) */
  var laGrp = new THREE.Group(); body.add(laGrp);
  function showBlock(k) {
    while (laGrp.children.length) { var c = laGrp.children.pop(); c.geometry.dispose(); }
    if (!k || !BLOCKS[k]) return; var b = BLOCKS[k];
    [-1, 1].forEach(function (sd) { var L0 = { k: 'la', off: b.off, y: b.y, col: PAL.la, op: 0.85 }; var m = patch(L0, b.th[0], b.th[1], 'f', sd); grp('la').remove(m); laGrp.add(m); });
  }

  /* etiketler */
  var labels = [];
  function label(p, txt, cls, g) { var d = document.createElement('div'); d.className = 'a3d-lb' + (cls ? ' ' + cls : ''); d.textContent = txt; cv.appendChild(d); labels.push({ p: p, d: d, g: g }); }
  label(surf(1.04, 0, 0.012).p, tx('Umbilikus (T10)', 'Umbilicus (T10)'), '', 'skin');
  label(surf(1.08, -100, -0.006).p, tx('Kosta kenarı', 'Costal margin'), '', 'bone');
  label(surf(0.965, -55, -0.006).p, tx('SİAS', 'ASIS'), '', 'bone');
  label(surf(1.08, 8, -0.012).p, tx('Rektus', 'Rectus'), '', 'ra');
  label(surf(1.12, 70, -0.009).p, tx('Eksternal oblik', 'Ext. oblique'), '', 'eo');
  label(surf(1.0, 85, -0.0145).p, tx('İnternal oblik', 'Int. oblique'), '', 'io');
  label(surf(1.08, 105, -0.0195).p, tx('Transversus abd.', 'Transversus abd.'), '', 'ta');
  label(surf(1.0, 128, -0.0195).p, tx('TA kas ucu', 'End of TA muscle'), 'd', 'ta');
  label(surf(1.10, 150, -0.034).p, 'QL', '', 'post');
  nvLab.forEach(function (n) { label(n.p, n.t, 'd', 'nv'); });

  /* görünürlük */
  var vis = {}; GROUPS.forEach(function (g) { vis[g.k] = true; });
  function apply() {
    GROUPS.forEach(function (g) { g.ls.forEach(function (k) { if (groups[k]) groups[k].visible = vis[g.k]; }); });
    skinMat.clippingPlanes = vis.skin ? null : clipBand; skinMat.needsUpdate = true; groups.skin.visible = true;
    tbBtns.forEach(function (b) { b.setAttribute('aria-pressed', vis[b.dataset.g] ? 'true' : 'false'); });
  }

  /* ---------- araç çubuğu ---------- */
  tb.innerHTML = '';
  var row1 = document.createElement('div'); row1.className = 'atl-row';
  row1.innerHTML = '<label for="atl-peel">' + tx('Diseksiyon', 'Dissection') + '</label><input id="atl-peel" type="range" min="0" max="' + PEEL.length + '" step="1" value="1" aria-valuetext="">' + '<span id="atl-peel-t" class="atl-note"></span>';
  tb.appendChild(row1);
  var chips = document.createElement('div'); chips.className = 'atl-ch'; chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', tx('Katmanlar', 'Layers')); tb.appendChild(chips);
  var tbBtns = GROUPS.map(function (g) { var b = document.createElement('button'); b.type = 'button'; b.dataset.g = g.k; b.textContent = t(g.n); b.onclick = function () { vis[g.k] = !vis[g.k]; apply(); }; chips.appendChild(b); return b; });
  var bRow = document.createElement('div'); bRow.className = 'atl-ch'; bRow.setAttribute('aria-label', tx('Blok planları', 'Block planes')); tb.appendChild(bRow);
  var curBlk = null, blkBtns = Object.keys(BLOCKS).map(function (k) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t(BLOCKS[k].n); b.setAttribute('aria-pressed', 'false'); b.onclick = function () { selBlock(curBlk === k ? null : k); }; b.dataset.b = k; bRow.appendChild(b); return b; });
  var secBtn = document.createElement('button'); secBtn.type = 'button'; secBtn.textContent = tx('Enine kesit', 'Cross-section'); secBtn.onclick = function () { showSection(); }; bRow.appendChild(secBtn);
  var peel = row1.querySelector('#atl-peel'), peelT = row1.querySelector('#atl-peel-t');
  function setPeel(n) { PEEL.forEach(function (k, i) { vis[k] = i >= n; }); var tt = n === 0 ? tx('tüm katmanlar', 'all layers') : tx('kaldırılan: ', 'removed: ') + PEEL.slice(0, n).map(function (k) { return t(GROUPS.filter(function (g) { return g.k === k; })[0].n); }).join(', '); peelT.textContent = tt; peel.setAttribute('aria-valuetext', tt); apply(); }
  peel.oninput = function () { setPeel(+peel.value); };

  /* ---------- bilgi paneli ---------- */
  function srcs(a) { return a && a.length ? '<p class="src">' + tx('Kaynak: ', 'Source: ') + a.map(srcHtml).join(' · ') + '</p>' : ''; }
  function intro() {
    inf.innerHTML = '<h3>' + tx('Nasıl kullanılır', 'How to use') + '</h3><p>' + tx('Bir yapıya dokunun: adı, başlangıç ve yapışma yeri, siniri, işlevi ve blokla ilişkisi açılır. Diseksiyon kaydırıcısı katmanları yüzeyden derine kaldırır; düğmelerle her katmanı ayrı açıp kapatın. Blok düğmesi LA\'nın açıldığı planı yeşille gösterir; "Enine kesit" aynı katmanları USG kesitindeki gibi gösterir.', 'Tap a structure: its name, origin and insertion, nerve supply, action and relation to blocks open. The dissection slider removes layers from superficial to deep; the buttons toggle each layer. A block button shows the plane where LA opens in green; "Cross-section" shows the same layers as on an ultrasound slice.') + '</p>' +
      '<p class="atl-note">' + tx('Şematik modeldir; gerçek kadavra veya hasta görüntüsü değildir. Kas yeri ve işlevleri standart anatomi kaynaklarına, sinir seyri ve blok planları aşağıdaki yayınlara dayanır. Hekim kararı esastır.', 'Schematic model; not a cadaver or patient image. Muscle attachments and actions follow standard anatomy texts; nerve course and block planes follow the papers below. Clinical judgement prevails.') + (window.BN_metaLine ? ' ' + window.BN_metaLine('cerrahi_bloklar') : '') + '</p>' + srcs(['rozen08', 'chin17']) + '<p class="src">' + esc(t(GRAY)) + '</p>';
  }
  var pulse = null;
  function showInfo(k) {
    var I = INFO[k] || {}, L0 = LAY.filter(function (l) { return l.k === k; })[0], name = L0 ? t(L0.n) : (k === 'nv' ? tx('Karın duvarı sinirleri', 'Abdominal wall nerves') : k === 'bone' ? tx('Kemik işaretleri', 'Bony landmarks') : k === 'art' ? tx('Arterler', 'Arteries') : '');
    var h = '<h3>' + esc(name) + '</h3>';
    if (I.org) h += '<table class="atl-tbl"><tr><th>' + tx('Başlangıç', 'Origin') + '</th><td>' + esc(t(I.org)) + '</td></tr><tr><th>' + tx('Yapışma', 'Insertion') + '</th><td>' + esc(t(I.ins)) + '</td></tr><tr><th>' + tx('Sinir', 'Nerve') + '</th><td>' + esc(t(I.inn)) + '</td></tr><tr><th>' + tx('İşlev', 'Action') + '</th><td>' + esc(t(I.act)) + '</td></tr><tr><th>' + tx('Lif yönü', 'Fibres') + '</th><td>' + esc(t(I.fibTx)) + '</td></tr></table>';
    if (I.d) h += '<p>' + esc(t(I.d)) + '</p>';
    if (I.blk) h += '<h3>' + tx('Blokla ilişkisi', 'Relation to blocks') + '</h3><p>' + esc(t(I.blk)) + '</p>';
    if (fibLines[k]) h += '<p><button type="button" class="atl-fn" style="min-height:44px;padding:0 14px;border-radius:10px;border:1px solid #35505a;background:#0B6E7F;color:#fff">' + tx('İşlevi göster', 'Show action') + '</button></p>';
    h += srcs(I.s) + (I.org ? '<p class="src">' + esc(t(GRAY)) + '</p>' : '');
    inf.innerHTML = h; var fb = inf.querySelector('.atl-fn'); if (fb) fb.onclick = function () { pulse = { k: k, t0: performance.now() }; };
    highlight(k);
  }
  var hiMeshes = [];
  function highlight(k) { hiMeshes.forEach(function (m) { m.material.emissive && m.material.emissive.setHex(0); }); hiMeshes = []; if (!groups[k] || k === 'skin') return; groups[k].traverse(function (o) { if (o.isMesh && o.material.emissive) { o.material.emissive.setHex(0x264a52); hiMeshes.push(o); } }); }
  function selBlock(k) {
    curBlk = k; blkBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.b === k ? 'true' : 'false'); }); showBlock(k);
    if (!k) { intro(); return; }
    var b = BLOCKS[k];
    inf.innerHTML = '<h3>' + esc(t(b.n)) + tx(' – LA planı', ' – LA plane') + '</h3><p>' + esc(t(b.d)) + '</p><p><button type="button" class="atl-go" style="min-height:44px;padding:0 14px;border-radius:10px;border:1px solid #35505a;background:#0B6E7F;color:#fff">' + tx('3B prob yerleşimini aç', 'Open 3D probe placement') + '</button> <button type="button" class="atl-sx" style="min-height:44px;padding:0 14px;border-radius:10px;border:1px solid #35505a;background:#18252c;color:#fff">' + tx('Enine kesitte göster', 'Show on cross-section') + '</button></p>' + srcs(['chin17']);
    inf.querySelector('.atl-go').onclick = function () { closeAtlas(); openBlock('b', BLK3D[k]); };
    inf.querySelector('.atl-sx').onclick = function () { showSection(); };
    /* blok planı görünsün diye üstteki katmanları kaldır */
    yaw = (b.th[0] + b.th[1]) / 2 * Math.PI / 180; pitch = 0.15; dist = 0.8;
    var depth = { tap: 4, ostap: 3, ii: 4, rsb: 3, tfpb: 6, ql1: 6, ql2: 6, ql3: 6 }[k] || 0; peel.value = depth; setPeel(depth);
  }

  /* ---------- enine kesit (aynı katman verisinden) ---------- */
  var LEV = [{ y: 1.13, n: { tr: 'Kosta kenarı altı (T8)', en: 'Below costal margin (T8)' } }, { y: 1.04, n: { tr: 'Umbilikus (T10)', en: 'Umbilicus (T10)' } }, { y: 1.025, n: { tr: 'İliak krista üstü (T11–T12; TFPB, QL)', en: 'Above iliac crest (T11–T12; TFPB, QL)' } }];
  var secLev = 1;
  function showSection() {
    var Lv = LEV[secLev], y = Lv.y, S2 = 1400, cx = 260, cy = 175;
    function P(th, off) { var p = surf(y, th, -off).p; return [cx + p.x * S2, cy - p.z * S2]; }
    function band(th0, th1, o0, o1, fill, op) { var a = [], b = []; for (var th = th0; th <= th1 + 0.01; th += 2) { a.push(P(th, o0)); b.push(P(th, o1)); } var pts = a.concat(b.reverse()); return '<path d="M' + pts.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + 'Z" fill="' + fill + '" fill-opacity="' + (op || 1) + '"/>'; }
    function line(th0, th1, off, col, w) { var a = []; for (var th = th0; th <= th1 + 0.01; th += 2) a.push(P(th, off)); return '<path d="M' + a.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 1.2) + '"/>'; }
    var sv = '';
    sv += band(-180, 180, 0, 0.002, '#e7c3a6') + band(-180, 180, 0.002, 0.008, '#f0cf7a', 0.85);
    [-1, 1].forEach(function (sd) {
      function B(a, b, o0, o1, f, op) { return sd < 0 ? band(a, b, o0, o1, f, op) : band(-b, -a, o0, o1, f, op); }
      function Ln(a, b, o, c, w) { return sd < 0 ? line(a, b, o, c, w) : line(-b, -a, o, c, w); }
      if (y < 1.215) sv += B(-150, -17, 0.008, 0.0115, '#b4473f') + B(-17, 0, 0.008, 0.0095, '#efe6d8');
      sv += B(-13, -2, 0.0098, 0.0195, '#a63a35');
      if (y < 1.18) sv += B(-145, -18, 0.0118, 0.0165, '#c2594d') + B(-18, 0, 0.0118, 0.0125, '#efe6d8');
      sv += B(-126, -22, 0.0172, 0.0212, '#cf6b5c') + B(-150, -126, 0.0195, 0.0205, '#efe6d8') + B(-22, 0, 0.0198, 0.0207, '#efe6d8');
      sv += Ln(-162, 0, 0.0225, '#f4f4f0', 1.4) + Ln(-150, 0, 0.0255, '#e7b3b3', 1.2);
      sv += B(-178, -158, 0.006, 0.03, '#a8413a') + B(-158, -140, 0.032, 0.05, '#9c3e38') + B(-173, -158, 0.055, 0.08, '#8f3a35');
      /* sinir noktaları TAP planında */
      [-100, -60, -30].forEach(function (th) { var q = P(sd < 0 ? th : -th, 0.0168); sv += '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="2.6" fill="#f1c40f"/>'; });
    });
    var vb = P(180, 0.05); sv += '<circle cx="' + vb[0].toFixed(1) + '" cy="' + vb[1].toFixed(1) + '" r="20" fill="#f2ead8"/>';
    if (curBlk) { var b = BLOCKS[curBlk]; [-1, 1].forEach(function (sd) { sv += sd < 0 ? band(b.th[0], b.th[1], b.off - 0.0015, b.off + 0.0015, '#3fd07a', 0.95) : band(-b.th[1], -b.th[0], b.off - 0.0015, b.off + 0.0015, '#3fd07a', 0.95); }); }
    function T(th, off, s, anc) { var q = P(th, off); return '<text x="' + q[0].toFixed(1) + '" y="' + q[1].toFixed(1) + '" text-anchor="' + (anc || 'middle') + '">' + esc(s) + '</text>'; }
    sv += T(0, 0.034, tx('Rektus', 'Rectus')) + T(-72, 0.034, tx('DO · İO · TA', 'EO · IO · TA'), 'start') + T(-122, 0.032, tx('TA kas ucu', 'End of TA'), 'start') + T(-150, 0.062, 'QL', 'start') + T(-166, 0.092, 'Psoas', 'start') + T(180, 0.105, tx('Omurga', 'Spine')) + T(0, 0.075, tx('Periton boşluğu', 'Peritoneal cavity')) + T(-100, 0.04, tx('TAP planı', 'TAP plane'), 'start');
    var lg = [['#b4473f', tx('kas', 'muscle')], ['#efe6d8', tx('aponeuroz', 'aponeurosis')], ['#f0cf7a', tx('yağ', 'fat')], ['#f4f4f0', tx('transversalis fasya', 'transversalis fascia')], ['#e7b3b3', tx('periton', 'peritoneum')], ['#f1c40f', tx('sinir', 'nerve')], ['#3fd07a', 'LA']];
    sv += lg.map(function (q, i) { var x = 14 + (i % 4) * 126, yy = 338 + Math.floor(i / 4) * 18; return '<rect x="' + x + '" y="' + (yy - 10) + '" width="12" height="12" fill="' + q[0] + '"/><text x="' + (x + 16) + '" y="' + yy + '">' + esc(q[1]) + '</text>'; }).join('');
    var html = '<div class="atl-sec"><h3>' + tx('Enine kesit', 'Cross-section') + ' – ' + esc(t(Lv.n)) + '</h3><div class="atl-ch" role="group">' + LEV.map(function (l, i) { return '<button type="button" data-l="' + i + '" aria-pressed="' + (i === secLev) + '">' + esc(t(l.n)) + '</button>'; }).join('') + '</div>' +
      '<svg viewBox="0 0 520 380" role="img" aria-label="' + tx('Karın duvarı enine kesit şeması', 'Abdominal wall cross-section diagram') + '">' + sv + '<text x="260" y="22" text-anchor="middle">' + tx('ön', 'anterior') + '</text><text x="12" y="170">' + tx('sağ', 'right') + '</text><text x="508" y="170" text-anchor="end">' + tx('sol', 'left') + '</text></svg>' +
      '<p class="atl-note">' + tx('Kesit, 3B modeldeki katman verisinden çizilir; kalınlıklar şematiktir. Sarı noktalar TAP planındaki sinirlerdir. Yeşil: seçili bloğun LA planı.', 'The section is drawn from the same layer data as the 3D model; thicknesses are schematic. Yellow dots are nerves in the TAP plane. Green: LA plane of the selected block.') + '</p></div>';
    inf.innerHTML = html + (curBlk ? '<p>' + esc(t(BLOCKS[curBlk].d)) + '</p>' : '');
    inf.querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { secLev = +b.dataset.l; showSection(); }; });
    inf.scrollTop = 0;
  }

  /* ---------- kamera ve etkileşim ---------- */
  var yaw = -0.55, pitch = 0.12, dist = 0.95, tgt = V(0, 1.05, 0);
  var drag = null, moved = false;
  cv.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, yaw: yaw, pitch: pitch }; moved = false; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 5) moved = true; yaw = drag.yaw - dx * 0.008; pitch = Math.max(-1.2, Math.min(1.2, drag.pitch + dy * 0.006)); });
  cv.addEventListener('pointerup', function (e) { var was = drag; drag = null; if (!was || moved) return; var r = cv.getBoundingClientRect(), m = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(m, cam);
    var hits = rc.intersectObjects(pick.filter(function (o) { var p = o; while (p) { if (!p.visible) return false; p = p.parent; } return true; }), false); if (hits.length) { var k = hits[0].object.userData.k; if ((k === 'skin' && !vis.skin) || k === 'la') return; showInfo(k); } });
  cv.addEventListener('wheel', function (e) { e.preventDefault(); dist = Math.max(0.35, Math.min(2.2, dist * (e.deltaY > 0 ? 1.08 : 0.92))); }, { passive: false });
  var pinch = null; cv.addEventListener('touchmove', function (e) { if (e.touches.length === 2) { var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); if (pinch) dist = Math.max(0.35, Math.min(2.2, dist * pinch / d)); pinch = d; } }, { passive: true }); cv.addEventListener('touchend', function () { pinch = null; });
  var views = document.createElement('div'); views.className = 'atl-ch';
  [[tx('Ön', 'Front'), 0, 0.1], [tx('Yan', 'Side'), -1.5708, 0.1], [tx('Arka', 'Back'), 3.1416, 0.1], [tx('Eğik', 'Oblique'), -0.85, 0.25]].forEach(function (v) { var b = document.createElement('button'); b.type = 'button'; b.textContent = v[0]; b.onclick = function () { yaw = v[1]; pitch = v[2]; }; views.appendChild(b); });
  var atlBtn = document.createElement('button'); atlBtn.type = 'button'; atlBtn.textContent = tx('Atlas görünümü', 'Atlas style'); atlBtn.setAttribute('aria-pressed', 'true');
  function inLa(o) { for (var q = o; q; q = q.parent) if (q === laGrp || q === groups.la) return true; return false; }
  function setLook(on) { setAtlasLook(S, R, scene, body, cv, on, inLa); atlBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); labels.forEach(function (o) { o.d.style.transform = ''; }); }
  atlBtn.onclick = function () { setLook(!S.atl); saveAtlasPref(S.atl); }; views.appendChild(atlBtn);
  tb.appendChild(views);

  function resize() { var w = cv.clientWidth, h = cv.clientHeight; R.setSize(w, h, false); cam.aspect = w / Math.max(1, h); cam.updateProjectionMatrix(); }
  S.ro = new ResizeObserver(resize); S.ro.observe(cv); resize();
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function loop(now) {
    S.raf = requestAnimationFrame(loop);
    cam.position.set(tgt.x + dist * Math.sin(yaw) * Math.cos(pitch), tgt.y + dist * Math.sin(pitch), tgt.z + dist * Math.cos(yaw) * Math.cos(pitch)); cam.lookAt(tgt);
    /* işlev animasyonu: liflerde kasılma dalgası */
    Object.keys(fibLines).forEach(function (k) { fibLines[k].forEach(function (ls) { var on = pulse && pulse.k === k && now - pulse.t0 < 6000; ls.material.color.setHex(on ? 0xffe680 : 0x5a1612); ls.material.opacity = on ? (reduce ? 1 : 0.45 + 0.55 * Math.abs(Math.sin((now - pulse.t0) / 300))) : 0.55; }); });
    R.render(scene, cam);
    var w = cv.clientWidth, h = cv.clientHeight, atlItems = [];
    labels.forEach(function (o) { var gv = !o.g || (vis[o.g] !== false && (!groups[o.g] || groups[o.g].visible !== false)); if (o.g === 'post') gv = vis.post; var nrm = V(o.p.x, 0, o.p.z).normalize(), toC = cam.position.clone().sub(o.p).setY(0).normalize(); if (nrm.dot(toC) < 0.05 && o.p.y < 1.3) gv = false; var p = o.p.clone().project(cam); var on = gv && p.z < 1 && Math.abs(p.x) < 1.05 && Math.abs(p.y) < 1.05; o.d.style.display = on ? '' : 'none'; if (on && S.atl) atlItems.push({ x: (p.x + 1) / 2 * w, y: (1 - p.y) / 2 * h, d: o.d, o: o }); else if (on) o.d.style.transform = 'translate(' + ((p.x + 1) / 2 * w).toFixed(0) + 'px,' + ((1 - p.y) / 2 * h).toFixed(0) + 'px) translate(-50%,-120%)'; });
    if (S.atl) leaderLayout(S, atlItems, w, h);
  }
  intro(); setPeel(1); apply(); setLook(atlasPref());
  if (preBlk && BLOCKS[preBlk]) selBlock(preBlk);
  S.raf = requestAnimationFrame(loop);
}
export function blockTh(key) { var b = BLOCKS[key]; return b ? b.th : null; }
