// ==================== BOSAS.EU – NEAPEINAMAS UŽDUOČIŲ SKOLOS VARIKLIS V2 ====================
// Saugo nebaigtas užduočių skolas localStorage (`bosas_edu_debt_v1`) atskirai `linas` ir `lukas`.
// Palaiko visus 5 atsakymo formatus ('choice' | 'number' | 'compare' | 'truefalse' | 'letter'),
// kaupia statistiką per `/shared/edu-stats.js` ir sustabdo 20 min. taimerį.

import {
  PROFILES,
  normalizeProfile,
  generateTask,
  renderTaskVisual
} from './edu-bank.js?v=20261209c';
import { setTaskPaused } from './playtime-timer.js?v=20261209c';
import { getGrade } from './profile-config.js?v=20261209c';
import {
  recordAnswer,
  getStats,
  detectCurrentGameId
} from './edu-stats.js?v=20261209c';

export const DEBT_STORAGE_KEY = 'bosas_edu_debt_v1';
export const RELOAD_WINDOW_MS = 300000; // 5 minutės
export const MAX_RELOAD_PENALTIES = 3;
export const MISTAKE_PENALTY = 2;

export const RELOAD_PENALTY_MESSAGE =
  'Pabėgti perkrovus puslapį nepavyko! Pridėtas +1 papildomas uždavinys.';
export const MISTAKE_PENALTY_MESSAGE =
  'Neteisingai! Pridedami +2 papildomi uždaviniai.';

const GATE_PAUSE_REASON = 'edu_gate';

const SUBJECT_META = Object.freeze({
  math: { icon: '📐', label: 'Matematika' },
  economics: { icon: '💰', label: 'Ekonomika' },
  lithuanian: { icon: '✍️', label: 'Lietuvių k.' },
  science: { icon: '🌿', label: 'Gamta' },
  logic: { icon: '🧩', label: 'Logika' }
});

// Kad tame pačiame puslapio užkrovime (be realaus F5) pakartotinis patikrinimas neduotų antros baudos
const sessionCheckedProfiles = new Set();

let overlayEl = null;
let keydownHandler = null;
let activeModalState = null;

function getStorage() {
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch (e) {
    // Ignore storage access errors
  }
  return null;
}

function createEmptyDebtBucket() {
  return {
    active: false,
    remaining: 0,
    totalTarget: 0,
    mistakes: 0,
    title: '',
    currentTask: null,
    recentIds: [],
    usedCategories: [],
    reloadPenalties: 0,
    updatedAt: 0
  };
}

function normalizeDebtBucket(raw) {
  const empty = createEmptyDebtBucket();
  if (!raw || typeof raw !== 'object') return empty;
  const remaining = Math.max(0, Math.floor(Number(raw.remaining) || 0));
  const active = Boolean(raw.active) && remaining > 0;
  const totalTarget = Math.max(remaining, Math.floor(Number(raw.totalTarget) || remaining));
  const recentIds = Array.isArray(raw.recentIds)
    ? raw.recentIds.filter((id) => typeof id === 'string' && id.trim()).slice(-30)
    : [];
  const usedCategories = Array.isArray(raw.usedCategories)
    ? raw.usedCategories.filter((c) => typeof c === 'string' && c.trim()).slice(-15)
    : [];
  return {
    active,
    remaining: active ? remaining : 0,
    totalTarget: active ? totalTarget : 0,
    mistakes: Math.max(0, Math.floor(Number(raw.mistakes) || 0)),
    title: typeof raw.title === 'string' ? raw.title : '',
    currentTask: active && raw.currentTask && typeof raw.currentTask === 'object' ? raw.currentTask : null,
    recentIds,
    usedCategories: active ? usedCategories : [],
    reloadPenalties: Math.max(0, Math.floor(Number(raw.reloadPenalties) || 0)),
    updatedAt: Number(raw.updatedAt) || 0
  };
}

export function readDebtStore() {
  const def = {
    linas: createEmptyDebtBucket(),
    lukas: createEmptyDebtBucket()
  };
  const storage = getStorage();
  if (!storage) return def;
  try {
    const raw = storage.getItem(DEBT_STORAGE_KEY);
    if (!raw) return def;
    const parsed = JSON.parse(raw);
    return {
      linas: normalizeDebtBucket(parsed?.linas),
      lukas: normalizeDebtBucket(parsed?.lukas)
    };
  } catch (e) {
    return def;
  }
}

export function writeDebtStore(store) {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(DEBT_STORAGE_KEY, JSON.stringify(store));
  } catch (e) {
    // Ignore quota errors
  }
}

export function getProfileDebt(profileId) {
  const profile = normalizeProfile(profileId);
  const store = readDebtStore();
  return store[profile];
}

