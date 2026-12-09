// ==================== BENDRAS UŽDAVINIŲ BANKAS V2 (BOSAS.EU, 1–4 KLASĖS) ====================
// 1–4 klasės: 5 įvesties formatai ('choice' | 'number' | 'compare' | 'truefalse' | 'letter')
// 120 klausimų profilio atmintis (bosas_edu_history_v1), nulinis kategorijų dubliavimasis rinkinyje,
// /admin/ konfigūracija (bosas_edu_config_v1: standard / hard + išjungiamos kategorijos),
// 2 veiksmų matematika, procedūriniai tekstiniai uždaviniai ir 11+ aukšto kontrasto SVG vizualizatorių.

import {
  getGrade,
  normalizeProfileId,
  DEFAULT_PROFILE_GRADES
} from './profile-config.js?v=20261209c';

export const HISTORY_STORAGE_KEY = 'bosas_edu_history_v1';
export const CONFIG_STORAGE_KEY = 'bosas_edu_config_v1';
export const MAX_HISTORY_SIZE = 120;

export const SUBJECTS = Object.freeze({
  math: { id: 'math', label: 'Matematika', domain: 'math' },
  logic: { id: 'logic', label: 'Logika', domain: 'math' },
  economics: { id: 'economics', label: 'Ekonomika', domain: 'general' },
  lithuanian: { id: 'lithuanian', label: 'Lietuvių k.', domain: 'general' },
  science: { id: 'science', label: 'Gamta ir pasaulis', domain: 'general' }
});

export const INPUT_TYPES = Object.freeze(['choice', 'number', 'compare', 'truefalse', 'letter']);

export const INPUT_TYPE_LABELS = Object.freeze({
  choice: 'Pasirinkimas',
  number: 'Įrašomas skaičius',
  compare: 'Palyginimas',
  truefalse: 'Tiesa / Melas',
  letter: 'Trūkstama raidė',
  time: 'Įrašomas laikas',
  word: 'Įrašomas žodis'
});

export const GRADES = Object.freeze([1, 2, 3, 4]);

export const PROFILES = Object.freeze({
  linas: Object.freeze({
    id: 'linas',
    grade: DEFAULT_PROFILE_GRADES.linas,
    label: '1 klasė (Linas)',
    mathRatio: 0.72
  }),
  lukas: Object.freeze({
    id: 'lukas',
    grade: DEFAULT_PROFILE_GRADES.lukas,
    label: '3 klasė (Lukas)',
    mathRatio: 0.72
  })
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

function getStorage() {
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch (e) {
    // Ignore storage access errors
  }
  return null;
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

function buildNumericOptions(
  correctNum,
  offsets = [-3, -2, -1, 1, 2, 3, 5, 10],
  minVal = 0,
  formatFn = (n) => String(n),
  rng = Math.random
) {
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

function buildCompareTask({
  id,
  templateId,
  grade,
  profile,
  subject = 'math',
  category = 'inequality',
  topicLabel,
  leftExpr,
  leftVal,
  rightExpr,
  rightVal,
  explanation,
  visualSpec = null
}) {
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
    category,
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

function buildTrueFalseTask({
  id,
  templateId,
  grade,
  profile,
  subject,
  category,
  topicLabel,
  statement,
  isTrue,
  explanation,
  visualSpec = null
}) {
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

function buildLetterTask({
  id,
  templateId,
  grade,
  profile,
  category = 'lt_lang_1',
  topicLabel = 'Trūkstama raidė',
  maskedWord,
  missingLetter,
  distractors,
  fullWord,
  explanation,
  rng = Math.random
}) {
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
  const options = shuffle(uniqueOpts.slice(0, 4), rng);
  return {
    id,
    templateId,
    profile,
    grade,
    domain: 'general',
    subject: 'lithuanian',
    category,
    topicLabel,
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

function makeChoiceTask({
  id,
  templateId,
  grade,
  profile,
  subject,
  category,
  topicLabel,
  inputType = 'choice',
  prompt,
  visualSpec = null,
  correctStr,
  wrongList,
  explanation,
  extraAccepted = [],
  rng = Math.random
}) {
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
  const shuffled = shuffle(opts, rng);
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

// ==================== PROFILIO KONFIGŪRACIJA IR 120 KLAUSIMŲ ATMINTIS ====================

let memoryHistoryStore = { linas: [], lukas: [] };
let memoryConfigStore = {
  linas: { difficulty: 'standard', disabledCategories: [] },
  lukas: { difficulty: 'standard', disabledCategories: [] }
};

function createEmptyConfigBucket() {
  return { difficulty: 'standard', disabledCategories: [] };
}

function normalizeConfigBucket(raw) {
  const difficulty = raw?.difficulty === 'hard' ? 'hard' : 'standard';
  const disabledCategories = Array.isArray(raw?.disabledCategories)
    ? [...new Set(raw.disabledCategories.map((c) => String(c || '').trim()).filter(Boolean))]
    : [];
  return { difficulty, disabledCategories };
}

export function readAllEduConfig() {
  const storage = getStorage();
  if (!storage) {
    return {
      linas: normalizeConfigBucket(memoryConfigStore.linas),
      lukas: normalizeConfigBucket(memoryConfigStore.lukas)
    };
  }
  try {
    const raw = storage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) {
      return { linas: createEmptyConfigBucket(), lukas: createEmptyConfigBucket() };
    }
    const parsed = JSON.parse(raw);
    return {
      linas: normalizeConfigBucket(parsed?.linas),
      lukas: normalizeConfigBucket(parsed?.lukas)
    };
  } catch (e) {
    return { linas: createEmptyConfigBucket(), lukas: createEmptyConfigBucket() };
  }
}

function writeAllEduConfig(store) {
  const normalized = {
    linas: normalizeConfigBucket(store?.linas),
    lukas: normalizeConfigBucket(store?.lukas)
  };
  memoryConfigStore = normalized;
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(normalized));
    } catch (e) {
      // Ignore quota errors
    }
  }
  return normalized;
}

export function getEduConfig(profileOrGrade = 'linas') {
  const profile = normalizeProfileId(profileOrGrade);
  const store = readAllEduConfig();
  return store[profile] || createEmptyConfigBucket();
}

export function setEduConfig(profileOrGrade, patch = {}) {
  const profile = normalizeProfileId(profileOrGrade);
  const store = readAllEduConfig();
  const prev = store[profile] || createEmptyConfigBucket();
  store[profile] = normalizeConfigBucket({
    difficulty: patch.difficulty ?? prev.difficulty,
    disabledCategories: patch.disabledCategories ?? prev.disabledCategories
  });
  const saved = writeAllEduConfig(store);
  return saved[profile];
}

export function setProfileDifficulty(profileOrGrade, difficulty = 'standard') {
  return setEduConfig(profileOrGrade, { difficulty: difficulty === 'hard' ? 'hard' : 'standard' });
}

export function toggleCategoryDisabled(profileOrGrade, categoryId, disabled = null) {
  const profile = normalizeProfileId(profileOrGrade);
  const cfg = getEduConfig(profile);
  const set = new Set(cfg.disabledCategories);
  const cat = String(categoryId || '').trim();
  if (!cat) return cfg;
  const shouldDisable = disabled === null ? !set.has(cat) : Boolean(disabled);
  if (shouldDisable) set.add(cat);
  else set.delete(cat);
  return setEduConfig(profile, { disabledCategories: [...set] });
}

export function resetEduConfig(profileOrGrade = null) {
  const store = readAllEduConfig();
  if (profileOrGrade === null) {
    return writeAllEduConfig({ linas: createEmptyConfigBucket(), lukas: createEmptyConfigBucket() });
  }
  const profile = normalizeProfileId(profileOrGrade);
  store[profile] = createEmptyConfigBucket();
  return writeAllEduConfig(store)[profile];
}

export function getTaskSignature(task) {
  if (!task || typeof task !== 'object') return '';
  const cat = String(task.category || task.subject || 'task').trim();
  const normPrompt = String(task.prompt || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
  return `${cat}::${normPrompt}`;
}

function readAllEduHistory() {
  const storage = getStorage();
  if (!storage) {
    return {
      linas: [...memoryHistoryStore.linas].slice(-MAX_HISTORY_SIZE),
      lukas: [...memoryHistoryStore.lukas].slice(-MAX_HISTORY_SIZE)
    };
  }
  try {
    const raw = storage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return { linas: [], lukas: [] };
    const parsed = JSON.parse(raw);
    const norm = (arr) =>
      Array.isArray(arr)
        ? arr.filter((s) => typeof s === 'string' && s.trim()).slice(-MAX_HISTORY_SIZE)
        : [];
    return {
      linas: norm(parsed?.linas),
      lukas: norm(parsed?.lukas)
    };
  } catch (e) {
    return { linas: [], lukas: [] };
  }
}

function writeAllEduHistory(store) {
  const norm = (arr) =>
    Array.isArray(arr)
      ? arr.filter((s) => typeof s === 'string' && s.trim()).slice(-MAX_HISTORY_SIZE)
      : [];
  const clean = {
    linas: norm(store?.linas),
    lukas: norm(store?.lukas)
  };
  memoryHistoryStore = clean;
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(clean));
    } catch (e) {
      // Ignore quota errors
    }
  }
  return clean;
}

export function readEduHistory(profileOrGrade = 'linas') {
  const profile = normalizeProfileId(profileOrGrade);
  const store = readAllEduHistory();
  return store[profile] || [];
}

export function getEduHistoryCount(profileOrGrade = 'linas') {
  return readEduHistory(profileOrGrade).length;
}

export function recordEduHistory(profileOrGrade = 'linas', signature) {
  const profile = normalizeProfileId(profileOrGrade);
  const sig = String(signature || '').trim();
  if (!sig) return [];
  const store = readAllEduHistory();
  const list = (store[profile] || []).filter((s) => s !== sig);
  list.push(sig);
  while (list.length > MAX_HISTORY_SIZE) list.shift();
  store[profile] = list;
  writeAllEduHistory(store);
  return list;
}

export function clearEduHistory(profileOrGrade = null) {
  if (profileOrGrade === null) {
    writeAllEduHistory({ linas: [], lukas: [] });
    return;
  }
  const profile = normalizeProfileId(profileOrGrade);
  const store = readAllEduHistory();
  store[profile] = [];
  writeAllEduHistory(store);
}

// ==================== IŠPLĖSTI KOKYBIŠKI LIETUVIŲ K., GAMTOS IR LOGIKOS BANKAI ====================

// 1 KLASĖ: 24+ trūkstamų raidžių žodžiai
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
  { masked: 'k_pė', miss: 'ė', dist: ['e', 'a', 'y'], full: 'kėpė', exp: 'Veiksmažodis „kėpė“ (kepti)? Ne, „kėpė“ retas; pakeista į „lėkė“ -> žiūrėti žemiau.' },
  { masked: 'l_kė', miss: 'ė', dist: ['e', 'i', 'a'], full: 'lėkė', exp: 'Pirmas balsis ilgas ė: rašoma „lėkė“.' },
  { masked: 'b_tis', miss: 'i', dist: ['y', 'e', 'a'], full: 'bitis? ne, bitė -> b_tė', exp: '' },
  { masked: 'b_tė', miss: 'i', dist: ['y', 'e', 'ė'], full: 'bitė', exp: 'Trumpas i: rašoma „bitė“.' },
  { masked: 's_na', miss: 'e', dist: ['ė', 'a', 'o'], full: 'sena', exp: 'Trumpas e: rašoma „sena“.' },
  { masked: 'ž_mė', miss: 'e', dist: ['ė', 'a', 'i'], full: 'žemė', exp: 'Pirmas balsis trumpas e: „žemė“.' },
  { masked: 'd_besis', miss: 'e', dist: ['ė', 'a', 'o'], full: 'debesis', exp: 'Rašoma „debesis“ su e.' },
  { masked: 'v_jas', miss: 'ė', dist: ['e', 'i', 'a'], full: 'vėjas', exp: 'Pirmas balsis ilgas ė: „vėjas“.' },
  { masked: 's_snis', miss: 'a', dist: ['o', 'e', 'u'], full: 'sasnis? ne', exp: '' },
  { masked: 'p_lkas', miss: 'i', dist: ['y', 'e', 'u'], full: 'pilkas', exp: 'Trumpas i: rašoma „pilkas“.' },
  { masked: 'ž_lias', miss: 'a', dist: ['o', 'e', 'ė'], full: 'žalias', exp: 'Rašoma „žalias“ su a.' },
  { masked: 'š_ltas', miss: 'a', dist: ['o', 'e', 'i'], full: 'šaltas', exp: 'Rašoma „šaltas“ su a.' },
  { masked: 'k_nyga', miss: 'n', dist: ['m', 'l', 'r'], full: 'knyga', exp: 'Daiktavardis „knyga“ rašomas su n.' },
  { masked: 'ob_olys', miss: 'u', dist: ['ū', 'o', 'a'], full: 'obuolys', exp: 'Dvibalsis uo: „obuolys“ su u.' }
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

// 1 KLASĖ: Priešingi žodžiai (14 vnt.)
const G1_ANTONYMS = [
  { w: 'didelis', ans: 'mažas', wrong: ['ilgas', 'žalias', 'storas'] },
  { w: 'karštas', ans: 'šaltas', wrong: ['šiltas', 'sunkus', 'greitas'] },
  { w: 'diena', ans: 'naktis', wrong: ['rytas', 'vasara', 'saulelė'] },
  { w: 'greitas', ans: 'lėtas', wrong: ['mažas', 'linksmas', 'kietas'] },
  { w: 'linksmas', ans: 'liūdnas', wrong: ['geras', 'šviesus', 'aukštas'] },
  { w: 'sunkus', ans: 'lengvas', wrong: ['didelis', 'pilkas', 'lėtas'] },
  { w: 'švarus', ans: 'purvinas', wrong: ['baltas', 'gražus', 'naujas'] },
  { w: 'aukštas', ans: 'žemas', wrong: ['plonas', 'tamsus', 'senas'] },
  { w: 'šviesus', ans: 'tamsus', wrong: ['ilgas', 'šlapias', 'kietas'] },
  { w: 'minkštas', ans: 'kietas', wrong: ['lengvas', 'platus', 'sausas'] },
  { w: 'ilgas', ans: 'trumpas', wrong: ['žemas', 'siauras', 'mažas'] },
  { w: 'platus', ans: 'siauras', wrong: ['storasis', 'greitas', 'šaltas'] },
  { w: 'sausas', ans: 'šlapias', wrong: ['šiltas', 'purvinas', 'tamsus'] },
  { w: 'jaunas', ans: 'senas', wrong: ['mažas', 'lėtas', 'linksmas'] }
];

// 1 KLASĖ: Skyryba (6 vnt.)
const G1_PUNCTUATION = [
  { s: 'Kelinta dabar valanda_', ans: '?', exp: 'Tai klausimas, todėl sakinio gale rašomas klaustukas „?“.' },
  { s: 'Lauke šviečia šilta saulė_', ans: '.', exp: 'Tai tiesioginis sakinys (pasakojimas), todėl gale rašomas taškas „.“.' },
  { s: 'Valio, mes laimėjome_', ans: '!', exp: 'Tai džiaugsmingas šūksnis, todėl rašomas šauktukas „!“.' },
  { s: 'Ar tu mėgsti braškes_', ans: '?', exp: 'Tai klausiamasis sakinys, todėl gale rašomas klaustukas „?“.' },
  { s: 'Katė ramiai miega ant kilimo_', ans: '.', exp: 'Tai pasakojamasis sakinys, todėl gale rašomas taškas „.“.' },
  { s: 'Saugokis, lekia greitas dviratis_', ans: '!', exp: 'Tai įspėjamasis šūksnis, todėl gale rašomas šauktukas „!“.' }
];

// 1 KLASĖ: Gamta, saugumas ir Tiesa/Melas (18 vnt.)
const G1_TRUEFALSE = [
  { s: 'Medinė šakelė vandenyje plūduriuoja, o geležinis akmuo ar raktas skęsta.', t: true, sub: 'science', e: 'Tiesa! Mediena lengvesnė už vandenį ir plūduriuoja.' },
  { s: 'Magnetas pritraukia popierinę servetėlę ir medinį pagaliuką.', t: false, sub: 'science', e: 'Netiesa! Magnetas traukia tik geležinius/plieninius daiktus.' },
  { s: 'Skubios pagalbos telefono numeris Lietuvoje yra 112.', t: true, sub: 'science', e: 'Tiesa! 112 – bendrasis pagalbos numeris.' },
  { s: 'Žiemos mėnesiai yra gruodis, sausis ir vasaris.', t: true, sub: 'science', e: 'Tiesa! Tai 3 kalendoriniai žiemos mėnesiai.' },
  { s: 'Ledai ir naujas žaislas yra būtinas pirmo būtinumo poreikis kaip vanduo ir maistas.', t: false, sub: 'economics', e: 'Netiesa! Ledai ir žaislas yra noras, o vanduo ir duona – poreikis.' },
  { s: 'Norint sutaupyti dviratukui, verta dalį dovanotų pinigų pasidėti į taupyklę.', t: true, sub: 'economics', e: 'Tiesa! Taupant po truputį galima nusipirkti didesnį daiktą.' },
  { s: 'Ežys yra vabzdys, turintis šešias kojas.', t: false, sub: 'science', e: 'Netiesa! Ežys yra žinduolis, turintis 4 kojas.' },
  { s: 'Visi skaičiai, kurie baigiasi 0, 2, 4, 6 arba 8, yra lyginiai.', t: true, sub: 'math', e: 'Tiesa! Lyginiai skaičiai dalijasi į dvi lygias dalis.' },
  { s: 'Metuose yra dvylika mėnesių ir keturi metų laikai.', t: true, sub: 'science', e: 'Tiesa! Pavasaris, vasara, ruduo ir žiema sudaro metus (12 mėn.).' },
  { s: 'Vorai turi aštuonias kojas, o vabzdžiai – šešias.', t: true, sub: 'science', e: 'Tiesa! Tai pagrindinis skirtumas tarp vorų ir vabzdžių.' },
  { s: 'Degant raudonam šviesoforo signalui galima greitai bėgti per gatvę.', t: false, sub: 'science', e: 'Netiesa! Per gatvę einame tik degant žaliam pėsčiųjų signalui.' },
  { s: 'Pavasario mėnesiai yra kovas, balandis ir gegužė.', t: true, sub: 'science', e: 'Tiesa! Pavasaris trunka nuo kovo iki gegužės.' },
  { s: 'Rudens metu lapuočiai medžiai meta pageltusius lapus.', t: true, sub: 'science', e: 'Tiesa! Taip medžiai ruošiasi žiemai.' },
  { s: 'Vienas euras yra lygus 50 centų.', t: false, sub: 'economics', e: 'Netiesa! 1 euras turi 100 centų.' },
  { s: 'Savaitėje yra septynios dienos: penkios darbo dienos ir dvi savaitgalio.', t: true, sub: 'science', e: 'Tiesa! Pirmadienis–sekmadienis sudaro 7 dienas.' },
  { s: 'Kregždės ir gandrai žiemą išskrenda į šiltuosius kraštus.', t: true, sub: 'science', e: 'Tiesa! Tai migruojantys paukščiai.' },
  { s: 'Pušis ir eglė yra lapuočiai medžiai.', t: false, sub: 'science', e: 'Netiesa! Pušis ir eglė yra spygliuočiai visžaliai medžiai.' },
  { s: 'Žmogui kvėpuoti reikalingas švarus oras ir deguonis.', t: true, sub: 'science', e: 'Tiesa! Deguonį gamina augalai ir miškai.' }
];

// 1 KLASĖ: Gamta, saugumas ir „Kas netinka?“ (16 vnt.)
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
  { q: 'Kuriuo metų laiku pradeda žydėti pirmosios snieguolės ir grįžta vieversiai?', ans: 'Pavasarį', wrong: ['Rudenį', 'Žiemą', 'Viduržiemį'], e: 'Pavasaris – atbundančios gamtos laikas.' },
  { q: 'Kuris iš šių gyvūnų yra NAMINIS gyvūnas?', ans: 'Karvė', wrong: ['Šernas', 'Briedis', 'Lūšis'], e: 'Karvė auginama ūkyje, o šernas, briedis ir lūšis – laukiniai gyvūnai.' },
  { q: 'Ką būtina užsidėti važiuojant dviračiu ar paspirtuku?', ans: 'Šalmą', wrong: ['Šlepetes', 'Kepurę su bumbulu', 'Pirštines be pirštų'], e: 'Šalmas apsaugo galvą nukritus.' }
];

// 2 KLASĖ: Rašyba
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
  { masked: 'knyg_nas', miss: 'y', dist: ['i', 'į', 'ė'], full: 'knygynas', exp: 'Priesaga -ynas rašoma su y: „knygynas“.' },
  { masked: 'd_na', miss: 'ie', dist: ['e', 'ė', 'i'], full: 'diena', exp: 'Rašoma „diena“ su dvibalsiu ie.' },
  { masked: 'sn_gas', miss: 'ie', dist: ['e', 'ė', 'y'], full: 'sniegas', exp: 'Rašoma „sniegas“ su dvibalsiu ie.' },
  { masked: 'sv_stas', miss: 'ie', dist: ['e', 'ė', 'i'], full: 'sviestas', exp: 'Rašoma „sviestas“ su dvibalsiu ie.' },
  { masked: 'uog_nė', miss: 'ie', dist: ['e', 'ė', 'y'], full: 'uogienė', exp: 'Rašoma „uogienė“ su ie ir ė.' }
];

// 3 KLASĖ: 28+ nosinės, ilgosios ir priebalsių rašybos žodžiai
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
  { masked: 'sk_stis (draugui)', miss: 'ų', dist: ['u', 'ū', 'ą'], full: 'skųstis', exp: 'skundžiasi → skųstis (un kinta į ų).' },
  { masked: 's_žinė', miss: 'ą', dist: ['a', 'o', 'ų'], full: 'sąžinė', exp: 'Priešdėlis są- rašomas su nosine ą.' },
  { masked: 'už_imti (darbu)', miss: 's', dist: ['š', 'z', 'ž'], full: 'užsiimti', exp: 'Priešdėlis už- + si + imti → užsiimti.' }
];

