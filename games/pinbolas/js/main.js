// ==================== ANTIGRAVITACIJOS PINBOLAS – PAGRINDINIS VALDIKLIS ====================
import {
  initPlaytimeTimer,
  getRemainingPlaytimeSeconds,
  formatMMSS
} from '../../../shared/playtime-timer.js?v=20261122b';
import { PROFILES } from '../../../shared/edu-bank.js?v=20261122b';
import { BosasEduGate } from '../../../shared/edu-gate.js?v=20261122b';
import { PinballPhysics, TABLE_WIDTH, TABLE_HEIGHT } from './physics.js?v=20261122b';
import { PinballCamera, getFloorForY } from './camera.js?v=20261122b';
import { PinballRenderer } from './renderer.js?v=20261122b';
import { TABLES, getTableById } from './tables/index.js?v=20261122b';

const SAVE_KEY = 'pinbolas_save_v1';

// ==================== LOKALUS SAUGOJIMAS ====================
function createEmptyBucket() {
  return { bestScores: {}, totalGames: 0 };
}

function loadSaveData() {
  const def = { linas: createEmptyBucket(), lukas: createEmptyBucket() };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return def;
    const parsed = JSON.parse(raw);
    const normalize = (b) => ({
      bestScores: b?.bestScores && typeof b.bestScores === 'object' ? { ...b.bestScores } : {},
      totalGames: Math.max(0, Math.floor(Number(b?.totalGames) || 0))
    });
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

// ==================== PAPRASTAS WEB AUDIO SINTEZATORIUS ====================
class PinballAudio {
  constructor() {
    this.muted = false;
    this.ctx = null;
  }

  _ensureCtx() {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch (e) {
      return null;
    }
  }

  tone(freq, dur = 0.08, type = 'triangle', gainVal = 0.12) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(gainVal, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch (e) {
      // Ignoruojame garso klaidas
    }
  }

  playFlipper() {
    this.tone(175, 0.055, 'triangle', 0.1);
  }
  playBumper() {
    this.tone(540, 0.09, 'sine', 0.14);
  }
  playSlingshot() {
    this.tone(360, 0.08, 'square', 0.09);
  }
  playPlunger() {
    this.tone(240, 0.15, 'sawtooth', 0.11);
  }
  playRamp() {
    this.tone(720, 0.16, 'sine', 0.12);
  }
  playDrain() {
    this.tone(140, 0.25, 'sawtooth', 0.1);
  }
}

// ==================== DOM NUORODOS ====================
const screenProfiles = document.getElementById('screen-profiles');
const screenTables = document.getElementById('screen-tables');
const screenGame = document.getElementById('screen-game');
const topProfilePill = document.getElementById('top-profile-pill');
const uiActiveProfile = document.getElementById('ui-active-profile');
const btnSwitchProfile = document.getElementById('btn-switch-profile');
const btnAudioToggle = document.getElementById('btn-audio-toggle');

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

const hudScore = document.getElementById('hud-score');
const hudMult = document.getElementById('hud-mult');
const hudBalls = document.getElementById('hud-balls');
const hudFloor = document.getElementById('hud-floor');
const hudTilt = document.getElementById('hud-tilt');
const btnEndTable = document.getElementById('btn-end-table');

const canvasWrap = document.getElementById('canvas-wrap');
const canvas = document.getElementById('pinball-canvas');
const ctx = canvas.getContext('2d');
const plungerHintPill = document.getElementById('plunger-hint-pill');

const touchLeftBtn = document.getElementById('touch-left');
const touchRightBtn = document.getElementById('touch-right');
const touchPlungerBtn = document.getElementById('touch-plunger');
const touchNudgeBtn = document.getElementById('touch-nudge');

const modalSummary = document.getElementById('modal-summary');
const summaryTableName = document.getElementById('summary-table-name');
const summaryScoreValue = document.getElementById('summary-score-value');
const summaryRecordBadge = document.getElementById('summary-record-badge');
const summaryBestValue = document.getElementById('summary-best-value');
const btnPlayAgain = document.getElementById('btn-play-again');
const btnBackTables = document.getElementById('btn-back-tables');

// ==================== BŪSENA ====================
let saveData = loadSaveData();
let currentProfile = null; // 'linas' | 'lukas'
let currentScreen = 'profiles'; // 'profiles' | 'tables' | 'game'
let activeTable = null;
let physics = null;
let camera = new PinballCamera(TABLE_WIDTH, TABLE_HEIGHT);
const renderer = new PinballRenderer();
const audio = new PinballAudio();

let rafId = null;
let lastTimestamp = 0;
let gamePaused = false;
let gameFinishing = false;

let score = 0;
let multiplier = 1;
let ballsRemaining = 3;
let hasLaunchedFirstBall = false;
let nextBallDelay = 0;

const keyState = {
  leftArrow: false,
  keyA: false,
  rightArrow: false,
  keyD: false,
  plunger: false
};
const activeCanvasPointers = new Map(); // pointerId -> { role: 'left' | 'right' | 'plunger', startY }
const activeButtonTouches = new Set(); // 'left' | 'right' | 'plunger'

// ==================== BENDRAS 20 MIN. TAIMERIS ====================
const playtimeTimer = initPlaytimeTimer({
  containerSelector: '#top-playtime-slot',
  portalUrl: '../../index.html',
  shouldCount: () => Boolean(currentProfile && !BosasEduGate.isGateOpen()),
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

// ==================== EKRANŲ VALDYMAS ====================
function showScreen(name) {
  currentScreen = name;
  screenProfiles.classList.toggle('hidden', name !== 'profiles');
  screenTables.classList.toggle('hidden', name !== 'tables');
  screenGame.classList.toggle('hidden', name !== 'game');

  const hasProfile = Boolean(currentProfile);
  topProfilePill.classList.toggle('hidden', !hasProfile);
  btnSwitchProfile.classList.toggle('hidden', !hasProfile || name === 'game');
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

function renderTablesMenu() {
  if (!currentProfile) return;
  const bucket = saveData[currentProfile] || createEmptyBucket();
  tablesBestOverall.textContent = getBestScoreOverall(bucket).toLocaleString('lt-LT');
  tablesGrid.innerHTML = '';

  for (const tbl of TABLES) {
    const best = Number(bucket.bestScores?.[tbl.id]) || 0;
    const card = document.createElement('article');
    card.className = 'table-card glass-panel';
    card.innerHTML = `
      <span class="table-card-badge">${tbl.badge || '3 AUKŠTAI'}</span>
      <h3>${tbl.name}</h3>
      <p>${tbl.subtitle || ''}</p>
      <div class="table-features">
        <span>3 aukštai</span>
        <span>Stiklinė rampa</span>
        <span>Antigravitacija</span>
      </div>
      <div class="table-best-row">
        <span>🏆 Geriausias rezultatas:</span>
        <strong>${best.toLocaleString('lt-LT')} tšk.</strong>
      </div>
      <button type="button" class="select-profile-btn ${currentProfile === 'linas' ? 'btn-linas' : 'btn-lukas'}">
        🚀 ŽAISTI STALĄ (3 UŽD.)
      </button>
    `;
    const btn = card.querySelector('button');
    btn.addEventListener('click', () => requestStartTable(tbl));
    tablesGrid.appendChild(card);
  }
}

function enterTablesMenu() {
  stopLoop();
  playtimeTimer.setActiveGameplay(false);
  modalSummary.classList.add('hidden');
  renderTablesMenu();
  showScreen('tables');
}

function abortToProfileScreen() {
  stopLoop();
  releaseAllInputs();
  playtimeTimer.setActiveGameplay(false);
  playtimeTimer.clearActiveChild();
  currentProfile = null;
  activeTable = null;
  physics = null;
  modalSummary.classList.add('hidden');
  refreshProfileCards();
  showScreen('profiles');
}

// ==================== PROFILIS IR ŽINIŲ VARTAI ====================
function selectProfile(profileId) {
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
  camera = new PinballCamera(activeTable.width || TABLE_WIDTH, activeTable.height || TABLE_HEIGHT);

  score = 0;
  multiplier = 1;
  ballsRemaining = 3;
  hasLaunchedFirstBall = false;
  nextBallDelay = 0;
  gamePaused = false;
  gameFinishing = false;
  renderer.popups = [];

  releaseAllInputs();
  physics.spawnBall();

  showScreen('game');
  resizeCanvas();
  camera.snapToBottom();
  updateHUD();

  // Aktyvaus žaidimo režimas taimeryje: jei 20 min. baigsis partijos metu, leis užbaigti stalą
  playtimeTimer.setActiveGameplay(true);
  startLoop();
}

function finishGameWithGate(showSummaryAfter) {
  if (gameFinishing) return;
  gameFinishing = true;
  gamePaused = true;
  releaseAllInputs();
  stopLoop();

  if (!currentProfile) {
    enterTablesMenu();
    return;
  }

  BosasEduGate.requireGate(currentProfile, 3, 'Rezultato įrašymas', () => {
    const finalScore = Math.floor(score);
    const bucket = saveData[currentProfile] || createEmptyBucket();
    const prevBest = Number(bucket.bestScores?.[activeTable.id]) || 0;
    const isNewRecord = finalScore > prevBest && finalScore > 0;
    if (finalScore > prevBest) {
      bucket.bestScores[activeTable.id] = finalScore;
    }
    bucket.totalGames = (bucket.totalGames || 0) + 1;
    saveData[currentProfile] = bucket;
    persistSaveData(saveData);

    playtimeTimer.setActiveGameplay(false);
    refreshProfileCards();

    if (showSummaryAfter && !playtimeTimer.isLocked()) {
      summaryTableName.textContent = activeTable.name;
      summaryScoreValue.textContent = finalScore.toLocaleString('lt-LT');
      summaryBestValue.textContent = `${Math.max(prevBest, finalScore).toLocaleString('lt-LT')} tšk.`;
      summaryRecordBadge.classList.toggle('hidden', !isNewRecord);
      modalSummary.classList.remove('hidden');
    } else if (!playtimeTimer.isLocked()) {
      enterTablesMenu();
    }
  });
}

function handleEndTableClick() {
  if (!physics || gameFinishing) return;
  if (!hasLaunchedFirstBall) {
    // 1-asis kamuoliukas dar neiššautas -> galima išeiti be papildomų vartų
    stopLoop();
    releaseAllInputs();
    playtimeTimer.setActiveGameplay(false);
    enterTablesMenu();
    return;
  }
  finishGameWithGate(false);
}

// ==================== VALDYMAS (KLAVIATŪRA + TOUCH/POINTER) ====================
function syncInputToPhysics() {
  if (!physics) return;
  const leftFromPointers = [...activeCanvasPointers.values()].some((p) => p.role === 'left');
  const rightFromPointers = [...activeCanvasPointers.values()].some((p) => p.role === 'right');
  const plungerFromPointers = [...activeCanvasPointers.values()].some((p) => p.role === 'plunger');

  const leftActive =
    keyState.leftArrow || keyState.keyA || activeButtonTouches.has('left') || leftFromPointers;
  const rightActive =
    keyState.rightArrow || keyState.keyD || activeButtonTouches.has('right') || rightFromPointers;
  const plungerActive =
    keyState.plunger || activeButtonTouches.has('plunger') || plungerFromPointers;

  const prevLeft = physics.leftPressed;
  const prevRight = physics.rightPressed;
  physics.setFlippers(leftActive, rightActive);

  if (leftActive && !prevLeft) audio.playFlipper();
  if (rightActive && !prevRight) audio.playFlipper();

  touchLeftBtn.classList.toggle('is-active', leftActive);
  touchRightBtn.classList.toggle('is-active', rightActive);
  touchPlungerBtn.classList.toggle('is-active', plungerActive);

  if (plungerActive && !physics.plunger.charging) {
    physics.setPlungerCharging(true);
  } else if (!plungerActive && physics.plunger.charging) {
    if (physics.releasePlunger()) {
      audio.playPlunger();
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
  if (physics) {
    physics.setFlippers(false, false);
    physics.setPlungerCharging(false);
    physics.setPlungerPull(0);
  }
}

function triggerNudge() {
  if (!physics || gamePaused || BosasEduGate.isGateOpen()) return;
  if (physics.nudge(0, -1)) {
    camera.addShake(physics.tilted ? 12 : 5, 0.22);
    audio.tone(110, 0.14, 'sawtooth', 0.12);
    updateHUD();
  }
}

window.addEventListener('keydown', (e) => {
  if (currentScreen !== 'game' || gamePaused || BosasEduGate.isGateOpen()) return;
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

// Canvas multi-touch / pointer valdymas (kairė pusė, dešinė pusė arba spyruoklės tempimas)
canvas.addEventListener('pointerdown', (e) => {
  if (currentScreen !== 'game' || gamePaused || !physics) return;
  e.preventDefault();
  canvas.setPointerCapture?.(e.pointerId);

  const rect = canvas.getBoundingClientRect();
  const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
  const relY = (e.clientY - rect.top) / Math.max(1, rect.height);

  // Jei kamuoliukas laukia spyruoklėje ir paspausta dešiniame apatiniame kampe -> tempiam spyruoklę
  if (physics.hasBallWaitingInPlunger() && relX > 0.78 && relY > 0.55) {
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
  if (!entry || entry.role !== 'plunger' || !physics) return;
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
  if (entry.role === 'plunger' && physics && physics.plunger.pull > 0.05) {
    if (physics.releasePlunger()) audio.playPlunger();
  }
  syncInputToPhysics();
}

canvas.addEventListener('pointerup', handleCanvasPointerUp);
canvas.addEventListener('pointercancel', handleCanvasPointerUp);

function bindTouchButton(btn, role) {
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    btn.setPointerCapture?.(e.pointerId);
    activeButtonTouches.add(role);
    syncInputToPhysics();
  });
  const end = (e) => {
    e.preventDefault();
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
  e.preventDefault();
  triggerNudge();
});

// ==================== ŽAIDIMO CIKLAS IR HUD ====================
function resizeCanvas() {
  if (!canvasWrap) return;
  const rect = canvasWrap.getBoundingClientRect();
  const w = Math.max(240, Math.floor(rect.width));
  const h = Math.max(320, Math.floor(rect.height));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  camera.resize(w, h);
}

window.addEventListener('resize', () => {
  if (currentScreen === 'game') resizeCanvas();
});

function addScore(basePoints, x = null, y = null, color = '#fde047') {
  const pts = Math.round(basePoints * multiplier);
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
        break;
      case 'bumper':
        addScore(ev.score, ev.x, ev.y, '#f472b6');
        camera.addShake(4, 0.12);
        audio.playBumper();
        break;
      case 'slingshot':
        addScore(ev.score, ev.x, ev.y, '#38bdf8');
        audio.playSlingshot();
        break;
      case 'drop_target':
        addScore(ev.score, ev.x, ev.y, '#fbbf24');
        audio.tone(620, 0.08, 'triangle', 0.1);
        break;
      case 'drop_target_group':
        multiplier = Math.min(8, multiplier + 1);
        addScore(ev.score, 580, 920, '#fde047');
        audio.tone(880, 0.2, 'sine', 0.14);
        break;
      case 'rollover':
        addScore(ev.score, ev.x, ev.y, '#34d399');
        audio.tone(520, 0.06, 'sine', 0.08);
        break;
      case 'rollover_group':
        multiplier = Math.min(8, multiplier + 1);
        addScore(ev.score, 380, 170, '#34d399');
        audio.tone(940, 0.22, 'sine', 0.14);
        break;
      case 'spinner_rev':
        addScore(ev.score, ev.x, ev.y, '#c084fc');
        audio.tone(760, 0.04, 'triangle', 0.06);
        break;
      case 'sinkhole_capture':
        addScore(ev.score, ev.x, ev.y, '#c084fc');
        audio.tone(440, 0.18, 'sine', 0.12);
        break;
      case 'ramp_enter':
        audio.playRamp();
        renderer.addPopup(585, 1410, 'RAMPA!', '#22d3ee');
        break;
      case 'ramp_exit':
        addScore(ev.score, ev.x, ev.y, '#22d3ee');
        audio.tone(880, 0.18, 'triangle', 0.13);
        break;
      case 'ball_drained':
        audio.playDrain();
        if (physics.balls.length === 0) {
          ballsRemaining -= 1;
          multiplier = 1;
          physics.tilted = false;
          physics.tiltWarnings = 0;
          if (ballsRemaining > 0) {
            nextBallDelay = 0.7;
          } else {
            finishGameWithGate(true);
          }
        }
        break;
      default:
        break;
    }
  }
}

function updateHUD() {
  hudScore.textContent = Math.floor(score).toLocaleString('lt-LT');
  hudMult.textContent = `×${multiplier}`;
  hudBalls.textContent = `${Math.max(0, ballsRemaining)} / 3`;
  hudTilt.textContent = physics?.tilted ? 'TILT!' : `${physics?.tiltWarnings || 0} / 3`;

  const focusBall = camera.pickTargetBall(physics?.balls);
  if (focusBall) {
    const fl = getFloorForY(focusBall.y);
    hudFloor.textContent = focusBall.layer === 1 ? `${fl.name} (Rampa)` : fl.name;
  } else {
    hudFloor.textContent = '1 aukštas';
  }

  plungerHintPill.classList.toggle('hidden', !physics?.hasBallWaitingInPlunger());
}

function gameLoop(timestamp) {
  if (!lastTimestamp) lastTimestamp = timestamp;
  const dt = Math.min((timestamp - lastTimestamp) / 1000, 1 / 60);
  lastTimestamp = timestamp;

  const isModalBlocking = BosasEduGate.isGateOpen() || playtimeTimer.isLocked();
  if (physics && !gamePaused && !isModalBlocking) {
    if (nextBallDelay > 0) {
      nextBallDelay -= dt;
      if (nextBallDelay <= 0 && ballsRemaining > 0 && physics.balls.length === 0) {
        physics.spawnBall();
      }
    }

    const events = physics.step(dt);
    handlePhysicsEvents(events);
    camera.update(physics.balls, dt);
    renderer.updateEffects(dt);
    updateHUD();
  }

  if (physics) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.render(ctx, physics, camera, canvas.width / dpr, canvas.height / dpr);
  }

  rafId = requestAnimationFrame(gameLoop);
}

function startLoop() {
  stopLoop();
  lastTimestamp = 0;
  rafId = requestAnimationFrame(gameLoop);
}

function stopLoop() {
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

btnAudioToggle.addEventListener('click', () => {
  audio.muted = !audio.muted;
  btnAudioToggle.setAttribute('aria-pressed', String(audio.muted));
  btnAudioToggle.textContent = audio.muted ? '🔇 Nutildyta' : '🔊 Garsas';
});

btnPlayAgain.addEventListener('click', () => {
  if (activeTable) requestStartTable(activeTable);
});
btnBackTables.addEventListener('click', enterTablesMenu);

// Inicializacija
refreshProfileCards();
showScreen('profiles');
