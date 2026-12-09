// ==================== 1 KLASĖS PROCEDŪRINIAI UŽDAVINIAI IR BANKAI (25 KATEGORIJOS) ====================
// Kiekviena kategorija generuoja atsitiktinius skaičius, kintančias sąlygas / kryptis ir aukšto kontrasto SVG.
// Jokių primityvių `< 10` sumų ar neigiamų atsakymų 1 klasei!

const LT_NAMES = [
  'Linas', 'Lukas', 'Aistė', 'Matas', 'Austėja', 'Dominykas', 'Emilija', 'Jonas',
  'Gabija', 'Nojus', 'Kamilė', 'Kajus', 'Liepa', 'Benas', 'Sofija', 'Adas'
];

const ECO_ITEMS = [
  'Sultys', 'Bandelė', 'Obuolys', 'Jogurtas', 'Ledai', 'Pienas', 'Knygelė', 'Pieštukai',
  'Sąsiuvinis', 'Trintukas', 'Kamuolys', 'Kriaušė', 'Bananas', 'Šokoladas', 'Sausainiai',
  'Atvirukas', 'Lipdukai', 'Žymeklis', 'Vanduo', 'Spurgytė', 'Braškės', 'Keksas', 'Žaisliukas', 'Kreidelės'
];

// 1 KLASĖ: 28 trūkstamų raidžių žodžiai
const G1_WORDS_LETTER = [
  { masked: 'k_šė', miss: 'o', dist: ['a', 'u', 'ė'], full: 'košė', exp: 'Rašoma „košė“ su raide o.' },
  { masked: 's_ulė', miss: 'a', dist: ['o', 'e', 'u'], full: 'saulė', exp: 'Dvibalsis au: žodyje „saulė“ trūksta a.' },
  { masked: 'ž_lė', miss: 'o', dist: ['a', 'u', 'ė'], full: 'žolė', exp: 'Rašoma „žolė“ su raide o.' },
  { masked: 'm_škas', miss: 'i', dist: ['y', 'a', 'e'], full: 'miškas', exp: 'Trumpas i: rašoma „miškas“.' },
  { masked: 'l_pas', miss: 'a', dist: ['o', 'e', 'i'], full: 'lapas', exp: 'Medžio „lapas“ rašomas su a.' },
  { masked: 'v_nduo', miss: 'a', dist: ['e', 'o', 'u'], full: 'vanduo', exp: 'Rašoma „vanduo“ su raide a.' },
  { masked: 'g_lė', miss: 'ė', dist: ['e', 'i', 'a'], full: 'gėlė', exp: 'Pirmas balsis ilgas – „gėlė“ su ė.' },
  { masked: 'r_tas', miss: 'y', dist: ['i', 'a', 'o'], full: 'rytas', exp: 'Ilgas balsis y: rašoma „rytas“.' },
  { masked: 'd_ngus', miss: 'a', dist: ['e', 'o', 'u'], full: 'dangus', exp: 'Rašoma „dangus“ su raide a.' },
  { masked: 'l_ngas', miss: 'a', dist: ['e', 'i', 'o'], full: 'langas', exp: 'Rašoma „langas“ su raide a.' },
  { masked: 'š_o', miss: 'u', dist: ['ū', 'o', 'a'], full: 'šuo', exp: 'Dvibalsis uo: rašoma „šuo“ su u.' },
  { masked: 'k_tė', miss: 'a', dist: ['o', 'e', 'i'], full: 'katė', exp: 'Rašoma „katė“ su a.' },
  { masked: 'v_ras', miss: 'o', dist: ['a', 'u', 'e'], full: 'voras', exp: 'Rašoma „voras“ su o.' },
  { masked: 'm_dis', miss: 'e', dist: ['ė', 'a', 'i'], full: 'medis', exp: 'Trumpas e: rašoma „medis“.' },
  { masked: 'n_mas', miss: 'a', dist: ['o', 'e', 'u'], full: 'namas', exp: 'Rašoma „namas“ su a.' },
  { masked: 'up_', miss: 'ė', dist: ['e', 'a', 'i'], full: 'upė', exp: 'Galūnė ė: rašoma „upė“.' },
  { masked: 'l_kė', miss: 'ė', dist: ['e', 'i', 'a'], full: 'lėkė', exp: 'Pirmas balsis ilgas ė: rašoma „lėkė“.' },
  { masked: 'b_tė', miss: 'i', dist: ['y', 'e', 'ė'], full: 'bitė', exp: 'Trumpas i: rašoma „bitė“.' },
  { masked: 's_na', miss: 'e', dist: ['ė', 'a', 'o'], full: 'sena', exp: 'Trumpas e: rašoma „sena“.' },
  { masked: 'ž_mė', miss: 'e', dist: ['ė', 'a', 'i'], full: 'žemė', exp: 'Pirmas balsis trumpas e: „žemė“.' },
  { masked: 'd_besis', miss: 'e', dist: ['ė', 'a', 'o'], full: 'debesis', exp: 'Rašoma „debesis“ su e.' },
  { masked: 'v_jas', miss: 'ė', dist: ['e', 'i', 'a'], full: 'vėjas', exp: 'Pirmas balsis ilgas ė: „vėjas“.' },
  { masked: 'p_lkas', miss: 'i', dist: ['y', 'e', 'u'], full: 'pilkas', exp: 'Trumpas i: rašoma „pilkas“.' },
  { masked: 'ž_lias', miss: 'a', dist: ['o', 'e', 'ė'], full: 'žalias', exp: 'Rašoma „žalias“ su a.' },
  { masked: 'š_ltas', miss: 'a', dist: ['o', 'e', 'i'], full: 'šaltas', exp: 'Rašoma „šaltas“ su a.' },
  { masked: 'k_nyga', miss: 'n', dist: ['m', 'l', 'r'], full: 'knyga', exp: 'Daiktavardis „knyga“ rašomas su n.' },
  { masked: 'ob_olys', miss: 'u', dist: ['ū', 'o', 'a'], full: 'obuolys', exp: 'Dvibalsis uo: „obuolys“ su u.' },
  { masked: 'p_vas', miss: 'i', dist: ['y', 'e', 'ė'], full: 'pieva? ne -> p_enas', exp: '' },
  { masked: 'p_nas', miss: 'ie', dist: ['e', 'ė', 'i'], full: 'pienas', exp: 'Dvibalsis ie: „pienas“.' }
].filter((w) => w.exp && !w.full.includes('?'));

// 1 KLASĖ: Tiksliai patikrinti skiemenys (dvibalsiai au, ai, ei, ie, uo, ui niekada nesiskiria!)
const G1_WORDS_SYLLABLES = [
  { word: 'ma-ma', display: 'mama', syl: 2 },
  { word: 'sau-lė', display: 'saulė', syl: 2 },
  { word: 'e-že-ras', display: 'ežeras', syl: 3 },
  { word: 'na-mas', display: 'namas', syl: 2 },
  { word: 'gi-rė', display: 'girė', syl: 2 },
  { word: 'ke-pu-rė', display: 'kepurė', syl: 3 },
  { word: 'ka-muo-lys', display: 'kamuolys', syl: 3 },
  { word: 'me-dis', display: 'medis', syl: 2 },
  { word: 'šuo', display: 'šuo', syl: 1 },
  { word: 'ry-tas', display: 'rytas', syl: 2 },
  { word: 'va-sa-ra', display: 'vasara', syl: 3 },
  { word: 'la-pas', display: 'lapas', syl: 2 },
  { word: 'lau-kas', display: 'laukas', syl: 2 },
  { word: 'žais-las', display: 'žaislas', syl: 2 },
  { word: 'lie-tus', display: 'lietus', syl: 2 },
  { word: 'o-buo-lys', display: 'obuolys', syl: 3 },
  { word: 'ba-na-nas', display: 'bananas', syl: 3 },
  { word: 'vo-ras', display: 'voras', syl: 2 },
  { word: 'paukš-tis', display: 'paukštis', syl: 2 },
  { word: 'vė-žys', display: 'vėžys', syl: 2 }
];

const G1_ANTONYMS = [
  { w: 'didelis', ans: 'mažas', wrong: ['ilgas', 'žalias', 'storas'] },
  { w: 'karštas', ans: 'šaltas', wrong: ['šiltas', 'sunkus', 'greitas'] },
  { w: 'diena', ans: 'naktis', wrong: ['rytas', 'vasara', 'saulė'] },
  { w: 'greitas', ans: 'lėtas', wrong: ['mažas', 'linksmas', 'kietas'] },
  { w: 'linksmas', ans: 'liūdnas', wrong: ['geras', 'šviesus', 'aukštas'] },
  { w: 'sunkus', ans: 'lengvas', wrong: ['didelis', 'pilkas', 'lėtas'] },
  { w: 'švarus', ans: 'purvinas', wrong: ['baltas', 'gražus', 'naujas'] },
  { w: 'aukštas', ans: 'žemas', wrong: ['plonas', 'tamsus', 'senas'] },
  { w: 'šviesus', ans: 'tamsus', wrong: ['ilgas', 'šlapias', 'kietas'] },
  { w: 'minkštas', ans: 'kietas', wrong: ['lengvas', 'platus', 'sausas'] },
  { w: 'ilgas', ans: 'trumpas', wrong: ['žemas', 'siauras', 'mažas'] },
  { w: 'platus', ans: 'siauras', wrong: ['storas', 'greitas', 'šaltas'] },
  { w: 'sausas', ans: 'šlapias', wrong: ['šiltas', 'purvinas', 'tamsus'] },
  { w: 'jaunas', ans: 'senas', wrong: ['mažas', 'lėtas', 'linksmas'] }
];

const G1_PUNCTUATION = [
  { s: 'Kelinta dabar valanda_', ans: '?', exp: 'Tai klausimas, todėl sakinio gale rašomas klaustukas „?“.' },
  { s: 'Lauke šviečia šilta saulė_', ans: '.', exp: 'Tai tiesioginis sakinys (pasakojimas), todėl gale rašomas taškas „.“.' },
  { s: 'Valio, mes laimėjome_', ans: '!', exp: 'Tai džiaugsmingas šūksnis, todėl rašomas šauktukas „!“.' },
  { s: 'Ar tu mėgsti braškes_', ans: '?', exp: 'Tai klausiamasis sakinys, todėl gale rašomas klaustukas „?“.' },
  { s: 'Katė ramiai miega ant kilimo_', ans: '.', exp: 'Tai pasakojamasis sakinys, todėl gale rašomas taškas „.“.' },
  { s: 'Saugokis, lekia greitas dviratis_', ans: '!', exp: 'Tai įspėjamasis šūksnis, todėl gale rašomas šauktukas „!“.' }
];

const G1_PHONICS = [
  { q: 'Kuri iš šių raidžių yra BALSĖ?', ans: 'A', wrong: ['K', 'M', 'T'], e: 'A, E, I, O, U – pagrindinės balsės (jas galime ištęsti dainuojant).' },
  { q: 'Kuri iš šių raidžių yra BALSĖ?', ans: 'Ė', wrong: ['P', 'S', 'R'], e: 'Ė yra ilgoji balsė.' },
  { q: 'Kuri iš šių raidžių yra BALSĖ?', ans: 'O', wrong: ['B', 'L', 'N'], e: 'O yra balsė, o B, L ir N – priebalsės.' },
  { q: 'Kuri iš šių raidžių yra BALSĖ?', ans: 'Ū', wrong: ['D', 'V', 'Z'], e: 'Ū yra ilgoji balsė.' },
  { q: 'Kuri iš šių raidžių yra PRIEBALSĖ?', ans: 'M', wrong: ['A', 'E', 'U'], e: 'M yra priebalsė, o A, E, U – balsės.' },
  { q: 'Kuri iš šių raidžių yra PRIEBALSĖ?', ans: 'Š', wrong: ['I', 'O', 'Ė'], e: 'Š yra priebalsė.' },
  { q: 'Kuri iš šių raidžių yra PRIEBALSĖ?', ans: 'R', wrong: ['Y', 'U', 'A'], e: 'R yra priebalsė, o Y, U, A – balsės.' },
  { q: 'Kiek balsių yra žodyje „mama“?', ans: '2', wrong: ['1', '3', '4'], e: 'Žodyje „mama“ yra 2 balsės „a“.' },
  { q: 'Kiek balsių yra žodyje „ežeras“?', ans: '3', wrong: ['2', '4', '1'], e: 'Žodyje „ežeras“ balsės yra e, e, a – iš viso 3.' },
  { q: 'Kiek balsių yra žodyje „medis“?', ans: '2', wrong: ['1', '3', '4'], e: 'Žodyje „medis“ yra 2 balsės: e ir i.' },
  { q: 'Kuris žodis turi lygiai 1 skiemenį?', ans: 'šuo', wrong: ['namas', 'obuolys', 'kepurė'], e: '„Šuo“ turi vieną dvibalsį uo, todėl tai 1 skiemens žodis.' },
  { q: 'Kuria raide visada pradedamas sakinys?', ans: 'Didžiąja', wrong: ['Mažąja', 'Nosine', 'Skliaustu'], e: 'Kiekvienas naujas sakinys pradedamas didžiąja raide.' },
  { q: 'Kuris žodis rašomas iš didžiosios raidės, nes tai miesto vardas?', ans: 'Vilnius', wrong: ['miestas', 'gatvė', 'namas'], e: 'Miestų ir žmonių vardai visada rašomi didžiąja raide.' },
  { q: 'Kuris žodis reiškia veiksmą (ką veikia?)?', ans: 'bėga', wrong: ['stalas', 'žalias', 'saulelė'], e: 'Žodis „bėga“ nusako veiksmą (ką veikia?).' }
];

