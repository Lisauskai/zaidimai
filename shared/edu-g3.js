// ==================== 3 KLASĖS PROCEDŪRINIAI UŽDAVINIAI IR BANKAI (25 KATEGORIJOS) ====================
// Kiekviena kategorija generuoja atsitiktinius skaičius, kintančias formuluotes ir aukšto kontrasto SVG.

const G3_NAMES = ['Lukas', 'Matas', 'Aistė', 'Austėja', 'Emilija', 'Nojus', 'Kamilė', 'Tomas', 'Ugnė', 'Jonas', 'Kajus', 'Liepa'];

// 28 nosinių, ilgųjų ir priebalsių rašybos žodžiai
const G3_WORDS_LETTER = [
  { masked: 'ž_sis', miss: 'ą', dist: ['a', 'u', 'ų'], full: 'žąsis', exp: 'Žodyje „žąsis“ rašoma šaknies nosinė ą.' },
  { masked: 'k_sti (dantimis)', miss: 'ą', dist: ['a', 'ę', 'ų'], full: 'kąsti', exp: 'kanda → kąsti! Kaitaliojantis an su ą rašoma nosinė ą.' },
  { masked: 'gr_žti (namo)', miss: 'į', dist: ['i', 'y', 'ė'], full: 'grįžti', exp: 'grįžta / grįžo → rašoma nosinė į.' },
  { masked: 'p_sti (vėjui)', miss: 'ū', dist: ['u', 'ų', 'o'], full: 'pūsti', exp: 'pučia → pūsti, šaknyje ilgoji ū.' },
  { masked: 'dr_sus', miss: 'ą', dist: ['a', 'ę', 'ų'], full: 'drąsus', exp: 'drąsa / drįsta → rašoma nosinė ą.' },
  { masked: 'si_sti (laišką)', miss: 'ų', dist: ['u', 'ū', 'į'], full: 'siųsti', exp: 'siunčia → siųsti (un kinta į ų).' },
  { masked: 'l_žti (šakai)', miss: 'ū', dist: ['u', 'ų', 'o'], full: 'lūžti', exp: 'lūžta / lūžo → ilgoji ū.' },
  { masked: 'm_styti', miss: 'ą', dist: ['a', 'e', 'ų'], full: 'mąstyti', exp: 'mano / mąsto → įsimintina šaknies nosinė ą.' },
  { masked: 'd_žė', miss: 'ė', dist: ['e', 'ę', 'i'], full: 'dėžė', exp: 'Rašoma ilgoji „ė“ – „dėžė“.' },
  { masked: 'gr_das', miss: 'ū', dist: ['u', 'ų', 'a'], full: 'grūdas', exp: 'Rašoma ilgoji ū – „grūdas“.' },
  { masked: 'sk_sti (vandenyje)', miss: 'ę', dist: ['e', 'ė', 'į'], full: 'skęsti', exp: 'skęsta / skendo → en kinta į ę.' },
  { masked: 't_sti (darbą)', miss: 'ę', dist: ['e', 'ė', 'ą'], full: 'tęsti', exp: 'tęsia → šaknyje nosinė ę.' },
  { masked: 'r_gti (pienui)', miss: 'ū', dist: ['u', 'ų', 'o'], full: 'rūgti', exp: 'rūgsta → ilgoji ū.' },
  { masked: 'g_žtis (nuo šalčio)', miss: 'ū', dist: ['u', 'ų', 'i'], full: 'gūžtis', exp: 'gūžiasi → ilgoji ū.' },
  { masked: 'sp_sti (spąstus)', miss: 'ę', dist: ['e', 'ė', 'ą'], full: 'spęsti', exp: 'spendžia → spęsti (en kinta į ę).' },
  { masked: 's_lyga', miss: 'ą', dist: ['a', 'o', 'ų'], full: 'sąlyga', exp: 'Priešdėlis są- visada rašomas su nosine ą!' },
  { masked: 'r_šys', miss: 'ū', dist: ['u', 'ų', 'y'], full: 'rūšys', exp: 'Žodis „rūšys“ rašomas su ilgąja ū ir y.' },
  { masked: 'v_šnia', miss: 'y', dist: ['i', 'į', 'ė'], full: 'vyšnia', exp: 'Uoga „vyšnia“ rašoma su y.' },
  { masked: 'b_gti', miss: 'ė', dist: ['e', 'ę', 'i'], full: 'bėgti', exp: 'bėga → ilgoji ė.' },
  { masked: 'š_lti', miss: 'a', dist: ['ą', 'o', 'e'], full: 'šalti', exp: 'šąla, bet bendratis „šalti“ rašoma su trumpa a (nes po a eina l!).' },
  { masked: 'm_gti', miss: 'ė', dist: ['e', 'ę', 'i'], full: 'mėgti', exp: 'mėgsta → ilgoji ė.' },
  { masked: 'š_kis', miss: 'ū', dist: ['u', 'ų', 'o'], full: 'šūkis', exp: 'šaukia → šūkis su ilgąja ū.' },
  { masked: 'p_kis', miss: 'ū', dist: ['u', 'ų', 'a'], full: 'pūkis', exp: 'pūkas → pūkis su ilgąja ū.' },
  { masked: 'įsp_dis', miss: 'ū', dist: ['u', 'ų', 'i'], full: 'įspūdis', exp: 'spaudžia → įspūdis su ilgąja ū.' },
  { masked: 'įg_dis', miss: 'ū', dist: ['u', 'ų', 'o'], full: 'įgūdis', exp: 'įgunda → įgūdis su ilgąja ū.' },
  { masked: 'sk_stis (draugui)', miss: 'ų', dist: ['u', 'ū', 'ą'], full: 'skųstis', exp: 'skundžiasi → skųstis (un kinta į ų).' },
  { masked: 's_žinė', miss: 'ą', dist: ['a', 'o', 'ų'], full: 'sąžinė', exp: 'Priešdėlis są- rašomas su nosine ą.' },
  { masked: 'už_imti (darbu)', miss: 's', dist: ['š', 'z', 'ž'], full: 'užsiimti', exp: 'Priešdėlis už- + si + imti → užsiimti.' },
  // 12 priebalsių supanašėjimo žodžių (b/p, d/t, g/k, z/s, ž/š)
  { masked: 'dir_ti (darbą)', miss: 'b', dist: ['p', 'd', 'v'], full: 'dirbti', exp: 'dirba → dirbti (girdime p, bet rašome b!).' },
  { masked: 'bė_ti (greitai)', miss: 'g', dist: ['k', 'd', 't'], full: 'bėgti', exp: 'bėga → bėgti (rašome g, nors prieš t tariame k).' },
  { masked: 'me_zti (šaliką)', miss: 'g', dist: ['k', 'z', 's'], full: 'megzti', exp: 'mezga / mega → megzti, tariame [meksti], rašome gz.' },
  { masked: 'lip_i (į medį)', miss: 't', dist: ['d', 'p', 'k'], full: 'lipti', exp: 'lipa → lipti (p + ti).' },
  { masked: 'ved_ioja → ves_i (šunį)', miss: 't', dist: ['d', 's', 'z'], full: 'vesti', exp: 'veda → vesti (prieš t d virsta s: ves-ti).' },
  { masked: 'dė_ti (daiktus)', miss: 't', dist: ['d', 'k', 'g'], full: 'dėti', exp: 'deda → dėti.' },
  { masked: 've_ti (krovinį)', miss: 'ž', dist: ['š', 'z', 's'], full: 'vežti', exp: 'veža → vežti (girdime š, bet šaknyje ž!).' },
  { masked: 'ne_ti (krepšį)', miss: 'š', dist: ['ž', 's', 'z'], full: 'nešti', exp: 'neša → nešti.' },
  { masked: 'rū_gti → rūgš_us', miss: 't', dist: ['d', 'k', 'p'], full: 'rūgštus', exp: 'rūgštis / rūgštus – šaknyje g + št.' },
  { masked: 'au_ti (augalui)', miss: 'g', dist: ['k', 'd', 't'], full: 'augti', exp: 'auga → augti (rašome g prieš t).' },
  { masked: 'žū_i (gėlei)', miss: 't', dist: ['d', 'p', 'b'], full: 'žūti', exp: 'žūva / žuvo → žūti.' },
  { masked: 'už_akyti', miss: 's', dist: ['z', 'š', 'ž'], full: 'užsakyti', exp: 'Priešdėlis už- + sakyti → užsakyti.' }
];

const G3_PARTS_OF_SPEECH = [
  { word: 'saulėtas', pos: 'Būdvardis (koks?)', exp: '„Saulėtas“ atsako į klausimą koks?, todėl tai būdvardis.' },
  { word: 'kompiuteris', pos: 'Daiktavardis (kas?)', exp: '„Kompiuteris“ atsako į klausimą kas?, todėl tai daiktavardis.' },
  { word: 'skrieja', pos: 'Veiksmažodis (ką veikia?)', exp: '„Skrieja“ atsako į klausimą ką veikia?, todėl tai veiksmažodis.' },
  { word: 'greitas', pos: 'Būdvardis (koks?)', exp: '„Greitas“ nusako ypatybę (koks?), todėl tai būdvardis.' },
  { word: 'knygynas', pos: 'Daiktavardis (kas?)', exp: '„Knygynas“ įvardija daiktą/vietą (kas?) – daiktavardis.' },
  { word: 'konstruoja', pos: 'Veiksmažodis (ką veikia?)', exp: '„Konstruoja“ rodo veiksmą (ką veikia?) – veiksmažodis.' },
  { word: 'žalias', pos: 'Būdvardis (koks?)', exp: 'Spalvos žodis „žalias“ atsako į klausimą koks? – būdvardis.' },
  { word: 'ąžuolas', pos: 'Daiktavardis (kas?)', exp: 'Medis „ąžuolas“ atsako į klausimą kas? – daiktavardis.' },
  { word: 'septyni', pos: 'Skaitvardis (kiek?)', exp: '„Septyni“ nurodo kiekį (kiek?) – skaitvardis.' },
  { word: 'dvylika', pos: 'Skaitvardis (kiek?)', exp: '„Dvylika“ nurodo tikslų skaičių (kiek?) – skaitvardis.' },
  { word: 'šypsosi', pos: 'Veiksmažodis (ką veikia?)', exp: '„Šypsosi“ reiškia veiksmą (ką veikia?) – veiksmažodis.' },
  { word: 'kosmosas', pos: 'Daiktavardis (kas?)', exp: '„Kosmosas“ atsako į klausimą kas? – daiktavardis.' },
  { word: 'galingas', pos: 'Būdvardis (koks?)', exp: '„Galingas“ nusako savybę (koks?) – būdvardis.' },
  { word: 'keliauja', pos: 'Veiksmažodis (ką veikia?)', exp: '„Keliauja“ rodo veiksmą (ką veikia?) – veiksmažodis.' }
];

const G3_SYNONYMS = [
  { w: 'drąsus', ans: 'narsus', wrong: ['bailus', 'tylus', 'liūdnas'], exp: 'Drąsus ir narsus yra panašios reikšmės žodžiai (sinonimai).' },
  { w: 'greitas', ans: 'vikrus', wrong: ['lėtas', 'sunkus', 'tingus'], exp: 'Vikrus reiškia labai greitas, judrus.' },
  { w: 'didelis', ans: 'milžiniškas', wrong: ['smulkus', 'menkas', 'trumpas'], exp: 'Milžiniškas – labai didelis.' },
  { w: 'gražus', ans: 'puikus', wrong: ['baisus', 'niūrus', 'pilkas'], exp: 'Puikus ir gražus reiškia teigiamą ypatybę.' },
  { w: 'linksmas', ans: 'džiugus', wrong: ['piktas', 'niūrus', 'pasyvus'], exp: 'Džiugus – labai linksmas, smagus.' },
  { w: 'protingas', ans: 'išmintingas', wrong: ['kvailas', 'išsiblaškęs', 'lėtas'], exp: 'Išmintingas yra artimas žodžiui protingas.' },
  { w: 'tylus', ans: 'ramus', wrong: ['triukšmingas', 'garsus', 'rėksmingas'], exp: 'Ramus ir tylus dažnai vartojami kaip sinonimai.' },
  { w: 'šaltas', ans: 'žvarbus', wrong: ['tvankus', 'karštas', 'šiltas'], exp: 'Žvarbus reiškia labai šaltas, aštrus.' },
  { w: 'bėgti', ans: 'skuosti', wrong: ['stovėti', 'miegoti', 'sėdėti'], exp: 'Skuosti reiškia labai greitai bėgti.' },
  { w: 'kalbėti', ans: 'šnekėti', wrong: ['tylėti', 'klausytis', 'mąstyti'], exp: 'Šnekėti yra sinonimas žodžiui kalbėti.' },
  { w: 'gydyti', ans: 'slaugyti', wrong: ['susirgti', 'griauti', 'pamiršti'], exp: 'Slaugyti ir gydyti susiję su pagalba sergančiajam.' },
  { w: 'tvirtas', ans: 'stiprus', wrong: ['silpnas', 'trapus', 'gležnas'], exp: 'Stiprus ir tvirtas – artimos reikšmės žodžiai.' },
  { w: 'darbštus', ans: 'uolus', wrong: ['tingus', 'apsnūdęs', 'nerūpestingas'], exp: 'Uolus reiškia labai darbštus, stengiasi.' },
  { w: 'senas', ans: 'senovinis', wrong: ['naujutėlis', 'jaunas', 'modernus'], exp: 'Senovinis – labai senas, iš senų laikų.' }
];

