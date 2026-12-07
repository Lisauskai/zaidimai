// ==================== BENDRAS UŽDAVINIŲ BANKAS (BOSAS.EU, 1–4 KLASĖS) ====================
// 1–4 klasės: 5 įvesties formatai ('choice' | 'number' | 'compare' | 'truefalse' | 'letter')
// Dalykai (~70 % matematika/logika, ~30 % ekonomika, lietuvių k., gamta).
// Automatiškai skaito vaiko klasę per /shared/profile-config.js, išlaikant 100 % atgalinį suderinamumą.

import {
  getGrade,
  normalizeProfileId,
  DEFAULT_PROFILE_GRADES
} from './profile-config.js?v=20261207g';

export const SUBJECTS = Object.freeze({
  math: { id: 'math', label: 'Matematika', domain: 'math' },
  logic: { id: 'logic', label: 'Logika', domain: 'math' },
  economics: { id: 'economics', label: 'Ekonomika', domain: 'general' },
  lithuanian: { id: 'lithuanian', label: 'Lietuvių k.', domain: 'general' },
  science: { id: 'science', label: 'Gamta ir pasaulis', domain: 'general' }
});

export const INPUT_TYPES = Object.freeze(['choice', 'number', 'compare', 'truefalse', 'letter']);
export const GRADES = Object.freeze([1, 2, 3, 4]);

export const PROFILES = Object.freeze({
  linas: Object.freeze({
    id: 'linas',
    grade: DEFAULT_PROFILE_GRADES.linas,
    label: '1 klasė (Linas)',
    mathRatio: 0.7
  }),
  lukas: Object.freeze({
    id: 'lukas',
    grade: DEFAULT_PROFILE_GRADES.lukas,
    label: '3 klasė (Lukas)',
    mathRatio: 0.7
  })
});

export const CATEGORIES = Object.freeze({
  linas: Object.freeze([
    { id: 'clock', domain: 'math', subject: 'math', topicLabel: 'Laikrodis' },
    { id: 'money', domain: 'general', subject: 'economics', topicLabel: 'Mini ekonomika ir pinigai' },
    { id: 'inequality', domain: 'math', subject: 'math', topicLabel: 'Nelygybės' },
    { id: 'missing', domain: 'math', subject: 'math', topicLabel: 'Sudėtis, atimtis ir lygtys' },
    { id: 'sequence', domain: 'math', subject: 'logic', topicLabel: 'Skaičių sekos ir logika' },
    { id: 'geometry', domain: 'math', subject: 'math', topicLabel: 'Geometrija' },
    { id: 'double_half_scale', domain: 'math', subject: 'math', topicLabel: 'Dešimtys, pusės ir svarstyklės' },
    { id: 'word_problem', domain: 'math', subject: 'math', topicLabel: 'Tekstinis uždavinys' },
    { id: 'calendar', domain: 'math', subject: 'math', topicLabel: 'Skaičių tiesė ir laikas' },
    { id: 'verbal_logic', domain: 'general', subject: 'lithuanian', topicLabel: 'Lietuvių kalba ir rašyba' },
    { id: 'nature', domain: 'general', subject: 'science', topicLabel: 'Gamta ir eksperimentai' },
    { id: 'safety', domain: 'general', subject: 'science', topicLabel: 'Saugumas ir kasdienybė' },
    { id: 'music_english', domain: 'general', subject: 'lithuanian', topicLabel: 'Žodžiai, antonimai ir ženklai' }
  ]),
  lukas: Object.freeze([
    { id: 'clock_time', domain: 'math', subject: 'math', topicLabel: 'Laikrodis ir trukmė' },
    { id: 'units', domain: 'math', subject: 'math', topicLabel: 'Matavimo vienetai' },
    { id: 'perimeter_area', domain: 'math', subject: 'math', topicLabel: 'Perimetras ir plotas' },
    { id: 'fractions', domain: 'math', subject: 'math', topicLabel: 'Trupmenos ir diagramos' },
    { id: 'order_of_ops', domain: 'math', subject: 'math', topicLabel: 'Veiksmų tvarka ir skliaustai' },
    { id: 'division_remainder', domain: 'math', subject: 'math', topicLabel: 'Daugyba ir dalyba su liekana' },
    { id: 'sequences_equations', domain: 'math', subject: 'logic', topicLabel: 'Sekos ir lygtys' },
    { id: 'word_problem_2step', domain: 'general', subject: 'economics', topicLabel: 'Ekonomika, nuolaidos ir taupymas' },
    { id: 'compass', domain: 'math', subject: 'logic', topicLabel: 'Kompasas ir kryptys' },
    { id: 'deduction_analogies', domain: 'general', subject: 'lithuanian', topicLabel: 'Lietuvių k. rašyba (nosinės/ilgosios)' },
    { id: 'geography_nature', domain: 'general', subject: 'science', topicLabel: 'Gamta, fizika ir Lietuva' },
    { id: 'music_english_3', domain: 'general', subject: 'lithuanian', topicLabel: 'Kalbos dalys ir žodynas' },
    { id: 'digital_safety', domain: 'general', subject: 'science', topicLabel: 'Skaitmeninis saugumas ir mokslas' }
  ])
});

// ==================== PAGALBINĖS FUNKCIJOS ====================

const LT_CHAR_MAP = {
  ą: 'a',
  č: 'c',
  ę: 'e',
  ė: 'e',
  į: 'i',
  š: 's',
  ų: 'u',
  ū: 'u',
  ž: 'z'
};

export function normalizeProfile(profileOrGrade) {
  return normalizeProfileId(profileOrGrade);
}

export function resolveGrade(profileOrGrade = 'linas') {
  if (typeof profileOrGrade === 'number' && Number.isFinite(profileOrGrade)) {
    return Math.min(4, Math.max(1, Math.round(profileOrGrade)));
  }
  if (typeof profileOrGrade === 'string' && /^[1-4]$/.test(profileOrGrade.trim())) {
    return Number(profileOrGrade.trim());
  }
  return getGrade(normalizeProfileId(profileOrGrade));
}

export function getCategories(profileOrGrade) {
  const grade = resolveGrade(profileOrGrade);
  return grade >= 3 ? CATEGORIES.lukas : CATEGORIES.linas;
}

function randInt(min, max, rng = Math.random) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pick(arr, rng = Math.random) {
  return arr[Math.floor(rng() * arr.length)];
}

function shuffle(arr, rng = Math.random) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function foldLt(str) {
  return String(str || '')
    .trim()
    .toLowerCase()
    .replace(/[ąčęėįšųūž]/g, (ch) => LT_CHAR_MAP[ch] || ch);
}

function buildAcceptedValues(correctStr, extraAccepted = []) {
  const vals = new Set();
  const add = (v) => {
    if (v === undefined || v === null) return;
    const s = String(v).trim();
    if (!s) return;
    vals.add(s);
    vals.add(s.toLowerCase());
    const folded = foldLt(s);
    if (folded) vals.add(folded);
  };
  add(correctStr);
  for (const x of extraAccepted) add(x);
  return [...vals];
}

function buildNumericOptions(correctNum, offsets = [-3, -2, -1, 1, 2, 3, 5, 10], minVal = 0, formatFn = (n) => String(n), rng = Math.random) {
  const correctStr = formatFn(correctNum);
  const chosen = [correctStr];
  const seen = new Set([correctStr]);
  for (const off of shuffle(offsets, rng)) {
    const val = correctNum + off;
    if (val >= minVal) {
      const s = formatFn(val);
      if (!seen.has(s)) {
        seen.add(s);
        chosen.push(s);
      }
    }
    if (chosen.length >= 4) break;
  }
  let step = 1;
  while (chosen.length < 4) {
    const cand = correctNum + step;
    if (cand >= minVal) {
      const s = formatFn(cand);
      if (!seen.has(s)) {
        seen.add(s);
        chosen.push(s);
      }
    }
    step += 1;
  }
  const options = shuffle(chosen, rng);
  return { options, correctIndex: options.indexOf(correctStr), correctStr };
}

function buildCompareTask({ id, templateId, grade, profile, subject = 'math', topicLabel, leftExpr, leftVal, rightExpr, rightVal, explanation, visualSpec = null }) {
  const options = ['<', '=', '>'];
  const correctIndex = leftVal < rightVal ? 0 : leftVal === rightVal ? 1 : 2;
  const sym = options[correctIndex];
  return {
    id,
    templateId,
    profile,
    grade,
    domain: SUBJECTS[subject]?.domain || 'math',
    subject,
    category: 'inequality',
    topicLabel,
    inputType: 'compare',
    prompt: `Palygink ir pasirink tinkamą ženklą:\n${leftExpr}  [ ? ]  ${rightExpr}`,
    visualSpec,
    options,
    correctIndex,
    correctValue: sym,
    acceptedValues: [sym],
    explanation
  };
}

function buildTrueFalseTask({ id, templateId, grade, profile, subject, category, topicLabel, statement, isTrue, explanation, visualSpec = null }) {
  const options = ['Teisinga', 'Neteisinga'];
  const correctIndex = isTrue ? 0 : 1;
  const correctValue = options[correctIndex];
  return {
    id,
    templateId,
    profile,
    grade,
    domain: SUBJECTS[subject]?.domain || 'general',
    subject,
    category,
    topicLabel,
    inputType: 'truefalse',
    prompt: `Ar šis teiginys teisingas?\n„${statement}“`,
    visualSpec,
    options,
    correctIndex,
    correctValue,
    acceptedValues: buildAcceptedValues(correctValue, isTrue ? ['tiesa', 'taip', '1'] : ['melas', 'ne', '0']),
    explanation
  };
}

function buildLetterTask({ id, templateId, grade, profile, maskedWord, missingLetter, distractors, fullWord, explanation }) {
  const uniqueOpts = [missingLetter];
  for (const d of distractors) {
    if (d && !uniqueOpts.includes(d)) uniqueOpts.push(d);
    if (uniqueOpts.length >= 4) break;
  }
  const fallbackPool = ['a', 'ą', 'e', 'ę', 'ė', 'i', 'į', 'y', 'o', 'u', 'ų', 'ū'];
  for (const f of fallbackPool) {
    if (uniqueOpts.length >= 4) break;
    if (!uniqueOpts.includes(f)) uniqueOpts.push(f);
  }
  const options = shuffle(uniqueOpts.slice(0, 4));
  return {
    id,
    templateId,
    profile,
    grade,
    domain: 'general',
    subject: 'lithuanian',
    category: 'verbal_logic',
    topicLabel: 'Trūkstama raidė',
    inputType: 'letter',
    maskedWord,
    fullWord,
    prompt: `Įrašyk arba pasirink trūkstamą raidę žodyje:\n${maskedWord}`,
    visualSpec: null,
    options,
    correctIndex: options.indexOf(missingLetter),
    correctValue: missingLetter,
    acceptedValues: Array.from(
      new Set([
        missingLetter,
        missingLetter.toLowerCase(),
        missingLetter.toUpperCase(),
        fullWord,
        fullWord.toLowerCase()
      ])
    ),
    explanation
  };
}

function makeChoiceTask({ id, templateId, grade, profile, subject, category, topicLabel, inputType = 'choice', prompt, visualSpec = null, correctStr, wrongList, explanation, extraAccepted = [] }) {
  const opts = [String(correctStr)];
  const seen = new Set(opts);
  for (const w of wrongList) {
    const s = String(w);
    if (!seen.has(s)) {
      seen.add(s);
      opts.push(s);
    }
    if (opts.length >= 4) break;
  }
  const shuffled = shuffle(opts);
  return {
    id,
    templateId,
    profile,
    grade,
    domain: SUBJECTS[subject]?.domain || 'math',
    subject,
    category,
    topicLabel,
    inputType,
    prompt,
    visualSpec,
    options: shuffled,
    correctIndex: shuffled.indexOf(String(correctStr)),
    correctValue: String(correctStr),
    acceptedValues: buildAcceptedValues(correctStr, extraAccepted),
    explanation
  };
}

// ==================== STATINIAI KOKYBIŠKI ŽODŽIŲ IR ŽINIŲ BANKAI ====================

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
  { masked: 'p_nas', miss: 'i', dist: ['y', 'a', 'u'], full: 'pietas / pienas → p_nas? ne!', exp: '' } // filtered out below
].filter((w) => w.exp);

const G1_WORDS_SYLLABLES = [
  { word: 'ma-ma', display: 'mama', syl: 2 },
  { word: 'sa-u-lė / sau-lė', display: 'saulė', syl: 2 },
  { word: 'e-že-ras', display: 'ežeras', syl: 3 },
  { word: 'na-mas', display: 'namas', syl: 2 },
  { word: 'gi-rė', display: 'girė', syl: 2 },
  { word: 'ke-pu-rė', display: 'kepurė', syl: 3 },
  { word: 'ka-muo-lys', display: 'kamuolys', syl: 3 },
  { word: 'me-dis', display: 'medis', syl: 2 },
  { word: 'šuo', display: 'šuo', syl: 1 },
  { word: 'ry-tas', display: 'rytas', syl: 2 },
  { word: 'va-sa-ra', display: 'vasara', syl: 3 },
  { word: 'lapas -> la-pas', display: 'lapas', syl: 2 }
];

const G1_ANTONYMS = [
  { w: 'didelis', ans: 'mažas', wrong: ['ilgas', 'žalias', 'storas'] },
  { w: 'karštas', ans: 'šaltas', wrong: ['šiltas', 'sunkus', 'greitas'] },
  { w: 'diena', ans: 'naktis', wrong: ['rytas', 'vasara', 'saulelė'] },
  { w: 'greitas', ans: 'lėtas', wrong: ['mažas', 'linksmas', 'kietas'] },
  { w: 'linksmas', ans: 'liūdnas', wrong: ['geras', 'šviesus', 'aukštas'] },
  { w: 'sunkus', ans: 'lengvas', wrong: ['didelis', 'pilkas', 'lėtas'] },
  { w: 'švarus', ans: 'purvinas', wrong: ['baltas', 'gražus', 'naujas'] },
  { w: 'aukštas', ans: 'žemas', wrong: ['plonas', 'tamsus', 'senas'] }
];

const G1_TRUEFALSE = [
  { s: 'Medinė šakelė vandenyje plūduriuoja, o geležinis akmuo ar raktas skęsta.', t: true, sub: 'science', e: 'Tiesa! Mediena lengvesnė už vandenį ir plūduriuoja.' },
  { s: 'Magnetas pritraukia popierinę servetėlę ir medinį pagaliuką.', t: false, sub: 'science', e: 'Netiesa! Magnetas traukia tik geležinius/plieninius daiktus.' },
  { s: 'Skubios pagalbos telefono numeris Lietuvoje yra 112.', t: true, sub: 'science', e: 'Tiesa! 112 – bendrasis pagalbos numeris.' },
  { s: 'Žiemos mėnesiai yra gruodis, sausis ir vasaris.', t: true, sub: 'science', e: 'Tiesa! Tai 3 kalendoriniai žiemos mėnesiai.' },
  { s: 'Ledai ir naujas žaislas yra būtinas pirmo būtinumo poreikis kaip vanduo ir maistas.', t: false, sub: 'economics', e: 'Netiesa! Ledai ir žaislas yra noras, o vanduo ir duona – poreikis.' },
  { s: 'Norint sutaupyti dviratukui, verta dalį dovanotų pinigų pasidėti į taupyklę.', t: true, sub: 'economics', e: 'Tiesa! Taupant po truputį galima nusipirkti didesnį daiktą.' },
  { s: 'Ežys yra vabzdys, turintis šešias kojas.', t: false, sub: 'science', e: 'Netiesa! Ežys yra žinduolis, turintis 4 kojas.' },
  { s: 'Visi skaičiai, kurie baigiasi 0, 2, 4, 6 arba 8, yra lyginiai.', t: true, sub: 'math', e: 'Tiesa! Lyginiai skaičiai dalijasi į dvi lygias dalis.' }
];