export function getDebtSummary(profileId) {
  const debt = getProfileDebt(profileId);
  return {
    active: Boolean(debt.active && debt.remaining > 0),
    remaining: debt.active ? debt.remaining : 0,
    mistakes: debt.mistakes || 0,
    title: debt.title || ''
  };
}

function pushRecentId(recentIds, taskId) {
  const next = Array.isArray(recentIds) ? [...recentIds] : [];
  if (taskId && typeof taskId === 'string') {
    next.push(taskId);
  }
  while (next.length > 30) next.shift();
  return next;
}

function ensureCurrentTask(profile, bucket) {
  if (
    bucket.currentTask &&
    Array.isArray(bucket.currentTask.options) &&
    bucket.currentTask.options.length >= 2 &&
    typeof bucket.currentTask.correctIndex === 'number'
  ) {
    return bucket.currentTask;
  }
  const task = generateTask(profile, {
    recentIds: bucket.recentIds,
    excludeCategories: bucket.usedCategories
  });
  bucket.currentTask = task;
  bucket.recentIds = pushRecentId(bucket.recentIds, task?.id);
  if (task?.category) {
    bucket.usedCategories = pushRecentId(bucket.usedCategories || [], task.category);
  }
  return task;
}

/**
 * Sukuria naują skolą arba tęsia esamą (NENURESETINDAMAS remaining!).
 * Jei puslapis buvo perkrautas su aktyvia skola per 5 min. (< 300000 ms),
 * prideda +1 papildomą uždavinį (maks. 3 kartus per skolą) ir išlaiko TĄ PATĮ currentTask.
 */
export function startOrResumeDebt(profileId, count = 3, title = 'Žinių vartai', options = {}) {
  const profile = normalizeProfile(profileId);
  const now = typeof options.now === 'number' ? options.now : Date.now();
  const store = readDebtStore();
  const bucket = store[profile];
  let reloadPenaltyApplied = false;

  if (bucket.active && bucket.remaining > 0) {
    const isFreshSessionLoad = options.simulateReload === true || !sessionCheckedProfiles.has(profile);
    sessionCheckedProfiles.add(profile);

    if (
      isFreshSessionLoad &&
      bucket.updatedAt > 0 &&
      now - bucket.updatedAt < RELOAD_WINDOW_MS &&
      bucket.reloadPenalties < MAX_RELOAD_PENALTIES
    ) {
      bucket.remaining += 1;
      bucket.totalTarget = Math.max(bucket.totalTarget || 0, bucket.remaining);
      bucket.reloadPenalties += 1;
      bucket.updatedAt = now;
      reloadPenaltyApplied = true;
    }

    ensureCurrentTask(profile, bucket);
    store[profile] = bucket;
    writeDebtStore(store);

    return {
      resumed: true,
      reloadPenaltyApplied,
      reloadPenaltyMessage: reloadPenaltyApplied ? RELOAD_PENALTY_MESSAGE : '',
      debt: bucket
    };
  }

  const initialCount = Math.max(1, Math.floor(Number(count) || 3));
  const recentIds = Array.isArray(bucket.recentIds) ? bucket.recentIds.slice(-30) : [];
  const firstTask = generateTask(profile, { recentIds, excludeCategories: [] });

  const newBucket = {
    active: true,
    remaining: initialCount,
    totalTarget: initialCount,
    mistakes: 0,
    title: String(title || 'Žinių vartai').trim(),
    currentTask: firstTask,
    recentIds: pushRecentId(recentIds, firstTask?.id),
    usedCategories: firstTask?.category ? [firstTask.category] : [],
    reloadPenalties: 0,
    updatedAt: now
  };

  sessionCheckedProfiles.add(profile);
  store[profile] = newBucket;
  writeDebtStore(store);

  return {
    resumed: false,
    reloadPenaltyApplied: false,
    reloadPenaltyMessage: '',
    debt: newBucket
  };
}

/**
 * Patikrina vartotojo atsakymą (indeksą 0..N arba įvestą reikšmę string/number)
 * pagal užduoties `inputType` ('choice'|'number'|'compare'|'truefalse'|'letter').
 */