const G3_ANTONYMS = [
  { w: 'taika', ans: 'karas', wrong: ['ramybė', 'draugystė', 'tyla'], exp: 'Taika ↔ karas (priešingos reikšmės antonimai).' },
  { w: 'dosnus', ans: 'šykštus', wrong: ['geras', 'turtingas', 'mandagus'], exp: 'Dosnus ↔ šykštus.' },
  { w: 'pradžia', ans: 'pabaiga', wrong: ['startas', 'vidurys', 'kelias'], exp: 'Pradžia ↔ pabaiga.' },
  { w: 'įeiti', ans: 'išeiti', wrong: ['ateiti', 'stovėti', 'bėgti'], exp: 'Įeiti ↔ išeiti.' },
  { w: 'šviesa', ans: 'tamsa', wrong: ['rytas', 'spindulys', 'saulė'], exp: 'Šviesa ↔ tamsa.' },
  { w: 'tiesa', ans: 'melas', wrong: ['žinia', 'faktas', 'paslaptis'], exp: 'Tiesa ↔ melas.' },
  { w: 'triukšmas', ans: 'tyla', wrong: ['muzika', 'garsas', 'aidas'], exp: 'Triukšmas ↔ tyla.' },
  { w: 'pirmyn', ans: 'atgal', wrong: ['aukštyn', 'greitai', 'šalia'], exp: 'Pirmyn ↔ atgal.' },
  { w: 'brangus', ans: 'pigus', wrong: ['naujas', 'aukštas', 'gražus'], exp: 'Brangus ↔ pigus.' },
  { w: 'mandagus', ans: 'nemandagus', wrong: ['linksmas', 'ramus', 'tylus'], exp: 'Mandagus ↔ nemandagus.' }
];

const G3_SCIENCE_CHOICE = [
  { topic: 'Saulės sistema', q: 'Kuri planeta yra arčiausiai Saulės?', ans: 'Merkurijus', wrong: ['Marsas', 'Venera', 'Jupiteris'], e: 'Merkurijus yra pati pirmoji ir arčiausia Saulei planeta.' },
  { topic: 'Saulės sistema', q: 'Kuri planeta yra didžiausia Saulės sistemoje?', ans: 'Jupiteris', wrong: ['Saturnas', 'Žemė', 'Uranas'], e: 'Jupiteris – didžiausia dujinė milžinė Saulės sistemoje.' },
  { topic: 'Saulės sistema', q: 'Kuri planeta garsėja ryškiais ledo ir dulkių žiedais?', ans: 'Saturnas', wrong: ['Merkurijus', 'Marsas', 'Venera'], e: 'Saturnas turi ryškiausią žiedų sistemą.' },
  { topic: 'Saulės sistema', q: 'Kuri planeta vadinama Raudonąja planeta?', ans: 'Marsas', wrong: ['Neptūnas', 'Jupiteris', 'Venera'], e: 'Marso paviršius padengtas geležies oksido dulkėmis, todėl atrodo rausvas.' },
  { topic: 'Gamta ir biologija', q: 'Kaip vadinamas procesas, kurio metu žalieji augalai šviesoje gamina maistą ir deguonį?', ans: 'Fotosintezė', wrong: ['Garavimas', 'Kondensacija', 'Trauka'], e: 'Augalai sugeria saulės šviesą, vandenį bei CO₂ ir vykdo fotosintezę.' },
  { topic: 'Lietuvos geografija', q: 'Kuri upė yra ilgiausia Lietuvoje?', ans: 'Nemunas', wrong: ['Neris', 'Venta', 'Šešupė'], e: 'Nemunas – ilgiausia ir vandeningiausia Lietuvos upė.' },
  { topic: 'Lietuvos geografija', q: 'Kuri upė teka per Lietuvos sostinę Vilnių?', ans: 'Neris', wrong: ['Venta', 'Šventoji', 'Minija'], e: 'Per Vilnių teka Neris.' },
  { topic: 'Lietuvos geografija', q: 'Prie kurios jūros yra įsikūrę Palanga ir Klaipėda?', ans: 'Baltijos jūros', wrong: ['Šiaurės jūros', 'Juodosios jūros', 'Viduržemio jūros'], e: 'Lietuva ribojasi su Baltijos jūra.' },
  { topic: 'Lietuvos geografija', q: 'Kuris Lietuvos ežeras yra giliausias?', ans: 'Tauragnas', wrong: ['Galvė', 'Plateliai', 'Drūkšiai'], e: 'Tauragnas (Utenos raj.) – giliausias Lietuvos ežeras (apie 62,5 m).' },
  { topic: 'Vandens apytaka', q: 'Kaip vadinamas vandens virsmas garais nuo šilumos?', ans: 'Garavimas', wrong: ['Šalimas', 'Lydymasis', 'Krituliai'], e: 'Sušilęs vanduo virsta nematomais garais – vyksta garavimas.' },
  { topic: 'Vandens apytaka', q: 'Kaip vadinamas procesas, kai ore atvėsę garai virsta debesų lašeliais?', ans: 'Kondensacija', wrong: ['Garavimas', 'Tirpsmas', 'Infiltracija'], e: 'Atvėsę garai kondensuojasi į vandens lašelius.' },
  { topic: 'Fizika', q: 'Kuria jėga Žemė traukia visus kūnus žemyn?', ans: 'Gravitacija (Žemės trauka)', wrong: ['Trintimi', 'Magnetizmu', 'Elastingumu'], e: 'Gravitacija laiko mus ant Žemės ir planetas orbitose.' },
  { topic: 'Fizika', q: 'Kuris iš šių daiktų PRALEIDŽIA elektros srovę?', ans: 'Varinė viela', wrong: ['Guminės pirštinės', 'Medinė liniuotė', 'Plastikinis puodelis'], e: 'Metalai (pvz., varis) yra geri elektros laidininkai.' },
  { topic: 'Žmogaus kūnas', q: 'Kuris organas padeda žmogui kvėpuoti ir pasisavinti deguonį?', ans: 'Plaučiai', wrong: ['Skrandis', 'Inkstai', 'Kepenys'], e: 'Plaučiai įkvepia deguonį ir iškvepia anglies dvideginį.' },
  { topic: 'Žmogaus kūnas', q: 'Kuris organas varinėja kraują po visą kūną?', ans: 'Širdis', wrong: ['Plaučiai', 'Skrandis', 'Smegenys'], e: 'Širdis veikia kaip nuolatinis raumeninis siurblys.' },
  { topic: 'Ekologija', q: 'Į kokios spalvos konteinerį metame švarų popierių ir kartoną?', ans: 'Mėlyną', wrong: ['Geltoną', 'Žalią', 'Juodą'], e: 'Mėlynas konteineris skirtas popieriui, geltonas – plastikui/metalui, žalias – stiklui.' },
  { topic: 'Ekologija', q: 'Į kokios spalvos konteinerį metame stiklo butelius ir stiklainius?', ans: 'Žalią', wrong: ['Mėlyną', 'Geltoną', 'Raudoną'], e: 'Žalias konteineris skirtas stiklui.' },
  { topic: 'Skaitmeninė sauga', q: 'Ką daryti gavus įtartiną nuorodą iš nepažįstamo siuntėjo?', ans: 'Nespausti ir parodyti tėvams', wrong: ['Iškart suvesti slaptažodį', 'Persiųsti visiems draugams', 'Parsisiųsti nežinomą failą'], e: 'Įtartinų nuorodų niekada nespaudžiame.' },
  { topic: 'Pasaulio geografija', q: 'Kuris žemynas yra pats didžiausias Žemėje?', ans: 'Azija', wrong: ['Europa', 'Afrika', 'Australija'], e: 'Azija užima didžiausią sausumos plotą.' },
  { topic: 'Lietuvos istorija', q: 'Kuriuo metų mėnesiu Lietuvoje švenčiama Valstybės atkūrimo diena (Vasario 16-oji)?', ans: 'Vasarį', wrong: ['Kovą', 'Liepą', 'Sausį'], e: '1918 m. vasario 16 d. buvo paskelbta Lietuvos nepriklausomybė.' },
  { topic: 'Pasaulio geografija', q: 'Kuris vandenynas yra didžiausias Žemės rutulyje?', ans: 'Ramusis vandenynas', wrong: ['Atlanto vandenynas', 'Indijos vandenynas', 'Arkties vandenynas'], e: 'Ramusis vandenynas užima maždaug trečdalį Žemės paviršiaus.' },
  { topic: 'Pasaulio geografija', q: 'Kuriame žemyne yra Lietuva?', ans: 'Europoje', wrong: ['Azijoje', 'Šiaurės Amerikoje', 'Afrikoje'], e: 'Lietuva yra Šiaurės Rytų Europos šalis.' },
  { topic: 'Lietuvos geografija', q: 'Kuris Lietuvos miestas yra antras pagal dydį ir įsikūręs Nemuno bei Neries santakoje?', ans: 'Kaunas', wrong: ['Klaipėda', 'Šiauliai', 'Panevėžys'], e: 'Kaunas yra antras pagal dydį Lietuvos miestas.' },
  { topic: 'Gamta', q: 'Kokią dują augalai sugeria fotosintezės metu iš oro?', ans: 'Anglies dvideginį (CO₂)', wrong: ['Azotą', 'Helį', 'Garus'], e: 'Augalai sugeria anglies dvideginį ir išskiria deguonį.' },
  { topic: 'Saulės sistema', q: 'Kelių planetų sistema sukasi aplink mūsų Saulę?', ans: '8 planetų', wrong: ['5 planetų', '12 planetų', '3 planetų'], e: 'Saulės sistemoje yra 8 didžiosios planetos.' },
  { topic: 'Geografija', q: 'Koks vandenynas skalauja vakarinius Europos krantus?', ans: 'Atlanto vandenynas', wrong: ['Ramusis vandenynas', 'Indijos vandenynas', 'Pietų vandenynas'], e: 'Į vakarus nuo Europos yra Atlanto vandenynas.' },
  { topic: 'Mokslas', q: 'Kaip vadinamas prietaisas, kuriuo matuojamas oro slėgis?', ans: 'Barometras', wrong: ['Termometras', 'Vėtrungė', 'Mikroskopas'], e: 'Barometras matuoja atmosferos slėgį, o termometras – temperatūrą.' },
  { topic: 'Gamta', q: 'Kuris iš šių gyvūnų yra varliagyvis?', ans: 'Varlė', wrong: ['Driežas', 'Žaltys', 'Kirstukas'], e: 'Varlė ir rupūžė yra varliagyviai, o driežas ir žaltys – ropliai.' },
  { topic: 'Geografija', q: 'Kuri šalis yra šiaurinė Lietuvos kaimynė?', ans: 'Latvija', wrong: ['Lenkija', 'Švedija', 'Estija'], e: 'Šiaurėje Lietuva tiesiogiai ribojasi su Latvija.' },
  { topic: 'Geografija', q: 'Su kuria kaimynine šalimi Lietuva ribojasi pietvakariuose?', ans: 'Lenkija', wrong: ['Latvija', 'Estija', 'Suomija'], e: 'Pietvakariuose Lietuva turi sieną su Lenkija.' }
];

const G3_TRUEFALSE = [
  { s: 'Varis, aliuminis ir geležis yra geri elektros laidininkai, o plastikas ir guma – izoliatoriai.', t: true, sub: 'science', e: 'Teisinga! Metalai praleidžia elektrą, todėl laidai aptraukiami plastiku.' },
  { s: 'Medinė liniuotė puikiai praleidžia elektros srovę.', t: false, sub: 'science', e: 'Neteisinga! Sausa mediena yra elektros izoliatorius.' },
  { s: 'Slaptažodis turi būti ilgas ir jo negalima sakyti nepažįstamiems internete.', t: true, sub: 'science', e: 'Teisinga! Tai pagrindinė skaitmeninio saugumo taisyklė.' },
  { s: 'Mėnulis pats šviečia kaip karšta žvaigždė lygiai taip pat kaip Saulė.', t: false, sub: 'science', e: 'Neteisinga! Mėnulis tik atspindi Saulės šviesą.' },
  { s: 'Didelė pakuotė dažnai kainuoja pigiau už 1 vienetą nei perkant po vieną.', t: true, sub: 'economics', e: 'Teisinga! Palyginus vieneto kainą lengviau priimti protingą sprendimą.' },
  { s: 'Stačiakampio plotas visada randamas sudedant visas keturias kraštines.', t: false, sub: 'math', e: 'Neteisinga! Sudedant kraštines randamas perimetras P, o plotas S = a × b.' },
  { s: 'Žemė apsisuka aplink Saulę per vienus metus (apie 365 dienas).', t: true, sub: 'science', e: 'Teisinga! O aplink savo ašį Žemė apsisuka per 24 val.' },
  { s: '1 kilometras yra lygus 100 metrų.', t: false, sub: 'math', e: 'Neteisinga! 1 km = 1000 m.' },
  { s: 'Garso bangos beoriame kosmose negali sklisti, nes garsui reikia oro ar kitos medžiagos.', t: true, sub: 'science', e: 'Teisinga! Vakuume garsas nesklinda, o šviesa sklinda.' },
  { s: 'Kaunas yra įsikūręs dviejų didžiųjų Lietuvos upių – Nemuno ir Neries – santakoje.', t: true, sub: 'science', e: 'Teisinga! Kauno senamiestyje susilieja Nemunas ir Neris.' },
  { s: 'Vanduo užšąla prie 0 °C, o užverda prie 100 °C temperatūros.', t: true, sub: 'science', e: 'Teisinga! Tai standartinės vandens virimo ir užšalimo temperatūros.' },
  { s: 'Visi paukščiai žiemą išskrenda į šiltuosius kraštus.', t: false, sub: 'science', e: 'Neteisinga! Zylės, žvirbliai, geniai ir varnos pasilieka žiemoti Lietuvoje.' },
  { s: 'Prieš perkant brangų daiktą verta palyginti kainas keliose parduotuvėse.', t: true, sub: 'economics', e: 'Teisinga! Tai padeda sutaupyti ir išvengti permokėjimo.' },
  { s: 'Kvadrato visos keturios kraštinės yra lygios ir visi kampai statūs.', t: true, sub: 'math', e: 'Teisinga! Kvadratas – taisyklingas stačiakampis.' },
  { s: 'Saulės energija ir vėjo jėgainės yra atsinaujinantys energijos šaltiniai.', t: true, sub: 'science', e: 'Teisinga! Šie šaltiniai neišsenka ir neteršia oro.' },
  { s: 'Mėnulyje žmogus svertų 6 kartus sunkiau nei Žemėje.', t: false, sub: 'science', e: 'Neteisinga! Mėnulio trauka ~6 kartus mažesnė nei Žemės.' }
];