const G2_WORDS_LETTER = [
  { masked: 'v_jas', miss: 'ė', dist: ['e', 'i', 'a'], full: 'vėjas', exp: 'Rašoma „vėjas“ su ilgąja ė.' },
  { masked: 'l_tus', miss: 'ie', dist: ['e', 'ė', 'i'], full: 'lietus', exp: 'Dvibalsis ie: rašoma „lietus“.' },
  { masked: 'sk_tis', miss: 'ė', dist: ['e', 'y', 'i'], full: 'skėtis', exp: 'Rašoma „skėtis“ su ė.' },
  { masked: 'p_štukas', miss: 'ie', dist: ['e', 'ė', 'i'], full: 'pieštukas', exp: 'Rašoma „pieštukas“ (dvibalsis ie).' },
  { masked: 'ž_ma', miss: 'ie', dist: ['e', 'i', 'y'], full: 'žiema', exp: 'Rašoma „žiema“ su dvibalsiu ie.' },
  { masked: 'k_mas', miss: 'ie', dist: ['e', 'ė', 'a'], full: 'kiemas', exp: 'Rašoma „kiemas“ su dvibalsiu ie.' },
  { masked: 's_na', miss: 'ie', dist: ['e', 'ė', 'y'], full: 'siena', exp: 'Rašoma „siena“ su dvibalsiu ie.' },
  { masked: 'p_nas', miss: 'ie', dist: ['e', 'ė', 'i'], full: 'pienas', exp: 'Rašoma „pienas“ su dvibalsiu ie.' },
  { masked: 'm_lynas', miss: 'ė', dist: ['e', 'i', 'a'], full: 'mėlynas', exp: 'Rašoma „mėlynas“ su ė.' },
  { masked: 'r_das', miss: 'u', dist: ['ū', 'o', 'a'], full: 'rudas', exp: 'Trumpas u: rašoma „rudas“.' },
  { masked: 'š_ltas', miss: 'a', dist: ['o', 'e', 'i'], full: 'šaltas', exp: 'Rašoma „šaltas“ su a.' },
  { masked: 'knyg_nas', miss: 'y', dist: ['i', 'į', 'ė'], full: 'knygynas', exp: 'Priesaga -ynas rašoma su y: „knygynas“.' }
];

const G3_WORDS_LETTER = [
  { masked: 'ž_sis', miss: 'ą', dist: ['a', 'u', 'ų'], full: 'žąsis', exp: 'Žodyje „žąsis“ rašoma nosinė ą (įsimintina šaknies nosinė).' },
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
  { masked: 'sk_stis (draugui)', miss: 'ų', dist: ['u', 'ū', 'ą'], full: 'skųstis', exp: 'skundžiasi → skųstis (un kinta į ų).' }
];

const G3_PARTS_OF_SPEECH = [
  { word: 'saulėtas', pos: 'Būdvardis (koks?)', exp: '„Saulėtas“ atsako į klausimą koks?, todėl tai būdvardis.' },
  { word: 'kompiuteris', pos: 'Daiktavardis (kas?)', exp: '„Kompiuteris“ atsako į klausimą kas?, todėl tai daiktavardis.' },
  { word: 'skrieja', pos: 'Veiksmažodis (ką veikia?)', exp: '„Skrieja“ atsako į klausimą ką veikia?, todėl tai veiksmažodis.' },
  { word: 'greitas', pos: 'Būdvardis (koks?)', exp: '„Greitas“ nusako ypatybę (koks?), todėl tai būdvardis.' },
  { word: 'knygynas', pos: 'Daiktavardis (kas?)', exp: '„Knygynas“ įvardija daiktą/vietą (kas?) – daiktavardis.' },
  { word: 'konstruoja', pos: 'Veiksmažodis (ką veikia?)', exp: '„Konstruoja“ rodo veiksmą (ką veikia?) – veiksmažodis.' },
  { word: 'žalias', pos: 'Būdvardis (koks?)', exp: 'Spalvos žodis „žalias“ atsako į klausimą koks? – būdvardis.' },
  { word: 'ąžuolas', pos: 'Daiktavardis (kas?)', exp: 'Medis „ąžuolas“ atsako į klausimą kas? – daiktavardis.' }
];

const G3_SCIENCE_CHOICE = [
  { topic: 'Saulės sistema', q: 'Kuri planeta yra arčiausiai Saulės?', ans: 'Merkurijus', wrong: ['Marsas', 'Venera', 'Jupiteris'], e: 'Merkurijus yra pati pirmoji ir arčiausia Saulei planeta.' },
  { topic: 'Saulės sistema', q: 'Kuri planeta yra didžiausia Saulės sistemoje?', ans: 'Jupiteris', wrong: ['Saturnas', 'Žemė', 'Uranas'], e: 'Jupiteris – didžiausia dujinė milžinė Saulės sistemoje.' },
  { topic: 'Gamta ir biologija', q: 'Kaip vadinamas procesas, kurio metu žalieji augalai šviesoje gamina maistą ir deguonį?', ans: 'Fotosintezė', wrong: ['Garavimas', 'Kondensacija', 'Trauka'], e: 'Augalai sugeria saulės šviesą, vandenį bei CO₂ ir vykdo fotosintezę.' },
  { topic: 'Lietuvos geografija', q: 'Kuri upė yra ilgiausia Lietuvoje?', ans: 'Nemunas', wrong: ['Neris', 'Venta', 'Šešupė'], e: 'Nemunas – ilgiausia ir vandeningiausia Lietuvos upė.' },
  { topic: 'Lietuvos geografija', q: 'Prie kurios jūros yra įsikūrę Palanga ir Klaipėda?', ans: 'Baltijos jūros', wrong: ['Šiaurės jūros', 'Juodosios jūros', 'Viduržemio jūros'], e: 'Lietuva ribojasi su Baltijos jūra.' },
  { topic: 'Vandens apytaka', q: 'Kaip vadinamas vandens virsmas garais nuo šilumos?', ans: 'Garavimas', wrong: ['Šalimas', 'Lydymasis', 'Krituliai'], e: 'Sušilęs vanduo virsta nematomais garais – vyksta garavimas.' }
];

const G3_TRUEFALSE = [
  { s: 'Varis, aliuminis ir geležis yra geri elektros laidininkai, o plastikas ir guma – izoliatoriai.', t: true, sub: 'science', e: 'Teisinga! Metalai praleidžia elektrą, todėl laidai aptraukiami plastiko izoliacija.' },
  { s: 'Medinė liniuotė puikiai praleidžia elektros srovę.', t: false, sub: 'science', e: 'Neteisinga! Sausa mediena yra elektros izoliatorius.' },
  { s: 'Slaptažodis turi būti ilgas, turėti raidžių bei skaičių, ir jo negalima sakyti nepažįstamiems internete.', t: true, sub: 'science', e: 'Teisinga! Tai pagrindinė skaitmeninio saugumo taisyklė.' },
  { s: 'Mėnulis pats šviečia kaip karšta žvaigždė lygiai taip pat kaip Saulė.', t: false, sub: 'science', e: 'Neteisinga! Mėnulis tik atspindi Saulės šviesą.' },
  { s: 'Jeigu parduotuvėje taupai lygindamas kainą už vieną vienetą, dažnai didesnė pakuotė kainuoja pigiau už 1 vnt.', t: true, sub: 'economics', e: 'Teisinga! Palyginus vieneto kainą lengviau priimti protingą finansinį sprendimą.' },
  { s: 'Stačiakampio plotas visada randamas sudedant visas keturias kraštines.', t: false, sub: 'math', e: 'Neteisinga! Sudedant kraštines randamas perimetras P, o plotas S = ilgis × plotis.' }
];

const G4_WORDS_LETTER = [
  { masked: 'už_uolas (ą/a)', miss: 'ą', dist: ['a', 'u', 'ų'], full: 'ąžuolas', exp: 'Priešdėlis už- + šaknis ąžuolas rašoma su nosine ą.' },
  { masked: 'išdr_sti', miss: 'į', dist: ['i', 'y', 'ą'], full: 'išdrįsti', exp: 'drįsta → išdrįsti, šaknyje nosinė į.' },
  { masked: 'už_imti', miss: 's', dist: ['š', 'z', 'ž'], full: 'užsiimti', exp: 'už + si + imti → priebalsiai šalia nepasikeičia (užs-).' },
  { masked: 'ap_saugoti', miss: 'p', dist: ['b', 's', 'z'], full: 'apsaugoti? Ne, ap_augoti -> apsaugoti', exp: '' } // clean out
].filter((w) => w.exp);

const G4_SPELLING = [
  { masked: 'ąžuol_s (vns. galininkas: ką?)', miss: 'ą', dist: ['a', 'u', 'ų'], full: 'ąžuolą', exp: 'Vienaskaitos galininkas (ką?): matau ąžuolą – galūnė -ą.' },
  { masked: 'išgr_žti', miss: 'ę', dist: ['e', 'ė', 'ą'], full: 'išgręžti', exp: 'gręžia / grendė → šaknyje nosinė ę.' },
  { masked: 's_monė', miss: 'ą', dist: ['a', 'o', 'u'], full: 'sąmonė', exp: 'Priešdėlis są- rašomas su nosine ą.' },
  { masked: 'užg_sti', miss: 'ę', dist: ['e', 'ė', 'i'], full: 'užgęsti', exp: 'gęsta / geso → užgęsti su nosine ę.' },
  { masked: 'įž_ngti', miss: 'e', dist: ['ę', 'ė', 'a'], full: 'įžengti', exp: 'Po eina n: įžengti (žengia), todėl rašoma paprasta e.' },
  { masked: 'b_dvardis', miss: 'ū', dist: ['u', 'ų', 'o'], full: 'būdvardis', exp: 'Žodis „būti“ → būdvardis su ilgąja ū.' },
  { masked: 'pasidž_ugti', miss: 'a', dist: ['ą', 'e', 'o'], full: 'pasidžiaugti', exp: 'Dvibalsis iau: rašoma „pasidžiaugti“.' },
  { masked: 'nuk_sti (ką nors)', miss: 'ą', dist: ['a', 'e', 'ę'], full: 'nukąsti', exp: 'kanda → nukąsti, rašoma nosinė ą.' }
];

const G4_SCIENCE_GEO = [
  { topic: 'Atsinaujinanti energija', q: 'Kuris iš šių energijos šaltinių yra atsinaujinantis ir neteršia oro?', ans: 'Saulės ir vėjo energija', wrong: ['Akmens anglis', 'Benzinas', 'Gamtinės dujos'], e: 'Saulė ir vėjas yra atsinaujinantys švarūs energijos šaltiniai.' },
  { topic: 'Žmogaus organizmas', q: 'Kuris organas pumpuoja kraują po visą žmogaus kūną?', ans: 'Širdis', wrong: ['Plaučiai', 'Skrandis', 'Smegenys'], e: 'Širdis veikia kaip raumeninis siurblys, varinėjantis kraują.' },
  { topic: 'Fizika: garsas ir šviesa', q: 'Kas sklinda greičiau: šviesa ar garsas?', ans: 'Šviesa sklinda daug greičiau', wrong: ['Garsas greičiau', 'Abiejų greitis lygus', 'Šviesa negali sklisti oru'], e: 'Todėl per perkūniją pirmiausia pamatome žaibą, o griaustinį išgirstame vėliau.' },
  { topic: 'Europos geografija', q: 'Kuris vandenynas plyti į vakarus nuo Europos?', ans: 'Atlanto vandenynas', wrong: ['Ramusis vandenynas', 'Indijos vandenynas', 'Arkties vandenynas'], e: 'Į vakarus nuo Europos žemyno yra Atlanto vandenynas.' }
];

// ==================== 1 KLASĖS GENERATORIAI ====================

function genG1AddSubNumber(rng) {
  const isAdd = rng() < 0.55;
  if (isAdd) {
    const a = randInt(5, 9, rng);
    const b = randInt(11 - a, 9, rng);
    const ans = a + b;
    const { options, correctIndex } = buildNumericOptions(ans, [-3, -2, -1, 1, 2, 3], 2, String, rng);
    return {
      id: `g1:add20:${a}+${b}`,
      templateId: 'g1_add_bridge',
      profile: 'linas',
      grade: 1,
      domain: 'math',
      subject: 'math',
      category: 'missing',
      topicLabel: 'Sudėtis per dešimtį',
      inputType: 'number',
      prompt: `Apskaičiuok ir įrašyk atsakymą:\n${a} + ${b} = ?`,
      visualSpec: { type: 'number_line', min: 0, max: 20, start: a, jump: b, op: '+' },
      options,
      correctIndex,
      correctValue: String(ans),
      acceptedValues: [String(ans)],
      explanation: `Iki dešimties trūksta ${10 - a}: ${a} + ${10 - a} = 10, ir dar + ${b - (10 - a)} = ${ans}.`
    };
  }
  const b = randInt(4, 9, rng);
  const ans = randInt(4, 9, rng);
  const a = Math.max(11, Math.min(19, b + ans));
  const realAns = a - b;
  const { options, correctIndex } = buildNumericOptions(realAns, [-3, -2, -1, 1, 2, 3], 1, String, rng);
  return {
    id: `g1:sub20:${a}-${b}`,
    templateId: 'g1_sub_bridge',
    profile: 'linas',
    grade: 1,
    domain: 'math',
    subject: 'math',
    category: 'missing',
    topicLabel: 'Atimtis per dešimtį',
    inputType: 'number',
    prompt: `Apskaičiuok ir įrašyk atsakymą:\n${a} − ${b} = ?`,
    visualSpec: { type: 'number_line', min: 0, max: 20, start: a, jump: -b, op: '-' },
    options,
    correctIndex,
    correctValue: String(realAns),
    acceptedValues: [String(realAns)],
    explanation: `Pirmiausia atimame iki 10: ${a} − ${a - 10} = 10, tada 10 − ${b - (a - 10)} = ${realAns}.`
  };
}