export function evaluateTaskAnswer(task, answerInput) {
  const correctValue =
    task.correctValue !== undefined
      ? String(task.correctValue)
      : String(task.options?.[task.correctIndex] ?? '');

  // Skaitinis indeksas iš kortelių / mygtukų
  if (typeof answerInput === 'number' && Number.isInteger(answerInput) && answerInput >= 0 && answerInput < (task.options?.length || 0)) {
    return {
      isCorrect: answerInput === Number(task.correctIndex),
      matchedIndex: answerInput,
      userAnswerText: String(task.options[answerInput] ?? '')
    };
  }

  const raw = String(answerInput ?? '').trim();
  const type = task.inputType || 'choice';

  // Jei perduotas skaitmeninis pasirinkimo indeksas kaip tekstas tik tada, kai NE number/letter
  if (type === 'number') {
    const cleanNum = raw.replace(/\s+/g, '').replace(',', '.');
    const cleanCorrect = correctValue.replace(/\s+/g, '').replace(',', '.').replace(/[^0-9.-]/g, '');
    const accepted = Array.isArray(task.acceptedValues)
      ? task.acceptedValues.map((v) => String(v).trim().toLowerCase())
      : [correctValue.toLowerCase()];
    const isCorrect =
      (cleanNum !== '' && cleanNum === cleanCorrect) ||
      accepted.includes(raw.toLowerCase());
    const idx = isCorrect ? Number(task.correctIndex) : -1;
    return { isCorrect, matchedIndex: idx, userAnswerText: raw };
  }

  if (type === 'letter') {
    // Griežta diakritikų patikra: 'a' NELYGU 'ą', tik mažųjų/didžiųjų raidžių ignoravimas
    const low = raw.toLowerCase();
    const strictTargets = new Set(
      [
        correctValue.toLowerCase(),
        ...(Array.isArray(task.acceptedValues) ? task.acceptedValues.map((v) => String(v).trim().toLowerCase()) : [])
      ].filter(Boolean)
    );
    const isCorrect = strictTargets.has(low);
    const optIdx = (task.options || []).findIndex((o) => String(o).toLowerCase() === low);
    return { isCorrect, matchedIndex: optIdx, userAnswerText: raw };
  }

  if (type === 'truefalse') {
    const low = raw.toLowerCase();
    let idx = -1;
    if (low === '0' || low === 'teisinga' || low === 'tiesa' || low === 'taip' || low === 'true') idx = 0;
    else if (low === '1' || low === 'neteisinga' || low === 'melas' || low === 'ne' || low === 'false') idx = 1;
    if (idx >= 0) {
      return {
        isCorrect: idx === Number(task.correctIndex),
        matchedIndex: idx,
        userAnswerText: String(task.options?.[idx] ?? raw)
      };
    }
  }

  if (type === 'compare') {
    const idx = (task.options || []).findIndex((o) => String(o) === raw);
    if (idx >= 0) {
      return { isCorrect: idx === Number(task.correctIndex), matchedIndex: idx, userAnswerText: raw };
    }
  }

  // Standartinis 'choice' palyginimas pagal tekstą arba acceptedValues
  const low = raw.toLowerCase();
  const optIdx = (task.options || []).findIndex((o) => String(o).trim().toLowerCase() === low);
  if (optIdx >= 0) {
    return {
      isCorrect: optIdx === Number(task.correctIndex),
      matchedIndex: optIdx,
      userAnswerText: String(task.options[optIdx])
    };
  }
  const accepted = Array.isArray(task.acceptedValues)
    ? task.acceptedValues.map((v) => String(v).trim().toLowerCase())
    : [correctValue.trim().toLowerCase()];
  const isCorrect = accepted.includes(low);
  return { isCorrect, matchedIndex: isCorrect ? Number(task.correctIndex) : -1, userAnswerText: raw };
}

/**
 * Įvertina atsakymą į dabartinį uždavinį, įrašo į BosasEduStats ir išsaugo būseną localStorage.
 * - Teisingas: remaining -= 1
 * - Neteisingas: remaining += 2, mistakes += 1
 */