const G1_TRUEFALSE = [
  { s: 'Medinė šakelė vandenyje plūduriuoja, o geležinis raktas skęsta.', t: true, sub: 'science', e: 'Tiesa! Mediena lengvesnė už vandenį ir plūduriuoja.' },
  { s: 'Magnetas pritraukia popierinę servetėlę ir medinį pagaliuką.', t: false, sub: 'science', e: 'Netiesa! Magnetas traukia tik geležinius/plieninius daiktus.' },
  { s: 'Skubios pagalbos telefono numeris Lietuvoje yra 112.', t: true, sub: 'science', e: 'Tiesa! 112 – bendrasis pagalbos numeris.' },
  { s: 'Žiemos mėnesiai yra gruodis, sausis ir vasaris.', t: true, sub: 'science', e: 'Tiesa! Tai 3 kalendoriniai žiemos mėnesiai.' },
  { s: 'Ledai ir naujas žaislas yra pirmo būtinumo poreikis kaip vanduo.', t: false, sub: 'economics', e: 'Netiesa! Ledai ir žaislas yra noras, o vanduo ir maistas – poreikis.' },
  { s: 'Norint sutaupyti dviratukui, verta dalį pinigų pasidėti į taupyklę.', t: true, sub: 'economics', e: 'Tiesa! Taupant po truputį galima nusipirkti didesnį daiktą.' },
  { s: 'Ežys yra vabzdys, turintis šešias kojas.', t: false, sub: 'science', e: 'Netiesa! Ežys yra žinduolis, turintis 4 kojas.' },
  { s: 'Visi skaičiai, kurie baigiasi 0, 2, 4, 6 arba 8, yra lyginiai.', t: true, sub: 'math', e: 'Tiesa! Lyginiai skaičiai dalijasi į dvi lygias dalis.' },
  { s: 'Metuose yra dvylika mėnesių ir keturi metų laikai.', t: true, sub: 'science', e: 'Tiesa! Pavasaris, vasara, ruduo ir žiema sudaro metus (12 mėn.).' },
  { s: 'Vorai turi aštuonias kojas, o vabzdžiai – šešias.', t: true, sub: 'science', e: 'Tiesa! Tai pagrindinis skirtumas tarp vorų ir vabzdžių.' },
  { s: 'Degant raudonam šviesoforo signalui galima bėgti per gatvę.', t: false, sub: 'science', e: 'Netiesa! Per gatvę einame tik degant žaliam pėsčiųjų signalui.' },
  { s: 'Pavasario mėnesiai yra kovas, balandis ir gegužė.', t: true, sub: 'science', e: 'Tiesa! Pavasaris trunka nuo kovo iki gegužės.' },
  { s: 'Rudens metu lapuočiai medžiai meta pageltusius lapus.', t: true, sub: 'science', e: 'Tiesa! Taip medžiai ruošiasi žiemai.' },
  { s: 'Vienas euras yra lygus 50 centų.', t: false, sub: 'economics', e: 'Netiesa! 1 euras turi 100 centų.' },
  { s: 'Savaitėje yra septynios dienos.', t: true, sub: 'science', e: 'Tiesa! Pirmadienis–sekmadienis sudaro 7 dienas.' },
  { s: 'Kregždės ir gandrai žiemą išskrenda į šiltuosius kraštus.', t: true, sub: 'science', e: 'Tiesa! Tai migruojantys paukščiai.' },
  { s: 'Pušis ir eglė yra lapuočiai medžiai.', t: false, sub: 'science', e: 'Netiesa! Pušis ir eglė yra spygliuočiai visžaliai medžiai.' },
  { s: 'Žmogui kvėpuoti reikalingas deguonis, kurį gamina augalai.', t: true, sub: 'science', e: 'Tiesa! Miškai ir augalai išskiria deguonį.' },
  { s: 'Tamsiu paros metu ant striukės ar kuprinės privaloma segėti atšvaitą.', t: true, sub: 'science', e: 'Tiesa! Atšvaitas padeda vairuotojams pamatyti pėsčiąjį iš tolo.' },
  { s: 'Vasaros mėnesiai yra rugpjūtis, rugsėjis ir spalis.', t: false, sub: 'science', e: 'Netiesa! Vasaros mėnesiai yra birželis, liepa ir rugpjūtis.' },
  { s: 'Ledas yra kietos būsenos sušalęs vanduo.', t: true, sub: 'science', e: 'Tiesa! Prie 0 °C ir žemiau vanduo virsta ledu.' },
  { s: 'Šikšnosparnis yra paukštis su plunksnomis.', t: false, sub: 'science', e: 'Netiesa! Šikšnosparnis yra skraidantis žinduolis, neturintis plunksnų.' }
];

const G1_NATURE_CHOICE = [
  { q: 'Kuris žodis NETINKA šioje eilėje?', ans: 'Dviratis', wrong: ['Obuolys', 'Kriaušė', 'Bananas'], e: 'Obuolys, kriaušė ir bananas yra vaisiai, o dviratis – transporto priemonė.' },
  { q: 'Kuris gyvūnas NEGYVENA Lietuvos miškuose laisvėje?', ans: 'Pingvinas', wrong: ['Lapė', 'Vilkas', 'Stirna'], e: 'Pingvinai gyvena šaltuose pietų kraštuose, o ne Lietuvos miškuose.' },
  { q: 'Kuri spalva NĖRA šviesofore?', ans: 'Mėlyna', wrong: ['Raudona', 'Geltona', 'Žalia'], e: 'Šviesoforo spalvos yra raudona, geltona ir žalia.' },
  { q: 'Kuris daiktas skirtas MATUOTI ilgį?', ans: 'Liniuotė', wrong: ['Šaukštas', 'Pagalvė', 'Sąsiuvinis'], e: 'Ilgį matuojame liniuote centimetrais.' },
  { q: 'Kuris iš šių medžių yra SPYGLIUOTIS?', ans: 'Eglė', wrong: ['Ąžuolas', 'Beržas', 'Liepa'], e: 'Eglė turi spyglius, o ąžuolas, beržas ir liepa – lapus.' },
  { q: 'Kuriuo paros metu saulė pakyla aukščiausiai danguje?', ans: 'Vidurdienį', wrong: ['Vidurnaktį', 'Vėlai vakare', 'Auštant'], e: 'Vidurdienį saulė būna aukščiausiai.' },
  { q: 'Kuris gyvūnas žiemą užmiega žiemos miegu?', ans: 'Ežys', wrong: ['Zylė', 'Vilkas', 'Kiškis'], e: 'Ežiai ir lokiai žiemą miega žiemos miegu.' },
  { q: 'Koks įrankis rodo temperatūrą (kiek šilta ar šalta)?', ans: 'Termometras', wrong: ['Laikrodis', 'Svarstyklės', 'Kompasas'], e: 'Temperatūrą matuojame termometru.' },
  { q: 'Kuria savaitės diena baigiasi savaitgalis prieš pirmadienį?', ans: 'Sekmadieniu', wrong: ['Šeštadieniu', 'Penktadieniu', 'Ketvirtadieniu'], e: 'Sekmadienis yra paskutinė savaitės diena.' },
  { q: 'Kuris daiktas NETINKA mokyklinėje penalėje?', ans: 'Lėkštė', wrong: ['Pieštukas', 'Trintukas', 'Drožtukas'], e: 'Lėkštė yra virtuvės indas, o kiti daiktai – mokyklinės priemonės.' },
  { q: 'Kuris iš šių paukščių NEMOKA skraidyti?', ans: 'Strutis', wrong: ['Gandras', 'Žvirblis', 'Kregždė'], e: 'Strutis yra didelis, greitai bėgiojantis, bet neskraidantis paukštis.' },
  { q: 'Koks gėrimas sveikiausias troškuliui numalšinti?', ans: 'Švarus vanduo', wrong: ['Saldus limonadas', 'Kava', 'Sūrus padažas'], e: 'Švarus vanduo geriausiai atgaivina organizmą.' },
  { q: 'Kuris daiktas padeda rasti kelią miške rodydamas Šiaurę?', ans: 'Kompasas', wrong: ['Žirklės', 'Termometras', 'Veidrodis'], e: 'Kompaso rodyklė visada rodo Šiaurės kryptį.' },
  { q: 'Kuriuo metų laiku pradeda žydėti pirmosios snieguolės?', ans: 'Pavasarį', wrong: ['Rudenį', 'Žiemą', 'Viduržiemį'], e: 'Pavasaris – atbundančios gamtos laikas.' },
  { q: 'Kuris iš šių gyvūnų yra NAMINIS gyvūnas?', ans: 'Karvė', wrong: ['Šernas', 'Briedis', 'Lūšis'], e: 'Karvė auginama ūkyje, o šernas, briedis ir lūšis – laukiniai gyvūnai.' },
  { q: 'Ką būtina užsidėti važiuojant dviračiu ar paspirtuku?', ans: 'Šalmą', wrong: ['Šlepetes', 'Kepurę su bumbulu', 'Skėtį'], e: 'Šalmas apsaugo galvą nukritus.' },
  { q: 'Kuris iš šių vaisių auga ant obels?', ans: 'Obuolys', wrong: ['Bananas', 'Apelsinas', 'Ananasas'], e: 'Obuoliai auga Lietuvos soduose ant obelų.' },
  { q: 'Kaip vadinamas perėjimas per gatvę, pažymėtas baltomis juostomis?', ans: 'Pėsčiųjų perėja', wrong: ['Automobilių aikštelė', 'Dviračių takas', 'Tilto kraštas'], e: 'Pėsčiųjų perėja (zebras) skirta saugiai pereiti gatvę.' },
  { q: 'Kuriuo metų laiku būna ilgiausios dienos ir šilčiausia jūra?', ans: 'Vasarą', wrong: ['Žiemą', 'Lapkritį', 'Vėlų rudenį'], e: 'Vasarą saulė šviečia ilgiausiai ir karščiausiai.' },
  { q: 'Kuris iš šių gyvūnų gyvena TIK vandenyje ir kvėpuoja žiaunomis?', ans: 'Lydeka', wrong: ['Varlė', 'Bebras', 'Antis'], e: 'Lydeka yra žuvis, gyvenanti tik vandenyje.' }
];

