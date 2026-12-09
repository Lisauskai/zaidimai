// ==================== ANTIGRAVITACIJOS PINBOLAS – PAGRINDINIS VALDIKLIS ====================
import {
  initPlaytimeTimer,
  getRemainingPlaytimeSeconds,
  formatMMSS
} from '../../../shared/playtime-timer.js?v=20261209c';
import { PROFILES } from '../../../shared/edu-bank.js?v=20261209c';
import { BosasEduGate } from '../../../shared/edu-gate.js?v=20261209c';
import {
  PinballPhysics,
  TABLE_WIDTH,
  TABLE_HEIGHT,
  MAX_ACTIVE_BALLS,
  QUIZ_HOLE_COOLDOWN
} from './physics.js?v=20261209b';
import { PinballCamera, getFloorForY, getTableFloors } from './camera.js?v=20261209b';
import { PinballRenderer } from './renderer.js?v=20261209b';
import {
  TABLES,
  getTableById,
  getAccumulatedPoints,
  isTableUnlocked
} from './tables/registry.js?v=20261209b';
import { MissionManager, MultiplierState, BOSS_VICTORY_BONUS } from './missions.js?v=20261209b';
import { SecretRoomManager } from './secret-rooms.js?v=20261209b';
import { PowerManager, BALL_SKIN_LIST, BALL_SKINS } from './powers.js?v=20261209b';
import { PowerQuizUI } from './power-quiz.js?v=20261209c';
import { PinballAudio } from './audio.js?v=20261209b';
import { PinballDMD } from './dmd.js?v=20261209b';

const SAVE_KEY = 'pinbolas_save_v1';

// ==================== LOKALUS SAUGOJIMAS ====================
function createEmptyBucket() {
  return {
    bestScores: {},
    topScores: {},
    tableProgress: {},
    totalGames: 0,
    missionsCompleted: 0,
    totalPointsEarned: 0,
    selectedSkin: 'chrome'
  };
}

function loadSaveData() {
  const def = { linas: createEmptyBucket(), lukas: createEmptyBucket() };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return def;
    const parsed = JSON.parse(raw);
    const normalize = (b) => {
      const bestScores = b?.bestScores && typeof b.bestScores === 'object' ? { ...b.bestScores } : {};
      if (bestScores.cybercity !== undefined) {
        bestScores.volcano = Math.max(Number(bestScores.volcano) || 0, Number(bestScores.cybercity) || 0);
        delete bestScores.cybercity;
      }
      const topScores = {};
      if (b?.topScores && typeof b.topScores === 'object') {
        for (const [rawKey, list] of Object.entries(b.topScores)) {
          const k = rawKey === 'cybercity' ? 'volcano' : rawKey;
          if (Array.isArray(list)) {
            const merged = [
              ...(topScores[k] || []),
              ...list.map((entry) => ({
                score: Math.max(0, Math.floor(Number(entry?.score) || 0)),
                date: String(entry?.date || '')
              }))
            ];
            topScores[k] = merged
              .filter((e) => e.score > 0)
              .sort((a, c) => c.score - a.score)
              .slice(0, 5);
          }
        }
      }
      const tableProgress = {};
      if (b?.tableProgress && typeof b.tableProgress === 'object') {
        for (const [rawKey, p] of Object.entries(b.tableProgress)) {
          const k = rawKey === 'cybercity' ? 'volcano' : rawKey;
          const prev = tableProgress[k] || {
            maxMissions: 0,
            secretFound: false,
            secretRoomsFound: [],
            bossDefeated: false
          };
          const mergedRooms = new Set(prev.secretRoomsFound);
          if (Array.isArray(p?.secretRoomsFound)) {
            for (const rid of p.secretRoomsFound) {
              if (rid) mergedRooms.add(String(rid));
            }
          } else if (p?.secretFound) {
            const defRoom = getTableById(k)?.secretRoom;
            if (defRoom) mergedRooms.add(defRoom);
          }
          tableProgress[k] = {
            maxMissions: Math.max(prev.maxMissions, Math.min(4, Math.floor(Number(p?.maxMissions) || 0))),
            secretFound: prev.secretFound || Boolean(p?.secretFound) || mergedRooms.size > 0,
            secretRoomsFound: [...mergedRooms],
            bossDefeated: prev.bossDefeated || Boolean(p?.bossDefeated)
          };
        }
      }
      const migratedTotal = Object.values(bestScores).reduce((s, v) => s + (Number(v) || 0), 0);
      return {
        bestScores,
        topScores,
        tableProgress,
        totalGames: Math.max(0, Math.floor(Number(b?.totalGames) || 0)),
        missionsCompleted: Math.max(0, Math.floor(Number(b?.missionsCompleted) || 0)),
        totalPointsEarned: Math.max(migratedTotal, Math.floor(Number(b?.totalPointsEarned) || 0)),
        selectedSkin: typeof b?.selectedSkin === 'string' ? b.selectedSkin : 'chrome'
      };
    };
    return {
      linas: normalize(parsed?.linas),
      lukas: normalize(parsed?.lukas)
    };
  } catch (e) {
    return def;
  }
}

function persistSaveData(data) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (e) {
    // Ignoruojame saugojimo klaidas
  }
}

function getBestScoreOverall(bucket) {
  const vals = Object.values(bucket?.bestScores || {}).map((v) => Number(v) || 0);
  return vals.length ? Math.max(...vals) : 0;
}

// ==================== DOM NUORODOS ====================
const screenProfiles = document.getElementById('screen-profiles');
const screenTables = document.getElementById('screen-tables');
const screenGame = document.getElementById('screen-game');
const topProfilePill = document.getElementById('top-profile-pill');
const uiActiveProfile = document.getElementById('ui-active-profile');
const btnSwitchProfile = document.getElementById('btn-switch-profile');
const btnAudioToggle = document.getElementById('btn-audio-toggle');
const btnPlayingMenu = document.getElementById('btn-playing-menu');
const playingTableTitle = document.getElementById('playing-table-title');

const btnSelectLinas = document.getElementById('btn-select-linas');
const btnSelectLukas = document.getElementById('btn-select-lukas');
const linasTimeLeftEl = document.getElementById('linas-time-left');
const lukasTimeLeftEl = document.getElementById('lukas-time-left');
const linasBestScoreEl = document.getElementById('linas-best-score');
const lukasBestScoreEl = document.getElementById('lukas-best-score');
const linasDebtRow = document.getElementById('linas-debt-row');
const lukasDebtRow = document.getElementById('lukas-debt-row');
const linasDebtCount = document.getElementById('linas-debt-count');
const lukasDebtCount = document.getElementById('lukas-debt-count');

const tablesGrid = document.getElementById('tables-grid');
const tablesBestOverall = document.getElementById('tables-best-overall');
const skinsGrid = document.getElementById('skins-grid');
const skinsTotalPoints = document.getElementById('skins-total-points');

const hudScore = document.getElementById('hud-score');
const hudMult = document.getElementById('hud-mult');
const hudBalls = document.getElementById('hud-balls');
const hudFloor = document.getElementById('hud-floor');
const hudTilt = document.getElementById('hud-tilt');
const btnEndTable = document.getElementById('btn-end-table');

const dmdCanvas = document.getElementById('dmd-canvas');
const dmd = new PinballDMD(dmdCanvas);

const powerStatusBar = document.getElementById('power-status-bar');
const powerStatusText = document.getElementById('power-status-text');
const powerStatusTimer = document.getElementById('power-status-timer');

const canvasWrap = document.getElementById('canvas-wrap');
const canvas = document.getElementById('pinball-canvas');
const ctx = canvas.getContext('2d');
const plungerHintPill = document.getElementById('plunger-hint-pill');

const victoryOverlay = document.getElementById('victory-overlay');
const victoryBossDesc = document.getElementById('victory-boss-desc');
const victoryBonusPill = document.getElementById('victory-bonus-pill');
const victoryLoopPill = document.getElementById('victory-loop-pill');
const btnVictoryContinue = document.getElementById('btn-victory-continue');
const victoryCountdown = document.getElementById('victory-countdown');

const touchLeftBtn = document.getElementById('touch-left');
const touchRightBtn = document.getElementById('touch-right');
const touchPlungerBtn = document.getElementById('touch-plunger');
const touchNudgeBtn = document.getElementById('touch-nudge');

const modalSummary = document.getElementById('modal-summary');
const summaryTableName = document.getElementById('summary-table-name');
const summaryScoreValue = document.getElementById('summary-score-value');
const summaryRecordBadge = document.getElementById('summary-record-badge');
const summaryBestValue = document.getElementById('summary-best-value');
const summaryMissionsValue = document.getElementById('summary-missions-value');
const summarySecretsValue = document.getElementById('summary-secrets-value');
const summaryUnlockedNow = document.getElementById('summary-unlocked-now');
const summaryUnlockLabel = document.getElementById('summary-unlock-label');
const summaryUnlockPoints = document.getElementById('summary-unlock-points');
const summaryUnlockFill = document.getElementById('summary-unlock-fill');
const btnPlayAgain = document.getElementById('btn-play-again');
const btnBackTables = document.getElementById('btn-back-tables');

// ==================== BŪSENA ====================
let saveData = loadSaveData();
let currentProfile = null; // 'linas' | 'lukas'
let currentScreen = 'profiles'; // 'profiles' | 'tables' | 'game'
let activeTable = null;
let physics = null;
let missionManager = null;
const secretRoomManager = new SecretRoomManager();
const powerManager = new PowerManager();
const powerQuizUI = new PowerQuizUI();
let camera = new PinballCamera(TABLE_WIDTH, TABLE_HEIGHT);
const renderer = new PinballRenderer();
const audio = new PinballAudio();