export function submitDebtAnswer(profileId, answerInput, options = {}) {
  const profile = normalizeProfile(profileId);
  const now = typeof options.now === 'number' ? options.now : Date.now();
  const store = readDebtStore();
  const bucket = store[profile];

  if (!bucket.active || bucket.remaining <= 0) {
    return {
      isCorrect: true,
      complete: true,
      remaining: 0,
      totalTarget: 0,
      mistakes: bucket.mistakes,
      answeredTask: null,
      nextTask: null,
      warning: '',
      explanation: ''
    };
  }

  const answeredTask = ensureCurrentTask(profile, bucket);
  const evaluation = evaluateTaskAnswer(answeredTask, answerInput);
  const isCorrect = evaluation.isCorrect;

  // Automatiškai fiksuojame statistiką ir klaidų žurnalą
  recordAnswer({
    profileId: profile,
    grade: answeredTask.grade || getGrade(profile),
    gameId: options.gameId || detectCurrentGameId(),
    subject: answeredTask.subject || (answeredTask.domain === 'math' ? 'math' : 'science'),
    topicLabel: answeredTask.topicLabel || 'Užduotis',
    inputType: answeredTask.inputType || 'choice',
    prompt: answeredTask.prompt || '',
    userAnswer: evaluation.userAnswerText,
    correctAnswer:
      answeredTask.correctValue !== undefined
        ? String(answeredTask.correctValue)
        : String(answeredTask.options[answeredTask.correctIndex] ?? ''),
    isCorrect,
    explanation: answeredTask.explanation || ''
  });

  if (isCorrect) {
    bucket.remaining = Math.max(0, bucket.remaining - 1);
  } else {
    bucket.remaining += MISTAKE_PENALTY;
    bucket.totalTarget = Math.max(bucket.totalTarget || 0, bucket.remaining);
    bucket.mistakes += 1;
  }

  const complete = bucket.remaining === 0;
  let nextTask = null;

  if (complete) {
    bucket.active = false;
    bucket.currentTask = null;
    bucket.usedCategories = [];
    bucket.reloadPenalties = 0;
    bucket.totalTarget = 0;
    bucket.updatedAt = now;
  } else {
    nextTask = generateTask(profile, {
      recentIds: bucket.recentIds,
      excludeCategories: bucket.usedCategories
    });
    bucket.currentTask = nextTask;
    bucket.recentIds = pushRecentId(bucket.recentIds, nextTask?.id);
    if (nextTask?.category) {
      bucket.usedCategories = pushRecentId(bucket.usedCategories || [], nextTask.category);
    }
    bucket.updatedAt = now;
  }

  store[profile] = bucket;
  writeDebtStore(store);

  return {
    isCorrect,
    matchedIndex: evaluation.matchedIndex,
    userAnswerText: evaluation.userAnswerText,
    complete,
    remaining: bucket.remaining,
    totalTarget: bucket.totalTarget,
    mistakes: bucket.mistakes,
    answeredTask,
    nextTask,
    correctAnswer:
      answeredTask.correctValue !== undefined
        ? String(answeredTask.correctValue)
        : answeredTask.options[answeredTask.correctIndex],
    warning: isCorrect ? '' : MISTAKE_PENALTY_MESSAGE,
    explanation: answeredTask.explanation || ''
  };
}

export function resetGateSessionForTest() {
  sessionCheckedProfiles.clear();
}

export function isGateOpen() {
  return Boolean(activeModalState);
}

// ==================== MODERNUS 5 FORMATŲ DOM MODALAS ====================

function ensureModalDOM() {
  if (typeof document === 'undefined') return null;
  if (overlayEl && document.body.contains(overlayEl)) return overlayEl;

  overlayEl = document.createElement('div');
  overlayEl.id = 'bosas-edu-gate-overlay';
  overlayEl.className = 'bosas-edu-gate-overlay is-hidden';
  overlayEl.setAttribute('role', 'dialog');
  overlayEl.setAttribute('aria-modal', 'true');
  overlayEl.setAttribute('aria-labelledby', 'bosas-edu-gate-title');

  // JOKIO × mygtuko ir jokio „Atšaukti“!
  overlayEl.innerHTML = `
    <div class="bosas-edu-gate-card" data-el="card" data-subject="math">
      <div class="bosas-edu-gate-header">
        <span class="bosas-edu-gate-badge" data-el="badge">🔐 ŽINIŲ VARTAI</span>
        <span class="bosas-edu-gate-profile" data-el="profile">1 klasė (Linas)</span>
      </div>

      <div class="bosas-edu-gate-pills">
        <span class="bosas-edu-gate-pill is-topic" data-el="topic">📐 Matematika</span>
        <span class="bosas-edu-gate-pill is-streak is-hidden" data-el="streak">🔥 Serija: 0</span>
        <span class="bosas-edu-gate-pill is-remaining" data-el="remaining">Liko: 3 užd.</span>
        <span class="bosas-edu-gate-pill is-mistakes is-hidden" data-el="mistakes">Klaidos: 0</span>
      </div>

      <div class="bosas-edu-gate-progress-wrap" aria-hidden="true">
        <div class="bosas-edu-gate-progress-fill" data-el="progressFill" style="width:0%"></div>
      </div>

      <h2 id="bosas-edu-gate-title" class="bosas-edu-gate-title" data-el="title">Žinių vartai</h2>
      <p class="bosas-edu-gate-subtitle" data-el="subtitle">
        Išspręsk uždavinius, kad atrakintum žaidimą! Klaida prideda +2 uždavinius.
      </p>

      <div class="bosas-edu-gate-reload-banner is-hidden" data-el="reloadBanner"></div>
      <div class="bosas-edu-gate-visual is-hidden" data-el="visual"></div>
      <div class="bosas-edu-gate-prompt" data-el="prompt"></div>
      <div class="bosas-edu-gate-interactive" data-el="interactive"></div>
      <div class="bosas-edu-gate-feedback is-hidden" data-el="feedback"></div>
      <div class="bosas-edu-gate-explanation is-hidden" data-el="explanation"></div>
      <button type="button" class="bosas-edu-gate-next-btn is-hidden" data-el="nextBtn">
        Kitas uždavinys →
      </button>
    </div>
  `;

  overlayEl.addEventListener('click', (e) => {
    e.stopPropagation();
  });

  document.body.appendChild(overlayEl);
  return overlayEl;
}