function genG1TensOnes(rng) {
  const tens = randInt(1, 3, rng);
  const ones = randInt(1, 9, rng);
  const val = tens * 10 + ones;
  const { options, correctIndex } = buildNumericOptions(val, [-10, -2, -1, 1, 2, 10], 10, String, rng);
  return {
    id: `g1:tens:${tens}:${ones}`,
    templateId: 'g1_tens_ones',
    profile: 'linas',
    grade: 1,
    domain: 'math',
    subject: 'math',
    category: 'double_half_scale',
    topicLabel: 'Dešimtys ir vienetai',
    inputType: 'choice',
    prompt: `Koks tai skaičius, jei jame yra ${tens} dešimt${tens === 1 ? 'is' : 'ys'} ir ${ones} vienet${ones === 1 ? 'as' : 'ai'}?`,
    visualSpec: null,
    options,
    correctIndex,
    correctValue: String(val),
    acceptedValues: [String(val)],
    explanation: `${tens} × 10 + ${ones} = ${val}.`
  };
}

function genG1Compare(rng) {
  const a = randInt(4, 11, rng);
  const b = randInt(3, 9, rng);
  const leftVal = a + b;
  const delta = pick([-2, -1, 0, 1, 2], rng);
  const rightVal = leftVal + delta;
  const sym = leftVal < rightVal ? '<' : leftVal === rightVal ? '=' : '>';
  return buildCompareTask({
    id: `g1:cmp:${a}+${b}:${rightVal}`,
    templateId: 'g1_compare',
    grade: 1,
    profile: 'linas',
    subject: 'math',
    topicLabel: 'Nelygybės',
    leftExpr: `${a} + ${b}`,
    leftVal,
    rightExpr: String(rightVal),
    rightVal,
    explanation: `${a} + ${b} = ${leftVal}, todėl ${leftVal} ${sym} ${rightVal}.`
  });
}

function genG1Clock(rng) {
  const h = randInt(1, 12, rng);
  const isHalf = rng() < 0.45;
  const m = isHalf ? 30 : 0;
  const label = isHalf ? `${h}:30` : `${h}:00`;
  const wrongPool = [
    `${(h % 12) + 1}:${isHalf ? '30' : '00'}`,
    `${h}:${isHalf ? '00' : '30'}`,
    `${h === 1 ? 12 : h - 1}:${isHalf ? '30' : '00'}`
  ];
  return makeChoiceTask({
    id: `g1:clk:${h}:${m}`,
    templateId: 'g1_clock',
    grade: 1,
    profile: 'linas',
    subject: 'math',
    category: 'clock',
    topicLabel: 'Laikrodis',
    inputType: 'choice',
    prompt: 'Kiek laiko rodo laikrodis?',
    visualSpec: { type: 'clock', hours: h, minutes: m },
    correctStr: label,
    wrongList: wrongPool,
    explanation: `Trumpa valandinė rodyklė ties ${h}, ilgoji minutinė ties ${isHalf ? '6 (30 min.)' : '12 (00 min.)'} → ${label}.`
  });
}

function genG1Scale(rng) {
  const a = randInt(2, 8, rng);
  const x = randInt(2, 9, rng);
  const total = a + x;
  const { options, correctIndex } = buildNumericOptions(x, [-3, -2, -1, 1, 2, 3], 1, (n) => `${n}`, rng);
  return {
    id: `g1:scale:${a}:${total}`,
    templateId: 'g1_scale',
    profile: 'linas',
    grade: 1,
    domain: 'math',
    subject: 'math',
    category: 'double_half_scale',
    topicLabel: 'Svarstyklių pusiausvyra',
    inputType: 'number',
    prompt: 'Svarstyklės yra pusiausvyroje. Koks skaičius (kg) slepiasi po „?“?',
    visualSpec: { type: 'scale', left: [total], right: [a, '?'], unit: 'kg' },
    options,
    correctIndex,
    correctValue: String(x),
    acceptedValues: [String(x), `${x} kg`],
    explanation: `Kad abi pusės svertų po ${total} kg: ${total} − ${a} = ${x} kg.`
  };
}

function genG1Geometry(rng) {
  const shapes = [
    { key: 'triangle', name: 'Trikampis', corners: 3 },
    { key: 'square', name: 'Kvadratas', corners: 4 },
    { key: 'rectangle', name: 'Stačiakampis', corners: 4 },
    { key: 'circle', name: 'Skritulys', corners: 0 }
  ];
  const chosen = pick(shapes, rng);
  if (rng() < 0.5) {
    return makeChoiceTask({
      id: `g1:geo:name:${chosen.key}`,
      templateId: 'g1_geo_name',
      grade: 1,
      profile: 'linas',
      subject: 'math',
      category: 'geometry',
      topicLabel: 'Geometrinės figūros',
      inputType: 'choice',
      prompt: 'Kaip vadinasi pavaizduota geometrinė figūra?',
      visualSpec: { type: 'shape_single', shape: chosen.key },
      correctStr: chosen.name,
      wrongList: shapes.filter((s) => s.key !== chosen.key).map((s) => s.name),
      explanation: `Ši figūra yra ${chosen.name.toLowerCase()} (turi ${chosen.corners} kampų).`
    });
  }
  const count = randInt(4, 8, rng);
  const arr = Array.from({ length: count }, () => chosen.key);
  const { options, correctIndex } = buildNumericOptions(count, [-2, -1, 1, 2, 3], 1, String, rng);
  return {
    id: `g1:geo:cnt:${chosen.key}:${count}`,
    templateId: 'g1_geo_count',
    profile: 'linas',
    grade: 1,
    domain: 'math',
    subject: 'math',
    category: 'geometry',
    topicLabel: 'Figūrų skaičiavimas',
    inputType: 'number',
    prompt: 'Suskaičiuok, kiek iš viso figūrų pavaizduota paveikslėlyje:',
    visualSpec: { type: 'shapes_count', shapes: arr },
    options,
    correctIndex,
    correctValue: String(count),
    acceptedValues: [String(count)],
    explanation: `Paveikslėlyje iš viso yra ${count} figūros.`
  };
}

function genG1Sequence(rng) {
  const step = pick([2, 3, -2], rng);
  const start = step > 0 ? randInt(1, 8, rng) : randInt(12, 18, rng);
  const seq = [start, start + step, start + step * 2, start + step * 3];
  const ans = start + step * 4;
  const { options, correctIndex } = buildNumericOptions(ans, [-3, -2, -1, 1, 2, 3], 0, String, rng);
  return {
    id: `g1:seq:${start}:${step}`,
    templateId: 'g1_sequence',
    profile: 'linas',
    grade: 1,
    domain: 'math',
    subject: 'logic',
    category: 'sequence',
    topicLabel: 'Skaičių seka',
    inputType: 'number',
    prompt: `Pratęsk skaičių seką:\n${seq.join(', ')}, ?`,
    visualSpec: null,
    options,
    correctIndex,
    correctValue: String(ans),
    acceptedValues: [String(ans)],
    explanation: `Kiekvienas žingsnis keičiasi po ${step > 0 ? `+${step}` : step}: ${seq[3]} ${step > 0 ? '+' : '−'} ${Math.abs(step)} = ${ans}.`
  };
}

function genG1OddOneOut(rng) {
  const bank = [
    { q: 'Kuris žodis NETINKA šioje eilėje?', ans: 'Dviratis', wrong: ['Obuolys', 'Kriaušė', 'Bananas'], e: 'Obuolys, kriaušė ir bananas yra vaisiai, o dviratis – transporto priemonė.' },
    { q: 'Kuris gyvūnas NEGYVENA Lietuvos miškuose laisvėje?', ans: 'Pingvinas', wrong: ['Lapė', 'Vilkas', 'Stirna'], e: 'Pingvinai gyvena šaltuose pietų kraštuose, o ne Lietuvos miškuose.' },
    { q: 'Kuri spalva NĖRA šviesofore?', ans: 'Mėlyna', wrong: ['Raudona', 'Geltona', 'Žalia'], e: 'Šviesoforo spalvos yra raudona, geltona ir žalia.' },
    { q: 'Kuris daiktas skirtas MATUOTI ilgį?', ans: 'Liniuotė', wrong: ['Šaukštas', 'Pagalvė', 'Sąsiuvinis'], e: 'Ilgį matuojame liniuote centimetrais.' }
  ];
  const item = pick(bank, rng);
  return makeChoiceTask({
    id: `g1:odd:${item.ans}`,
    templateId: 'g1_odd_out',
    grade: 1,
    profile: 'linas',
    subject: 'logic',
    category: 'sequence',
    topicLabel: 'Logika: kas netinka?',
    inputType: 'choice',
    prompt: item.q,
    correctStr: item.ans,
    wrongList: item.wrong,
    explanation: item.e
  });
}

function genG1Economics(rng) {
  const mode = rng();
  if (mode < 0.38) {
    const items = [
      { label: 'Sultys', price: randInt(2, 5, rng) },
      { label: 'Bandelė', price: randInt(1, 4, rng) }
    ];
    const total = items[0].price + items[1].price;
    const { options, correctIndex } = buildNumericOptions(total, [-2, -1, 1, 2, 3], 1, String, rng);
    return {
      id: `g1:eco:sum:${items[0].price}:${items[1].price}`,
      templateId: 'g1_eco_sum',
      profile: 'linas',
      grade: 1,
      domain: 'general',
      subject: 'economics',
      category: 'money',
      topicLabel: 'Mini ekonomika: kainos',
      inputType: 'number',
      prompt: 'Kiek eurų iš viso kainuoja abi prekės kartu?',
      visualSpec: { type: 'money', mode: 'sum', items },
      options,
      correctIndex,
      correctValue: String(total),
      acceptedValues: [String(total), `${total} €`],
      explanation: `${items[0].price} € + ${items[1].price} € = ${total} €.`
    };
  }
  if (mode < 0.72) {
    const paid = pick([10, 20], rng);
    const price = paid === 10 ? randInt(3, 8, rng) : randInt(6, 15, rng);
    const label = pick(['Knyga', 'Žaislas', 'Pieštukai', 'Kamuolys'], rng);
    const change = paid - price;
    const { options, correctIndex } = buildNumericOptions(change, [-3, -2, -1, 1, 2, 3], 1, (n) => `${n} €`, rng);
    return {
      id: `g1:eco:chg:${paid}:${price}`,
      templateId: 'g1_eco_change',
      profile: 'linas',
      grade: 1,
      domain: 'general',
      subject: 'economics',
      category: 'money',
      topicLabel: 'Mini ekonomika: grąža',
      inputType: 'choice',
      prompt: `Prekė („${label}“) kainuoja ${price} €. Sumokėjai ${paid} € banknotu. Kiek liks grąžos?`,
      visualSpec: { type: 'money', mode: 'change', paid, price, label },
      options,
      correctIndex,
      correctValue: `${change} €`,
      acceptedValues: [String(change), `${change} €`],
      explanation: `${paid} € − ${price} € = ${change} € grąžos.`
    };
  }
  const pA = randInt(3, 8, rng);
  const pB = pA + randInt(2, 6, rng);
  const swap = rng() < 0.5;
  const itemA = { title: 'Žaislas A', sub: '1 vnt.', priceText: `${swap ? pB : pA} €` };
  const itemB = { title: 'Žaislas B', sub: '1 vnt.', priceText: `${swap ? pA : pB} €` };
  const cheaper = swap ? 'Žaislas B' : 'Žaislas A';
  return makeChoiceTask({
    id: `g1:eco:cmp:${pA}:${pB}:${swap ? 1 : 0}`,
    templateId: 'g1_eco_cheaper',
    grade: 1,
    profile: 'linas',
    subject: 'economics',
    category: 'money',
    topicLabel: 'Mini ekonomika: kas pigiau?',
    inputType: 'choice',
    prompt: 'Kuris žaislas yra PIGESNIS?',
    visualSpec: { type: 'price_compare', left: itemA, right: itemB },
    correctStr: cheaper,
    wrongList: [cheaper === 'Žaislas A' ? 'Žaislas B' : 'Žaislas A', 'Kainos vienodos', 'Neįmanoma pasakyti'],
    explanation: `${cheaper} kainuoja ${pA} €, o kitas – ${pB} €.`
  });
}

function genG1Lithuanian(rng, forcedType = null) {
  const mode = forcedType || pick(['letter', 'letter', 'syllables', 'antonym', 'punctuation'], rng);
  if (mode === 'letter') {
    const w = pick(G1_WORDS_LETTER, rng);
    return buildLetterTask({
      id: `g1:lt:let:${w.full}`,
      templateId: 'g1_lt_letter',
      grade: 1,
      profile: 'linas',
      maskedWord: w.masked,
      missingLetter: w.miss,
      distractors: w.dist,
      fullWord: w.full,
      explanation: w.exp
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
      domain: 'general',
      subject: 'lithuanian',
      category: 'verbal_logic',
      topicLabel: 'Skiemenų skaičius',
      inputType: 'number',
      prompt: `Kiek skiemenų yra žodyje „${w.display}“? (Įrašyk skaičių)`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(w.syl),
      acceptedValues: [String(w.syl)],
      explanation: `Žodis skiemenuojamas „${w.word}“ – iš viso ${w.syl} skiemenys.`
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
      category: 'music_english',
      topicLabel: 'Priešingi žodžiai',
      inputType: 'choice',
      prompt: `Parink priešingą žodį žodžiui „${item.w}“:`,
      correctStr: item.ans,
      wrongList: item.wrong,
      explanation: `Priešingas žodis: ${item.w} ↔ ${item.ans}.`
    });
  }
  const sents = [
    { s: 'Kelinta dabar valanda_', ans: '?', exp: 'Tai klausimas, todėl sakinio gale rašomas klaustukas „?“.' },
    { s: 'Lauke šviečia šilta saulė_', ans: '.', exp: 'Tai tiesioginis sakinys (pasakojimas), todėl gale rašomas taškas „.“.' },
    { s: 'Valio, mes laimėjome_', ans: '!', exp: 'Tai džiaugsmingas šūksnis, todėl rašomas šauktukas „!“.' }
  ];
  const st = pick(sents, rng);
  return makeChoiceTask({
    id: `g1:lt:pct:${st.ans}`,
    templateId: 'g1_lt_punct',
    grade: 1,
    profile: 'linas',
    subject: 'lithuanian',
    category: 'music_english',
    topicLabel: 'Sakinio ženklas',
    inputType: 'choice',
    prompt: `Kokį ženklą reikia parašyti sakinio gale?\n„${st.s}“`,
    correctStr: st.ans,
    wrongList: ['.', '?', '!', ','].filter((x) => x !== st.ans),
    explanation: st.exp
  });
}

function genG1TrueFalse(rng) {
  const item = pick(G1_TRUEFALSE, rng);
  return buildTrueFalseTask({
    id: `g1:tf:${item.s.slice(0, 18)}`,
    templateId: 'g1_truefalse',
    grade: 1,
    profile: 'linas',
    subject: item.sub,
    category: 'nature',
    topicLabel: item.sub === 'economics' ? 'Mini ekonomika' : 'Gamta ir žinios',
    statement: item.s,
    isTrue: item.t,
    explanation: item.e
  });
}

// ==================== 2 KLASĖS GENERATORIAI ====================

