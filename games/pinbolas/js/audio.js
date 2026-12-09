// ==================== REALISTINIS MECHANINIS PINBOLO GARSO SINTEZATORIUS ====================
// Veikia per Web Audio API be jokių išorinių MP3 failų, su garso ribotuvu (DynamicsCompressor) ir throttling.

const BUMPER_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];

export class PinballAudio {
  constructor() {
    this.muted = false;
    this.ctx = null;
    this.master = null;
    this.noiseBuffer = null;
    this._lastTimes = new Map();
    this._lastPlungerNotch = 0;
  }

  _ensureCtx() {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();

        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.setValueAtTime(-14, this.ctx.currentTime);
        comp.knee.setValueAtTime(18, this.ctx.currentTime);
        comp.ratio.setValueAtTime(6, this.ctx.currentTime);
        comp.attack.setValueAtTime(0.003, this.ctx.currentTime);
        comp.release.setValueAtTime(0.12, this.ctx.currentTime);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.75, this.ctx.currentTime);
        comp.connect(gain);
        gain.connect(this.ctx.destination);
        this.master = comp;

        // 0.5 sek. baltojo triukšmo buferis mechaniniams spragtelėjimams
        const len = Math.floor(this.ctx.sampleRate * 0.5);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        this.noiseBuffer = buf;
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch (e) {
      return null;
    }
  }

  _canPlay(key, minGapMs = 30) {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const prev = this._lastTimes.get(key) || 0;
    if (now - prev < minGapMs) return false;
    this._lastTimes.set(key, now);
    return true;
  }

  _tone(freqStart, freqEnd, dur = 0.08, type = 'triangle', gainVal = 0.14, delay = 0) {
    const ctx = this._ensureCtx();
    if (!ctx || !this.master) return;
    try {
      const t0 = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(30, freqStart), t0);
      if (freqEnd && freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), t0 + dur);
      }
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(gainVal, t0 + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.01);
    } catch (e) {
      // Ignoruojame
    }
  }

  _noise(dur = 0.04, filterFreq = 1800, q = 1.6, gainVal = 0.14, filterType = 'bandpass', delay = 0) {
    const ctx = this._ensureCtx();
    if (!ctx || !this.master || !this.noiseBuffer) return;
    try {
      const t0 = ctx.currentTime + delay;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(filterFreq, t0);
      filter.Q.setValueAtTime(q, t0);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(gainVal, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start(t0);
      src.stop(t0 + dur + 0.01);
    } catch (e) {
      // Ignoruojame
    }
  }

  // Mechaninis solenoido KLAKT pakeliant menteles
  playFlipperUp() {
    if (!this._canPlay('flip_up', 35)) return;
    this._noise(0.032, 1850, 1.8, 0.2, 'bandpass');
    this._tone(210, 92, 0.065, 'triangle', 0.2);
  }

  // Švelnesnis, žemesnis grįžimo garsas nuleidžiant menteles
  playFlipperDown() {
    if (!this._canPlay('flip_dn', 35)) return;
    this._noise(0.022, 900, 1.4, 0.09, 'lowpass');
    this._tone(128, 62, 0.055, 'sine', 0.12);
  }

  // Sodrus bamperio dūžis + kylanti muzikinė nata per combo seriją
  playBumper(comboIndex = 0) {
    if (!this._canPlay('bumper', 28)) return;
    const note = BUMPER_SCALE[Math.min(BUMPER_SCALE.length - 1, Math.max(0, comboIndex))];
    this._tone(160, 54, 0.09, 'triangle', 0.24);
    this._noise(0.025, 2200, 1.5, 0.12, 'bandpass');
    this._tone(note, note * 1.015, 0.13, 'sine', 0.14, 0.008);
  }

  // Guminis slingshot atmetimas
  playSlingshot() {
    if (!this._canPlay('sling', 40)) return;
    this._noise(0.03, 1450, 1.7, 0.14, 'bandpass');
    this._tone(340, 180, 0.085, 'square', 0.08);
  }

  // Greitas metalinis spinner tarškėjimas (priklauso nuo sukimosi greičio)
  playSpinnerTick(spinVel = 20) {
    if (!this._canPlay('spinner', 28)) return;
    const pitch = Math.min(4200, 1600 + Math.abs(spinVel) * 42);
    this._noise(0.014, 3400, 2.4, 0.08, 'bandpass');
    this._tone(pitch, pitch * 0.78, 0.022, 'triangle', 0.065);
  }

  // Spyruoklės tempimo spragtelėjimai
  playPlungerPull(pull01) {
    const notch = Math.floor(Math.max(0, Math.min(1, pull01)) * 10);
    if (notch <= 0) {
      this._lastPlungerNotch = 0;
      return;
    }
    if (notch !== this._lastPlungerNotch && this._canPlay('plunger_tick', 45)) {
      this._lastPlungerNotch = notch;
      this._noise(0.015, 2600 + notch * 120, 2.5, 0.06, 'bandpass');
    }
  }

  // Spyruoklės šūvis
  playPlungerRelease(power = 0.8) {
    this._lastPlungerNotch = 0;
    if (!this._canPlay('plunger_rel', 80)) return;
    const p = Math.max(0.2, Math.min(1, power));
    this._tone(130 + p * 90, 390 + p * 180, 0.16, 'sawtooth', 0.13);
    this._noise(0.11, 1200 + p * 1400, 1.1, 0.14, 'bandpass');
  }

  // Stiklinės rampos švilpimas
  playRampWhoosh() {
    if (!this._canPlay('ramp', 120)) return;
    this._noise(0.24, 2400, 1.4, 0.1, 'bandpass');
    this._tone(440, 980, 0.22, 'sine', 0.12);
    this._tone(660, 1320, 0.2, 'triangle', 0.08, 0.04);
  }

  playDropTarget() {
    if (!this._canPlay('dt', 35)) return;
    this._noise(0.03, 2800, 2.0, 0.11, 'bandpass');
    this._tone(640, 420, 0.075, 'triangle', 0.11);
  }

  playRollover(idx = 0) {
    if (!this._canPlay('ro', 40)) return;
    const f = 587 + (idx % 6) * 65;
    this._tone(f, f * 1.12, 0.075, 'sine', 0.09);
  }

  playTeleport() {
    if (!this._canPlay('tp', 140)) return;
    this._tone(320, 1280, 0.14, 'sine', 0.12);
    this._tone(960, 380, 0.14, 'triangle', 0.09, 0.05);
  }

  playKickback() {
    if (!this._canPlay('kb', 100)) return;
    this._tone(220, 740, 0.14, 'sawtooth', 0.12);
  }

  playShieldSave() {
    if (!this._canPlay('shield', 100)) return;
    this._tone(420, 840, 0.14, 'triangle', 0.14);
  }

  playSecretPortal() {
    if (!this._canPlay('portal', 200)) return;
    this._tone(260, 880, 0.26, 'sine', 0.15);
    this._tone(390, 1320, 0.28, 'triangle', 0.1, 0.06);
  }

  playQuizFanfare(legendary = false) {
    const notes = legendary ? [523, 659, 784, 1046, 1318, 1568] : [523, 659, 784, 1046];
    notes.forEach((n, i) => {
      this._tone(n, n, 0.14, 'triangle', 0.13, i * 0.075);
    });
  }

  playBossHit(hpLeft = 5) {
    if (!this._canPlay('boss_hit', 70)) return;
    const base = 260 + Math.max(0, 6 - hpLeft) * 65;
    this._noise(0.06, 1400, 1.3, 0.18, 'bandpass');
    this._tone(base, base * 0.65, 0.14, 'sawtooth', 0.15);
  }

  playBossExplosion() {
    if (!this._canPlay('boss_exp', 250)) return;
    this._noise(0.45, 700, 0.8, 0.26, 'lowpass');
    this._tone(160, 38, 0.42, 'sawtooth', 0.22);
    [523, 659, 784, 1046].forEach((n, i) => {
      this._tone(n, n, 0.24, 'triangle', 0.12, 0.15 + i * 0.07);
    });
  }

  playVictoryFanfare() {
    if (!this._canPlay('victory_fanfare', 400)) return;
    // Elektros žaibo blyksnis + žemas boso smūgis
    this._noise(0.18, 2800, 1.2, 0.2, 'bandpass', 0);
    this._tone(180, 60, 0.28, 'sawtooth', 0.18, 0);

    // Iškilminga pergalės fanfara (aukštėjanti akordų seka)
    const melody = [
      [523.25, 0.05, 0.16],
      [659.25, 0.14, 0.16],
      [783.99, 0.23, 0.16],
      [1046.5, 0.34, 0.24],
      [987.77, 0.56, 0.14],
      [1046.5, 0.70, 0.22],
      [1318.5, 0.92, 0.26],
      [1567.98, 1.14, 0.48]
    ];
    for (const [freq, delay, dur] of melody) {
      this._tone(freq, freq, dur, 'triangle', 0.16, delay);
      this._tone(freq * 0.5, freq * 0.5, dur, 'sine', 0.1, delay);
    }

    // 3 fejerverkų sprogimų kibirkštys
    [0.55, 0.95, 1.35].forEach((delay, idx) => {
      this._noise(0.14, 1800 + idx * 350, 0.9, 0.14, 'bandpass', delay);
      this._tone(1400 + idx * 240, 880, 0.14, 'sine', 0.08, delay + 0.02);
    });
  }

  playNudge(tilted = false) {
    if (!this._canPlay('nudge', 80)) return;
    if (tilted) {
      this._tone(180, 75, 0.35, 'sawtooth', 0.18);
    } else {
      this._noise(0.05, 420, 1.1, 0.16, 'lowpass');
    }
  }

  playDrain() {
    if (!this._canPlay('drain', 150)) return;
    this._tone(240, 88, 0.28, 'sawtooth', 0.11);
  }

  playCaptiveBell() {
    if (!this._canPlay('cap_bell', 70)) return;
    this._tone(1318.5, 1318.5, 0.22, 'sine', 0.18);
    this._tone(1975.5, 1975.5, 0.18, 'triangle', 0.1, 0.015);
  }

  playBallLock(lockCount = 1) {
    if (!this._canPlay('ball_lock', 120)) return;
    const base = 340 + lockCount * 110;
    this._tone(base, base * 1.4, 0.16, 'triangle', 0.14);
    this._tone(base * 1.5, base * 2, 0.14, 'sine', 0.1, 0.05);
  }

  playKickerBlast() {
    if (!this._canPlay('kicker', 100)) return;
    this._noise(0.12, 950, 0.9, 0.2, 'bandpass');
    this._tone(180, 560, 0.18, 'sawtooth', 0.15);
  }

  playCenterPost(up = true) {
    if (!this._canPlay('cpost', 100)) return;
    if (up) {
      this._tone(280, 680, 0.14, 'triangle', 0.14);
    } else {
      this._tone(420, 190, 0.14, 'sine', 0.1);
    }
  }

  playMovingTarget() {
    if (!this._canPlay('mtarget', 60)) return;
    this._tone(587, 880, 0.12, 'triangle', 0.13);
    this._tone(880, 1174, 0.12, 'sine', 0.09, 0.04);
  }

  // Garo švilpukas ir garų šnypštimas Bubių Garvežiui / Tuneliui
  playTrainWhistle() {
    if (!this._canPlay('train_whistle', 90)) return;
    this._tone(587.33, 587.33, 0.22, 'triangle', 0.16);
    this._tone(739.99, 739.99, 0.22, 'sine', 0.12, 0.01);
    this._tone(587.33, 554.37, 0.24, 'triangle', 0.14, 0.16);
    this._noise(0.18, 2600, 1.4, 0.08, 'bandpass', 0.02);
  }

  // Kosminis NSO spindulio garsas
  playUfoZap() {
    if (!this._canPlay('ufo_zap', 90)) return;
    this._tone(980, 440, 0.14, 'sine', 0.15);
    this._tone(440, 1320, 0.16, 'triangle', 0.13, 0.09);
  }

  // Piratų laivo patrankos šūvis ir magmos burbulų pokštelėjimas
  playCannon() {
    if (!this._canPlay('cannon', 90)) return;
    this._noise(0.24, 540, 0.8, 0.24, 'lowpass');
    this._tone(145, 38, 0.24, 'sawtooth', 0.2);
  }

  // Suderinamumo metodai
  playRamp() {
    this.playRampWhoosh();
  }
  playMission() {
    this.playQuizFanfare(false);
  }
  tone(freq, dur = 0.08, type = 'triangle', gainVal = 0.12) {
    this._tone(freq, freq, dur, type, gainVal);
  }
}