function attachKeyBlockerAndInput() {
  if (typeof window === 'undefined' || keydownHandler) return;
  keydownHandler = (e) => {
    if (!activeModalState) return;
    if (e.key === 'Escape' || e.key === 'Esc') {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (typeof activeModalState.onKeyDown === 'function') {
      activeModalState.onKeyDown(e);
    }
  };
  window.addEventListener('keydown', keydownHandler, true);
}

function detachKeyBlockerAndInput() {
  if (typeof window === 'undefined' || !keydownHandler) return;
  window.removeEventListener('keydown', keydownHandler, true);
  keydownHandler = null;
}

function closeGateModalAndFinish() {
  const prevState = activeModalState;
  activeModalState = null;

  if (overlayEl) {
    overlayEl.classList.add('is-hidden');
  }
  detachKeyBlockerAndInput();
  setTaskPaused(false, GATE_PAUSE_REASON);

  if (prevState && typeof prevState.onComplete === 'function') {
    prevState.onComplete();
  }
}

function parseComparePrompt(prompt) {
  const m = String(prompt || '').match(/^([\s\S]*?\n)?(.+?)\s*\[\s*\?\s*\]\s*(.+)$/);
  if (!m) return null;
  return {
    intro: (m[1] || 'Palygink ir pasirink tinkamą ženklą:').trim(),
    left: m[2].trim(),
    right: m[3].trim()
  };
}

function parseMaskedWord(task) {
  if (task.maskedWord) return String(task.maskedWord);
  const lines = String(task.prompt || '').split('\n');
  return (lines[lines.length - 1] || '').trim();
}

function openGateModal(profile, sessionInfo, onComplete) {
  const root = ensureModalDOM();
  if (!root) return;

  setTaskPaused(true, GATE_PAUSE_REASON);
  attachKeyBlockerAndInput();

  activeModalState = {
    profile,
    onComplete: typeof onComplete === 'function' ? onComplete : null,
    showReloadBanner: Boolean(sessionInfo.reloadPenaltyApplied),
    reloadBannerText: sessionInfo.reloadPenaltyMessage || '',
    onKeyDown: null
  };

  const q = (name) => root.querySelector(`[data-el="${name}"]`);
  const cardEl = q('card');
  const badgeEl = q('badge');
  const profileEl = q('profile');
  const topicEl = q('topic');
  const streakEl = q('streak');
  const remainingEl = q('remaining');
  const mistakesEl = q('mistakes');
  const progressFillEl = q('progressFill');
  const titleEl = q('title');
  const reloadBannerEl = q('reloadBanner');
  const visualEl = q('visual');
  const promptEl = q('prompt');
  const interactiveEl = q('interactive');
  const feedbackEl = q('feedback');
  const explanationEl = q('explanation');
  const nextBtn = q('nextBtn');

  const renderCurrentStep = () => {
    const debt = getProfileDebt(profile);
    if (!debt.active || debt.remaining <= 0) {
      closeGateModalAndFinish();
      return;
    }

    const task = debt.currentTask || ensureCurrentTask(profile, debt);
    const subject = task.subject || (task.domain === 'math' ? 'math' : 'science');
    const subMeta = SUBJECT_META[subject] || SUBJECT_META.math;
    const childGrade = task.grade || getGrade(profile);
    const childName = profile === 'lukas' ? 'Lukas' : 'Linas';

    if (cardEl) {
      cardEl.dataset.subject = subject;
      cardEl.classList.remove('is-celebrating');
    }
    if (profileEl) {
      profileEl.textContent = `${childGrade} klasė (${childName})`;
    }
    if (badgeEl) {
      badgeEl.textContent = sessionInfo.resumed ? '⚠️ NEBAIGTA SKOLA' : '🔐 ŽINIŲ VARTAI';
    }
    if (titleEl) {
      titleEl.textContent = debt.title || 'Žinių vartai';
    }
    if (topicEl) {
      topicEl.textContent = `${subMeta.icon} ${subMeta.label} • ${task.topicLabel || 'Užduotis'}`;
    }

    const stats = getStats(profile);
    if (streakEl) {
      if (stats.currentStreak >= 2) {
        streakEl.textContent = `🔥 Serija: ${stats.currentStreak} iš eilės!`;
        streakEl.classList.remove('is-hidden');
      } else {
        streakEl.classList.add('is-hidden');
      }
    }

    if (remainingEl) {
      remainingEl.textContent = `Liko: ${debt.remaining} užd.`;
    }
    if (progressFillEl) {
      const target = Math.max(debt.totalTarget || debt.remaining, debt.remaining);
      const done = Math.max(0, target - debt.remaining);
      const pct = Math.min(100, Math.round((done / target) * 100));
      progressFillEl.style.width = `${pct}%`;
    }

    if (mistakesEl) {
      if (debt.mistakes > 0) {
        mistakesEl.textContent = `Klaidos: ${debt.mistakes}`;
        mistakesEl.classList.remove('is-hidden');
      } else {
        mistakesEl.classList.add('is-hidden');
      }
    }

    if (reloadBannerEl) {
      if (activeModalState?.showReloadBanner && activeModalState.reloadBannerText) {
        reloadBannerEl.textContent = `⚠️ ${activeModalState.reloadBannerText}`;
        reloadBannerEl.classList.remove('is-hidden');
      } else {
        reloadBannerEl.classList.add('is-hidden');
      }
    }

    if (visualEl) {
      if (task.visualSpec) {
        renderTaskVisual(visualEl, task.visualSpec);
        visualEl.classList.remove('is-hidden');
      } else {
        visualEl.innerHTML = '';
        visualEl.classList.add('is-hidden');
      }
    }

    if (feedbackEl) {
      feedbackEl.classList.add('is-hidden');
      feedbackEl.classList.remove('is-success', 'is-penalty');
      feedbackEl.textContent = '';
    }
    if (explanationEl) {
      explanationEl.classList.add('is-hidden');
      explanationEl.textContent = '';
    }
    if (nextBtn) {
      nextBtn.classList.add('is-hidden');
      nextBtn.onclick = null;
    }

    if (!interactiveEl) return;
    interactiveEl.innerHTML = '';
    activeModalState.onKeyDown = null;

    let answered = false;

    const handleOutcome = (outcome, onFinishVisuals) => {
      if (activeModalState) activeModalState.showReloadBanner = false;
      if (typeof onFinishVisuals === 'function') onFinishVisuals(outcome);

      if (remainingEl) {
        remainingEl.textContent = `Liko: ${outcome.remaining} užd.`;
      }
      if (progressFillEl) {
        const target = Math.max(outcome.totalTarget || 1, outcome.remaining, 1);
        const done = Math.max(0, target - outcome.remaining);
        const pct = outcome.complete ? 100 : Math.min(100, Math.round((done / target) * 100));
        progressFillEl.style.width = `${pct}%`;
      }
      if (mistakesEl && outcome.mistakes > 0) {
        mistakesEl.textContent = `Klaidos: ${outcome.mistakes}`;
        mistakesEl.classList.remove('is-hidden');
      }
      if (streakEl) {
        const updatedStats = getStats(profile);
        if (updatedStats.currentStreak >= 2) {
          streakEl.textContent = `🔥 Serija: ${updatedStats.currentStreak} iš eilės!`;
          streakEl.classList.remove('is-hidden');
        } else {
          streakEl.classList.add('is-hidden');
        }
      }

      if (outcome.isCorrect && cardEl) {
        cardEl.classList.add('is-celebrating');
      }

      if (feedbackEl) {
        feedbackEl.classList.remove('is-hidden', 'is-success', 'is-penalty');
        if (outcome.isCorrect) {
          feedbackEl.classList.add('is-success');
          feedbackEl.textContent = outcome.complete
            ? '🎉 Šaunuolis! Visi uždaviniai išspręsti!'
            : `✅ Teisingai! Liko dar ${outcome.remaining} užd.`;
        } else {
          feedbackEl.classList.add('is-penalty');
          feedbackEl.textContent = `❌ Pasirinkta „${outcome.userAnswerText}“. Teisingas atsakymas: „${outcome.correctAnswer}“ (+2 papildomi uždaviniai!)`;
        }
      }

      if (explanationEl && outcome.explanation) {
        explanationEl.textContent = `💡 Paaiškinimas: ${outcome.explanation}`;
        explanationEl.classList.remove('is-hidden');
      }

      if (nextBtn) {
        nextBtn.textContent = outcome.complete
          ? 'Tęsti žaidimą →'
          : outcome.isCorrect
            ? 'Kitas uždavinys →'
            : 'Supratau, kitas →';
        nextBtn.classList.remove('is-hidden');
        const proceed = () => {
          if (outcome.complete) closeGateModalAndFinish();
          else renderCurrentStep();
        };
        nextBtn.onclick = proceed;
        activeModalState.onKeyDown = (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            proceed();
          }
        };
      }
    };

    const type = task.inputType || 'choice';

    // -------- 1. NUMBER (skaitmeninė klaviatūra + fizinė klaviatūra) --------
    if (type === 'number') {
      if (promptEl) promptEl.textContent = task.prompt;
      let typed = '';

      const wrap = document.createElement('div');
      wrap.className = 'bosas-numpad-wrap';
      wrap.innerHTML = `
        <div class="bosas-typed-display" data-el="numDisplay">_</div>
        <div class="bosas-numpad-grid">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" class="bosas-key-btn" data-key="${n}">${n}</button>`).join('')}
          <button type="button" class="bosas-key-btn is-back" data-key="BACK">⌫</button>
          <button type="button" class="bosas-key-btn" data-key="0">0</button>
          <button type="button" class="bosas-key-btn is-submit" data-key="OK">✓ Patvirtinti</button>
        </div>
      `;
      interactiveEl.appendChild(wrap);

      const displayEl = wrap.querySelector('[data-el="numDisplay"]');
      const syncDisplay = () => {
        displayEl.textContent = typed.length ? typed : '_';
      };

      const submitTyped = () => {
        if (answered || !typed.trim()) return;
        answered = true;
        wrap.querySelectorAll('button').forEach((b) => (b.disabled = true));
        const outcome = submitDebtAnswer(profile, typed);
        handleOutcome(outcome, () => {
          displayEl.classList.add(outcome.isCorrect ? 'is-correct' : 'is-wrong');
          if (!outcome.isCorrect) {
            displayEl.textContent = `${typed} → ${outcome.correctAnswer}`;
          }
        });
      };

      wrap.querySelectorAll('.bosas-key-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (answered) return;
          const k = btn.dataset.key;
          if (k === 'BACK') {
            typed = typed.slice(0, -1);
            syncDisplay();
          } else if (k === 'OK') {
            submitTyped();
          } else if (typed.length < 7) {
            typed += k;
            syncDisplay();
          }
        });
      });

      activeModalState.onKeyDown = (e) => {
        if (answered) return;
        if (/^[0-9]$/.test(e.key) && typed.length < 7) {
          e.preventDefault();
          typed += e.key;
          syncDisplay();
        } else if (e.key === 'Backspace') {
          e.preventDefault();
          typed = typed.slice(0, -1);
          syncDisplay();
        } else if (e.key === 'Enter' && typed.length > 0) {
          e.preventDefault();
          submitTyped();
        }
      };
      return;
    }

    // -------- 2. COMPARE (<, =, > tarp dviejų kortelių) --------
    if (type === 'compare') {
      const parsed = parseComparePrompt(task.prompt);
      if (promptEl) promptEl.textContent = parsed ? parsed.intro : task.prompt;

      const wrap = document.createElement('div');
      wrap.className = 'bosas-compare-stage';
      if (parsed) {
        wrap.innerHTML = `
          <div class="bosas-compare-cards">
            <div class="bosas-compare-expr">${parsed.left}</div>
            <div class="bosas-compare-slot" data-el="cmpSlot">?</div>
            <div class="bosas-compare-expr">${parsed.right}</div>
          </div>
        `;
      }
      const btnRow = document.createElement('div');
      btnRow.className = 'bosas-compare-buttons';

      (task.options || ['<', '=', '>']).forEach((sym, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bosas-edu-gate-opt-btn is-compare-sym';
        btn.textContent = String(sym);
        btn.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          const outcome = submitDebtAnswer(profile, idx);
          handleOutcome(outcome, () => {
            const slot = wrap.querySelector('[data-el="cmpSlot"]');
            if (slot) {
              slot.textContent = String(outcome.correctAnswer);
              slot.classList.add(outcome.isCorrect ? 'is-correct' : 'is-wrong');
            }
            btnRow.querySelectorAll('button').forEach((b, bIdx) => {
              b.disabled = true;
              if (bIdx === task.correctIndex) b.classList.add('is-correct');
            });
            if (!outcome.isCorrect) btn.classList.add('is-wrong');
          });
        });
        btnRow.appendChild(btn);
      });

      wrap.appendChild(btnRow);
      interactiveEl.appendChild(wrap);
      return;
    }

    // -------- 3. TRUEFALSE (dvi ryškios kortelės ✅ TIESA / ❌ MELAS) --------
    if (type === 'truefalse') {
      if (promptEl) promptEl.textContent = task.prompt;
      const row = document.createElement('div');
      row.className = 'bosas-tf-grid';

      const labels = ['✅ TIESA', '❌ MELAS'];
      [0, 1].forEach((idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `bosas-edu-gate-opt-btn is-tf ${idx === 0 ? 'is-tf-true' : 'is-tf-false'}`;
        btn.textContent = labels[idx];
        btn.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          const outcome = submitDebtAnswer(profile, idx);
          handleOutcome(outcome, () => {
            row.querySelectorAll('button').forEach((b, bIdx) => {
              b.disabled = true;
              if (bIdx === task.correctIndex) b.classList.add('is-correct');
            });
            if (!outcome.isCorrect) btn.classList.add('is-wrong');
          });
        });
        row.appendChild(btn);
      });
      interactiveEl.appendChild(row);
      return;
    }

    // -------- 4. LETTER (išskirtas žodis su trūkstama raide + kaladėlės) --------
    if (type === 'letter') {
      const promptLines = String(task.prompt || '').split('\n');
      if (promptEl) {
        promptEl.textContent = promptLines.length > 1 ? promptLines.slice(0, -1).join('\n') : 'Parink trūkstamą raidę:';
      }
      const masked = parseMaskedWord(task);
      const wordHtml = masked
        .split('')
        .map((ch) =>
          ch === '_'
            ? `<span class="bosas-letter-blank" data-el="blankSlot">_</span>`
            : `<span class="bosas-letter-char">${ch}</span>`
        )
        .join('');

      const stage = document.createElement('div');
      stage.className = 'bosas-letter-stage';
      stage.innerHTML = `<div class="bosas-letter-word">${wordHtml}</div>`;

      const tiles = document.createElement('div');
      tiles.className = 'bosas-letter-tiles';

      (task.options || []).forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bosas-edu-gate-opt-btn is-letter-tile';
        btn.textContent = String(opt);
        btn.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          const outcome = submitDebtAnswer(profile, idx);
          handleOutcome(outcome, () => {
            const slot = stage.querySelector('[data-el="blankSlot"]');
            if (slot) {
              slot.textContent = String(outcome.correctAnswer);
              slot.classList.add(outcome.isCorrect ? 'is-correct' : 'is-wrong');
            }
            tiles.querySelectorAll('button').forEach((b, bIdx) => {
              b.disabled = true;
              if (bIdx === task.correctIndex) b.classList.add('is-correct');
            });
            if (!outcome.isCorrect) btn.classList.add('is-wrong');
          });
        });
        tiles.appendChild(btn);
      });

      stage.appendChild(tiles);
      interactiveEl.appendChild(stage);
      return;
    }

    // -------- 5. CHOICE (2×2 modernios kortelės A / B / C / D) --------
    if (promptEl) promptEl.textContent = task.prompt;
    const grid = document.createElement('div');
    grid.className = 'bosas-edu-gate-options';
    const letters = ['A', 'B', 'C', 'D'];

    (task.options || []).forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bosas-edu-gate-opt-btn';
      btn.innerHTML = `<span class="bosas-opt-letter">${letters[idx] || idx + 1}</span><span class="bosas-opt-text"></span>`;
      btn.querySelector('.bosas-opt-text').textContent = String(opt);

      btn.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const outcome = submitDebtAnswer(profile, idx);
        handleOutcome(outcome, () => {
          grid.querySelectorAll('.bosas-edu-gate-opt-btn').forEach((b, bIdx) => {
            b.disabled = true;
            if (bIdx === task.correctIndex) b.classList.add('is-correct');
          });
          if (!outcome.isCorrect) btn.classList.add('is-wrong');
        });
      });
      grid.appendChild(btn);
    });
    interactiveEl.appendChild(grid);
  };

  root.classList.remove('is-hidden');
  renderCurrentStep();
}

// ==================== VIEŠOJI API SĄSAJA ŽAIDIMAMS ====================

export function enforcePendingDebt(profileId, onComplete = null, options = {}) {
  const profile = normalizeProfile(profileId);
  const existing = getProfileDebt(profile);
  if (!existing.active || existing.remaining <= 0) {
    return false;
  }
  const sessionInfo = startOrResumeDebt(profile, existing.remaining, existing.title || 'Nebaigta užduočių skola', options);
  openGateModal(profile, sessionInfo, onComplete);
  return true;
}

export function requireGate(profileId, count = 3, title = 'Žinių vartai', onComplete = null, options = {}) {
  const profile = normalizeProfile(profileId);
  const sessionInfo = startOrResumeDebt(profile, count, title, options);
  openGateModal(profile, sessionInfo, onComplete);
  return sessionInfo;
}

export const BosasEduGate = Object.freeze({
  DEBT_STORAGE_KEY,
  RELOAD_WINDOW_MS,
  MAX_RELOAD_PENALTIES,
  MISTAKE_PENALTY,
  RELOAD_PENALTY_MESSAGE,
  MISTAKE_PENALTY_MESSAGE,
  enforcePendingDebt,
  requireGate,
  getDebtSummary,
  getProfileDebt,
  startOrResumeDebt,
  submitDebtAnswer,
  evaluateTaskAnswer,
  isGateOpen,
  resetGateSessionForTest
});

if (typeof window !== 'undefined') {
  window.BosasEduGate = BosasEduGate;
}
if (typeof globalThis !== 'undefined') {
  globalThis.BosasEduGate = BosasEduGate;
}

export default BosasEduGate;
