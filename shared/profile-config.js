// ==================== PROFILIŲ KLASIŲ KONFIGŪRACIJA (BOSAS.EU) ====================
// Saugo vaikų klases (1–4) localStorage rakte `bosas_profile_grades_v1`.
// Numatytosios reikšmės: { linas: 1, lukas: 3 }.
// Suderinamas su ES moduliais (`export`) ir pasiekiamas per `window.BosasProfileConfig`.

export const PROFILE_GRADES_KEY = 'bosas_profile_grades_v1';

export const DEFAULT_PROFILE_GRADES = Object.freeze({
  linas: 1,
  lukas: 3
});

const FALLBACK_SYMBOL = '__bosasProfileGradesFallback';

function getMemoryFallback() {
  if (typeof globalThis !== 'undefined') {
    if (!globalThis[FALLBACK_SYMBOL]) {
      globalThis[FALLBACK_SYMBOL] = { ...DEFAULT_PROFILE_GRADES };
    }
    return globalThis[FALLBACK_SYMBOL];
  }
  return { ...DEFAULT_PROFILE_GRADES };
}

function setMemoryFallback(clean) {
  if (typeof globalThis !== 'undefined') {
    globalThis[FALLBACK_SYMBOL] = { ...clean };
  }
}

function getStorage() {
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch (e) {
    // Ignore storage access errors in headless/sandbox environments
  }
  return null;
}

export function clampGrade(rawGrade, fallback = 1) {
  const num = Number(rawGrade);
  if (!Number.isFinite(num)) return fallback;
  const intVal = Math.round(num);
  if (intVal < 1) return 1;
  if (intVal > 4) return 4;
  return intVal;
}

export function normalizeProfileId(profileId) {
  if (typeof profileId === 'string') {
    const lower = profileId.trim().toLowerCase();
    if (lower.includes('luk') || lower === '3' || lower === '4') return 'lukas';
    if (lower.includes('lin') || lower === '1' || lower === '2') return 'linas';
  }
  if (profileId === 3 || profileId === 4) return 'lukas';
  return 'linas';
}

function readGradesStore() {
  const storage = getStorage();
  if (!storage) {
    return { ...getMemoryFallback() };
  }
  try {
    const raw = storage.getItem(PROFILE_GRADES_KEY);
    if (!raw) return { ...DEFAULT_PROFILE_GRADES };
    const parsed = JSON.parse(raw);
    return {
      linas: clampGrade(parsed?.linas, DEFAULT_PROFILE_GRADES.linas),
      lukas: clampGrade(parsed?.lukas, DEFAULT_PROFILE_GRADES.lukas)
    };
  } catch (e) {
    return { ...DEFAULT_PROFILE_GRADES };
  }
}

function writeGradesStore(gradesObj) {
  const clean = {
    linas: clampGrade(gradesObj?.linas, DEFAULT_PROFILE_GRADES.linas),
    lukas: clampGrade(gradesObj?.lukas, DEFAULT_PROFILE_GRADES.lukas)
  };
  setMemoryFallback(clean);
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(PROFILE_GRADES_KEY, JSON.stringify(clean));
    } catch (e) {
      // Ignore quota errors
    }
  }
  return clean;
}

/**
 * Grąžina visų profilių esamas klases: { linas: 1..4, lukas: 1..4 }.
 */
export function getAllGrades() {
  return readGradesStore();
}

/**
 * Grąžina vaiko klasę (1, 2, 3 arba 4).
 * Jei paduodamas skaičius 1..4 (arba '1'..'4'), grąžina tą tikslią klasę.
 */
export function getGrade(profileId = 'linas') {
  if (typeof profileId === 'number' && Number.isFinite(profileId)) {
    return clampGrade(profileId, 1);
  }
  if (typeof profileId === 'string' && /^[1-4]$/.test(profileId.trim())) {
    return Number(profileId.trim());
  }
  const id = normalizeProfileId(profileId);
  const store = readGradesStore();
  return store[id] || DEFAULT_PROFILE_GRADES[id] || 1;
}

/**
 * Atnaujina ir išsaugo nurodyto profilio klasę (1–4).
 */
export function setGrade(profileId, grade) {
  const id = normalizeProfileId(profileId);
  const store = readGradesStore();
  store[id] = clampGrade(grade, DEFAULT_PROFILE_GRADES[id] || 1);
  return writeGradesStore(store);
}

/**
 * Atstato numatytąsias klases ({ linas: 1, lukas: 3 }).
 */
export function resetGrades() {
  return writeGradesStore({ ...DEFAULT_PROFILE_GRADES });
}

export const BosasProfileConfig = Object.freeze({
  PROFILE_GRADES_KEY,
  DEFAULT_PROFILE_GRADES,
  normalizeProfileId,
  clampGrade,
  getAllGrades,
  getGrade,
  setGrade,
  resetGrades
});

if (typeof window !== 'undefined') {
  window.BosasProfileConfig = BosasProfileConfig;
}
if (typeof globalThis !== 'undefined') {
  globalThis.BosasProfileConfig = BosasProfileConfig;
}

export default BosasProfileConfig;