function genG2AddSub100(rng) {
  const isAdd = rng() < 0.55;
  if (isAdd) {
    const a = randInt(24, 67, rng);
    const b = randInt(14, 98 - a, rng);
    const ans = a + b;
    const { options, correctIndex } = buildNumericOptions(ans, [-10, -2, -1, 1, 2, 10], 10, String, rng);
    return {
      id: `g2:add100:${a}+${b}`,
      templateId: 'g2_add100',
      profile: 'linas',
      grade: 2,
      domain: 'math',
      subject: 'math',
      category: 'missing',
      topicLabel: 'Sudėtis iki 100',
      inputType: 'number',
      prompt: `Apskaičiuok:\n${a} + ${b} = ?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      acceptedValues: [String(ans)],
      explanation: `${a} + ${b} = ${ans}.`
    };
  }
  const b = randInt(13, 46, rng);
  const ans = randInt(14, 52, rng);
  const a = b + ans;
  const { options, correctIndex } = buildNumericOptions(ans, [-10, -2, -1, 1, 2, 10], 5, String, rng);
  return {
    id: `g2:sub100:${a}-${b}`,
    templateId: 'g2_sub100',
    profile: 'linas',
    grade: 2,
    domain: 'math',
    subject: 'math',
    category: 'missing',
    topicLabel: 'Atimtis iki 100',
    inputType: 'number',
    prompt: `Apskaičiuok:\n${a} − ${b} = ?`,
    visualSpec: null,
    options,
    correctIndex,
    correctValue: String(ans),
    acceptedValues: [String(ans)],
    explanation: `${a} − ${b} = ${ans}.`
  };
}

function genG2MulSmall(rng) {
  const a = randInt(2, 5, rng);
  const b = randInt(2, 9, rng);
  const ans = a * b;
  const { options, correctIndex } = buildNumericOptions(ans, [-a, -2, -1, 1, 2, a], 2, String, rng);
  return {
    id: `g2:mul:${a}x${b}`,
    templateId: 'g2_mul_small',
    profile: 'linas',
    grade: 2,
    domain: 'math',
    subject: 'math',
    category: 'missing',
    topicLabel: 'Pradinė daugyba (2–5)',
    inputType: 'number',
    prompt: `Sudaugink:\n${a} × ${b} = ?`,
    visualSpec: null,
    options,
    correctIndex,
    correctValue: String(ans),
    acceptedValues: [String(ans)],
    explanation: `${a} kartus po ${b} yra ${ans}.`
  };
}

function genG2Compare(rng) {
  const a = randInt(22, 54, rng);
  const b = randInt(12, 35, rng);
  const leftVal = a + b;
  const rightVal = leftVal + pick([-4, -2, 0, 2, 4], rng);
  const sym = leftVal < rightVal ? '<' : leftVal === rightVal ? '=' : '>';
  return buildCompareTask({
    id: `g2:cmp:${a}+${b}:${rightVal}`,
    templateId: 'g2_compare',
    grade: 2,
    profile: 'linas',
    subject: 'math',
    topicLabel: 'Palyginimai iki 100',
    leftExpr: `${a} + ${b}`,
    leftVal,
    rightExpr: String(rightVal),
    rightVal,
    explanation: `${a} + ${b} = ${leftVal}, todėl ${leftVal} ${sym} ${rightVal}.`
  });
}

function genG2Clock(rng) {
  const h = randInt(1, 12, rng);
  const m = pick([15, 30, 45, 0], rng);
  const ans = `${h}:${String(m).padStart(2, '0')}`;
  const wrongs = [15, 30, 45, 0]
    .filter((mm) => mm !== m)
    .map((mm) => `${h}:${String(mm).padStart(2, '0')}`);
  return makeChoiceTask({
    id: `g2:clk:${h}:${m}`,
    templateId: 'g2_clock',
    grade: 2,
    profile: 'linas',
    subject: 'math',
    category: 'clock',
    topicLabel: 'Laikrodis (ketvirčiai)',
    inputType: 'choice',
    prompt: 'Kiek tiksliai rodo analoginis laikrodis?',
    visualSpec: { type: 'clock', hours: h, minutes: m },
    correctStr: ans,
    wrongList: wrongs,
    explanation: `Minutinė rodyklė ties ${m === 0 ? 12 : m / 5} (${m} min.) → ${ans}.`
  });
}

function genG2Economics(rng) {
  const paid = pick([20, 50], rng);
  const price = paid === 20 ? randInt(7, 16, rng) : randInt(15, 38, rng);
  const chg = paid - price;
  const { options, correctIndex } = buildNumericOptions(chg, [-5, -2, -1, 1, 2, 5], 1, (n) => `${n} €`, rng);
  return {
    id: `g2:eco:chg:${paid}:${price}`,
    templateId: 'g2_eco_change',
    profile: 'linas',
    grade: 2,
    domain: 'general',
    subject: 'economics',
    category: 'money',
    topicLabel: 'Ekonomika ir grąža',
    inputType: 'choice',
    prompt: `Pirkai stalo žaidimą už ${price} € ir sumokėjai ${paid} € banknotu. Kiek gausi grąžos?`,
    visualSpec: { type: 'money', mode: 'change', paid, price, label: 'Žaidimas' },
    options,
    correctIndex,
    correctValue: `${chg} €`,
    acceptedValues: [String(chg), `${chg} €`],
    explanation: `${paid} € − ${price} € = ${chg} €.`
  };
}

function genG2Lithuanian(rng) {
  const w = pick(G2_WORDS_LETTER, rng);
  return buildLetterTask({
    id: `g2:lt:${w.full}`,
    templateId: 'g2_lt_letter',
    grade: 2,
    profile: 'linas',
    maskedWord: w.masked,
    missingLetter: w.miss,
    distractors: w.dist,
    fullWord: w.full,
    explanation: w.exp
  });
}

function genG2Logic(rng) {
  const step = pick([3, 4, 5], rng);
  const start = randInt(5, 20, rng);
  const seq = [start, start + step, start + step * 2, start + step * 3];
  const ans = start + step * 4;
  const { options, correctIndex } = buildNumericOptions(ans, [-4, -2, -1, 1, 2, 4], 1, String, rng);
  return {
    id: `g2:seq:${start}:${step}`,
    templateId: 'g2_seq',
    profile: 'linas',
    grade: 2,
    domain: 'math',
    subject: 'logic',
    category: 'sequence',
    topicLabel: 'Sekos ir dėsniai',
    inputType: 'number',
    prompt: `Koks kitas skaičius sekoje?\n${seq.join(', ')}, ?`,
    visualSpec: null,
    options,
    correctIndex,
    correctValue: String(ans),
    acceptedValues: [String(ans)],
    explanation: `Pridedame po +${step}: ${seq[3]} + ${step} = ${ans}.`
  };
}

function genG2ScienceTF(rng) {
  const bank = [
    { s: 'Sušalęs vanduo virsta kietu ledu, o užviręs – garais.', t: true, sub: 'science', e: 'Teisinga! Tai 3 vandens būsenos: skysta, kieta ir dujinė.' },
    { s: 'Augalai vandenį iš žemės siurbia savo šaknimis.', t: true, sub: 'science', e: 'Teisinga! Šaknys tiekia augalui vandenį ir mineralines medžiagas.' },
    { s: '1 metras turi 10 centimetrų.', t: false, sub: 'math', e: 'Neteisinga! 1 metras turi 100 centimetrų (1 m = 10 dm = 100 cm).' },
    { s: 'Taupant dalį kišenpinigių kiekvieną savaitę, galima sukaupti didesniam tikslui.', t: true, sub: 'economics', e: 'Teisinga! Reguliarus taupymas padeda pasiekti tikslą.' }
  ];
  const item = pick(bank, rng);
  return buildTrueFalseTask({
    id: `g2:tf:${item.s.slice(0, 16)}`,
    templateId: 'g2_tf',
    grade: 2,
    profile: 'linas',
    subject: item.sub,
    category: 'nature',
    topicLabel: 'Gamta ir žinios',
    statement: item.s,
    isTrue: item.t,
    explanation: item.e
  });
}

// ==================== 3 KLASĖS GENERATORIAI ====================

function genG3MulDivRem(rng) {
  const mode = rng();
  if (mode < 0.45) {
    const a = randInt(4, 9, rng);
    const b = randInt(4, 9, rng);
    const isDiv = rng() < 0.45;
    if (isDiv) {
      const prod = a * b;
      const { options, correctIndex } = buildNumericOptions(a, [-3, -2, -1, 1, 2, 3], 2, String, rng);
      return {
        id: `g3:div:${prod}:${b}`,
        templateId: 'g3_div',
        profile: 'lukas',
        grade: 3,
        domain: 'math',
        subject: 'math',
        category: 'division_remainder',
        topicLabel: 'Dalyba iki 100',
        inputType: 'number',
        prompt: `Įrašyk dalmenį:\n${prod} : ${b} = ?`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(a),
        acceptedValues: [String(a)],
        explanation: `${prod} : ${b} = ${a}, nes ${a} × ${b} = ${prod}.`
      };
    }
    const ans = a * b;
    const { options, correctIndex } = buildNumericOptions(ans, [-a, -2, -1, 1, 2, a], 4, String, rng);
    return {
      id: `g3:mul:${a}x${b}`,
      templateId: 'g3_mul',
      profile: 'lukas',
      grade: 3,
      domain: 'math',
      subject: 'math',
      category: 'division_remainder',
      topicLabel: 'Daugyba',
      inputType: 'number',
      prompt: `Įrašyk sandaugą:\n${a} × ${b} = ?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      acceptedValues: [String(ans)],
      explanation: `${a} × ${b} = ${ans}.`
    };
  }
  if (mode < 0.72) {
    const d = randInt(4, 9, rng);
    const q = randInt(3, 9, rng);
    const rem = randInt(1, d - 1, rng);
    const dividend = d * q + rem;
    const { options, correctIndex } = buildNumericOptions(rem, [-2, -1, 1, 2, 3], 0, String, rng);
    return {
      id: `g3:rem:${dividend}:${d}`,
      templateId: 'g3_remainder',
      profile: 'lukas',
      grade: 3,
      domain: 'math',
      subject: 'math',
      category: 'division_remainder',
      topicLabel: 'Dalyba su liekana',
      inputType: 'number',
      prompt: `Kokia LIEKANA gaunama dalijant:\n${dividend} : ${d} = ${q} (liekana ?)`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(rem),
      acceptedValues: [String(rem)],
      explanation: `${d} × ${q} = ${d * q}, todėl ${dividend} − ${d * q} = ${rem} (liekana).`
    };
  }
  // Veiksmai su skliaustais
  const d = randInt(3, 8, rng);
  const q = randInt(4, 9, rng);
  const sum = d * q;
  const x = randInt(8, sum - 6, rng);
  const y = sum - x;
  const { options, correctIndex } = buildNumericOptions(q, [-3, -2, -1, 1, 2, 3], 1, String, rng);
  return {
    id: `g3:par:${x}+${y}:${d}`,
    templateId: 'g3_parens',
    profile: 'lukas',
    grade: 3,
    domain: 'math',
    subject: 'math',
    category: 'order_of_ops',
    topicLabel: 'Veiksmai su skliaustais',
    inputType: 'number',
    prompt: `Apskaičiuok reiškinį:\n(${x} + ${y}) : ${d} = ?`,
    visualSpec: null,
    options,
    correctIndex,
    correctValue: String(q),
    acceptedValues: [String(q)],
    explanation: `Pirmiausia skliaustuose: ${x} + ${y} = ${sum}. Tada ${sum} : ${d} = ${q}.`
  };
}