// 3 KLASĖ: Kalbos dalys (14 vnt.)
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

// 3 KLASĖ: Sinonimai (14 vnt.)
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
  { w: 'tvirtas', ans: 'stiprus', wrong: ['silpnas', 'trapūs', 'gležnas'], exp: 'Stiprus ir tvirtas – artimos reikšmės žodžiai.' },
  { w: 'darbštus', ans: 'uolus', wrong: ['tingus', 'apsnūdęs', 'nerūpestingas'], exp: 'Uolus reiškia labai darbštus, stengiasi.' },
  { w: 'senas', ans: 'senovinis', wrong: ['naujutėlis', 'jaunas', 'modernus'], exp: 'Senovinis – labai senas, iš senų laikų.' }
];

// 3 KLASĖ: Gamta, geografija ir skaitmeninė sauga (20 choice + 16 Tiesa/Melas)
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
  { topic: 'Fizika', q: 'Kuria jėga Žemė traukia visus kūnus žemyn?', ans: 'Gravitacija (žems trauka)', wrong: ['Trintimi', 'Magnetizmu', 'Elastingumu'], e: 'Gravitacija laiko mus ant Žemės ir planetas orbitose.' },
  { topic: 'Fizika', q: 'Kuris iš šių daiktų PRALEIDŽIA elektros srovę?', ans: 'Varinė viela', wrong: ['Guminės pirštinės', 'Medinė liniuotė', 'Plastikinis puodelis'], e: 'Metalai (pvz., varis) yra geri elektros laidininkai.' },
  { topic: 'Žmogaus kūnas', q: 'Kuris organas padeda žmogui kvėpuoti ir pasisavinti deguonį?', ans: 'Plaučiai', wrong: ['Skrandis', 'Inkstai', 'Kepenys'], e: 'Plaučiai įkvepia deguonį ir iškvepia anglies dvideginį.' },
  { topic: 'Žmogaus kūnas', q: 'Kuris organas varinėja kraują po visą kūną?', ans: 'Širdis', wrong: ['Plaučiai', 'Skrandis', 'Smegenys'], e: 'Širdis veikia kaip nuolatinis raumeninis siurblys.' },
  { topic: 'Ekologija', q: 'Į kokios spalvos konteinerį metame švarų popierių ir kartoną?', ans: 'Mėlyną', wrong: ['Geltoną', 'Žalią', 'Juodą'], e: 'Mėlynas konteineris skirtas popieriui, geltonas – plastikui/metalui, žalias – stiklui.' },
  { topic: 'Ekologija', q: 'Į kokios spalvos konteinerį metame stiklo butelius ir stiklainius?', ans: 'Žalią', wrong: ['Mėlyną', 'Geltoną', 'Raudoną'], e: 'Žalias konteineris skirtas stiklui.' },
  { topic: 'Skaitmeninė sauga', q: 'Ką daryti gavus įtartiną nuorodą iš nepažįstamo siuntėjo?', ans: 'Nespausti ir parodyti tėvams', wrong: ['Iškart suvesti slaptažodį', 'Persiųsti visiems draugams', 'Parsisiųsti nežinomą failą'], e: 'Įtartinų nuorodų niekada nespaudžiame.' },
  { topic: 'Pasaulio geografija', q: 'Kuris žemynas yra pats didžiausias Žemėje?', ans: 'Azija', wrong: ['Europa', 'Afrika', 'Australija'], e: 'Azija užima didžiausią sausumos plotą.' },
  { topic: 'Lietuvos istorija', q: 'Kuriuo metų mėnesiu Lietuvoje švenčiama Valstybės atkūrimo diena (Vasario 16-oji)?', ans: 'Vasarį', wrong: ['Kovą', 'Liepą', 'Sausį'], e: '1918 m. vasario 16 d. buvo paskelbta Lietuvos nepriklausomybė.' }
];

const G3_TRUEFALSE = [
  { s: 'Varis, aliuminis ir geležis yra geri elektros laidininkai, o plastikas ir guma – izoliatoriai.', t: true, sub: 'science', e: 'Teisinga! Metalai praleidžia elektrą, todėl laidai aptraukiami plastiko izoliacija.' },
  { s: 'Medinė liniuotė puikiai praleidžia elektros srovę.', t: false, sub: 'science', e: 'Neteisinga! Sausa mediena yra elektros izoliatorius.' },
  { s: 'Slaptažodis turi būti ilgas, turėti raidžių bei skaičių, ir jo negalima sakyti nepažįstamiems internete.', t: true, sub: 'science', e: 'Teisinga! Tai pagrindinė skaitmeninio saugumo taisyklė.' },
  { s: 'Mėnulis pats šviečia kaip karšta žvaigždė lygiai taip pat kaip Saulė.', t: false, sub: 'science', e: 'Neteisinga! Mėnulis tik atspindi Saulės šviesą.' },
  { s: 'Jeigu parduotuvėje taupai lygindamas kainą už vieną vienetą, dažnai didesnė pakuotė kainuoja pigiau už 1 vnt.', t: true, sub: 'economics', e: 'Teisinga! Palyginus vieneto kainą lengviau priimti protingą finansinį sprendimą.' },
  { s: 'Stačiakampio plotas visada randamas sudedant visas keturias kraštines.', t: false, sub: 'math', e: 'Neteisinga! Sudedant kraštines randamas perimetras P, o plotas S = ilgis × plotis.' },
  { s: 'Žemė apsisuka aplink Saulę per vienus metus (apie 365 dienas).', t: true, sub: 'science', e: 'Teisinga! O aplink savo ašį Žemė apsisuka per vieną parą (24 val.).' },
  { s: '1 kilometras yra lygus 100 metrų.', t: false, sub: 'math', e: 'Neteisinga! 1 km = 1000 m.' },
  { s: 'Garso bangos beoriame kosmose negali sklisti, nes garsui reikia oro ar kitos medžiagos.', t: true, sub: 'science', e: 'Teisinga! Vakuume garsas nesklinda, o šviesa sklinda.' },
  { s: 'Kaunas yra įsikūręs dviejų didžiųjų Lietuvos upių – Nemuno ir Neries – santakoje.', t: true, sub: 'science', e: 'Teisinga! Kauno senamiestyje susilieja Nemunas ir Neris.' },
  { s: 'Vanduo užšąla prie 0 °C, o užverda prie 100 °C temperatūros.', t: true, sub: 'science', e: 'Teisinga! Tai standartinės vandens virimo ir užšalimo temperatūros.' },
  { s: 'Visi paukščiai žiemą išskrenda į šiltuosius kraštus.', t: false, sub: 'science', e: 'Neteisinga! Zylės, žvirbliai, geniai ir varnos pasilieka žiemoti Lietuvoje.' },
  { s: 'Prieš perkant brangų daiktą verta palyginti kainas keliose parduotuvėse.', t: true, sub: 'economics', e: 'Teisinga! Tai padeda išvengti permokėjimo.' },
  { s: 'Kvadrato visos keturios kraštinės yra lygios ir visi kampai statūs.', t: true, sub: 'math', e: 'Teisinga! Kvadratas – taisyklingas stačiakampis.' },
  { s: 'Saulės energija ir vėjo jėgainės yra atsinaujinantys energijos šaltiniai.', t: true, sub: 'science', e: 'Teisinga! Šie šaltiniai neišsenka ir neteršia oro.' },
  { s: 'Mėnulyje žmogus svertų 6 kartus sunkiau nei Žemėje.', t: false, sub: 'science', e: 'Neteisinga! Mėnulio trauka ~6 kartus mažesnė nei Žemės.' }
];

const G4_SPELLING = [
  { masked: 'ąžuol_s (vns. galininkas: ką?)', miss: 'ą', dist: ['a', 'u', 'ų'], full: 'ąžuolą', exp: 'Vienaskaitos galininkas (ką?): matau ąžuolą – galūnė -ą.' },
  { masked: 'išgr_žti', miss: 'ę', dist: ['e', 'ė', 'ą'], full: 'išgręžti', exp: 'gręžia / grendė → šaknyje nosinė ę.' },
  { masked: 's_monė', miss: 'ą', dist: ['a', 'o', 'u'], full: 'sąmonė', exp: 'Priešdėlis są- rašomas su nosine ą.' },
  { masked: 'užg_sti', miss: 'ę', dist: ['e', 'ė', 'i'], full: 'užgęsti', exp: 'gęsta / geso → užgęsti su nosine ę.' },
  { masked: 'įž_ngti', miss: 'e', dist: ['ę', 'ė', 'a'], full: 'įžengti', exp: 'Po eina n: įžengti (žengia), todėl rašoma paprasta e.' },
  { masked: 'b_dvardis', miss: 'ū', dist: ['u', 'ų', 'o'], full: 'būdvardis', exp: 'Žodis „būti“ → būdvardis su ilgąja ū.' },
  { masked: 'pasidž_ugti', miss: 'a', dist: ['ą', 'e', 'o'], full: 'pasidžiaugti', exp: 'Dvibalsis iau: rašoma „pasidžiaugti“.' },
  { masked: 'nuk_sti (ką nors)', miss: 'ą', dist: ['a', 'e', 'ę'], full: 'nukąsti', exp: 'kanda → nukąsti, rašoma nosinė ą.' },
  { masked: 'išdr_sti', miss: 'į', dist: ['i', 'y', 'ą'], full: 'išdrįsti', exp: 'drįsta → išdrįsti, šaknyje nosinė į.' },
  { masked: 'už_uolas', miss: 'ž', dist: ['z', 'š', 's'], full: 'užžuolas? ne', exp: '' }
].filter((w) => w.exp && !w.full.includes('?'));

const G4_SCIENCE_GEO = [
  { topic: 'Atsinaujinanti energija', q: 'Kuris iš šių energijos šaltinių yra atsinaujinantis ir neteršia oro?', ans: 'Saulės ir vėjo energija', wrong: ['Akmens anglis', 'Benzinas', 'Gamtinės dujos'], e: 'Saulė ir vėjas yra atsinaujinantys švarūs energijos šaltiniai.' },
  { topic: 'Žmogaus organizmas', q: 'Kuris organas pumpuoja kraują po visą žmogaus kūną?', ans: 'Širdis', wrong: ['Plaučiai', 'Skrandis', 'Smegenys'], e: 'Širdis veikia kaip raumeninis siurblys, varinėjantis kraują.' },
  { topic: 'Fizika: garsas ir šviesa', q: 'Kas sklinda greičiau: šviesa ar garsas?', ans: 'Šviesa sklinda daug greičiau', wrong: ['Garsas greičiau', 'Abiejų greitis lygus', 'Šviesa negali sklisti oru'], e: 'Todėl per perkūniją pirmiausia pamatome žaibą, o griaustinį išgirstame vėliau.' },
  { topic: 'Europos geografija', q: 'Kuris vandenynas plyti į vakarus nuo Europos?', ans: 'Atlanto vandenynas', wrong: ['Ramusis vandenynas', 'Indijos vandenynas', 'Arkties vandenynas'], e: 'Į vakarus nuo Europos žemyno yra Atlanto vandenynas.' }
];

// ==================== 1 KLASĖS PROCEDŪRINIAI GENERATORIAI ====================