let rafId = null;
let loopRunning = false;
let currentDpr = 1;
let canvasViewW = 0;
let canvasViewH = 0;
let lastTimestamp = 0;
let gamePaused = false;
let gameFinishing = false;
let quizModalOpen = false;
let victoryOverlayActive = false;
let victoryAutoTimer = 0;
const VICTORY_AUTO_DURATION = 4.5;
let secretRoomExitBanner = null;

let score = 0;
const multiplierState = new MultiplierState();
let ballsRemaining = 3;
let hasLaunchedFirstBall = false;
let nextBallDelay = 0;
let bumperCombo = 0;
let bumperComboTimer = 0;
let rampCombo = 0;
let rampComboTimer = 0;
let spinnerMultAccum = 0;
const spinnerLastHalfTurns = new Map();

const keyState = {
  leftArrow: false,
  keyA: false,
  rightArrow: false,
  keyD: false,
  plunger: false
};
const activeCanvasPointers = new Map();
const activeButtonTouches = new Set();

// ==================== BENDRAS 20 MIN. TAIMERIS ====================
const playtimeTimer = initPlaytimeTimer({
  containerSelector: '#top-playtime-slot',
  portalUrl: '../../index.html',
  shouldCount: () => Boolean(currentProfile && !BosasEduGate.isGateOpen() && !quizModalOpen && !victoryOverlayActive),
  onLock: () => {
    releaseAllInputs();
    gamePaused = true;
  },
  onUnlock: () => {
    gamePaused = false;
    refreshProfileCards();
  },
  onSwitchProfile: () => {
    abortToProfileScreen();
  },
  onTick: () => {
    refreshProfileCards();
  }
});

function updateAudioButtonLabel() {
  if (!btnAudioToggle) return;
  if (currentScreen === 'game') {
    btnAudioToggle.textContent = audio.muted ? '🔇' : '🔊';
  } else {
    btnAudioToggle.textContent = audio.muted ? '🔇 Nutildyta' : '🔊 Garsas';
  }
}

// ==================== EKRANŲ VALDYMAS ====================
function showScreen(name) {
  currentScreen = name;
  screenProfiles.classList.toggle('hidden', name !== 'profiles');
  screenTables.classList.toggle('hidden', name !== 'tables');
  screenGame.classList.toggle('hidden', name !== 'game');
  if (name === 'game') {
    document.body.classList.add('is-playing');
  } else {
    document.body.classList.remove('is-playing');
  }

  const hasProfile = Boolean(currentProfile);
  topProfilePill.classList.toggle('hidden', !hasProfile);
  btnSwitchProfile.classList.toggle('hidden', !hasProfile || name === 'game');
  updateAudioButtonLabel();
}

function refreshProfileCards() {
  saveData = loadSaveData();
  linasTimeLeftEl.textContent = formatMMSS(getRemainingPlaytimeSeconds('linas'));
  lukasTimeLeftEl.textContent = formatMMSS(getRemainingPlaytimeSeconds('lukas'));
  linasBestScoreEl.textContent = `${getBestScoreOverall(saveData.linas).toLocaleString('lt-LT')} tšk.`;
  lukasBestScoreEl.textContent = `${getBestScoreOverall(saveData.lukas).toLocaleString('lt-LT')} tšk.`;

  const dLinas = BosasEduGate.getDebtSummary('linas');
  linasDebtRow.classList.toggle('hidden', !(dLinas.active && dLinas.remaining > 0));
  if (dLinas.active) linasDebtCount.textContent = `${dLinas.remaining} užd.`;

  const dLukas = BosasEduGate.getDebtSummary('lukas');
  lukasDebtRow.classList.toggle('hidden', !(dLukas.active && dLukas.remaining > 0));
  if (dLukas.active) lukasDebtCount.textContent = `${dLukas.remaining} užd.`;
}

function renderSkinsPanel(bucket) {
  if (!skinsGrid || !skinsTotalPoints) return;
  const pts = getAccumulatedPoints(bucket);
  skinsTotalPoints.textContent = `Sukaupta: ${pts.toLocaleString('lt-LT')} tšk.`;
  skinsGrid.innerHTML = '';

  const curSkinDef = BALL_SKINS[bucket.selectedSkin || 'chrome'];
  const effectiveSelected =
    curSkinDef && pts >= curSkinDef.unlockPoints ? curSkinDef.id : 'chrome';

  for (const skin of BALL_SKIN_LIST) {
    const unlocked = pts >= skin.unlockPoints;
    const selected = effectiveSelected === skin.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.disabled = !unlocked;
    btn.className = `skin-card${selected ? ' is-selected' : ''}`;
    btn.innerHTML = `
      <span class="skin-icon">${skin.icon}</span>
      <strong>${skin.name}</strong>
      <small>${
        selected
          ? '✓ Aktyvus'
          : unlocked
          ? 'Pasirinkti'
          : `🔒 ${skin.unlockPoints.toLocaleString('lt-LT')} tšk.`
      }</small>
    `;
    if (unlocked) {
      btn.addEventListener('click', () => {
        saveData[currentProfile].selectedSkin = skin.id;
        persistSaveData(saveData);
        renderSkinsPanel(saveData[currentProfile]);
      });
    }
    skinsGrid.appendChild(btn);
  }
}