function genG3AddSub1000(rng) {
  const isAdd = rng() < 0.5;
  if (isAdd) {
    const a = randInt(145, 520, rng);
    const b = randInt(125, 980 - a, rng);
    const ans = a + b;
    const { options, correctIndex } = buildNumericOptions(ans, [-100, -10, -2, 2, 10, 100], 50, String, rng);
    return {
      id: `g3:add1000:${a}+${b}`,
      templateId: 'g3_add1000',
      profile: 'lukas',
      grade: 3,
      domain: 'math',
      subject: 'math',
      category: 'order_of_ops',
      topicLabel: 'Triženkliai skaičiai iki 1000',
      inputType: 'choice',
      prompt: `Apskaičiuok sumą:\n${a} + ${b} = ?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      acceptedValues: [String(ans)],
      explanation: `${a} + ${b} = ${ans}.`
    };
  }
  const b = randInt(115, 380, rng);
  const ans = randInt(120, 560, rng);
  const a = b + ans;
  const { options, correctIndex } = buildNumericOptions(ans, [-100, -10, -1, 1, 10, 100], 20, String, rng);
  return {
    id: `g3:sub1000:${a}-${b}`,
    templateId: 'g3_sub1000',
    profile: 'lukas',
    grade: 3,
    domain: 'math',
    subject: 'math',
    category: 'order_of_ops',
    topicLabel: 'Triženkliai skaičiai iki 1000',
    inputType: 'number',
    prompt: `Apskaičiuok skirtumą:\n${a} − ${b} = ?`,
    visualSpec: null,
    options,
    correctIndex,
    correctValue: String(ans),
    acceptedValues: [String(ans)],
    explanation: `${a} − ${b} = ${ans}.`
  };
}

function genG3PerimAreaBar(rng) {
  const r = rng();
  if (r < 0.36) {
    // Stulpelinė diagrama (SVG)
    const d1 = randInt(12, 24, rng);
    const diff = randInt(5, 16, rng);
    const d2 = d1 + diff;
    const d3 = randInt(10, 30, rng);
    const d4 = randInt(14, 34, rng);
    const bars = [
      { label: 'Pr', value: d1, color: '#38bdf8' },
      { label: 'An', value: d2, color: '#34d399' },
      { label: 'Tr', value: d3, color: '#fbbf24' },
      { label: 'Kt', value: d4, color: '#a78bfa' }
    ];
    const { options, correctIndex } = buildNumericOptions(diff, [-4, -2, -1, 1, 2, 4], 1, String, rng);
    return {
      id: `g3:bar:${d1}:${d2}:${d3}`,
      templateId: 'g3_bar_chart',
      profile: 'lukas',
      grade: 3,
      domain: 'math',
      subject: 'math',
      category: 'fractions',
      topicLabel: 'Stulpelinė diagrama',
      inputType: 'number',
      prompt: `Diagramoje parodyti surinkti taškai. Kiek taškų DAUGIAU surinko antradienį (An) nei pirmadienį (Pr)?`,
      visualSpec: { type: 'bar_chart', title: 'Savaitės taškai', bars },
      options,
      correctIndex,
      correctValue: String(diff),
      acceptedValues: [String(diff)],
      explanation: `Antradienį surinkta ${d2}, o pirmadienį ${d1}: ${d2} − ${d1} = ${diff}.`
    };
  }
  if (r < 0.72) {
    const w = randInt(4, 11, rng);
    const h = randInt(3, 8, rng);
    const isPerim = rng() < 0.5;
    const ans = isPerim ? 2 * (w + h) : w * h;
    const unit = isPerim ? 'cm' : 'cm²';
    const { options, correctIndex } = buildNumericOptions(ans, [-4, -2, -1, 1, 2, 4], 4, (n) => `${n} ${unit}`, rng);
    return {
      id: `g3:rect:${isPerim ? 'p' : 's'}:${w}:${h}`,
      templateId: 'g3_perim_area',
      profile: 'lukas',
      grade: 3,
      domain: 'math',
      subject: 'math',
      category: 'perimeter_area',
      topicLabel: isPerim ? 'Perimetras' : 'Plotas',
      inputType: 'choice',
      prompt: isPerim ? 'Apskaičiuok stačiakampio perimetrą:' : 'Apskaičiuok stačiakampio plotą:',
      visualSpec: { type: 'rectangle', widthVal: w, heightVal: h, unit: 'cm', ask: isPerim ? 'perimeter' : 'area' },
      options,
      correctIndex,
      correctValue: `${ans} ${unit}`,
      acceptedValues: [String(ans), `${ans} ${unit}`],
      explanation: isPerim ? `P = (${w} + ${h}) × 2 = ${ans} cm.` : `S = ${w} × ${h} = ${ans} cm².`
    };
  }
  const den = pick([3, 4, 5, 6, 8], rng);
  const num = randInt(1, den - 1, rng);
  const ans = `${num}/${den}`;
  const wrongs = [`${den - num}/${den}`, `${num}/${den + 1}`, `1/${den + 1}`].filter((x) => x !== ans);
  return makeChoiceTask({
    id: `g3:frac:${num}:${den}`,
    templateId: 'g3_fractions',
    grade: 3,
    profile: 'lukas',
    subject: 'math',
    category: 'fractions',
    topicLabel: 'Trupmenos (SVG)',
    inputType: 'choice',
    prompt: 'Kokia picos dalis yra NUSPALVINTA?',
    visualSpec: { type: 'fraction', numerator: num, denominator: den, shape: rng() < 0.5 ? 'circle' : 'bar' },
    correctStr: ans,
    wrongList: [...wrongs, `${num}/${den + 2}`],
    explanation: `Iš viso yra ${den} lygios dalys, o nuspalvintos ${num} dalys → ${ans}.`
  });
}

function genG3UnitsClockCompare(rng, forcedMode = null) {
  const mode = forcedMode || (rng() < 0.36 ? 'compare' : rng() < 0.7 ? 'units' : 'clock');
  if (mode === 'compare') {
    const a = randInt(4, 9, rng);
    const b = randInt(4, 9, rng);
    const leftVal = a * b;
    const rightVal = leftVal + pick([-4, -2, 0, 2, 4], rng);
    const sym = leftVal < rightVal ? '<' : leftVal === rightVal ? '=' : '>';
    return buildCompareTask({
      id: `g3:cmp:${a}x${b}:${rightVal}`,
      templateId: 'g3_compare',
      grade: 3,
      profile: 'lukas',
      subject: 'math',
      topicLabel: 'Palyginimai',
      leftExpr: `${a} × ${b}`,
      leftVal,
      rightExpr: String(rightVal),
      rightVal,
      explanation: `${a} × ${b} = ${leftVal}, todėl ${leftVal} ${sym} ${rightVal}.`
    });
  }
  if (mode === 'units') {
    const km = randInt(1, 5, rng);
    const m = pick([150, 250, 400, 500, 750], rng);
    const ans = km * 1000 + m;
    const { options, correctIndex } = buildNumericOptions(ans, [-500, -100, -50, 50, 100, 500], 500, (n) => `${n}`, rng);
    return {
      id: `g3:units:${km}:${m}`,
      templateId: 'g3_units',
      profile: 'lukas',
      grade: 3,
      domain: 'math',
      subject: 'math',
      category: 'units',
      topicLabel: 'Matavimo vienetai',
      inputType: 'number',
      prompt: `Paversk metrais:\n${km} km ${m} m = ? m`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      acceptedValues: [String(ans), `${ans} m`],
      explanation: `1 km = 1000 m, todėl ${km} × 1000 + ${m} = ${ans} m.`
    };
  }
  const h = randInt(1, 11, rng);
  const m = pick([15, 25, 35, 45, 50], rng);
  const pmH = h + 12;
  const ans = `${pmH}:${String(m).padStart(2, '0')}`;
  return makeChoiceTask({
    id: `g3:clk24:${h}:${m}`,
    templateId: 'g3_clock24',
    grade: 3,
    profile: 'lukas',
    subject: 'math',
    category: 'clock_time',
    topicLabel: '24 val. laikrodis',
    inputType: 'choice',
    prompt: 'Dabar yra POPIETĖ (po 12 val.). Kiek laiko rodo laikrodis 24 val. formatu?',
    visualSpec: { type: 'clock', hours: h, minutes: m, periodLabel: 'POPIETĖ' },
    correctStr: ans,
    wrongList: [
      `${h}:${String(m).padStart(2, '0')}`,
      `${pmH + 1}:${String(m).padStart(2, '0')}`,
      `${pmH - 1}:${String((m + 10) % 60).padStart(2, '0')}`
    ],
    explanation: `Popiet pridėjus 12 val.: ${h} + 12 = ${pmH} → ${ans}.`
  });
}

function genG3Economics(rng) {
  const mode = rng();
  if (mode < 0.34) {
    // Vieneto kainos palyginimas (pvz., 3 sultys = 6 €, o 1 tokios pat sultys = 2,50 €)
    const unitBulk = pick([2, 3, 4], rng);
    const packQty = pick([3, 4], rng);
    const packPrice = unitBulk * packQty;
    const singleCents = unitBulk * 100 + pick([50, 80], rng);
    const singleStr = `${(singleCents / 100).toFixed(2).replace('.', ',')} €`;
    return makeChoiceTask({
      id: `g3:eco:unit:${packQty}:${packPrice}:${singleCents}`,
      templateId: 'g3_eco_unit',
      grade: 3,
      profile: 'lukas',
      subject: 'economics',
      category: 'word_problem_2step',
      topicLabel: 'Ekonomika: vieneto kaina',
      inputType: 'choice',
      prompt: `${packQty} sultys pakuotėje kainuoja ${packPrice} €, o 1 tokios pat sultys – ${singleStr}. Kuris pasirinkimas PIGESNIS už vieną vienetą?`,
      visualSpec: {
        type: 'price_compare',
        left: { title: `${packQty} vnt. pakuotė`, sub: `Iš viso ${packPrice} €`, priceText: `${packPrice} €` },
        right: { title: '1 vnt. atskirai', sub: 'Vieno kaina', priceText: singleStr }
      },
      correctStr: `${packQty} vnt. pakuotė (${unitBulk} €/vnt.)`,
      wrongList: [
        `1 vnt. atskirai (${singleStr})`,
        'Abu kainuoja lygiai tiek pat',
        'Pakuotė visada brangesnė'
      ],
      explanation: `Pakuotėje 1 sultys kainuoja ${packPrice} : ${packQty} = ${unitBulk} €, o tai pigiau nei ${singleStr}.`
    });
  }
  if (mode < 0.67) {
    // Nuolaida pirkinių krepšeliui
    const orig = randInt(18, 45, rng);
    const disc = randInt(4, 12, rng);
    const ans = orig - disc;
    const { options, correctIndex } = buildNumericOptions(ans, [-4, -2, -1, 1, 2, 4], 4, String, rng);
    return {
      id: `g3:eco:disc:${orig}:${disc}`,
      templateId: 'g3_eco_discount',
      profile: 'lukas',
      grade: 3,
      domain: 'general',
      subject: 'economics',
      category: 'word_problem_2step',
      topicLabel: 'Ekonomika: nuolaidos',
      inputType: 'number',
      prompt: `Stalo žaidimas kainavo ${orig} €, bet šiandien taikoma ${disc} € nuolaida. Kiek eurų sumokėsi su nuolaida?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      acceptedValues: [String(ans), `${ans} €`],
      explanation: `${orig} € − ${disc} € = ${ans} €.`
    };
  }
  // Taupymo planas
  const perWeek = randInt(3, 7, rng);
  const weeks = randInt(4, 8, rng);
  const target = perWeek * weeks;
  const { options, correctIndex } = buildNumericOptions(weeks, [-2, -1, 1, 2, 3], 2, String, rng);
  return {
    id: `g3:eco:save:${perWeek}:${weeks}`,
    templateId: 'g3_eco_savings',
    profile: 'lukas',
    grade: 3,
    domain: 'general',
    subject: 'economics',
    category: 'word_problem_2step',
    topicLabel: 'Ekonomika: taupymo planas',
    inputType: 'number',
    prompt: `Taupai po ${perWeek} € per savaitę. Po kelių savaičių sutaupysi ${target} € naujam žaidimui?`,
    visualSpec: null,
    options,
    correctIndex,
    correctValue: String(weeks),
    acceptedValues: [String(weeks)],
    explanation: `${target} € : ${perWeek} € = ${weeks} savaitės.`
  };
}

function genG3Lithuanian(rng, forcedType = null) {
  const pickLetter = forcedType === 'letter' || (!forcedType && rng() < 0.72);
  if (pickLetter) {
    const w = pick(G3_WORDS_LETTER, rng);
    return buildLetterTask({
      id: `g3:lt:let:${w.full}`,
      templateId: 'g3_lt_letter',
      grade: 3,
      profile: 'lukas',
      maskedWord: w.masked,
      missingLetter: w.miss,
      distractors: w.dist,
      fullWord: w.full,
      explanation: w.exp
    });
  }
  const p = pick(G3_PARTS_OF_SPEECH, rng);
  return makeChoiceTask({
    id: `g3:lt:pos:${p.word}`,
    templateId: 'g3_lt_pos',
    grade: 3,
    profile: 'lukas',
    subject: 'lithuanian',
    category: 'music_english_3',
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
    explanation: p.exp
  });
}

function genG3LogicCompass(rng) {
  if (rng() < 0.55) {
    const turns = [
      { start: 'Š', cw: true, deg: 90, ans: 'Rytai (R)' },
      { start: 'Š', cw: false, deg: 90, ans: 'Vakarai (V)' },
      { start: 'R', cw: true, deg: 90, ans: 'Pietūs (P)' },
      { start: 'P', cw: false, deg: 90, ans: 'Rytai (R)' },
      { start: 'Š', cw: true, deg: 180, ans: 'Pietūs (P)' }
    ];
    const t = pick(turns, rng);
    const names = { Š: 'Šiaurę (Š)', R: 'Rytus (R)', P: 'Pietus (P)', V: 'Vakarus (V)' };
    return makeChoiceTask({
      id: `g3:comp:${t.start}:${t.cw ? 'cw' : 'ccw'}:${t.deg}`,
      templateId: 'g3_compass',
      grade: 3,
      profile: 'lukas',
      subject: 'logic',
      category: 'compass',
      topicLabel: 'Kompasas ir kryptys',
      inputType: 'choice',
      prompt: `Stovi atsisukęs į ${names[t.start]}. Į kurią kryptį žiūrėsi pasisukęs ${t.deg}° ${t.cw ? 'pagal laikrodžio rodyklę (į dešinę)' : 'prieš laikrodžio rodyklę (į kairę)'}?`,
      visualSpec: { type: 'compass', startDir: t.start },
      correctStr: t.ans,
      wrongList: ['Šiaurė (Š)', 'Rytai (R)', 'Pietūs (P)', 'Vakarai (V)'].filter((x) => x !== t.ans),
      explanation: `Pagal laikrodžio rodyklę: Š → R → P → V. Atsakymas: ${t.ans}.`
    });
  }
  const a = randInt(2, 6, rng);
  const seq = [a, a * 2, a * 4, a * 8];
  const ans = a * 16;
  const { options, correctIndex } = buildNumericOptions(ans, [-16, -8, -4, 4, 8, 16], 4, String, rng);
  return {
    id: `g3:seq2:${a}`,
    templateId: 'g3_seq_double',
    profile: 'lukas',
    grade: 3,
    domain: 'math',
    subject: 'logic',
    category: 'sequences_equations',
    topicLabel: 'Skaičių seka (dvigubėjimas)',
    inputType: 'number',
    prompt: `Atrask dėsnį ir pratęsk seką:\n${seq.join(', ')}, ?`,
    visualSpec: null,
    options,
    correctIndex,
    correctValue: String(ans),
    acceptedValues: [String(ans)],
    explanation: `Kiekvienas kitas skaičius padvigubėja (×2): ${seq[3]} × 2 = ${ans}.`
  };
}

function genG3Science(rng, forcedMode = null) {
  const useTF = forcedMode === 'truefalse' || (forcedMode === null && rng() < 0.5);
  if (useTF) {
    const item = pick(G3_TRUEFALSE, rng);
    return buildTrueFalseTask({
      id: `g3:tf:${item.s.slice(0, 18)}`,
      templateId: 'g3_tf',
      grade: 3,
      profile: 'lukas',
      subject: item.sub,
      category: 'digital_safety',
      topicLabel: item.sub === 'economics' ? 'Ekonomika' : 'Mokslas ir saugumas',
      statement: item.s,
      isTrue: item.t,
      explanation: item.e
    });
  }
  const item = pick(G3_SCIENCE_CHOICE, rng);
  return makeChoiceTask({
    id: `g3:sci:${item.ans}`,
    templateId: 'g3_sci_choice',
    grade: 3,
    profile: 'lukas',
    subject: 'science',
    category: 'geography_nature',
    topicLabel: item.topic,
    inputType: 'choice',
    prompt: item.q,
    correctStr: item.ans,
    wrongList: item.wrong,
    explanation: item.e
  });
}

// ==================== 4 KLASĖS GENERATORIAI ====================

function genG4BigNumbersAndMul(rng) {
  const r = rng();
  if (r < 0.4) {
    const a = randInt(1250, 4850, rng);
    const b = randInt(1100, 4900, rng);
    const ans = a + b;
    const { options, correctIndex } = buildNumericOptions(ans, [-1000, -100, -10, 10, 100, 1000], 100, String, rng);
    return {
      id: `g4:add10k:${a}+${b}`,
      templateId: 'g4_add_10k',
      profile: 'lukas',
      grade: 4,
      domain: 'math',
      subject: 'math',
      category: 'order_of_ops',
      topicLabel: 'Skaičiai iki 10 000',
      inputType: 'number',
      prompt: `Apskaičiuok:\n${a} + ${b} = ?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      acceptedValues: [String(ans)],
      explanation: `${a} + ${b} = ${ans}.`
    };
  }
  if (r < 0.75) {
    const a = randInt(12, 24, rng);
    const b = randInt(11, 18, rng);
    const ans = a * b;
    const { options, correctIndex } = buildNumericOptions(ans, [-20, -10, -2, 2, 10, 20], 10, String, rng);
    return {
      id: `g4:mul2d:${a}x${b}`,
      templateId: 'g4_mul_2digit',
      profile: 'lukas',
      grade: 4,
      domain: 'math',
      subject: 'math',
      category: 'division_remainder',
      topicLabel: 'Daugyba iš dviženklio',
      inputType: 'number',
      prompt: `Sudaugink:\n${a} × ${b} = ?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      acceptedValues: [String(ans)],
      explanation: `${a} × ${b} = ${a} × 10 + ${a} × ${b - 10} = ${ans}.`
    };
  }
  const pct = pick([50, 25], rng);
  const whole = pct === 50 ? randInt(6, 40, rng) * 2 : randInt(4, 25, rng) * 4;
  const ans = (whole * pct) / 100;
  const { options, correctIndex } = buildNumericOptions(ans, [-6, -4, -2, 2, 4, 6], 1, String, rng);
  return {
    id: `g4:pct:${pct}:${whole}`,
    templateId: 'g4_percent',
    profile: 'lukas',
    grade: 4,
    domain: 'math',
    subject: 'math',
    category: 'fractions',
    topicLabel: 'Procentų įvadas',
    inputType: 'choice',
    prompt: `Kiek yra ${pct} % nuo skaičiaus ${whole}?`,
    visualSpec: { type: 'fraction', numerator: 1, denominator: pct === 50 ? 2 : 4, shape: 'circle' },
    options,
    correctIndex,
    correctValue: String(ans),
    acceptedValues: [String(ans)],
    explanation: `${pct} % reiškia ${pct === 50 ? 'pusę (÷2)' : 'ketvirtadalį (÷4)'}: ${whole} : ${pct === 50 ? 2 : 4} = ${ans}.`
  };
}

