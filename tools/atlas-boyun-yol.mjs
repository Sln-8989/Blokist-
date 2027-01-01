/* Servikal pleksus bloğu 3B eki: BodyParts3D 4.0'da olmayan yüz, boyun ve omuz sinirleri ile damarların şematik yolları.
   BP3D mm çerçevesi (x sağda negatif/lateral, y negatif ön, z kraniyal). Noktalar modelin kemik ve kas işaretlerinden ölçüldü
   (mastoid ucu -46,-94,1478; stiloid -43,-89,1483; gonion -41,-111,1446; kondil -48,-102,1500; karotis çatalı -26,-98,1430;
   İJV üstü -33,-95,1428; C1 TP -45,-81,1463; klavikula orta -84,-90,1342; akromiyon -166,-46,1333; korakoid -130,-92,1313).
   Seyirler: Standring, Gray's Anatomy 42. baskı; Moore, Clinically Oriented Anatomy 9. baskı. Yalnız 3B'de çizilir (kesit ve LA değişmez). */
const N = (a, b) => [a, b];
export function boyunYollar() {
  const nerves = [
    /* kraniyal sinirler */
    ['cn11', 1.3, N('Aksesuar sinir (XI)', 'Accessory nerve (XI)'), 'NCK.cn11', [[-38, -93, 1488], [-42, -90, 1473], [-48, -85, 1463], [-51, -83, 1450], [-48, -78, 1433], [-53, -73, 1420], [-60, -66, 1403], [-68, -58, 1386], [-76, -50, 1369], [-84, -42, 1353]]],
    ['cn7', 1.6, N('Fasiyal sinir (VII, gövde)', 'Facial nerve (VII, trunk)'), 'NCK.cn7', [[-44, -92, 1483], [-48, -97, 1481], [-52, -102, 1478], [-55, -108, 1476]]],
    ['cn7t', 0.8, N('Fasiyal sinir, temporal dal', 'Facial nerve, temporal branch'), null, [[-55, -108, 1476], [-63, -113, 1492], [-70, -120, 1503], [-66, -136, 1525], [-52, -156, 1545]]],
    ['cn7z', 0.8, N('Fasiyal sinir, zigomatik dal', 'Facial nerve, zygomatic branch'), null, [[-55, -108, 1476], [-62, -121, 1488], [-60, -136, 1496], [-52, -154, 1504], [-46, -162, 1509]]],
    ['cn7b', 0.8, N('Fasiyal sinir, bukkal dal', 'Facial nerve, buccal branch'), null, [[-55, -108, 1476], [-58, -118, 1474], [-57, -130, 1471], [-47, -148, 1466], [-39, -160, 1460]]],
    ['cn7m', 0.8, N('Fasiyal sinir, marjinal mandibular dal', 'Facial nerve, marginal mandibular branch'), 'NCK.cn7m', [[-55, -108, 1476], [-50, -112, 1462], [-47, -117, 1446], [-40, -134, 1436], [-31, -154, 1440], [-25, -164, 1446]]],
    ['cn7c', 0.8, N('Fasiyal sinir, servikal dal', 'Facial nerve, cervical branch'), null, [[-55, -108, 1476], [-49, -110, 1458], [-48, -113, 1440], [-46, -116, 1420], [-41, -125, 1400]]],
    ['cn12', 1.3, N('Hipoglossal sinir (XII)', 'Hypoglossal nerve (XII)'), 'NCK.cn12', [[-20, -92, 1488], [-27, -94, 1468], [-31, -97, 1452], [-30, -106, 1442], [-24, -114, 1440], [-18, -122, 1440], [-12, -132, 1444]]],
    ['cn10', 1.5, N('Vagus siniri (X)', 'Vagus nerve (X)'), 'NCK.cn10', [[-35, -92, 1487], [-32, -91, 1460], [-29, -91, 1430], [-28, -95, 1400], [-24, -105, 1372], [-21, -113, 1348], [-20, -116, 1332]]],
    ['ansa', 0.7, N('Ansa servikalis', 'Ansa cervicalis'), 'NCK.ansa', [[-30, -106, 1442], [-23, -111, 1420], [-22, -113, 1400], [-24, -112, 1388], [-33, -106, 1395], [-38, -99, 1415], [-36, -86, 1434]]],
    ['ansb', 0.6, N('Ansa servikalis, infrahiyoid kas dalları', 'Ansa cervicalis, branches to infrahyoid muscles'), null, [[-24, -112, 1388], [-18, -120, 1385], [-12, -124, 1375]]],
    ['sym', 1.0, N('Servikal sempatik zincir ve süperior servikal ganglion', 'Cervical sympathetic trunk and superior cervical ganglion'), 'NCK.sym', [[-20, -96, 1370], [-22, -98, 1400], [-24, -99, 1430], [-25, -99, 1452], [-26, -98, 1472]]],
    /* servikal pleksus dalları (yüzeyel), bloktaki yollardan devam */
    ['gan2', 0.9, N('Büyük aurikular sinir (parotis ve kulak dalları)', 'Great auricular nerve (parotid and auricular branches)'), null, [[-49, -96, 1495], [-56, -98, 1505], [-63, -96, 1514]]],
    ['lon2', 0.7, N('Küçük oksipital sinir (saçlı deri dalı)', 'Lesser occipital nerve (scalp branch)'), null, [[-48, -63, 1485], [-50, -55, 1508], [-48, -45, 1532]]],
    ['scnm', 0.8, N('Supraklaviküler sinir, medial dal', 'Supraclavicular nerve, medial branch'), null, [[-60, -96, 1378], [-48, -115, 1352], [-34, -132, 1334], [-24, -145, 1318]]],
    ['scni', 0.8, N('Supraklaviküler sinir, ara dal', 'Supraclavicular nerve, intermediate branch'), null, [[-70, -106, 1360], [-80, -112, 1345], [-88, -122, 1322]]],
    ['scnl', 0.8, N('Supraklaviküler sinir, lateral dal', 'Supraclavicular nerve, lateral branch'), null, [[-62, -93, 1376], [-90, -82, 1352], [-120, -70, 1342], [-150, -58, 1338]]],
    ['gon', 1.1, N('Büyük oksipital sinir (C2 dorsal dalı)', 'Greater occipital nerve (dorsal ramus of C2)'), 'NCK.gon', [[-20, -66, 1437], [-24, -56, 1434], [-24, -46, 1452], [-23, -34, 1475], [-22, -22, 1498], [-24, -10, 1525], [-26, 0, 1558]]],
    /* brakiyal pleksus: kökler skalen kaslar arasında, gövdeler klavikulanın arkasında (yalnız 3B) */
    ['bpc5', 1.6, N('C5 kökü', 'C5 root'), null, [[-33, -85, 1406], [-40, -88, 1396], [-47, -90, 1383]]],
    ['bpc6', 1.7, N('C6 kökü', 'C6 root'), null, [[-34, -84, 1393], [-41, -87, 1384], [-47, -90, 1377]]],
    ['bpc7', 1.7, N('C7 kökü', 'C7 root'), null, [[-35, -82, 1380], [-42, -85, 1372], [-49, -88, 1365]]],
    ['bput', 2.0, N('Brakiyal pleksus, üst trunkus', 'Brachial plexus, upper trunk'), 'NCK.bp', [[-47, -90, 1380], [-60, -92, 1358], [-76, -95, 1345], [-96, -95, 1330], [-116, -92, 1305]]],
    ['bpmt', 1.9, N('Brakiyal pleksus, orta trunkus', 'Brachial plexus, middle trunk'), 'NCK.bp', [[-49, -88, 1365], [-62, -90, 1352], [-79, -93, 1339], [-98, -94, 1322], [-116, -94, 1300]]],
    ['bplt', 1.9, N('Brakiyal pleksus, alt trunkus (C8–T1)', 'Brachial plexus, lower trunk (C8–T1)'), 'NCK.bp', [[-38, -82, 1362], [-55, -88, 1347], [-80, -95, 1333], [-98, -96, 1318], [-116, -96, 1296]]],
    ['ssn', 1.2, N('Supraskapular sinir', 'Suprascapular nerve'), null, [[-60, -92, 1358], [-80, -88, 1350], [-100, -78, 1339], [-115, -67, 1330], [-121, -55, 1318]]],
    ['dsn', 0.9, N('Dorsal skapular sinir', 'Dorsal scapular nerve'), null, [[-40, -88, 1398], [-48, -79, 1390], [-55, -66, 1375], [-60, -46, 1350], [-65, -30, 1320]]],
    ['axn', 1.3, N('Aksiller sinir', 'Axillary nerve'), null, [[-118, -90, 1292], [-140, -70, 1272], [-160, -56, 1262], [-176, -49, 1257], [-186, -62, 1263], [-184, -80, 1270]]],
    /* trigeminal sinirin yüz deri dalları */
    ['sorb', 0.8, N('Supraorbital sinir (V1)', 'Supraorbital nerve (V1)'), null, [[-31, -173, 1533], [-32, -168, 1555], [-33, -156, 1580]]],
    ['iorb', 0.9, N('İnfraorbital sinir (V2)', 'Infraorbital nerve (V2)'), null, [[-25, -170, 1493], [-27, -176, 1481], [-26, -182, 1468]]],
    ['ment', 0.7, N('Mental sinir (V3)', 'Mental nerve (V3)'), null, [[-20, -174, 1442], [-17, -181, 1448], [-12, -185, 1452]]],
    ['atn', 0.7, N('Aurikulotemporal sinir (V3)', 'Auriculotemporal nerve (V3)'), null, [[-50, -98, 1497], [-63, -99, 1505], [-72, -99, 1530], [-76, -97, 1555]]]
  ];
  const ves = [
    /* arterler */
    ['ica', 'a', 2.6, N('İnternal karotis arter', 'Internal carotid artery'), null, [[-26, -98, 1430], [-28, -97, 1450], [-29, -99, 1470], [-29, -103, 1492]]],
    ['eca', 'a', 2.2, N('Eksternal karotis arter', 'External carotid artery'), 'NCK.eca', [[-26, -98, 1430], [-24, -104, 1442], [-28, -110, 1458], [-38, -106, 1475], [-44, -102, 1490], [-46, -100, 1496]]],
    ['sta', 'a', 1.1, N('Süperior tiroid arter', 'Superior thyroid artery'), null, [[-24, -103, 1436], [-19, -110, 1430], [-15, -118, 1418], [-14, -119, 1398]]],
    ['lga', 'a', 1.1, N('Lingual arter', 'Lingual artery'), null, [[-25, -106, 1440], [-22, -112, 1443], [-17, -121, 1442], [-11, -134, 1446]]],
    ['faa', 'a', 1.2, N('Fasiyal arter', 'Facial artery'), 'NCK.faa', [[-26, -108, 1446], [-28, -116, 1451], [-31, -125, 1447], [-35, -137, 1433], [-37, -148, 1441], [-37, -158, 1451], [-37, -165, 1457], [-31, -172, 1478], [-24, -176, 1495], [-21, -172, 1508]]],
    ['oca', 'a', 1.1, N('Oksipital arter', 'Occipital artery'), null, [[-27, -104, 1447], [-34, -98, 1460], [-44, -88, 1470], [-48, -80, 1478], [-42, -68, 1486], [-30, -45, 1500], [-24, -25, 1530], [-22, -10, 1556]]],
    ['paa', 'a', 0.8, N('Posterior aurikular arter', 'Posterior auricular artery'), null, [[-38, -105, 1478], [-52, -95, 1488], [-62, -88, 1505], [-66, -82, 1525]]],
    ['stp', 'a', 1.2, N('Yüzeyel temporal arter', 'Superficial temporal artery'), 'NCK.stp', [[-46, -100, 1496], [-62, -103, 1502], [-70, -103, 1512], [-76, -102, 1535], [-77, -96, 1560], [-74, -88, 1580]]],
    ['stf', 'a', 0.8, N('Yüzeyel temporal arter, frontal dal', 'Superficial temporal artery, frontal branch'), null, [[-76, -102, 1535], [-74, -122, 1553], [-62, -148, 1568]]],
    ['mxa', 'a', 1.2, N('Maksiller arter', 'Maxillary artery'), null, [[-46, -100, 1496], [-40, -115, 1493], [-32, -130, 1490]]],
    ['tct', 'a', 1.6, N('Tiroservikal trunkus', 'Thyrocervical trunk'), null, [[-36, -97, 1344], [-38, -98, 1356]]],
    ['tca', 'a', 1.1, N('Transvers servikal arter', 'Transverse cervical artery'), 'NCK.tca', [[-38, -98, 1356], [-48, -101, 1362], [-60, -97, 1366], [-75, -86, 1370], [-85, -66, 1372], [-90, -45, 1370]]],
    ['ssa', 'a', 1.1, N('Supraskapular arter', 'Suprascapular artery'), null, [[-38, -98, 1352], [-50, -104, 1345], [-80, -97, 1337], [-110, -76, 1331], [-116, -66, 1327], [-121, -52, 1315]]],
    /* venler */
    ['ijvu', 'v', 4.0, N('İnternal juguler ven (üst parça)', 'Internal jugular vein (upper part)'), 'NCK.ijv', [[-33, -95, 1426], [-35, -94, 1450], [-37, -94, 1470], [-38, -95, 1488]]],
    ['ejv', 'v', 2.4, N('Eksternal juguler ven', 'External jugular vein'), 'NCK.ejv', [[-46, -109, 1456], [-52, -106, 1440], [-52, -101, 1420], [-53, -98, 1400], [-58, -97, 1382], [-63, -97, 1362], [-65, -99, 1350], [-70, -105, 1333]]],
    ['ajv', 'v', 1.5, N('Anterior juguler ven', 'Anterior jugular vein'), null, [[-8, -138, 1430], [-8, -131, 1400], [-9, -129, 1362], [-11, -131, 1341], [-26, -126, 1337], [-45, -118, 1336]]],
    ['fav', 'v', 1.7, N('Fasiyal ven', 'Facial vein'), null, [[-22, -170, 1508], [-30, -168, 1486], [-39, -155, 1461], [-39, -143, 1441], [-37, -136, 1432], [-33, -122, 1433], [-34, -105, 1440]]],
    ['rmv', 'v', 1.8, N('Retromandibular ven', 'Retromandibular vein'), null, [[-62, -104, 1505], [-52, -104, 1482], [-46, -107, 1462], [-45, -109, 1455]]],
    ['stv', 'v', 1.2, N('Yüzeyel temporal ven', 'Superficial temporal vein'), null, [[-76, -99, 1560], [-71, -104, 1526], [-62, -104, 1505]]],
    ['ssv', 'v', 1.3, N('Supraskapular ven', 'Suprascapular vein'), null, [[-116, -69, 1329], [-86, -94, 1338], [-66, -99, 1346]]],
    ['tcv', 'v', 1.2, N('Transvers servikal ven', 'Transverse cervical vein'), null, [[-88, -48, 1366], [-76, -82, 1366], [-63, -96, 1360]]]
  ];
  return { nerves, ves };
}