export function createGrade1Catalog(h) {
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

  // 1. math_two_step_1: a + b - c, a - b + c
  function genTwoStepChain(rng, difficulty) {
    const maxTotal = difficulty === 'hard' ? 30 : 20;
    const pattern = rng() < 0.5 ? 'add_then_sub' : 'sub_then_add';
    const lead = pick([
      'Apskaičiuok 2 veiksmų grandinę:',
      'Skaičiuok iš eilės ir įrašyk atsakymą:',
      'Kiek gausi atlikęs abu veiksmus?',
      'Rask teisingą išraiškos atsakymą:'
    ], rng);

    if (pattern === 'add_then_sub') {
      const a = randInt(difficulty === 'hard' ? 7 : 5, difficulty === 'hard' ? 16 : 9, rng);
      const minB = Math.max(4, 11 - a);
      const maxB = Math.min(difficulty === 'hard' ? 13 : 9, maxTotal - a);
      const b = randInt(minB, Math.max(minB, maxB), rng);
      const mid = a + b;
      const minC = Math.max(3, mid - 9);
      const maxC = Math.min(mid - 2, difficulty === 'hard' ? 14 : 9);
      const c = randInt(Math.min(minC, maxC), Math.max(minC, maxC), rng);
      const ans = mid - c;
      const { options, correctIndex } = buildNumericOptions(ans, [-4, -3, -2, -1, 1, 2, 3, 4], 1, String, rng);
      return {
        id: `g1:2step:${a}+${b}-${c}`,
        templateId: 'g1_two_step_add_sub',
        profile: 'linas',
        grade: 1,
        subject: 'math',
        category: 'math_two_step_1',
        topicLabel: '2 veiksmų grandinė',
        inputType: 'number',
        prompt: `${lead}\n${a} + ${b} − ${c} = ?`,
        visualSpec: { type: 'number_line', min: 0, max: maxTotal, start: a, jumps: [{ delta: b }, { delta: -c }] },
        options,
        correctIndex,
        correctValue: String(ans),
        explanation: `1) ${a} + ${b} = ${mid}. 2) ${mid} − ${c} = ${ans}.`
      };
    }

    const a = randInt(12, difficulty === 'hard' ? 24 : 19, rng);
    const minB = Math.max(3, a - 9);
    const maxB = Math.min(a - 2, difficulty === 'hard' ? 13 : 9);
    const b = randInt(Math.min(minB, maxB), Math.max(minB, maxB), rng);
    const mid = a - b;
    const c = randInt(Math.max(3, 11 - mid), Math.min(9, maxTotal - mid), rng);
    const ans = mid + c;
    const { options, correctIndex } = buildNumericOptions(ans, [-4, -3, -2, -1, 1, 2, 3, 4], 2, String, rng);
    return {
      id: `g1:2step:${a}-${b}+${c}`,
      templateId: 'g1_two_step_sub_add',
      profile: 'linas',
      grade: 1,
      subject: 'math',
      category: 'math_two_step_1',
      topicLabel: '2 veiksmų grandinė',
      inputType: 'number',
      prompt: `${lead}\n${a} − ${b} + ${c} = ?`,
      visualSpec: { type: 'number_line', min: 0, max: maxTotal, start: a, jumps: [{ delta: -b }, { delta: c }] },
      options,
      correctIndex,
      correctValue: String(ans),
      explanation: `1) ${a} − ${b} = ${mid}. 2) ${mid} + ${c} = ${ans}.`
    };
  }

  // 2. math_missing_1: a + ? = c, ? + b = c, a - ? = c, ? - b = c
  function genMissingOperand(rng, difficulty) {
    const mode = randInt(0, 3, rng);
    const maxSum = difficulty === 'hard' ? 28 : 20;
    const lead = pick([
      'Koks skaičius pasislėpė langelyje?',
      'Rask trūkstamą skaičių:',
      'Kiek reikia įrašyti vietoj „[ ? ]“?'
    ], rng);

    if (mode === 0) {
      const a = randInt(5, difficulty === 'hard' ? 15 : 9, rng);
      const sum = randInt(Math.max(12, a + 4), Math.min(maxSum, a + 12), rng);
      const ans = sum - a;
      const { options, correctIndex } = buildNumericOptions(ans, [-3, -2, -1, 1, 2, 3], 1, String, rng);
      return {
        id: `g1:miss:addR:${a}:${sum}`,
        templateId: 'g1_missing_add_right',
        profile: 'linas',
        grade: 1,
        subject: 'math',
        category: 'math_missing_1',
        topicLabel: 'Trūkstamas dėmuo',
        inputType: 'number',
        prompt: `${lead}\n${a} + [ ? ] = ${sum}`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(ans),
        explanation: `${sum} − ${a} = ${ans}.`
      };
    }
    if (mode === 1) {
      const b = randInt(4, difficulty === 'hard' ? 14 : 9, rng);
      const sum = randInt(Math.max(12, b + 4), Math.min(maxSum, b + 12), rng);
      const ans = sum - b;
      const { options, correctIndex } = buildNumericOptions(ans, [-3, -2, -1, 1, 2, 3], 1, String, rng);
      return {
        id: `g1:miss:addL:${b}:${sum}`,
        templateId: 'g1_missing_add_left',
        profile: 'linas',
        grade: 1,
        subject: 'math',
        category: 'math_missing_1',
        topicLabel: 'Trūkstamas dėmuo',
        inputType: 'number',
        prompt: `${lead}\n[ ? ] + ${b} = ${sum}`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(ans),
        explanation: `${sum} − ${b} = ${ans}.`
      };
    }
    if (mode === 2) {
      const diff = randInt(4, difficulty === 'hard' ? 13 : 9, rng);
      const ans = randInt(4, difficulty === 'hard' ? 13 : 9, rng);
      const total = Math.max(11, diff + ans);
      const { options, correctIndex } = buildNumericOptions(ans, [-3, -2, -1, 1, 2, 3], 1, String, rng);
      return {
        id: `g1:miss:subR:${total}:${diff}`,
        templateId: 'g1_missing_sub_right',
        profile: 'linas',
        grade: 1,
        subject: 'math',
        category: 'math_missing_1',
        topicLabel: 'Trūkstamas atėminys',
        inputType: 'number',
        prompt: `${lead}\n${total} − [ ? ] = ${diff}`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(ans),
        explanation: `${total} − ${diff} = ${ans}.`
      };
    }
    const b = randInt(4, difficulty === 'hard' ? 12 : 9, rng);
    const diff = randInt(5, difficulty === 'hard' ? 14 : 9, rng);
    const ans = b + diff;
    const { options, correctIndex } = buildNumericOptions(ans, [-3, -2, -1, 1, 2, 3], 4, String, rng);
    return {
      id: `g1:miss:subL:${b}:${diff}`,
      templateId: 'g1_missing_sub_left',
      profile: 'linas',
      grade: 1,
      subject: 'math',
      category: 'math_missing_1',
      topicLabel: 'Trūkstamas turinys',
      inputType: 'number',
      prompt: `${lead}\n[ ? ] − ${b} = ${diff}`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      explanation: `${diff} + ${b} = ${ans}.`
    };
  }

  // 3. math_compare_expr_1: a + b [?] c - d ir t. t.
  function genCompareExpr(rng, difficulty) {
    const mode = rng();
    if (mode < 0.45) {
      const a = randInt(5, 9, rng);
      const b = randInt(11 - a, 9, rng);
      const leftVal = a + b;
      const rightVal = Math.max(10, leftVal + pick([-2, -1, 0, 1, 2], rng));
      const c = randInt(4, Math.min(9, rightVal - 4), rng);
      const d = rightVal - c;
      const sym = leftVal < rightVal ? '<' : leftVal === rightVal ? '=' : '>';
      return buildCompareTask({
        id: `g1:cmp2:${a}+${b}:${c}+${d}`,
        templateId: 'g1_compare_two_adds',
        grade: 1,
        profile: 'linas',
        subject: 'math',
        category: 'math_compare_expr_1',
        topicLabel: 'Reiškinių lyginimas',
        leftExpr: `${a} + ${b}`,
        leftVal,
        rightExpr: `${c} + ${d}`,
        rightVal,
        explanation: `Kairėje ${a} + ${b} = ${leftVal}, dešinėje ${c} + ${d} = ${rightVal} → ${leftVal} ${sym} ${rightVal}.`
      });
    }
    const a = randInt(5, 9, rng);
    const b = randInt(11 - a, 9, rng);
    let leftExpr = `${a} + ${b}`;
    let leftVal = a + b;
    if (difficulty === 'hard') {
      const k = randInt(2, 5, rng);
      leftVal = a + b - k;
      leftExpr = `${a} + ${b} − ${k}`;
    }
    const rightVal = Math.max(5, leftVal + pick([-2, -1, 0, 1, 2], rng));
    const d = randInt(3, 8, rng);
    const c = rightVal + d;
    const sym = leftVal < rightVal ? '<' : leftVal === rightVal ? '=' : '>';
    return buildCompareTask({
      id: `g1:cmpMix:${leftExpr}:${c}-${d}`,
      templateId: 'g1_compare_add_sub',
      grade: 1,
      profile: 'linas',
      subject: 'math',
      category: 'math_compare_expr_1',
      topicLabel: 'Reiškinių lyginimas',
      leftExpr,
      leftVal,
      rightExpr: `${c} − ${d}`,
      rightVal,
      explanation: `Kairėje ${leftExpr} = ${leftVal}, dešinėje ${c} − ${d} = ${rightVal} → ${leftVal} ${sym} ${rightVal}.`
    });
  }

  // 4. math_doubles_halves_1: dvigubinimas ir pusė (tiesioginis + tekstinis)
  function genDoublesHalves(rng, difficulty) {
    const isDouble = rng() < 0.5;
    const name = pick(LT_NAMES, rng);
    if (isDouble) {
      const x = randInt(6, difficulty === 'hard' ? 16 : 12, rng);
      const ans = x * 2;
      const style = randInt(0, 2, rng);
      const prompt =
        style === 0
          ? `Padvigubink skaičių ${x}: kiek yra ${x} + ${x}?`
          : style === 1
            ? `${name} rado ${x} giles, o draugas – DVIGUBAI tiek. Kiek gilių rado draugas?`
            : `Viena dėžutė sveria ${x} kg. Kiek sveria dvi tokios pat dėžutės kartu?`;
      const { options, correctIndex } = buildNumericOptions(ans, [-4, -2, -1, 1, 2, 4], 2, String, rng);
      return {
        id: `g1:dbl:${x}:${style}:${name}`,
        templateId: 'g1_doubles',
        profile: 'linas',
        grade: 1,
        subject: 'math',
        category: 'math_doubles_halves_1',
        topicLabel: 'Dvigubinimas',
        inputType: 'number',
        prompt,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(ans),
        explanation: `Padvigubinti reiškia sudėti skaičių du kartus: ${x} + ${x} = ${ans}.`
      };
    }

    const half = randInt(6, difficulty === 'hard' ? 16 : 12, rng);
    const total = half * 2;
    const style = randInt(0, 2, rng);
    const prompt =
      style === 0
        ? `Kiek yra lygiai PUSĖ skaičiaus ${total}?`
        : style === 1
          ? `Krepšyje buvo ${total} braškės. ${name} ir sesė pasidalijo jas PO LYGIAI. Kiek braškių gavo kiekviena?`
          : `Klasėje yra ${total} vaikai. Pusė jų išėjo į kiemą. Kiek vaikų išėjo?`;
    const { options, correctIndex } = buildNumericOptions(half, [-3, -2, -1, 1, 2, 3], 1, String, rng);
    return {
      id: `g1:half:${total}:${style}:${name}`,
      templateId: 'g1_halves',
      profile: 'linas',
      grade: 1,
      subject: 'math',
      category: 'math_doubles_halves_1',
      topicLabel: 'Skaičiaus pusė',
      inputType: 'number',
      prompt,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(half),
      explanation: `Pusė skaičiaus ${total} yra ${half}, nes ${half} + ${half} = ${total}.`
    };
  }

  // 5. math_tens_1: dešimtys ir dviženkliai
  function genTens(rng, difficulty) {
    const mode = rng();
    if (mode < 0.36) {
      const a = randInt(2, 6, rng) * 10;
      const b = randInt(2, 9 - a / 10, rng) * 10;
      const c = randInt(1, (a + b) / 10 - 1, rng) * 10;
      const ans = a + b - c;
      const { options, correctIndex } = buildNumericOptions(ans, [-20, -10, 10, 20], 10, String, rng);
      return {
        id: `g1:tens2:${a}+${b}-${c}`,
        templateId: 'g1_tens_chain',
        profile: 'linas',
        grade: 1,
        subject: 'math',
        category: 'math_tens_1',
        topicLabel: 'Dešimčių veiksmai',
        inputType: 'number',
        prompt: `Apskaičiuok veiksmą su dešimtimis:\n${a} + ${b} − ${c} = ?`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(ans),
        explanation: `${a} + ${b} = ${a + b}, tada ${a + b} − ${c} = ${ans}.`
      };
    }
    if (mode < 0.72) {
      const tens = randInt(2, difficulty === 'hard' ? 7 : 5, rng) * 10;
      if (rng() < 0.5) {
        const ones = randInt(1, 5, rng);
        const add = randInt(2, 9 - ones, rng);
        const a = tens + ones;
        const ans = a + add;
        const { options, correctIndex } = buildNumericOptions(ans, [-10, -2, -1, 1, 2, 10], 10, String, rng);
        return {
          id: `g1:2d:${a}+${add}`,
          templateId: 'g1_2digit_add',
          profile: 'linas',
          grade: 1,
          subject: 'math',
          category: 'math_tens_1',
          topicLabel: 'Dviženkliai skaičiai',
          inputType: 'number',
          prompt: `Apskaičiuok:\n${a} + ${add} = ?`,
          visualSpec: null,
          options,
          correctIndex,
          correctValue: String(ans),
          explanation: `${ones} + ${add} = ${ones + add}, tad ${a} + ${add} = ${ans}.`
        };
      }
      const ones = randInt(5, 9, rng);
      const sub = randInt(2, ones - 1, rng);
      const a = tens + ones;
      const ans = a - sub;
      const { options, correctIndex } = buildNumericOptions(ans, [-10, -2, -1, 1, 2, 10], 10, String, rng);
      return {
        id: `g1:2d:${a}-${sub}`,
        templateId: 'g1_2digit_sub',
        profile: 'linas',
        grade: 1,
        subject: 'math',
        category: 'math_tens_1',
        topicLabel: 'Dviženkliai skaičiai',
        inputType: 'number',
        prompt: `Apskaičiuok:\n${a} − ${sub} = ?`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(ans),
        explanation: `${ones} − ${sub} = ${ones - sub}, tad ${a} − ${sub} = ${ans}.`
      };
    }
    const tens = randInt(2, 8, rng);
    const ones = randInt(1, 9, rng);
    const val = tens * 10 + ones;
    const { options, correctIndex } = buildNumericOptions(val, [-10, -2, -1, 1, 2, 10], 10, String, rng);
    return {
      id: `g1:tens:${tens}:${ones}`,
      templateId: 'g1_tens_ones',
      profile: 'linas',
      grade: 1,
      subject: 'math',
      category: 'math_tens_1',
      topicLabel: 'Dešimtys ir vienetai',
      inputType: 'choice',
      prompt: `Koks tai skaičius, jei jame yra ${tens} dešimtys ir ${ones} vienet${ones === 1 ? 'as' : 'ai'}?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(val),
      explanation: `${tens} × 10 + ${ones} = ${val}.`
    };
  }

  // 6. math_neighbors_1: kaimynai, tarp X ir Y, Z daugiau / mažiau nei X
  function genNeighbors(rng) {
    const mode = randInt(0, 3, rng);
    if (mode === 0) {
      const x = randInt(12, 85, rng);
      const ans = x - 1;
      const { options, correctIndex } = buildNumericOptions(ans, [-10, -2, 2, 10, 1], 10, String, rng);
      return {
        id: `g1:nbr:prev:${x}`,
        templateId: 'g1_nbr_prev',
        profile: 'linas',
        grade: 1,
        subject: 'math',
        category: 'math_neighbors_1',
        topicLabel: 'Skaičių kaimynai',
        inputType: 'number',
        prompt: `Koks skaičius stovi IŠKART PRIEŠ skaičių ${x}?`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(ans),
        explanation: `Skaičius prieš ${x} yra vienetu mažesnis: ${x} − 1 = ${ans}.`
      };
    }
    if (mode === 1) {
      const x = randInt(12, 85, rng);
      const ans = x + 1;
      const { options, correctIndex } = buildNumericOptions(ans, [-10, -2, -1, 2, 10], 10, String, rng);
      return {
        id: `g1:nbr:next:${x}`,
        templateId: 'g1_nbr_next',
        profile: 'linas',
        grade: 1,
        subject: 'math',
        category: 'math_neighbors_1',
        topicLabel: 'Skaičių kaimynai',
        inputType: 'number',
        prompt: `Koks skaičius stovi IŠKART PO skaičiaus ${x}?`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(ans),
        explanation: `Skaičius po ${x} yra vienetu didesnis: ${x} + 1 = ${ans}.`
      };
    }
    if (mode === 2) {
      const mid = randInt(15, 79, rng);
      const { options, correctIndex } = buildNumericOptions(mid, [-3, -2, -1, 1, 2, 3], 10, String, rng);
      return {
        id: `g1:nbr:btw:${mid}`,
        templateId: 'g1_nbr_between',
        profile: 'linas',
        grade: 1,
        subject: 'math',
        category: 'math_neighbors_1',
        topicLabel: 'Skaičių kaimynai',
        inputType: 'number',
        prompt: `Koks skaičius yra lygiai TARP ${mid - 1} ir ${mid + 1}?`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(mid),
        explanation: `Tarp ${mid - 1} ir ${mid + 1} stovi skaičius ${mid}.`
      };
    }
    const base = randInt(12, 48, rng);
    const delta = randInt(3, 9, rng);
    const isMore = rng() < 0.5;
    const ans = isMore ? base + delta : base - delta;
    const { options, correctIndex } = buildNumericOptions(ans, [-4, -2, -1, 1, 2, 4], 2, String, rng);
    return {
      id: `g1:nbr:cmp:${base}:${isMore ? '+' : '-'}:${delta}`,
      templateId: 'g1_nbr_more_less',
      profile: 'linas',
      grade: 1,
      subject: 'math',
      category: 'math_neighbors_1',
      topicLabel: 'Daugiau / mažiau',
      inputType: 'number',
      prompt: isMore
        ? `Koks skaičius yra ${delta} DAUGIAU nei ${base}?`
        : `Koks skaičius yra ${delta} MAŽIAU nei ${base}?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      explanation: isMore ? `${base} + ${delta} = ${ans}.` : `${base} − ${delta} = ${ans}.`
    };
  }

  // 7. math_odd_even_1: lyginis ar nelyginis / kiek lyginių / ar suma lyginė
  function genOddEven(rng) {
    const mode = randInt(0, 2, rng);
    if (mode === 0) {
      const wantEven = rng() < 0.5;
      const evenPool = shuffle([12, 14, 16, 18, 20, 22, 24, 26, 28, 34, 46, 58], rng);
      const oddPool = shuffle([11, 13, 15, 17, 19, 21, 23, 25, 27, 35, 47, 59], rng);
      const correct = wantEven ? evenPool[0] : oddPool[0];
      const wrongs = (wantEven ? oddPool : evenPool).slice(0, 3);
      return makeChoiceTask({
        id: `g1:oe:pick:${wantEven ? 'e' : 'o'}:${correct}:${wrongs.join(',')}`,
        templateId: 'g1_odd_even_pick',
        grade: 1,
        profile: 'linas',
        subject: 'math',
        category: 'math_odd_even_1',
        topicLabel: 'Lyginiai ir nelyginiai',
        inputType: 'choice',
        prompt: wantEven
          ? `Kuris iš šių skaičių yra LYGINIS?\n(${shuffle([correct, ...wrongs], rng).join(', ')})`
          : `Kuris iš šių skaičių yra NELYGINIS?\n(${shuffle([correct, ...wrongs], rng).join(', ')})`,
        correctStr: String(correct),
        wrongList: wrongs.map(String),
        explanation: wantEven
          ? `${correct} baigiasi lyginiu skaitmeniu, todėl yra lyginis.`
          : `${correct} baigiasi nelyginiu skaitmeniu, todėl yra nelyginis.`,
        rng
      });
    }
    if (mode === 1) {
      const evens = randInt(1, 4, rng);
      const odds = 5 - evens;
      const evenNums = shuffle([12, 14, 16, 18, 22, 24, 28, 30, 42], rng).slice(0, evens);
      const oddNums = shuffle([11, 13, 15, 17, 19, 23, 25, 31, 43], rng).slice(0, odds);
      const row = shuffle([...evenNums, ...oddNums], rng);
      const askEven = rng() < 0.5;
      const ans = askEven ? evens : odds;
      const { options, correctIndex } = buildNumericOptions(ans, [-1, 1, 2, 3], 0, String, rng);
      return {
        id: `g1:oe:cnt:${row.join(',')}:${askEven ? 'e' : 'o'}`,
        templateId: 'g1_odd_even_count',
        profile: 'linas',
        grade: 1,
        subject: 'math',
        category: 'math_odd_even_1',
        topicLabel: 'Lyginiai ir nelyginiai',
        inputType: 'number',
        prompt: `Kiek ${askEven ? 'LYGINIŲ' : 'NELYGINIŲ'} skaičių yra šioje eilutėje?\n${row.join(', ')}`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(ans),
        explanation: askEven
          ? `Lyginiai yra ${evenNums.join(', ')} – iš viso ${ans}.`
          : `Nelyginiai yra ${oddNums.join(', ')} – iš viso ${ans}.`
      };
    }
    const a = randInt(5, 14, rng);
    const b = randInt(5, 14, rng);
    const sum = a + b;
    const isEven = sum % 2 === 0;
    return buildTrueFalseTask({
      id: `g1:oe:sum:${a}+${b}`,
      templateId: 'g1_odd_even_sum_tf',
      grade: 1,
      profile: 'linas',
      subject: 'math',
      category: 'math_odd_even_1',
      topicLabel: 'Sumos lyginumas',
      statement: `Skaičių ${a} + ${b} suma yra LYGINIS skaičius.`,
      isTrue: isEven,
      explanation: `${a} + ${b} = ${sum}. Skaičius ${sum} yra ${isEven ? 'lyginis' : 'nelyginis'}.`
    });
  }

  // 8. math_number_line_1: SVG skaičių tiesė su dviem šuoliais
  function genNumberLine(rng, difficulty) {
    const jumpers = ['Varlytė', 'Zuikis', 'Kengūra', 'Žiogas', 'Voveraitė'];
    const jumper = pick(jumpers, rng);
    const maxLim = difficulty === 'hard' ? 25 : 20;
    const addFirst = rng() < 0.55;
    let start, d1, d2, mid, ans;

    if (addFirst) {
      start = randInt(3, 9, rng);
      d1 = randInt(Math.max(4, 11 - start), Math.min(9, maxLim - start), rng);
      mid = start + d1;
      d2 = -randInt(2, Math.min(8, mid - 2), rng);
      ans = mid + d2;
    } else {
      start = randInt(11, maxLim - 3, rng);
      d1 = -randInt(3, Math.min(8, start - 3), rng);
      mid = start + d1;
      d2 = randInt(3, Math.min(9, maxLim - mid), rng);
      ans = mid + d2;
    }

    const fmtJump = (d) => (d >= 0 ? `pirmyn +${d}` : `atgal ${d}`);
    const prompt = `${jumper} ant skaičių tiesės startuoja ties ${start}. Pirmiausia šoka ${fmtJump(d1)}, o paskui ${fmtJump(d2)}. Ties kuriuo skaičiumi sustos?`;
    const { options, correctIndex } = buildNumericOptions(ans, [-3, -2, -1, 1, 2, 3], 1, String, rng);
    return {
      id: `g1:nl:${jumper}:${start}:${d1}:${d2}`,
      templateId: 'g1_number_line',
      profile: 'linas',
      grade: 1,
      subject: 'math',
      category: 'math_number_line_1',
      topicLabel: 'Skaičių tiesė (SVG)',
      inputType: 'number',
      prompt,
      visualSpec: { type: 'number_line', min: 0, max: maxLim, start, jumps: [{ delta: d1 }, { delta: d2 }] },
      options,
      correctIndex,
      correctValue: String(ans),
      explanation: `1) ${start} ${d1 >= 0 ? '+' : '−'} ${Math.abs(d1)} = ${mid}. 2) ${mid} ${d2 >= 0 ? '+' : '−'} ${Math.abs(d2)} = ${ans}.`
    };
  }

  // 9. math_pyramid_1: SVG 3 arba 6 langelių skaičių piramidė
  function genPyramid(rng, difficulty) {
    const useSix = difficulty === 'hard' || rng() < 0.55;
    if (!useSix) {
      const b1 = randInt(4, 10, rng);
      const b2 = randInt(4, 10, rng);
      const top = b1 + b2;
      const askTop = rng() < 0.5;
      const ans = askTop ? top : b2;
      const rows = askTop ? [['?'], [b1, b2]] : [[top], [b1, '?']];
      const rowText = `[${rows[0].join(', ')}] / [${rows[1].join(', ')}]`;
      const lead = pick([
        'Piramidėje viršutinis langelis yra dviejų apatinių SUMA.',
        'Suskaičiuok trūkstamą skaičių piramidėje (viršus = apačių suma).',
        'Užpildyk skaičių piramidę (du apatiniai sudaro viršutinį).'
      ], rng);
      const { options, correctIndex } = buildNumericOptions(ans, [-3, -2, -1, 1, 2, 3], 1, String, rng);
      return {
        id: `g1:pyr3:${b1}:${b2}:${askTop ? 't' : 'b'}`,
        templateId: 'g1_pyramid_3',
        profile: 'linas',
        grade: 1,
        subject: 'math',
        category: 'math_pyramid_1',
        topicLabel: 'Skaičių piramidė (SVG)',
        inputType: 'number',
        prompt: `${lead}\nPiramidė ${rowText}: koks skaičius vietoj „?“?`,
        visualSpec: { type: 'pyramid', rows },
        options,
        correctIndex,
        correctValue: String(ans),
        explanation: askTop ? `${b1} + ${b2} = ${top}.` : `${top} − ${b1} = ${b2}.`
      };
    }

    const b1 = randInt(2, 6, rng);
    const b2 = randInt(2, 6, rng);
    const b3 = randInt(2, 6, rng);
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
      explanation = `${b2} + ${b3} = ${m2} (ir ${top} − ${m1} = ${m2}).`;
    } else {
      rows = [[top], [m1, m2], [b1, b2, '?']];
      ans = b3;
      explanation = `${m2} − ${b2} = ${b3}.`;
    }
    const rowText = `[${rows[0].join(', ')}] / [${rows[1].join(', ')}] / [${rows[2].join(', ')}]`;
    const lead = pick([
      'Skaičių piramidėje viršutinis langelis lygus dviejų apatinių sumai.',
      'Rask pasislėpusį skaičių 3 aukštų piramidėje.',
      'Apskaičiuok trūkstamą piramidės langelį (viršuje – dviejų po juo suma).'
    ], rng);
    const { options, correctIndex } = buildNumericOptions(ans, [-3, -2, -1, 1, 2, 3], 1, String, rng);
    return {
      id: `g1:pyr6:${b1}:${b2}:${b3}:m${askMode}`,
      templateId: 'g1_pyramid_6',
      profile: 'linas',
      grade: 1,
      subject: 'math',
      category: 'math_pyramid_1',
      topicLabel: 'Skaičių piramidė (SVG)',
      inputType: 'number',
      prompt: `${lead}\nPiramidė (${rowText}) → kiek yra „?“?`,
      visualSpec: { type: 'pyramid', rows },
      options,
      correctIndex,
      correctValue: String(ans),
      explanation
    };
  }

  // 10. math_sequence_1: trūkstamas skaičius gale arba VIDURYJE
  function genSequence(rng, difficulty) {
    const step = pick([2, 3, 4, 5, -2, -3, -4], rng);
    const start = step > 0 ? randInt(2, 14, rng) : randInt(18, difficulty === 'hard' ? 32 : 24, rng);
    const seq = [0, 1, 2, 3, 4].map((i) => start + step * i);
    const missingIdx = rng() < 0.55 ? randInt(1, 3, rng) : 4;
    const ans = seq[missingIdx];
    const display = seq.map((v, i) => (i === missingIdx ? '[ ? ]' : String(v))).join(', ');
    const { options, correctIndex } = buildNumericOptions(ans, [-4, -2, -1, 1, 2, 4], 1, String, rng);
    return {
      id: `g1:seq:${start}:${step}:idx${missingIdx}`,
      templateId: 'g1_sequence',
      profile: 'linas',
      grade: 1,
      subject: 'logic',
      category: 'math_sequence_1',
      topicLabel: 'Skaičių sekos',
      inputType: 'number',
      prompt: `Atrask dėsnį ir įrašyk praleistą skaičių:\n${display}`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      explanation: `Kiekvienas žingsnis kinta po ${step > 0 ? `+${step}` : step}, todėl vietoj [ ? ] yra ${ans}.`
    };
  }

  // 11. scales_1: a + b = c + ? ARBA 2 vienodi kubai = 2*x kg -> kiek 1?
  function genScales(rng, difficulty) {
    const mode = randInt(0, 2, rng);
    if (mode === 0) {
      const oneWeight = randInt(4, difficulty === 'hard' ? 12 : 9, rng);
      const total = oneWeight * 2;
      const itemLabel = pick(['2 vienodi kubai', '2 vienodi maišai', '2 vienodos dėžės'], rng);
      const icon = pick(['🟦', '📦', '🎒'], rng);
      const { options, correctIndex } = buildNumericOptions(oneWeight, [-3, -2, -1, 1, 2, 3], 1, String, rng);
      return {
        id: `g1:scalePair:${oneWeight}:${icon}`,
        templateId: 'g1_scale_identical',
        profile: 'linas',
        grade: 1,
        subject: 'math',
        category: 'scales_1',
        topicLabel: 'Svarstyklių pusiausvyra',
        inputType: 'number',
        prompt: `Svarstyklės pusiausvyroje: kairėje ${itemLabel} sveria ${total} kg. Kiek kilogramų sveria 1 toks daiktas?`,
        visualSpec: { type: 'scale', left: [icon, icon], right: [total], unit: 'kg' },
        options,
        correctIndex,
        correctValue: String(oneWeight),
        explanation: `${total} kg padalijus po lygiai į 2 lygias dalis gauname ${oneWeight} kg.`
      };
    }

    const a = randInt(4, 11, rng);
    const b = randInt(4, 11, rng);
    const total = a + b;
    const c = randInt(3, total - 3, rng);
    const x = total - c;
    const { options, correctIndex } = buildNumericOptions(x, [-3, -2, -1, 1, 2, 3], 1, String, rng);
    return {
      id: `g1:scale2:${a}+${b}=${c}`,
      templateId: 'g1_scale_two',
      profile: 'linas',
      grade: 1,
      subject: 'math',
      category: 'scales_1',
      topicLabel: 'Svarstyklių pusiausvyra',
      inputType: 'number',
      prompt: `Svarstyklės pusiausvyroje (${a} kg + ${b} kg = ${c} kg + ?). Kiek kg paslėpta po „?“?`,
      visualSpec: { type: 'scale', left: [a, b], right: [c, '?'], unit: 'kg' },
      options,
      correctIndex,
      correctValue: String(x),
      explanation: `Kairėje: ${a} + ${b} = ${total} kg. Dešinėje trūksta: ${total} − ${c} = ${x} kg.`
    };
  }

  // 12. clock_read_1: pilnos ir pusės valandos su įvairiomis situacijomis
  function genClockRead(rng) {
    const h = randInt(1, 12, rng);
    const isHalf = rng() < 0.45;
    const m = isHalf ? 30 : 0;
    const ans = isHalf ? `${h}:30` : `${h}:00`;
    const name = pick(LT_NAMES, rng);
    const activity = pick([
      'pietus',
      'dailės būrelį',
      'pasivaikščiojimą miške',
      'knygos skaitymą',
      'sporto treniruotę',
      'vakarienę',
      'žaidimą su konstruktoriumi',
      'pusryčius'
    ], rng);
    const places = ['virtuvėje', 'klasėje', 'kambaryje', 'stotyje', 'bibliotekoje'];
    const prompt = `${name} pažiūrėjo į laikrodį ${pick(places, rng)} prieš ${activity}. Kiek laiko rodo laikrodis?`;
    const wrongPool = [
      `${(h % 12) + 1}:${isHalf ? '30' : '00'}`,
      `${h}:${isHalf ? '00' : '30'}`,
      `${h === 1 ? 12 : h - 1}:${isHalf ? '30' : '00'}`
    ];
    return makeChoiceTask({
      id: `g1:clkR:${h}:${m}:${name}`,
      templateId: 'g1_clock_read',
      grade: 1,
      profile: 'linas',
      subject: 'math',
      category: 'clock_read_1',
      topicLabel: 'Laikrodžio skaitymas (SVG)',
      inputType: 'choice',
      prompt,
      visualSpec: { type: 'clock', hours: h, minutes: m },
      correctStr: ans,
      wrongList: wrongPool,
      explanation: `Valandinė rodyklė ties ${h}, minutinė ties ${isHalf ? '6 (30 min.)' : '12 (00 min.)'} → ${ans}.`,
      rng
    });
  }

  // 13. clock_elapsed_1: praėjęs arba buvęs laikas
  function genClockElapsed(rng) {
    const h = randInt(1, 12, rng);
    const isHalf = rng() < 0.35;
    const m = isHalf ? 30 : 0;
    const delta = randInt(2, 5, rng);
    const forward = rng() < 0.6;
    const startStr = isHalf ? `${h}:30` : `${h}:00`;
    const endH = forward ? ((h - 1 + delta) % 12) + 1 : ((h - 1 - delta + 12) % 12) + 1;
    const ans = isHalf ? `${endH}:30` : `${endH}:00`;
    const minStr = isHalf ? '30' : '00';
    const wrongs = [
      `${((endH % 12) + 1)}:${minStr}`,
      `${endH === 1 ? 12 : endH - 1}:${minStr}`,
      `${endH}:${isHalf ? '00' : '30'}`
    ];
    const prompt = forward
      ? `Dabar laikrodis rodo ${startStr}. Kiek bus po ${delta} val.?`
      : `Dabar laikrodis rodo ${startStr}. Kiek laiko buvo prieš ${delta} val.?`;
    return makeChoiceTask({
      id: `g1:clkE:${h}:${m}:${forward ? '+' : '-'}${delta}`,
      templateId: 'g1_clock_elapsed',
      grade: 1,
      profile: 'linas',
      subject: 'math',
      category: 'clock_elapsed_1',
      topicLabel: 'Praėjęs laikas (SVG)',
      inputType: 'choice',
      prompt,
      visualSpec: { type: 'clock', hours: h, minutes: m },
      correctStr: ans,
      wrongList: wrongs,
      explanation: forward
        ? `Prie ${startStr} pridėjus ${delta} val., bus ${ans}.`
        : `Nuo ${startStr} atėmus ${delta} val., buvo ${ans}.`,
      rng
    });
  }

  // 14. calendar_days_1: savaitės dienos ir mėnesiai
  function genCalendarDays(rng) {
    const days = ['Pirmadienis', 'Antradienis', 'Trečiadienis', 'Ketvirtadienis', 'Penktadienis', 'Šeštadienis', 'Sekmadienis'];
    const months = ['Sausis', 'Vasaris', 'Kovas', 'Balandis', 'Gegužė', 'Birželis', 'Liepa', 'Rugpjūtis', 'Rugsėjis', 'Spalis', 'Lapkritis', 'Gruodis'];

    if (rng() < 0.62) {
      const idx = randInt(0, 6, rng);
      const offset = randInt(2, 5, rng);
      const forward = rng() < 0.6;
      const targetIdx = forward ? (idx + offset) % 7 : (idx - offset + 7) % 7;
      const ans = days[targetIdx];
      return makeChoiceTask({
        id: `g1:calD:${idx}:${forward ? '+' : '-'}${offset}`,
        templateId: 'g1_calendar_days',
        grade: 1,
        profile: 'linas',
        subject: 'logic',
        category: 'calendar_days_1',
        topicLabel: 'Savaitės dienos',
        inputType: 'choice',
        prompt: forward
          ? `Šiandien yra ${days[idx].toLowerCase()}. Kokia savaitės diena bus po ${offset} dienų?`
          : `Šiandien yra ${days[idx].toLowerCase()}. Kokia savaitės diena buvo prieš ${offset} dienas?`,
        correctStr: ans,
        wrongList: days.filter((d) => d !== ans),
        explanation: `${days[idx]} ${forward ? `+ ${offset}` : `− ${offset}`} d. → ${ans}.`,
        rng
      });
    }

    const mIdx = randInt(0, 11, rng);
    const offset = randInt(1, 3, rng);
    const forward = rng() < 0.6;
    const tIdx = forward ? (mIdx + offset) % 12 : (mIdx - offset + 12) % 12;
    const ans = months[tIdx];
    return makeChoiceTask({
      id: `g1:calM:${mIdx}:${forward ? '+' : '-'}${offset}`,
      templateId: 'g1_calendar_months',
      grade: 1,
      profile: 'linas',
      subject: 'logic',
      category: 'calendar_days_1',
      topicLabel: 'Metų mėnesiai',
      inputType: 'choice',
      prompt: forward
        ? `Dabar yra ${months[mIdx].toLowerCase()}. Koks mėnuo bus po ${offset} mėn.?`
        : `Dabar yra ${months[mIdx].toLowerCase()}. Koks mėnuo buvo prieš ${offset} mėn.?`,
      correctStr: ans,
      wrongList: shuffle(months.filter((m) => m !== ans), rng).slice(0, 3),
      explanation: `Mėnesių eilėje (${months[mIdx]} ${forward ? '+' : '−'} ${offset}) yra ${ans}.`,
      rng
    });
  }

  // 15. eco_change_1: 2 prekės + grąža iš 10 € / 20 €
  function genEcoChange(rng, difficulty) {
    const item1 = pick(ECO_ITEMS, rng);
    let item2 = pick(ECO_ITEMS, rng);
    if (item2 === item1) item2 = 'Knygelė';
    const paid = pick(difficulty === 'hard' ? [15, 20] : [10, 15, 20], rng);
    const p1 = paid === 10 ? randInt(2, 5, rng) : randInt(3, 8, rng);
    const p2 = paid === 10 ? randInt(2, Math.min(4, paid - p1 - 1), rng) : randInt(2, Math.min(8, paid - p1 - 2), rng);
    const sum = p1 + p2;
    const change = paid - sum;
    const { options, correctIndex } = buildNumericOptions(change, [-3, -2, -1, 1, 2, 3], 1, String, rng);
    return {
      id: `g1:ecoChg:${item1}:${p1}:${item2}:${p2}:${paid}`,
      templateId: 'g1_eco_change',
      profile: 'linas',
      grade: 1,
      subject: 'economics',
      category: 'eco_change_1',
      topicLabel: 'Parduotuvė ir grąža (SVG)',
      inputType: 'number',
      prompt: `Perki prekes: ${item1.toLowerCase()} (${p1} €) ir ${item2.toLowerCase()} (${p2} €). Kasininkui duodi ${paid} €. Kiek eurų grąžos gausi?`,
      visualSpec: {
        type: 'money',
        mode: 'two_step_change',
        paid,
        items: [
          { label: item1, price: p1 },
          { label: item2, price: p2 }
        ]
      },
      options,
      correctIndex,
      correctValue: String(change),
      explanation: `1) Pirkiniai: ${p1} + ${p2} = ${sum} €. 2) Grąža: ${paid} − ${sum} = ${change} €.`
    };
  }

  // 16. eco_enough_1: ar užteks M € / kiek trūks / kiek liks
  function genEcoEnough(rng) {
    const name = pick(LT_NAMES, rng);
    const item1 = pick(ECO_ITEMS, rng);
    let item2 = pick(ECO_ITEMS, rng);
    if (item2 === item1) item2 = 'Bandelė';
    const p1 = randInt(4, 11, rng);
    const p2 = randInt(4, 10, rng);
    const cost = p1 + p2;
    const enough = rng() < 0.5;
    const money = enough ? cost + randInt(1, 6, rng) : Math.max(5, cost - randInt(1, 5, rng));
    const askTF = rng() < 0.45;

    if (askTF) {
      return buildTrueFalseTask({
        id: `g1:ecoEnTF:${name}:${money}:${p1}:${p2}`,
        templateId: 'g1_eco_enough_tf',
        grade: 1,
        profile: 'linas',
        subject: 'economics',
        category: 'eco_enough_1',
        topicLabel: 'Ar užteks pinigų?',
        statement: `${name} turi ${money} €. Jam tikrai užteks nusipirkti ${item1.toLowerCase()} (${p1} €) ir ${item2.toLowerCase()} (${p2} €).`,
        isTrue: enough,
        visualSpec: {
          type: 'money',
          mode: 'sum',
          items: [
            { label: item1, price: p1 },
            { label: item2, price: p2 }
          ]
        },
        explanation: `Pirkiniai kainuoja ${p1} + ${p2} = ${cost} €, o ${name} turi ${money} € → ${enough ? 'užteks' : 'pritrūks'}.`
      });
    }

    const diff = Math.abs(money - cost);
    const { options, correctIndex } = buildNumericOptions(diff, [-3, -2, -1, 1, 2, 3], 1, String, rng);
    return {
      id: `g1:ecoEnNum:${name}:${money}:${p1}:${p2}`,
      templateId: 'g1_eco_enough_num',
      profile: 'linas',
      grade: 1,
      subject: 'economics',
      category: 'eco_enough_1',
      topicLabel: 'Pinigų planavimas',
      inputType: 'number',
      prompt: enough
        ? `${name} turi ${money} €. Parduotuvėje perka ${item1.toLowerCase()} (${p1} €) ir ${item2.toLowerCase()} (${p2} €). Kiek eurų LIKS po pirkinių?`
        : `${name} nori nusipirkti ${item1.toLowerCase()} (${p1} €) ir ${item2.toLowerCase()} (${p2} €), bet turi tik ${money} €. Kiek eurų DAR TRŪKSTA?`,
      visualSpec: {
        type: 'money',
        mode: 'sum',
        items: [
          { label: item1, price: p1 },
          { label: item2, price: p2 }
        ]
      },
      options,
      correctIndex,
      correctValue: String(diff),
      explanation: `1) Kaina: ${p1} + ${p2} = ${cost} €. 2) Skirtumas: ${diff} €.`
    };
  }

  // 17. eco_coins_1: SVG monetos 1€ ir 2€ (ir kiek trūksta)
  function genEcoCoins(rng) {
    const coins = [];
    const count = randInt(4, 7, rng);
    let sum = 0;
    for (let i = 0; i < count; i += 1) {
      const c = i === 0 && rng() < 0.25 ? 5 : rng() < 0.5 ? 2 : 1;
      coins.push(c);
      sum += c;
    }
    const askMissing = rng() < 0.5;
    if (askMissing) {
      const target = sum + randInt(2, 6, rng);
      const ans = target - sum;
      const item = pick(ECO_ITEMS, rng);
      const { options, correctIndex } = buildNumericOptions(ans, [-2, -1, 1, 2, 3], 1, String, rng);
      return {
        id: `g1:coinsMiss:${coins.join(',')}:${target}`,
        templateId: 'g1_coins_missing',
        profile: 'linas',
        grade: 1,
        subject: 'economics',
        category: 'eco_coins_1',
        topicLabel: 'Eurų monetos (SVG)',
        inputType: 'number',
        prompt: `${item} kainuoja ${target} €. Paveikslėlyje matai savo pinigus. Kiek dar eurų TRŪKSTA?`,
        visualSpec: { type: 'money', mode: 'coins', coins },
        options,
        correctIndex,
        correctValue: String(ans),
        explanation: `Turimi pinigai: ${coins.join(' + ')} = ${sum} €. Trūksta: ${target} − ${sum} = ${ans} €.`
      };
    }
    const { options, correctIndex } = buildNumericOptions(sum, [-3, -2, -1, 1, 2, 3], 1, String, rng);
    return {
      id: `g1:coinsTot:${coins.join(',')}`,
      templateId: 'g1_coins_total',
      profile: 'linas',
      grade: 1,
      subject: 'economics',
      category: 'eco_coins_1',
      topicLabel: 'Eurų skaičiavimas (SVG)',
      inputType: 'number',
      prompt: 'Suskaičiuok, kiek IŠ VISO eurų yra pavaizduota kortelėje:',
      visualSpec: { type: 'money', mode: 'coins', coins },
      options,
      correctIndex,
      correctValue: String(sum),
      explanation: `${coins.join(' + ')} = ${sum} €.`
    };
  }

  // 18. geo_shapes_1: figūros (pavadinimas, kampai, kraštinės, maišytų figūrų skaičiavimas)
  function genGeoShapes(rng) {
    const shapes = [
      { key: 'triangle', name: 'Trikampis', pluralAcc: 'trikampių', corners: 3, sides: 3 },
      { key: 'square', name: 'Kvadratas', pluralAcc: 'kvadratų', corners: 4, sides: 4 },
      { key: 'rectangle', name: 'Stačiakampis', pluralAcc: 'stačiakampių', corners: 4, sides: 4 },
      { key: 'circle', name: 'Skritulys', pluralAcc: 'skritulių', corners: 0, sides: 0 },
      { key: 'pentagon', name: 'Penkiakampis', pluralAcc: 'penkiakampių', corners: 5, sides: 5 },
      { key: 'hexagon', name: 'Šešiakampis', pluralAcc: 'šešiakampių', corners: 6, sides: 6 }
    ];
    const target = pick(shapes, rng);
    const mode = randInt(0, 2, rng);

    if (mode === 0) {
      const prompt = pick([
        'Kaip vadinasi ši geometrinė figūra?',
        'Atpažink ekrane pavaizduotą figūrą:'
      ], rng);
      return makeChoiceTask({
        id: `g1:shName:${target.key}`,
        templateId: 'g1_geo_name',
        grade: 1,
        profile: 'linas',
        subject: 'math',
        category: 'geo_shapes_1',
        topicLabel: 'Geometrinės figūros (SVG)',
        inputType: 'choice',
        prompt,
        visualSpec: { type: 'shape_single', shape: target.key },
        correctStr: target.name,
        wrongList: shuffle(shapes.filter((s) => s.key !== target.key).map((s) => s.name), rng).slice(0, 3),
        explanation: `Tai ${target.name.toLowerCase()} (turi ${target.corners} kampų).`,
        rng
      });
    }

    if (mode === 1) {
      const askCorners = rng() < 0.5;
      const ans = askCorners ? target.corners : target.sides;
      const { options, correctIndex } = buildNumericOptions(ans, [-2, -1, 1, 2, 3], 0, String, rng);
      return {
        id: `g1:shAttr:${target.key}:${askCorners ? 'c' : 's'}`,
        templateId: 'g1_geo_attr',
        profile: 'linas',
        grade: 1,
        subject: 'math',
        category: 'geo_shapes_1',
        topicLabel: 'Figūros kampai ir kraštinės',
        inputType: 'number',
        prompt: askCorners
          ? `Kiek KAMPŲ turi pavaizduotas ${target.name.toLowerCase()}?`
          : `Kiek KRAŠTINIŲ turi pavaizduotas ${target.name.toLowerCase()}?`,
        visualSpec: { type: 'shape_single', shape: target.key },
        options,
        correctIndex,
        correctValue: String(ans),
        explanation: `${target.name} turi ${ans} ${askCorners ? 'kampus' : 'kraštines'}.`
      };
    }

    const targetCount = randInt(3, 6, rng);
    const otherCount = randInt(3, 5, rng);
    const others = shapes.filter((s) => s.key !== target.key);
    const arr = [
      ...Array.from({ length: targetCount }, () => target.key),
      ...Array.from({ length: otherCount }, () => pick(others, rng).key)
    ];
    const mixed = shuffle(arr, rng);
    const { options, correctIndex } = buildNumericOptions(targetCount, [-2, -1, 1, 2, 3], 1, String, rng);
    return {
      id: `g1:shMix:${target.key}:${targetCount}:${otherCount}`,
      templateId: 'g1_geo_count_type',
      profile: 'linas',
      grade: 1,
      subject: 'math',
      category: 'geo_shapes_1',
      topicLabel: 'Figūrų paieška (SVG)',
      inputType: 'number',
      prompt: `Suskaičiuok, kiek TIK ${target.pluralAcc} yra šiame piešinyje:`,
      visualSpec: { type: 'shapes_count', shapes: mixed },
      options,
      correctIndex,
      correctValue: String(targetCount),
      explanation: `Atidžiai suskaičiavus matyti ${targetCount} ${target.pluralAcc}.`
    };
  }

  // 19. geo_grid_count_1: SVG tinklelis rows x cols
  function genGridCount(rng, difficulty) {
    const rows = randInt(2, difficulty === 'hard' ? 5 : 4, rng);
    const cols = randInt(3, 5, rng);
    const ans = rows * cols;
    const themes = [
      { color: '#38bdf8', prompt: `Langų tinklelyje yra ${rows} eilės po ${cols} langelius. Kiek langelių IŠ VISO?` },
      { color: '#f59e0b', prompt: `Plytelėje yra ${rows} eilės po ${cols} šokolado gabalėlius. Kiek gabalėlių iš viso?` },
      { color: '#34d399', prompt: `Darže pasodinta ${rows} lysvės po ${cols} braškių kerus. Kiek kerų iš viso?` },
      { color: '#a78bfa', prompt: `Suskaičiuok spalvotas kaladėles: matome ${rows} eiles po ${cols}. Kiek iš viso?` }
    ];
    const th = pick(themes, rng);
    const { options, correctIndex } = buildNumericOptions(ans, [-4, -2, -1, 1, 2, 4], 4, String, rng);
    return {
      id: `g1:grid:${rows}x${cols}:${th.color}`,
      templateId: 'g1_grid_count',
      profile: 'linas',
      grade: 1,
      subject: 'math',
      category: 'geo_grid_count_1',
      topicLabel: 'Langeliai ir eilės (SVG)',
      inputType: 'number',
      prompt: th.prompt,
      visualSpec: { type: 'grid_count', rows, cols, color: th.color },
      options,
      correctIndex,
      correctValue: String(ans),
      explanation: `Sudėję ${rows} eiles po ${cols} gauname ${ans}.`
    };
  }

  // 20. measure_ruler_1: SVG liniuotė su poslinkiu (startCm != 0)
  function genMeasureRuler(rng) {
    const startCm = randInt(1, 4, rng);
    const len = randInt(4, 10, rng);
    const endCm = startCm + len;
    const item = pick([
      { label: 'pieštukas', color: '#fbbf24' },
      { label: 'kreidelė', color: '#38bdf8' },
      { label: 'šakelė', color: '#34d399' },
      { label: 'teptukas', color: '#fb7185' },
      { label: 'kaspinas', color: '#c084fc' }
    ], rng);
    const { options, correctIndex } = buildNumericOptions(len, [-3, -2, -1, 1, 2, 3], 1, String, rng);
    return {
      id: `g1:rul:${item.label}:${startCm}:${endCm}`,
      templateId: 'g1_measure_ruler',
      profile: 'linas',
      grade: 1,
      subject: 'math',
      category: 'measure_ruler_1',
      topicLabel: 'Matavimas liniuote (SVG)',
      inputType: 'number',
      prompt: `Atidžiai pažiūrėk į liniuotę! ${item.label.charAt(0).toUpperCase() + item.label.slice(1)} pridėtas nuo ${startCm} cm iki ${endCm} cm. Koks tikrasis jo ilgis (cm)?`,
      visualSpec: { type: 'ruler', startCm, endCm, itemLabel: item.label, color: item.color },
      options,
      correctIndex,
      correctValue: String(len),
      explanation: `Iš pabaigos skaičiaus atimame pradžią: ${endCm} cm − ${startCm} cm = ${len} cm.`
    };
  }

  // 21. word_problem_1: 8+ skirtingų siužetų × vardai × skaičiai
  function genWordProblem(rng, difficulty) {
    const name = pick(LT_NAMES, rng);
    const maxLim = difficulty === 'hard' ? 28 : 20;
    const tpl = randInt(0, 7, rng);
    let prompt = '';
    let ans = 0;
    let explanation = '';
    let key = '';

    if (tpl === 0) {
      const a = randInt(9, difficulty === 'hard' ? 18 : 15, rng);
      const b = randInt(3, Math.min(8, a - 3), rng);
      const c = randInt(3, Math.min(9, maxLim - (a - b)), rng);
      ans = a - b + c;
      key = `birds:${a}:${b}:${c}`;
      prompt = `Ant medžio šakos tupėjo ${a} paukščių. ${b} nuskrido, o netrukus atskrido dar ${c}. Kiek paukščių dabar ant šakos?`;
      explanation = `1) ${a} − ${b} = ${a - b}. 2) ${a - b} + ${c} = ${ans}.`;
    } else if (tpl === 1) {
      const a = randInt(6, 12, rng);
      const b = randInt(4, Math.min(9, maxLim - a), rng);
      const c = randInt(3, Math.min(9, a + b - 2), rng);
      ans = a + b - c;
      key = `train:${a}:${b}:${c}:${name}`;
      prompt = `${name} matė traukinio vagoną su ${a} keleiviais. Stotyje įlipo ${b}, o išlipo ${c} keleiviai. Kiek keleivių liko?`;
      explanation = `1) ${a} + ${b} = ${a + b}. 2) ${a + b} − ${c} = ${ans}.`;
    } else if (tpl === 2) {
      const a = randInt(7, 13, rng);
      const b = randInt(4, Math.min(8, maxLim - a), rng);
      const c = randInt(3, Math.min(8, a + b - 2), rng);
      ans = a + b - c;
      key = `apples:${a}:${b}:${c}:${name}`;
      prompt = `${name} priskynė ${a} raudonus ir ${b} žalius obuolius. ${c} obuolius suvalgė šeima. Kiek obuolių liko?`;
      explanation = `1) ${a} + ${b} = ${a + b}. 2) ${a + b} − ${c} = ${ans}.`;
    } else if (tpl === 3) {
      const a = randInt(11, difficulty === 'hard' ? 20 : 17, rng);
      const b = randInt(4, Math.min(8, a - 3), rng);
      const c = randInt(3, Math.min(8, maxLim - (a - b)), rng);
      ans = a - b + c;
      key = `blocks:${a}:${b}:${c}:${name}`;
      prompt = `Dėžutėje buvo ${a} kaladėlės. ${name} pastatė bokštą iš ${b} kaladėlių, o vėliau pridėjo ${c} naujas. Kiek kaladėlių dabar?`;
      explanation = `1) ${a} − ${b} = ${a - b}. 2) ${a - b} + ${c} = ${ans}.`;
    } else if (tpl === 4) {
      const a = randInt(6, 12, rng);
      const b = randInt(5, Math.min(9, maxLim - a), rng);
      const c = randInt(2, Math.min(7, a + b - 3), rng);
      ans = a + b - c;
      key = `stickers:${a}:${b}:${c}:${name}`;
      prompt = `${name} turėjo ${a} lipdukus. Draugas padovanojo ${b}, bet ${c} užklijavo į albumą. Kiek lipdukų liko?`;
      explanation = `1) ${a} + ${b} = ${a + b}. 2) ${a + b} − ${c} = ${ans}.`;
    } else if (tpl === 5) {
      const a = randInt(10, difficulty === 'hard' ? 19 : 16, rng);
      const b = randInt(4, Math.min(8, a - 2), rng);
      const c = randInt(3, Math.min(9, maxLim - (a - b)), rng);
      ans = a - b + c;
      key = `bus:${a}:${b}:${c}`;
      prompt = `Autobuse važiavo ${a} vaikai. Stotelėje ${b} išlipo, o ${c} įlipo. Kiek vaikų dabar autobuse?`;
      explanation = `1) ${a} − ${b} = ${a - b}. 2) ${a - b} + ${c} = ${ans}.`;
    } else if (tpl === 6) {
      const d1 = randInt(4, 8, rng);
      const d2 = randInt(4, 8, rng);
      const rem = randInt(3, difficulty === 'hard' ? 10 : 7, rng);
      const total = d1 + d2 + rem;
      ans = rem;
      key = `pages:${total}:${d1}:${d2}:${name}`;
      prompt = `Knygoje yra ${total} psl. ${name} vakar perskaitė ${d1} psl., o šiandien dar ${d2} psl. Kiek puslapių liko?`;
      explanation = `1) ${d1} + ${d2} = ${d1 + d2}. 2) ${total} − ${d1 + d2} = ${ans}.`;
    } else {
      const a = randInt(4, 9, rng);
      const c = randInt(2, a + 2, rng);
      ans = a + a - c;
      key = `flowers:${a}:${c}:${name}`;
      prompt = `${name} pasodino ${a} tulpes, o mama – tiek pat. ${c} tulpes nuskynė puokštei. Kiek tulpių liko darželyje?`;
      explanation = `1) ${a} + ${a} = ${a * 2}. 2) ${a * 2} − ${c} = ${ans}.`;
    }

    const { options, correctIndex } = buildNumericOptions(ans, [-4, -3, -2, -1, 1, 2, 3, 4], 1, String, rng);
    return {
      id: `g1:wp2:${key}`,
      templateId: 'g1_word_problem',
      profile: 'linas',
      grade: 1,
      subject: 'math',
      category: 'word_problem_1',
      topicLabel: '2 veiksmų tekstinis uždavinys',
      inputType: 'number',
      prompt,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      explanation
    };
  }

  // 22. word_more_less_1: „A turi X, o B – Y daugiau/mažiau. Kiek KARTU?“
  function genWordMoreLess(rng, difficulty) {
    const n1 = pick(LT_NAMES, rng);
    let n2 = pick(LT_NAMES, rng);
    if (n2 === n1) n2 = 'Jonas';
    const item = pick(['kaštonų', 'kriauklių', 'sagų', 'pieštukų', 'obuolių', 'lipdukų', 'gilių', 'žvaigždučių'], rng);
    const more = rng() < 0.55;
    const x = more ? randInt(5, difficulty === 'hard' ? 14 : 9, rng) : randInt(8, difficulty === 'hard' ? 18 : 13, rng);
    const y = more ? randInt(2, 6, rng) : randInt(2, x - 3, rng);
    const bVal = more ? x + y : x - y;
    const total = x + bVal;
    const { options, correctIndex } = buildNumericOptions(total, [-4, -2, -1, 1, 2, 4], 3, String, rng);
    return {
      id: `g1:wml:${n1}:${x}:${more ? '+' : '-'}:${y}:${item}`,
      templateId: 'g1_word_more_less',
      profile: 'linas',
      grade: 1,
      subject: 'math',
      category: 'word_more_less_1',
      topicLabel: 'Palyginamieji uždaviniai',
      inputType: 'number',
      prompt: more
        ? `${n1} surinko ${x} ${item}, o ${n2} – ${y} DAUGIAU. Kiek ${item} jie surinko KARTU?`
        : `${n1} turėjo ${x} ${item}, o ${n2} – ${y} MAŽIAU. Kiek ${item} jie turi KARTU?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(total),
      explanation: `1) ${n2}: ${x} ${more ? '+' : '−'} ${y} = ${bVal}. 2) Kartu: ${x} + ${bVal} = ${total}.`
    };
  }

  // 23. logic_pattern_1: SVG raštų seka (ABAB, AAB, ABB, ABC)
  function genLogicPattern(rng) {
    const tokens = [
      { shape: 'circle', color: '#38bdf8', icon: '🔵', label: 'Mėlynas skritulys' },
      { shape: 'square', color: '#fb923c', icon: '🟧', label: 'Oranžinis kvadratas' },
      { shape: 'triangle', color: '#34d399', icon: '🔺', label: 'Žalias trikampis' },
      { shape: 'star', color: '#facc15', icon: '⭐', label: 'Geltona žvaigždė' },
      { shape: 'diamond', color: '#c084fc', icon: '🟣', label: 'Violetinis rombas' }
    ];
    const [A, B, C] = shuffle(tokens, rng);
    const patternType = randInt(0, 3, rng);
    let seq;
    if (patternType === 0) seq = [A, B, A, B, A, B];
    else if (patternType === 1) seq = [A, A, B, A, A, B];
    else if (patternType === 2) seq = [A, B, B, A, B, B];
    else seq = [A, B, C, A, B, C];

    const missingIdx = rng() < 0.5 ? 5 : randInt(2, 4, rng);
    const ansToken = seq[missingIdx];
    const items = seq.map((t, i) => (i === missingIdx ? { missing: true } : { shape: t.shape, color: t.color }));
    const seqLine = seq.map((t, i) => (i === missingIdx ? '[?]' : t.icon)).join(' ');
    const name = pick(LT_NAMES, rng);
    const prompt = `${name} dėlioja spalvotą raštą: ${seqLine}. Kuri figūra turi būti vietoj „?“?`;

    return makeChoiceTask({
      id: `g1:pat:${patternType}:${A.shape}:${B.shape}:${C.shape}:m${missingIdx}`,
      templateId: 'g1_logic_pattern',
      grade: 1,
      profile: 'linas',
      subject: 'logic',
      category: 'logic_pattern_1',
      topicLabel: 'Spalvoti raštai (SVG)',
      inputType: 'choice',
      prompt,
      visualSpec: { type: 'pattern', items },
      correctStr: ansToken.label,
      wrongList: tokens.filter((t) => t.label !== ansToken.label).map((t) => t.label),
      explanation: `Raštas kartojasi dėsnio tvarka, todėl vietoj „?“ tinka: ${ansToken.label}.`,
      rng
    });
  }

  // 24. lt_lang_1: trūkstamos raidės, skiemenys, antonimai, skyryba, balsės/priebalsės
  function genLithuanian(rng, forcedType = null) {
    const mode =
      forcedType || pick(['letter', 'letter', 'syllables', 'antonym', 'punctuation', 'phonics'], rng);
    if (mode === 'letter') {
      const w = pick(G1_WORDS_LETTER, rng);
      return buildLetterTask({
        id: `g1:lt:let:${w.full}`,
        templateId: 'g1_lt_letter',
        grade: 1,
        profile: 'linas',
        category: 'lt_lang_1',
        topicLabel: 'Lietuvių k.: raidės',
        maskedWord: w.masked,
        missingLetter: w.miss,
        distractors: w.dist,
        fullWord: w.full,
        explanation: w.exp,
        rng
      });
    }
    if (mode === 'syllables') {
      const w = pick(G1_WORDS_SYLLABLES, rng);
      const { options, correctIndex } = buildNumericOptions(w.syl, [-1, 1, 2], 1, String, rng);
      return {
        id: `g1:lt:syl:${w.display}`,
        templateId: 'g1_lt_syllables',
        profile: 'linas',
        grade: 1,
        subject: 'lithuanian',
        category: 'lt_lang_1',
        topicLabel: 'Lietuvių k.: skiemenys',
        inputType: 'number',
        prompt: `Kiek skiemenų yra žodyje „${w.display}“? (Įrašyk skaičių)`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(w.syl),
        explanation: `Žodis skiemenuojamas „${w.word}“ – iš viso ${w.syl} skiemen${w.syl === 1 ? 'uo' : 'ys'}.`
      };
    }
    if (mode === 'antonym') {
      const item = pick(G1_ANTONYMS, rng);
      return makeChoiceTask({
        id: `g1:lt:ant:${item.w}`,
        templateId: 'g1_lt_antonym',
        grade: 1,
        profile: 'linas',
        subject: 'lithuanian',
        category: 'lt_lang_1',
        topicLabel: 'Lietuvių k.: antonimai',
        inputType: 'choice',
        prompt: `Parink priešingą žodį žodžiui „${item.w}“:`,
        correctStr: item.ans,
        wrongList: item.wrong,
        explanation: `Priešingas žodis: ${item.w} ↔ ${item.ans}.`,
        rng
      });
    }
    if (mode === 'punctuation') {
      const st = pick(G1_PUNCTUATION, rng);
      return makeChoiceTask({
        id: `g1:lt:pct:${st.s.slice(0, 14)}`,
        templateId: 'g1_lt_punct',
        grade: 1,
        profile: 'linas',
        subject: 'lithuanian',
        category: 'lt_lang_1',
        topicLabel: 'Lietuvių k.: skyryba',
        inputType: 'choice',
        prompt: `Kokį ženklą reikia parašyti sakinio gale?\n„${st.s}“`,
        correctStr: st.ans,
        wrongList: ['.', '?', '!', ','].filter((x) => x !== st.ans),
        explanation: st.exp,
        rng
      });
    }
    const ph = pick(G1_PHONICS, rng);
    return makeChoiceTask({
      id: `g1:lt:ph:${ph.q.slice(0, 20)}:${ph.ans}`,
      templateId: 'g1_lt_phonics',
      grade: 1,
      profile: 'linas',
      subject: 'lithuanian',
      category: 'lt_lang_1',
      topicLabel: 'Lietuvių k.: garsai ir kalba',
      inputType: 'choice',
      prompt: ph.q,
      correctStr: ph.ans,
      wrongList: ph.wrong,
      explanation: ph.e,
      rng
    });
  }

  // 25. nature_logic_1: gamta, saugumas, Tiesa/Melas
  function genNatureLogic(rng, forcedType = null) {
    const useTF = forcedType === 'truefalse' || (forcedType === null && rng() < 0.52);
    if (useTF) {
      const item = pick(G1_TRUEFALSE, rng);
      return buildTrueFalseTask({
        id: `g1:tf:${item.s.slice(0, 22)}`,
        templateId: 'g1_truefalse',
        grade: 1,
        profile: 'linas',
        subject: item.sub,
        category: 'nature_logic_1',
        topicLabel: item.sub === 'economics' ? 'Ekonomika (Tiesa/Melas)' : 'Gamta ir pasaulis',
        statement: item.s,
        isTrue: item.t,
        explanation: item.e
      });
    }
    const item = pick(G1_NATURE_CHOICE, rng);
    return makeChoiceTask({
      id: `g1:nat:${item.ans}`,
      templateId: 'g1_nature_choice',
      grade: 1,
      profile: 'linas',
      subject: 'science',
      category: 'nature_logic_1',
      topicLabel: 'Gamta ir saugumas',
      inputType: 'choice',
      prompt: item.q,
      correctStr: item.ans,
      wrongList: item.wrong,
      explanation: item.e,
      rng
    });
  }

  const ltBankCount =
    G1_WORDS_LETTER.length +
    G1_WORDS_SYLLABLES.length +
    G1_ANTONYMS.length +
    G1_PUNCTUATION.length +
    G1_PHONICS.length;
  const sciBankCount = G1_TRUEFALSE.length + G1_NATURE_CHOICE.length;

  return Object.freeze([
    { id: 'math_two_step_1', grade: 1, subject: 'math', domain: 'math', label: '2 veiksmų grandinės', desc: 'Sudėtis ir atimtis per 10 (a + b − c, a − b + c).', kind: 'procedural', estimatedCount: 800, approxLabel: 'Procedūrinė ~800+ derinių', inputTypes: ['number'], weightStandard: 1.5, weightHard: 4.5, fn: (r, d) => genTwoStepChain(r, d) },
    { id: 'math_missing_1', grade: 1, subject: 'math', domain: 'math', label: 'Trūkstamas skaičius', desc: 'Lygtys a + [?] = c, [?] − b = c, a − [?] = c.', kind: 'procedural', estimatedCount: 500, approxLabel: 'Procedūrinė ~500+ derinių', inputTypes: ['number'], weightStandard: 1.3, weightHard: 3.2, fn: (r, d) => genMissingOperand(r, d) },
    { id: 'math_compare_expr_1', grade: 1, subject: 'math', domain: 'math', label: 'Reiškinių palyginimas', desc: 'Dviejų reiškinių lyginimas (< = >), pvz. 8 + 5 [?] 17 − 4.', kind: 'procedural', estimatedCount: 600, approxLabel: 'Procedūrinė ~600+ derinių', inputTypes: ['compare'], weightStandard: 1.1, weightHard: 1.4, fn: (r, d) => genCompareExpr(r, d) },
    { id: 'math_doubles_halves_1', grade: 1, subject: 'math', domain: 'math', label: 'Dvigubinimas ir pusė', desc: 'Skaičių dvigubinimas ir dalijimas pusiau (tiesiogiai ir tekstiniai).', kind: 'procedural', estimatedCount: 150, approxLabel: 'Procedūrinė ~150+ derinių', inputTypes: ['number'], weightStandard: 1.0, weightHard: 1.6, fn: (r, d) => genDoublesHalves(r, d) },
    { id: 'math_tens_1', grade: 1, subject: 'math', domain: 'math', label: 'Dešimtys ir dviženkliai', desc: '30 + 40 − 20, dviženklių sudėtis/atimtis, dešimtys ir vienetai.', kind: 'procedural', estimatedCount: 500, approxLabel: 'Procedūrinė ~500+ derinių', inputTypes: ['number', 'choice'], weightStandard: 1.0, weightHard: 1.1, fn: (r, d) => genTens(r, d) },
    { id: 'math_neighbors_1', grade: 1, subject: 'math', domain: 'math', label: 'Skaičių kaimynai ir „tarp“', desc: 'Prieš, po, tarp dviejų skaičių, Z daugiau/mažiau nei X.', kind: 'procedural', estimatedCount: 600, approxLabel: 'Procedūrinė ~600+ derinių', inputTypes: ['number'], weightStandard: 0.9, weightHard: 0.9, fn: (r) => genNeighbors(r) },
    { id: 'math_odd_even_1', grade: 1, subject: 'math', domain: 'math', label: 'Lyginiai ir nelyginiai', desc: 'Atrasti lyginį/nelyginį, suskaičiuoti eilėje, sumos lyginumas.', kind: 'procedural', estimatedCount: 400, approxLabel: 'Procedūrinė ~400+ derinių', inputTypes: ['choice', 'number', 'truefalse'], weightStandard: 0.9, weightHard: 0.9, fn: (r) => genOddEven(r) },
    { id: 'math_number_line_1', grade: 1, subject: 'math', domain: 'math', label: 'Skaičių tiesė (SVG)', desc: 'Varlytės ar zuikio 2 šuoliai pirmyn ir atgal skaičių tiesėje.', kind: 'procedural', estimatedCount: 700, approxLabel: 'Procedūrinė ~700+ derinių', inputTypes: ['number'], weightStandard: 1.1, weightHard: 2.0, fn: (r, d) => genNumberLine(r, d) },
    { id: 'math_pyramid_1', grade: 1, subject: 'math', domain: 'math', label: 'Skaičių piramidė (SVG)', desc: '3 arba 6 langelių skaičių piramidė (rasti viršūnę arba apatinį).', kind: 'procedural', estimatedCount: 500, approxLabel: 'Procedūrinė ~500+ derinių', inputTypes: ['number'], weightStandard: 1.1, weightHard: 2.6, fn: (r, d) => genPyramid(r, d) },
    { id: 'math_sequence_1', grade: 1, subject: 'logic', domain: 'math', label: 'Sekos (gale ir viduryje)', desc: 'Sekos kas +2..+5, −2..−4, trūkstamas skaičius gale arba viduryje.', kind: 'procedural', estimatedCount: 450, approxLabel: 'Procedūrinė ~450+ derinių', inputTypes: ['number'], weightStandard: 1.0, weightHard: 1.6, fn: (r, d) => genSequence(r, d) },
    { id: 'scales_1', grade: 1, subject: 'math', domain: 'math', label: 'Svarstyklės (SVG)', desc: 'Pusiausvyra a + b = c + ? arba 2 vienodų daiktų svoris.', kind: 'procedural', estimatedCount: 450, approxLabel: 'Procedūrinė ~450+ derinių', inputTypes: ['number'], weightStandard: 1.0, weightHard: 2.0, fn: (r, d) => genScales(r, d) },
    { id: 'clock_read_1', grade: 1, subject: 'math', domain: 'math', label: 'Laikrodžio skaitymas (SVG)', desc: 'Analoginis laikrodis: pilnos ir pusės valandos.', kind: 'procedural', estimatedCount: 120, approxLabel: 'Procedūrinė ~120+ derinių', inputTypes: ['choice'], weightStandard: 0.85, weightHard: 0.7, fn: (r) => genClockRead(r) },
    { id: 'clock_elapsed_1', grade: 1, subject: 'math', domain: 'math', label: 'Praėjęs laikas (SVG)', desc: 'Kiek laiko bus po Y val. arba buvo prieš Y val.?', kind: 'procedural', estimatedCount: 180, approxLabel: 'Procedūrinė ~180+ derinių', inputTypes: ['choice'], weightStandard: 0.9, weightHard: 1.3, fn: (r) => genClockElapsed(r) },
    { id: 'calendar_days_1', grade: 1, subject: 'logic', domain: 'math', label: 'Savaitės dienos ir mėnesiai', desc: 'Kokia diena/mėnuo bus po arba buvo prieš keliolika dienų/mėn.?', kind: 'procedural', estimatedCount: 160, approxLabel: 'Procedūrinė ~160+ derinių', inputTypes: ['choice'], weightStandard: 0.85, weightHard: 0.9, fn: (r) => genCalendarDays(r) },
    { id: 'eco_change_1', grade: 1, subject: 'economics', domain: 'general', label: 'Parduotuvė ir grąža (SVG)', desc: '2 prekių suma ir grąža iš 10 € / 15 € / 20 € banknoto.', kind: 'procedural', estimatedCount: 1200, approxLabel: 'Procedūrinė ~1 200+ derinių', inputTypes: ['number'], weightStandard: 1.1, weightHard: 3.0, fn: (r, d) => genEcoChange(r, d) },
    { id: 'eco_enough_1', grade: 1, subject: 'economics', domain: 'general', label: 'Ar užteks pinigų?', desc: 'Ar užteks M € dviem prekėms? Kiek liks arba kiek trūks?', kind: 'procedural', estimatedCount: 800, approxLabel: 'Procedūrinė ~800+ derinių', inputTypes: ['truefalse', 'number'], weightStandard: 1.0, weightHard: 2.2, fn: (r) => genEcoEnough(r) },
    { id: 'eco_coins_1', grade: 1, subject: 'economics', domain: 'general', label: 'Eurų monetos (SVG)', desc: '1 € ir 2 € monetų skaičiavimas ir trūkstama suma prekei.', kind: 'procedural', estimatedCount: 600, approxLabel: 'Procedūrinė ~600+ derinių', inputTypes: ['number'], weightStandard: 0.95, weightHard: 1.3, fn: (r) => genEcoCoins(r) },
    { id: 'geo_shapes_1', grade: 1, subject: 'math', domain: 'math', label: 'Geometrinės figūros (SVG)', desc: '6 figūrų pavadinimai, kampai, kraštinės ir skaičiavimas mišinyje.', kind: 'procedural', estimatedCount: 250, approxLabel: 'Procedūrinė ~250+ derinių', inputTypes: ['choice', 'number'], weightStandard: 0.85, weightHard: 0.6, fn: (r) => genGeoShapes(r) },
    { id: 'geo_grid_count_1', grade: 1, subject: 'math', domain: 'math', label: 'Spalvotų langelių tinklelis (SVG)', desc: '2–4 eilės po 3–5 langelius (kaladėlės, šokoladas, langai).', kind: 'procedural', estimatedCount: 80, approxLabel: 'Procedūrinė ~80+ derinių', inputTypes: ['number'], weightStandard: 0.9, weightHard: 1.1, fn: (r, d) => genGridCount(r, d) },
    { id: 'measure_ruler_1', grade: 1, subject: 'math', domain: 'math', label: 'Matavimas liniuote (SVG)', desc: 'Daikto ilgio nustatymas liniuotėje, kai pradžia ne ties 0 cm.', kind: 'procedural', estimatedCount: 150, approxLabel: 'Procedūrinė ~150+ derinių', inputTypes: ['number'], weightStandard: 0.95, weightHard: 1.4, fn: (r) => genMeasureRuler(r) },
    { id: 'word_problem_1', grade: 1, subject: 'math', domain: 'math', label: '2 veiksmų tekstiniai uždaviniai', desc: '8+ siužetų istorijos (paukščiai, vagonai, obuoliai, knygos).', kind: 'procedural', estimatedCount: 1800, approxLabel: 'Procedūrinė ~1 800+ derinių', inputTypes: ['number'], weightStandard: 1.3, weightHard: 4.0, fn: (r, d) => genWordProblem(r, d) },
    { id: 'word_more_less_1', grade: 1, subject: 'math', domain: 'math', label: 'Palyginamieji 2 v. uždaviniai', desc: 'A turi X, o B – Y daugiau/mažiau. Kiek jie turi KARTU?', kind: 'procedural', estimatedCount: 900, approxLabel: 'Procedūrinė ~900+ derinių', inputTypes: ['number'], weightStandard: 1.2, weightHard: 3.4, fn: (r, d) => genWordMoreLess(r, d) },
    { id: 'logic_pattern_1', grade: 1, subject: 'logic', domain: 'math', label: 'Spalvoti raštai (SVG)', desc: 'ABAB, AAB, ABB, ABC figūrų sekos (pabaigoje ir viduryje).', kind: 'procedural', estimatedCount: 400, approxLabel: 'Procedūrinė ~400+ derinių', inputTypes: ['choice'], weightStandard: 0.9, weightHard: 1.1, fn: (r) => genLogicPattern(r) },
    { id: 'lt_lang_1', grade: 1, subject: 'lithuanian', domain: 'general', label: 'Lietuvių kalba ir skiemenys', desc: 'Trūkstamos raidės, tikslūs skiemenys (sau-lė), balsės, antonimai.', kind: 'bank', estimatedCount: ltBankCount, approxLabel: `Bankas: ${ltBankCount} kl.`, inputTypes: ['letter', 'number', 'choice'], weightStandard: 0.95, weightHard: 0.65, fn: (r, _d, ft) => genLithuanian(r, ft) },
    { id: 'nature_logic_1', grade: 1, subject: 'science', domain: 'general', label: 'Gamta, saugumas ir Tiesa/Melas', desc: 'Lietuvos gamta, saugus eismas, metų laikai, Tiesa/Melas.', kind: 'bank', estimatedCount: sciBankCount, approxLabel: `Bankas: ${sciBankCount} kl.`, inputTypes: ['truefalse', 'choice'], weightStandard: 0.85, weightHard: 0.55, fn: (r, _d, ft) => genNatureLogic(r, ft) }
  ]);
}