function renderTablesMenu() {
  if (!currentProfile) return;
  saveData = loadSaveData();
  const bucket = saveData[currentProfile] || createEmptyBucket();
  const accumulatedPts = getAccumulatedPoints(bucket);
  tablesBestOverall.textContent = `${accumulatedPts.toLocaleString('lt-LT')} tšk.`;
  renderSkinsPanel(bucket);
  tablesGrid.innerHTML = '';

  for (const tbl of TABLES) {
    const unlocked = isTableUnlocked(tbl, bucket);
    const unlockCost = Number(tbl.unlockCost) || 0;
    const lockPct = unlockCost > 0 ? Math.min(100, Math.round((accumulatedPts / unlockCost) * 100)) : 100;
    const best = Number(bucket.bestScores?.[tbl.id]) || 0;
    const bossName = tbl.geometry?.boss?.name || 'Stalo Bosas';
    const prog = bucket.tableProgress?.[tbl.id] || {
      maxMissions: 0,
      secretFound: false,
      secretRoomsFound: [],
      bossDefeated: false
    };
    const foundRoomsCount = Math.min(
      2,
      Array.isArray(prog.secretRoomsFound) && prog.secretRoomsFound.length > 0
        ? prog.secretRoomsFound.length
        : prog.secretFound
        ? 1
        : 0
    );
    const topList = Array.isArray(bucket.topScores?.[tbl.id]) ? bucket.topScores[tbl.id] : [];
    const topHtml =
      topList.length > 0
        ? `<ol class="table-top5-list">${topList
            .map(
              (entry, idx) =>
                `<li><span>#${idx + 1} (${entry.date || '—'})</span><strong>${entry.score.toLocaleString('lt-LT')} tšk.</strong></li>`
            )
            .join('')}</ol>`
        : '<div class="table-top5-empty">Dar nėra įrašytų rezultatų</div>';

    const card = document.createElement('article');
    card.className = `table-card glass-panel${unlocked ? '' : ' is-locked'}`;
    card.style.borderColor = unlocked ? `${tbl.theme?.primary || '#38bdf8'}77` : 'rgba(148,163,184,0.28)';

    card.innerHTML = `
      <div class="table-card-top">
        <span class="table-card-badge">${tbl.badge || '3 AUKŠTAI'}</span>
        <span class="table-diff-pill">${tbl.difficulty || ''}</span>
      </div>
      <h3>${tbl.name}</h3>
      <p>${tbl.subtitle || ''}</p>
      <div class="table-features">
        <span>${getTableFloors(tbl).length} aukštai (${tbl.geometry?.width || 800}×${tbl.geometry?.height || 2200})</span>
        <span>${(tbl.geometry?.ramps || []).length} rampos</span>
        <span>Bosas: ${bossName}</span>
      </div>
      <div class="table-collection-pill">
        🏆 Misijos: ${prog.maxMissions}/4 • 🗝️ Slapti kambariai: ${foundRoomsCount}/2
      </div>
      <div class="table-best-row">
        <span>🏆 Geriausias rekordas:</span>
        <strong>${best.toLocaleString('lt-LT')} tšk.</strong>
      </div>
      <div class="table-top5-box">
        <div class="table-top5-title">TOP 5 REKORDŲ LENTELĖ</div>
        ${topHtml}
      </div>
      ${
        unlocked
          ? ''
          : `<div class="table-lock-progress">
              <div class="table-lock-note">🔒 ${Math.min(accumulatedPts, unlockCost).toLocaleString('lt-LT')} / ${unlockCost.toLocaleString('lt-LT')} tšk.</div>
              <div class="table-lock-bar"><div class="table-lock-fill" style="width:${lockPct}%"></div></div>
            </div>`
      }
      <button type="button" ${unlocked ? '' : 'disabled'} class="select-profile-btn ${currentProfile === 'linas' ? 'btn-linas' : 'btn-lukas'}">
        ${unlocked ? '🚀 ŽAISTI STALĄ (3 UŽD.)' : '🔒 STALAS UŽRAKINTAS'}
      </button>
    `;
    const btn = card.querySelector('button');
    if (unlocked) {
      btn.addEventListener('click', () => requestStartTable(tbl));
    }
    tablesGrid.appendChild(card);
  }
}

function enterTablesMenu() {
  stopLoop();
  document.body.classList.remove('is-playing');
  secretRoomManager.active = false;
  secretRoomExitBanner = null;
  powerManager.clear(physics);
  quizModalOpen = false;
  victoryOverlayActive = false;
  victoryAutoTimer = 0;
  victoryOverlay?.classList.add('hidden');
  renderer.resetVictoryCelebration();
  playtimeTimer.setActiveGameplay(false);
  modalSummary.classList.add('hidden');
  renderTablesMenu();
  showScreen('tables');
}

function abortToProfileScreen() {
  stopLoop();
  document.body.classList.remove('is-playing');
  releaseAllInputs();
  secretRoomManager.active = false;
  secretRoomExitBanner = null;
  powerManager.clear(physics);
  quizModalOpen = false;
  victoryOverlayActive = false;
  victoryAutoTimer = 0;
  victoryOverlay?.classList.add('hidden');
  renderer.resetVictoryCelebration();
  playtimeTimer.setActiveGameplay(false);
  playtimeTimer.clearActiveChild();
  currentProfile = null;
  activeTable = null;
  physics = null;
  missionManager = null;
  modalSummary.classList.add('hidden');
  refreshProfileCards();
  showScreen('profiles');
}

// ==================== PROFILIS IR ŽINIŲ VARTAI ====================
function selectProfile(profileId) {
  document.body.classList.remove('is-playing');
  currentProfile = profileId;
  const label = PROFILES[profileId]?.label || profileId;
  uiActiveProfile.textContent = `👤 ${label}`;

  const allowed = playtimeTimer.setActiveChild(profileId);
  if (!allowed) return;

  const hasDebt = BosasEduGate.enforcePendingDebt(profileId, () => {
    refreshProfileCards();
    enterTablesMenu();
  });

  if (!hasDebt) {
    enterTablesMenu();
  }
}

function requestStartTable(table) {
  if (!currentProfile) return;
  if (playtimeTimer.isLocked()) {
    playtimeTimer.openModal(true);
    return;
  }
  modalSummary.classList.add('hidden');
  BosasEduGate.requireGate(currentProfile, 3, 'Pinbolo paleidimas', () => {
    startTableGame(table);
  });
}

// ==================== ŽAIDIMO PALEIDIMAS IR PABAIGA ====================
function startTableGame(table) {
  activeTable = table || getTableById();
  physics = new PinballPhysics(activeTable);
  missionManager = new MissionManager(activeTable);
  missionManager.syncPhysicsFlags(physics);
  secretRoomManager.active = false;
  powerManager.clear(physics);

  camera = new PinballCamera(
    activeTable.geometry?.width || TABLE_WIDTH,
    activeTable.geometry?.height || TABLE_HEIGHT,
    activeTable.floorZones || null
  );

  score = 0;
  multiplierState.resetOnBallLoss();
  ballsRemaining = 3;
  hasLaunchedFirstBall = false;
  nextBallDelay = 0;
  bumperCombo = 0;
  bumperComboTimer = 0;
  rampCombo = 0;
  rampComboTimer = 0;
  spinnerMultAccum = 0;
  spinnerLastHalfTurns.clear();
  gamePaused = false;
  gameFinishing = false;
  quizModalOpen = false;
  victoryOverlayActive = false;
  victoryAutoTimer = 0;
  victoryOverlay?.classList.add('hidden');
  secretRoomExitBanner = null;
  renderer.popups = [];
  renderer.particles = [];
  renderer.shockwaves = [];
  renderer.resetVictoryCelebration();
  dmd.reset(0);
  dmd.pushBanner(`🚀 ${activeTable.name.toUpperCase()}`, activeTable.theme?.primary || '#38bdf8', 2.0);

  releaseAllInputs();
  physics.spawnBall();

  showScreen('game');
  if (playingTableTitle) {
    playingTableTitle.textContent = activeTable.name;
  }
  resizeCanvas();
  requestAnimationFrame(() => resizeCanvas());
  camera.snapToBottom();
  updateHUD();

  playtimeTimer.setActiveGameplay(true);
  startLoop();
}

function finishGameWithGate(showSummaryAfter) {
  if (gameFinishing) return;
  gameFinishing = true;
  gamePaused = true;
  document.body.classList.remove('is-playing');
  secretRoomManager.active = false;
  powerManager.clear(physics);
  quizModalOpen = false;
  victoryOverlayActive = false;
  victoryAutoTimer = 0;
  victoryOverlay?.classList.add('hidden');
  renderer.resetVictoryCelebration();
  releaseAllInputs();
  stopLoop();

  if (!currentProfile) {
    enterTablesMenu();
    return;
  }

  BosasEduGate.requireGate(currentProfile, 3, 'Rezultato įrašymas', () => {
    const finalScore = Math.floor(score);
    const bucket = saveData[currentProfile] || createEmptyBucket();
    const prevAccumulated = getAccumulatedPoints(bucket);
    const prevBest = Number(bucket.bestScores?.[activeTable.id]) || 0;
    const isNewRecord = finalScore > prevBest && finalScore > 0;
    if (finalScore > prevBest) {
      bucket.bestScores[activeTable.id] = finalScore;
    }
    if (finalScore > 0) {
      if (!bucket.topScores) bucket.topScores = {};
      const list = Array.isArray(bucket.topScores[activeTable.id]) ? bucket.topScores[activeTable.id] : [];
      const todayStr = new Date().toISOString().slice(0, 10);
      list.push({ score: finalScore, date: todayStr });
      list.sort((a, b) => b.score - a.score);
      bucket.topScores[activeTable.id] = list.slice(0, 5);
    }
    bucket.totalGames = (bucket.totalGames || 0) + 1;
    bucket.totalPointsEarned = (bucket.totalPointsEarned || 0) + finalScore;
    bucket.missionsCompleted = Math.max(
      bucket.missionsCompleted || 0,
      missionManager?.completedCount || 0
    );
    saveData[currentProfile] = bucket;
    saveTableCollectionProgress();

    playtimeTimer.setActiveGameplay(false);
    refreshProfileCards();

    if (showSummaryAfter && !playtimeTimer.isLocked()) {
      const updatedBucket = saveData[currentProfile] || bucket;
      const prog = updatedBucket.tableProgress?.[activeTable.id] || {};
      const sessionMissions = Math.min(4, missionManager?.completedCount || 0);
      const foundRoomsCount = Math.min(
        2,
        Array.isArray(prog.secretRoomsFound) && prog.secretRoomsFound.length > 0
          ? prog.secretRoomsFound.length
          : prog.secretFound
          ? 1
          : 0
      );
      const newAccumulated = getAccumulatedPoints(updatedBucket);
      const newlyUnlocked = TABLES.find(
        (t) =>
          Number(t.unlockCost) > 0 &&
          prevAccumulated < Number(t.unlockCost) &&
          newAccumulated >= Number(t.unlockCost)
      );
      const nextLocked = TABLES.find((t) => !isTableUnlocked(t, updatedBucket));

      summaryTableName.textContent = activeTable.name;
      summaryScoreValue.textContent = finalScore.toLocaleString('lt-LT');
      summaryBestValue.textContent = `${Math.max(prevBest, finalScore).toLocaleString('lt-LT')} tšk.`;
      summaryRecordBadge.classList.toggle('hidden', !isNewRecord);
      if (summaryMissionsValue) {
        summaryMissionsValue.textContent = `${sessionMissions} / 4`;
      }
      if (summarySecretsValue) {
        summarySecretsValue.textContent = `${foundRoomsCount} / 2`;
      }
      if (summaryUnlockedNow) {
        if (newlyUnlocked) {
          summaryUnlockedNow.textContent = `🎉 Atrakintas naujas stalas: ${newlyUnlocked.name}!`;
          summaryUnlockedNow.classList.remove('hidden');
        } else {
          summaryUnlockedNow.classList.add('hidden');
        }
      }
      if (summaryUnlockLabel && summaryUnlockPoints && summaryUnlockFill) {
        if (nextLocked) {
          const unlockCost = Number(nextLocked.unlockCost) || 0;
          const remaining = Math.max(0, unlockCost - newAccumulated);
          const pct = unlockCost > 0 ? Math.min(100, Math.round((newAccumulated / unlockCost) * 100)) : 100;
          summaryUnlockLabel.textContent = `🔒 Iki „${nextLocked.name}“ liko ${remaining.toLocaleString('lt-LT')} tšk.`;
          summaryUnlockPoints.textContent = `${newAccumulated.toLocaleString('lt-LT')} / ${unlockCost.toLocaleString('lt-LT')} tšk.`;
          summaryUnlockFill.style.width = `${pct}%`;
        } else {
          summaryUnlockLabel.textContent = '🔓 Visi 3 pinbolo stalai atrakinti!';
          summaryUnlockPoints.textContent = `Sukaupta: ${newAccumulated.toLocaleString('lt-LT')} tšk.`;
          summaryUnlockFill.style.width = '100%';
        }
      }

      document.body.classList.remove('is-playing');
      modalSummary.classList.remove('hidden');
    } else if (!playtimeTimer.isLocked()) {
      enterTablesMenu();
    }
  });
}

function handleEndTableClick() {
  if (!physics || gameFinishing) return;
  if (!hasLaunchedFirstBall) {
    stopLoop();
    releaseAllInputs();
    playtimeTimer.setActiveGameplay(false);
    enterTablesMenu();
    return;
  }
  finishGameWithGate(false);
}

// ==================== 5–10 KLAUSIMŲ GALIŲ VIKTORINA ====================
function openQuizHoleBonus(sinkholeId, ballX, ballY) {
  if (!currentProfile || quizModalOpen) {
    physics?.releaseSinkhole(sinkholeId);
    return;
  }
  quizModalOpen = true;
  releaseAllInputs();

  powerQuizUI.open(currentProfile, (result) => {
    quizModalOpen = false;
    if (result?.bonusPoints > 0) {
      score += result.bonusPoints;
      renderer.addPopup(ballX, ballY, `+${result.bonusPoints} VIKTORINA!`, '#4ade80');
    }
    if (result?.powerId && physics) {
      const pDef = powerManager.activate(result.powerId, physics);
      if (pDef) {
        const cx = physics.playCenterX ?? 372;
        renderer.addPopup(cx, 420, `${pDef.icon} ${pDef.name.toUpperCase()}!`, pDef.color);
        renderer.spawnBurst(cx, 420, pDef.color, 22);
        renderer.triggerLightShow(pDef.id === 'rainbow_multiball' ? 'strobe' : 'flash', pDef.color, 2.2, 420);
        dmd.pushBanner(`${pDef.icon} ${pDef.name.toUpperCase()} ACTIVE!`, pDef.color, 2.8);
        audio.playQuizFanfare(pDef.id === 'rainbow_multiball');
      }
    } else if (result?.bonusPoints > 0) {
      audio.playQuizFanfare(false);
    }
    if (physics) {
      physics.setQuizCooldown(sinkholeId, QUIZ_HOLE_COOLDOWN);
      physics.releaseSinkhole(sinkholeId);
    }
  });
}

function formatCooldownClock(seconds) {
  const total = Math.max(0, Math.ceil(Number(seconds) || 0));
  const mins = Math.floor(total / 60);
  const secs = String(total % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

function openVictoryOverlay(bossName, newLoop, victoryBonus, bossX, bossY) {
  victoryOverlayActive = true;
  victoryAutoTimer = VICTORY_AUTO_DURATION;
  releaseAllInputs();
  renderer.triggerVictoryCelebration(bossX, bossY, 5.5);
  audio.playVictoryFanfare();

  if (victoryBossDesc) {
    victoryBossDesc.textContent = `Įveikėte visas 4 misijas ir nugalėjote ${bossName}!`;
  }
  if (victoryBonusPill) {
    victoryBonusPill.textContent = `+${Math.floor(victoryBonus).toLocaleString('lt-LT')} tšk.`;
  }
  if (victoryLoopPill) {
    victoryLoopPill.textContent = `🔥 PRASIDEDA ${newLoop} RATAS + WIZARD MODE (×3)!`;
  }
  if (victoryCountdown) {
    victoryCountdown.textContent = `Tęsiama automatiškai po ${Math.ceil(victoryAutoTimer)}...`;
  }
  victoryOverlay?.classList.remove('hidden');
  dmd.pushBanner(`🏆 STALAS ĮVEIKTAS! R${newLoop} + WIZARD ×3!`, '#fde047', 4.5);
}

function closeVictoryOverlay() {
  if (!victoryOverlayActive) return;
  victoryOverlayActive = false;
  victoryAutoTimer = 0;
  victoryOverlay?.classList.add('hidden');
  renderer.windDownVictoryCelebration();
  dmd.pushBanner(`👑 R${missionManager?.loop || 2} • WIZARD MODE (×3)!`, '#fde047', 2.4);
}

// ==================== SLAPTASIS KAMBARYS ====================
function enterSecretRoom(sinkholeId, forcedRoomId = null) {
  if (!activeTable || secretRoomManager.active) return;
  secretRoomExitBanner = null;
  const targetRoomId = forcedRoomId || activeTable.secretRoom;
  const savedCount = Math.min(
    MAX_ACTIVE_BALLS,
    Math.max(1, physics ? physics.getActiveBallCount() : 1)
  );
  const roomDef = secretRoomManager.enter(targetRoomId, sinkholeId, savedCount);
  saveTableCollectionProgress({ secretFound: true, secretRoomId: roomDef.id });
  releaseAllInputs();
  camera.setTableBounds(roomDef.geometry.width, roomDef.geometry.height);
  camera.centerOnRoom();
  renderer.triggerScreenStrobe('#22c55e', 0.8);
  dmd.reset(score);
  dmd.pushBanner(`🗝️ ${roomDef.name.toUpperCase()}`, '#22c55e', 1.2);
  audio.playSecretPortal();
}

function exitSecretRoom(summary) {
  score += summary.roomScore;
  camera.setTableBounds(
    activeTable.geometry?.width || TABLE_WIDTH,
    activeTable.geometry?.height || TABLE_HEIGHT,
    activeTable.floorZones || null
  );
  releaseAllInputs();

  if (missionManager && physics) {
    const mRes = missionManager.handleEvent(
      { type: 'secret_room_completed', roomId: summary.roomId },
      physics
    );
    if (mRes?.missionCompleted) {
      saveMissionProgress();
      score += mRes.bonus;
    }
  }
  const returnSh = summary.returnSinkholeId
    ? physics?.sinkholes?.find((s) => s.id === summary.returnSinkholeId)
    : null;
  if (physics && summary.returnSinkholeId) {
    physics.releaseSinkhole(summary.returnSinkholeId);
  }
  const cx = physics?.playCenterX ?? 372;
  if (physics) {
    const targetCount = Math.min(
      MAX_ACTIVE_BALLS,
      Math.max(1, summary.savedMainBallCount || 1)
    );
    while (physics.balls.length > targetCount) {
      const idx = physics.balls.findIndex((b) => !b.capturedBy);
      physics.balls.splice(idx >= 0 ? idx : physics.balls.length - 1, 1);
    }
    if (physics.balls.length === 0) {
      physics.spawnBall(returnSh?.x ?? cx, (returnSh?.y ?? 580) + 42, {
        vx: 140,
        vy: 300
      });
    }
  }
  const returnY = returnSh?.y ?? physics?.balls[0]?.y ?? 620;
  camera.snapToY(returnY);

  const roomScore = Math.floor(summary.roomScore || 0);
  const allBonus = Math.floor(summary.clearedAllBonus || 5000);
  secretRoomExitBanner = {
    roomName: summary.roomName || 'Slaptas kambarys',
    roomScore,
    clearedAll: Boolean(summary.clearedAll),
    clearedAllBonus: allBonus,
    timer: 2.2,
    maxTimer: 2.2
  };

  if (summary.clearedAll) {
    renderer.addPopup(returnSh?.x ?? cx, returnY - 48, `★ VISI TAIKINIAI +${allBonus.toLocaleString('lt-LT')}!`, '#fde047', 1.25);
  }
  renderer.addPopup(returnSh?.x ?? cx, returnY - 12, `🗝️ +${roomScore.toLocaleString('lt-LT')}!`, '#4ade80', 1.15);
  dmd.pushBanner(`🗝️ SLAPTAS KAMBARYS BAIGTAS! +${roomScore.toLocaleString('lt-LT')} TŠK.`, '#4ade80', 2.2);
  audio.playMission();
}

function saveTableCollectionProgress(opts = {}) {
  if (!currentProfile || !activeTable) return;
  const bucket = saveData[currentProfile] || createEmptyBucket();
  if (!bucket.tableProgress) bucket.tableProgress = {};
  const prev = bucket.tableProgress[activeTable.id] || {
    maxMissions: 0,
    secretFound: false,
    secretRoomsFound: [],
    bossDefeated: false
  };
  const roomSet = new Set(Array.isArray(prev.secretRoomsFound) ? prev.secretRoomsFound : []);
  if (opts.secretRoomId) roomSet.add(opts.secretRoomId);
  else if (opts.secretFound && roomSet.size === 0 && activeTable.secretRoom) {
    roomSet.add(activeTable.secretRoom);
  }
  bucket.tableProgress[activeTable.id] = {
    maxMissions: Math.max(prev.maxMissions, Math.min(4, missionManager?.completedCount || 0)),
    secretFound: prev.secretFound || Boolean(opts.secretFound) || roomSet.size > 0,
    secretRoomsFound: [...roomSet],
    bossDefeated: prev.bossDefeated || Boolean(opts.bossDefeated)
  };
  bucket.missionsCompleted = Math.max(
    bucket.missionsCompleted || 0,
    missionManager?.completedCount || 0
  );
  saveData[currentProfile] = bucket;
  persistSaveData(saveData);
}

function saveMissionProgress() {
  saveTableCollectionProgress({
    bossDefeated: Boolean(missionManager?.wizardMode.active)
  });
}

// ==================== VALDYMAS (KLAVIATŪRA + TOUCH/POINTER) ====================
function getActiveFlipperState() {
  const leftFromPointers = [...activeCanvasPointers.values()].some((p) => p.role === 'left');
  const rightFromPointers = [...activeCanvasPointers.values()].some((p) => p.role === 'right');
  const plungerFromPointers = [...activeCanvasPointers.values()].some((p) => p.role === 'plunger');

  const leftActive =
    keyState.leftArrow || keyState.keyA || activeButtonTouches.has('left') || leftFromPointers;
  const rightActive =
    keyState.rightArrow || keyState.keyD || activeButtonTouches.has('right') || rightFromPointers;
  const plungerActive =
    keyState.plunger || activeButtonTouches.has('plunger') || plungerFromPointers;

  return { leftActive, rightActive, plungerActive };
}

function syncInputToPhysics() {
  const targetPhys = secretRoomManager.active ? secretRoomManager.physics : physics;
  if (!targetPhys) return;

  const { leftActive, rightActive, plungerActive } = getActiveFlipperState();
  const prevLeft = targetPhys.leftPressed;
  const prevRight = targetPhys.rightPressed;
  targetPhys.setFlippers(leftActive, rightActive);

  if (leftActive && !prevLeft) {
    audio.playFlipperUp();
    if (secretRoomManager.active) secretRoomManager.handleFlipperPress('left');
  } else if (!leftActive && prevLeft) {
    audio.playFlipperDown();
  }
  if (rightActive && !prevRight) {
    audio.playFlipperUp();
    if (secretRoomManager.active) secretRoomManager.handleFlipperPress('right');
  } else if (!rightActive && prevRight) {
    audio.playFlipperDown();
  }

  touchLeftBtn.classList.toggle('is-active', leftActive);
  touchRightBtn.classList.toggle('is-active', rightActive);
  touchPlungerBtn.classList.toggle('is-active', plungerActive);

  if (!secretRoomManager.active && targetPhys.hasPlunger) {
    if (plungerActive && !targetPhys.plunger.charging) {
      targetPhys.setPlungerCharging(true);
    } else if (!plungerActive && targetPhys.plunger.charging) {
      targetPhys.releasePlunger();
    }
  }
}

function releaseAllInputs() {
  keyState.leftArrow = false;
  keyState.keyA = false;
  keyState.rightArrow = false;
  keyState.keyD = false;
  keyState.plunger = false;
  activeCanvasPointers.clear();
  activeButtonTouches.clear();
  touchLeftBtn?.classList.remove('is-active');
  touchRightBtn?.classList.remove('is-active');
  touchPlungerBtn?.classList.remove('is-active');
  for (const p of [physics, secretRoomManager.physics]) {
    if (p) {
      p.setFlippers(false, false);
      p.setPlungerCharging(false);
      p.setPlungerPull(0);
    }
  }
}

function triggerNudge() {
  const targetPhys = secretRoomManager.active ? secretRoomManager.physics : physics;
  if (!targetPhys || gamePaused || quizModalOpen || victoryOverlayActive || BosasEduGate.isGateOpen()) return;
  if (targetPhys.nudge(0, -1)) {
    camera.addShake(targetPhys.tilted ? 12 : 5, 0.22);
    audio.playNudge(targetPhys.tilted);
    if (targetPhys.tilted) {
      dmd.pushBanner('⚠️ TILT! MENTELĖS UŽBLOKUOTOS', '#ef4444', 2.6);
    }
    updateHUD();
  }
}

function isActiveGameplayInputAllowed() {
  return (
    document.body.classList.contains('is-playing') &&
    currentScreen === 'game' &&
    !gamePaused &&
    !quizModalOpen &&
    !victoryOverlayActive &&
    !BosasEduGate.isGateOpen() &&
    !playtimeTimer.isLocked() &&
    modalSummary.classList.contains('hidden')
  );
}

window.addEventListener('keydown', (e) => {
  if (!isActiveGameplayInputAllowed()) return;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
    e.preventDefault();
  }
  if (e.repeat) return;

  if (e.key === 'ArrowLeft') keyState.leftArrow = true;
  else if (e.key === 'a' || e.key === 'A') keyState.keyA = true;
  else if (e.key === 'ArrowRight') keyState.rightArrow = true;
  else if (e.key === 'd' || e.key === 'D') keyState.keyD = true;
  else if (e.key === ' ' || e.key === 'ArrowDown') keyState.plunger = true;
  else if (e.key === 'ArrowUp' || e.key === 'Shift') triggerNudge();

  syncInputToPhysics();
});

window.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowLeft') keyState.leftArrow = false;
  else if (e.key === 'a' || e.key === 'A') keyState.keyA = false;
  else if (e.key === 'ArrowRight') keyState.rightArrow = false;
  else if (e.key === 'd' || e.key === 'D') keyState.keyD = false;
  else if (e.key === ' ' || e.key === 'ArrowDown') keyState.plunger = false;
  syncInputToPhysics();
});

window.addEventListener('blur', releaseAllInputs);

canvas.addEventListener('pointerdown', (e) => {
  if (!isActiveGameplayInputAllowed() || !physics) return;
  e.preventDefault();
  canvas.setPointerCapture?.(e.pointerId);

  const rect = canvas.getBoundingClientRect();
  const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
  const relY = (e.clientY - rect.top) / Math.max(1, rect.height);

  if (!secretRoomManager.active && physics.hasBallWaitingInPlunger() && relX > 0.78 && relY > 0.55) {
    activeCanvasPointers.set(e.pointerId, { role: 'plunger', startY: e.clientY });
  } else if (relX < 0.5) {
    activeCanvasPointers.set(e.pointerId, { role: 'left', startY: e.clientY });
  } else {
    activeCanvasPointers.set(e.pointerId, { role: 'right', startY: e.clientY });
  }
  syncInputToPhysics();
});

canvas.addEventListener('pointermove', (e) => {
  const entry = activeCanvasPointers.get(e.pointerId);
  if (!entry || entry.role !== 'plunger' || !physics || secretRoomManager.active) return;
  const dragDist = Math.max(0, e.clientY - entry.startY);
  if (dragDist > 8) {
    physics.setPlungerCharging(false);
    physics.setPlungerPull(Math.min(1, dragDist / 110));
  }
});

function handleCanvasPointerUp(e) {
  if (!activeCanvasPointers.has(e.pointerId)) return;
  const entry = activeCanvasPointers.get(e.pointerId);
  activeCanvasPointers.delete(e.pointerId);
  if (entry.role === 'plunger' && physics && !secretRoomManager.active && physics.plunger.pull > 0.05) {
    physics.releasePlunger();
  }
  syncInputToPhysics();
}

canvas.addEventListener('pointerup', handleCanvasPointerUp);
canvas.addEventListener('pointercancel', handleCanvasPointerUp);

function bindTouchButton(btn, role) {
  btn.addEventListener('pointerdown', (e) => {
    if (!isActiveGameplayInputAllowed()) return;
    e.preventDefault();
    btn.setPointerCapture?.(e.pointerId);
    activeButtonTouches.add(role);
    syncInputToPhysics();
  });
  const end = (e) => {
    if (activeButtonTouches.has(role)) {
      e.preventDefault();
    }
    activeButtonTouches.delete(role);
    syncInputToPhysics();
  };
  btn.addEventListener('pointerup', end);
  btn.addEventListener('pointercancel', end);
}

bindTouchButton(touchLeftBtn, 'left');
bindTouchButton(touchRightBtn, 'right');
bindTouchButton(touchPlungerBtn, 'plunger');
touchNudgeBtn.addEventListener('pointerdown', (e) => {
  if (!isActiveGameplayInputAllowed()) return;
  e.preventDefault();
  triggerNudge();
});

// ==================== ŽAIDIMO CIKLAS IR HUD ====================
function resizeCanvas() {
  if (!canvasWrap) return;
  const rect = canvasWrap.getBoundingClientRect();
  const w = Math.max(240, Math.floor(rect.width));
  const h = Math.max(320, Math.floor(rect.height));
  const rawDpr = window.devicePixelRatio || 1;
  const dpr = Math.min(rawDpr, w * h >= 260000 || rawDpr > 2 ? 1.5 : 2);

  currentDpr = dpr;
  canvasViewW = w;
  canvasViewH = h;

  const targetW = Math.floor(w * dpr);
  const targetH = Math.floor(h * dpr);
  if (canvas.width !== targetW) canvas.width = targetW;
  if (canvas.height !== targetH) canvas.height = targetH;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  camera.resize(w, h);
  dmd.resize();
}

window.addEventListener('resize', () => {
  if (currentScreen === 'game') resizeCanvas();
});

if (typeof ResizeObserver !== 'undefined' && canvasWrap) {
  const wrapResizeObserver = new ResizeObserver(() => {
    if (currentScreen === 'game') resizeCanvas();
  });
  wrapResizeObserver.observe(canvasWrap);
}

function getEffectiveMultiplier() {
  return multiplierState.getEffective(
    Boolean(missionManager?.wizardMode.active),
    powerManager.getScoreMultiplier()
  );
}

function addScore(basePoints, x = null, y = null, color = '#fde047') {
  const pts = Math.round(basePoints * getEffectiveMultiplier());
  if (pts <= 0) return;
  score += pts;
  if (x !== null && y !== null) {
    renderer.addPopup(x, y - 10, `+${pts}`, color);
  }
}

function handlePhysicsEvents(events) {
  for (const ev of events) {
    switch (ev.type) {
      case 'plunger_launch':
        hasLaunchedFirstBall = true;
        audio.playPlungerRelease(ev.power);
        renderer.spawnBurst(physics?.plunger?.x ?? 748, (physics?.height ?? 2200) - 200, '#38bdf8', 10);
        break;
      case 'bumper':
        addScore(ev.score, ev.x, ev.y, '#f472b6');
        camera.addShake(4.5, 0.13);
        renderer.spawnShockwave(ev.x, ev.y, '#f472b6', 95);
        renderer.spawnBurst(ev.x, ev.y, '#fde047', 10);
        renderer.triggerLightShow('flash', '#f472b6', 0.45, ev.y);
        audio.playBumper(bumperCombo);
        bumperCombo = Math.min(6, bumperCombo + 1);
        bumperComboTimer = 1.6;
        break;
      case 'slingshot':
        addScore(ev.score, ev.x, ev.y, '#38bdf8');
        renderer.spawnShockwave(ev.x, ev.y, '#38bdf8', 70);
        renderer.triggerLightShow('flash', '#38bdf8', 0.38, ev.y);
        audio.playSlingshot();
        break;
      case 'kickback':
        addScore(ev.score, ev.x, ev.y, '#38bdf8');
        renderer.addPopup(ev.x + 24, ev.y, 'KICKBACK!', '#7dd3fc');
        renderer.spawnBurst(ev.x + 20, ev.y, '#38bdf8', 12);
        audio.playKickback();
        break;
      case 'boost_pad':
        addScore(ev.score, ev.x, ev.y, ev.color || '#22d3ee');
        renderer.addPopup(ev.x, ev.y - 22, '⚡ TURBO!', ev.color || '#22d3ee', 1.15);
        renderer.spawnShockwave(ev.x, ev.y, ev.color || '#22d3ee', 105);
        renderer.spawnBurst(ev.x, ev.y, '#67e8f9', 14);
        renderer.triggerLightShow('chase_up', ev.color || '#22d3ee', 0.55, ev.y);
        audio.playRampWhoosh();
        break;
      case 'gear_hit':
        addScore(ev.score, ev.x, ev.y, '#fbbf24');
        renderer.spawnBurst(ev.x, ev.y, '#fbbf24', 6);
        audio.playDropTarget();
        break;
      case 'post_hit':
        addScore(ev.score, ev.x, ev.y, '#10b981');
        renderer.spawnBurst(ev.x, ev.y, '#10b981', 5);
        audio.playDropTarget();
        break;
      case 'center_post_up':
        renderer.addPopup(ev.x, ev.y - 24, `🛡️ STULPELIS ${ev.duration}s!`, '#fbbf24');
        renderer.spawnShockwave(ev.x, ev.y, '#fbbf24', 90);
        dmd.pushBanner('🛡️ CENTER POST UP (15s)!', '#fbbf24', 2.0);
        audio.playCenterPost(true);
        break;
      case 'center_post_down':
        audio.playCenterPost(false);
        break;
      case 'center_post_save':
        addScore(ev.score, ev.x, ev.y, '#fde047');
        renderer.addPopup(ev.x, ev.y - 18, '🛡️ IŠGELBĖJO!', '#fde047');
        renderer.spawnBurst(ev.x, ev.y, '#fbbf24', 10);
        audio.playShieldSave();
        break;
      case 'captive_hit':
        addScore(ev.score, ev.x, ev.y, '#fbbf24');
        renderer.spawnBurst(ev.x, ev.y, '#fbbf24', 8);
        audio.playDropTarget();
        break;
      case 'captive_bell': {
        const mult = multiplierState.increment(ev.multBoost || 1);
        addScore(ev.score, ev.x, ev.y, '#fde047');
        renderer.addPopup(ev.x, ev.y - 22, `🔔 VARPAS! ×${mult}`, '#fde047');
        renderer.spawnShockwave(ev.x, ev.y, '#fbbf24', 95);
        dmd.pushBanner(`🔔 CAPTIVE BELL! ×${mult}`, '#fde047', 1.8);
        audio.playCaptiveBell();
        break;
      }
      case 'moving_target':
        addScore(ev.score, ev.x, ev.y, '#fde047');
        renderer.addPopup(ev.x, ev.y - 24, '💰 LOBIS!', '#fde047');
        renderer.spawnShockwave(ev.x, ev.y, '#fbbf24', 105);
        renderer.spawnBurst(ev.x, ev.y, '#fde047', 14);
        audio.playMovingTarget();
        break;
      case 'moving_toy_hit': {
        const icon = ev.kind === 'train' ? '🚂' : ev.kind === 'ufo' ? '🛸' : '🏴‍☠️';
        const strobeCol = ev.kind === 'ufo' ? '#34d399' : ev.kind === 'train' ? '#fbbf24' : '#f97316';
        const prevScore = score;
        addScore(ev.score);
        const pts = Math.round(score - prevScore);
        renderer.addPopup(ev.x, ev.y - 26, `+${pts.toLocaleString('lt-LT')} ${icon}!`, '#fde047', 1.22);
        renderer.spawnShockwave(ev.x, ev.y, strobeCol, 130);
        renderer.spawnBurst(ev.x, ev.y, '#fde047', 16);
        renderer.triggerScreenStrobe(strobeCol, 0.55);
        camera.addShake(7, 0.18);
        if (ev.kind === 'train') audio.playTrainWhistle();
        else if (ev.kind === 'ufo') audio.playUfoZap();
        else audio.playCannon();
        if (ev.unlockRoomId) {
          dmd.pushBanner(`${icon} ${ev.name.toUpperCase()} ${ev.hits}/${ev.hitsRequired}! SLAPTAS KAMBARYS!`, '#4ade80', 2.4);
          enterSecretRoom(null, ev.unlockRoomId);
        } else if (ev.recharging) {
          dmd.pushBanner(`${icon} ${ev.name.toUpperCase()} (⏳ ${formatCooldownClock(ev.roomCooldown)})`, strobeCol, 1.5);
        } else {
          dmd.pushBanner(`${icon} ${ev.name.toUpperCase()} ${ev.hits}/${ev.hitsRequired}!`, strobeCol, 1.8);
        }
        break;
      }
      case 'toy_pickup': {
        const prevScore = score;
        addScore(ev.score);
        const pts = Math.round(score - prevScore);
        renderer.addPopup(ev.x, ev.y - 16, `+${pts} ⭐!`, ev.color || '#34d399', 1.1);
        renderer.spawnBurst(ev.x, ev.y, ev.color || '#34d399', 10);
        audio.playRollover(3);
        break;
      }
      case 'ball_locked':
        addScore(ev.score, ev.x, ev.y, '#38bdf8');
        renderer.addPopup(ev.x, ev.y - 24, `🔒 LOCK ${ev.lockedCount}/${ev.maxLocks}`, '#7dd3fc');
        renderer.spawnShockwave(ev.x, ev.y, '#38bdf8', 95);
        dmd.pushBanner(`🔒 BALL ${ev.lockedCount}/${ev.maxLocks} LOCKED!`, '#38bdf8', 2.0);
        audio.playBallLock(ev.lockedCount);
        break;
      case 'ball_lock_multiball':
        addScore(ev.score, ev.x, ev.y, '#fde047');
        renderer.addPopup(ev.x, ev.y - 28, '🚀 3× LOCK MULTIBALL!', '#fde047');
        renderer.spawnShockwave(ev.x, ev.y, '#38bdf8', 160);
        renderer.triggerLightShow('strobe', '#38bdf8', 2.4, ev.y);
        dmd.pushBanner('🚀 3-BALL LOCK MULTIBALL!', '#fde047', 2.6);
        audio.playQuizFanfare(true);
        break;
      case 'kicker_capture':
        addScore(ev.score, ev.x, ev.y, '#f97316');
        renderer.spawnBurst(ev.x, ev.y, '#fbbf24', 8);
        break;
      case 'kicker_fire':
        addScore(ev.score, ev.x, ev.y, '#f97316');
        camera.addShake(6, 0.16);
        renderer.addPopup(ev.x, ev.y - 24, '🌋 KATAPULTA!', '#fde047');
        renderer.spawnShockwave(ev.x, ev.y, '#f97316', 120);
        renderer.spawnBurst(ev.x, ev.y, '#fde047', 16);
        renderer.triggerLightShow('flash', '#f97316', 0.5, ev.y);
        audio.playKickerBlast();
        break;
      case 'warp_ring_capture':
        addScore(ev.score, ev.x, ev.y, '#22d3ee');
        renderer.spawnBurst(ev.x, ev.y, '#22d3ee', 10);
        audio.playTeleport();
        break;
      case 'warp_ring_fire':
        addScore(ev.score, ev.x, ev.y, '#22d3ee');
        camera.addShake(6, 0.16);
        renderer.addPopup(ev.x, ev.y - 24, '🌀 WARP BOOST!', '#67e8f9', 1.2);
        renderer.spawnShockwave(ev.x, ev.y, '#22d3ee', 135);
        renderer.spawnBurst(ev.x, ev.y, '#67e8f9', 18);
        renderer.triggerScreenStrobe('#22d3ee', 0.45);
        dmd.pushBanner('🌀 WARP RING → REACTOR SHOT!', '#22d3ee', 1.8);
        audio.playKickerBlast();
        break;
      case 'loop_breaker':
        renderer.spawnBurst(ev.x, ev.y, '#38bdf8', 5);
        break;
      case 'teleport':
        addScore(ev.score, ev.x, ev.y, '#22d3ee');
        renderer.addPopup(ev.x, ev.y - 24, 'TELEPORTAS!', '#22d3ee');
        renderer.spawnShockwave(ev.x, ev.y, '#22d3ee', 110);
        dmd.pushBanner('🌀 TELEPORTAS!', '#22d3ee', 1.6);
        audio.playTeleport();
        break;
      case 'drop_target':
        addScore(ev.score, ev.x, ev.y, '#fbbf24');
        renderer.spawnBurst(ev.x, ev.y, '#fbbf24', 8);
        audio.playDropTarget();
        break;
      case 'drop_target_group': {
        const mult = multiplierState.increment(1);
        addScore(ev.score, ev.x || 400, ev.y || 900, '#fde047');
        renderer.addPopup(ev.x || 400, (ev.y || 900) - 24, `DAUGIKLIS ×${mult}!`, '#4ade80');
        dmd.pushBanner(`🎯 BANKAS NUVALYTAS! ×${mult}`, '#fbbf24', 2.0);
        audio.playQuizFanfare(false);
        break;
      }
      case 'rollover':
        addScore(ev.score, ev.x, ev.y, '#34d399');
        audio.playRollover(multiplierState.base);
        break;
      case 'rollover_group': {
        const mult = multiplierState.increment(1);
        addScore(ev.score, 372, 165, '#34d399');
        renderer.addPopup(372, 140, `DAUGIKLIS ×${mult}!`, '#4ade80');
        dmd.pushBanner(`⭐ DAUGIKLIS ×${mult}!`, '#34d399', 2.0);
        audio.playQuizFanfare(false);
        break;
      }
      case 'spinner_rev':
        addScore(ev.score, ev.x, ev.y, '#c084fc');
        spinnerMultAccum += 1;
        if (spinnerMultAccum >= 8) {
          spinnerMultAccum = 0;
          if (multiplierState.base < 5) {
            const mult = multiplierState.increment(1);
            renderer.addPopup(ev.x, ev.y - 22, `🌀 ORBITA ×${mult}!`, '#22d3ee');
            dmd.pushBanner(`🌀 SPINNER BOOST! ×${mult}`, '#22d3ee', 1.8);
          }
        }
        break;
      case 'sinkhole_capture':
        addScore(ev.score, ev.x, ev.y, '#c084fc');
        audio.playSecretPortal();
        break;
      case 'quiz_hole_enter':
        addScore(ev.score, ev.x, ev.y, '#fbbf24');
        openQuizHoleBonus(ev.id, ev.x, ev.y);
        break;
      case 'quiz_hole_recharging':
        score += Number(ev.score) || 500;
        renderer.addPopup(ev.x, ev.y - 16, `+${Number(ev.score) || 500} • ⏳ ${formatCooldownClock(ev.remaining)}`, '#fde68a');
        break;
      case 'shield_save':
        renderer.addPopup(ev.x, ev.y - 18, '🛡️ SKYDAS IŠGELBĖJO!', '#34d399');
        renderer.spawnShockwave(ev.x, ev.y, '#34d399', 90);
        audio.playShieldSave();
        break;
      case 'secret_portal_locked':
        addScore(ev.score, ev.x, ev.y, '#94a3b8');
        renderer.addPopup(ev.x, ev.y - 20, 'ĮVYKDYK 1–2 MISIJAS!', '#cbd5e1');
        break;
      case 'secret_portal_enter':
        addScore(ev.score, ev.x, ev.y, '#22c55e');
        enterSecretRoom(ev.id);
        break;
      case 'boss_bump':
        addScore(ev.score, ev.x, ev.y, '#fda4af');
        renderer.addPopup(ev.x, ev.y - 30, 'ĮVYKDYK 1–3 MISIJAS!', '#fda4af');
        audio.playBumper(0);
        break;
      case 'boss_shield_hit':
        addScore(ev.score, ev.x, ev.y, '#cbd5e1');
        renderer.addPopup(ev.x, ev.y - 24, 'SKYDAS!', '#cbd5e1');
        renderer.spawnBurst(ev.x, ev.y, '#cbd5e1', 8);
        audio.playDropTarget();
        break;
      case 'boss_hit':
        addScore(ev.score, ev.x, ev.y, '#f43f5e');
        camera.addShake(8, 0.2);
        renderer.spawnShockwave(ev.x, ev.y, '#f43f5e', 130);
        renderer.spawnBurst(ev.x, ev.y, '#fbbf24', 14);
        renderer.triggerLightShow('flash', '#f43f5e', 0.65, ev.y);
        audio.playBossHit(ev.hp);
        break;
      case 'boss_defeated':
        addScore(ev.score, ev.x, ev.y, '#fde047');
        camera.addShake(14, 0.4);
        renderer.spawnShockwave(ev.x, ev.y, '#fde047', 190);
        renderer.spawnBurst(ev.x, ev.y, '#fde047', 28);
        renderer.triggerLightShow('strobe', '#fde047', 2.4, ev.y);
        renderer.addPopup(ev.x, ev.y - 30, 'BOSAS NUGALĖTAS!', '#fde047');
        dmd.pushBanner('💥 BOSS DESTROYED!', '#fde047', 2.4);
        audio.playBossExplosion();
        break;
      case 'ramp_enter':
        audio.playRampWhoosh();
        renderer.addPopup(ev.x, ev.y - 24, 'RAMPA!', '#22d3ee');
        renderer.spawnBurst(ev.x, ev.y, '#22d3ee', 10);
        break;
      case 'ramp_exit':
        rampCombo += 1;
        rampComboTimer = 6.0;
        addScore(ev.score, ev.x, ev.y, '#22d3ee');
        renderer.spawnShockwave(ev.x, ev.y, '#34d399', 95);
        renderer.triggerLightShow('chase_up', '#22d3ee', 0.85, ev.y);
        if (rampCombo >= 2) {
          dmd.pushBanner(`🚀 RAMP COMBO ×${rampCombo}!`, '#22d3ee', 2.0);
        }
        audio.playQuizFanfare(false);
        break;
      case 'ball_drained':
        if (powerManager.isBallSaveActive()) {
          const cx = physics.playCenterX ?? 372;
          if (physics.getActiveBallCount() < MAX_ACTIVE_BALLS) {
            physics.spawnBall(cx, 340, {
              vx: (Math.random() - 0.5) * 260,
              vy: -120
            });
          }
          renderer.addPopup(cx, physics.height - 220, '🌈 BALL SAVE!', '#e879f9');
          dmd.pushBanner('🌈 BALL SAVE!', '#e879f9', 1.8);
          audio.playRampWhoosh();
          break;
        }
        audio.playDrain();
        if (physics.balls.length === 0) {
          ballsRemaining -= 1;
          multiplierState.resetOnBallLoss();
          bumperCombo = 0;
          rampCombo = 0;
          spinnerMultAccum = 0;
          powerManager.clear(physics);
          physics.tilted = false;
          physics.tiltWarnings = 0;
          if (missionManager?.wizardMode.active) {
            missionManager.wizardMode.active = false;
            physics.resetBoss();
            missionManager.currentIndex = 0;
            missionManager.progress = 0;
            missionManager.syncPhysicsFlags(physics);
          }
          if (ballsRemaining > 0) {
            dmd.pushBanner(`KAMUOLIUKAS ${4 - ballsRemaining} / 3`, '#38bdf8', 1.8);
            nextBallDelay = 0.7;
          } else {
            finishGameWithGate(true);
          }
        }
        break;
      case 'auto_unstuck':
        audio.playNudge(false);
        renderer.spawnBurst(ev.x, ev.y, '#38bdf8', 6);
        break;
      default:
        break;
    }

    // Aktyvių galių efektai (Ugnis / Žaibas)
    const pEffect = powerManager.handleEvent(ev, physics);
    if (pEffect.bonusScore > 0) {
      addScore(pEffect.bonusScore, null, null);
    }
    for (const pop of pEffect.popups) {
      renderer.addPopup(pop.x, pop.y, pop.text, pop.color);
    }
    if (pEffect.extraEvents.length > 0) {
      handlePhysicsEvents(pEffect.extraEvents);
    }

    // Misijų progresas
    if (missionManager && physics) {
      const mOutcome = missionManager.handleEvent(ev, physics);
      if (mOutcome?.missionCompleted) {
        const cx = physics.playCenterX ?? 372;
        saveMissionProgress();
        if (!mOutcome.wizardStarted) {
          addScore(mOutcome.bonus, cx, 420, '#4ade80');
          renderer.addPopup(cx, 370, 'MISIJA ĮVYKDYTA!', '#4ade80');
          if (mOutcome.nextMission?.type === 'secret_portal') {
            const portalLabel = missionManager.getSecretPortalHint
              ? missionManager.getSecretPortalHint(physics)
              : 'SLAPTAS PORTALAS';
            dmd.pushBanner(`🗝️ ${portalLabel} ATVIRAS! Šauk į žalią portalą!`, '#22c55e', 3.4);
          } else if (mOutcome.nextMission?.type === 'boss') {
            dmd.pushBanner('👾 BOSS VULNERABLE!', '#f43f5e', 2.5);
          } else {
            dmd.pushBanner(`✅ ${mOutcome.completedMission.title.toUpperCase()}!`, '#4ade80', 2.2);
          }
          audio.playQuizFanfare(false);
        }
      }
      if (mOutcome?.wizardStarted) {
        const cx = physics.playCenterX ?? 372;
        const victoryBonus = Number(mOutcome.victoryBonus) || BOSS_VICTORY_BONUS;
        score += victoryBonus;
        const bossName = mOutcome.bossName || physics.boss?.name || activeTable?.name || 'Stalo Bosas';
        const newLoop = mOutcome.newLoop || missionManager.loop || 2;
        renderer.addPopup(cx, 320, `🏆 +${victoryBonus.toLocaleString('lt-LT')} • WIZARD MODE!`, '#fde047', 1.25);
        openVictoryOverlay(bossName, newLoop, victoryBonus, physics.boss?.x ?? cx, physics.boss?.y ?? 280);
        updateHUD();
      }
    }
  }
}

function updateHUD() {
  hudScore.textContent = Math.floor(score).toLocaleString('lt-LT');
  hudMult.textContent = `×${getEffectiveMultiplier()}`;
  hudBalls.textContent = `${Math.max(0, ballsRemaining)} / 3`;

  const activePhys = secretRoomManager.active ? secretRoomManager.physics : physics;
  hudTilt.textContent = activePhys?.tilted ? 'TILT!' : `${activePhys?.tiltWarnings || 0} / 3`;

  if (secretRoomManager.active) {
    hudFloor.textContent = 'Slaptas';
  } else {
    const focusBall = camera.pickTargetBall(physics?.balls);
    if (focusBall) {
      const fl = getFloorForY(focusBall.y, camera.floors);
      hudFloor.textContent = focusBall.layer === 1 ? `${fl.name} (Rampa)` : fl.name;
    } else {
      hudFloor.textContent = '1 aukštas';
    }
  }

  plungerHintPill.classList.toggle(
    'hidden',
    secretRoomManager.active || !physics?.hasBallWaitingInPlunger()
  );

  // Aktyvi Kamuoliuko Galia
  const activePow = powerManager.getActivePower();
  if (activePow && !secretRoomManager.active) {
    powerStatusBar.classList.remove('hidden');
    powerStatusBar.style.borderColor = activePow.color;
    const saveNote =
      powerManager.isBallSaveActive() ? ` • Ball Save ${Math.ceil(powerManager.ballSaveLeft)}s` : '';
    powerStatusText.textContent = `${activePow.icon} ${activePow.name}${saveNote}`;
    powerStatusTimer.textContent = `${Math.ceil(powerManager.timeLeft)}s`;
  } else {
    powerStatusBar.classList.add('hidden');
  }
}

function gameLoop(timestamp) {
  if (!lastTimestamp) lastTimestamp = timestamp;
  const dt = Math.min((timestamp - lastTimestamp) / 1000, 1 / 60);
  lastTimestamp = timestamp;

  const isModalBlocking = BosasEduGate.isGateOpen() || playtimeTimer.isLocked() || quizModalOpen;

  if (physics && !gamePaused && !isModalBlocking) {
    if (victoryOverlayActive) {
      victoryAutoTimer = Math.max(0, victoryAutoTimer - dt);
      if (victoryCountdown) {
        victoryCountdown.textContent = `Tęsiama automatiškai po ${Math.max(1, Math.ceil(victoryAutoTimer))}...`;
      }
      renderer.updateEffects(dt);
      if (victoryAutoTimer <= 0) {
        closeVictoryOverlay();
      }
    } else if (secretRoomManager.active) {
      const { leftActive, rightActive } = getActiveFlipperState();
      const res = secretRoomManager.step(dt, leftActive, rightActive);
      for (const ev of res?.events || []) {
        if (ev.type === 'crystal') {
          renderer.addPopup(ev.x, ev.y, `+${ev.score * (ev.mult || 1)}`, '#fde047');
          audio.playBumper();
        } else if (ev.type === 'crystals_wave_clear') {
          renderer.addPopup(400, 480, 'BANGA IŠVALYTA +1500!', '#4ade80');
          audio.playMission();
        } else if (ev.type === 'drop_target') {
          renderer.addPopup(ev.x, ev.y, `+${ev.score}`, '#fbbf24');
          audio.tone(640, 0.08, 'triangle', 0.1);
        } else if (ev.type === 'asteroid_crack') {
          renderer.addPopup(ev.x, ev.y, `+${ev.score}`, '#67e8f9');
          renderer.spawnBurst(ev.x, ev.y, ev.color || '#38bdf8', 8);
          audio.playDropTarget();
        } else if (ev.type === 'asteroid_destroy') {
          renderer.addPopup(ev.x, ev.y, `+${ev.score.toLocaleString('lt-LT')} ☄️!`, '#fde047', 1.2);
          renderer.spawnShockwave(ev.x, ev.y, ev.color || '#38bdf8', 110);
          renderer.spawnBurst(ev.x, ev.y, '#fde047', 14);
          audio.playBumper(2);
        } else if (ev.type === 'toy_pickup') {
          renderer.addPopup(ev.x, ev.y, `+${ev.score} 💎!`, '#67e8f9', 1.1);
          renderer.spawnBurst(ev.x, ev.y, '#67e8f9', 8);
          audio.playRollover(4);
        } else if (ev.type === 'tunnel_wagon_hit') {
          const pts = ev.awardedScore || ev.score || 600;
          const tag = ev.combo > 1 ? ` ×${ev.combo}` : '';
          renderer.addPopup(ev.x, ev.y, `+${pts.toLocaleString('lt-LT')} 🚂${tag}!`, '#fde047', 1.18);
          renderer.spawnBurst(ev.x, ev.y, '#fbbf24', 12);
          audio.playTrainWhistle();
        } else if (ev.type === 'tunnel_train_jackpot') {
          const jPts = ev.score || 3000;
          renderer.addPopup(ev.x, ev.y - 18, `+${jPts.toLocaleString('lt-LT')} JACKPOT!`, '#fde047', 1.38);
          renderer.spawnShockwave(ev.x, ev.y, '#fde047', 150);
          renderer.triggerScreenStrobe('#fde047', 0.7);
          audio.playQuizFanfare(true);
        } else if (ev.type === 'magma_bubble_pop') {
          renderer.addPopup(ev.x, ev.y, `+${(ev.score || 400).toLocaleString('lt-LT')} 🌋!`, '#fdba74', 1.15);
          renderer.spawnBurst(ev.x, ev.y, '#f97316', 14);
          audio.playCannon();
        } else if (ev.type === 'center_post_save') {
          renderer.addPopup(ev.x, ev.y - 18, '🛡️ TILTAS!', '#fde047');
          audio.playShieldSave();
        } else if (ev.type === 'bounce_floor') {
          renderer.spawnShockwave(ev.x, ev.y, ev.color || '#38bdf8', 95);
          renderer.spawnBurst(ev.x, ev.y, ev.color || '#38bdf8', 10);
          audio.playKickback();
        }
      }
      camera.update(secretRoomManager.physics.balls, dt);
      renderer.updateEffects(dt);
      if (res?.finished) {
        exitSecretRoom(res);
      }
      updateHUD();
    } else {
      if (bumperComboTimer > 0) {
        bumperComboTimer -= dt;
        if (bumperComboTimer <= 0) bumperCombo = 0;
      }
      if (rampComboTimer > 0) {
        rampComboTimer -= dt;
        if (rampComboTimer <= 0) rampCombo = 0;
      }
      if (physics.hasPlunger && physics.plunger.charging) {
        audio.playPlungerPull(physics.plunger.pull);
      }

      if (secretRoomManager.flashAlpha > 0) {
        secretRoomManager.flashAlpha = Math.max(0, secretRoomManager.flashAlpha - dt * 2.2);
      }
      if (secretRoomExitBanner) {
        secretRoomExitBanner.timer -= dt;
        if (secretRoomExitBanner.timer <= 0) {
          secretRoomExitBanner = null;
        }
      }
      if (nextBallDelay > 0) {
        nextBallDelay -= dt;
        if (nextBallDelay <= 0 && ballsRemaining > 0 && physics.balls.length === 0) {
          physics.spawnBall();
        }
      }

      const events = physics.step(dt);
      handlePhysicsEvents(events);

      if (!secretRoomManager.active) {
        // Gyvas metalinis spinner tarškėjimas pagal sukimosi greitį
        for (const sp of physics.spinners) {
          if (sp.spinVel > 2) {
            const halfTurns = Math.floor(sp.spinAngle / Math.PI);
            const prev = spinnerLastHalfTurns.get(sp.id) || 0;
            if (halfTurns !== prev) {
              spinnerLastHalfTurns.set(sp.id, halfTurns);
              audio.playSpinnerTick(sp.spinVel);
            }
          }
        }

        const highlights = missionManager?.getHighlightedTargets(physics) || [];
        powerManager.update(dt, physics, highlights);
        const wizTick = missionManager?.update(dt, physics);
        if (wizTick?.wizardEnded) {
          renderer.addPopup(physics.playCenterX ?? 372, 360, 'NAUJAS MISIJŲ CIKLAS!', '#38bdf8');
        }
        camera.update(physics.balls, dt);
        renderer.updateEffects(dt);
        updateHUD();
      }
    }

    const focusBall = camera.pickTargetBall(
      secretRoomManager.active ? secretRoomManager.physics?.balls : physics.balls
    );
    const floorCode = secretRoomManager.active
      ? 'SR'
      : focusBall
      ? `${getFloorForY(focusBall.y, camera.floors).id}F`
      : '1F';
    dmd.update(dt, {
      score,
      multiplier: getEffectiveMultiplier(),
      ballsRemaining,
      floorCode,
      tableLoop: missionManager?.loop || 1,
      dmdInfo: secretRoomManager.active
        ? {
            kicker: '🗝️ SLAPTAS KAMBARYS',
            progressText: `${Math.ceil(secretRoomManager.timeLeft)}s`,
            title: secretRoomManager.roomDef.name
          }
        : missionManager?.getDMDState(),
      activePower: secretRoomManager.active ? null : powerManager.getActivePower(),
      powerTimeLeft: powerManager.timeLeft
    });
  }

  const activePhys = secretRoomManager.active ? secretRoomManager.physics : physics;
  if (activePhys) {
    if (canvas.width <= 0 || canvas.height <= 0 || canvasViewW <= 0 || canvasViewH <= 0) {
      resizeCanvas();
    }
    const dpr = currentDpr || 1;
    const viewW = canvasViewW || canvas.width / dpr;
    const viewH = canvasViewH || canvas.height / dpr;
    const bucket = currentProfile ? saveData[currentProfile] : null;
    const rawSkin = bucket?.selectedSkin || 'chrome';
    const skinDef = BALL_SKINS[rawSkin];
    const activeSkin =
      skinDef && getAccumulatedPoints(bucket) >= skinDef.unlockPoints ? skinDef.id : 'chrome';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    try {
      renderer.render(ctx, activePhys, camera, viewW, viewH, {
        missionHighlights: secretRoomManager.active ? [] : missionManager?.getHighlightedTargets(physics),
        powerState: secretRoomManager.active ? null : powerManager.getRenderState(),
        ballSkinId: activeSkin,
        multiplier: secretRoomManager.active ? 1 : getEffectiveMultiplier(),
        wizardActive: !secretRoomManager.active && Boolean(missionManager?.wizardMode.active),
        victoryOverlay: victoryOverlayActive,
        flashAlpha: secretRoomManager.flashAlpha,
        secretRoomExitBanner: !secretRoomManager.active ? secretRoomExitBanner : null,
        secretRoom: secretRoomManager.active
          ? {
              name: secretRoomManager.roomDef.name,
              timeLeft: secretRoomManager.timeLeft,
              roomScore: secretRoomManager.roomScore,
              introTimer: secretRoomManager.introTimer,
              ruleText: secretRoomManager.roomDef.ruleText || '',
              gravityFlipInterval: secretRoomManager.roomDef.gravityFlipInterval || 0,
              gravityDir: secretRoomManager.gravityDir
            }
          : null
      });
    } catch (err) {
      console.error('[Pinbolas] Render error:', err);
    }
  }

  if (loopRunning) {
    rafId = requestAnimationFrame(gameLoop);
  }
}

function startLoop() {
  stopLoop();
  loopRunning = true;
  lastTimestamp = 0;
  rafId = requestAnimationFrame(gameLoop);
}

function stopLoop() {
  loopRunning = false;
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

// ==================== MYGTUKŲ KLAUSYTOJAI ====================
btnSelectLinas.addEventListener('click', () => selectProfile('linas'));
btnSelectLukas.addEventListener('click', () => selectProfile('lukas'));
btnSwitchProfile.addEventListener('click', abortToProfileScreen);
btnEndTable.addEventListener('click', handleEndTableClick);
btnPlayingMenu?.addEventListener('click', handleEndTableClick);
btnVictoryContinue?.addEventListener('click', closeVictoryOverlay);

btnAudioToggle.addEventListener('click', () => {
  audio.muted = !audio.muted;
  btnAudioToggle.setAttribute('aria-pressed', String(audio.muted));
  updateAudioButtonLabel();
});

btnPlayAgain.addEventListener('click', () => {
  if (activeTable) requestStartTable(activeTable);
});
btnBackTables.addEventListener('click', enterTablesMenu);

document.body.classList.remove('is-playing');
refreshProfileCards();
showScreen('profiles');