function genG1TwoStepChain(rng, difficulty = 'standard') {
  const maxTotal = difficulty === 'hard' ? 30 : 20;
  const pattern = rng() < 0.5 ? 'add_then_sub' : 'sub_then_add';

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
      domain: 'math',
      subject: 'math',
      category: 'math_two_step_1',
      topicLabel: '2 veiksmų grandinė',
      inputType: 'number',
      prompt: `Apskaičiuok 2 veiksmų grandinę:\n${a} + ${b} − ${c} = ?`,
      visualSpec: { type: 'number_line', min: 0, max: maxTotal, start: a, jump: b, op: '+' },
      options,
      correctIndex,
      correctValue: String(ans),
      acceptedValues: [String(ans)],
      explanation: `1) ${a} + ${b} = ${mid}. 2) ${mid} − ${c} = ${ans}.`
    };
  }

  // sub_then_add: a - b + c, bridging 10 downwards and upwards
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
    domain: 'math',
    subject: 'math',
    category: 'math_two_step_1',
    topicLabel: '2 veiksmų grandinė',
    inputType: 'number',
    prompt: `Apskaičiuok 2 veiksmų grandinę:\n${a} − ${b} + ${c} = ?`,
    visualSpec: { type: 'number_line', min: 0, max: maxTotal, start: a, jump: -b, op: '-' },
    options,
    correctIndex,
    correctValue: String(ans),
    acceptedValues: [String(ans)],
    explanation: `1) ${a} − ${b} = ${mid}. 2) ${mid} + ${c} = ${ans}.`
  };
}

function genG1MissingOperand(rng, difficulty = 'standard') {
  const mode = randInt(0, 3, rng);
  const maxSum = difficulty === 'hard' ? 28 : 20;

  if (mode === 0) {
    // a + [?] = sum
    const a = randInt(5, difficulty === 'hard' ? 15 : 9, rng);
    const sum = randInt(Math.max(12, a + 4), Math.min(maxSum, a + 12), rng);
    const ans = sum - a;
    const { options, correctIndex } = buildNumericOptions(ans, [-3, -2, -1, 1, 2, 3], 1, String, rng);
    return {
      id: `g1:miss:addR:${a}:${sum}`,
      templateId: 'g1_missing_add_right',
      profile: 'linas',
      grade: 1,
      domain: 'math',
      subject: 'math',
      category: 'math_missing_1',
      topicLabel: 'Trūkstamas dėmuo',
      inputType: 'number',
      prompt: `Koks skaičius pasislėpė?\n${a} + [ ? ] = ${sum}`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      acceptedValues: [String(ans)],
      explanation: `Trūkstamą dėmenį randame atimdami: ${sum} − ${a} = ${ans}.`
    };
  }
  if (mode === 1) {
    // [?] + b = sum
    const b = randInt(4, difficulty === 'hard' ? 14 : 9, rng);
    const sum = randInt(Math.max(12, b + 4), Math.min(maxSum, b + 12), rng);
    const ans = sum - b;
    const { options, correctIndex } = buildNumericOptions(ans, [-3, -2, -1, 1, 2, 3], 1, String, rng);
    return {
      id: `g1:miss:addL:${b}:${sum}`,
      templateId: 'g1_missing_add_left',
      profile: 'linas',
      grade: 1,
      domain: 'math',
      subject: 'math',
      category: 'math_missing_1',
      topicLabel: 'Trūkstamas dėmuo',
      inputType: 'number',
      prompt: `Koks skaičius pasislėpė?\n[ ? ] + ${b} = ${sum}`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      acceptedValues: [String(ans)],
      explanation: `${sum} − ${b} = ${ans}, nes ${ans} + ${b} = ${sum}.`
    };
  }
  if (mode === 2) {
    // total - [?] = diff
    const diff = randInt(4, difficulty === 'hard' ? 13 : 9, rng);
    const ans = randInt(4, difficulty === 'hard' ? 13 : 9, rng);
    const total = Math.max(11, diff + ans);
    const { options, correctIndex } = buildNumericOptions(ans, [-3, -2, -1, 1, 2, 3], 1, String, rng);
    return {
      id: `g1:miss:subR:${total}:${diff}`,
      templateId: 'g1_missing_sub_right',
      profile: 'linas',
      grade: 1,
      domain: 'math',
      subject: 'math',
      category: 'math_missing_1',
      topicLabel: 'Trūkstamas atėminys',
      inputType: 'number',
      prompt: `Koks skaičius pasislėpė?\n${total} − [ ? ] = ${diff}`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      acceptedValues: [String(ans)],
      explanation: `Iš ${total} atimame ${diff}: ${total} − ${diff} = ${ans}.`
    };
  }
  // [?] - b = diff
  const b = randInt(4, difficulty === 'hard' ? 12 : 9, rng);
  const diff = randInt(5, difficulty === 'hard' ? 14 : 9, rng);
  const ans = b + diff;
  const { options, correctIndex } = buildNumericOptions(ans, [-3, -2, -1, 1, 2, 3], 4, String, rng);
  return {
    id: `g1:miss:subL:${b}:${diff}`,
    templateId: 'g1_missing_sub_left',
    profile: 'linas',
    grade: 1,
    domain: 'math',
    subject: 'math',
    category: 'math_missing_1',
    topicLabel: 'Trūkstamas turinys',
    inputType: 'number',
    prompt: `Koks skaičius pasislėpė?\n[ ? ] − ${b} = ${diff}`,
    visualSpec: null,
    options,
    correctIndex,
    correctValue: String(ans),
    acceptedValues: [String(ans)],
    explanation: `Sudėdami sužinome pradinį skaičių: ${diff} + ${b} = ${ans}.`
  };
}

function genG1CompareExpressions(rng, difficulty = 'standard') {
  const mode = rng();
  if (mode < 0.5) {
    // a + b [?] c + d
    const a = randInt(5, 9, rng);
    const b = randInt(11 - a, 9, rng);
    const leftVal = a + b;
    const targetDelta = pick([-2, -1, 0, 1, 2], rng);
    const rightVal = Math.max(10, leftVal + targetDelta);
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
      topicLabel: 'Reiškinių nelygybės',
      leftExpr: `${a} + ${b}`,
      leftVal,
      rightExpr: `${c} + ${d}`,
      rightVal,
      explanation: `Kairėje ${a} + ${b} = ${leftVal}, dešinėje ${c} + ${d} = ${rightVal}, todėl ${leftVal} ${sym} ${rightVal}.`
    });
  }

  // a + b [?] c - d (arba Sustiprintas: 2 veiksmų reiškinys kairėje)
  const a = randInt(5, 9, rng);
  const b = randInt(11 - a, 9, rng);
  let leftExpr = `${a} + ${b}`;
  let leftVal = a + b;
  if (difficulty === 'hard') {
    const k = randInt(2, 5, rng);
    leftVal = a + b - k;
    leftExpr = `${a} + ${b} − ${k}`;
  }
  const delta = pick([-2, -1, 0, 1, 2], rng);
  const rightVal = Math.max(5, leftVal + delta);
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
    topicLabel: 'Reiškinių nelygybės',
    leftExpr,
    leftVal,
    rightExpr: `${c} − ${d}`,
    rightVal,
    explanation: `Kairėje ${leftExpr} = ${leftVal}, dešinėje ${c} − ${d} = ${rightVal}, todėl ${leftVal} ${sym} ${rightVal}.`
  });
}

const G1_ECO_ITEMS = [
  'Sultys', 'Bandelė', 'Obuolys', 'Jogurtas', 'Ledai', 'Pienas', 'Knygelė', 'Pieštukai',
  'Sąsiuvinis', 'Trintukas', 'Kamuolys', 'Kriaušė', 'Bananas', 'Šokoladas', 'Sausainiai',
  'Atvirukas', 'Lipdukai', 'Žymeklis', 'Vanduo', 'Spurgytė', 'Braškės', 'Keksas', 'Žaisliukas', 'Kreidelės'
];

function genG1EcoTwoStep(rng, difficulty = 'standard') {
  const item1Name = pick(G1_ECO_ITEMS, rng);
  let item2Name = pick(G1_ECO_ITEMS, rng);
  if (item2Name === item1Name) item2Name = 'Knygelė';

  const paid = pick(difficulty === 'hard' ? [15, 20] : [10, 15, 20], rng);
  const p1 = paid === 10 ? randInt(2, 5, rng) : randInt(3, 8, rng);
  const p2 = paid === 10 ? randInt(2, Math.min(4, paid - p1 - 1), rng) : randInt(2, Math.min(8, paid - p1 - 2), rng);
  const sum = p1 + p2;
  const change = paid - sum;
  const { options, correctIndex } = buildNumericOptions(change, [-3, -2, -1, 1, 2, 3], 1, String, rng);

  return {
    id: `g1:eco2:${item1Name}:${p1}:${item2Name}:${p2}:${paid}`,
    templateId: 'g1_eco_two_step',
    profile: 'linas',
    grade: 1,
    domain: 'general',
    subject: 'economics',
    category: 'eco_two_step_1',
    topicLabel: '2 veiksmų mini ekonomika',
    inputType: 'number',
    prompt: `Perki prekes: ${item1Name.toLowerCase()} (${p1} €) ir ${item2Name.toLowerCase()} (${p2} €). Kasininkui duodi ${paid} €. Kiek eurų grąžos gausi?`,
    visualSpec: {
      type: 'money',
      mode: 'two_step_change',
      paid,
      items: [
        { label: item1Name, price: p1 },
        { label: item2Name, price: p2 }
      ]
    },
    options,
    correctIndex,
    correctValue: String(change),
    acceptedValues: [String(change), `${change} €`],
    explanation: `1) Iš viso kainuoja: ${p1} € + ${p2} € = ${sum} €. 2) Grąža: ${paid} € − ${sum} € = ${change} €.`
  };
}

const LT_NAMES = [
  'Linas', 'Lukas', 'Aistė', 'Matas', 'Austėja', 'Dominykas', 'Emilija', 'Jonas',
  'Gabija', 'Nojus', 'Kamilė', 'Kajus', 'Liepa', 'Benas', 'Sofija', 'Adas'
];

function genG1WordProblem2Step(rng, difficulty = 'standard') {
  const name = pick(LT_NAMES, rng);
  const maxLim = difficulty === 'hard' ? 28 : 20;
  const tpl = randInt(0, 7, rng);

  let prompt = '';
  let ans = 0;
  let explanation = '';
  let key = '';

  if (tpl === 0) {
    // Paukščiai ant šakos: a - b + c
    const a = randInt(9, difficulty === 'hard' ? 18 : 15, rng);
    const b = randInt(3, Math.min(8, a - 3), rng);
    const c = randInt(3, Math.min(9, maxLim - (a - b)), rng);
    ans = a - b + c;
    key = `birds:${a}:${b}:${c}`;
    prompt = `Ant medžio šakos tupėjo ${a} paukščių. ${b} nuskrido, o netrukus atskrido dar ${c}. Kiek paukščių dabar ant šakos?`;
    explanation = `1) ${a} − ${b} = ${a - b} liko. 2) ${a - b} + ${c} = ${ans} paukščių.`;
  } else if (tpl === 1) {
    // Traukinio vagonai / keleiviai: a + b - c
    const a = randInt(6, 12, rng);
    const b = randInt(4, Math.min(9, maxLim - a), rng);
    const c = randInt(3, Math.min(9, a + b - 2), rng);
    ans = a + b - c;
    key = `train:${a}:${b}:${c}:${name}`;
    prompt = `${name} stebėjo traukinio vagoną, kuriame buvo ${a} keleiviai. Stotyje įlipo ${b} žmonės, o ${c} išlipo. Kiek keleivių liko vagone?`;
    explanation = `1) ${a} + ${b} = ${a + b}. 2) ${a + b} − ${c} = ${ans} keleivių.`;
  } else if (tpl === 2) {
    // Obuoliai pintinėje: a + b - c
    const a = randInt(7, 13, rng);
    const b = randInt(4, Math.min(8, maxLim - a), rng);
    const c = randInt(3, Math.min(8, a + b - 2), rng);
    ans = a + b - c;
    key = `apples:${a}:${b}:${c}:${name}`;
    prompt = `${name} priskynė ${a} raudonus obuolius ir ${b} žalius. ${c} obuolius suvalgė šeima. Kiek obuolių liko pintinėje?`;
    explanation = `1) Iš viso: ${a} + ${b} = ${a + b}. 2) Liko: ${a + b} − ${c} = ${ans} obuoliai.`;
  } else if (tpl === 3) {
    // Žaislų dėžė / kaladėlės: a - b + c
    const a = randInt(11, difficulty === 'hard' ? 20 : 17, rng);
    const b = randInt(4, Math.min(8, a - 3), rng);
    const c = randInt(3, Math.min(8, maxLim - (a - b)), rng);
    ans = a - b + c;
    key = `blocks:${a}:${b}:${c}:${name}`;
    prompt = `Dėžutėje buvo ${a} konstruktoriaus kaladėlės. ${name} panaudojo ${b} kaladėles bokštui, o paskui rado dar ${c} naujas. Kiek kaladėlių dabar turi ${name}?`;
    explanation = `1) ${a} − ${b} = ${a - b} liko dėžutėje. 2) ${a - b} + ${c} = ${ans} kaladėlės.`;
  } else if (tpl === 4) {
    // Lipdukų kolekcija: a + b - c
    const a = randInt(6, 12, rng);
    const b = randInt(5, Math.min(9, maxLim - a), rng);
    const c = randInt(2, Math.min(7, a + b - 3), rng);
    ans = a + b - c;
    key = `stickers:${a}:${b}:${c}:${name}`;
    prompt = `${name} turėjo ${a} kosminius lipdukus. Draugas padovanojo dar ${b}, bet ${c} lipdukus ${name} užklijavo ant sąsiuvinio. Kiek liko neužklijuotų?`;
    explanation = `1) ${a} + ${b} = ${a + b} lipdukai. 2) ${a + b} − ${c} = ${ans} liko.`;
  } else if (tpl === 5) {
    // Autobusas: a - b + c
    const a = randInt(10, difficulty === 'hard' ? 19 : 16, rng);
    const b = randInt(4, Math.min(8, a - 2), rng);
    const c = randInt(3, Math.min(9, maxLim - (a - b)), rng);
    ans = a - b + c;
    key = `bus:${a}:${b}:${c}`;
    prompt = `Mokykliniame autobuse važiavo ${a} vaikai. Pirmoje stotelėje ${b} išlipo, o kitoje įlipo ${c} nauji mokiniai. Kiek vaikų dabar autobuse?`;
    explanation = `1) ${a} − ${b} = ${a - b}. 2) ${a - b} + ${c} = ${ans} vaikai.`;
  } else if (tpl === 6) {
    // Knygos puslapiai: total - day1 - day2
    const day1 = randInt(4, 8, rng);
    const day2 = randInt(4, 8, rng);
    const rem = randInt(3, difficulty === 'hard' ? 10 : 7, rng);
    const total = day1 + day2 + rem;
    ans = rem;
    key = `pages:${total}:${day1}:${day2}:${name}`;
    prompt = `Pasakų knygoje yra ${total} puslapių. ${name} vakar perskaitė ${day1} puslapius, o šiandien – dar ${day2}. Kiek puslapių liko perskaityti?`;
    explanation = `1) Perskaityta: ${day1} + ${day2} = ${day1 + day2}. 2) Liko: ${total} − ${day1 + day2} = ${ans} psl.`;
  } else {
    // Sodininkas / gėlės: a + a - c (dvigubinimas ir atimtis)
    const a = randInt(4, 9, rng);
    const c = randInt(2, a + 2, rng);
    ans = a + a - c;
    key = `flowers:${a}:${c}:${name}`;
    prompt = `${name} pasodino ${a} tulpes, o mama – tiek pat. Vėliau ${c} tulpes nuskynė puokštei. Kiek tulpių liko darželyje?`;
    explanation = `1) Kartu pasodino: ${a} + ${a} = ${a * 2}. 2) Liko: ${a * 2} − ${c} = ${ans}.`;
  }

  const { options, correctIndex } = buildNumericOptions(ans, [-4, -3, -2, -1, 1, 2, 3, 4], 1, String, rng);
  return {
    id: `g1:wp2:${key}`,
    templateId: 'g1_word_problem_2step',
    profile: 'linas',
    grade: 1,
    domain: 'math',
    subject: 'math',
    category: 'word_problem_1',
    topicLabel: '2 veiksmų tekstinis uždavinys',
    inputType: 'number',
    prompt,
    visualSpec: null,
    options,
    correctIndex,
    correctValue: String(ans),
    acceptedValues: [String(ans)],
    explanation
  };
}

