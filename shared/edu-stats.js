// ==================== LOKALIOS MOKYMOSI STATISTIKOS IR KLAIDŲ ŽURNALAS (BOSAS.EU) ====================
// Saugo statistiką ir paskutines klaidas localStorage rakte `bosas_edu_stats_v1` atskirai `linas` ir `lukas`.
// Suderinamas su ES moduliais (`export`) ir pasiekiamas per `window.BosasEduStats`.

import { normalizeProfileId, getGrade } from './profile-config.js?v=20261207g';

export const STATS_STORAGE_KEY = 'bosas_edu_stats_v1';
export const MAX_RECENT_MISTAKES = 80;
export const MAX_DAILY_DAYS = 60;

const SUBJECT_KEYS = ['math', 'economics', 'lithuanian', 'science', 'logic'];
const FALLBACK_SYMBOL = '__bosasEduStatsFallback';

function getStorage() {
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch (e) {
    // Ignore storage errors
  }
  return null;
}

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function createEmptyCounter(extra = {}) {
  return { total: 0, correct: 0, wrong: 0, ...extra };
}

function createEmptyBucket() {
  const bySubject = {};
  for (const sub of SUBJECT_KEYS) {
    bySubject[sub] = createEmptyCounter();
  }
  return {
    total: 0,
    correct: 0,
    wrong: 0,
    currentStreak: 0,
    bestStreak: 0,
    bySubject,
    byTopic: {},
    daily: {},
    recentMistakes: []
  };
}

function normalizeCounter(raw, extra = {}) {
  return {
    total: Math.max(0, Math.floor(Number(raw?.total) || 0)),
    correct: Math.max(0, Math.floor(Number(raw?.correct) || 0)),
    wrong: Math.max(0, Math.floor(Number(raw?.wrong) || 0)),
    ...extra
  };
}

function normalizeBucket(raw) {
  const empty = createEmptyBucket();
  if (!raw || typeof raw !== 'object') return empty;

  const bySubject = {};
  for (const sub of SUBJECT_KEYS) {
    bySubject[sub] = normalizeCounter(raw.bySubject?.[sub]);
  }

  const byTopic = {};
  if (raw.byTopic && typeof raw.byTopic === 'object') {
    for (const [topic, val] of Object.entries(raw.byTopic)) {
      if (!topic || typeof val !== 'object') continue;
      byTopic[topic] = normalizeCounter(val, {
        subject: typeof val.subject === 'string' ? val.subject : 'math'
      });
    }
  }

  const daily = {};
  if (raw.daily && typeof raw.daily === 'object') {
    const sortedDates = Object.keys(raw.daily)
      .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
      .sort()
      .slice(-MAX_DAILY_DAYS);
    for (const d of sortedDates) {
      daily[d] = normalizeCounter(raw.daily[d]);
    }
  }

  const recentMistakes = Array.isArray(raw.recentMistakes)
    ? raw.recentMistakes
        .filter((m) => m && typeof m === 'object' && m.prompt)
        .slice(0, MAX_RECENT_MISTAKES)
        .map((m) => ({
          ts: Number(m.ts) || Date.now(),
          gameId: String(m.gameId || 'portal'),
          grade: Math.max(1, Math.min(4, Math.floor(Number(m.grade) || 1))),
          subject: String(m.subject || 'math'),
          topicLabel: String(m.topicLabel || 'Užduotis'),
          prompt: String(m.prompt || ''),
          userAnswer: String(m.userAnswer ?? ''),
          correctAnswer: String(m.correctAnswer ?? ''),
          explanation: String(m.explanation || '')
        }))
    : [];

  return {
    total: Math.max(0, Math.floor(Number(raw.total) || 0)),
    correct: Math.max(0, Math.floor(Number(raw.correct) || 0)),
    wrong: Math.max(0, Math.floor(Number(raw.wrong) || 0)),
    currentStreak: Math.max(0, Math.floor(Number(raw.currentStreak) || 0)),
    bestStreak: Math.max(0, Math.floor(Number(raw.bestStreak) || 0)),
    bySubject,
    byTopic,
    daily,
    recentMistakes
  };
}

function readStatsStore() {
  const def = {
    linas: createEmptyBucket(),
    lukas: createEmptyBucket()
  };
  const storage = getStorage();
  if (!storage) {
    if (typeof globalThis !== 'undefined' && globalThis[FALLBACK_SYMBOL]) {
      return {
        linas: normalizeBucket(globalThis[FALLBACK_SYMBOL].linas),
        lukas: normalizeBucket(globalThis[FALLBACK_SYMBOL].lukas)
      };
    }
    return def;
  }
  try {
    const raw = storage.getItem(STATS_STORAGE_KEY);
    if (!raw) return def;
    const parsed = JSON.parse(raw);
    return {
      linas: normalizeBucket(parsed?.linas),
      lukas: normalizeBucket(parsed?.lukas)
    };
  } catch (e) {
    return def;
  }
}

function writeStatsStore(store) {
  const clean = {
    linas: normalizeBucket(store?.linas),
    lukas: normalizeBucket(store?.lukas)
  };
  if (typeof globalThis !== 'undefined') {
    globalThis[FALLBACK_SYMBOL] = clean;
  }
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(STATS_STORAGE_KEY, JSON.stringify(clean));
    } catch (e) {
      // Ignore quota errors
    }
  }
  return clean;
}

/**
 * Automatiškai nustato dabartinio žaidimo ID pagal URL kelią.
 */
