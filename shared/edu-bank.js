// ==================== BENDRAS UŽDAVINIŲ BANKAS V3 (BOSAS.EU, 1–4 KLASĖS) ====================
// Modulinė architektūra: 1 kl. (`edu-g1.js`, 25 kat.), 3 kl. (`edu-g3.js`, 25 kat.), 2 ir 4 kl. šiame faile.
// 120 klausimų profilio atmintis (`bosas_edu_history_v1`), nulinis kategorijų dubliavimasis rinkinyje,
// /admin/ konfigūracija (`bosas_edu_config_v1`), ir 16 aukšto kontrasto SVG vizualizatorių.

import {
  getGrade,
  normalizeProfileId,
  DEFAULT_PROFILE_GRADES
} from './profile-config.js?v=20261209d';
import { createGrade1Catalog } from './edu-g1.js?v=20261209d';
import { createGrade3Catalog } from './edu-g3.js?v=20261209d';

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

// ==================== 2 IR 4 KLASIŲ BANKAI BEI GENERATORIAI ====================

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

const G4_SPELLING = [
  { masked: 'ąžuol_s (vns. galininkas: ką?)', miss: 'ą', dist: ['a', 'u', 'ų'], full: 'ąžuolą', exp: 'Vienaskaitos galininkas (ką?): matau ąžuolą – galūnė -ą.' },
  { masked: 'išgr_žti', miss: 'ę', dist: ['e', 'ė', 'ą'], full: 'išgręžti', exp: 'gręžia / grendė → šaknyje nosinė ę.' },
  { masked: 's_monė', miss: 'ą', dist: ['a', 'o', 'u'], full: 'sąmonė', exp: 'Priešdėlis są- rašomas su nosine ą.' },
  { masked: 'užg_sti', miss: 'ę', dist: ['e', 'ė', 'i'], full: 'užgęsti', exp: 'gęsta / geso → užgęsti su nosine ę.' },
  { masked: 'įž_ngti', miss: 'e', dist: ['ę', 'ė', 'a'], full: 'įžengti', exp: 'Po eina n: įžengti (žengia), todėl rašoma paprasta e.' },
  { masked: 'b_dvardis', miss: 'ū', dist: ['u', 'ų', 'o'], full: 'būdvardis', exp: 'Žodis „būti“ → būdvardis su ilgąja ū.' },
  { masked: 'pasidž_ugti', miss: 'a', dist: ['ą', 'e', 'o'], full: 'pasidžiaugti', exp: 'Dvibalsis iau: rašoma „pasidžiaugti“.' },
  { masked: 'nuk_sti (ką nors)', miss: 'ą', dist: ['a', 'e', 'ę'], full: 'nukąsti', exp: 'kanda → nukąsti, rašoma nosinė ą.' },
  { masked: 'išdr_sti', miss: 'į', dist: ['i', 'y', 'ą'], full: 'išdrįsti', exp: 'drįsta → išdrįsti, šaknyje nosinė į.' }
];

const G4_SCIENCE_GEO = [
  { topic: 'Atsinaujinanti energija', q: 'Kuris iš šių energijos šaltinių yra atsinaujinantis ir neteršia oro?', ans: 'Saulės ir vėjo energija', wrong: ['Akmens anglis', 'Benzinas', 'Gamtinės dujos'], e: 'Saulė ir vėjas yra atsinaujinantys švarūs energijos šaltiniai.' },
  { topic: 'Žmogaus organizmas', q: 'Kuris organas pumpuoja kraują po visą žmogaus kūną?', ans: 'Širdis', wrong: ['Plaučiai', 'Skrandis', 'Smegenys'], e: 'Širdis veikia kaip raumeninis siurblys, varinėjantis kraują.' },
  { topic: 'Fizika: garsas ir šviesa', q: 'Kas sklinda greičiau: šviesa ar garsas?', ans: 'Šviesa sklinda daug greičiau', wrong: ['Garsas greičiau', 'Abiejų greitis lygus', 'Šviesa negali sklisti oru'], e: 'Todėl per perkūniją pirmiausia pamatome žaibą, o griaustinį išgirstame vėliau.' },
  { topic: 'Europos geografija', q: 'Kuris vandenynas plyti į vakarus nuo Europos?', ans: 'Atlanto vandenynas', wrong: ['Ramusis vandenynas', 'Indijos vandenynas', 'Arkties vandenynas'], e: 'Į vakarus nuo Europos žemyno yra Atlanto vandenynas.' }
];