function genG1TensAnd2Digit(rng, difficulty = 'standard') {
  const mode = rng();
  if (mode < 0.36) {
    // Pilnų dešimčių 2 veiksmų grandinė: 30 + 40 - 20 = ?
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
      domain: 'math',
      subject: 'math',
      category: 'math_tens_1',
      topicLabel: 'Dešimčių veiksmai',
      inputType: 'number',
      prompt: `Apskaičiuok veiksmą su dešimtimis:\n${a} + ${b} − ${c} = ?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      acceptedValues: [String(ans)],
      explanation: `${a} + ${b} = ${a + b}, tada ${a + b} − ${c} = ${ans}.`
    };
  }
  if (mode < 0.72) {
    // Dviženklis + arba - vienaženklis (be perėjimo arba su dešimtimis)
    const isAdd = rng() < 0.5;
    const tens = randInt(2, difficulty === 'hard' ? 7 : 5, rng) * 10;
    if (isAdd) {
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
        domain: 'math',
        subject: 'math',
        category: 'math_tens_1',
        topicLabel: 'Dviženkliai skaičiai',
        inputType: 'number',
        prompt: `Apskaičiuok:\n${a} + ${add} = ?`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(ans),
        acceptedValues: [String(ans)],
        explanation: `Prie vienetų pridedame ${add}: ${ones} + ${add} = ${ones + add}, tad ${a} + ${add} = ${ans}.`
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
      domain: 'math',
      subject: 'math',
      category: 'math_tens_1',
      topicLabel: 'Dviženkliai skaičiai',
      inputType: 'number',
      prompt: `Apskaičiuok:\n${a} − ${sub} = ?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      acceptedValues: [String(ans)],
      explanation: `Iš vienetų atimame ${sub}: ${ones} − ${sub} = ${ones - sub}, tad ${a} − ${sub} = ${ans}.`
    };
  }
  const tens = randInt(2, 6, rng);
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
    category: 'math_tens_1',
    topicLabel: 'Dešimtys ir vienetai',
    inputType: 'choice',
    prompt: `Koks tai skaičius, jei jame yra ${tens} dešimtys ir ${ones} vienet${ones === 1 ? 'as' : 'ai'}?`,
    visualSpec: null,
    options,
    correctIndex,
    correctValue: String(val),
    acceptedValues: [String(val)],
    explanation: `${tens} × 10 + ${ones} = ${val}.`
  };
}

function genG1Clock(rng) {
  const h = randInt(1, 12, rng);
  const isHalf = rng() < 0.4;
  const m = isHalf ? 30 : 0;
  const startLabel = isHalf ? `${h}:30` : `${h}:00`;

  if (rng() < 0.5) {
    // Praėjęs laikas (+2..+5 valandos)
    const addH = randInt(2, 5, rng);
    const endH = ((h - 1 + addH) % 12) + 1;
    const ans = isHalf ? `${endH}:30` : `${endH}:00`;
    const wrongs = [
      `${((h - 1 + addH + 1) % 12) + 1}:${isHalf ? '30' : '00'}`,
      `${((h - 1 + addH + 11) % 12) + 1}:${isHalf ? '30' : '00'}`,
      `${endH}:${isHalf ? '00' : '30'}`
    ];
    return makeChoiceTask({
      id: `g1:clk:add:${h}:${m}:${addH}`,
      templateId: 'g1_clock_elapsed',
      grade: 1,
      profile: 'linas',
      subject: 'math',
      category: 'clock_1',
      topicLabel: 'Laikrodis ir valandos',
      inputType: 'choice',
      prompt: `Dabar laikrodis rodo ${startLabel}. Kiek laiko bus po ${addH} valandų?`,
      visualSpec: { type: 'clock', hours: h, minutes: m },
      correctStr: ans,
      wrongList: wrongs,
      explanation: `Prie ${startLabel} pridėjus ${addH} val., bus ${ans}.`,
      rng
    });
  }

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
    category: 'clock_1',
    topicLabel: 'Laikrodis',
    inputType: 'choice',
    prompt: 'Kiek laiko rodo analoginis laikrodis?',
    visualSpec: { type: 'clock', hours: h, minutes: m },
    correctStr: startLabel,
    wrongList: wrongPool,
    explanation: `Trumpa valandinė rodyklė ties ${h}, ilgoji minutinė ties ${isHalf ? '6 (30 min.)' : '12 (00 min.)'} → ${startLabel}.`,
    rng
  });
}