export function createGrade3Catalog(h) {
  const {
    randInt,
    pick,
    shuffle,
    buildNumericOptions,
    buildCompareTask,
    buildTrueFalseTask,
    buildLetterTask,
    makeChoiceTask
  } = h;

  // 1. math_order_3
  function genOrderOps(rng, difficulty) {
    const mode = randInt(0, difficulty === 'hard' ? 3 : 2, rng);
    if (mode === 0) {
      const a = randInt(4, 9, rng);
      const b = randInt(4, 9, rng);
      const prod = a * b;
      const c = randInt(6, Math.min(28, prod - 3), rng);
      const ans = prod - c;
      const { options, correctIndex } = buildNumericOptions(ans, [-6, -3, -1, 1, 3, 6], 1, String, rng);
      return {
        id: `g3:ord1:${a}x${b}-${c}`,
        templateId: 'g3_order_mul_sub',
        profile: 'lukas',
        grade: 3,
        subject: 'math',
        category: 'math_order_3',
        topicLabel: 'Veiksmų tvarka',
        inputType: 'number',
        prompt: `Apskaičiuok laikydamasis veiksmų tvarkos:\n${a} × ${b} − ${c} = ?`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(ans),
        explanation: `1) ${a} × ${b} = ${prod}. 2) ${prod} − ${c} = ${ans}.`
      };
    }
    if (mode === 1) {
      const a = randInt(4, 9, rng);
      const b = randInt(4, 9, rng);
      const prod = a * b;
      const total = prod + randInt(8, 35, rng);
      const ans = total - prod;
      const { options, correctIndex } = buildNumericOptions(ans, [-5, -2, -1, 1, 2, 5], 1, String, rng);
      return {
        id: `g3:ord2:${total}-${a}x${b}`,
        templateId: 'g3_order_sub_mul',
        profile: 'lukas',
        grade: 3,
        subject: 'math',
        category: 'math_order_3',
        topicLabel: 'Veiksmų tvarka',
        inputType: 'number',
        prompt: `Apskaičiuok laikydamasis veiksmų tvarkos:\n${total} − ${a} × ${b} = ?`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(ans),
        explanation: `1) ${a} × ${b} = ${prod}. 2) ${total} − ${prod} = ${ans}.`
      };
    }
    if (mode === 2) {
      const d = randInt(3, 9, rng);
      const q = randInt(4, 9, rng);
      const sum = d * q;
      const x = randInt(8, sum - 6, rng);
      const y = sum - x;
      const { options, correctIndex } = buildNumericOptions(q, [-3, -2, -1, 1, 2, 3], 1, String, rng);
      return {
        id: `g3:ord3:(${x}+${y}):${d}`,
        templateId: 'g3_order_parens',
        profile: 'lukas',
        grade: 3,
        subject: 'math',
        category: 'math_order_3',
        topicLabel: 'Veiksmai su skliaustais',
        inputType: 'number',
        prompt: `Apskaičiuok reiškinį:\n(${x} + ${y}) : ${d} = ?`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(q),
        explanation: `1) ${x} + ${y} = ${sum}. 2) ${sum} : ${d} = ${q}.`
      };
    }
    const a = randInt(3, 8, rng);
    const b = randInt(3, 8, rng);
    const c = randInt(3, 8, rng);
    const d = randInt(3, 8, rng);
    const ans = a * b + c * d;
    const { options, correctIndex } = buildNumericOptions(ans, [-6, -3, -2, 2, 3, 6], 6, String, rng);
    return {
      id: `g3:ord4:${a}x${b}+${c}x${d}`,
      templateId: 'g3_order_two_muls',
      profile: 'lukas',
      grade: 3,
      subject: 'math',
      category: 'math_order_3',
      topicLabel: '3 veiksmų išraiška',
      inputType: 'number',
      prompt: `Apskaičiuok 3 veiksmų išraišką:\n${a} × ${b} + ${c} × ${d} = ?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      explanation: `1) ${a} × ${b} = ${a * b}. 2) ${c} × ${d} = ${c * d}. 3) Suma: ${ans}.`
    };
  }

  // 2. math_missing_3
  function genMissingEq(rng, difficulty) {
    const mode = randInt(0, difficulty === 'hard' ? 4 : 3, rng);
    if (mode === 0) {
      const x = randInt(4, 9, rng);
      const b = randInt(4, 9, rng);
      const prod = x * b;
      const { options, correctIndex } = buildNumericOptions(x, [-3, -2, -1, 1, 2, 3], 2, String, rng);
      return {
        id: `g3:eq:mul:${prod}:${b}`,
        templateId: 'g3_missing_factor',
        profile: 'lukas',
        grade: 3,
        subject: 'math',
        category: 'math_missing_3',
        topicLabel: 'Trūkstamas dauginamasis',
        inputType: 'number',
        prompt: `Koks skaičius pasislėpė lygtyje?\n[ ? ] × ${b} = ${prod}`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(x),
        explanation: `${prod} : ${b} = ${x}.`
      };
    }
    if (mode === 1) {
      const x = randInt(4, 9, rng);
      const q = randInt(4, 9, rng);
      const prod = x * q;
      const { options, correctIndex } = buildNumericOptions(x, [-3, -2, -1, 1, 2, 3], 2, String, rng);
      return {
        id: `g3:eq:div:${prod}:${q}`,
        templateId: 'g3_missing_divisor',
        profile: 'lukas',
        grade: 3,
        subject: 'math',
        category: 'math_missing_3',
        topicLabel: 'Trūkstamas daliklis',
        inputType: 'number',
        prompt: `Koks skaičius pasislėpė lygtyje?\n${prod} : [ ? ] = ${q}`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(x),
        explanation: `${prod} : ${q} = ${x}.`
      };
    }
    if (mode === 2) {
      const a = randInt(3, 8, rng);
      const x = randInt(4, 9, rng);
      const c = randInt(4, 15, rng);
      const total = a * x + c;
      const { options, correctIndex } = buildNumericOptions(x, [-3, -2, -1, 1, 2, 3], 2, String, rng);
      return {
        id: `g3:eq2:${a}x+${c}=${total}`,
        templateId: 'g3_missing_2step_add',
        profile: 'lukas',
        grade: 3,
        subject: 'math',
        category: 'math_missing_3',
        topicLabel: '2 veiksmų lygtis',
        inputType: 'number',
        prompt: `Rask nežinomą skaičių:\n${a} × [ ? ] + ${c} = ${total}`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(x),
        explanation: `1) ${total} − ${c} = ${a * x}. 2) ${a * x} : ${a} = ${x}.`
      };
    }
    if (mode === 3) {
      const a = randInt(3, 8, rng);
      const x = randInt(3, 9, rng);
      const b = randInt(3, 7, rng);
      const total = (x + a) * b;
      const { options, correctIndex } = buildNumericOptions(x, [-3, -2, -1, 1, 2, 3], 1, String, rng);
      return {
        id: `g3:eqPar:(?+${a})x${b}=${total}`,
        templateId: 'g3_missing_parens',
        profile: 'lukas',
        grade: 3,
        subject: 'math',
        category: 'math_missing_3',
        topicLabel: 'Lygtis su skliaustais',
        inputType: 'number',
        prompt: `Rask nežinomą skaičių lygtyje:\n([ ? ] + ${a}) × ${b} = ${total}`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(x),
        explanation: `1) ${total} : ${b} = ${x + a}. 2) ${x + a} − ${a} = ${x}.`
      };
    }
    const a = randInt(4, 9, rng);
    const x = randInt(4, 9, rng);
    const c = randInt(4, a * x - 4, rng);
    const total = a * x - c;
    const { options, correctIndex } = buildNumericOptions(x, [-3, -2, -1, 1, 2, 3], 2, String, rng);
    return {
      id: `g3:eq2sub:${a}x-${c}=${total}`,
      templateId: 'g3_missing_2step_sub',
      profile: 'lukas',
      grade: 3,
      subject: 'math',
      category: 'math_missing_3',
      topicLabel: '2 veiksmų lygtis',
      inputType: 'number',
      prompt: `Rask nežinomą skaičių:\n${a} × [ ? ] − ${c} = ${total}`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(x),
      explanation: `1) ${total} + ${c} = ${a * x}. 2) ${a * x} : ${a} = ${x}.`
    };
  }

  // 3. math_3digit_3
  function gen3Digit(rng, difficulty) {
    if (difficulty === 'hard' && rng() < 0.45) {
      const a = randInt(165, 420, rng);
      const b = randInt(145, 380, rng);
      const c = randInt(110, 260, rng);
      const ans = a + b - c;
      const { options, correctIndex } = buildNumericOptions(ans, [-100, -10, -2, 2, 10, 100], 50, String, rng);
      return {
        id: `g3:3d2:${a}+${b}-${c}`,
        templateId: 'g3_3digit_2step',
        profile: 'lukas',
        grade: 3,
        subject: 'math',
        category: 'math_3digit_3',
        topicLabel: 'Triženkliai (2 veiksmai)',
        inputType: 'number',
        prompt: `Apskaičiuok 2 veiksmų išraišką:\n${a} + ${b} − ${c} = ?`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(ans),
        explanation: `1) ${a} + ${b} = ${a + b}. 2) ${a + b} − ${c} = ${ans}.`
      };
    }

    if (rng() < 0.5) {
      const aH = randInt(1, 5, rng);
      const aT = randInt(4, 9, rng);
      const aO = randInt(5, 9, rng);
      const bH = randInt(1, Math.max(1, 8 - aH), rng);
      const bT = randInt(10 - aT, 9, rng);
      const bO = randInt(10 - aO, 9, rng);
      const a = aH * 100 + aT * 10 + aO;
      const b = bH * 100 + bT * 10 + bO;
      const ans = a + b;
      const { options, correctIndex } = buildNumericOptions(ans, [-100, -10, -2, 2, 10, 100], 100, String, rng);
      return {
        id: `g3:add1000:${a}+${b}`,
        templateId: 'g3_add1000',
        profile: 'lukas',
        grade: 3,
        subject: 'math',
        category: 'math_3digit_3',
        topicLabel: 'Triženklių sudėtis',
        inputType: 'number',
        prompt: `Apskaičiuok sumą:\n${a} + ${b} = ?`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(ans),
        explanation: `${a} + ${b} = ${ans}.`
      };
    }

    const bH = randInt(1, 3, rng);
    const bT = randInt(5, 9, rng);
    const bO = randInt(5, 9, rng);
    const aH = randInt(bH + 2, 8, rng);
    const aT = randInt(0, bT - 1, rng);
    const aO = randInt(0, bO - 1, rng);
    const a = aH * 100 + aT * 10 + aO;
    const b = bH * 100 + bT * 10 + bO;
    const ans = a - b;
    const { options, correctIndex } = buildNumericOptions(ans, [-100, -10, -2, 2, 10, 100], 50, String, rng);
    return {
      id: `g3:sub1000:${a}-${b}`,
      templateId: 'g3_sub1000',
      profile: 'lukas',
      grade: 3,
      subject: 'math',
      category: 'math_3digit_3',
      topicLabel: 'Triženklių atimtis',
      inputType: 'number',
      prompt: `Apskaičiuok skirtumą:\n${a} − ${b} = ?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      explanation: `${a} − ${b} = ${ans}.`
    };
  }

  // 4. math_div_rem_3: tiesioginė liekana ARBA praktinė („kiek dėžių/valčių reikės?“)
  function genDivRem(rng) {
    const d = randInt(4, 9, rng);
    const q = randInt(3, 9, rng);
    const rem = randInt(1, d - 1, rng);
    const dividend = d * q + rem;

    if (rng() < 0.5) {
      const { options, correctIndex } = buildNumericOptions(rem, [-2, -1, 1, 2, 3], 0, String, rng);
      return {
        id: `g3:rem:${dividend}:${d}`,
        templateId: 'g3_remainder',
        profile: 'lukas',
        grade: 3,
        subject: 'math',
        category: 'math_div_rem_3',
        topicLabel: 'Dalyba su liekana',
        inputType: 'number',
        prompt: `Kokia LIEKANA gaunama dalijant:\n${dividend} : ${d} = ${q} (liekana ?)`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(rem),
        explanation: `${d} × ${q} = ${d * q}, todėl ${dividend} − ${d * q} = ${rem} (liekana).`
      };
    }

    const boxesNeeded = q + 1;
    const sc = pick([
      `Reikia supakuoti ${dividend} obuolius į dėžes po ${d}. Kiek MAŽIAUSIAI dėžių reikės, kad tilptų VISI obuoliai?`,
      `Į vieną valtį telpa ${d} turistai. Iš viso plauks ${dividend} žmonės. Kiek valčių reikės VISIEMS perkelti?`,
      `${dividend} knygas reikia sudėti į lentynas po ${d} vienoje. Kiek lentynų prireiks VISOMS knygoms?`
    ], rng);
    const { options, correctIndex } = buildNumericOptions(boxesNeeded, [-2, -1, 1, 2], 1, String, rng);
    return {
      id: `g3:remBox:${dividend}:${d}:${sc.slice(0, 12)}`,
      templateId: 'g3_div_rem_ceil',
      profile: 'lukas',
      grade: 3,
      subject: 'math',
      category: 'math_div_rem_3',
      topicLabel: 'Praktinė dalyba su liekana',
      inputType: 'number',
      prompt: sc,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(boxesNeeded),
      explanation: `${dividend} : ${d} = ${q} (liekana ${rem}). Kad tilptų ir likę ${rem}, reikia ${q} + 1 = ${boxesNeeded}.`
    };
  }

  // 5. math_compare_expr_3: sudėtingų reiškinių lyginimas
  function genCompareExpr(rng) {
    const pattern = randInt(0, 2, rng);
    let leftExpr, leftVal, rightExpr, rightVal;
    if (pattern === 0) {
      const a = randInt(4, 9, rng);
      const b = randInt(4, 9, rng);
      leftExpr = `${a} × ${b}`;
      leftVal = a * b;
      const delta = pick([-4, -2, 0, 2, 4], rng);
      rightVal = Math.max(10, leftVal + delta);
      const sub = randInt(5, 19, rng);
      rightExpr = `${rightVal + sub} − ${sub}`;
    } else if (pattern === 1) {
      const d = randInt(3, 9, rng);
      const q = randInt(4, 9, rng);
      leftExpr = `${d * q} : ${d}`;
      leftVal = q;
      const m1 = randInt(2, 5, rng);
      const m2 = randInt(2, 5, rng);
      rightVal = m1 * m2;
      rightExpr = `${m1} × ${m2}`;
    } else {
      const a = randInt(4, 9, rng);
      const b = randInt(4, 9, rng);
      leftExpr = `${a} × ${b}`;
      leftVal = a * b;
      const c = randInt(4, 9, rng);
      const d = randInt(4, 9, rng);
      rightExpr = `${c} × ${d}`;
      rightVal = c * d;
    }
    const sym = leftVal < rightVal ? '<' : leftVal === rightVal ? '=' : '>';
    return buildCompareTask({
      id: `g3:cmpE:${leftExpr}:${rightExpr}`,
      templateId: 'g3_compare_expr',
      grade: 3,
      profile: 'lukas',
      subject: 'math',
      category: 'math_compare_expr_3',
      topicLabel: 'Reiškinių lyginimas',
      leftExpr,
      leftVal,
      rightExpr,
      rightVal,
      explanation: `Kairėje ${leftExpr} = ${leftVal}, dešinėje ${rightExpr} = ${rightVal} → ${leftVal} ${sym} ${rightVal}.`
    });
  }

  // 6. math_mult_split_3: dviženklio daugyba/dalyba mintinai (14×4, 68:2)
  function genMultSplit(rng) {
    if (rng() < 0.55) {
      const a = randInt(12, 34, rng);
      const b = randInt(2, 5, rng);
      const ans = a * b;
      const tens = Math.floor(a / 10) * 10;
      const ones = a % 10;
      const { options, correctIndex } = buildNumericOptions(ans, [-10, -4, -2, 2, 4, 10], 10, String, rng);
      return {
        id: `g3:msMul:${a}x${b}`,
        templateId: 'g3_mult_split',
        profile: 'lukas',
        grade: 3,
        subject: 'math',
        category: 'math_mult_split_3',
        topicLabel: 'Daugyba mintinai',
        inputType: 'number',
        prompt: `Suskaičiuok išskaidydamas dviženklį skaičių:\n${a} × ${b} = ?`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(ans),
        explanation: `${tens} × ${b} = ${tens * b}, ${ones} × ${b} = ${ones * b}. Kartu: ${ans}.`
      };
    }

    const d = pick([2, 3, 4], rng);
    const tensDigit = randInt(1, d === 2 ? 4 : 3, rng);
    const onesDigit = randInt(1, d === 2 ? 4 : 3, rng);
    const ans = tensDigit * 10 + onesDigit;
    const dividend = ans * d;
    const { options, correctIndex } = buildNumericOptions(ans, [-10, -2, -1, 1, 2, 10], 10, String, rng);
    return {
      id: `g3:msDiv:${dividend}:${d}`,
      templateId: 'g3_div_split',
      profile: 'lukas',
      grade: 3,
      subject: 'math',
      category: 'math_mult_split_3',
      topicLabel: 'Dalyba mintinai',
      inputType: 'number',
      prompt: `Padalyk dviženklį skaičių mintinai:\n${dividend} : ${d} = ?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      explanation: `${tensDigit * 10 * d} : ${d} = ${tensDigit * 10}, ${onesDigit * d} : ${d} = ${onesDigit} → ${ans}.`
    };
  }

  // 7. math_rounding_3: apvalinimas iki dešimčių ir šimtų
  function genRounding(rng) {
    const toHundred = rng() < 0.5;
    if (toHundred) {
      let n = randInt(112, 888, rng);
      if (n % 100 === 50) n += 3;
      const ans = Math.round(n / 100) * 100;
      const { options, correctIndex } = buildNumericOptions(ans, [-200, -100, 100, 200], 100, String, rng);
      return {
        id: `g3:rnd100:${n}`,
        templateId: 'g3_round_100',
        profile: 'lukas',
        grade: 3,
        subject: 'math',
        category: 'math_rounding_3',
        topicLabel: 'Apvalinimas iki šimtų',
        inputType: 'number',
        prompt: `Suapvalink skaičių ${n} iki artimiausių ŠIMTŲ:`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(ans),
        explanation: `Skaičius ${n} yra arčiau ${ans}.`
      };
    }
    let n = randInt(24, 389, rng);
    if (n % 10 === 5) n += 2;
    const ans = Math.round(n / 10) * 10;
    const { options, correctIndex } = buildNumericOptions(ans, [-20, -10, 10, 20], 10, String, rng);
    return {
      id: `g3:rnd10:${n}`,
      templateId: 'g3_round_10',
      profile: 'lukas',
      grade: 3,
      subject: 'math',
      category: 'math_rounding_3',
      topicLabel: 'Apvalinimas iki dešimčių',
      inputType: 'number',
      prompt: `Suapvalink skaičių ${n} iki artimiausių DEŠIMČIŲ:`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      explanation: `Vienetų skaitmuo ${n % 10}, todėl apvalinant iki dešimčių gauname ${ans}.`
    };
  }

  // 8. math_sequence_3: kintančio žingsnio / daugybinės / sudėtinės sekos (tarpas gale ar viduryje)
  function genSequence(rng) {
    const mode = randInt(0, 2, rng);
    let seq, explanation, tag;
    if (mode === 0) {
      const a = randInt(2, 6, rng);
      const mul = rng() < 0.7 ? 2 : 3;
      seq = [a, a * mul, a * mul * mul, a * Math.pow(mul, 3)];
      if (mul === 2) seq.push(a * 16);
      tag = `mul${mul}:${a}`;
      explanation = `Kiekvienas skaičius padauginamas iš ${mul}.`;
    } else if (mode === 1) {
      const a = randInt(2, 15, rng);
      const base = pick([2, 3], rng);
      seq = [a, a + base, a + base * 2 + 1, a + base * 3 + 3, a + base * 4 + 6];
      tag = `grow:${a}:${base}`;
      explanation = `Pridedamas žingsnis vis didėja po +1.`;
    } else {
      const a = randInt(12, 25, rng);
      const up = randInt(6, 9, rng);
      const down = randInt(2, 4, rng);
      seq = [a, a + up, a + up - down, a + 2 * up - down, a + 2 * up - 2 * down];
      tag = `alt:${a}:${up}:${down}`;
      explanation = `Dėsnis kartojasi: +${up}, −${down}.`;
    }
    const missingIdx = rng() < 0.5 ? seq.length - 1 : randInt(1, seq.length - 2, rng);
    const ans = seq[missingIdx];
    const display = seq.map((v, i) => (i === missingIdx ? '[ ? ]' : String(v))).join(', ');
    const { options, correctIndex } = buildNumericOptions(ans, [-8, -4, -2, 2, 4, 8], 1, String, rng);
    return {
      id: `g3:seq:${tag}:m${missingIdx}`,
      templateId: 'g3_sequence',
      profile: 'lukas',
      grade: 3,
      subject: 'logic',
      category: 'math_sequence_3',
      topicLabel: 'Sudėtingos skaičių sekos',
      inputType: 'number',
      prompt: `Atrask sekos dėsnį ir įrašyk praleistą skaičių:\n${display}`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      explanation: `${explanation} Atsakymas: ${ans}.`
    };
  }

  // 9. math_pyramid_3: SVG 3 aukštų (6 langelių) skaičių piramidė
  function genPyramid(rng, difficulty) {
    const maxB = difficulty === 'hard' ? 24 : 16;
    const b1 = randInt(6, maxB, rng);
    const b2 = randInt(6, maxB, rng);
    const b3 = randInt(6, maxB, rng);
    const m1 = b1 + b2;
    const m2 = b2 + b3;
    const top = m1 + m2;
    const askMode = randInt(0, 2, rng);
    let rows, ans, explanation;
    if (askMode === 0) {
      rows = [['?'], [m1, m2], [b1, b2, b3]];
      ans = top;
      explanation = `${m1} + ${m2} = ${top}.`;
    } else if (askMode === 1) {
      rows = [[top], [m1, '?'], [b1, b2, b3]];
      ans = m2;
      explanation = `${top} − ${m1} = ${m2} (ir ${b2} + ${b3} = ${m2}).`;
    } else {
      rows = [[top], [m1, m2], [b1, '?', b3]];
      ans = b2;
      explanation = `${m1} − ${b1} = ${b2}.`;
    }
    const rowText = `[${rows[0].join(', ')}] / [${rows[1].join(', ')}] / [${rows[2].join(', ')}]`;
    const lead = pick([
      '3 aukštų skaičių piramidėje viršutinis langelis lygus dviejų apatinių sumai.',
      'Rask nežinomą skaičių 3 aukštų piramidėje (viršuje = dviejų po juo suma).',
      'Apskaičiuok trūkstamą skaičių piramidės schemoje:'
    ], rng);
    const { options, correctIndex } = buildNumericOptions(ans, [-6, -3, -1, 1, 3, 6], 2, String, rng);
    return {
      id: `g3:pyr:${b1}:${b2}:${b3}:m${askMode}`,
      templateId: 'g3_pyramid',
      profile: 'lukas',
      grade: 3,
      subject: 'math',
      category: 'math_pyramid_3',
      topicLabel: '3 aukštų skaičių piramidė (SVG)',
      inputType: 'number',
      prompt: `${lead}\nPiramidė (${rowText}) → kiek yra „?“?`,
      visualSpec: { type: 'pyramid', rows },
      options,
      correctIndex,
      correctValue: String(ans),
      explanation
    };
  }

  // 10. scales_multi_3: SVG svarstyklės (3 dėžės + extra = total -> 1 dėžė?)
  function genScalesMulti(rng) {
    const count = pick([2, 3, 4], rng);
    const itemWeight = randInt(4, 12, rng);
    const extra = randInt(2, 11, rng);
    const total = count * itemWeight + extra;
    const obj = pick([
      { icon: '📦', name: 'dėžės', gen: 'dėžė' },
      { icon: '🟦', name: 'kubai', gen: 'kubas' },
      { icon: '🎒', name: 'kuprinės', gen: 'kuprinė' }
    ], rng);
    const left = [...Array.from({ length: count }, () => obj.icon), extra];
    const { options, correctIndex } = buildNumericOptions(itemWeight, [-3, -2, -1, 1, 2, 3], 1, String, rng);
    return {
      id: `g3:scaleM:${count}x${itemWeight}+${extra}`,
      templateId: 'g3_scales_multi',
      profile: 'lukas',
      grade: 3,
      subject: 'math',
      category: 'scales_multi_3',
      topicLabel: 'Daugiaveiksmės svarstyklės (SVG)',
      inputType: 'number',
      prompt: `Svarstyklės pusiausvyroje: kairėje yra ${count} vienodos ${obj.name} ir ${extra} kg svarstis, o dešinėje – ${total} kg. Kiek kg sveria 1 ${obj.gen}?`,
      visualSpec: { type: 'scale', left, right: [total], unit: 'kg' },
      options,
      correctIndex,
      correctValue: String(itemWeight),
      explanation: `1) ${total} − ${extra} = ${count * itemWeight} kg. 2) ${count * itemWeight} : ${count} = ${itemWeight} kg.`
    };
  }

  // 11. time_clock_5m_3: SVG laikrodis kas 5 min. + 24 val. formatas
  function genClock5m(rng) {
    const h = randInt(1, 11, rng);
    const m = pick([5, 10, 15, 20, 25, 35, 40, 45, 50, 55], rng);
    const isAfternoon = rng() < 0.72;
    const ansH = isAfternoon ? h + 12 : h;
    const ans = `${String(ansH).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    const periodLabel = isAfternoon ? 'POPIETĖ / VAKARAS' : 'RYTAS';
    const name = pick(G3_NAMES, rng);
    const ev = pick(['traukinio išvykimo', 'krepšinio rungtynių', 'robotikos būrelio', 'kosminio filmo', 'plaukimo treniruotės', 'muzikos pamokos'], rng);
    const scene = isAfternoon
      ? `${name} prieš ${ev} žiūri į laikrodį (POPIETĖ / VAKARAS). Kelinta valanda 24 val. formatu?`
      : `${name} ryte ruošiasi į ${ev}. Kiek valandų rodo laikrodis 24 val. formatu?`;

    const fmt = (hh, mm) => `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    const wrongs = [
      fmt(isAfternoon ? h : h + 12, m),
      fmt(ansH + 1, m),
      fmt(ansH, (m + 10) % 60)
    ];
    return makeChoiceTask({
      id: `g3:clk24:${ans}:${periodLabel}`,
      templateId: 'g3_clock_5m',
      grade: 3,
      profile: 'lukas',
      subject: 'math',
      category: 'time_clock_5m_3',
      topicLabel: '24 val. laikrodis (SVG)',
      inputType: 'choice',
      prompt: scene,
      visualSpec: { type: 'clock', hours: h, minutes: m, periodLabel },
      correctStr: ans,
      wrongList: wrongs,
      explanation: isAfternoon
        ? `Popiet pridedame 12 val.: ${h} + 12 = ${ansH} → ${ans}.`
        : `Rytinis laikas prieš vidurdienį: ${ans}.`,
      rng
    });
  }

  // 12. time_elapsed_3: praėjęs laikas per valandos ribą (+, −, arba trukmė tarp dviejų laikų)
  function genTimeElapsed(rng) {
    const mode = randInt(0, 2, rng);
    const fmt = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
    const events = ['Filmas kine', 'Kosminė treniruotė', 'Krepšinio rungtynės', 'Programavimo būrelis', 'Traukinio kelionė'];
    const ev = pick(events, rng);

    if (mode === 0) {
      const startH = randInt(10, 19, rng);
      const startM = pick([25, 30, 35, 40, 45, 50], rng);
      const dur = pick([25, 35, 40, 45, 50, 55, 70], rng);
      const total = startH * 60 + startM + dur;
      const startStr = fmt(startH * 60 + startM);
      const ans = fmt(total);
      return makeChoiceTask({
        id: `g3:telF:${startStr}+${dur}:${ev}`,
        templateId: 'g3_time_forward',
        grade: 3,
        profile: 'lukas',
        subject: 'math',
        category: 'time_elapsed_3',
        topicLabel: 'Praėjęs laikas',
        inputType: 'choice',
        prompt: `${ev} prasidėjo ${startStr} ir truko ${dur} min. Kelintą valandą baigėsi?`,
        visualSpec: { type: 'clock', hours: startH > 12 ? startH - 12 : startH, minutes: startM, periodLabel: startH >= 12 ? 'POPIETĖ' : 'RYTAS' },
        correctStr: ans,
        wrongList: [fmt(total + 10), fmt(total - 10), fmt(total + 60)].filter((x) => x !== ans),
        explanation: `Prie ${startStr} pridėjus ${dur} min., gauname ${ans}.`,
        rng
      });
    }

    if (mode === 1) {
      const endH = randInt(12, 20, rng);
      const endM = pick([5, 10, 15, 20, 25], rng);
      const dur = pick([25, 30, 35, 40, 45], rng);
      const endTotal = endH * 60 + endM;
      const startTotal = endTotal - dur;
      const ans = fmt(startTotal);
      return makeChoiceTask({
        id: `g3:telB:${fmt(endTotal)}-${dur}:${ev}`,
        templateId: 'g3_time_backward',
        grade: 3,
        profile: 'lukas',
        subject: 'math',
        category: 'time_elapsed_3',
        topicLabel: 'Pradžios laikas',
        inputType: 'choice',
        prompt: `${ev} baigėsi ${fmt(endTotal)} ir truko ${dur} min. Kelintą valandą prasidėjo?`,
        visualSpec: null,
        correctStr: ans,
        wrongList: [fmt(startTotal + 10), fmt(startTotal - 10), fmt(startTotal - 60)].filter((x) => x !== ans),
        explanation: `Nuo ${fmt(endTotal)} atėmus ${dur} min. gauname ${ans}.`,
        rng
      });
    }

    const startH = randInt(11, 18, rng);
    const startM = pick([35, 40, 45, 50], rng);
    const dur = pick([35, 40, 45, 50, 55], rng);
    const startTotal = startH * 60 + startM;
    const endTotal = startTotal + dur;
    const { options, correctIndex } = buildNumericOptions(dur, [-15, -10, -5, 5, 10, 15], 15, String, rng);
    return {
      id: `g3:telD:${fmt(startTotal)}->${fmt(endTotal)}:${ev}`,
      templateId: 'g3_time_duration',
      profile: 'lukas',
      grade: 3,
      subject: 'math',
      category: 'time_elapsed_3',
      topicLabel: 'Laiko trukmė (min.)',
      inputType: 'number',
      prompt: `${ev} vyko nuo ${fmt(startTotal)} iki ${fmt(endTotal)}. Kiek MINUČIŲ truko?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(dur),
      explanation: `Iki ${startH + 1}:00 buvo ${60 - startM} min., plius dar ${endTotal % 60} min. = ${dur} min.`
    };
  }

  // 13. calendar_weeks_3: savaitės, mėnesių dienos ir datos
  function genCalendarWeeks(rng) {
    const mode = randInt(0, 2, rng);
    if (mode === 0) {
      const weeks = randInt(3, 8, rng);
      const extraDays = randInt(1, 6, rng);
      const ans = weeks * 7 + extraDays;
      const { options, correctIndex } = buildNumericOptions(ans, [-7, -2, -1, 1, 2, 7], 7, String, rng);
      return {
        id: `g3:calW:${weeks}:${extraDays}`,
        templateId: 'g3_cal_weeks_days',
        profile: 'lukas',
        grade: 3,
        subject: 'logic',
        category: 'calendar_weeks_3',
        topicLabel: 'Kalendorius ir savaitės',
        inputType: 'number',
        prompt: `Atostogos truko ${weeks} savaites ir dar ${extraDays} dien${extraDays === 1 ? 'ą' : 'as'}. Kiek tai IŠ VISO dienų?`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(ans),
        explanation: `${weeks} × 7 + ${extraDays} = ${ans} d.`
      };
    }
    if (mode === 1) {
      const startDay = randInt(2, 12, rng);
      const weeks = pick([2, 3], rng);
      const endDay = startDay + weeks * 7;
      const month = pick(['gegužės', 'liepos', 'rugpjūčio', 'spalio', 'gruodžio'], rng);
      const { options, correctIndex } = buildNumericOptions(endDay, [-7, -2, -1, 1, 2, 7], 5, String, rng);
      return {
        id: `g3:calDate:${month}:${startDay}:${weeks}`,
        templateId: 'g3_cal_date_shift',
        profile: 'lukas',
        grade: 3,
        subject: 'logic',
        category: 'calendar_weeks_3',
        topicLabel: 'Kalendoriaus skaičiavimai',
        inputType: 'number',
        prompt: `Stovykla prasidėjo ${month} ${startDay} dieną ir tęsėsi lygiai ${weeks} savaites (be papildomų dienų). Kurią ${month} dieną ji pasibaigs?`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(endDay),
        explanation: `${weeks} savaitės = ${weeks * 7} dienos. ${startDay} + ${weeks * 7} = ${endDay} d.`
      };
    }
    const months31 = ['Sausis', 'Kovas', 'Gegužė', 'Liepa', 'Rugpjūtis', 'Spalis', 'Gruodis'];
    const m30 = pick(['Balandis', 'Birželis', 'Rugsėjis', 'Lapkritis'], rng);
    const m31 = pick(months31, rng);
    const ans = 30 + 31;
    const { options, correctIndex } = buildNumericOptions(ans, [-2, -1, 1, 2, 3], 55, String, rng);
    return {
      id: `g3:calM:${m30}:${m31}`,
      templateId: 'g3_cal_month_days',
      profile: 'lukas',
      grade: 3,
      subject: 'logic',
      category: 'calendar_weeks_3',
      topicLabel: 'Mėnesių dienų skaičius',
      inputType: 'number',
      prompt: `Kiek dienų turi mėnesiai ${m30} ir ${m31} KARTU sudėjus?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      explanation: `${m30} turi 30 dienų, ${m31} – 31 dieną → 30 + 31 = 61 d.`
    };
  }

  // 14. geo_perimeter_3: SVG perimetras (stačiakampis, kvadratas, trikampis ARBA trūkstama kraštinė)
  function genPerimeter(rng) {
    const mode = randInt(0, 2, rng);
    if (mode === 0) {
      const w = randInt(5, 14, rng);
      const h = randInt(3, 10, rng);
      const p = 2 * (w + h);
      const { options, correctIndex } = buildNumericOptions(p, [-6, -2, 2, 4, 6], 6, String, rng);
      return {
        id: `g3:perimRect:${w}:${h}`,
        templateId: 'g3_perim_rect',
        profile: 'lukas',
        grade: 3,
        subject: 'math',
        category: 'geo_perimeter_3',
        topicLabel: 'Stačiakampio perimetras (SVG)',
        inputType: 'number',
        prompt: `Apskaičiuok stačiakampio perimetrą P (cm), kai ilgis ${w} cm, o plotis ${h} cm:`,
        visualSpec: { type: 'rectangle', widthVal: w, heightVal: h, unit: 'cm', ask: 'perimeter' },
        options,
        correctIndex,
        correctValue: String(p),
        explanation: `P = (${w} + ${h}) × 2 = ${p} cm.`
      };
    }
    if (mode === 1) {
      const w = randInt(5, 14, rng);
      const h = randInt(3, 10, rng);
      const p = 2 * (w + h);
      const { options, correctIndex } = buildNumericOptions(h, [-3, -2, -1, 1, 2, 3], 1, String, rng);
      return {
        id: `g3:perimMiss:${w}:${p}`,
        templateId: 'g3_perim_missing',
        profile: 'lukas',
        grade: 3,
        subject: 'math',
        category: 'geo_perimeter_3',
        topicLabel: 'Trūkstama kraštinė (SVG)',
        inputType: 'number',
        prompt: `Stačiakampio perimetras P = ${p} cm, o ilgis yra ${w} cm. Koks yra jo plotis (cm)?`,
        visualSpec: { type: 'rectangle', widthVal: w, heightVal: h, unit: 'cm', ask: 'missing_side' },
        options,
        correctIndex,
        correctValue: String(h),
        explanation: `Pusperimetris: ${p} : 2 = ${w + h}. Plotis: ${w + h} − ${w} = ${h} cm.`
      };
    }
    const a = randInt(5, 12, rng);
    const b = randInt(5, 12, rng);
    const c = randInt(5, a + b - 2, rng);
    const p = a + b + c;
    const { options, correctIndex } = buildNumericOptions(p, [-4, -2, -1, 1, 2, 4], 8, String, rng);
    return {
      id: `g3:perimTri:${a}:${b}:${c}`,
      templateId: 'g3_perim_triangle',
      profile: 'lukas',
      grade: 3,
      subject: 'math',
      category: 'geo_perimeter_3',
      topicLabel: 'Trikampio perimetras (SVG)',
      inputType: 'number',
      prompt: `Rask trikampio perimetrą (cm), jei jo kraštinės yra ${a} cm, ${b} cm ir ${c} cm:`,
      visualSpec: { type: 'polygon_geo', mode: 'triangle', sides: [a, b, c], unit: 'cm' },
      options,
      correctIndex,
      correctValue: String(p),
      explanation: `Trikampio perimetras: ${a} + ${b} + ${c} = ${p} cm.`
    };
  }

  // 15. geo_area_3: SVG plotas (stačiakampis, kvadratas, trūkstama kraštinė, L-formos figūra)
  function genArea(rng, difficulty) {
    const mode = randInt(0, difficulty === 'hard' ? 2 : 1, rng);
    if (mode === 0) {
      const w = randInt(4, 12, rng);
      const h = randInt(3, 9, rng);
      const area = w * h;
      const { options, correctIndex } = buildNumericOptions(area, [-6, -4, -2, 2, 4, 6], 6, String, rng);
      return {
        id: `g3:areaRect:${w}:${h}`,
        templateId: 'g3_area_rect',
        profile: 'lukas',
        grade: 3,
        subject: 'math',
        category: 'geo_area_3',
        topicLabel: 'Stačiakampio plotas (SVG)',
        inputType: 'number',
        prompt: `Apskaičiuok stačiakampio plotą S (cm²), kai jo kraštinės yra ${w} cm ir ${h} cm:`,
        visualSpec: { type: 'rectangle', widthVal: w, heightVal: h, unit: 'cm', ask: 'area' },
        options,
        correctIndex,
        correctValue: String(area),
        explanation: `S = ${w} × ${h} = ${area} cm².`
      };
    }
    if (mode === 1) {
      const w = randInt(5, 11, rng);
      const h = randInt(3, 9, rng);
      const area = w * h;
      const { options, correctIndex } = buildNumericOptions(h, [-3, -2, -1, 1, 2, 3], 1, String, rng);
      return {
        id: `g3:areaMiss:${w}:${area}`,
        templateId: 'g3_area_missing_side',
        profile: 'lukas',
        grade: 3,
        subject: 'math',
        category: 'geo_area_3',
        topicLabel: 'Kraštinė iš ploto (SVG)',
        inputType: 'number',
        prompt: `Stačiakampio plotas yra ${area} cm², o viena kraštinė lygi ${w} cm. Kiek cm yra kita kraštinė?`,
        visualSpec: { type: 'rectangle', widthVal: w, heightVal: h, unit: 'cm', ask: 'missing_side' },
        options,
        correctIndex,
        correctValue: String(h),
        explanation: `${area} : ${w} = ${h} cm.`
      };
    }
    // L-formos figūra (du stačiakampiai): w1*h1 + w2*h2
    const w1 = randInt(5, 9, rng);
    const h1 = randInt(3, 5, rng);
    const w2 = randInt(3, 5, rng);
    const h2 = randInt(3, 5, rng);
    const area = w1 * h1 + w2 * h2;
    const { options, correctIndex } = buildNumericOptions(area, [-6, -3, -2, 2, 3, 6], 10, String, rng);
    return {
      id: `g3:areaL:${w1}x${h1}+${w2}x${h2}`,
      templateId: 'g3_area_l_shape',
      profile: 'lukas',
      grade: 3,
      subject: 'math',
      category: 'geo_area_3',
      topicLabel: 'Sudėtinės L figūros plotas (SVG)',
      inputType: 'number',
      prompt: `L formos figūra padalyta į du stačiakampius (${w1}×${h1} cm ir ${w2}×${h2} cm). Koks VISAS jos plotas (cm²)?`,
      visualSpec: { type: 'polygon_geo', mode: 'l_shape', w1, h1, w2, h2, unit: 'cm' },
      options,
      correctIndex,
      correctValue: String(area),
      explanation: `1) ${w1} × ${h1} = ${w1 * h1} cm². 2) ${w2} × ${h2} = ${w2 * h2} cm². Kartu: ${area} cm².`
    };
  }

  // 16. geo_angles_sym_3: SVG kampai (statusis, smailusis, bukasis) ir simetrijos ašys
  function genAnglesSymmetry(rng) {
    if (rng() < 0.58) {
      const kind = pick(['right', 'acute', 'obtuse'], rng);
      const deg = kind === 'right' ? 90 : kind === 'acute' ? randInt(25, 75, rng) : randInt(105, 155, rng);
      const vertex = pick(['ABC', 'KLM', 'OPR', 'MNK', 'XYZ', 'DEF'], rng);
      const ans =
        kind === 'right'
          ? 'Statusis kampas (90°)'
          : kind === 'acute'
            ? 'Smailusis kampas (< 90°)'
            : 'Bukasis kampas (> 90°)';
      return makeChoiceTask({
        id: `g3:ang:${kind}:${deg}:${vertex}`,
        templateId: 'g3_angle_type',
        grade: 3,
        profile: 'lukas',
        subject: 'math',
        category: 'geo_angles_sym_3',
        topicLabel: 'Kampų rūšys (SVG)',
        inputType: 'choice',
        prompt: `Kampo ∠${vertex} matas yra ${deg}°. Koks tai kampas?`,
        visualSpec: { type: 'polygon_geo', mode: 'angle', degrees: deg, label: vertex },
        correctStr: ans,
        wrongList: [
          'Statusis kampas (90°)',
          'Smailusis kampas (< 90°)',
          'Bukasis kampas (> 90°)',
          'Ištiestinis kampas (180°)'
        ].filter((x) => x !== ans),
        explanation:
          kind === 'right'
            ? '90° kampas yra lygus statmenam kampui – tai statusis kampas.'
            : kind === 'acute'
              ? `${deg}° < 90°, todėl tai smailusis kampas.`
              : `${deg}° > 90°, todėl tai bukasis kampas.`,
        rng
      });
    }

    const symShapes = [
      { key: 'square', name: 'kvadratas', axes: 4 },
      { key: 'rectangle', name: 'stačiakampis (nelygiomis kraštinėmis)', axes: 2 },
      { key: 'equilateral_triangle', name: 'lygiakraštis trikampis', axes: 3 },
      { key: 'isosceles_triangle', name: 'lygiašonis trikampis', axes: 1 },
      { key: 'pentagon', name: 'taisyklingasis penkiakampis', axes: 5 },
      { key: 'hexagon', name: 'taisyklingasis šešiakampis', axes: 6 }
    ];
    const sh = pick(symShapes, rng);
    const sideCm = randInt(4, 12, rng);
    const { options, correctIndex } = buildNumericOptions(sh.axes, [-2, -1, 1, 2, 3], 1, String, rng);
    return {
      id: `g3:sym:${sh.key}:${sideCm}`,
      templateId: 'g3_symmetry',
      profile: 'lukas',
      grade: 3,
      subject: 'math',
      category: 'geo_angles_sym_3',
      topicLabel: 'Simetrijos ašys (SVG)',
      inputType: 'number',
      prompt: `Pavaizduotas ${sh.name} (kraštinė ${sideCm} cm). Kiek SIMETRIJOS AŠIŲ turi ši figūra?`,
      visualSpec: { type: 'polygon_geo', mode: 'symmetry', shape: sh.key },
      options,
      correctIndex,
      correctValue: String(sh.axes),
      explanation: `${sh.name.charAt(0).toUpperCase() + sh.name.slice(1)} turi lygiai ${sh.axes} simetrijos ašis.`
    };
  }

  // 17. math_units_3: m↔cm, km↔m, kg↔g, val.↔min.
  function genUnits(rng) {
    const mode = randInt(0, 3, rng);
    if (mode === 0) {
      const km = randInt(1, 7, rng);
      const m = pick([150, 250, 350, 400, 500, 750], rng);
      const ans = km * 1000 + m;
      const { options, correctIndex } = buildNumericOptions(ans, [-500, -100, -50, 50, 100, 500], 500, String, rng);
      return {
        id: `g3:u:km:${km}:${m}`,
        templateId: 'g3_units_km',
        profile: 'lukas',
        grade: 3,
        subject: 'math',
        category: 'math_units_3',
        topicLabel: 'Matavimo vienetai (km → m)',
        inputType: 'number',
        prompt: `Paversk metrais:\n${km} km ${m} m = ? m`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(ans),
        explanation: `1 km = 1000 m → ${km} × 1000 + ${m} = ${ans} m.`
      };
    }
    if (mode === 1) {
      const m = randInt(2, 9, rng);
      const cm = pick([15, 25, 35, 45, 60, 80], rng);
      const ans = m * 100 + cm;
      const { options, correctIndex } = buildNumericOptions(ans, [-100, -20, -10, 10, 20, 100], 50, String, rng);
      return {
        id: `g3:u:cm:${m}:${cm}`,
        templateId: 'g3_units_cm',
        profile: 'lukas',
        grade: 3,
        subject: 'math',
        category: 'math_units_3',
        topicLabel: 'Matavimo vienetai (m → cm)',
        inputType: 'number',
        prompt: `Paversk centimetrais:\n${m} m ${cm} cm = ? cm`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(ans),
        explanation: `1 m = 100 cm → ${m} × 100 + ${cm} = ${ans} cm.`
      };
    }
    if (mode === 2) {
      const kg = randInt(2, 6, rng);
      const g = pick([150, 250, 300, 450, 600, 850], rng);
      const ans = kg * 1000 + g;
      const { options, correctIndex } = buildNumericOptions(ans, [-500, -100, 100, 500], 500, String, rng);
      return {
        id: `g3:u:kg:${kg}:${g}`,
        templateId: 'g3_units_kg',
        profile: 'lukas',
        grade: 3,
        subject: 'math',
        category: 'math_units_3',
        topicLabel: 'Masės vienetai (kg → g)',
        inputType: 'number',
        prompt: `Paversk gramais:\n${kg} kg ${g} g = ? g`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(ans),
        explanation: `1 kg = 1000 g → ${kg} × 1000 + ${g} = ${ans} g.`
      };
    }
    const h = randInt(2, 5, rng);
    const extra = pick([10, 15, 20, 30, 45], rng);
    const ans = h * 60 + extra;
    const { options, correctIndex } = buildNumericOptions(ans, [-60, -15, -10, 10, 15, 60], 60, String, rng);
    return {
      id: `g3:u:min:${h}:${extra}`,
      templateId: 'g3_units_min',
      profile: 'lukas',
      grade: 3,
      subject: 'math',
      category: 'math_units_3',
      topicLabel: 'Laiko vienetai (val. → min.)',
      inputType: 'number',
      prompt: `Paversk minutėmis:\n${h} val. ${extra} min. = ? min.`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      explanation: `1 val. = 60 min. → ${h} × 60 + ${extra} = ${ans} min.`
    };
  }

  // 18. math_fractions_3: SVG trupmenos ARBA 1/k iš skaičiaus N
  function genFractions(rng) {
    if (rng() < 0.5) {
      const den = pick([3, 4, 5, 6, 8], rng);
      const num = randInt(1, den - 1, rng);
      const askShaded = rng() < 0.65;
      const ansNum = askShaded ? num : den - num;
      const ans = `${ansNum}/${den}`;
      const wrongs = [`${den - ansNum}/${den}`, `${ansNum}/${den + 1}`, `1/${den + 2}`].filter((x) => x !== ans);
      return makeChoiceTask({
        id: `g3:frac:${num}:${den}:${askShaded ? 's' : 'u'}`,
        templateId: 'g3_fractions_vis',
        grade: 3,
        profile: 'lukas',
        subject: 'math',
        category: 'math_fractions_3',
        topicLabel: 'Trupmenos (SVG)',
        inputType: 'choice',
        prompt: askShaded
          ? 'Kuri visos figūros dalis yra NUSPALVINTA?'
          : 'Kuri visos figūros dalis liko NENUSPALVINTA?',
        visualSpec: { type: 'fraction', numerator: num, denominator: den, shape: rng() < 0.5 ? 'circle' : 'bar' },
        correctStr: ans,
        wrongList: [...wrongs, `${ansNum}/${den + 3}`],
        explanation: `Iš ${den} lygių dalių pažymėta ${ansNum} → ${ans}.`,
        rng
      });
    }

    const den = pick([3, 4, 5, 6, 8], rng);
    const ans = randInt(4, 15, rng);
    const total = den * ans;
    const sc = pick([
      `Rask 1/${den} skaičiaus ${total}:`,
      `Kiek yra 1/${den} nuo ${total} €?`,
      `Knygoje yra ${total} psl. Perskaitė 1/${den} knygos. Kiek puslapių perskaitė?`,
      `Krepšyje buvo ${total} riešutai. Voverė suvalgė 1/${den} visų riešutų. Kiek ji suvalgė?`
    ], rng);
    const { options, correctIndex } = buildNumericOptions(ans, [-4, -2, -1, 1, 2, 4], 2, String, rng);
    return {
      id: `g3:fracNum:${den}:${total}`,
      templateId: 'g3_fraction_of_num',
      profile: 'lukas',
      grade: 3,
      subject: 'math',
      category: 'math_fractions_3',
      topicLabel: 'Skaičiaus dalis (1/k)',
      inputType: 'number',
      prompt: sc,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      explanation: `Norėdami rasti 1/${den} skaičiaus ${total}, dalijame iš ${den}: ${total} : ${den} = ${ans}.`
    };
  }

  // 19. math_bar_chart_3: SVG stulpelinė diagrama (suma, max-min, palyginimas)
  function genBarChart(rng) {
    const themes = [
      { title: 'Perskaityti puslapiai', labels: ['Pr', 'An', 'Tr', 'Kt'] },
      { title: 'Žaidimo taškai', labels: ['I lyg.', 'II lyg.', 'III lyg.', 'IV lyg.'] },
      { title: 'Surinkti obuoliai (kg)', labels: ['Aistė', 'Lukas', 'Linas', 'Matas'] },
      { title: 'Parduotos knygos', labels: ['Saus.', 'Vas.', 'Kov.', 'Bal.'] }
    ];
    const th = pick(themes, rng);
    const vals = [randInt(10, 38, rng), randInt(12, 42, rng), randInt(14, 44, rng), randInt(11, 36, rng)];
    // Užtikrinam unikalias max/min reikšmes
    vals[1] += 2;
    vals[2] += 4;
    const colors = ['#38bdf8', '#34d399', '#fbbf24', '#a78bfa'];
    const bars = th.labels.map((label, i) => ({ label, value: vals[i], color: colors[i] }));

    const askType = randInt(0, 2, rng);
    if (askType === 0) {
      const sum = vals.reduce((a, b) => a + b, 0);
      const { options, correctIndex } = buildNumericOptions(sum, [-10, -4, -2, 2, 4, 10], 20, String, rng);
      return {
        id: `g3:barSum:${vals.join(',')}`,
        templateId: 'g3_bar_sum',
        profile: 'lukas',
        grade: 3,
        subject: 'math',
        category: 'math_bar_chart_3',
        topicLabel: 'Diagramos suma (SVG)',
        inputType: 'number',
        prompt: `Diagramoje „${th.title}“ suskaičiuok VISŲ 4 stulpelių sumą:`,
        visualSpec: { type: 'bar_chart', title: th.title, bars },
        options,
        correctIndex,
        correctValue: String(sum),
        explanation: `${vals.join(' + ')} = ${sum}.`
      };
    }

    if (askType === 1) {
      const maxV = Math.max(...vals);
      const minV = Math.min(...vals);
      const diff = maxV - minV;
      const { options, correctIndex } = buildNumericOptions(diff, [-5, -3, -1, 1, 3, 5], 1, String, rng);
      return {
        id: `g3:barDiff:${vals.join(',')}`,
        templateId: 'g3_bar_max_min_diff',
        profile: 'lukas',
        grade: 3,
        subject: 'math',
        category: 'math_bar_chart_3',
        topicLabel: 'Diagramos analizė (SVG)',
        inputType: 'number',
        prompt: `Diagramoje „${th.title}“ rask skirtumą tarp DIDŽIAUSIO ir MAŽIAUSIO stulpelio:`,
        visualSpec: { type: 'bar_chart', title: th.title, bars },
        options,
        correctIndex,
        correctValue: String(diff),
        explanation: `Didžiausias ${maxV}, mažiausias ${minV} → ${maxV} − ${minV} = ${diff}.`
      };
    }

    const i1 = 0;
    const i2 = 2;
    const subSum = vals[i1] + vals[i2];
    const { options, correctIndex } = buildNumericOptions(subSum, [-6, -3, -1, 1, 3, 6], 10, String, rng);
    return {
      id: `g3:barPair:${vals.join(',')}`,
      templateId: 'g3_bar_pair_sum',
      profile: 'lukas',
      grade: 3,
      subject: 'math',
      category: 'math_bar_chart_3',
      topicLabel: 'Diagramos analizė (SVG)',
      inputType: 'number',
      prompt: `Diagramoje „${th.title}“ kiek iš viso sudaro „${th.labels[i1]}“ ir „${th.labels[i2]}“ kartu?`,
      visualSpec: { type: 'bar_chart', title: th.title, bars },
      options,
      correctIndex,
      correctValue: String(subSum),
      explanation: `${vals[i1]} + ${vals[i2]} = ${subSum}.`
    };
  }

  // 20. word_eco_3: 2–3 veiksmų parduotuvės uždaviniai su grąža / taupymas
  function genWordEco(rng, difficulty) {
    const count = randInt(2, 5, rng);
    const unitPrice = randInt(3, 8, rng);
    const extraPrice = randInt(2, 9, rng);
    const total = count * unitPrice + extraPrice;
    const paidOptions = [30, 40, 50, 100].filter((p) => p > total + 1);
    const askChange = paidOptions.length > 0 && (difficulty === 'hard' || rng() < 0.6);
    const sc = pick([
      { item: 'bilietus', extra: 'spragėsius' },
      { item: 'sąsiuvinius', extra: 'rašiklį' },
      { item: 'ledus', extra: 'limonadą' },
      { item: 'knygeles', extra: 'lipdukus' },
      { item: 'picas', extra: 'sultis' }
    ], rng);
    const name = pick(G3_NAMES, rng);

    if (askChange) {
      const paid = pick(paidOptions, rng);
      const change = paid - total;
      const { options, correctIndex } = buildNumericOptions(change, [-5, -2, -1, 1, 2, 5], 1, String, rng);
      return {
        id: `g3:ecoChg:${name}:${count}x${unitPrice}+${extraPrice}:${paid}`,
        templateId: 'g3_word_eco_change',
        profile: 'lukas',
        grade: 3,
        subject: 'economics',
        category: 'word_eco_3',
        topicLabel: '2–3 veiksmų ekonomika',
        inputType: 'number',
        prompt: `${name} pirko ${count} ${sc.item} po ${unitPrice} € ir ${sc.extra} už ${extraPrice} €. Sumokėjo ${paid} € banknotu. Kiek eurų grąžos gaus?`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(change),
        explanation: `1) ${count} × ${unitPrice} + ${extraPrice} = ${total} €. 2) Grąža: ${paid} − ${total} = ${change} €.`
      };
    }

    const { options, correctIndex } = buildNumericOptions(total, [-5, -3, -1, 1, 3, 5], 5, String, rng);
    return {
      id: `g3:ecoTot:${name}:${count}x${unitPrice}+${extraPrice}`,
      templateId: 'g3_word_eco_total',
      profile: 'lukas',
      grade: 3,
      subject: 'economics',
      category: 'word_eco_3',
      topicLabel: 'Pirkinių krepšelis',
      inputType: 'number',
      prompt: `${name} pirko ${count} ${sc.item} po ${unitPrice} € ir ${sc.extra} už ${extraPrice} €. Kiek eurų sumokėjo iš viso?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(total),
      explanation: `1) ${count} × ${unitPrice} = ${count * unitPrice}. 2) ${count * unitPrice} + ${extraPrice} = ${total} €.`
    };
  }

  // 21. eco_unit_price_3: kas pigiau už 1 vnt.? / kiek kainuos M vnt.?
  function genEcoUnitPrice(rng) {
    if (rng() < 0.52) {
      const unitBulk = pick([2, 3, 4], rng);
      const packQty = pick([3, 4, 5, 6], rng);
      const packPrice = unitBulk * packQty;
      const singlePrice = unitBulk + randInt(1, 3, rng);
      const item = pick(['sultys', 'jogurtai', 'bandelės', 'sąsiuviniai', 'knygelės'], rng);
      return makeChoiceTask({
        id: `g3:unitP:${item}:${packQty}:${packPrice}:${singlePrice}`,
        templateId: 'g3_eco_unit_compare',
        grade: 3,
        profile: 'lukas',
        subject: 'economics',
        category: 'eco_unit_price_3',
        topicLabel: 'Vieneto kainos palyginimas (SVG)',
        inputType: 'choice',
        prompt: `Pakuotėje yra ${packQty} ${item} už ${packPrice} €, o po vieną – 1 vnt. kainuoja ${singlePrice} €. Kuris pasirinkimas PIGESNIS už 1 vienetą?`,
        visualSpec: {
          type: 'price_compare',
          left: { title: `${packQty} vnt. pakuotė`, sub: `Iš viso ${packPrice} €`, priceText: `${packPrice} €` },
          right: { title: '1 vnt. atskirai', sub: 'Vieno kaina', priceText: `${singlePrice} €` }
        },
        correctStr: `${packQty} vnt. pakuotė (${unitBulk} €/vnt.)`,
        wrongList: [
          `1 vnt. atskirai (${singlePrice} €/vnt.)`,
          'Abiejų 1 vnt. kaina vienoda',
          `Pakuotė kainuoja ${singlePrice + 2} €/vnt.`
        ],
        explanation: `Pakuotėje 1 vnt. kainuoja ${packPrice} : ${packQty} = ${unitBulk} €, o tai pigiau nei ${singlePrice} €.`,
        rng
      });
    }

    const q1 = randInt(2, 5, rng);
    const unit = randInt(3, 8, rng);
    const total1 = q1 * unit;
    const q2 = randInt(4, 9, rng);
    const ans = q2 * unit;
    const item = pick(['bilietai', 'knygos', 'picų dėžutės', 'konstruktoriai', 'sulčių buteliai'], rng);
    const { options, correctIndex } = buildNumericOptions(ans, [-6, -3, -2, 2, 3, 6], 4, String, rng);
    return {
      id: `g3:unitM:${item}:${q1}:${total1}:${q2}`,
      templateId: 'g3_eco_unit_scale',
      profile: 'lukas',
      grade: 3,
      subject: 'economics',
      category: 'eco_unit_price_3',
      topicLabel: 'Vieneto kaina',
      inputType: 'number',
      prompt: `Jeigu ${q1} vienodi ${item} kainuoja ${total1} €, tai kiek eurų kainuos ${q2} tokie pat ${item}?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      explanation: `1) Vienas kainuoja ${total1} : ${q1} = ${unit} €. 2) ${q2} kainuos ${q2} × ${unit} = ${ans} €.`
    };
  }

  // 22. word_speed_dist_3: kelias, greitis, laikas
  function genSpeedDistance(rng) {
    const mode = randInt(0, 2, rng);
    const vehicles = [
      { name: 'Dviratininkas', vMin: 12, vMax: 20 },
      { name: 'Greitasis traukinys', vMin: 60, vMax: 95 },
      { name: 'Automobilis', vMin: 50, vMax: 90 },
      { name: 'Pėsčiasis', vMin: 4, vMax: 6 },
      { name: 'Kateris', vMin: 20, vMax: 40 }
    ];
    const vh = pick(vehicles, rng);
    const speed = randInt(vh.vMin, vh.vMax, rng);
    const hours = randInt(2, 6, rng);
    const dist = speed * hours;

    if (mode === 0) {
      const { options, correctIndex } = buildNumericOptions(dist, [-20, -10, 10, 20], 4, String, rng);
      return {
        id: `g3:spdD:${vh.name}:${speed}:${hours}`,
        templateId: 'g3_find_distance',
        profile: 'lukas',
        grade: 3,
        subject: 'math',
        category: 'word_speed_dist_3',
        topicLabel: 'Kelias, greitis ir laikas',
        inputType: 'number',
        prompt: `${vh.name} juda ${speed} km/val. greičiu. Kokį atstumą (km) jis nuvažiuos per ${hours} val.?`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(dist),
        explanation: `Atstumas s = greitis × laikas = ${speed} × ${hours} = ${dist} km.`
      };
    }
    if (mode === 1) {
      const { options, correctIndex } = buildNumericOptions(speed, [-10, -5, -2, 2, 5, 10], 2, String, rng);
      return {
        id: `g3:spdV:${vh.name}:${dist}:${hours}`,
        templateId: 'g3_find_speed',
        profile: 'lukas',
        grade: 3,
        subject: 'math',
        category: 'word_speed_dist_3',
        topicLabel: 'Greičio skaičiavimas',
        inputType: 'number',
        prompt: `${vh.name} per ${hours} val. įveikė ${dist} km. Kokiu greičiu (km/val.) jis keliavo?`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(speed),
        explanation: `Greitis v = atstumas : laikas = ${dist} : ${hours} = ${speed} km/val.`
      };
    }
    const { options, correctIndex } = buildNumericOptions(hours, [-2, -1, 1, 2, 3], 1, String, rng);
    return {
      id: `g3:spdT:${vh.name}:${dist}:${speed}`,
      templateId: 'g3_find_time',
      profile: 'lukas',
      grade: 3,
      subject: 'math',
      category: 'word_speed_dist_3',
      topicLabel: 'Kelionės laikas',
      inputType: 'number',
      prompt: `${vh.name} turi įveikti ${dist} km kelią ${speed} km/val. greičiu. Per kiek valandų jis pasieks tikslą?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(hours),
      explanation: `Laikas t = atstumas : greitis = ${dist} : ${speed} = ${hours} val.`
    };
  }

  // 23. logic_compass_seq_3: SVG kompasas ir judėjimas pasaulio šalių kryptimis
  function genLogicCompass(rng) {
    const dirs = ['Š', 'R', 'P', 'V'];
    const labels = { Š: 'Šiaurė (Š)', R: 'Rytai (R)', P: 'Pietūs (P)', V: 'Vakarai (V)' };
    const accNames = { Š: 'Šiaurę (Š)', R: 'Rytus (R)', P: 'Pietus (P)', V: 'Vakarus (V)' };
    const travelers = ['Turistas', 'Kapitonas', 'Skautas', 'Dronas', 'Laivas', 'Robotas', 'Keliautojas'];
    const actor = pick(travelers, rng);

    if (rng() < 0.65) {
      const startIdx = randInt(0, 3, rng);
      const cw = rng() < 0.5;
      const deg = pick([90, 180, 270], rng);
      const steps = deg / 90;
      const endIdx = cw ? (startIdx + steps) % 4 : (startIdx - steps + 4) % 4;
      const start = dirs[startIdx];
      const ans = labels[dirs[endIdx]];
      return makeChoiceTask({
        id: `g3:comp:${actor}:${start}:${cw ? 'cw' : 'ccw'}:${deg}`,
        templateId: 'g3_compass_turn',
        grade: 3,
        profile: 'lukas',
        subject: 'logic',
        category: 'logic_compass_seq_3',
        topicLabel: 'Kompasas ir kryptys (SVG)',
        inputType: 'choice',
        prompt: `${actor} žiūri į ${accNames[start]}. Į kurią pasaulio šalį jis žiūrės pasisukęs ${deg}° ${cw ? 'pagal laikrodžio rodyklę (į dešinę)' : 'prieš laikrodžio rodyklę (į kairę)'}?`,
        visualSpec: { type: 'compass', startDir: start },
        correctStr: ans,
        wrongList: Object.values(labels).filter((x) => x !== ans),
        explanation: `Pagal laikrodį: Š → R → P → V. Pasukus ${deg}° → ${ans}.`,
        rng
      });
    }

    // Dvigubas žingsnis pagal kompasą (pvz. +90° pagal laikrodį, tada +180°)
    const sIdx = randInt(0, 3, rng);
    const turn1 = pick([-1, 1], rng);
    const turn2 = pick([-1, 1, 2], rng);
    const endIdx = (((sIdx + turn1 + turn2) % 4) + 4) % 4;
    const ans = labels[dirs[endIdx]];
    const dDesc = (t) =>
      t === 2 ? '180° (apsisuka priešingai)' : t === 1 ? '90° į dešinę' : '90° į kairę';
    return makeChoiceTask({
      id: `g3:comp2:${actor}:${dirs[sIdx]}:${turn1}:${turn2}`,
      templateId: 'g3_compass_2step',
      grade: 3,
      profile: 'lukas',
      subject: 'logic',
      category: 'logic_compass_seq_3',
      topicLabel: '2 posūkiai pagal kompasą (SVG)',
      inputType: 'choice',
      prompt: `${actor} stovi atsisukęs į ${accNames[dirs[sIdx]]}. Pirmiausia pasisuka ${dDesc(turn1)}, o tada dar ${dDesc(turn2)}. Kur žiūri dabar?`,
      visualSpec: { type: 'compass', startDir: dirs[sIdx] },
      correctStr: ans,
      wrongList: Object.values(labels).filter((x) => x !== ans),
      explanation: `Atlikus abu posūkius kryptis bus: ${ans}.`,
      rng
    });
  }

  // 24. lt_lang_3: nosinės, priebalsių supanašėjimas, kalbos dalys, sinonimai, antonimai
  function genLithuanian(rng, forcedType = null) {
    const roll = rng();
    const mode =
      forcedType || (roll < 0.45 ? 'letter' : roll < 0.65 ? 'pos' : roll < 0.85 ? 'synonym' : 'antonym');
    if (mode === 'letter') {
      const w = pick(G3_WORDS_LETTER, rng);
      return buildLetterTask({
        id: `g3:lt:let:${w.full}`,
        templateId: 'g3_lt_letter',
        grade: 3,
        profile: 'lukas',
        category: 'lt_lang_3',
        topicLabel: 'Lietuvių k.: rašyba',
        maskedWord: w.masked,
        missingLetter: w.miss,
        distractors: w.dist,
        fullWord: w.full,
        explanation: w.exp,
        rng
      });
    }
    if (mode === 'pos') {
      const p = pick(G3_PARTS_OF_SPEECH, rng);
      return makeChoiceTask({
        id: `g3:lt:pos:${p.word}`,
        templateId: 'g3_lt_pos',
        grade: 3,
        profile: 'lukas',
        subject: 'lithuanian',
        category: 'lt_lang_3',
        topicLabel: 'Kalbos dalys',
        inputType: 'choice',
        prompt: `Kokia kalbos dalis yra žodis „${p.word}“?`,
        correctStr: p.pos,
        wrongList: [
          'Daiktavardis (kas?)',
          'Veiksmažodis (ką veikia?)',
          'Būdvardis (koks?)',
          'Skaitvardis (kiek?)'
        ].filter((x) => x !== p.pos),
        explanation: p.exp,
        rng
      });
    }
    if (mode === 'synonym') {
      const s = pick(G3_SYNONYMS, rng);
      return makeChoiceTask({
        id: `g3:lt:syn:${s.w}`,
        templateId: 'g3_lt_synonym',
        grade: 3,
        profile: 'lukas',
        subject: 'lithuanian',
        category: 'lt_lang_3',
        topicLabel: 'Sinonimai',
        inputType: 'choice',
        prompt: `Parink artimiausią reikšme žodį (sinonimą) žodžiui „${s.w}“:`,
        correctStr: s.ans,
        wrongList: s.wrong,
        explanation: s.exp,
        rng
      });
    }
    const a = pick(G3_ANTONYMS, rng);
    return makeChoiceTask({
      id: `g3:lt:ant:${a.w}`,
      templateId: 'g3_lt_antonym',
      grade: 3,
      profile: 'lukas',
      subject: 'lithuanian',
      category: 'lt_lang_3',
      topicLabel: 'Antonimai (priešingos reikšmės)',
      inputType: 'choice',
      prompt: `Parink priešingą žodį (antonimą) žodžiui „${a.w}“:`,
      correctStr: a.ans,
      wrongList: a.wrong,
      explanation: a.exp,
      rng
    });
  }

  // 25. science_geo_3
  function genScience(rng, forcedMode = null) {
    const useTF = forcedMode === 'truefalse' || (forcedMode === null && rng() < 0.42);
    if (useTF) {
      const item = pick(G3_TRUEFALSE, rng);
      return buildTrueFalseTask({
        id: `g3:tf:${item.s.slice(0, 22)}`,
        templateId: 'g3_tf',
        grade: 3,
        profile: 'lukas',
        subject: item.sub,
        category: 'science_geo_3',
        topicLabel: item.sub === 'economics' ? 'Ekonomika (Tiesa/Melas)' : 'Gamta ir pasaulis',
        statement: item.s,
        isTrue: item.t,
        explanation: item.e
      });
    }
    const item = pick(G3_SCIENCE_CHOICE, rng);
    return makeChoiceTask({
      id: `g3:sci:${item.ans}:${item.topic}`,
      templateId: 'g3_sci_choice',
      grade: 3,
      profile: 'lukas',
      subject: 'science',
      category: 'science_geo_3',
      topicLabel: item.topic,
      inputType: 'choice',
      prompt: item.q,
      correctStr: item.ans,
      wrongList: item.wrong,
      explanation: item.e,
      rng
    });
  }

  const ltBankCount =
    G3_WORDS_LETTER.length + G3_PARTS_OF_SPEECH.length + G3_SYNONYMS.length + G3_ANTONYMS.length;
  const sciBankCount = G3_SCIENCE_CHOICE.length + G3_TRUEFALSE.length;

  return Object.freeze([
    { id: 'math_order_3', grade: 3, subject: 'math', domain: 'math', label: 'Veiksmų tvarka (2–3 v.)', desc: 'Daugyba/dalyba prieš +/- ir skliaustai (7 × 6 − 14).', kind: 'procedural', estimatedCount: 2000, approxLabel: 'Procedūrinė ~2 000+ derinių', inputTypes: ['number'], weightStandard: 1.5, weightHard: 4.5, fn: (r, d) => genOrderOps(r, d) },
    { id: 'math_missing_3', grade: 3, subject: 'math', domain: 'math', label: 'Sudėtinės lygtys', desc: 'a × [?] + b = c, a : [?] = b, ([?] + a) × b = c.', kind: 'procedural', estimatedCount: 1000, approxLabel: 'Procedūrinė ~1 000+ derinių', inputTypes: ['number'], weightStandard: 1.3, weightHard: 3.8, fn: (r, d) => genMissingEq(r, d) },
    { id: 'math_3digit_3', grade: 3, subject: 'math', domain: 'math', label: 'Triženkliai su perėjimu', desc: 'Triženklių sudėtis ir atimtis su perėjimu/pasiskolinimu.', kind: 'procedural', estimatedCount: 5000, approxLabel: 'Procedūrinė ~5 000+ derinių', inputTypes: ['number'], weightStandard: 1.2, weightHard: 2.0, fn: (r, d) => gen3Digit(r, d) },
    { id: 'math_div_rem_3', grade: 3, subject: 'math', domain: 'math', label: 'Dalyba su liekana', desc: 'Tiesioginė liekana ir praktinės užduotys (kiek dėžių/valčių).', kind: 'procedural', estimatedCount: 600, approxLabel: 'Procedūrinė ~600+ derinių', inputTypes: ['number'], weightStandard: 1.0, weightHard: 1.8, fn: (r) => genDivRem(r) },
    { id: 'math_compare_expr_3', grade: 3, subject: 'math', domain: 'math', label: 'Reiškinių palyginimas', desc: '7 × 6 [?] 50 − 9, 64 : 8 [?] 3 × 3 (< = >).', kind: 'procedural', estimatedCount: 900, approxLabel: 'Procedūrinė ~900+ derinių', inputTypes: ['compare'], weightStandard: 1.0, weightHard: 1.4, fn: (r) => genCompareExpr(r) },
    { id: 'math_mult_split_3', grade: 3, subject: 'math', domain: 'math', label: 'Daugyba ir dalyba mintinai', desc: 'Dviženklio daugyba/dalyba skaidant (14 × 4, 68 : 2).', kind: 'procedural', estimatedCount: 500, approxLabel: 'Procedūrinė ~500+ derinių', inputTypes: ['number'], weightStandard: 1.1, weightHard: 1.8, fn: (r) => genMultSplit(r) },
    { id: 'math_rounding_3', grade: 3, subject: 'math', domain: 'math', label: 'Skaičių apvalinimas', desc: 'Apvalinimas iki artimiausių dešimčių ir šimtų.', kind: 'procedural', estimatedCount: 1500, approxLabel: 'Procedūrinė ~1 500+ derinių', inputTypes: ['number'], weightStandard: 0.9, weightHard: 1.1, fn: (r) => genRounding(r) },
    { id: 'math_sequence_3', grade: 3, subject: 'logic', domain: 'math', label: 'Kintančios ir × sekos', desc: 'Daugybinės ir augančio žingsnio sekos (tarpas gale ar viduryje).', kind: 'procedural', estimatedCount: 400, approxLabel: 'Procedūrinė ~400+ derinių', inputTypes: ['number'], weightStandard: 0.95, weightHard: 1.4, fn: (r) => genSequence(r) },
    { id: 'math_pyramid_3', grade: 3, subject: 'math', domain: 'math', label: '3 aukštų piramidė (SVG)', desc: '6 langelių piramidė su dviženkliais skaičiais.', kind: 'procedural', estimatedCount: 800, approxLabel: 'Procedūrinė ~800+ derinių', inputTypes: ['number'], weightStandard: 1.0, weightHard: 2.2, fn: (r, d) => genPyramid(r, d) },
    { id: 'scales_multi_3', grade: 3, subject: 'math', domain: 'math', label: 'Daugiaveiksmės svarstyklės (SVG)', desc: '3 vienodos dėžės + 4 kg = 25 kg → kiek sveria 1 dėžė?', kind: 'procedural', estimatedCount: 700, approxLabel: 'Procedūrinė ~700+ derinių', inputTypes: ['number'], weightStandard: 1.1, weightHard: 2.5, fn: (r) => genScalesMulti(r) },
    { id: 'time_clock_5m_3', grade: 3, subject: 'math', domain: 'math', label: '24 val. laikrodis kas 5 min. (SVG)', desc: 'Laikrodis kas 5 min. ir rytinis/popietinis 24 val. formatas.', kind: 'procedural', estimatedCount: 300, approxLabel: 'Procedūrinė ~300+ derinių', inputTypes: ['choice'], weightStandard: 0.9, weightHard: 1.0, fn: (r) => genClock5m(r) },
    { id: 'time_elapsed_3', grade: 3, subject: 'math', domain: 'math', label: 'Praėjęs laikas per valandą', desc: '14:35 + 45 min., 16:10 − 35 min. ir trukmė tarp dviejų laikų.', kind: 'procedural', estimatedCount: 900, approxLabel: 'Procedūrinė ~900+ derinių', inputTypes: ['choice', 'number'], weightStandard: 1.0, weightHard: 1.6, fn: (r) => genTimeElapsed(r) },
    { id: 'calendar_weeks_3', grade: 3, subject: 'logic', domain: 'math', label: 'Kalendorius ir savaitės', desc: 'Savaičių dienos, stovyklos pabaiga ir mėnesių trukmė.', kind: 'procedural', estimatedCount: 250, approxLabel: 'Procedūrinė ~250+ derinių', inputTypes: ['number'], weightStandard: 0.85, weightHard: 1.0, fn: (r) => genCalendarWeeks(r) },
    { id: 'geo_perimeter_3', grade: 3, subject: 'math', domain: 'math', label: 'Perimetras (SVG)', desc: 'Stačiakampis, trikampis ir trūkstama kraštinė žinant P.', kind: 'procedural', estimatedCount: 500, approxLabel: 'Procedūrinė ~500+ derinių', inputTypes: ['number'], weightStandard: 1.0, weightHard: 1.6, fn: (r) => genPerimeter(r) },
    { id: 'geo_area_3', grade: 3, subject: 'math', domain: 'math', label: 'Plotas ir L figūros (SVG)', desc: 'Stačiakampio plotas, kraštinės paieška iš S, L-formos figūra.', kind: 'procedural', estimatedCount: 500, approxLabel: 'Procedūrinė ~500+ derinių', inputTypes: ['number'], weightStandard: 1.0, weightHard: 1.8, fn: (r, d) => genArea(r, d) },
    { id: 'geo_angles_sym_3', grade: 3, subject: 'math', domain: 'math', label: 'Kampai ir simetrija (SVG)', desc: 'Statusis/smailusis/bukasis kampai ir simetrijos ašys.', kind: 'procedural', estimatedCount: 200, approxLabel: 'Procedūrinė ~200+ derinių', inputTypes: ['choice', 'number'], weightStandard: 0.9, weightHard: 1.1, fn: (r) => genAnglesSymmetry(r) },
    { id: 'math_units_3', grade: 3, subject: 'math', domain: 'math', label: 'Matavimo vienetai', desc: 'km ↔ m, m ↔ cm, kg ↔ g, val. ↔ min.', kind: 'procedural', estimatedCount: 500, approxLabel: 'Procedūrinė ~500+ derinių', inputTypes: ['number'], weightStandard: 0.9, weightHard: 1.2, fn: (r) => genUnits(r) },
    { id: 'math_fractions_3', grade: 3, subject: 'math', domain: 'math', label: 'Trupmenos ir 1/k dalis (SVG)', desc: 'Nuspalvinta/likusi dalis (SVG) ir 1/k iš skaičiaus N.', kind: 'procedural', estimatedCount: 400, approxLabel: 'Procedūrinė ~400+ derinių', inputTypes: ['choice', 'number'], weightStandard: 0.95, weightHard: 1.3, fn: (r) => genFractions(r) },
    { id: 'math_bar_chart_3', grade: 3, subject: 'math', domain: 'math', label: 'Stulpelinė diagrama (SVG)', desc: '4 stulpelių analizė: suma, max−min skirtumas, porų suma.', kind: 'procedural', estimatedCount: 1500, approxLabel: 'Procedūrinė ~1 500+ derinių', inputTypes: ['number'], weightStandard: 0.95, weightHard: 1.2, fn: (r) => genBarChart(r) },
    { id: 'word_eco_3', grade: 3, subject: 'economics', domain: 'general', label: '2–3 veiksmų ekonomika', desc: 'Keli pirkiniai + priedas + grąža iš 30 / 40 / 50 / 100 €.', kind: 'procedural', estimatedCount: 2500, approxLabel: 'Procedūrinė ~2 500+ derinių', inputTypes: ['number'], weightStandard: 1.2, weightHard: 3.4, fn: (r, d) => genWordEco(r, d) },
    { id: 'eco_unit_price_3', grade: 3, subject: 'economics', domain: 'general', label: 'Vieneto kaina (SVG)', desc: 'Pakuotė vs. 1 vnt. palyginimas ir kiek kainuos M vnt.', kind: 'procedural', estimatedCount: 600, approxLabel: 'Procedūrinė ~600+ derinių', inputTypes: ['choice', 'number'], weightStandard: 1.0, weightHard: 1.8, fn: (r) => genEcoUnitPrice(r) },
    { id: 'word_speed_dist_3', grade: 3, subject: 'math', domain: 'math', label: 'Greitis, kelias ir laikas', desc: 'Dviratis, traukinys, kateris: atstumo, greičio ir laiko radimas.', kind: 'procedural', estimatedCount: 1000, approxLabel: 'Procedūrinė ~1 000+ derinių', inputTypes: ['number'], weightStandard: 1.0, weightHard: 2.0, fn: (r) => genSpeedDistance(r) },
    { id: 'logic_compass_seq_3', grade: 3, subject: 'logic', domain: 'math', label: 'Kompasas ir kryptys (SVG)', desc: '1 ir 2 posūkiai 90°/180° pasaulio šalių kryptimis (Š/R/P/V).', kind: 'procedural', estimatedCount: 300, approxLabel: 'Procedūrinė ~300+ derinių', inputTypes: ['choice'], weightStandard: 0.9, weightHard: 1.2, fn: (r) => genLogicCompass(r) },
    { id: 'lt_lang_3', grade: 3, subject: 'lithuanian', domain: 'general', label: 'Lietuvių k.: rašyba, kalbos dalys', desc: '40 nosinių/priebalsių žodžių, kalbos dalys, sinonimai, antonimai.', kind: 'bank', estimatedCount: ltBankCount, approxLabel: `Bankas: ${ltBankCount} kl.`, inputTypes: ['letter', 'choice'], weightStandard: 0.95, weightHard: 0.65, fn: (r, _d, ft) => genLithuanian(r, ft) },
    { id: 'science_geo_3', grade: 3, subject: 'science', domain: 'general', label: 'Gamta, Lietuva ir pasaulis', desc: 'Saulės sistema, Lietuvos upės/ežerai, žemynai, Tiesa/Melas.', kind: 'bank', estimatedCount: sciBankCount, approxLabel: `Bankas: ${sciBankCount} kl.`, inputTypes: ['choice', 'truefalse'], weightStandard: 0.85, weightHard: 0.55, fn: (r, _d, ft) => genScience(r, ft) }
  ]);
}