function genG2AddSub100(rng, difficulty = 'standard') {
  if (difficulty === 'hard' || rng() < 0.45) {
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
      subject: 'math',
      category: 'g2_add_sub',
      topicLabel: '2 veiksmų aritmetika iki 100',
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
    const a = randInt(24, 67, rng);
    const b = randInt(14, 98 - a, rng);
    const ans = a + b;
    const { options, correctIndex } = buildNumericOptions(ans, [-10, -2, -1, 1, 2, 10], 10, String, rng);
    return {
      id: `g2:add100:${a}+${b}`,
      templateId: 'g2_add100',
      profile: 'linas',
      grade: 2,
      subject: 'math',
      category: 'g2_add_sub',
      topicLabel: 'Sudėtis iki 100',
      inputType: 'number',
      prompt: `Apskaičiuok:\n${a} + ${b} = ?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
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
    subject: 'math',
    category: 'g2_add_sub',
    topicLabel: 'Atimtis iki 100',
    inputType: 'number',
    prompt: `Apskaičiuok:\n${a} − ${b} = ?`,
    visualSpec: null,
    options,
    correctIndex,
    correctValue: String(ans),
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
    subject: 'math',
    category: 'g2_mul',
    topicLabel: 'Pradinė daugyba (2–6)',
    inputType: 'number',
    prompt: `Sudaugink:\n${a} × ${b} = ?`,
    visualSpec: null,
    options,
    correctIndex,
    correctValue: String(ans),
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
    subject: 'logic',
    category: 'g2_logic',
    topicLabel: 'Sekos ir dėsniai',
    inputType: 'number',
    prompt: `Koks kitas skaičius sekoje?\n${seq.join(', ')}, ?`,
    visualSpec: null,
    options,
    correctIndex,
    correctValue: String(ans),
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
      subject: 'math',
      category: 'g4_big_num',
      topicLabel: 'Skaičiai iki 10 000',
      inputType: 'number',
      prompt: `Apskaičiuok:\n${a} + ${b} = ?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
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
      subject: 'math',
      category: 'g4_big_num',
      topicLabel: 'Daugyba iš dviženklio',
      inputType: 'number',
      prompt: `Sudaugink:\n${a} × ${b} = ?`,
      visualSpec: null,
      options,
      correctIndex,
      correctValue: String(ans),
      explanation: `${a} × ${b} = ${ans}.`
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
    subject: 'math',
    category: 'g4_big_num',
    topicLabel: 'Procentų įvadas',
    inputType: 'choice',
    prompt: `Kiek yra ${pct} % nuo skaičiaus ${whole}?`,
    visualSpec: { type: 'fraction', numerator: 1, denominator: pct === 50 ? 2 : 4, shape: 'circle' },
    options,
    correctIndex,
    correctValue: String(ans),
    explanation: `${pct} % nuo ${whole} = ${ans}.`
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

function genG4ChartArea(rng) {
  const w = randInt(6, 15, rng);
  const h = randInt(4, 11, rng);
  const area = w * h;
  const { options, correctIndex } = buildNumericOptions(area, [-10, -4, -2, 2, 4, 10], 10, String, rng);
  return {
    id: `g4:area:${w}:${h}`,
    templateId: 'g4_area',
    profile: 'lukas',
    grade: 4,
    subject: 'math',
    category: 'g4_chart_area',
    topicLabel: 'Plotas (SVG)',
    inputType: 'number',
    prompt: `Apskaičiuok stačiakampio plotą (cm²), kai kraštinės ${w} cm ir ${h} cm:`,
    visualSpec: { type: 'rectangle', widthVal: w, heightVal: h, unit: 'cm', ask: 'area' },
    options,
    correctIndex,
    correctValue: String(area),
    explanation: `S = ${w} × ${h} = ${area} cm².`
  };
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
    subject: 'economics',
    category: 'g4_eco',
    topicLabel: 'Ekonomika: procentinė nuolaida',
    inputType: 'number',
    prompt: `Paspirtukas kainavo ${price} €. Taikoma ${pct} % nuolaida! Kiek eurų kainuoja dabar?`,
    visualSpec: null,
    options,
    correctIndex,
    correctValue: String(finalPrice),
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
      { s: 'Šviesa kosmose ir ore sklinda daug greičiau už garsą.', t: true, sub: 'science', e: 'Teisinga! Šviesos greitis (~300 000 km/s) nepalyginamai didesnis.' },
      { s: 'Šeimos biudžete planuojant išlaidas svarbu pirmiausia padengti būtiniausius mokesčius ir maistą.', t: true, sub: 'economics', e: 'Teisinga! Atsakingas biudžetas pradedamas nuo būtinų poreikių.' },
      { s: 'Žodžio „ąžuolas“ visose formose pirmoji raidė keičiasi į trumpą „a“.', t: false, sub: 'lithuanian', e: 'Neteisinga! Šaknies nosinė „ą“ išlieka visose formose.' }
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
  const seq = [a, a + 2, a + 6, a + 12];
  const ans = a + 20;
  const { options, correctIndex } = buildNumericOptions(ans, [-4, -2, -1, 1, 2, 4], 4, String, rng);
  return {
    id: `g4:seq:${a}`,
    templateId: 'g4_seq',
    profile: 'lukas',
    grade: 4,
    subject: 'logic',
    category: 'g4_logic',
    topicLabel: 'Sudėtingesnė seka',
    inputType: 'number',
    prompt: `Atrask didėjantį žingsnį ir pratęsk seką:\n${seq.join(', ')}, ?`,
    visualSpec: null,
    options,
    correctIndex,
    correctValue: String(ans),
    explanation: `Žingsniai didėja po +2 (+2, +4, +6, +8): ${seq[3]} + 8 = ${ans}.`
  };
}

// ==================== KLASIŲ KATEGORIJŲ KATALOGAS (EDU_CATALOG) ====================

const GRADE_CATALOG_HELPERS = Object.freeze({
  randInt,
  pick,
  shuffle,
  buildAcceptedValues,
  buildNumericOptions,
  buildCompareTask,
  buildTrueFalseTask,
  buildLetterTask,
  makeChoiceTask
});

export const EDU_CATALOG = Object.freeze({
  1: createGrade1Catalog(GRADE_CATALOG_HELPERS),
  2: Object.freeze([
    { id: 'g2_add_sub', grade: 2, subject: 'math', domain: 'math', label: 'Veiksmai iki 100 (ir 2 veiksmų)', desc: 'Sudėtis, atimtis ir grandinės iki 100.', kind: 'procedural', estimatedCount: 2500, approxLabel: 'Procedūrinė ~2 500+ derinių', inputTypes: ['number'], weightStandard: 1.5, weightHard: 2.8, fn: (r, d) => genG2AddSub100(r, d) },
    { id: 'g2_mul', grade: 2, subject: 'math', domain: 'math', label: 'Pradinė daugyba (2–6)', desc: 'Daugybos lentelės pradmenys.', kind: 'procedural', estimatedCount: 35, approxLabel: 'Procedūrinė ~35 deriniai', inputTypes: ['number'], weightStandard: 1.2, weightHard: 1.6, fn: (r) => genG2MulSmall(r) },
    { id: 'g2_compare', grade: 2, subject: 'math', domain: 'math', label: 'Palyginimai iki 100', desc: 'Reiškinių palyginimas (< = >).', kind: 'procedural', estimatedCount: 900, approxLabel: 'Procedūrinė ~900+ derinių', inputTypes: ['compare'], weightStandard: 1.0, weightHard: 1.4, fn: (r) => genG2Compare(r) },
    { id: 'g2_clock', grade: 2, subject: 'math', domain: 'math', label: 'Laikrodis (ketvirčiai)', desc: 'Analoginis laikrodis kas 15 min. (SVG).', kind: 'procedural', estimatedCount: 48, approxLabel: 'Procedūrinė 48 deriniai', inputTypes: ['choice'], weightStandard: 0.9, weightHard: 1.0, fn: (r) => genG2Clock(r) },
    { id: 'g2_logic', grade: 2, subject: 'logic', domain: 'math', label: 'Sekos ir dėsniai', desc: 'Skaičių sekos kas 3, 4, 5, 6.', kind: 'procedural', estimatedCount: 100, approxLabel: 'Procedūrinė ~100+ derinių', inputTypes: ['number'], weightStandard: 1.0, weightHard: 1.3, fn: (r) => genG2Logic(r) },
    { id: 'g2_eco', grade: 2, subject: 'economics', domain: 'general', label: '2 veiksmų ekonomika', desc: '2 prekių suma ir grąža iš 20 / 50 € (SVG).', kind: 'procedural', estimatedCount: 400, approxLabel: 'Procedūrinė ~400+ derinių', inputTypes: ['number'], weightStandard: 1.0, weightHard: 1.3, fn: (r) => genG2Economics(r) },
    { id: 'g2_lt', grade: 2, subject: 'lithuanian', domain: 'general', label: '2 kl. rašyba', desc: 'Dvibalsiai ie ir ilgųjų balsių rašyba.', kind: 'bank', estimatedCount: G2_WORDS_LETTER.length, approxLabel: `Bankas: ${G2_WORDS_LETTER.length} kl.`, inputTypes: ['letter'], weightStandard: 0.9, weightHard: 0.8, fn: (r) => genG2Lithuanian(r) },
    { id: 'g2_science', grade: 2, subject: 'science', domain: 'general', label: 'Gamta ir žinios', desc: 'Tiesa / Melas apie gamtą ir matavimus.', kind: 'bank', estimatedCount: 4, approxLabel: 'Bankas: 4 kl.', inputTypes: ['truefalse'], weightStandard: 0.7, weightHard: 0.6, fn: (r) => genG2ScienceTF(r) }
  ]),
  3: createGrade3Catalog(GRADE_CATALOG_HELPERS),
  4: Object.freeze([
    { id: 'g4_big_num', grade: 4, subject: 'math', domain: 'math', label: 'Skaičiai iki 10 000 ir %', desc: 'Keturiženklių sudėtis, dviženklė daugyba, 25%/50%.', kind: 'procedural', estimatedCount: 5000, approxLabel: 'Procedūrinė ~5 000+ derinių', inputTypes: ['number', 'choice'], weightStandard: 1.5, weightHard: 2.5, fn: (r) => genG4BigNumbersAndMul(r) },
    { id: 'g4_compare', grade: 4, subject: 'math', domain: 'math', label: 'Reiškinių palyginimas', desc: 'Dviženklių sandaugų palyginimas (< = >).', kind: 'procedural', estimatedCount: 300, approxLabel: 'Procedūrinė ~300+ derinių', inputTypes: ['compare'], weightStandard: 1.1, weightHard: 1.5, fn: (r) => genG4Compare(r) },
    { id: 'g4_chart_area', grade: 4, subject: 'math', domain: 'math', label: 'Plotas ir geometrija', desc: 'Stačiakampio plotas (SVG).', kind: 'procedural', estimatedCount: 400, approxLabel: 'Procedūrinė ~400+ derinių', inputTypes: ['number'], weightStandard: 1.0, weightHard: 1.3, fn: (r) => genG4ChartArea(r) },
    { id: 'g4_logic', grade: 4, subject: 'logic', domain: 'math', label: 'Sudėtingesnės sekos', desc: 'Sekos su didėjančiais žingsniais (+2, +4, +6, +8).', kind: 'procedural', estimatedCount: 60, approxLabel: 'Procedūrinė ~60+ derinių', inputTypes: ['number'], weightStandard: 1.0, weightHard: 1.4, fn: (r) => genG4Logic(r) },
    { id: 'g4_eco', grade: 4, subject: 'economics', domain: 'general', label: 'Procentinės nuolaidos', desc: 'Kainos apskaičiavimas po 25 % ar 50 % nuolaidos.', kind: 'procedural', estimatedCount: 150, approxLabel: 'Procedūrinė ~150+ derinių', inputTypes: ['number'], weightStandard: 1.1, weightHard: 1.4, fn: (r) => genG4Economics(r) },
    { id: 'g4_lt', grade: 4, subject: 'lithuanian', domain: 'general', label: '4 kl. rašyba', desc: 'Nosinės ir šaknies taisyklės (ąžuolą, sąmonė, išgręžti).', kind: 'bank', estimatedCount: G4_SPELLING.length, approxLabel: `Bankas: ${G4_SPELLING.length} kl.`, inputTypes: ['letter'], weightStandard: 0.9, weightHard: 0.8, fn: (r) => genG4Lithuanian(r) },
    { id: 'g4_science', grade: 4, subject: 'science', domain: 'general', label: 'Mokslas, gamta ir Europa', desc: 'Atsinaujinanti energija, garsas ir šviesa, organai, vandenynai.', kind: 'bank', estimatedCount: 7, approxLabel: 'Bankas: 7 kl.', inputTypes: ['choice', 'truefalse'], weightStandard: 0.85, weightHard: 0.75, fn: (r) => genG4ScienceTF(r) }
  ])
});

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

// Legacy kategorijų susiejimas su naujais 25+25 ID (100% atgalinis suderinamumas)
const LEGACY_CATEGORY_MAP = {
  clock_1: { categoryIds: ['clock_read_1', 'clock_elapsed_1'] },
  clock: { categoryIds: ['clock_read_1', 'clock_elapsed_1', 'g2_clock'] },
  clock_time: { categoryIds: ['time_clock_5m_3', 'time_elapsed_3'] },
  eco_two_step_1: { categoryIds: ['eco_change_1', 'eco_enough_1', 'eco_coins_1'] },
  money: { categoryIds: ['eco_change_1', 'eco_coins_1', 'g2_eco'] },
  word_problem_2step: { categoryIds: ['word_eco_3', 'g4_eco'] },
  inequality: { subject: 'math', inputType: 'compare' },
  missing: { categoryIds: ['math_two_step_1', 'math_missing_1', 'g2_add_sub', 'g2_mul'] },
  sequence: { categoryIds: ['math_sequence_1', 'logic_pattern_1', 'g2_logic'] },
  logic_seq_1: { categoryIds: ['math_sequence_1', 'logic_pattern_1'] },
  sequences_equations: { categoryIds: ['math_sequence_3', 'math_missing_3', 'g4_logic'] },
  compass: { categoryIds: ['logic_compass_seq_3'] },
  geometry_1: { categoryIds: ['geo_shapes_1', 'geo_grid_count_1'] },
  geometry: { categoryIds: ['geo_shapes_1', 'geo_grid_count_1'] },
  geo_area_perim_3: { categoryIds: ['geo_perimeter_3', 'geo_area_3'] },
  perimeter_area: { categoryIds: ['geo_perimeter_3', 'geo_area_3'] },
  math_frac_chart_3: { categoryIds: ['math_fractions_3', 'math_bar_chart_3'] },
  fractions: { categoryIds: ['math_fractions_3', 'g4_chart_area'] },
  double_half_scale: { categoryIds: ['math_doubles_halves_1', 'scales_1', 'math_tens_1'] },
  word_problem: { categoryIds: ['word_problem_1', 'word_more_less_1'] },
  calendar: { categoryIds: ['calendar_days_1', 'calendar_weeks_3'] },
  units: { categoryIds: ['math_units_3'] },
  order_of_ops: { categoryIds: ['math_order_3', 'math_3digit_3', 'g4_big_num'] },
  division_remainder: { categoryIds: ['math_div_rem_3', 'math_mult_split_3'] },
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
    formatLabel: INPUT_TYPE_LABELS[rawTask.inputType] || 'Pasirinkimas',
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
    let availableCats = basePool.filter((c) => !usedSetCats.has(c.id));
    if (availableCats.length === 0) {
      usedSetCats.clear();
      availableCats = [...basePool];
    }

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

  const emergencyCat = pool[0] || catalog[0];
  const emergency = generateCandidateFromCategory(emergencyCat, profile, grade, difficulty, null, rng);
  if (emergency) {
    if (shouldRecord) recordEduHistory(profile, getTaskSignature(emergency));
    recordRuntimeStreak(grade, emergency);
    return emergency;
  }
  return null;
}

export function generateTaskBatch(profileOrGrade = 'linas', count = 10, options = {}) {
  return generateQuestionSet(profileOrGrade, count, options);
}

// ==================== 16 AUKŠTO KONTRASTO SVG VIZUALIZACIJŲ ====================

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
    ? `<rect x="128" y="6" width="88" height="22" rx="11" fill="#0369a1" stroke="#38bdf8" stroke-width="1.5"/>
       <text x="172" y="21" text-anchor="middle" font-size="10" font-weight="800" fill="#f8fafc" font-family="Outfit, sans-serif">${escapeXml(spec.periodLabel)}</text>`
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
      <text x="${bx + bw / 2}" y="169" text-anchor="middle" font-size="12" font-weight="700" fill="#cbd5e1" font-family="Outfit, sans-serif">${escapeXml(b.label)}</text>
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
  const w = 340;
  const h = 104;
  const padL = 22;
  const padR = 22;
  const span = max - min || 1;
  const baseY = 64;
  const xAt = (v) => padL + ((Math.min(max, Math.max(min, v)) - min) / span) * (w - padL - padR);
  const stepTick = max > 25 ? 5 : max > 20 ? 2 : 1;

  let ticks = '';
  for (let v = min; v <= max; v += stepTick) {
    const x = xAt(v).toFixed(1);
    const isMajor = v === min || v === 10 || v === 20 || v === max || v === start || v % 5 === 0;
    ticks += `<line x1="${x}" y1="${isMajor ? baseY - 7 : baseY - 4}" x2="${x}" y2="${isMajor ? baseY + 7 : baseY + 4}" stroke="${v === 10 ? '#fbbf24' : '#94a3b8'}" stroke-width="${isMajor ? 2 : 1.1}"/>`;
    if (v % 5 === 0 || v === min || v === max || v === start) {
      ticks += `<text x="${x}" y="${baseY + 22}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${v === 10 ? '#fde047' : '#cbd5e1'}" font-family="Outfit, sans-serif">${v}</text>`;
    }
  }

  let arcsSvg = '';
  if (Array.isArray(spec.jumps)) {
    let cur = start;
    spec.jumps.forEach((j, idx) => {
      const next = cur + (Number(j.delta) || 0);
      const x1 = xAt(cur);
      const x2 = xAt(next);
      const mx = (x1 + x2) / 2;
      const cy = idx === 0 ? 18 : 30;
      const stroke = j.delta >= 0 ? '#34d399' : '#fb7185';
      const lbl = j.delta >= 0 ? `+${j.delta}` : `${j.delta}`;
      arcsSvg += `<path d="M ${x1.toFixed(1)} ${baseY - 6} Q ${mx.toFixed(1)} ${cy} ${x2.toFixed(1)} ${baseY - 6}" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-dasharray="4,2"/>
        <circle cx="${x2.toFixed(1)}" cy="${baseY - 6}" r="3.5" fill="${stroke}"/>
        <text x="${mx.toFixed(1)}" y="${Math.max(15, cy - 2)}" text-anchor="middle" font-size="11" font-weight="800" fill="${stroke}" font-family="Outfit, sans-serif">${lbl}</text>`;
      cur = next;
    });
  }

  const sx = xAt(start).toFixed(1);
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Skaičių tiesė" style="max-width:100%;height:auto;display:block;margin:0 auto;">
    ${SVG_CARD_BG}
    <rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="14" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
    <line x1="${padL}" y1="${baseY}" x2="${w - padR}" y2="${baseY}" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>
    ${ticks}
    ${arcsSvg}
    <circle cx="${sx}" cy="${baseY}" r="6" fill="#34d399" stroke="#ffffff" stroke-width="2"/>
  </svg>`;
}

function drawPolygonPoints(cx, cy, r, sides, offsetDeg = -90) {
  const pts = [];
  for (let i = 0; i < sides; i += 1) {
    const a = ((i * 360) / sides + offsetDeg) * (Math.PI / 180);
    pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
  }
  return pts.join(' ');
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
  if (shape === 'pentagon') {
    return `<polygon points="${drawPolygonPoints(cx, cy, s, 5)}" fill="${fill}" stroke="#f8fafc" stroke-width="2.2" stroke-linejoin="round"/>`;
  }
  if (shape === 'hexagon') {
    return `<polygon points="${drawPolygonPoints(cx, cy, s, 6, 0)}" fill="${fill}" stroke="#f8fafc" stroke-width="2.2" stroke-linejoin="round"/>`;
  }
  if (shape === 'diamond') {
    const pts = `${cx},${cy - s} ${cx + s * 0.85},${cy} ${cx},${cy + s} ${cx - s * 0.85},${cy}`;
    return `<polygon points="${pts}" fill="${fill}" stroke="#f8fafc" stroke-width="2.2" stroke-linejoin="round"/>`;
  }
  if (shape === 'star') {
    const pts = [];
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? s : s * 0.45;
      const a = (i * 36 - 90) * (Math.PI / 180);
      pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
    }
    return `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="#f8fafc" stroke-width="2" stroke-linejoin="round"/>`;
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
    body += drawShapePrimitive(sh, cx, cy, 19, palette[idx % palette.length]);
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
    circle: '#facc15',
    pentagon: '#a78bfa',
    hexagon: '#f472b6'
  };
  const fill = colors[spec.shape] || '#38bdf8';
  return `<svg viewBox="0 0 220 150" width="220" height="150" role="img" aria-label="Geometrinė figūra" style="max-width:100%;height:auto;display:block;margin:0 auto;">
    ${SVG_CARD_BG}
    <rect x="4" y="4" width="212" height="142" rx="14" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
    ${drawShapePrimitive(spec.shape, 110, 76, 44, fill)}
  </svg>`;
}

function renderScaleSVG(spec) {
  const unit = spec.unit || 'kg';
  const left = Array.isArray(spec.left) ? spec.left : [];
  const right = Array.isArray(spec.right) ? spec.right : [];

  const drawBlocks = (items, centerX) => {
    const boxW = items.length >= 4 ? 32 : 42;
    const step = boxW + 4;
    const startX = centerX - ((items.length - 1) * step + boxW) / 2;
    return items
      .map((val, idx) => {
        const isUnknown = val === '?';
        const isNumeric = typeof val === 'number' || /^\d+$/.test(String(val));
        const x = startX + idx * step;
        const fill = isUnknown ? '#f59e0b' : isNumeric ? '#0284c7' : '#312e81';
        const stroke = isUnknown ? '#fde047' : isNumeric ? '#7dd3fc' : '#a78bfa';
        const label = isUnknown ? '?' : isNumeric ? `${val}${unit}` : String(val);
        return `<rect x="${x.toFixed(1)}" y="40" width="${boxW}" height="36" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
          <text x="${(x + boxW / 2).toFixed(1)}" y="63" text-anchor="middle" font-size="${boxW < 36 ? 12 : 13}" font-weight="800" fill="#ffffff" font-family="Outfit, sans-serif">${escapeXml(label)}</text>`;
      })
      .join('');
  };

  return `<svg viewBox="0 0 340 155" width="340" height="155" role="img" aria-label="Svarstyklės pusiausvyroje" style="max-width:100%;height:auto;display:block;margin:0 auto;">
    ${SVG_CARD_BG}
    <rect x="4" y="4" width="332" height="147" rx="14" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
    <polygon points="170,92 146,138 194,138" fill="#64748b"/>
    <rect x="125" y="135" width="90" height="8" rx="4" fill="#94a3b8"/>
    <line x1="50" y1="90" x2="290" y2="90" stroke="#e2e8f0" stroke-width="6" stroke-linecap="round"/>
    <circle cx="170" cy="90" r="7" fill="#fb7185" stroke="#ffffff" stroke-width="2"/>
    <rect x="18" y="78" width="144" height="10" rx="5" fill="#94a3b8"/>
    <rect x="178" y="78" width="144" height="10" rx="5" fill="#94a3b8"/>
    ${drawBlocks(left, 90)}
    ${drawBlocks(right, 250)}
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

// 5 NAUJI SVG VIZUALIZATORIAI: piramidė, tinklelis, liniuotė, raštas, daugiakampiai/kampai

function renderPyramidSVG(spec) {
  const rows = Array.isArray(spec.rows) ? spec.rows : [['?'], [3, 4]];
  const rowCount = rows.length;
  const w = 280;
  const h = rowCount * 48 + 26;
  const boxW = 68;
  const boxH = 38;
  const gapX = 10;

  let blocks = '';
  rows.forEach((row, rIdx) => {
    const totalRowW = row.length * boxW + (row.length - 1) * gapX;
    const startX = (w - totalRowW) / 2;
    const y = 14 + rIdx * (boxH + 8);
    row.forEach((val, cIdx) => {
      const x = startX + cIdx * (boxW + gapX);
      const isQ = val === '?';
      const fill = isQ ? '#92400e' : '#0c4a6e';
      const stroke = isQ ? '#fbbf24' : '#38bdf8';
      blocks += `<rect x="${x.toFixed(1)}" y="${y}" width="${boxW}" height="${boxH}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
        <text x="${(x + boxW / 2).toFixed(1)}" y="${y + 25}" text-anchor="middle" font-size="18" font-weight="900" fill="${isQ ? '#fde047' : '#ffffff'}" font-family="Outfit, sans-serif">${escapeXml(val)}</text>`;
    });
  });

  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Skaičių piramidė" style="max-width:100%;height:auto;display:block;margin:0 auto;">
    ${SVG_CARD_BG}
    <rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="14" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
    ${blocks}
  </svg>`;
}

function renderGridCountSVG(spec) {
  const rows = Math.max(1, Number(spec.rows) || 3);
  const cols = Math.max(1, Number(spec.cols) || 4);
  const color = spec.color || '#38bdf8';
  const cell = 34;
  const gap = 6;
  const pad = 18;
  const w = cols * cell + (cols - 1) * gap + pad * 2;
  const h = rows * cell + (rows - 1) * gap + pad * 2;

  let cells = '';
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const x = pad + c * (cell + gap);
      const y = pad + r * (cell + gap);
      cells += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="6" fill="${escapeXml(color)}" stroke="#f8fafc" stroke-width="1.6"/>`;
    }
  }

  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Langelių tinklelis" style="max-width:100%;height:auto;display:block;margin:0 auto;">
    ${SVG_CARD_BG}
    <rect x="3" y="3" width="${w - 6}" height="${h - 6}" rx="14" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
    ${cells}
  </svg>`;
}

function renderRulerSVG(spec) {
  const startCm = Number(spec.startCm) || 1;
  const endCm = Number(spec.endCm) || 8;
  const maxCm = Math.max(15, endCm + 1);
  const w = 360;
  const h = 114;
  const padL = 20;
  const padR = 20;
  const scale = (w - padL - padR) / maxCm;
  const xAt = (cm) => padL + cm * scale;

  let ticks = '';
  for (let c = 0; c <= maxCm; c += 1) {
    const x = xAt(c).toFixed(1);
    ticks += `<line x1="${x}" y1="62" x2="${x}" y2="76" stroke="#f8fafc" stroke-width="2"/>
      <text x="${x}" y="94" text-anchor="middle" font-size="11" font-weight="700" fill="#cbd5e1" font-family="Outfit, sans-serif">${c}</text>`;
    if (c < maxCm) {
      const hx = xAt(c + 0.5).toFixed(1);
      ticks += `<line x1="${hx}" y1="62" x2="${hx}" y2="70" stroke="#64748b" stroke-width="1.2"/>`;
    }
  }

  const bx = xAt(startCm);
  const bw = xAt(endCm) - bx;
  const barColor = spec.color || '#fbbf24';

  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Matavimas liniuote" style="max-width:100%;height:auto;display:block;margin:0 auto;">
    ${SVG_CARD_BG}
    <rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="14" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
    <rect x="${padL - 8}" y="62" width="${w - padL - padR + 16}" height="40" rx="6" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8"/>
    ${ticks}
    <line x1="${bx.toFixed(1)}" y1="24" x2="${bx.toFixed(1)}" y2="62" stroke="#34d399" stroke-width="1.8" stroke-dasharray="3,3"/>
    <line x1="${(bx + bw).toFixed(1)}" y1="24" x2="${(bx + bw).toFixed(1)}" y2="62" stroke="#fb7185" stroke-width="1.8" stroke-dasharray="3,3"/>
    <rect x="${bx.toFixed(1)}" y="24" width="${bw.toFixed(1)}" height="22" rx="6" fill="${escapeXml(barColor)}" stroke="#ffffff" stroke-width="2"/>
    <text x="${(bx + bw / 2).toFixed(1)}" y="39" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a" font-family="Outfit, sans-serif">${escapeXml(spec.itemLabel || '? cm')}</text>
  </svg>`;
}

function renderPatternSVG(spec) {
  const items = Array.isArray(spec.items) ? spec.items : [];
  const box = 46;
  const gap = 8;
  const pad = 16;
  const w = Math.max(240, items.length * box + (items.length - 1) * gap + pad * 2);
  const h = 86;

  let body = '';
  items.forEach((it, idx) => {
    const x = pad + idx * (box + gap);
    const y = 20;
    if (it.missing) {
      body += `<rect x="${x}" y="${y}" width="${box}" height="${box}" rx="10" fill="#92400e" stroke="#fbbf24" stroke-width="2.4"/>
        <text x="${x + box / 2}" y="${y + 30}" text-anchor="middle" font-size="22" font-weight="900" fill="#fde047" font-family="Outfit, sans-serif">?</text>`;
    } else {
      body += `<rect x="${x}" y="${y}" width="${box}" height="${box}" rx="10" fill="#1e293b" stroke="#475569" stroke-width="1.6"/>`;
      body += drawShapePrimitive(it.shape, x + box / 2, y + box / 2, 14, it.color || '#38bdf8');
    }
  });

  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Rašto seka" style="max-width:100%;height:auto;display:block;margin:0 auto;">
    ${SVG_CARD_BG}
    <rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="14" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
    ${body}
  </svg>`;
}

function renderPolygonGeoSVG(spec) {
  const mode = spec.mode || 'triangle';
  if (mode === 'triangle') {
    const [a, b, c] = spec.sides || [5, 6, 7];
    const unit = spec.unit || 'cm';
    return `<svg viewBox="0 0 280 175" width="280" height="175" role="img" aria-label="Trikampis" style="max-width:100%;height:auto;display:block;margin:0 auto;">
      ${SVG_CARD_BG}
      <rect x="4" y="4" width="272" height="167" rx="14" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
      <polygon points="140,34 64,136 216,136" fill="rgba(251, 146, 60, 0.2)" stroke="#fb923c" stroke-width="3" stroke-linejoin="round"/>
      <text x="86" y="84" text-anchor="middle" font-size="15" font-weight="800" fill="#fed7aa" font-family="Outfit, sans-serif">${a} ${unit}</text>
      <text x="194" y="84" text-anchor="middle" font-size="15" font-weight="800" fill="#fed7aa" font-family="Outfit, sans-serif">${b} ${unit}</text>
      <text x="140" y="156" text-anchor="middle" font-size="15" font-weight="800" fill="#fed7aa" font-family="Outfit, sans-serif">${c} ${unit}</text>
    </svg>`;
  }

  if (mode === 'l_shape') {
    const u = spec.unit || 'cm';
    return `<svg viewBox="0 0 300 185" width="300" height="185" role="img" aria-label="L formos figūra" style="max-width:100%;height:auto;display:block;margin:0 auto;">
      ${SVG_CARD_BG}
      <rect x="4" y="4" width="292" height="177" rx="14" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
      <rect x="52" y="34" width="120" height="58" fill="rgba(56, 189, 248, 0.22)" stroke="#38bdf8" stroke-width="2.5"/>
      <text x="112" y="68" text-anchor="middle" font-size="15" font-weight="800" fill="#ffffff" font-family="Outfit, sans-serif">${spec.w1}×${spec.h1} ${u}</text>
      <rect x="172" y="92" width="76" height="58" fill="rgba(52, 211, 153, 0.22)" stroke="#34d399" stroke-width="2.5"/>
      <text x="210" y="126" text-anchor="middle" font-size="15" font-weight="800" fill="#ffffff" font-family="Outfit, sans-serif">${spec.w2}×${spec.h2} ${u}</text>
    </svg>`;
  }

  if (mode === 'angle') {
    const deg = Number(spec.degrees) || 90;
    const ox = 85;
    const oy = 134;
    const len = 115;
    const rad = (-deg * Math.PI) / 180;
    const ex = (ox + Math.cos(rad) * len).toFixed(1);
    const ey = (oy + Math.sin(rad) * len).toFixed(1);
    const marker =
      deg === 90
        ? `<polyline points="${ox},${oy - 22} ${ox + 22},${oy - 22} ${ox + 22},${oy}" fill="none" stroke="#fbbf24" stroke-width="2.4"/>`
        : `<path d="M ${ox + 34} ${oy} A 34 34 0 0 0 ${(ox + Math.cos(rad) * 34).toFixed(1)} ${(oy + Math.sin(rad) * 34).toFixed(1)}" fill="none" stroke="#fbbf24" stroke-width="2.4"/>`;

    return `<svg viewBox="0 0 260 170" width="260" height="170" role="img" aria-label="Kampo brėžinys" style="max-width:100%;height:auto;display:block;margin:0 auto;">
      ${SVG_CARD_BG}
      <rect x="4" y="4" width="252" height="162" rx="14" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
      ${marker}
      <line x1="${ox}" y1="${oy}" x2="${ox + len}" y2="${oy}" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>
      <line x1="${ox}" y1="${oy}" x2="${ex}" y2="${ey}" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>
      <circle cx="${ox}" cy="${oy}" r="5" fill="#fb7185"/>
      <text x="${ox + 56}" y="${oy - 24}" text-anchor="middle" font-size="15" font-weight="800" fill="#fde047" font-family="Outfit, sans-serif">${deg}°</text>
    </svg>`;
  }

  // symmetry
  const shapeKey = spec.shape === 'equilateral_triangle' || spec.shape === 'isosceles_triangle' ? 'triangle' : spec.shape || 'square';
  return `<svg viewBox="0 0 220 150" width="220" height="150" role="img" aria-label="Simetrijos figūra" style="max-width:100%;height:auto;display:block;margin:0 auto;">
    ${SVG_CARD_BG}
    <rect x="4" y="4" width="212" height="142" rx="14" fill="url(#bosasDarkCard)" stroke="#475569" stroke-width="2"/>
    ${drawShapePrimitive(shapeKey, 110, 76, 42, '#0ea5e9')}
    <line x1="110" y1="18" x2="110" y2="134" stroke="#fde047" stroke-width="2" stroke-dasharray="5,4"/>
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
    case 'pyramid':
      return renderPyramidSVG(visualSpec);
    case 'grid_count':
      return renderGridCountSVG(visualSpec);
    case 'ruler':
      return renderRulerSVG(visualSpec);
    case 'pattern':
      return renderPatternSVG(visualSpec);
    case 'polygon_geo':
      return renderPolygonGeoSVG(visualSpec);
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