function genG4Compare(rng) {
  const a = randInt(12, 22, rng);
  const b = randInt(4, 9, rng);
  const leftVal = a * b;
  const rightVal = leftVal + pick([-6, -3, 0, 3, 6], rng);
  const sym = leftVal < rightVal ? '<' : leftVal === rightVal ? '=' : '>';
  return buildCompareTask({
    id: `g4:cmp:${a}x${b}:${rightVal}`,
    templateId: 'g4_compare',
    grade: 4,
    profile: 'lukas',
    subject: 'math',
    topicLabel: 'Reiškinių palyginimas',
    leftExpr: `${a} × ${b}`,
    leftVal,
    rightExpr: String(rightVal),
    rightVal,
    explanation: `${a} × ${b} = ${leftVal}, todėl ${leftVal} ${sym} ${rightVal}.`
  });
}

function genG4Economics(rng) {
  const pct = pick([50, 25], rng);
  const price = pct === 50 ? randInt(10, 40, rng) * 2 : randInt(6, 25, rng) * 4;
  const discount = (price * pct) / 100;
  const finalPrice = price - discount;
  const { options, correctIndex } = buildNumericOptions(finalPrice, [-10, -4, -2, 2, 4, 10], 2, (n) => `${n}`, rng);
  return {
    id: `g4:eco:pct:${pct}:${price}`,
    templateId: 'g4_eco_pct',
    profile: 'lukas',
    grade: 4,
    domain: 'general',
    subject: 'economics',
    category: 'word_problem_2step',
    topicLabel: 'Ekonomika: procentinė nuolaida',
    inputType: 'number',
    prompt: `Paspirtukas kainavo ${price} €. Taikoma ${pct} % nuolaida! Kiek eurų kainuoja dabar?`,
    visualSpec: null,
    options,
    correctIndex,
    correctValue: String(finalPrice),
    acceptedValues: [String(finalPrice), `${finalPrice} €`],
    explanation: `${pct} % nuo ${price} € yra ${discount} €, todėl ${price} − ${discount} = ${finalPrice} €.`
  };
}

function genG4Lithuanian(rng) {
  const w = pick(G4_SPELLING, rng);
  return buildLetterTask({
    id: `g4:lt:${w.full}`,
    templateId: 'g4_lt_letter',
    grade: 4,
    profile: 'lukas',
    maskedWord: w.masked,
    missingLetter: w.miss,
    distractors: w.dist,
    fullWord: w.full,
    explanation: w.exp
  });
}

function genG4ScienceTF(rng) {
  if (rng() < 0.5) {
    const bank = [
      { s: 'Šviesa kosmose ir ore sklinda daug greičiau už garsą.', t: true, sub: 'science', e: 'Teisinga! Šviesos greitis (~300 000 km/s) nepalyginamai didesnis už garso greitį.' },
      { s: 'Šeimos biudžete planuojant išlaidas svarbu pirmiausia padengti būtiniausius mokesčius ir maistą.', t: true, sub: 'economics', e: 'Teisinga! Atsakingas biudžetas pradedamas nuo būtinų poreikių.' },
      { s: 'Žodžio „ąžuolas“ visose formose pirmoji raidė keičiasi į trumpą „a“.', t: false, sub: 'lithuanian', e: 'Neteisinga! Šaknies nosinė „ą“ išlieka visose formose (ąžuolo, ąžuolą).' }
    ];
    const item = pick(bank, rng);
    return buildTrueFalseTask({
      id: `g4:tf:${item.s.slice(0, 16)}`,
      templateId: 'g4_tf',
      grade: 4,
      profile: 'lukas',
      subject: item.sub,
      category: 'digital_safety',
      topicLabel: 'Mokslas ir logika',
      statement: item.s,
      isTrue: item.t,
      explanation: item.e
    });
  }
  const item = pick(G4_SCIENCE_GEO, rng);
  return makeChoiceTask({
    id: `g4:sci:${item.ans}`,
    templateId: 'g4_sci',
    grade: 4,
    profile: 'lukas',
    subject: 'science',
    category: 'geography_nature',
    topicLabel: item.topic,
    inputType: 'choice',
    prompt: item.q,
    correctStr: item.ans,
    wrongList: item.wrong,
    explanation: item.e
  });
}

function genG4Logic(rng) {
  const a = randInt(2, 5, rng);
  const seq = [a, a + 2, a + 6, a + 12]; // +2, +4, +6, +8
  const ans = a + 20;
  const { options, correctIndex } = buildNumericOptions(ans, [-4, -2, -1, 1, 2, 4], 4, String, rng);
  return {
    id: `g4:seq:${a}`,
    templateId: 'g4_seq',
    profile: 'lukas',
    grade: 4,
    domain: 'math',
    subject: 'logic',
    category: 'sequences_equations',
    topicLabel: 'Sudėtingesnė seka',
    inputType: 'number',
    prompt: `Atrask didėjantį žingsnį ir pratęsk seką:\n${seq.join(', ')}, ?`,
    visualSpec: null,
    options,
    correctIndex,
    correctValue: String(ans),
    acceptedValues: [String(ans)],
    explanation: `Žingsniai didėja po 2 (+2, +4, +6, +8): ${seq[3]} + 8 = ${ans}.`
  };
}

// ==================== KLASIŲ ŠABLONŲ KATALOGAI ====================

const GRADE_TEMPLATES = {
  1: [
    { id: 'g1_add_sub_num', subject: 'math', inputType: 'number', fn: genG1AddSubNumber },
    { id: 'g1_tens', subject: 'math', inputType: 'choice', fn: genG1TensOnes },
    { id: 'g1_cmp', subject: 'math', inputType: 'compare', fn: genG1Compare },
    { id: 'g1_clk', subject: 'math', inputType: 'choice', fn: genG1Clock },
    { id: 'g1_scale', subject: 'math', inputType: 'number', fn: genG1Scale },
    { id: 'g1_geo', subject: 'math', inputType: 'choice', fn: genG1Geometry },
    { id: 'g1_seq', subject: 'logic', inputType: 'number', fn: genG1Sequence },
    { id: 'g1_odd', subject: 'logic', inputType: 'choice', fn: genG1OddOneOut },
    { id: 'g1_eco', subject: 'economics', inputType: 'choice', fn: genG1Economics },
    { id: 'g1_lt_let', subject: 'lithuanian', inputType: 'letter', fn: (r) => genG1Lithuanian(r, 'letter') },
    { id: 'g1_lt_syl', subject: 'lithuanian', inputType: 'number', fn: (r) => genG1Lithuanian(r, 'syllables') },
    { id: 'g1_lt_mix', subject: 'lithuanian', inputType: 'choice', fn: (r) => genG1Lithuanian(r, rngBool(r) ? 'antonym' : 'punctuation') },
    { id: 'g1_tf', subject: 'science', inputType: 'truefalse', fn: genG1TrueFalse }
  ],
  2: [
    { id: 'g2_addsub', subject: 'math', inputType: 'number', fn: genG2AddSub100 },
    { id: 'g2_mul', subject: 'math', inputType: 'number', fn: genG2MulSmall },
    { id: 'g2_cmp', subject: 'math', inputType: 'compare', fn: genG2Compare },
    { id: 'g2_clk', subject: 'math', inputType: 'choice', fn: genG2Clock },
    { id: 'g2_seq', subject: 'logic', inputType: 'number', fn: genG2Logic },
    { id: 'g2_eco', subject: 'economics', inputType: 'choice', fn: genG2Economics },
    { id: 'g2_lt', subject: 'lithuanian', inputType: 'letter', fn: genG2Lithuanian },
    { id: 'g2_tf', subject: 'science', inputType: 'truefalse', fn: genG2ScienceTF }
  ],
  3: [
    { id: 'g3_muldiv', subject: 'math', inputType: 'number', fn: genG3MulDivRem },
    { id: 'g3_addsub1000', subject: 'math', inputType: 'choice', fn: genG3AddSub1000 },
    { id: 'g3_pab', subject: 'math', inputType: 'number', fn: genG3PerimAreaBar },
    { id: 'g3_cmp_u_c', subject: 'math', inputType: 'compare', fn: (r) => genG3UnitsClockCompare(r, 'compare') },
    { id: 'g3_units_clk', subject: 'math', inputType: 'choice', fn: (r) => genG3UnitsClockCompare(r, r() < 0.5 ? 'units' : 'clock') },
    { id: 'g3_logic', subject: 'logic', inputType: 'choice', fn: genG3LogicCompass },
    { id: 'g3_eco', subject: 'economics', inputType: 'choice', fn: genG3Economics },
    { id: 'g3_lt_let', subject: 'lithuanian', inputType: 'letter', fn: (r) => genG3Lithuanian(r, 'letter') },
    { id: 'g3_lt_pos', subject: 'lithuanian', inputType: 'choice', fn: (r) => genG3Lithuanian(r, 'pos') },
    { id: 'g3_tf', subject: 'science', inputType: 'truefalse', fn: (r) => genG3Science(r, 'truefalse') },
    { id: 'g3_sci', subject: 'science', inputType: 'choice', fn: (r) => genG3Science(r, 'choice') }
  ],
  4: [
    { id: 'g4_big', subject: 'math', inputType: 'number', fn: genG4BigNumbersAndMul },
    { id: 'g4_cmp', subject: 'math', inputType: 'compare', fn: genG4Compare },
    { id: 'g4_bar', subject: 'math', inputType: 'number', fn: genG3PerimAreaBar },
    { id: 'g4_logic', subject: 'logic', inputType: 'number', fn: genG4Logic },
    { id: 'g4_eco', subject: 'economics', inputType: 'number', fn: genG4Economics },
    { id: 'g4_lt', subject: 'lithuanian', inputType: 'letter', fn: genG4Lithuanian },
    { id: 'g4_tf', subject: 'science', inputType: 'truefalse', fn: genG4ScienceTF },
    { id: 'g4_g3sci', subject: 'science', inputType: 'choice', fn: (r) => genG3Science(r, 'choice') }
  ]
};

function rngBool(rng) {
  return rng() < 0.5;
}

// Legacy kategorijų susiejimas su dalykais/šablonais (100% atgalinis suderinamumas admin/ žaidimams)
const LEGACY_CATEGORY_MAP = {
  clock: { subject: 'math', filter: (t) => t.id.includes('clk') },
  clock_time: { subject: 'math', filter: (t) => t.id.includes('clk') || t.id.includes('units') },
  money: { subject: 'economics' },
  word_problem_2step: { subject: 'economics' },
  inequality: { subject: 'math', inputType: 'compare' },
  missing: { subject: 'math' },
  sequence: { subject: 'logic' },
  sequences_equations: { subject: 'logic' },
  compass: { subject: 'logic' },
  geometry: { subject: 'math', filter: (t) => t.id.includes('geo') || t.id.includes('pab') },
  perimeter_area: { subject: 'math', filter: (t) => t.id.includes('pab') || t.id.includes('big') },
  fractions: { subject: 'math', filter: (t) => t.id.includes('pab') || t.id.includes('big') },
  double_half_scale: { subject: 'math', filter: (t) => t.id.includes('scale') || t.id.includes('tens') },
  word_problem: { subject: 'math' },
  calendar: { subject: 'math' },
  units: { subject: 'math' },
  order_of_ops: { subject: 'math' },
  division_remainder: { subject: 'math' },
  verbal_logic: { subject: 'lithuanian' },
  music_english: { subject: 'lithuanian' },
  deduction_analogies: { subject: 'lithuanian' },
  music_english_3: { subject: 'lithuanian' },
  nature: { subject: 'science' },
  safety: { subject: 'science' },
  geography_nature: { subject: 'science' },
  digital_safety: { subject: 'science' }
};

// ==================== STILIAUS NESIKARTOJIMO VARIKLIS ====================

const HISTORY_BY_GRADE = {
  1: { ids: [], types: [], subjects: [], templates: [] },
  2: { ids: [], types: [], subjects: [], templates: [] },
  3: { ids: [], types: [], subjects: [], templates: [] },
  4: { ids: [], types: [], subjects: [], templates: [] }
};

export function resetTaskHistory() {
  for (const g of GRADES) {
    HISTORY_BY_GRADE[g] = { ids: [], types: [], subjects: [], templates: [] };
  }
}

function recordHistory(grade, task) {
  const h = HISTORY_BY_GRADE[grade];
  if (!h || !task) return;
  h.ids.push(task.id);
  if (h.ids.length > 30) h.ids.shift();
  h.types.push(task.inputType);
  if (h.types.length > 2) h.types.shift();
  h.subjects.push(task.subject);
  if (h.subjects.length > 2) h.subjects.shift();
  h.templates.push(task.templateId);
  if (h.templates.length > 4) h.templates.shift();
}

function validateGeneratedTask(task) {
  if (!task || typeof task !== 'object') return false;
  if (!task.id || !task.prompt || !task.explanation) return false;
  if (!Array.isArray(task.options) || task.options.length < 2) return false;
  if (typeof task.correctIndex !== 'number' || task.correctIndex < 0 || task.correctIndex >= task.options.length) {
    return false;
  }
  const uniqueOpts = new Set(task.options.map((x) => String(x)));
  if (uniqueOpts.size !== task.options.length) return false;
  const checkStr = [task.id, task.prompt, task.explanation, task.topicLabel, task.correctValue, ...task.options].join(' | ');
  if (/\bNaN\b|\bundefined\b|\bnull\b/i.test(checkStr)) return false;
  return true;
}

function pickSubjectWeighted(rng, blockedSubject = null) {
  // ~70 % math + logic, ~30 % economics + lithuanian + science
  const weights = [
    ['math', 0.56],
    ['logic', 0.14],
    ['economics', 0.10],
    ['lithuanian', 0.10],
    ['science', 0.10]
  ].filter(([sub]) => sub !== blockedSubject);

  const total = weights.reduce((s, [, w]) => s + w, 0);
  let roll = rng() * total;
  for (const [sub, w] of weights) {
    roll -= w;
    if (roll <= 0) return sub;
  }
  return weights[0][0];
}