export function detectCurrentGameId() {
  try {
    if (typeof location !== 'undefined' && location.pathname) {
      const p = location.pathname.toLowerCase();
      if (p.includes('/games/gynyba')) return 'gynyba';
      if (p.includes('/games/lenktynes')) return 'lenktynes';
      if (p.includes('/games/logika')) return 'logika';
      if (p.includes('/games/math-rpg')) return 'math-rpg';
      if (p.includes('/games/pinbolas')) return 'pinbolas';
      if (p.includes('/admin')) return 'admin';
    }
  } catch (e) {}
  return 'portal';
}

/**
 * Įrašo vieną vaiko atsakymą į statistikos ir klaidų žurnalą.
 */
export function recordAnswer({
  profileId = 'linas',
  grade,
  gameId,
  subject = 'math',
  topicLabel = 'Užduotis',
  inputType = 'choice',
  prompt = '',
  userAnswer = '',
  correctAnswer = '',
  isCorrect = false,
  explanation = ''
} = {}) {
  const id = normalizeProfileId(profileId);
  const store = readStatsStore();
  const bucket = store[id];

  const resolvedGrade = Math.max(1, Math.min(4, Math.floor(Number(grade) || getGrade(id))));
  const resolvedSubject = SUBJECT_KEYS.includes(subject) ? subject : 'math';
  const resolvedGameId = String(gameId || detectCurrentGameId());
  const resolvedTopic = String(topicLabel || 'Užduotis').trim() || 'Užduotis';
  const today = getTodayDateString();

  bucket.total += 1;
  if (isCorrect) {
    bucket.correct += 1;
    bucket.currentStreak += 1;
    if (bucket.currentStreak > bucket.bestStreak) {
      bucket.bestStreak = bucket.currentStreak;
    }
  } else {
    bucket.wrong += 1;
    bucket.currentStreak = 0;
  }

  // Pagal dalyką
  if (!bucket.bySubject[resolvedSubject]) {
    bucket.bySubject[resolvedSubject] = createEmptyCounter();
  }
  bucket.bySubject[resolvedSubject].total += 1;
  if (isCorrect) bucket.bySubject[resolvedSubject].correct += 1;
  else bucket.bySubject[resolvedSubject].wrong += 1;

  // Pagal temą
  if (!bucket.byTopic[resolvedTopic]) {
    bucket.byTopic[resolvedTopic] = createEmptyCounter({ subject: resolvedSubject });
  }
  bucket.byTopic[resolvedTopic].total += 1;
  if (isCorrect) bucket.byTopic[resolvedTopic].correct += 1;
  else bucket.byTopic[resolvedTopic].wrong += 1;

  // Dienos suvestinė (ribojama iki MAX_DAILY_DAYS)
  if (!bucket.daily[today]) {
    bucket.daily[today] = createEmptyCounter();
  }
  bucket.daily[today].total += 1;
  if (isCorrect) bucket.daily[today].correct += 1;
  else bucket.daily[today].wrong += 1;

  const dateKeys = Object.keys(bucket.daily).sort();
  while (dateKeys.length > MAX_DAILY_DAYS) {
    const oldest = dateKeys.shift();
    delete bucket.daily[oldest];
  }

  // Klaidų žurnalas (naujausios viršuje, iki MAX_RECENT_MISTAKES = 80)
  if (!isCorrect) {
    bucket.recentMistakes.unshift({
      ts: Date.now(),
      gameId: resolvedGameId,
      grade: resolvedGrade,
      subject: resolvedSubject,
      topicLabel: resolvedTopic,
      inputType: String(inputType || 'choice'),
      prompt: String(prompt || ''),
      userAnswer: String(userAnswer ?? ''),
      correctAnswer: String(correctAnswer ?? ''),
      explanation: String(explanation || '')
    });
    if (bucket.recentMistakes.length > MAX_RECENT_MISTAKES) {
      bucket.recentMistakes.length = MAX_RECENT_MISTAKES;
    }
  }

  writeStatsStore(store);
  return bucket;
}

export function getStats(profileId = 'linas') {
  const id = normalizeProfileId(profileId);
  const store = readStatsStore();
  return store[id];
}

export function getWeakestTopics(profileId = 'linas', limit = 5) {
  const stats = getStats(profileId);
  const entries = Object.entries(stats.byTopic || {})
    .filter(([, v]) => v && v.total > 0 && v.wrong > 0)
    .map(([topicLabel, v]) => ({
      topicLabel,
      subject: v.subject || 'math',
      total: v.total,
      correct: v.correct,
      wrong: v.wrong,
      errorRate: Number((v.wrong / v.total).toFixed(3))
    }))
    .sort((a, b) => b.wrong - a.wrong || b.errorRate - a.errorRate);

  return entries.slice(0, Math.max(1, Number(limit) || 5));
}

export function clearStats(profileId = null) {
  const store = readStatsStore();
  if (!profileId || profileId === 'all') {
    return writeStatsStore({ linas: createEmptyBucket(), lukas: createEmptyBucket() });
  }
  const id = normalizeProfileId(profileId);
  store[id] = createEmptyBucket();
  return writeStatsStore(store);
}

export function exportStats() {
  return readStatsStore();
}

export function importStats(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('Neteisingi statistikos duomenys.');
  }
  return writeStatsStore(data);
}

export const BosasEduStats = Object.freeze({
  STATS_STORAGE_KEY,
  MAX_RECENT_MISTAKES,
  MAX_DAILY_DAYS,
  detectCurrentGameId,
  recordAnswer,
  getStats,
  getWeakestTopics,
  clearStats,
  exportStats,
  importStats
});

if (typeof window !== 'undefined') {
  window.BosasEduStats = BosasEduStats;
}
if (typeof globalThis !== 'undefined') {
  globalThis.BosasEduStats = BosasEduStats;
}

export default BosasEduStats;