function genG1Scale(rng, difficulty = 'standard') {
  if (difficulty === 'hard' || rng() < 0.65) {
    // 2 svarsčiai kairėje: a + b = c + ?
    const a = randInt(4, 9, rng);
    const b = randInt(4, 9, rng);
    const total = a + b;
    const c = randInt(3, total - 3, rng);
    const x = total - c;
    const { options, correctIndex } = buildNumericOptions(x, [-3, -2, -1, 1, 2, 3], 1, String, rng);
    return {
      id: `g1:scale2:${a}+${b}=${c}`,
      templateId: 'g1_scale_two',
      profile: 'linas',
      grade: 1,
      domain: 'math',
      subject: 'math',
      category: 'scales_1',
      topicLabel: 'Svarstyklių pusiausvyra',
      inputType: 'number',
      prompt: `Svarstyklės pusiausvyroje (${a} kg + ${b} kg = ${c} kg + ?). Koks svoris (kg) paslėptas po „?“?`,
      visualSpec: { type: 'scale', left: [a, b], right: [c, '?'], unit: 'kg' },
      options,
      correctIndex,
      correctValue: String(x),
      acceptedValues: [String(x), `${x} kg`],
      explanation: `1) Kairėje: ${a} + ${b} = ${total} kg. 2) Dešinėje trūksta: ${total} − ${c} = ${x} kg.`
    };
  }

  const a = randInt(4, 9, rng);
  const x = randInt(4, 9, rng);
  const total = a + x;
  const { options, correctIndex } = buildNumericOptions(x, [-3, -2, -1, 1, 2, 3], 1, String, rng);
  return {
    id: `g1:scale:${a}:${total}`,
    templateId: 'g1_scale',
    profile: 'linas',
    grade: 1,
    domain: 'math',
    subject: 'math',
    category: 'scales_1',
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

function genG1Sequence(rng, difficulty = 'standard') {
  if (difficulty === 'hard' || rng() < 0.35) {
    // Kintantis žingsnis (+2, +3, +2, +3 arba +3, -1, +3, -1)
    const alt = rng() < 0.5;
    if (alt) {
      const start = randInt(4, 10, rng);
      const seq = [start, start + 3, start + 2, start + 5];
      const ans = start + 4;
      const { options, correctIndex } = buildNumericOptions(ans, [-3, -2, -1, 1, 2, 3], 1, String, rng);
      return {
        id: `g1:seqAlt:+3-1:${start}`,
        templateId: 'g1_seq_alt',
        profile: 'linas',
        grade: 1,
        domain: 'math',
        subject: 'logic',
        category: 'logic_seq_1',
        topicLabel: 'Kintanti skaičių seka',
        inputType: 'number',
        prompt: `Atrask dėsnį (+3, −1) ir pratęsk seką:\n${seq.join(', ')}, ?`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(ans),
        acceptedValues: [String(ans)],
        explanation: `Žingsniai kartojasi +3, −1, +3, tad toliau −1: ${seq[3]} − 1 = ${ans}.`
      };
    }
    const start = randInt(2, 8, rng);
    const seq = [start, start + 2, start + 5, start + 7];
    const ans = start + 10;
    const { options, correctIndex } = buildNumericOptions(ans, [-3, -2, -1, 1, 2, 3], 1, String, rng);
    return {
      id: `g1:seqAlt:+2+3:${start}`,
      templateId: 'g1_seq_alt2',
      profile: 'linas',
      grade: 1,
      domain: 'math',
      subject: 'logic',
      category: 'logic_seq_1',
      topicLabel: 'Kintanti skaičių seka',
      inputType: 'number',
      prompt: `Atrask dėsnį ir pratęsk seką:\n${seq.join(', ')}, ?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      acceptedValues: [String(ans)],
      explanation: `Žingsniai keičiasi +2, +3, +2, todėl toliau +3: ${seq[3]} + 3 = ${ans}.`
    };
  }

  const step = pick([2, 3, -2, -3, 5, 4], rng);
  const start = step > 0 ? randInt(2, 12, rng) : randInt(14, 24, rng);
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
    category: 'logic_seq_1',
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
      category: 'geometry_1',
      topicLabel: 'Geometrinės figūros',
      inputType: 'choice',
      prompt: 'Kaip vadinasi pavaizduota geometrinė figūra?',
      visualSpec: { type: 'shape_single', shape: chosen.key },
      correctStr: chosen.name,
      wrongList: shapes.filter((s) => s.key !== chosen.key).map((s) => s.name),
      explanation: `Ši figūra yra ${chosen.name.toLowerCase()} (turi ${chosen.corners} kampų).`,
      rng
    });
  }
  const count = randInt(5, 10, rng);
  const arr = Array.from({ length: count }, () => chosen.key);
  const { options, correctIndex } = buildNumericOptions(count, [-2, -1, 1, 2, 3], 1, String, rng);
  return {
    id: `g1:geo:cnt:${chosen.key}:${count}`,
    templateId: 'g1_geo_count',
    profile: 'linas',
    grade: 1,
    domain: 'math',
    subject: 'math',
    category: 'geometry_1',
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

function genG1Lithuanian(rng, forcedType = null) {
  const mode = forcedType || pick(['letter', 'letter', 'syllables', 'antonym', 'punctuation'], rng);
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
      domain: 'general',
      subject: 'lithuanian',
      category: 'lt_lang_1',
      topicLabel: 'Lietuvių k.: skiemenys',
      inputType: 'number',
      prompt: `Kiek skiemenų yra žodyje „${w.display}“? (Įrašyk skaičių)`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(w.syl),
      acceptedValues: [String(w.syl)],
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

function genG1NatureLogic(rng, forcedType = null) {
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

// ==================== 2 KLASĖS GENERATORIAI ====================

function genG2AddSub100(rng, difficulty = 'standard') {
  if (difficulty === 'hard' || rng() < 0.45) {
    // 2 veiksmų grandinė iki 100
    const a = randInt(25, 58, rng);
    const b = randInt(12, 34, rng);
    const c = randInt(11, Math.min(35, a + b - 8), rng);
    const ans = a + b - c;
    const { options, correctIndex } = buildNumericOptions(ans, [-10, -2, -1, 1, 2, 10], 5, String, rng);
    return {
      id: `g2:2step:${a}+${b}-${c}`,
      templateId: 'g2_two_step',
      profile: 'linas',
      grade: 2,
      domain: 'math',
      subject: 'math',
      category: 'g2_add_sub',
      topicLabel: '2 veiksmų aritmetika iki 100',
      inputType: 'number',
      prompt: `Apskaičiuok 2 veiksmų išraišką:\n${a} + ${b} − ${c} = ?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      acceptedValues: [String(ans)],
      explanation: `1) ${a} + ${b} = ${a + b}. 2) ${a + b} − ${c} = ${ans}.`
    };
  }
  const isAdd = rng() < 0.5;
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
      category: 'g2_add_sub',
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
    category: 'g2_add_sub',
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
  const a = randInt(2, 6, rng);
  const b = randInt(3, 9, rng);
  const ans = a * b;
  const { options, correctIndex } = buildNumericOptions(ans, [-a, -2, -1, 1, 2, a], 2, String, rng);
  return {
    id: `g2:mul:${a}x${b}`,
    templateId: 'g2_mul_small',
    profile: 'linas',
    grade: 2,
    domain: 'math',
    subject: 'math',
    category: 'g2_mul',
    topicLabel: 'Pradinė daugyba (2–6)',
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
  const c = randInt(10, 25, rng);
  const d = rightVal - c;
  const sym = leftVal < rightVal ? '<' : leftVal === rightVal ? '=' : '>';
  return buildCompareTask({
    id: `g2:cmp:${a}+${b}:${c}+${d}`,
    templateId: 'g2_compare',
    grade: 2,
    profile: 'linas',
    subject: 'math',
    category: 'g2_compare',
    topicLabel: 'Palyginimai iki 100',
    leftExpr: `${a} + ${b}`,
    leftVal,
    rightExpr: `${c} + ${d}`,
    rightVal,
    explanation: `${a} + ${b} = ${leftVal}, o ${c} + ${d} = ${rightVal}, todėl ${leftVal} ${sym} ${rightVal}.`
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
    category: 'g2_clock',
    topicLabel: 'Laikrodis (ketvirčiai)',
    inputType: 'choice',
    prompt: 'Kiek tiksliai rodo analoginis laikrodis?',
    visualSpec: { type: 'clock', hours: h, minutes: m },
    correctStr: ans,
    wrongList: wrongs,
    explanation: `Minutinė rodyklė ties ${m === 0 ? 12 : m / 5} (${m} min.) → ${ans}.`,
    rng
  });
}

function genG2Economics(rng) {
  const paid = pick([20, 50], rng);
  const p1 = randInt(5, 14, rng);
  const p2 = randInt(3, paid === 20 ? 18 - p1 : 22, rng);
  const chg = paid - (p1 + p2);
  const { options, correctIndex } = buildNumericOptions(chg, [-5, -2, -1, 1, 2, 5], 1, String, rng);
  return {
    id: `g2:eco:chg:${paid}:${p1}+${p2}`,
    templateId: 'g2_eco_change',
    profile: 'linas',
    grade: 2,
    domain: 'general',
    subject: 'economics',
    category: 'g2_eco',
    topicLabel: '2 veiksmų ekonomika',
    inputType: 'number',
    prompt: `Pirkai žaidimą už ${p1} € ir knygą už ${p2} €. Sumokėjai ${paid} € banknotu. Kiek gausi grąžos?`,
    visualSpec: {
      type: 'money',
      mode: 'two_step_change',
      paid,
      items: [
        { label: 'Žaidimas', price: p1 },
        { label: 'Knyga', price: p2 }
      ]
    },
    options,
    correctIndex,
    correctValue: String(chg),
    acceptedValues: [String(chg), `${chg} €`],
    explanation: `1) ${p1} + ${p2} = ${p1 + p2} €. 2) ${paid} − ${p1 + p2} = ${chg} €.`
  };
}

function genG2Lithuanian(rng) {
  const w = pick(G2_WORDS_LETTER, rng);
  return buildLetterTask({
    id: `g2:lt:${w.full}`,
    templateId: 'g2_lt_letter',
    grade: 2,
    profile: 'linas',
    category: 'g2_lt',
    topicLabel: '2 kl. rašyba',
    maskedWord: w.masked,
    missingLetter: w.miss,
    distractors: w.dist,
    fullWord: w.full,
    explanation: w.exp,
    rng
  });
}

function genG2Logic(rng) {
  const step = pick([3, 4, 5, 6], rng);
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
    category: 'g2_logic',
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
    category: 'g2_science',
    topicLabel: 'Gamta ir žinios',
    statement: item.s,
    isTrue: item.t,
    explanation: item.e
  });
}

// ==================== 3 KLASĖS PROCEDŪRINIAI GENERATORIAI ====================

function genG3OrderOfOps(rng, difficulty = 'standard') {
  const mode = randInt(0, difficulty === 'hard' ? 3 : 2, rng);
  if (mode === 0) {
    // a * b - c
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
      domain: 'math',
      subject: 'math',
      category: 'math_order_3',
      topicLabel: 'Veiksmų tvarka',
      inputType: 'number',
      prompt: `Apskaičiuok laikydamasis veiksmų tvarkos:\n${a} × ${b} − ${c} = ?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      acceptedValues: [String(ans)],
      explanation: `1) Pirmiausia daugyba: ${a} × ${b} = ${prod}. 2) ${prod} − ${c} = ${ans}.`
    };
  }
  if (mode === 1) {
    // total - a * b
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
      domain: 'math',
      subject: 'math',
      category: 'math_order_3',
      topicLabel: 'Veiksmų tvarka',
      inputType: 'number',
      prompt: `Apskaičiuok laikydamasis veiksmų tvarkos:\n${total} − ${a} × ${b} = ?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      acceptedValues: [String(ans)],
      explanation: `1) Pirmiausia daugyba: ${a} × ${b} = ${prod}. 2) ${total} − ${prod} = ${ans}.`
    };
  }
  if (mode === 2) {
    // (x + y) : d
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
      domain: 'math',
      subject: 'math',
      category: 'math_order_3',
      topicLabel: 'Veiksmai su skliaustais',
      inputType: 'number',
      prompt: `Apskaičiuok reiškinį:\n(${x} + ${y}) : ${d} = ?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(q),
      acceptedValues: [String(q)],
      explanation: `1) Skliaustuose: ${x} + ${y} = ${sum}. 2) ${sum} : ${d} = ${q}.`
    };
  }
  // mode 3 (hard): a * b + c * d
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
    domain: 'math',
    subject: 'math',
    category: 'math_order_3',
    topicLabel: '3 veiksmų išraiška',
    inputType: 'number',
    prompt: `Apskaičiuok 3 veiksmų išraišką:\n${a} × ${b} + ${c} × ${d} = ?`,
    visualSpec: null,
    options,
    correctIndex,
    correctValue: String(ans),
    acceptedValues: [String(ans)],
    explanation: `1) ${a} × ${b} = ${a * b}. 2) ${c} × ${d} = ${c * d}. 3) ${a * b} + ${c * d} = ${ans}.`
  };
}

function genG3MissingEq(rng, difficulty = 'standard') {
  const mode = randInt(0, difficulty === 'hard' ? 3 : 2, rng);
  if (mode === 0) {
    // [?] * b = prod
    const x = randInt(4, 9, rng);
    const b = randInt(4, 9, rng);
    const prod = x * b;
    const { options, correctIndex } = buildNumericOptions(x, [-3, -2, -1, 1, 2, 3], 2, String, rng);
    return {
      id: `g3:eq:mul:${prod}:${b}`,
      templateId: 'g3_missing_factor',
      profile: 'lukas',
      grade: 3,
      domain: 'math',
      subject: 'math',
      category: 'math_missing_3',
      topicLabel: 'Trūkstamas dauginamasis',
      inputType: 'number',
      prompt: `Koks skaičius pasislėpė lygtyje?\n[ ? ] × ${b} = ${prod}`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(x),
      acceptedValues: [String(x)],
      explanation: `${prod} : ${b} = ${x}, nes ${x} × ${b} = ${prod}.`
    };
  }
  if (mode === 1) {
    // prod : [?] = q
    const x = randInt(4, 9, rng);
    const q = randInt(4, 9, rng);
    const prod = x * q;
    const { options, correctIndex } = buildNumericOptions(x, [-3, -2, -1, 1, 2, 3], 2, String, rng);
    return {
      id: `g3:eq:div:${prod}:${q}`,
      templateId: 'g3_missing_divisor',
      profile: 'lukas',
      grade: 3,
      domain: 'math',
      subject: 'math',
      category: 'math_missing_3',
      topicLabel: 'Trūkstamas daliklis',
      inputType: 'number',
      prompt: `Koks skaičius pasislėpė lygtyje?\n${prod} : [ ? ] = ${q}`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(x),
      acceptedValues: [String(x)],
      explanation: `${prod} : ${q} = ${x}, todėl ${prod} : ${x} = ${q}.`
    };
  }
  if (mode === 2) {
    // a * [?] + c = total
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
      domain: 'math',
      subject: 'math',
      category: 'math_missing_3',
      topicLabel: '2 veiksmų lygtis',
      inputType: 'number',
      prompt: `Rask nežinomą skaičių:\n${a} × [ ? ] + ${c} = ${total}`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(x),
      acceptedValues: [String(x)],
      explanation: `1) ${total} − ${c} = ${a * x}. 2) ${a * x} : ${a} = ${x}.`
    };
  }
  // mode 3 (hard): a * [?] - c = total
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
    domain: 'math',
    subject: 'math',
    category: 'math_missing_3',
    topicLabel: '2 veiksmų lygtis',
    inputType: 'number',
    prompt: `Rask nežinomą skaičių:\n${a} × [ ? ] − ${c} = ${total}`,
    visualSpec: null,
    options,
    correctIndex,
    correctValue: String(x),
    acceptedValues: [String(x)],
    explanation: `1) ${total} + ${c} = ${a * x}. 2) ${a * x} : ${a} = ${x}.`
  };
}

function genG3AddSub3Digit(rng, difficulty = 'standard') {
  if (difficulty === 'hard' && rng() < 0.45) {
    // 2 veiksmų triženkliai: a + b - c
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
      domain: 'math',
      subject: 'math',
      category: 'math_3digit_3',
      topicLabel: 'Triženkliai (2 veiksmai)',
      inputType: 'number',
      prompt: `Apskaičiuok 2 veiksmų išraišką:\n${a} + ${b} − ${c} = ?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      acceptedValues: [String(ans)],
      explanation: `1) ${a} + ${b} = ${a + b}. 2) ${a + b} − ${c} = ${ans}.`
    };
  }

  const isAdd = rng() < 0.5;
  if (isAdd) {
    // Užtikriname perėjimą per dešimtį arba šimtą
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
      domain: 'math',
      subject: 'math',
      category: 'math_3digit_3',
      topicLabel: 'Triženklių sudėtis',
      inputType: 'number',
      prompt: `Apskaičiuok sumą:\n${a} + ${b} = ?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      acceptedValues: [String(ans)],
      explanation: `${a} + ${b} = ${ans}.`
    };
  }

  // Atimtis su pasiskolinimu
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
    domain: 'math',
    subject: 'math',
    category: 'math_3digit_3',
    topicLabel: 'Triženklių atimtis',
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

function genG3TimeElapsed(rng) {
  if (rng() < 0.62) {
    // Laiko skaičiavimas per valandą
    const startH = randInt(10, 19, rng);
    const startM = pick([20, 25, 30, 35, 40, 45, 50], rng);
    const dur = pick([25, 35, 40, 45, 50, 55, 70], rng);
    const total = startH * 60 + startM + dur;
    const endH = Math.floor(total / 60);
    const endM = total % 60;
    const startStr = `${startH}:${String(startM).padStart(2, '0')}`;
    const ans = `${endH}:${String(endM).padStart(2, '0')}`;
    const fmt = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
    const wrongs = [fmt(total + 10), fmt(total - 10), fmt(total + 60)].filter((x) => x !== ans);
    const events = [
      'Filmas kine',
      'Kosminė treniruotė',
      'Krepšinio rungtynės',
      'Programavimo būrelis',
      'Traukinio kelionė'
    ];
    const ev = pick(events, rng);
    return makeChoiceTask({
      id: `g3:tel:${startStr}+${dur}:${ev}`,
      templateId: 'g3_time_elapsed',
      grade: 3,
      profile: 'lukas',
      subject: 'math',
      category: 'time_elapsed_3',
      topicLabel: 'Laiko skaičiavimas',
      inputType: 'choice',
      prompt: `${ev} prasidėjo ${startStr} ir truko ${dur} min. Kelintą valandą baigėsi?`,
      visualSpec: { type: 'clock', hours: startH > 12 ? startH - 12 : startH, minutes: startM, periodLabel: startH >= 12 ? 'POPIETĖ' : 'RYTAS' },
      correctStr: ans,
      wrongList: [...wrongs, fmt(total - 15)],
      explanation: `Prie ${startStr} pridėjus ${dur} min., gauname ${ans}.`,
      rng
    });
  }

  const h = randInt(1, 11, rng);
  const m = pick([5, 10, 15, 20, 25, 35, 40, 45, 50, 55], rng);
  const pmH = h + 12;
  const ans = `${pmH}:${String(m).padStart(2, '0')}`;
  return makeChoiceTask({
    id: `g3:clk24:${h}:${m}`,
    templateId: 'g3_clock24',
    grade: 3,
    profile: 'lukas',
    subject: 'math',
    category: 'time_elapsed_3',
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
    explanation: `Popiet pridėjus 12 val.: ${h} + 12 = ${pmH} → ${ans}.`,
    rng
  });
}

function genG3GeoAreaPerim(rng, difficulty = 'standard') {
  const w = randInt(4, 12, rng);
  const h = randInt(3, 9, rng);

  if (difficulty === 'hard' && rng() < 0.38) {
    // Žinomas perimetras P ir ilgis w, rasti plotį h
    const p = 2 * (w + h);
    const { options, correctIndex } = buildNumericOptions(h, [-3, -2, -1, 1, 2, 3], 1, String, rng);
    return {
      id: `g3:rect:miss:${w}:${p}`,
      templateId: 'g3_perim_missing_side',
      profile: 'lukas',
      grade: 3,
      domain: 'math',
      subject: 'math',
      category: 'geo_area_perim_3',
      topicLabel: 'Stačiakampio kraštinė',
      inputType: 'number',
      prompt: `Stačiakampio perimetras P = ${p} cm, o ilgis yra ${w} cm. Koks yra jo plotis (cm)?`,
      visualSpec: { type: 'rectangle', widthVal: w, heightVal: h, unit: 'cm', ask: 'missing_side' },
      options,
      correctIndex,
      correctValue: String(h),
      acceptedValues: [String(h), `${h} cm`],
      explanation: `Pusperimetris: ${p} : 2 = ${w + h} cm. Plotis: ${w + h} − ${w} = ${h} cm.`
    };
  }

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
    category: 'geo_area_perim_3',
    topicLabel: isPerim ? 'Perimetras (SVG)' : 'Plotas (SVG)',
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

function genG3WordEco2Step(rng, difficulty = 'standard') {
  const mode = rng();
  if (mode < 0.55) {
    // 2 veiksmų ekonomika / pirkinių uždaviniai (daugyba + sudėtis arba grąža)
    const count = randInt(2, 5, rng);
    const unitPrice = randInt(3, 7, rng);
    const extraPrice = randInt(2, 9, rng);
    const total = count * unitPrice + extraPrice;
    const paidOptions = [25, 30, 40, 50].filter((p) => p > total + 1);
    const askChange = paidOptions.length > 0 && (difficulty === 'hard' || rng() < 0.55);
    const scenarios = [
      { item: 'bilietus', extra: 'spragėsius' },
      { item: 'sąsiuvinius', extra: 'rašiklį' },
      { item: 'ledus', extra: 'limonadą' },
      { item: 'knygeles', extra: 'lipdukus' }
    ];
    const sc = pick(scenarios, rng);

    if (askChange) {
      const paid = pick(paidOptions, rng);
      const change = paid - total;
      const { options, correctIndex } = buildNumericOptions(change, [-4, -2, -1, 1, 2, 4], 1, String, rng);
      return {
        id: `g3:eco2chg:${count}x${unitPrice}+${extraPrice}:${paid}`,
        templateId: 'g3_word_eco_change',
        profile: 'lukas',
        grade: 3,
        domain: 'general',
        subject: 'economics',
        category: 'word_eco_3',
        topicLabel: '2 veiksmų ekonomika',
        inputType: 'number',
        prompt: `Pirko ${count} ${sc.item} po ${unitPrice} € ir ${sc.extra} už ${extraPrice} €. Sumokėjo ${paid} € banknotu. Kiek eurų grąžos gaus?`,
        visualSpec: null,
        options,
        correctIndex,
        correctValue: String(change),
        acceptedValues: [String(change), `${change} €`],
        explanation: `1) Pirkiniai: ${count} × ${unitPrice} + ${extraPrice} = ${total} €. 2) Grąža: ${paid} − ${total} = ${change} €.`
      };
    }

    const { options, correctIndex } = buildNumericOptions(total, [-5, -3, -1, 1, 3, 5], 5, String, rng);
    return {
      id: `g3:eco2tot:${count}x${unitPrice}+${extraPrice}`,
      templateId: 'g3_word_eco_total',
      profile: 'lukas',
      grade: 3,
      domain: 'general',
      subject: 'economics',
      category: 'word_eco_3',
      topicLabel: '2 veiksmų uždavinys',
      inputType: 'number',
      prompt: `Pirko ${count} ${sc.item} po ${unitPrice} € ir ${sc.extra} už ${extraPrice} €. Kiek eurų sumokėjo iš viso?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(total),
      acceptedValues: [String(total), `${total} €`],
      explanation: `1) ${count} × ${unitPrice} = ${count * unitPrice} €. 2) ${count * unitPrice} + ${extraPrice} = ${total} €.`
    };
  }

  if (mode < 0.8) {
    // Vieneto kainos palyginimas (SVG)
    const unitBulk = pick([2, 3, 4], rng);
    const packQty = pick([3, 4, 5], rng);
    const packPrice = unitBulk * packQty;
    const singleCents = unitBulk * 100 + pick([50, 80], rng);
    const singleStr = `${(singleCents / 100).toFixed(2).replace('.', ',')} €`;
    return makeChoiceTask({
      id: `g3:eco:unit:${packQty}:${packPrice}:${singleCents}`,
      templateId: 'g3_eco_unit',
      grade: 3,
      profile: 'lukas',
      subject: 'economics',
      category: 'word_eco_3',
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
      explanation: `Pakuotėje 1 sultys kainuoja ${packPrice} : ${packQty} = ${unitBulk} €, o tai pigiau nei ${singleStr}.`,
      rng
    });
  }

  // Taupymo planas
  const perWeek = randInt(3, 8, rng);
  const weeks = randInt(4, 9, rng);
  const target = perWeek * weeks;
  const { options, correctIndex } = buildNumericOptions(weeks, [-2, -1, 1, 2, 3], 2, String, rng);
  return {
    id: `g3:eco:save:${perWeek}:${weeks}`,
    templateId: 'g3_eco_savings',
    profile: 'lukas',
    grade: 3,
    domain: 'general',
    subject: 'economics',
    category: 'word_eco_3',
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

function genG3DivRemAndCompare(rng) {
  if (rng() < 0.55) {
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
      category: 'math_div_rem_3',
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
  const a = randInt(4, 9, rng);
  const b = randInt(4, 9, rng);
  const leftVal = a * b;
  const rightVal = leftVal + pick([-4, -2, 0, 2, 4], rng);
  const c = randInt(5, 18, rng);
  const sym = leftVal < rightVal ? '<' : leftVal === rightVal ? '=' : '>';
  return buildCompareTask({
    id: `g3:cmp:${a}x${b}:${rightVal + c}-${c}`,
    templateId: 'g3_compare',
    grade: 3,
    profile: 'lukas',
    subject: 'math',
    category: 'math_div_rem_3',
    topicLabel: 'Reiškinių palyginimai',
    leftExpr: `${a} × ${b}`,
    leftVal,
    rightExpr: `${rightVal + c} − ${c}`,
    rightVal,
    explanation: `${a} × ${b} = ${leftVal}, o ${rightVal + c} − ${c} = ${rightVal}, todėl ${leftVal} ${sym} ${rightVal}.`
  });
}

function genG3Units(rng) {
  const mode = randInt(0, 2, rng);
  if (mode === 0) {
    const km = randInt(1, 6, rng);
    const m = pick([150, 250, 400, 500, 750], rng);
    const ans = km * 1000 + m;
    const { options, correctIndex } = buildNumericOptions(ans, [-500, -100, -50, 50, 100, 500], 500, String, rng);
    return {
      id: `g3:units:km:${km}:${m}`,
      templateId: 'g3_units_km',
      profile: 'lukas',
      grade: 3,
      domain: 'math',
      subject: 'math',
      category: 'math_units_3',
      topicLabel: 'Matavimo vienetai (km → m)',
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
  if (mode === 1) {
    const m = randInt(2, 8, rng);
    const cm = pick([15, 25, 35, 45, 60, 80], rng);
    const ans = m * 100 + cm;
    const { options, correctIndex } = buildNumericOptions(ans, [-100, -20, -10, 10, 20, 100], 50, String, rng);
    return {
      id: `g3:units:cm:${m}:${cm}`,
      templateId: 'g3_units_cm',
      profile: 'lukas',
      grade: 3,
      domain: 'math',
      subject: 'math',
      category: 'math_units_3',
      topicLabel: 'Matavimo vienetai (m → cm)',
      inputType: 'number',
      prompt: `Paversk centimetrais:\n${m} m ${cm} cm = ? cm`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      acceptedValues: [String(ans), `${ans} cm`],
      explanation: `1 m = 100 cm, todėl ${m} × 100 + ${cm} = ${ans} cm.`
    };
  }
  const h = randInt(2, 5, rng);
  const extra = pick([10, 15, 20, 30, 45], rng);
  const ans = h * 60 + extra;
  const { options, correctIndex } = buildNumericOptions(ans, [-60, -15, -10, 10, 15, 60], 60, String, rng);
  return {
    id: `g3:units:min:${h}:${extra}`,
    templateId: 'g3_units_min',
    profile: 'lukas',
    grade: 3,
    domain: 'math',
    subject: 'math',
    category: 'math_units_3',
    topicLabel: 'Laiko vienetai (val. → min.)',
    inputType: 'number',
    prompt: `Paversk minutėmis:\n${h} val. ${extra} min. = ? min.`,
    visualSpec: null,
    options,
    correctIndex,
    correctValue: String(ans),
    acceptedValues: [String(ans), `${ans} min.`],
    explanation: `1 val. = 60 min., todėl ${h} × 60 + ${extra} = ${ans} min.`
  };
}

function genG3FracAndChart(rng) {
  if (rng() < 0.5) {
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
      category: 'math_frac_chart_3',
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
    category: 'math_frac_chart_3',
    topicLabel: 'Trupmenos (SVG)',
    inputType: 'choice',
    prompt: 'Kokia picos dalis yra NUSPALVINTA?',
    visualSpec: { type: 'fraction', numerator: num, denominator: den, shape: rng() < 0.5 ? 'circle' : 'bar' },
    correctStr: ans,
    wrongList: [...wrongs, `${num}/${den + 2}`],
    explanation: `Iš viso yra ${den} lygios dalys, o nuspalvintos ${num} dalys → ${ans}.`,
    rng
  });
}

function genG3LogicCompass(rng) {
  if (rng() < 0.5) {
    const turns = [
      { start: 'Š', cw: true, deg: 90, ans: 'Rytai (R)' },
      { start: 'Š', cw: false, deg: 90, ans: 'Vakarai (V)' },
      { start: 'R', cw: true, deg: 90, ans: 'Pietūs (P)' },
      { start: 'P', cw: false, deg: 90, ans: 'Rytai (R)' },
      { start: 'V', cw: true, deg: 90, ans: 'Šiaurė (Š)' },
      { start: 'Š', cw: true, deg: 180, ans: 'Pietūs (P)' },
      { start: 'R', cw: false, deg: 180, ans: 'Vakarai (V)' }
    ];
    const t = pick(turns, rng);
    const names = { Š: 'Šiaurę (Š)', R: 'Rytus (R)', P: 'Pietus (P)', V: 'Vakarus (V)' };
    return makeChoiceTask({
      id: `g3:comp:${t.start}:${t.cw ? 'cw' : 'ccw'}:${t.deg}`,
      templateId: 'g3_compass',
      grade: 3,
      profile: 'lukas',
      subject: 'logic',
      category: 'logic_compass_seq_3',
      topicLabel: 'Kompasas ir kryptys',
      inputType: 'choice',
      prompt: `Stovi atsisukęs į ${names[t.start]}. Į kurią kryptį žiūrėsi pasisukęs ${t.deg}° ${t.cw ? 'pagal laikrodžio rodyklę (į dešinę)' : 'prieš laikrodžio rodyklę (į kairę)'}?`,
      visualSpec: { type: 'compass', startDir: t.start },
      correctStr: t.ans,
      wrongList: ['Šiaurė (Š)', 'Rytai (R)', 'Pietūs (P)', 'Vakarai (V)'].filter((x) => x !== t.ans),
      explanation: `Pagal laikrodžio rodyklę: Š → R → P → V. Atsakymas: ${t.ans}.`,
      rng
    });
  }

  if (rng() < 0.5) {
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
      category: 'logic_compass_seq_3',
      topicLabel: 'Skaičių seka (×2)',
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

  // Augančio žingsnio seka: +3, +5, +7, +9
  const a = randInt(2, 12, rng);
  const seq = [a, a + 3, a + 8, a + 15];
  const ans = a + 24;
  const { options, correctIndex } = buildNumericOptions(ans, [-4, -2, -1, 1, 2, 4], 5, String, rng);
  return {
    id: `g3:seqGrow:${a}`,
    templateId: 'g3_seq_grow',
    profile: 'lukas',
    grade: 3,
    domain: 'math',
    subject: 'logic',
    category: 'logic_compass_seq_3',
    topicLabel: 'Augančio žingsnio seka',
    inputType: 'number',
    prompt: `Atrask didėjantį žingsnį ir pratęsk seką:\n${seq.join(', ')}, ?`,
    visualSpec: null,
    options,
    correctIndex,
    correctValue: String(ans),
    acceptedValues: [String(ans)],
    explanation: `Žingsniai didėja po 2 (+3, +5, +7, +9): ${seq[3]} + 9 = ${ans}.`
  };
}

function genG3Lithuanian(rng, forcedType = null) {
  const roll = rng();
  const mode = forcedType || (roll < 0.55 ? 'letter' : roll < 0.78 ? 'pos' : 'synonym');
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

function genG3Science(rng, forcedMode = null) {
  const useTF = forcedMode === 'truefalse' || (forcedMode === null && rng() < 0.45);
  if (useTF) {
    const item = pick(G3_TRUEFALSE, rng);
    return buildTrueFalseTask({
      id: `g3:tf:${item.s.slice(0, 22)}`,
      templateId: 'g3_tf',
      grade: 3,
      profile: 'lukas',
      subject: item.sub,
      category: 'science_geo_3',
      topicLabel: item.sub === 'economics' ? 'Ekonomika (Tiesa/Melas)' : 'Gamta ir sauga',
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
      category: 'g4_big_num',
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
      category: 'g4_mul2d',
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
    category: 'g4_pct',
    topicLabel: 'Procentų įvadas',
    inputType: 'choice',
    prompt: `Kiek yra ${pct} % nuo skaičiaus ${whole}?`,
    visualSpec: { type: 'fraction', numerator: 1, denominator: pct === 50 ? 2 : 4, shape: 'circle' },
    options,
    correctIndex,
    correctValue: String(ans),
    acceptedValues: [String(ans)],
    explanation: `${pct} % reiškia ${pct === 50 ? 'pusę (: 2)' : 'ketvirtadalį (: 4)'}: ${whole} : ${pct === 50 ? 2 : 4} = ${ans}.`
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
    category: 'g4_compare',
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
  const { options, correctIndex } = buildNumericOptions(finalPrice, [-10, -4, -2, 2, 4, 10], 2, String, rng);
  return {
    id: `g4:eco:pct:${pct}:${price}`,
    templateId: 'g4_eco_pct',
    profile: 'lukas',
    grade: 4,
    domain: 'general',
    subject: 'economics',
    category: 'g4_eco',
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
    category: 'g4_lt',
    topicLabel: '4 kl. rašyba',
    maskedWord: w.masked,
    missingLetter: w.miss,
    distractors: w.dist,
    fullWord: w.full,
    explanation: w.exp,
    rng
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
      category: 'g4_science',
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
    category: 'g4_science',
    topicLabel: item.topic,
    inputType: 'choice',
    prompt: item.q,
    correctStr: item.ans,
    wrongList: item.wrong,
    explanation: item.e,
    rng
  });
}

function genG4Logic(rng) {
  const a = randInt(2, 9, rng);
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
    category: 'g4_logic',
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

// ==================== KLASIŲ KATEGORIJŲ KATALOGAS (EDU_CATALOG) ====================

export const EDU_CATALOG = Object.freeze({
  1: Object.freeze([
    {
      id: 'math_two_step_1',
      grade: 1,
      subject: 'math',
      domain: 'math',
      label: '2 veiksmų grandinės',
      desc: 'Sudėtis ir atimtis viename su perėjimu per 10 (pvz. 8 + 6 − 5).',
      kind: 'procedural',
      estimatedCount: 800,
      approxLabel: 'Procedūrinė ~800+ derinių',
      inputTypes: ['number'],
      weightStandard: 1.5,
      weightHard: 4.5,
      fn: (r, diff) => genG1TwoStepChain(r, diff)
    },
    {
      id: 'math_missing_1',
      grade: 1,
      subject: 'math',
      domain: 'math',
      label: 'Trūkstamas dėmuo / turinys',
      desc: 'Lygtys per dešimtį (7 + [?] = 15, [?] − 5 = 8).',
      kind: 'procedural',
      estimatedCount: 450,
      approxLabel: 'Procedūrinė ~450+ derinių',
      inputTypes: ['number'],
      weightStandard: 1.3,
      weightHard: 3.0,
      fn: (r, diff) => genG1MissingOperand(r, diff)
    },
    {
      id: 'math_compare_expr_1',
      grade: 1,
      subject: 'math',
      domain: 'math',
      label: 'Dviejų reiškinių nelygybės',
      desc: 'Dviejų veiksmų palyginimas (< = >), pvz. 8 + 5 [?] 17 − 4.',
      kind: 'procedural',
      estimatedCount: 600,
      approxLabel: 'Procedūrinė ~600+ derinių',
      inputTypes: ['compare'],
      weightStandard: 1.1,
      weightHard: 1.4,
      fn: (r, diff) => genG1CompareExpressions(r, diff)
    },
    {
      id: 'eco_two_step_1',
      grade: 1,
      subject: 'economics',
      domain: 'general',
      label: '2 veiksmų Mini ekonomika',
      desc: '2 prekių suma ir grąža iš 10/15/20 € banknoto (SVG).',
      kind: 'procedural',
      estimatedCount: 1200,
      approxLabel: 'Procedūrinė ~1 200+ derinių',
      inputTypes: ['number'],
      weightStandard: 1.1,
      weightHard: 3.2,
      fn: (r, diff) => genG1EcoTwoStep(r, diff)
    },
    {
      id: 'word_problem_1',
      grade: 1,
      subject: 'math',
      domain: 'math',
      label: '2 veiksmų tekstiniai uždaviniai',
      desc: 'Istorijos su paukščiais, vagonais, obuoliais ir lipdukais.',
      kind: 'procedural',
      estimatedCount: 1500,
      approxLabel: 'Procedūrinė ~1 500+ derinių',
      inputTypes: ['number'],
      weightStandard: 1.3,
      weightHard: 4.0,
      fn: (r, diff) => genG1WordProblem2Step(r, diff)
    },
    {
      id: 'math_tens_1',
      grade: 1,
      subject: 'math',
      domain: 'math',
      label: 'Dešimtys ir dviženkliai',
      desc: 'Dešimčių grandinės (30 + 40 − 20) ir dviženklė aritmetika.',
      kind: 'procedural',
      estimatedCount: 500,
      approxLabel: 'Procedūrinė ~500+ derinių',
      inputTypes: ['number', 'choice'],
      weightStandard: 1.0,
      weightHard: 1.0,
      fn: (r, diff) => genG1TensAnd2Digit(r, diff)
    },
    {
      id: 'clock_1',
      grade: 1,
      subject: 'math',
      domain: 'math',
      label: 'Laikrodis ir valandos',
      desc: 'Analoginis ciferblatas ir praėjęs laikas (+2..5 val., SVG).',
      kind: 'procedural',
      estimatedCount: 120,
      approxLabel: 'Procedūrinė ~120+ derinių',
      inputTypes: ['choice'],
      weightStandard: 0.9,
      weightHard: 0.7,
      fn: (r) => genG1Clock(r)
    },
    {
      id: 'scales_1',
      grade: 1,
      subject: 'math',
      domain: 'math',
      label: 'Svarstyklių pusiausvyra',
      desc: '2 svarsčių pusiausvyra (8 kg + 7 kg = 9 kg + ?, SVG).',
      kind: 'procedural',
      estimatedCount: 400,
      approxLabel: 'Procedūrinė ~400+ derinių',
      inputTypes: ['number'],
      weightStandard: 1.0,
      weightHard: 1.1,
      fn: (r, diff) => genG1Scale(r, diff)
    },
    {
      id: 'logic_seq_1',
      grade: 1,
      subject: 'logic',
      domain: 'math',
      label: 'Skaičių sekos ir dėsniai',
      desc: 'Sekos +2, +3, −2, −3, +5 ir kintančių žingsnių užduotys.',
      kind: 'procedural',
      estimatedCount: 350,
      approxLabel: 'Procedūrinė ~350+ derinių',
      inputTypes: ['number'],
      weightStandard: 1.0,
      weightHard: 1.0,
      fn: (r, diff) => genG1Sequence(r, diff)
    },
    {
      id: 'lt_lang_1',
      grade: 1,
      subject: 'lithuanian',
      domain: 'general',
      label: 'Lietuvių kalba ir skiemenys',
      desc: 'Trūkstamos raidės, tikslūs skiemenys (sau-lė), antonimai, skyryba.',
      kind: 'bank',
      estimatedCount: G1_WORDS_LETTER.length + G1_WORDS_SYLLABLES.length + G1_ANTONYMS.length + G1_PUNCTUATION.length,
      approxLabel: `Bankas: ${G1_WORDS_LETTER.length + G1_WORDS_SYLLABLES.length + G1_ANTONYMS.length + G1_PUNCTUATION.length} kl.`,
      inputTypes: ['letter', 'number', 'choice'],
      weightStandard: 0.95,
      weightHard: 0.65,
      fn: (r, _d, forcedType) => genG1Lithuanian(r, forcedType)
    },
    {
      id: 'nature_logic_1',
      grade: 1,
      subject: 'science',
      domain: 'general',
      label: 'Gamta, saugumas ir Tiesa/Melas',
      desc: 'Lietuvos gamta, saugus elgesys, „kas netinka“ ir Tiesa/Melas.',
      kind: 'bank',
      estimatedCount: G1_TRUEFALSE.length + G1_NATURE_CHOICE.length,
      approxLabel: `Bankas: ${G1_TRUEFALSE.length + G1_NATURE_CHOICE.length} kl.`,
      inputTypes: ['truefalse', 'choice'],
      weightStandard: 0.85,
      weightHard: 0.55,
      fn: (r, _d, forcedType) => genG1NatureLogic(r, forcedType)
    },
    {
      id: 'geometry_1',
      grade: 1,
      subject: 'math',
      domain: 'math',
      label: 'Geometrinės figūros',
      desc: 'Figūrų atpažinimas ir skaičiavimas (SVG).',
      kind: 'procedural',
      estimatedCount: 40,
      approxLabel: 'Procedūrinė ~40+ derinių',
      inputTypes: ['choice', 'number'],
      weightStandard: 0.65,
      weightHard: 0.3,
      fn: (r) => genG1Geometry(r)
    }
  ]),
  2: Object.freeze([
    {
      id: 'g2_add_sub',
      grade: 2,
      subject: 'math',
      domain: 'math',
      label: 'Veiksmai iki 100 (ir 2 veiksmų)',
      desc: 'Sudėtis, atimtis ir grandinės iki 100.',
      kind: 'procedural',
      estimatedCount: 2500,
      approxLabel: 'Procedūrinė ~2 500+ derinių',
      inputTypes: ['number'],
      weightStandard: 1.5,
      weightHard: 2.5,
      fn: (r, diff) => genG2AddSub100(r, diff)
    },
    {
      id: 'g2_mul',
      grade: 2,
      subject: 'math',
      domain: 'math',
      label: 'Pradinė daugyba (2–6)',
      desc: 'Daugybos lentelės pradmenys.',
      kind: 'procedural',
      estimatedCount: 35,
      approxLabel: 'Procedūrinė ~35 deriniai',
      inputTypes: ['number'],
      weightStandard: 1.2,
      weightHard: 1.6,
      fn: (r) => genG2MulSmall(r)
    },
    {
      id: 'g2_compare',
      grade: 2,
      subject: 'math',
      domain: 'math',
      label: 'Palyginimai iki 100',
      desc: 'Reiškinių palyginimas (< = >).',
      kind: 'procedural',
      estimatedCount: 900,
      approxLabel: 'Procedūrinė ~900+ derinių',
      inputTypes: ['compare'],
      weightStandard: 1.0,
      weightHard: 1.4,
      fn: (r) => genG2Compare(r)
    },
    {
      id: 'g2_clock',
      grade: 2,
      subject: 'math',
      domain: 'math',
      label: 'Laikrodis (ketvirčiai)',
      desc: 'Analoginis laikrodis kas 15 min. (SVG).',
      kind: 'procedural',
      estimatedCount: 48,
      approxLabel: 'Procedūrinė 48 deriniai',
      inputTypes: ['choice'],
      weightStandard: 0.9,
      weightHard: 1.0,
      fn: (r) => genG2Clock(r)
    },
    {
      id: 'g2_logic',
      grade: 2,
      subject: 'logic',
      domain: 'math',
      label: 'Sekos ir dėsniai',
      desc: 'Skaičių sekos kas 3, 4, 5, 6.',
      kind: 'procedural',
      estimatedCount: 100,
      approxLabel: 'Procedūrinė ~100+ derinių',
      inputTypes: ['number'],
      weightStandard: 1.0,
      weightHard: 1.3,
      fn: (r) => genG2Logic(r)
    },
    {
      id: 'g2_eco',
      grade: 2,
      subject: 'economics',
      domain: 'general',
      label: '2 veiksmų ekonomika',
      desc: '2 prekių suma ir grąža iš 20 / 50 € (SVG).',
      kind: 'procedural',
      estimatedCount: 400,
      approxLabel: 'Procedūrinė ~400+ derinių',
      inputTypes: ['number'],
      weightStandard: 1.0,
      weightHard: 1.3,
      fn: (r) => genG2Economics(r)
    },
    {
      id: 'g2_lt',
      grade: 2,
      subject: 'lithuanian',
      domain: 'general',
      label: '2 kl. rašyba',
      desc: 'Dvibalsiai ie ir ilgųjų balsių rašyba.',
      kind: 'bank',
      estimatedCount: G2_WORDS_LETTER.length,
      approxLabel: `Bankas: ${G2_WORDS_LETTER.length} kl.`,
      inputTypes: ['letter'],
      weightStandard: 0.9,
      weightHard: 0.8,
      fn: (r) => genG2Lithuanian(r)
    },
    {
      id: 'g2_science',
      grade: 2,
      subject: 'science',
      domain: 'general',
      label: 'Gamta ir žinios',
      desc: 'Tiesa / Melas apie gamtą ir matavimus.',
      kind: 'bank',
      estimatedCount: 4,
      approxLabel: 'Bankas: 4 kl.',
      inputTypes: ['truefalse'],
      weightStandard: 0.7,
      weightHard: 0.6,
      fn: (r) => genG2ScienceTF(r)
    }
  ]),
  3: Object.freeze([
    {
      id: 'math_order_3',
      grade: 3,
      subject: 'math',
      domain: 'math',
      label: 'Veiksmų tvarka (2–3 veiksmai)',
      desc: 'Daugyba/dalyba prieš +/- ir skliaustai (pvz. 7 × 6 − 14).',
      kind: 'procedural',
      estimatedCount: 2000,
      approxLabel: 'Procedūrinė ~2 000+ derinių',
      inputTypes: ['number'],
      weightStandard: 1.5,
      weightHard: 4.5,
      fn: (r, diff) => genG3OrderOfOps(r, diff)
    },
    {
      id: 'math_missing_3',
      grade: 3,
      subject: 'math',
      domain: 'math',
      label: 'Trūkstamas dauginamasis / lygtys',
      desc: 'Lygtys [?] × 7 = 56, 72 : [?] = 9 ir 4 × [?] + 5 = 33.',
      kind: 'procedural',
      estimatedCount: 900,
      approxLabel: 'Procedūrinė ~900+ derinių',
      inputTypes: ['number'],
      weightStandard: 1.3,
      weightHard: 3.8,
      fn: (r, diff) => genG3MissingEq(r, diff)
    },
    {
      id: 'math_3digit_3',
      grade: 3,
      subject: 'math',
      domain: 'math',
      label: 'Triženkliai su perėjimu',
      desc: 'Sudėtis ir atimtis iki 1000 su perėjimu per dešimtį/šimtį.',
      kind: 'procedural',
      estimatedCount: 5000,
      approxLabel: 'Procedūrinė ~5 000+ derinių',
      inputTypes: ['number'],
      weightStandard: 1.2,
      weightHard: 1.6,
      fn: (r, diff) => genG3AddSub3Digit(r, diff)
    },
    {
      id: 'time_elapsed_3',
      grade: 3,
      subject: 'math',
      domain: 'math',
      label: 'Laiko skaičiavimas (SVG)',
      desc: 'Trukmė per valandą (14:35 + 45 min.) ir 24 val. laikrodis kas 5 min.',
      kind: 'procedural',
      estimatedCount: 600,
      approxLabel: 'Procedūrinė ~600+ derinių',
      inputTypes: ['choice'],
      weightStandard: 1.1,
      weightHard: 1.1,
      fn: (r) => genG3TimeElapsed(r)
    },
    {
      id: 'geo_area_perim_3',
      grade: 3,
      subject: 'math',
      domain: 'math',
      label: 'Perimetras ir plotas (SVG)',
      desc: 'Stačiakampio P, S ir trūkstamos kraštinės skaičiavimas.',
      kind: 'procedural',
      estimatedCount: 300,
      approxLabel: 'Procedūrinė ~300+ derinių',
      inputTypes: ['choice', 'number'],
      weightStandard: 1.1,
      weightHard: 1.3,
      fn: (r, diff) => genG3GeoAreaPerim(r, diff)
    },
    {
      id: 'word_eco_3',
      grade: 3,
      subject: 'economics',
      domain: 'general',
      label: '2 veiksmų ekonomika ir uždaviniai',
      desc: '3 bilietai po 6 € + spragėsiai + grąža, vieneto kaina (SVG), taupymas.',
      kind: 'procedural',
      estimatedCount: 2000,
      approxLabel: 'Procedūrinė ~2 000+ derinių',
      inputTypes: ['number', 'choice'],
      weightStandard: 1.3,
      weightHard: 3.6,
      fn: (r, diff) => genG3WordEco2Step(r, diff)
    },
    {
      id: 'math_div_rem_3',
      grade: 3,
      subject: 'math',
      domain: 'math',
      label: 'Dalyba su liekana ir palyginimai',
      desc: 'Liekana (53 : 7) ir reiškinių palyginimai (< = >).',
      kind: 'procedural',
      estimatedCount: 500,
      approxLabel: 'Procedūrinė ~500+ derinių',
      inputTypes: ['number', 'compare'],
      weightStandard: 1.0,
      weightHard: 1.1,
      fn: (r) => genG3DivRemAndCompare(r)
    },
    {
      id: 'math_units_3',
      grade: 3,
      subject: 'math',
      domain: 'math',
      label: 'Matavimo vienetai',
      desc: 'Kilometrai į metrus, metrai į cm, valandos į minutes.',
      kind: 'procedural',
      estimatedCount: 400,
      approxLabel: 'Procedūrinė ~400+ derinių',
      inputTypes: ['number'],
      weightStandard: 0.9,
      weightHard: 0.9,
      fn: (r) => genG3Units(r)
    },
    {
      id: 'math_frac_chart_3',
      grade: 3,
      subject: 'math',
      domain: 'math',
      label: 'Trupmenos ir diagramos (SVG)',
      desc: 'Picos trupmenos ir stulpelinės diagramos analizė.',
      kind: 'procedural',
      estimatedCount: 350,
      approxLabel: 'Procedūrinė ~350+ derinių',
      inputTypes: ['choice', 'number'],
      weightStandard: 0.9,
      weightHard: 0.9,
      fn: (r) => genG3FracAndChart(r)
    },
    {
      id: 'logic_compass_seq_3',
      grade: 3,
      subject: 'logic',
      domain: 'math',
      label: 'Kompasas ir augančios sekos',
      desc: 'Kryptys (Š, R, P, V) ir dvigubėjančios / augančio žingsnio sekos.',
      kind: 'procedural',
      estimatedCount: 250,
      approxLabel: 'Procedūrinė ~250+ derinių',
      inputTypes: ['choice', 'number'],
      weightStandard: 0.9,
      weightHard: 0.9,
      fn: (r) => genG3LogicCompass(r)
    },
    {
      id: 'lt_lang_3',
      grade: 3,
      subject: 'lithuanian',
      domain: 'general',
      label: 'Lietuvių k.: nosinės, kalbos dalys',
      desc: '28+ nosinių/ilgųjų žodžiai, kalbos dalys ir sinonimai.',
      kind: 'bank',
      estimatedCount: G3_WORDS_LETTER.length + G3_PARTS_OF_SPEECH.length + G3_SYNONYMS.length,
      approxLabel: `Bankas: ${G3_WORDS_LETTER.length + G3_PARTS_OF_SPEECH.length + G3_SYNONYMS.length} kl.`,
      inputTypes: ['letter', 'choice'],
      weightStandard: 0.95,
      weightHard: 0.65,
      fn: (r, _d, forcedType) => genG3Lithuanian(r, forcedType)
    },
    {
      id: 'science_geo_3',
      grade: 3,
      subject: 'science',
      domain: 'general',
      label: 'Gamta, Lietuva ir sauga',
      desc: 'Saulės sistema, Lietuvos upės/ežerai, elektra, Tiesa/Melas.',
      kind: 'bank',
      estimatedCount: G3_SCIENCE_CHOICE.length + G3_TRUEFALSE.length,
      approxLabel: `Bankas: ${G3_SCIENCE_CHOICE.length + G3_TRUEFALSE.length} kl.`,
      inputTypes: ['choice', 'truefalse'],
      weightStandard: 0.85,
      weightHard: 0.55,
      fn: (r, _d, forcedType) => genG3Science(r, forcedType)
    }
  ]),
  4: Object.freeze([
    {
      id: 'g4_big_num',
      grade: 4,
      subject: 'math',
      domain: 'math',
      label: 'Skaičiai iki 10 000 ir %',
      desc: 'Keturiženklių sudėtis, dviženklė daugyba, 25%/50%.',
      kind: 'procedural',
      estimatedCount: 5000,
      approxLabel: 'Procedūrinė ~5 000+ derinių',
      inputTypes: ['number', 'choice'],
      weightStandard: 1.5,
      weightHard: 2.3,
      fn: (r) => genG4BigNumbersAndMul(r)
    },
    {
      id: 'g4_compare',
      grade: 4,
      subject: 'math',
      domain: 'math',
      label: 'Reiškinių palyginimas',
      desc: 'Dviženklių sandaugų palyginimas (< = >).',
      kind: 'procedural',
      estimatedCount: 300,
      approxLabel: 'Procedūrinė ~300+ derinių',
      inputTypes: ['compare'],
      weightStandard: 1.1,
      weightHard: 1.5,
      fn: (r) => genG4Compare(r)
    },
    {
      id: 'g4_chart_area',
      grade: 4,
      subject: 'math',
      domain: 'math',
      label: 'Diagramos, plotas ir trupmenos',
      desc: 'Stačiakampio plotas/perimetras ir stulpelinės diagramos (SVG).',
      kind: 'procedural',
      estimatedCount: 400,
      approxLabel: 'Procedūrinė ~400+ derinių',
      inputTypes: ['number', 'choice'],
      weightStandard: 1.0,
      weightHard: 1.3,
      fn: (r) => genG3FracAndChart(r)
    },
    {
      id: 'g4_logic',
      grade: 4,
      subject: 'logic',
      domain: 'math',
      label: 'Sudėtingesnės sekos',
      desc: 'Sekos su didėjančiais žingsniais (+2, +4, +6, +8).',
      kind: 'procedural',
      estimatedCount: 60,
      approxLabel: 'Procedūrinė ~60+ derinių',
      inputTypes: ['number'],
      weightStandard: 1.0,
      weightHard: 1.4,
      fn: (r) => genG4Logic(r)
    },
    {
      id: 'g4_eco',
      grade: 4,
      subject: 'economics',
      domain: 'general',
      label: 'Procentinės nuolaidos',
      desc: 'Kainos apskaičiavimas po 25 % ar 50 % nuolaidos.',
      kind: 'procedural',
      estimatedCount: 150,
      approxLabel: 'Procedūrinė ~150+ derinių',
      inputTypes: ['number'],
      weightStandard: 1.1,
      weightHard: 1.4,
      fn: (r) => genG4Economics(r)
    },
    {
      id: 'g4_lt',
      grade: 4,
      subject: 'lithuanian',
      domain: 'general',
      label: '4 kl. rašyba',
      desc: 'Nosinės ir šaknies taisyklės (ąžuolą, sąmonė, išgręžti).',
      kind: 'bank',
      estimatedCount: G4_SPELLING.length,
      approxLabel: `Bankas: ${G4_SPELLING.length} kl.`,
      inputTypes: ['letter'],
      weightStandard: 0.9,
      weightHard: 0.8,
      fn: (r) => genG4Lithuanian(r)
    },
    {
      id: 'g4_science',
      grade: 4,
      subject: 'science',
      domain: 'general',
      label: 'Mokslas, gamta ir Europa',
      desc: 'Atsinaujinanti energija, garsas ir šviesa, organai, vandenynai.',
      kind: 'bank',
      estimatedCount: 7,
      approxLabel: 'Bankas: 7 kl.',
      inputTypes: ['choice', 'truefalse'],
      weightStandard: 0.85,
      weightHard: 0.75,
      fn: (r) => genG4ScienceTF(r)
    }
  ])
});

// Atgalinio suderinamumo CATEGORIES eksportas
export const CATEGORIES = Object.freeze({
  linas: Object.freeze(
    EDU_CATALOG[1].map((c) => ({
      id: c.id,
      domain: c.domain,
      subject: c.subject,
      topicLabel: c.label
    }))
  ),
  lukas: Object.freeze(
    EDU_CATALOG[3].map((c) => ({
      id: c.id,
      domain: c.domain,
      subject: c.subject,
      topicLabel: c.label
    }))
  )
});

export function getCategories(profileOrGrade) {
  const grade = resolveGrade(profileOrGrade);
  const list = EDU_CATALOG[grade] || EDU_CATALOG[1];
  return list.map((c) => ({
    id: c.id,
    domain: c.domain,
    subject: c.subject,
    topicLabel: c.label
  }));
}

export function getCategorySummary(gradeOrProfile = 1, profileForConfig = null) {
  const grade = resolveGrade(gradeOrProfile);
  const profile =
    profileForConfig !== null
      ? normalizeProfileId(profileForConfig)
      : typeof gradeOrProfile === 'string' && !/^[1-4]$/.test(gradeOrProfile.trim())
        ? normalizeProfileId(gradeOrProfile)
        : grade <= 2
          ? 'linas'
          : 'lukas';
  const cfg = getEduConfig(profile);
  const disabledSet = new Set(cfg.disabledCategories || []);
  const list = EDU_CATALOG[grade] || EDU_CATALOG[1];

  return list.map((cat) => {
    let samplePrompt = '';
    try {
      const sample = cat.fn(() => 0.37, cfg.difficulty, null);
      samplePrompt = sample?.prompt || '';
    } catch (e) {
      samplePrompt = '';
    }
    return {
      id: cat.id,
      grade,
      subject: cat.subject,
      domain: cat.domain,
      label: cat.label,
      desc: cat.desc,
      kind: cat.kind,
      estimatedCount: cat.estimatedCount,
      approxLabel: cat.approxLabel,
      inputTypes: [...cat.inputTypes],
      enabled: !disabledSet.has(cat.id),
      samplePrompt
    };
  });
}

// Legacy kategorijų susiejimas su naujais kategorijų ID / dalykais (100% atgalinis suderinamumas)
const LEGACY_CATEGORY_MAP = {
  clock: { categoryIds: ['clock_1', 'g2_clock'] },
  clock_time: { categoryIds: ['time_elapsed_3'] },
  money: { categoryIds: ['eco_two_step_1', 'g2_eco'] },
  word_problem_2step: { categoryIds: ['word_eco_3', 'g4_eco'] },
  inequality: { subject: 'math', inputType: 'compare' },
  missing: { categoryIds: ['math_two_step_1', 'math_missing_1', 'g2_add_sub', 'g2_mul'] },
  sequence: { categoryIds: ['logic_seq_1', 'g2_logic'] },
  sequences_equations: { categoryIds: ['logic_compass_seq_3', 'math_missing_3', 'g4_logic'] },
  compass: { categoryIds: ['logic_compass_seq_3'] },
  geometry: { categoryIds: ['geometry_1'] },
  perimeter_area: { categoryIds: ['geo_area_perim_3'] },
  fractions: { categoryIds: ['math_frac_chart_3', 'g4_chart_area'] },
  double_half_scale: { categoryIds: ['scales_1', 'math_tens_1'] },
  word_problem: { categoryIds: ['word_problem_1'] },
  calendar: { categoryIds: ['clock_1'] },
  units: { categoryIds: ['math_units_3'] },
  order_of_ops: { categoryIds: ['math_order_3', 'math_3digit_3', 'g4_big_num'] },
  division_remainder: { categoryIds: ['math_div_rem_3', 'g4_mul2d'] },
  verbal_logic: { categoryIds: ['lt_lang_1', 'g2_lt'] },
  music_english: { categoryIds: ['lt_lang_1'] },
  deduction_analogies: { categoryIds: ['lt_lang_3', 'g4_lt'] },
  music_english_3: { categoryIds: ['lt_lang_3'] },
  nature: { categoryIds: ['nature_logic_1', 'g2_science'] },
  safety: { categoryIds: ['nature_logic_1'] },
  geography_nature: { categoryIds: ['science_geo_3', 'g4_science'] },
  digital_safety: { categoryIds: ['science_geo_3', 'g4_science'] }
};

// ==================== VALIDACIJA IR ATRANKOS VARIKLIS ====================

const RUNTIME_TYPE_STREAK = {
  1: { types: [], subjects: [], lastCategory: null },
  2: { types: [], subjects: [], lastCategory: null },
  3: { types: [], subjects: [], lastCategory: null },
  4: { types: [], subjects: [], lastCategory: null }
};

export function resetTaskHistory() {
  for (const g of GRADES) {
    RUNTIME_TYPE_STREAK[g] = { types: [], subjects: [], lastCategory: null };
  }
  clearEduHistory(null);
}

function recordRuntimeStreak(grade, task) {
  const st = RUNTIME_TYPE_STREAK[grade];
  if (!st || !task) return;
  st.types.push(task.inputType);
  if (st.types.length > 2) st.types.shift();
  st.subjects.push(task.subject);
  if (st.subjects.length > 2) st.subjects.shift();
  st.lastCategory = task.category;
}

function validateGeneratedTask(task, grade = 1) {
  if (!task || typeof task !== 'object') return false;
  if (!task.id || !task.prompt || !task.explanation) return false;
  if (!Array.isArray(task.options) || task.options.length < 2) return false;
  if (
    typeof task.correctIndex !== 'number' ||
    task.correctIndex < 0 ||
    task.correctIndex >= task.options.length
  ) {
    return false;
  }
  const uniqueOpts = new Set(task.options.map((x) => String(x)));
  if (uniqueOpts.size !== task.options.length) return false;
  const checkStr = [
    task.id,
    task.prompt,
    task.explanation,
    task.topicLabel,
    task.correctValue,
    ...task.options
  ].join(' | ');
  if (/\bNaN\b|\bundefined\b|\bnull\b/i.test(checkStr)) return false;
  if (/sa-u-lė|true_false/i.test(checkStr)) return false;
  if (grade === 1 && task.inputType === 'number') {
    const val = Number(task.correctValue);
    if (!Number.isFinite(val) || val < 0) return false;
  }
  return true;
}

function getForcedTypeForCategory(cat, forcedInputType) {
  if (!forcedInputType) return null;
  if (cat.id === 'lt_lang_1') {
    if (forcedInputType === 'letter') return 'letter';
    if (forcedInputType === 'number') return 'syllables';
    if (forcedInputType === 'choice') return 'antonym';
  }
  if (cat.id === 'nature_logic_1' || cat.id === 'science_geo_3') {
    if (forcedInputType === 'truefalse') return 'truefalse';
    if (forcedInputType === 'choice') return 'choice';
  }
  if (cat.id === 'lt_lang_3') {
    if (forcedInputType === 'letter') return 'letter';
    if (forcedInputType === 'choice') return 'pos';
  }
  return null;
}

function pickWeightedCategory(pool, difficulty, rng) {
  if (!pool.length) return null;
  const weights = pool.map((c) => {
    const base = difficulty === 'hard' ? c.weightHard ?? 1 : c.weightStandard ?? 1;
    return Math.max(0.05, Number(base) || 1);
  });
  const total = weights.reduce((s, w) => s + w, 0);
  let roll = rng() * total;
  for (let i = 0; i < pool.length; i += 1) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

function filterCatalogForOptions(catalog, cfg, options = {}) {
  const ignoreConfig = Boolean(options.ignoreConfig);
  const disabledSet = ignoreConfig ? new Set() : new Set(cfg.disabledCategories || []);

  // Tiesioginis kategorijos filtras (pvz., iš /admin/ kategorijų filtro)
  if (options.category) {
    const direct = catalog.filter((c) => c.id === options.category);
    if (direct.length) return direct;
    const legacy = LEGACY_CATEGORY_MAP[options.category];
    if (legacy?.categoryIds) {
      const matched = catalog.filter((c) => legacy.categoryIds.includes(c.id));
      if (matched.length) return matched;
    }
  }

  let pool = catalog.filter((c) => !disabledSet.has(c.id));
  if (!pool.length) pool = [...catalog];

  const legacyRule = options.category ? LEGACY_CATEGORY_MAP[options.category] : null;
  const forcedSubject = options.subject || legacyRule?.subject || null;
  const forcedInputType = options.inputType || legacyRule?.inputType || null;
  const forcedDomain = options.domain === 'math' || options.domain === 'general' ? options.domain : null;

  if (forcedSubject) {
    const subPool = pool.filter((c) => c.subject === forcedSubject);
    if (subPool.length) pool = subPool;
  } else if (forcedDomain) {
    const domPool = pool.filter((c) => c.domain === forcedDomain);
    if (domPool.length) pool = domPool;
  }

  if (forcedInputType) {
    const typePool = pool.filter((c) => c.inputTypes.includes(forcedInputType));
    if (typePool.length) pool = typePool;
  }

  return pool;
}

function generateCandidateFromCategory(cat, profile, grade, difficulty, forcedInputType, rng) {
  const forcedType = getForcedTypeForCategory(cat, forcedInputType);
  const rawTask = cat.fn(rng, difficulty, forcedType);
  if (!rawTask) return null;
  const task = {
    ...rawTask,
    profile,
    grade,
    category: rawTask.category || cat.id,
    domain: rawTask.domain || cat.domain || SUBJECTS[rawTask.subject]?.domain || 'math',
    correctValue: rawTask.correctValue ?? String(rawTask.options[rawTask.correctIndex]),
    acceptedValues:
      Array.isArray(rawTask.acceptedValues) && rawTask.acceptedValues.length
        ? rawTask.acceptedValues
        : buildAcceptedValues(rawTask.options[rawTask.correctIndex])
  };
  if (forcedInputType && task.inputType !== forcedInputType) {
    return null;
  }
  if (!validateGeneratedTask(task, grade)) return null;
  return task;
}

/**
 * Sugeneruoja rinkinį iš `count` uždavinių:
 * - Jokio kategorijos dubliavimosi tame pačiame rinkinyje (kai įjungtų kategorijų >= count)
 * - Praleidžia paskutinių 120 užduotų klausimų parašus (`bosas_edu_history_v1`)
 * - Gerbia `/admin/` profilio sunkumą (`standard`/`hard`) ir išjungtas kategorijas (`bosas_edu_config_v1`)
 */
export function generateQuestionSet(profileOrGrade = 'linas', count = 10, options = {}) {
  const grade = resolveGrade(profileOrGrade);
  const profile = normalizeProfileId(profileOrGrade);
  const rng = typeof options.rng === 'function' ? options.rng : Math.random;
  const cfg = getEduConfig(profile);
  const difficulty =
    options.difficulty === 'hard' || options.difficulty === 'standard'
      ? options.difficulty
      : cfg.difficulty;
  const shouldRecord = options.recordHistory !== false;

  const catalog = EDU_CATALOG[grade] || EDU_CATALOG[1];
  const basePool = filterCatalogForOptions(catalog, cfg, options);
  const historyList = options.ignoreHistory ? [] : readEduHistory(profile);
  const historySigSet = new Set(historyList);
  const recentIds = new Set(
    Array.isArray(options.recentIds)
      ? options.recentIds
      : options.recentIds instanceof Set
        ? [...options.recentIds]
        : []
  );

  const usedSetSigs = new Set();
  const usedSetCats = new Set();
  const tasks = [];
  const legacyRule = options.category ? LEGACY_CATEGORY_MAP[options.category] : null;
  const forcedInputType = options.inputType || legacyRule?.inputType || null;
  const targetCount = Math.max(1, Math.floor(Number(count) || 10));

  for (let idx = 0; idx < targetCount; idx += 1) {
    // 1. Pirmiausia imame dar nenaudotas šiame rinkinyje kategorijas!
    let availableCats = basePool.filter((c) => !usedSetCats.has(c.id));
    if (availableCats.length === 0) {
      usedSetCats.clear();
      availableCats = [...basePool];
    }

    // Venkime >2 to paties formato iš eilės (jei yra pasirinkimas)
    const prev2 = tasks.slice(-2);
    const blockedType =
      !forcedInputType && prev2.length === 2 && prev2[0].inputType === prev2[1].inputType
        ? prev2[1].inputType
        : null;
    const blockedSub =
      !options.subject && prev2.length === 2 && prev2[0].subject === prev2[1].subject
        ? prev2[1].subject
        : null;

    let candidatePool = availableCats.filter(
      (c) =>
        (!blockedSub || c.subject !== blockedSub) &&
        (!blockedType || c.inputTypes.some((t) => t !== blockedType))
    );
    if (candidatePool.length === 0) {
      candidatePool = availableCats;
    }

    let chosenTask = null;
    let fallbackTask = null;
    let sameSetNonDupFallback = null;

    // Bandome parinkti unikalų klausimą, kuris nėra nei šiame rinkinyje, nei paskutiniuose 120
    const tryOrder = [];
    const poolCopy = [...candidatePool];
    while (poolCopy.length > 0) {
      const c = pickWeightedCategory(poolCopy, difficulty, rng);
      tryOrder.push(c);
      poolCopy.splice(poolCopy.indexOf(c), 1);
    }

    for (const cat of tryOrder) {
      const maxAttempts = cat.kind === 'bank' ? 28 : 16;
      for (let att = 0; att < maxAttempts; att += 1) {
        const cand = generateCandidateFromCategory(cat, profile, grade, difficulty, forcedInputType, rng);
        if (!cand) continue;
        const sig = getTaskSignature(cand);
        if (!fallbackTask) fallbackTask = cand;
        if (!usedSetSigs.has(sig) && !sameSetNonDupFallback) {
          sameSetNonDupFallback = cand;
        }
        if (usedSetSigs.has(sig) || recentIds.has(cand.id)) continue;
        if (historySigSet.has(sig)) continue;
        if (blockedType && cand.inputType === blockedType && att < maxAttempts - 3) continue;
        chosenTask = cand;
        break;
      }
      if (chosenTask) break;
    }

    const finalTask = chosenTask || sameSetNonDupFallback || fallbackTask;
    if (!finalTask) continue;

    const finalSig = getTaskSignature(finalTask);
    usedSetSigs.add(finalSig);
    usedSetCats.add(finalTask.category);
    recentIds.add(finalTask.id);
    if (shouldRecord) {
      recordEduHistory(profile, finalSig);
      historySigSet.add(finalSig);
    }
    recordRuntimeStreak(grade, finalTask);
    tasks.push(finalTask);
  }

  return tasks;
}

export function generateTask(profileOrGrade = 'linas', options = {}) {
  const grade = resolveGrade(profileOrGrade);
  const profile = normalizeProfileId(profileOrGrade);
  const rng = typeof options.rng === 'function' ? options.rng : Math.random;
  const cfg = getEduConfig(profile);
  const difficulty =
    options.difficulty === 'hard' || options.difficulty === 'standard'
      ? options.difficulty
      : cfg.difficulty;
  const shouldRecord = options.recordHistory !== false;

  const catalog = EDU_CATALOG[grade] || EDU_CATALOG[1];
  let pool = filterCatalogForOptions(catalog, cfg, options);

  const excludeSet = new Set(
    Array.isArray(options.excludeCategories) ? options.excludeCategories : []
  );
  if (excludeSet.size > 0 && !options.category) {
    const filtered = pool.filter((c) => !excludeSet.has(c.id));
    if (filtered.length > 0) pool = filtered;
  }

  const st = RUNTIME_TYPE_STREAK[grade] || { types: [], subjects: [], lastCategory: null };
  const legacyRule = options.category ? LEGACY_CATEGORY_MAP[options.category] : null;
  const forcedInputType = options.inputType || legacyRule?.inputType || null;
  const blockedType =
    difficulty !== 'hard' && !forcedInputType && st.types.length >= 2 && st.types[0] === st.types[1]
      ? st.types[1]
      : null;
  const blockedSubject =
    difficulty !== 'hard' && !options.subject && st.subjects.length >= 2 && st.subjects[0] === st.subjects[1]
      ? st.subjects[1]
      : null;

  const historyList = options.ignoreHistory ? [] : readEduHistory(profile);
  const historySigSet = new Set(historyList);
  const recentIds = new Set(
    Array.isArray(options.recentIds)
      ? options.recentIds
      : options.recentIds instanceof Set
        ? [...options.recentIds]
        : []
  );

  let fallback = null;
  for (let attempt = 0; attempt < 42; attempt += 1) {
    let subPool = pool;
    if (attempt < 24 && pool.length > 1) {
      const noRepeatPool = pool.filter(
        (c) =>
          c.id !== st.lastCategory &&
          (!blockedSubject || c.subject !== blockedSubject) &&
          (!blockedType || c.inputTypes.some((t) => t !== blockedType))
      );
      if (noRepeatPool.length > 0) subPool = noRepeatPool;
    }

    const chosenCat = pickWeightedCategory(subPool, difficulty, rng);
    if (!chosenCat) break;
    const cand = generateCandidateFromCategory(chosenCat, profile, grade, difficulty, forcedInputType, rng);
    if (!cand) continue;
    if (!fallback) fallback = cand;

    const sig = getTaskSignature(cand);
    if (attempt < 26 && ((blockedType && cand.inputType === blockedType) || (blockedSubject && cand.subject === blockedSubject))) {
      continue;
    }
    if (!historySigSet.has(sig) && !recentIds.has(cand.id)) {
      if (shouldRecord) recordEduHistory(profile, sig);
      recordRuntimeStreak(grade, cand);
      return cand;
    }
  }

  if (fallback) {
    if (shouldRecord) recordEduHistory(profile, getTaskSignature(fallback));
    recordRuntimeStreak(grade, fallback);
    return fallback;
  }

  const emergency = grade >= 3 ? genG3OrderOfOps(rng, difficulty) : genG1TwoStepChain(rng, difficulty);
  if (shouldRecord) recordEduHistory(profile, getTaskSignature(emergency));
  recordRuntimeStreak(grade, emergency);
  return emergency;
}

export function generateTaskBatch(profileOrGrade = 'linas', count = 10, options = {}) {
  return generateQuestionSet(profileOrGrade, count, options);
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
    const fills = { 5: '#334155', 10: '#7f1d1d', 15: '#312e81', 20: '#1e3a8a', 50: '#78350f', 100: '#14532d' };
    const strokes = { 5: '#94a3b8', 10: '#fb7185', 15: '#a78bfa', 20: '#60a5fa', 50: '#fbbf24', 100: '#4ade80' };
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
  if (spec.mode === 'two_step_change' && Array.isArray(spec.items)) {
    const [a, b] = spec.items;
    return `<svg viewBox="0 0 360 128" width="360" height="128" role="img" aria-label="2 veiksmų grąžos uždavinys" style="max-width:100%;height:auto;display:block;margin:0 auto;">
      ${SVG_CARD_BG}
      <rect x="4" y="4" width="352" height="120" rx="14" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
      ${renderCoinOrNote(spec.paid, 14, 42)}
      <text x="104" y="69" text-anchor="middle" font-size="22" font-weight="900" fill="#fb7185" font-family="Outfit, sans-serif">−</text>
      <rect x="118" y="22" width="90" height="84" rx="10" fill="#451a03" stroke="#fbbf24" stroke-width="2"/>
      <text x="163" y="48" text-anchor="middle" font-size="12" font-weight="700" fill="#fde68a" font-family="Outfit, sans-serif">${escapeXml(a.label)}</text>
      <text x="163" y="82" text-anchor="middle" font-size="20" font-weight="900" fill="#ffffff" font-family="Outfit, sans-serif">${a.price} €</text>
      <text x="220" y="69" text-anchor="middle" font-size="20" font-weight="900" fill="#38bdf8" font-family="Outfit, sans-serif">+</text>
      <rect x="232" y="22" width="90" height="84" rx="10" fill="#064e3b" stroke="#34d399" stroke-width="2"/>
      <text x="277" y="48" text-anchor="middle" font-size="12" font-weight="700" fill="#a7f3d0" font-family="Outfit, sans-serif">${escapeXml(b.label)}</text>
      <text x="277" y="82" text-anchor="middle" font-size="20" font-weight="900" fill="#ffffff" font-family="Outfit, sans-serif">${b.price} €</text>
      <text x="339" y="69" text-anchor="middle" font-size="19" font-weight="900" fill="#fde047" font-family="Outfit, sans-serif">=?</text>
    </svg>`;
  }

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
  const stepTick = max > 20 ? 5 : 2;

  let ticks = '';
  for (let v = min; v <= max; v += stepTick) {
    const x = xAt(v).toFixed(1);
    const isMajor = v === min || v === 10 || v === 20 || v === max || v === start;
    ticks += `<line x1="${x}" y1="${isMajor ? 44 : 48}" x2="${x}" y2="${isMajor ? 60 : 57}" stroke="${v === 10 ? '#fbbf24' : '#94a3b8'}" stroke-width="${isMajor ? 2.2 : 1.3}"/>`;
    if (v % 5 === 0 || v === min || v === max) {
      ticks += `<text x="${x}" y="76" text-anchor="middle" font-size="11" font-weight="700" fill="${v === 10 ? '#fde047' : '#cbd5e1'}" font-family="Outfit, sans-serif">${v}</text>`;
    }
  }
  const sx = xAt(Math.min(max, Math.max(min, start))).toFixed(1);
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
    const step = 48;
    const startX = centerX - ((items.length - 1) * step + 44) / 2;
    return items
      .map((val, idx) => {
        const isUnknown = val === '?';
        const x = startX + idx * step;
        const fill = isUnknown ? '#f59e0b' : '#0284c7';
        const stroke = isUnknown ? '#fde047' : '#7dd3fc';
        return `<rect x="${x}" y="42" width="44" height="36" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
          <text x="${x + 22}" y="65" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff" font-family="Outfit, sans-serif">${isUnknown ? '?' : `${val}${unit}`}</text>`;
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
    <rect x="30" y="78" width="112" height="10" rx="5" fill="#94a3b8"/>
    <rect x="178" y="78" width="112" height="10" rx="5" fill="#94a3b8"/>
    ${drawBlocks(left, 86)}
    ${drawBlocks(right, 234)}
  </svg>`;
}

function renderRectangleSVG(spec) {
  const unit = spec.unit || 'cm';
  const topLabel = `${spec.widthVal} ${unit}`;
  const sideLabel = spec.ask === 'missing_side' ? '?' : `${spec.heightVal} ${unit}`;
  const centerBadge = spec.ask === 'area' ? 'S = ?' : spec.ask === 'missing_side' ? 'b = ?' : 'P = ?';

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
  HISTORY_STORAGE_KEY,
  CONFIG_STORAGE_KEY,
  MAX_HISTORY_SIZE,
  PROFILES,
  CATEGORIES,
  EDU_CATALOG,
  SUBJECTS,
  INPUT_TYPES,
  INPUT_TYPE_LABELS,
  GRADES,
  normalizeProfile,
  resolveGrade,
  getCategories,
  getCategorySummary,
  getTaskSignature,
  readEduHistory,
  getEduHistoryCount,
  recordEduHistory,
  clearEduHistory,
  getEduConfig,
  setEduConfig,
  setProfileDifficulty,
  toggleCategoryDisabled,
  resetEduConfig,
  generateTask,
  generateQuestionSet,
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