export function generateTask(profileOrGrade = 'linas', options = {}) {
  const grade = resolveGrade(profileOrGrade);
  const profile = normalizeProfileId(profileOrGrade);
  const rng = typeof options.rng === 'function' ? options.rng : Math.random;
  const hist = HISTORY_BY_GRADE[grade];

  const callerRecent = Array.isArray(options.recentIds)
    ? options.recentIds.slice(-30)
    : options.recentIds instanceof Set
      ? [...options.recentIds].slice(-30)
      : [];
  const recentIdSet = new Set([...hist.ids, ...callerRecent]);

  const templates = GRADE_TEMPLATES[grade] || GRADE_TEMPLATES[1];
  const legacyRule = options.category ? LEGACY_CATEGORY_MAP[options.category] : null;
  const forcedSubject = options.subject || legacyRule?.subject || null;
  const forcedInputType = options.inputType || legacyRule?.inputType || null;
  const forcedDomain = options.domain === 'math' || options.domain === 'general' ? options.domain : null;

  const blockedType =
    !forcedInputType && hist.types.length >= 2 && hist.types[0] === hist.types[1]
      ? hist.types[1]
      : null;
  const blockedSubject =
    !forcedSubject && hist.subjects.length >= 2 && hist.subjects[0] === hist.subjects[1]
      ? hist.subjects[1]
      : null;

  let fallback = null;

  for (let attempt = 0; attempt < 48; attempt += 1) {
    let pool = templates;

    if (legacyRule?.filter) {
      const matched = pool.filter(legacyRule.filter);
      if (matched.length) pool = matched;
    }
    if (forcedSubject) {
      const subPool = pool.filter((t) => t.subject === forcedSubject);
      if (subPool.length) pool = subPool;
    } else if (forcedDomain) {
      const domPool = pool.filter((t) => SUBJECTS[t.subject]?.domain === forcedDomain);
      if (domPool.length) pool = domPool;
    }
    if (forcedInputType) {
      const typePool = pool.filter((t) => t.inputType === forcedInputType);
      if (typePool.length) pool = typePool;
    }

    // Stiliaus ir temos nesikartojimas (ne daugiau 2 iš eilės)
    if (attempt < 30 && !forcedSubject && !forcedInputType) {
      const targetSub = pickSubjectWeighted(rng, blockedSubject);
      const subMatched = pool.filter(
        (t) =>
          t.subject === targetSub &&
          t.inputType !== blockedType &&
          !hist.templates.slice(-2).includes(t.id)
      );
      if (subMatched.length) {
        pool = subMatched;
      } else {
        const relaxed = pool.filter(
          (t) => t.subject !== blockedSubject && t.inputType !== blockedType
        );
        if (relaxed.length) pool = relaxed;
      }
    }

    const chosenTpl = pick(pool, rng);
    const rawTask = chosenTpl.fn(rng);
    if (!rawTask) continue;

    // Užtikriname, kad uždavinys atitiktų pakviestą profilį/klasę
    const task = {
      ...rawTask,
      profile,
      grade,
      domain: rawTask.domain || SUBJECTS[rawTask.subject]?.domain || 'math',
      correctValue: rawTask.correctValue ?? String(rawTask.options[rawTask.correctIndex]),
      acceptedValues:
        Array.isArray(rawTask.acceptedValues) && rawTask.acceptedValues.length
          ? rawTask.acceptedValues
          : buildAcceptedValues(rawTask.options[rawTask.correctIndex])
    };

    if (!validateGeneratedTask(task)) continue;

    if (
      attempt < 24 &&
      ((blockedType && task.inputType === blockedType) ||
        (blockedSubject && task.subject === blockedSubject))
    ) {
      if (!fallback) fallback = task;
      continue;
    }

    fallback = task;
    if (!recentIdSet.has(task.id) || attempt >= 32) {
      recordHistory(grade, task);
      return task;
    }
  }

  if (fallback) {
    recordHistory(grade, fallback);
    return fallback;
  }
  const emergency = genG1AddSubNumber(rng);
  recordHistory(grade, emergency);
  return emergency;
}

export function generateTaskBatch(profileOrGrade = 'linas', count = 10, options = {}) {
  const recentIds = Array.isArray(options.recentIds) ? [...options.recentIds] : [];
  const tasks = [];
  for (let i = 0; i < count; i += 1) {
    const task = generateTask(profileOrGrade, { ...options, recentIds });
    if (task) {
      tasks.push(task);
      recentIds.push(task.id);
      if (recentIds.length > 30) recentIds.shift();
    }
  }
  return tasks;
}

// ==================== AUKŠTO KONTRASTO SVG VIZUALIZACIJOS (TAMSIAJAM FONUI IR KORTELĖMS) ====================

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const SVG_CARD_BG = `
  <defs>
    <linearGradient id="bosasDarkCard" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
    <linearGradient id="bosasCyanGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#0284c7"/>
    </linearGradient>
    <linearGradient id="bosasAmberGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fbbf24"/>
      <stop offset="100%" stop-color="#d97706"/>
    </linearGradient>
  </defs>
`;

function renderClockSVG(spec) {
  const cx = 110;
  const cy = 110;
  const r = 86;
  const hours = Number(spec.hours ?? spec.hour) || 12;
  const minutes = Number(spec.minutes ?? spec.minute) || 0;

  let ticks = '';
  for (let i = 0; i < 60; i += 1) {
    const angle = (i * 6 - 90) * (Math.PI / 180);
    const isHour = i % 5 === 0;
    const r1 = isHour ? r - 12 : r - 6;
    const r2 = r - 2;
    const x1 = (cx + Math.cos(angle) * r1).toFixed(1);
    const y1 = (cy + Math.sin(angle) * r1).toFixed(1);
    const x2 = (cx + Math.cos(angle) * r2).toFixed(1);
    const y2 = (cy + Math.sin(angle) * r2).toFixed(1);
    ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${isHour ? '#f8fafc' : '#64748b'}" stroke-width="${isHour ? 3 : 1.4}" stroke-linecap="round"/>`;
  }

  let nums = '';
  for (let h = 1; h <= 12; h += 1) {
    const angle = (h * 30 - 90) * (Math.PI / 180);
    const nx = (cx + Math.cos(angle) * (r - 26)).toFixed(1);
    const ny = (cy + Math.sin(angle) * (r - 26) + 6).toFixed(1);
    nums += `<text x="${nx}" y="${ny}" text-anchor="middle" font-size="16" font-weight="800" fill="#e2e8f0" font-family="Outfit, system-ui, sans-serif">${h}</text>`;
  }

  const hourAngle = (((hours % 12) + minutes / 60) * 30 - 90) * (Math.PI / 180);
  const minAngle = (minutes * 6 - 90) * (Math.PI / 180);
  const hx = (cx + Math.cos(hourAngle) * 44).toFixed(1);
  const hy = (cy + Math.sin(hourAngle) * 44).toFixed(1);
  const mx = (cx + Math.cos(minAngle) * 66).toFixed(1);
  const my = (cy + Math.sin(minAngle) * 66).toFixed(1);

  const badge = spec.periodLabel
    ? `<rect x="140" y="6" width="76" height="24" rx="12" fill="#0369a1" stroke="#38bdf8" stroke-width="1.5"/>
       <text x="178" y="22" text-anchor="middle" font-size="11" font-weight="800" fill="#f8fafc" font-family="Outfit, sans-serif">${escapeXml(spec.periodLabel)}</text>`
    : '';

  return `<svg viewBox="0 0 220 220" width="220" height="220" role="img" aria-label="Analoginis laikrodis" style="max-width:100%;height:auto;display:block;margin:0 auto;">
    ${SVG_CARD_BG}
    <circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="url(#bosasCyanGrad)"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#bosasDarkCard)" stroke="#bae6fd" stroke-width="2.5"/>
    ${ticks}
    ${nums}
    <line x1="${cx}" y1="${cy}" x2="${mx}" y2="${my}" stroke="#38bdf8" stroke-width="4.5" stroke-linecap="round"/>
    <line x1="${cx}" y1="${cy}" x2="${hx}" y2="${hy}" stroke="#fb7185" stroke-width="6.5" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="6.5" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
    ${badge}
  </svg>`;
}

function renderCoinOrNote(val, x, y) {
  if (val >= 5) {
    const fills = { 5: '#334155', 10: '#7f1d1d', 20: '#1e3a8a', 50: '#78350f', 100: '#14532d' };
    const strokes = { 5: '#94a3b8', 10: '#fb7185', 20: '#60a5fa', 50: '#fbbf24', 100: '#4ade80' };
    const fill = fills[val] || '#14532d';
    const stroke = strokes[val] || '#4ade80';
    return `<g transform="translate(${x},${y})">
      <rect x="0" y="0" width="76" height="44" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
      <rect x="5" y="5" width="66" height="34" rx="4" fill="none" stroke="${stroke}" stroke-width="1" stroke-dasharray="3,2"/>
      <text x="38" y="28" text-anchor="middle" font-size="18" font-weight="800" fill="#f8fafc" font-family="Outfit, sans-serif">${val} €</text>
    </g>`;
  }
  return `<g transform="translate(${x + 22},${y + 22})">
    <circle cx="0" cy="0" r="21" fill="#fbbf24" stroke="#fef08a" stroke-width="2"/>
    <circle cx="0" cy="0" r="14" fill="#0f172a" stroke="#f59e0b" stroke-width="1.2"/>
    <text x="0" y="5" text-anchor="middle" font-size="14" font-weight="800" fill="#fde047" font-family="Outfit, sans-serif">${val}€</text>
  </g>`;
}

function renderMoneySVG(spec) {
  if (spec.mode === 'sum' && Array.isArray(spec.items)) {
    const [a, b] = spec.items;
    return `<svg viewBox="0 0 320 112" width="320" height="112" role="img" aria-label="Prekių kainos" style="max-width:100%;height:auto;display:block;margin:0 auto;">
      ${SVG_CARD_BG}
      <rect x="4" y="4" width="312" height="104" rx="14" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
      <rect x="18" y="20" width="114" height="72" rx="10" fill="#451a03" stroke="#fbbf24" stroke-width="2.2"/>
      <text x="75" y="46" text-anchor="middle" font-size="14" font-weight="700" fill="#fde68a" font-family="Outfit, sans-serif">${escapeXml(a.label)}</text>
      <text x="75" y="75" text-anchor="middle" font-size="22" font-weight="900" fill="#ffffff" font-family="Outfit, sans-serif">${a.price} €</text>
      <text x="160" y="64" text-anchor="middle" font-size="28" font-weight="900" fill="#38bdf8" font-family="Outfit, sans-serif">+</text>
      <rect x="188" y="20" width="114" height="72" rx="10" fill="#064e3b" stroke="#34d399" stroke-width="2.2"/>
      <text x="245" y="46" text-anchor="middle" font-size="14" font-weight="700" fill="#a7f3d0" font-family="Outfit, sans-serif">${escapeXml(b.label)}</text>
      <text x="245" y="75" text-anchor="middle" font-size="22" font-weight="900" fill="#ffffff" font-family="Outfit, sans-serif">${b.price} €</text>
    </svg>`;
  }

  if (spec.mode === 'change') {
    return `<svg viewBox="0 0 320 112" width="320" height="112" role="img" aria-label="Grąžos uždavinys" style="max-width:100%;height:auto;display:block;margin:0 auto;">
      ${SVG_CARD_BG}
      <rect x="4" y="4" width="312" height="104" rx="14" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
      ${renderCoinOrNote(spec.paid, 22, 34)}
      <text x="122" y="62" text-anchor="middle" font-size="26" font-weight="900" fill="#fb7185" font-family="Outfit, sans-serif">−</text>
      <rect x="145" y="22" width="94" height="68" rx="10" fill="#451a03" stroke="#fbbf24" stroke-width="2.2"/>
      <text x="192" y="47" text-anchor="middle" font-size="13" font-weight="700" fill="#fde68a" font-family="Outfit, sans-serif">${escapeXml(spec.label || 'Prekė')}</text>
      <text x="192" y="74" text-anchor="middle" font-size="21" font-weight="900" fill="#ffffff" font-family="Outfit, sans-serif">${spec.price} €</text>
      <text x="275" y="64" text-anchor="middle" font-size="24" font-weight="900" fill="#38bdf8" font-family="Outfit, sans-serif">= ?</text>
    </svg>`;
  }

  const coins = Array.isArray(spec.coins) ? spec.coins : [];
  let cursorX = 16;
  let itemsSvg = '';
  for (const c of coins) {
    itemsSvg += renderCoinOrNote(c, cursorX, 34);
    cursorX += c >= 5 ? 84 : 52;
  }
  const width = Math.max(260, cursorX + 12);
  return `<svg viewBox="0 0 ${width} 112" width="${width}" height="112" role="img" aria-label="Pinigai" style="max-width:100%;height:auto;display:block;margin:0 auto;">
    ${SVG_CARD_BG}
    <rect x="4" y="4" width="${width - 8}" height="104" rx="14" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
    ${itemsSvg}
  </svg>`;
}

function renderPriceCompareSVG(spec) {
  const l = spec.left || { title: 'A', sub: '', priceText: '0 €' };
  const r = spec.right || { title: 'B', sub: '', priceText: '0 €' };
  return `<svg viewBox="0 0 340 124" width="340" height="124" role="img" aria-label="Kainų palyginimas" style="max-width:100%;height:auto;display:block;margin:0 auto;">
    ${SVG_CARD_BG}
    <rect x="4" y="4" width="332" height="116" rx="14" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
    <rect x="16" y="16" width="138" height="92" rx="12" fill="#082f49" stroke="#38bdf8" stroke-width="2"/>
    <text x="85" y="40" text-anchor="middle" font-size="13" font-weight="700" fill="#bae6fd" font-family="Outfit, sans-serif">${escapeXml(l.title)}</text>
    <text x="85" y="59" text-anchor="middle" font-size="11" font-weight="600" fill="#94a3b8" font-family="Outfit, sans-serif">${escapeXml(l.sub || '')}</text>
    <text x="85" y="90" text-anchor="middle" font-size="22" font-weight="900" fill="#ffffff" font-family="Outfit, sans-serif">${escapeXml(l.priceText)}</text>
    <text x="170" y="68" text-anchor="middle" font-size="16" font-weight="900" fill="#fbbf24" font-family="Outfit, sans-serif">VS</text>
    <rect x="186" y="16" width="138" height="92" rx="12" fill="#2e1065" stroke="#a78bfa" stroke-width="2"/>
    <text x="255" y="40" text-anchor="middle" font-size="13" font-weight="700" fill="#ddd6fe" font-family="Outfit, sans-serif">${escapeXml(r.title)}</text>
    <text x="255" y="59" text-anchor="middle" font-size="11" font-weight="600" fill="#94a3b8" font-family="Outfit, sans-serif">${escapeXml(r.sub || '')}</text>
    <text x="255" y="90" text-anchor="middle" font-size="22" font-weight="900" fill="#ffffff" font-family="Outfit, sans-serif">${escapeXml(r.priceText)}</text>
  </svg>`;
}

