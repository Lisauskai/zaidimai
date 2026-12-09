// ==================== PINBOLO 5–10 KLAUSIMŲ GALIŲ VIKTORINA (UNIFIKUOTA SU /shared/edu-bank.js) ====================
import {
  generateQuestionSet,
  generateTask,
  renderTaskVisual,
  normalizeProfile,
  INPUT_TYPES,
  INPUT_TYPE_LABELS
} from '../../../shared/edu-bank.js?v=20261209d';
import { setTaskPaused } from '../../../shared/playtime-timer.js?v=20261209d';
import { recordAnswer, detectCurrentGameId } from '../../../shared/edu-stats.js?v=20261209d';
import { getGrade } from '../../../shared/profile-config.js?v=20261209d';
import { BALL_POWERS, TIER1_POWER_IDS } from './powers.js?v=20261209b';

function normalizeAnswerText(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function normalizeTimeText(value) {
  const clean = String(value ?? '').trim().replace(/\./g, ':');
  const m = clean.match(/^(\d{1,2})\s*:\s*(\d{2})$/);
  if (!m) return clean;
  return `${Number(m[1])}:${m[2]}`;
}

export function adaptEduTaskToPowerQuiz(task) {
  if (!task || typeof task !== 'object') {
    throw new Error('adaptEduTaskToPowerQuiz: gauta tuščia užduotis');
  }

  const rawType = String(task.inputType || INPUT_TYPES.CHOICE);
  const format = INPUT_TYPE_LABELS[rawType] ? rawType : INPUT_TYPES.CHOICE;
  const formatLabel = INPUT_TYPE_LABELS[format] || 'Pasirinkimas';

  const options = Array.isArray(task.options) ? task.options.map((o) => String(o)) : [];
  const correctIndex = typeof task.correctIndex === 'number' ? task.correctIndex : 0;
  const fallbackCorrect = options[correctIndex] !== undefined ? options[correctIndex] : '';
  const correctVal = task.correctValue !== undefined ? String(task.correctValue) : String(fallbackCorrect);

  return {
    id: task.id || `pq_${Date.now()}`,
    signature: task.signature || `${task.category || 'mix'}::${normalizeAnswerText(task.prompt)}`,
    grade: task.grade || 1,
    subject: task.subject || 'math',
    domain: task.domain || 'math',
    category: task.category || 'mix',
    topicLabel: task.topicLabel || 'Užduotis',
    format,
    inputType: format,
    formatLabel,
    prompt: task.prompt || '',
    visualSpec: task.visualSpec || task.visual || null,
    visual: task.visualSpec || task.visual || null,
    options,
    correctIndex,
    answer: correctVal,
    correctValue: correctVal,
    unit: task.unit || '',
    maskedWord: task.maskedWord || '',
    fullWord: task.fullWord || '',
    explanation: task.explanation || ''
  };
}

export function generatePowerQuizSet(profileOrGrade = 'linas', count = 10, options = {}) {
  const safeCount = Math.max(1, Math.min(25, Math.floor(Number(count) || 10)));
  const rawSet = generateQuestionSet(profileOrGrade, safeCount, options);
  return rawSet.map(adaptEduTaskToPowerQuiz);
}

export function generatePowerQuizQuestion(profileOrGrade = 'linas', options = {}) {
  const rawTask = generateTask(profileOrGrade, options);
  return adaptEduTaskToPowerQuiz(rawTask);
}

export function validatePowerQuizAnswer(question, userInput) {
  if (!question) {
    return { isCorrect: false, correctDisplay: '', userAnswerText: String(userInput ?? '') };
  }

  const expected = String(
    question.correctValue ?? question.answer ?? question.options?.[question.correctIndex] ?? ''
  );
  const raw = String(userInput ?? '').trim();

  if (question.format === 'number') {
    const cleanInput = raw.replace(',', '.').replace(/[^\d.-]/g, '');
    const cleanExpected = expected.replace(',', '.').replace(/[^\d.-]/g, '');
    if (cleanInput && cleanExpected && Number.isFinite(Number(cleanInput)) && Number.isFinite(Number(cleanExpected))) {
      return {
        isCorrect: Number(cleanInput) === Number(cleanExpected),
        correctDisplay: expected,
        userAnswerText: raw
      };
    }
    return {
      isCorrect: normalizeAnswerText(raw) === normalizeAnswerText(expected),
      correctDisplay: expected,
      userAnswerText: raw
    };
  }

  if (question.format === 'time') {
    return {
      isCorrect: normalizeTimeText(raw) === normalizeTimeText(expected),
      correctDisplay: expected,
      userAnswerText: raw
    };
  }

  return {
    isCorrect: normalizeAnswerText(raw) === normalizeAnswerText(expected),
    correctDisplay: expected,
    userAnswerText: raw
  };
}

// ==================== 5–10 KLAUSIMŲ VIKTORINOS SESIJA ====================
export class PowerQuizSession {
  constructor(profile = 'linas', options = {}) {
    this.profile = normalizeProfile(profile);
    this.grade = getGrade(this.profile);
    this.questions = generatePowerQuizSet(this.profile, 10, options);
    this.currentIndex = 0;
    this.targetCount = 5;
    this.maxCount = Math.min(10, this.questions.length);
    this.correctCount = 0;
    this.answeredCount = 0;
    this.bonusPoints = 0;
    this.usedRisk = false;
    this.chosenPowerId = null;
  }

  getCurrentQuestion() {
    if (this.currentIndex >= this.questions.length) {
      return generatePowerQuizQuestion(this.profile);
    }
    return this.questions[this.currentIndex];
  }

  submitAnswer(userInput) {
    const q = this.getCurrentQuestion();
    const res = validatePowerQuizAnswer(q, userInput);
    this.answeredCount += 1;
    if (res.isCorrect) {
      this.correctCount += 1;
      this.bonusPoints += this.usedRisk ? 3500 : 2000;
    }

    try {
      recordAnswer({
        profileId: this.profile,
        grade: q.grade || this.grade,
        gameId: detectCurrentGameId(),
        subject: q.subject || 'math',
        topicLabel: q.topicLabel || 'Galių viktorina',
        inputType: q.format || 'choice',
        prompt: q.prompt,
        userAnswer: res.userAnswerText,
        correctAnswer: res.correctDisplay,
        isCorrect: res.isCorrect,
        explanation: q.explanation || ''
      });
    } catch {
      // ignore storage quota errors
    }

    return {
      question: q,
      isCorrect: res.isCorrect,
      correctDisplay: res.correctDisplay,
      explanation: q.explanation || '',
      pointsAwarded: res.isCorrect ? (this.usedRisk ? 3500 : 2000) : 0
    };
  }

  advance() {
    this.currentIndex += 1;
  }

  hasReachedMilestone() {
    return this.answeredCount >= this.targetCount;
  }

  canRiskForTen() {
    return !this.usedRisk && this.targetCount === 5 && this.answeredCount === 5 && this.correctCount >= 4;
  }

  unlockTier1Choices() {
    return this.correctCount >= 4 ? TIER1_POWER_IDS.map((id) => BALL_POWERS[id]).filter(Boolean) : [];
  }

  unlockedRainbowMultiball() {
    return this.usedRisk && this.answeredCount >= 10 && this.correctCount >= 8;
  }

  extendToTen() {
    if (!this.canRiskForTen()) return false;
    this.usedRisk = true;
    this.targetCount = this.maxCount;
    return true;
  }
}

// ==================== INTERAKTYVI PINBOLO VIKTORINOS SĄSAJA ====================
export class PowerQuizUI {
  constructor() {
    this.modalEl = document.getElementById('modal-power-quiz');
    this.badgeEl = document.getElementById('pq-badge');
    this.progressEl = document.getElementById('pq-progress');
    this.scoreEl = document.getElementById('pq-score');
    this.topicEl = document.getElementById('pq-topic');
    this.visualEl = document.getElementById('pq-visual');
    this.promptEl = document.getElementById('pq-prompt');
    this.inputWrapEl = document.getElementById('pq-input-wrap');
    this.inputDisplayEl = document.getElementById('pq-input-display');
    this.inputUnitEl = document.getElementById('pq-input-unit');
    this.controlsEl = document.getElementById('pq-controls');
    this.feedbackEl = document.getElementById('pq-feedback');
    this.explanationEl = document.getElementById('pq-explanation');
    this.nextBtnEl = document.getElementById('pq-next-btn');
    this.questionBodyEl = document.getElementById('pq-question-body');
    this.milestoneEl = document.getElementById('pq-milestone');
    this.milestoneTitleEl = document.getElementById('pq-milestone-title');
    this.milestoneSubEl = document.getElementById('pq-milestone-sub');
    this.powersGridEl = document.getElementById('pq-powers-grid');
    this.riskBtnEl = document.getElementById('pq-risk-btn');
    this.finishBtnEl = document.getElementById('pq-finish-btn');

    this.session = null;
    this.currentQuestion = null;
    this.currentInput = '';
    this.answeredCurrent = false;
    this.onComplete = null;
    this._keyHandler = (e) => this._onKeyDown(e);

    this.nextBtnEl?.addEventListener('click', () => this._handleNext());
    this.riskBtnEl?.addEventListener('click', () => this._handleRiskClick());
    this.finishBtnEl?.addEventListener('click', () => this._close(null));
  }

  open(profile, onComplete) {
    this.onComplete = onComplete;
    this.session = new PowerQuizSession(profile);
    this.currentInput = '';
    this.answeredCurrent = false;

    setTaskPaused(true, 'power_quiz');
    if (this.badgeEl) {
      this.badgeEl.textContent = this.session.grade >= 3 ? '🎓 3 KL. GALIŲ VIKTORINA' : '📘 1 KL. GALIŲ VIKTORINA';
    }
    this.modalEl?.classList.remove('hidden');
    window.addEventListener('keydown', this._keyHandler);
    this._renderQuestion();
  }

  _close(powerId) {
    window.removeEventListener('keydown', this._keyHandler);
    this.modalEl?.classList.add('hidden');
    setTaskPaused(false, 'power_quiz');

    const cb = this.onComplete;
    const summary = {
      powerId: powerId || null,
      bonusPoints: this.session ? this.session.bonusPoints : 0,
      correctCount: this.session ? this.session.correctCount : 0,
      totalAnswered: this.session ? this.session.answeredCount : 0
    };
    this.onComplete = null;
    this.session = null;
    if (typeof cb === 'function') {
      cb(summary);
    }
  }

  _onKeyDown(e) {
    if (!this.session || !this.modalEl || this.modalEl.classList.contains('hidden')) return;
    if (this.milestoneEl && !this.milestoneEl.classList.contains('hidden')) return;

    const q = this.currentQuestion;
    if (!q) return;

    if (this.answeredCurrent) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this._handleNext();
      }
      return;
    }

    if (q.format === 'number' || q.format === 'time') {
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        this._appendChar(e.key);
      } else if (e.key === ':' && q.format === 'time') {
        e.preventDefault();
        this._appendChar(':');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        this._backspace();
      } else if (e.key === 'Enter' && this.currentInput.length > 0) {
        e.preventDefault();
        this._submitAnswer(this.currentInput);
      }
      return;
    }

    if (['1', '2', '3', '4'].includes(e.key) && Array.isArray(q.options)) {
      const idx = Number(e.key) - 1;
      if (q.options[idx] !== undefined) {
        e.preventDefault();
        this._submitAnswer(q.options[idx]);
      }
    }
  }

  _appendChar(ch) {
    if (this.answeredCurrent || this.currentInput.length >= 8) return;
    this.currentInput += ch;
    this._syncInputDisplay();
  }

  _backspace() {
    if (this.answeredCurrent) return;
    this.currentInput = this.currentInput.slice(0, -1);
    this._syncInputDisplay();
  }

  _syncInputDisplay() {
    if (this.inputDisplayEl) {
      this.inputDisplayEl.textContent = this.currentInput.length > 0 ? this.currentInput : '_';
    }
    const submitBtn = this.controlsEl?.querySelector('.pq-submit-btn');
    if (submitBtn) {
      submitBtn.disabled = this.currentInput.length === 0 || this.answeredCurrent;
    }
  }

  _updateHeader() {
    if (!this.session) return;
    if (this.progressEl) {
      const idx = Math.min(this.session.answeredCount + (this.answeredCurrent ? 0 : 1), this.session.targetCount);
      this.progressEl.textContent = `${idx} / ${this.session.targetCount} kl. (Teisingai: ${this.session.correctCount})`;
    }
    if (this.scoreEl) {
      this.scoreEl.textContent = `+${this.session.bonusPoints.toLocaleString('lt-LT')} tšk.`;
    }
  }

  _renderQuestion() {
    if (!this.session) return;
    const q = this.session.getCurrentQuestion();
    this.currentQuestion = q;
    this.currentInput = '';
    this.answeredCurrent = false;

    this.questionBodyEl?.classList.remove('hidden');
    this.milestoneEl?.classList.add('hidden');
    this.nextBtnEl?.classList.add('hidden');
    this.feedbackEl?.classList.add('hidden');
    this.explanationEl?.classList.add('hidden');

    if (this.feedbackEl) {
      this.feedbackEl.className = 'quiz-hole-feedback hidden';
      this.feedbackEl.textContent = '';
    }
    if (this.topicEl) {
      this.topicEl.textContent = `${q.topicLabel} • ${q.formatLabel}`;
    }
    if (this.promptEl) {
      this.promptEl.textContent = q.prompt;
    }

    if (this.visualEl) {
      const vis = q.visualSpec || q.visual;
      if (vis) {
        renderTaskVisual(this.visualEl, vis);
        this.visualEl.classList.remove('hidden');
      } else {
        this.visualEl.innerHTML = '';
        this.visualEl.classList.add('hidden');
      }
    }

    if (this.controlsEl) {
      this.controlsEl.innerHTML = '';
    }

    if (q.format === 'number' || q.format === 'time') {
      this.inputWrapEl?.classList.remove('hidden');
      if (this.inputUnitEl) this.inputUnitEl.textContent = q.unit || '';
      this._renderNumericKeypad(q.format === 'time');
      this._syncInputDisplay();
    } else {
      this.inputWrapEl?.classList.add('hidden');
      this._renderOptionButtons(q);
    }

    this._updateHeader();
  }

  _renderNumericKeypad(includeColon = false) {
    if (!this.controlsEl) return;
    const grid = document.createElement('div');
    grid.className = 'pq-keypad-grid';

    const keys = includeColon
      ? ['1', '2', '3', '4', '5', '6', '7', '8', '9', ':', '0', '⌫']
      : ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];

    for (const k of keys) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pq-key-btn';
      btn.textContent = k;
      btn.addEventListener('click', () => {
        if (k === '⌫') this._backspace();
        else if (k === 'C') {
          this.currentInput = '';
          this._syncInputDisplay();
        } else {
          this._appendChar(k);
        }
      });
      grid.appendChild(btn);
    }

    const submit = document.createElement('button');
    submit.type = 'button';
    submit.className = 'pq-submit-btn';
    submit.textContent = '✓ Patvirtinti atsakymą';
    submit.disabled = true;
    submit.addEventListener('click', () => {
      if (this.currentInput.length > 0) {
        this._submitAnswer(this.currentInput);
      }
    });

    this.controlsEl.appendChild(grid);
    this.controlsEl.appendChild(submit);
  }

  _renderOptionButtons(q) {
    if (!this.controlsEl) return;
    const isRow = q.format === 'compare' || q.format === 'truefalse';
    const wrap = document.createElement('div');
    wrap.className = isRow ? 'pq-options-row' : 'pq-options-grid';

    for (const opt of q.options || []) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt-btn';
      btn.dataset.value = String(opt);
      btn.textContent = String(opt);
      btn.addEventListener('click', () => this._submitAnswer(String(opt)));
      wrap.appendChild(btn);
    }

    this.controlsEl.appendChild(wrap);
  }

  _submitAnswer(rawValue) {
    if (!this.session || this.answeredCurrent) return;
    this.answeredCurrent = true;

    const result = this.session.submitAnswer(rawValue);
    const q = result.question;

    // Užrakiname ir paryškiname mygtukus
    this.controlsEl?.querySelectorAll('button').forEach((btn) => {
      btn.disabled = true;
      const val = btn.dataset.value;
      if (val !== undefined) {
        if (normalizeAnswerText(val) === normalizeAnswerText(result.correctDisplay)) {
          btn.classList.add('is-correct');
        } else if (!result.isCorrect && normalizeAnswerText(val) === normalizeAnswerText(rawValue)) {
          btn.classList.add('is-wrong');
        }
      }
    });

    if (this.feedbackEl) {
      this.feedbackEl.classList.remove('hidden', 'is-success', 'is-wrong');
      if (result.isCorrect) {
        this.feedbackEl.classList.add('is-success');
        this.feedbackEl.textContent = `✅ Puiku! +${result.pointsAwarded.toLocaleString('lt-LT')} tšk.`;
      } else {
        this.feedbackEl.classList.add('is-wrong');
        this.feedbackEl.textContent = `❌ Neteisingai. Teisingas atsakymas: ${result.correctDisplay}`;
      }
    }

    if (this.explanationEl && result.explanation) {
      this.explanationEl.textContent = `💡 ${result.explanation}`;
      this.explanationEl.classList.remove('hidden');
    }

    this.nextBtnEl?.classList.remove('hidden');
    if (this.nextBtnEl) {
      const atEnd = this.session.hasReachedMilestone();
      this.nextBtnEl.textContent = atEnd ? '🏆 Peržiūrėti apdovanojimą →' : 'Kitas klausimas →';
    }

    this._updateHeader();
  }

  _handleNext() {
    if (!this.session) return;
    if (this.session.hasReachedMilestone()) {
      this._renderMilestone();
      return;
    }
    this.session.advance();
    this._renderQuestion();
  }

  _handleRiskClick() {
    if (!this.session || !this.session.extendToTen()) return;
    this.session.advance();
    this._renderQuestion();
  }

  _renderMilestone() {
    if (!this.session) return;
    this.questionBodyEl?.classList.add('hidden');
    this.milestoneEl?.classList.remove('hidden');
    if (this.powersGridEl) this.powersGridEl.innerHTML = '';

    const canRainbow = this.session.unlockedRainbowMultiball();
    const tier1 = this.session.unlockTier1Choices();
    const canRisk = this.session.canRiskForTen();

    if (canRainbow) {
      const rb = BALL_POWERS.rainbow_multiball;
      if (this.milestoneTitleEl) this.milestoneTitleEl.textContent = '🌈 LEGENDINĖ PERGALĖ!';
      if (this.milestoneSubEl) {
        this.milestoneSubEl.textContent = `Atsakei ${this.session.correctCount} / ${this.session.answeredCount}! Laimėjai Super-Multiball galią ir +${this.session.bonusPoints.toLocaleString('lt-LT')} tšk.!`;
      }
      if (this.powersGridEl && rb) {
        this.powersGridEl.appendChild(this._createPowerCard(rb));
      }
      this.riskBtnEl?.classList.add('hidden');
      this.finishBtnEl?.classList.add('hidden');
      return;
    }

    if (tier1.length > 0) {
      if (this.milestoneTitleEl) this.milestoneTitleEl.textContent = '🎉 PUIKUS REZULTATAS!';
      if (this.milestoneSubEl) {
        this.milestoneSubEl.textContent = `Teisingai atsakei ${this.session.correctCount} iš ${this.session.answeredCount}. Pasirink kamuoliuko galią arba rizikuok dėl Super-Multiball!`;
      }
      if (this.powersGridEl) {
        for (const pDef of tier1) {
          this.powersGridEl.appendChild(this._createPowerCard(pDef));
        }
      }
      if (this.riskBtnEl) {
        this.riskBtnEl.classList.toggle('hidden', !canRisk);
      }
      this.finishBtnEl?.classList.add('hidden');
      return;
    }

    if (this.milestoneTitleEl) this.milestoneTitleEl.textContent = '📘 GERAS BANDYMAS!';
    if (this.milestoneSubEl) {
      this.milestoneSubEl.textContent = `Atsakei teisingai ${this.session.correctCount} iš ${this.session.answeredCount} (+${this.session.bonusPoints.toLocaleString('lt-LT')} tšk.). Kitą kartą galią atrakinsi surinkęs bent 4 teisingus!`;
    }
    this.riskBtnEl?.classList.add('hidden');
    this.finishBtnEl?.classList.remove('hidden');
  }

  _createPowerCard(pDef) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pq-power-card';
    btn.style.borderColor = pDef.color;
    btn.innerHTML = `
      <span class="pq-power-icon">${pDef.icon}</span>
      <strong>${pDef.name}</strong>
      <small>${pDef.desc}</small>
    `;
    btn.addEventListener('click', () => this._close(pDef.id));
    return btn;
  }
}