function renderBarChartSVG(spec) {
  const bars = Array.isArray(spec.bars) ? spec.bars : [];
  const maxVal = Math.max(10, ...bars.map((b) => Number(b.value) || 0));
  const w = 320;
  const h = 185;
  const baseY = 148;
  const chartH = 104;
  const slotW = 260 / Math.max(1, bars.length);

  let barsSvg = '';
  bars.forEach((b, idx) => {
    const val = Number(b.value) || 0;
    const bh = Math.round((val / maxVal) * chartH);
    const bx = 36 + idx * slotW + 10;
    const bw = Math.max(26, slotW - 22);
    const by = baseY - bh;
    barsSvg += `
      <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="6" fill="${escapeXml(b.color || '#38bdf8')}"/>
      <text x="${bx + bw / 2}" y="${by - 6}" text-anchor="middle" font-size="13" font-weight="800" fill="#f8fafc" font-family="Outfit, sans-serif">${val}</text>
      <text x="${bx + bw / 2}" y="169" text-anchor="middle" font-size="13" font-weight="700" fill="#cbd5e1" font-family="Outfit, sans-serif">${escapeXml(b.label)}</text>
    `;
  });

  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Stulpelinė diagrama" style="max-width:100%;height:auto;display:block;margin:0 auto;">
    ${SVG_CARD_BG}
    <rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="14" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
    <text x="${w / 2}" y="24" text-anchor="middle" font-size="13" font-weight="800" fill="#bae6fd" font-family="Outfit, sans-serif">${escapeXml(spec.title || 'Diagrama')}</text>
    <line x1="28" y1="${baseY}" x2="${w - 22}" y2="${baseY}" stroke="#64748b" stroke-width="2"/>
    ${barsSvg}
  </svg>`;
}

function renderNumberLineSVG(spec) {
  const min = Number(spec.min) || 0;
  const max = Number(spec.max) || 20;
  const start = Number(spec.start) || 0;
  const w = 330;
  const h = 92;
  const padL = 22;
  const padR = 22;
  const span = max - min || 1;
  const xAt = (v) => padL + ((v - min) / span) * (w - padL - padR);

  let ticks = '';
  for (let v = min; v <= max; v += 2) {
    const x = xAt(v).toFixed(1);
    const isMajor = v === min || v === 10 || v === max || v === start;
    ticks += `<line x1="${x}" y1="${isMajor ? 44 : 48}" x2="${x}" y2="${isMajor ? 60 : 57}" stroke="${v === 10 ? '#fbbf24' : '#94a3b8'}" stroke-width="${isMajor ? 2.2 : 1.3}"/>`;
    if (v % 5 === 0 || v === min || v === max) {
      ticks += `<text x="${x}" y="76" text-anchor="middle" font-size="11" font-weight="700" fill="${v === 10 ? '#fde047' : '#cbd5e1'}" font-family="Outfit, sans-serif">${v}</text>`;
    }
  }
  const sx = xAt(start).toFixed(1);
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Skaičių tiesė" style="max-width:100%;height:auto;display:block;margin:0 auto;">
    ${SVG_CARD_BG}
    <rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="14" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
    <line x1="${padL}" y1="52" x2="${w - padR}" y2="52" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>
    ${ticks}
    <circle cx="${sx}" cy="52" r="6" fill="#34d399" stroke="#ffffff" stroke-width="2"/>
    <text x="${sx}" y="30" text-anchor="middle" font-size="13" font-weight="800" fill="#a7f3d0" font-family="Outfit, sans-serif">${start}</text>
  </svg>`;
}

function drawShapePrimitive(shape, cx, cy, size, fill) {
  const s = size;
  if (shape === 'circle') {
    return `<circle cx="${cx}" cy="${cy}" r="${s}" fill="${fill}" stroke="#f8fafc" stroke-width="2.2"/>`;
  }
  if (shape === 'square') {
    return `<rect x="${cx - s}" y="${cy - s}" width="${s * 2}" height="${s * 2}" rx="4" fill="${fill}" stroke="#f8fafc" stroke-width="2.2"/>`;
  }
  if (shape === 'rectangle') {
    return `<rect x="${cx - s * 1.35}" y="${cy - s * 0.8}" width="${s * 2.7}" height="${s * 1.6}" rx="4" fill="${fill}" stroke="#f8fafc" stroke-width="2.2"/>`;
  }
  if (shape === 'triangle') {
    const pts = `${cx},${cy - s} ${cx - s * 1.05},${cy + s * 0.9} ${cx + s * 1.05},${cy + s * 0.9}`;
    return `<polygon points="${pts}" fill="${fill}" stroke="#f8fafc" stroke-width="2.2" stroke-linejoin="round"/>`;
  }
  return '';
}

function renderShapesCountSVG(spec) {
  const palette = ['#fb923c', '#38bdf8', '#34d399', '#facc15', '#f472b6', '#a78bfa', '#22d3ee'];
  const shapes = Array.isArray(spec.shapes) ? spec.shapes : [];
  const cols = Math.min(5, Math.max(3, Math.ceil(shapes.length / 2)));
  const cellW = 62;
  const cellH = 62;
  const rows = Math.max(1, Math.ceil(shapes.length / cols));
  const w = cols * cellW + 24;
  const h = rows * cellH + 24;

  let body = '';
  shapes.forEach((sh, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const cx = 12 + col * cellW + cellW / 2;
    const cy = 12 + row * cellH + cellH / 2;
    body += drawShapePrimitive(sh, cx, cy, 20, palette[idx % palette.length]);
  });

  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Geometrinės figūros" style="max-width:100%;height:auto;display:block;margin:0 auto;">
    ${SVG_CARD_BG}
    <rect x="3" y="3" width="${w - 6}" height="${h - 6}" rx="14" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
    ${body}
  </svg>`;
}

function renderSingleShapeSVG(spec) {
  const colors = {
    triangle: '#fb923c',
    square: '#38bdf8',
    rectangle: '#34d399',
    circle: '#facc15'
  };
  const fill = colors[spec.shape] || '#38bdf8';
  return `<svg viewBox="0 0 220 150" width="220" height="150" role="img" aria-label="Geometrinė figūra" style="max-width:100%;height:auto;display:block;margin:0 auto;">
    ${SVG_CARD_BG}
    <rect x="4" y="4" width="212" height="142" rx="14" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
    ${drawShapePrimitive(spec.shape, 110, 76, 46, fill)}
  </svg>`;
}

function renderScaleSVG(spec) {
  const unit = spec.unit || 'kg';
  const left = Array.isArray(spec.left) ? spec.left : [];
  const right = Array.isArray(spec.right) ? spec.right : [];

  const drawBlocks = (items, centerX) => {
    const startX = centerX - (items.length * 46) / 2;
    return items
      .map((val, idx) => {
        const isUnknown = val === '?';
        const x = startX + idx * 48;
        const fill = isUnknown ? '#f59e0b' : '#0284c7';
        const stroke = isUnknown ? '#fde047' : '#7dd3fc';
        return `<rect x="${x}" y="42" width="42" height="36" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
          <text x="${x + 21}" y="65" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff" font-family="Outfit, sans-serif">${isUnknown ? '?' : `${val}${unit}`}</text>`;
      })
      .join('');
  };

  return `<svg viewBox="0 0 320 155" width="320" height="155" role="img" aria-label="Svarstyklės pusiausvyroje" style="max-width:100%;height:auto;display:block;margin:0 auto;">
    ${SVG_CARD_BG}
    <rect x="4" y="4" width="312" height="147" rx="14" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
    <polygon points="160,92 136,138 184,138" fill="#64748b"/>
    <rect x="115" y="135" width="90" height="8" rx="4" fill="#94a3b8"/>
    <line x1="55" y1="90" x2="265" y2="90" stroke="#e2e8f0" stroke-width="6" stroke-linecap="round"/>
    <circle cx="160" cy="90" r="7" fill="#fb7185" stroke="#ffffff" stroke-width="2"/>
    <rect x="34" y="78" width="106" height="10" rx="5" fill="#94a3b8"/>
    <rect x="180" y="78" width="106" height="10" rx="5" fill="#94a3b8"/>
    ${drawBlocks(left, 87)}
    ${drawBlocks(right, 233)}
  </svg>`;
}

function renderRectangleSVG(spec) {
  const unit = spec.unit || 'cm';
  const topLabel = `${spec.widthVal} ${unit}`;
  const sideLabel = spec.ask === 'missing_side' ? '?' : `${spec.heightVal} ${unit}`;
  const centerBadge = spec.ask === 'area' ? 'S = ?' : 'P = ?';

  return `<svg viewBox="0 0 300 175" width="300" height="175" role="img" aria-label="Stačiakampio brėžinys" style="max-width:100%;height:auto;display:block;margin:0 auto;">
    ${SVG_CARD_BG}
    <rect x="4" y="4" width="292" height="167" rx="14" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
    <rect x="52" y="46" width="176" height="96" rx="6" fill="rgba(56, 189, 248, 0.18)" stroke="#38bdf8" stroke-width="3.2"/>
    <text x="140" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#bae6fd" font-family="Outfit, sans-serif">${escapeXml(topLabel)}</text>
    <text x="262" y="100" text-anchor="middle" font-size="18" font-weight="800" fill="${spec.ask === 'missing_side' ? '#fb7185' : '#bae6fd'}" font-family="Outfit, sans-serif">${escapeXml(sideLabel)}</text>
    <text x="140" y="101" text-anchor="middle" font-size="20" font-weight="900" fill="#ffffff" font-family="Outfit, sans-serif">${escapeXml(centerBadge)}</text>
  </svg>`;
}

function renderFractionSVG(spec) {
  const num = Number(spec.numerator) || 1;
  const den = Math.max(2, Number(spec.denominator) || 4);

  if (spec.shape === 'bar') {
    const barW = 260;
    const cellW = barW / den;
    let cells = '';
    for (let i = 0; i < den; i += 1) {
      const filled = i < num;
      cells += `<rect x="${20 + i * cellW}" y="34" width="${cellW}" height="52" fill="${filled ? '#38bdf8' : '#1e293b'}" stroke="#e2e8f0" stroke-width="2.2"/>`;
    }
    return `<svg viewBox="0 0 300 120" width="300" height="120" role="img" aria-label="Trupmenos juosta" style="max-width:100%;height:auto;display:block;margin:0 auto;">
      ${SVG_CARD_BG}
      <rect x="4" y="4" width="292" height="112" rx="14" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
      ${cells}
    </svg>`;
  }

  const cx = 100;
  const cy = 100;
  const r = 78;
  let slices = '';
  for (let i = 0; i < den; i += 1) {
    const a1 = ((i * 360) / den - 90) * (Math.PI / 180);
    const a2 = (((i + 1) * 360) / den - 90) * (Math.PI / 180);
    const x1 = (cx + Math.cos(a1) * r).toFixed(2);
    const y1 = (cy + Math.sin(a1) * r).toFixed(2);
    const x2 = (cx + Math.cos(a2) * r).toFixed(2);
    const y2 = (cy + Math.sin(a2) * r).toFixed(2);
    const largeArc = 360 / den > 180 ? 1 : 0;
    const fill = i < num ? '#f97316' : '#1e293b';
    slices += `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z" fill="${fill}" stroke="#f8fafc" stroke-width="2.2"/>`;
  }

  return `<svg viewBox="0 0 200 200" width="200" height="200" role="img" aria-label="Trupmenos apskritimas" style="max-width:100%;height:auto;display:block;margin:0 auto;">
    ${SVG_CARD_BG}
    <circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
    ${slices}
  </svg>`;
}

function renderCompassSVG(spec) {
  const cx = 110;
  const cy = 110;
  const angleMap = { Š: 0, R: 90, P: 180, V: 270 };
  const rot = angleMap[spec.startDir] ?? 0;

  return `<svg viewBox="0 0 220 220" width="220" height="220" role="img" aria-label="Kompasas" style="max-width:100%;height:auto;display:block;margin:0 auto;">
    ${SVG_CARD_BG}
    <circle cx="${cx}" cy="${cy}" r="96" fill="url(#bosasDarkCard)" stroke="#38bdf8" stroke-width="3"/>
    <circle cx="${cx}" cy="${cy}" r="70" fill="rgba(56, 189, 248, 0.08)" stroke="#64748b" stroke-width="1.5" stroke-dasharray="4,4"/>
    <line x1="${cx}" y1="36" x2="${cx}" y2="184" stroke="#64748b" stroke-width="1.5"/>
    <line x1="36" y1="${cy}" x2="184" y2="${cy}" stroke="#64748b" stroke-width="1.5"/>
    <text x="${cx}" y="30" text-anchor="middle" font-size="18" font-weight="900" fill="#fb7185" font-family="Outfit, sans-serif">Š</text>
    <text x="${cx}" y="203" text-anchor="middle" font-size="18" font-weight="900" fill="#e2e8f0" font-family="Outfit, sans-serif">P</text>
    <text x="197" y="116" text-anchor="middle" font-size="18" font-weight="900" fill="#e2e8f0" font-family="Outfit, sans-serif">R</text>
    <text x="23" y="116" text-anchor="middle" font-size="18" font-weight="900" fill="#e2e8f0" font-family="Outfit, sans-serif">V</text>
    <g transform="rotate(${rot} ${cx} ${cy})">
      <polygon points="${cx},44 ${cx - 12},${cy} ${cx + 12},${cy}" fill="#fb7185" stroke="#fff" stroke-width="1.5"/>
      <polygon points="${cx},166 ${cx - 10},${cy} ${cx + 10},${cy}" fill="#94a3b8" stroke="#0f172a" stroke-width="1.5"/>
      <circle cx="${cx}" cy="${cy}" r="7" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
    </g>
  </svg>`;
}

export function buildTaskVisualSVG(visualSpec) {
  if (!visualSpec || typeof visualSpec !== 'object') return '';
  switch (visualSpec.type) {
    case 'clock':
      return renderClockSVG(visualSpec);
    case 'money':
      return renderMoneySVG(visualSpec);
    case 'price_compare':
      return renderPriceCompareSVG(visualSpec);
    case 'bar_chart':
      return renderBarChartSVG(visualSpec);
    case 'number_line':
      return renderNumberLineSVG(visualSpec);
    case 'shapes_count':
      return renderShapesCountSVG(visualSpec);
    case 'shape_single':
      return renderSingleShapeSVG(visualSpec);
    case 'scale':
      return renderScaleSVG(visualSpec);
    case 'rectangle':
      return renderRectangleSVG(visualSpec);
    case 'fraction':
      return renderFractionSVG(visualSpec);
    case 'compass':
      return renderCompassSVG(visualSpec);
    default:
      return '';
  }
}

export function renderTaskVisual(containerEl, visualSpec) {
  if (!containerEl) return false;
  const svg = buildTaskVisualSVG(visualSpec);
  containerEl.innerHTML = svg;
  return Boolean(svg);
}

// ==================== GLOBALUS PRIEIGOS TAŠKAS ====================

export const BosasEduBank = Object.freeze({
  PROFILES,
  CATEGORIES,
  SUBJECTS,
  INPUT_TYPES,
  GRADES,
  normalizeProfile,
  resolveGrade,
  getCategories,
  generateTask,
  generateTaskBatch,
  resetTaskHistory,
  buildTaskVisualSVG,
  renderTaskVisual
});

if (typeof window !== 'undefined') {
  window.BosasEduBank = BosasEduBank;
}
if (typeof globalThis !== 'undefined') {
  globalThis.BosasEduBank = BosasEduBank;
}

export default BosasEduBank;
