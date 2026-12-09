// ==================== AUTENTIŠKAS TAŠKINIS LED EKRANAS (DMD) ====================

export class PinballDMD {
  constructor(canvasEl) {
    this.canvas = canvasEl;
    this.ctx = canvasEl ? canvasEl.getContext('2d') : null;
    this.viewW = 640;
    this.viewH = 68;
    this.displayedScore = 0;
    this.targetScore = 0;
    this.bannerQueue = [];
    this.activeBanner = null;
    this.dotPattern = null;
    this.time = 0;
    this.resize();
  }

  _buildDotPattern(ctx) {
    if (typeof document === 'undefined') return null;
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 4;
    pCanvas.height = 4;
    const pCtx = pCanvas.getContext('2d');
    pCtx.fillStyle = 'rgba(2, 6, 23, 0.48)';
    pCtx.fillRect(0, 0, 4, 4);
    pCtx.clearRect(1, 1, 2, 2);
    return ctx.createPattern(pCanvas, 'repeat');
  }

  resize() {
    if (!this.canvas || !this.ctx) return;
    const rect =
      typeof this.canvas.getBoundingClientRect === 'function'
        ? this.canvas.getBoundingClientRect()
        : { width: this.canvas.width || 640, height: this.canvas.height || 68 };
    const w = Math.max(260, Math.floor(rect.width) || 640);
    const h = Math.max(46, Math.floor(rect.height) || 54);
    const dpr = Math.min((typeof window !== 'undefined' ? window.devicePixelRatio : 1) || 1, 2);
    this.viewW = w;
    this.viewH = h;
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!this.dotPattern) {
      this.dotPattern = this._buildDotPattern(this.ctx);
    }
  }

  pushBanner(text, color = '#fbbf24', duration = 2.2) {
    if (!text) return;
    const item = {
      text: String(text),
      color,
      duration,
      timeLeft: duration
    };
    if (!this.activeBanner) {
      this.activeBanner = item;
    } else if (this.bannerQueue.length < 4) {
      this.bannerQueue.push(item);
    }
  }

  reset(initialScore = 0) {
    this.displayedScore = initialScore;
    this.targetScore = initialScore;
    this.bannerQueue = [];
    this.activeBanner = null;
  }

  update(dt, state = {}) {
    this.time += dt;
    this.targetScore = Math.max(0, Number(state.score) || 0);
    const diff = this.targetScore - this.displayedScore;
    if (Math.abs(diff) < 1) {
      this.displayedScore = this.targetScore;
    } else {
      this.displayedScore += diff * Math.min(1, dt * 14);
    }

    if (this.activeBanner) {
      this.activeBanner.timeLeft -= dt;
      if (this.activeBanner.timeLeft <= 0) {
        this.activeBanner = this.bannerQueue.shift() || null;
      }
    }

    this.render(state);
  }

  render(state = {}) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const w = this.viewW;
    const h = this.viewH;

    ctx.save();
    // Tamsus LED ekrano fonas su šiltu fosforo švytėjimu centre
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#090712');
    bg.addColorStop(0.5, '#160d1c');
    bg.addColorStop(1, '#06040b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const glowRad = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.55);
    glowRad.addColorStop(0, this.activeBanner ? 'rgba(251, 191, 36, 0.12)' : 'rgba(56, 189, 248, 0.08)');
    glowRad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glowRad;
    ctx.fillRect(0, 0, w, h);

    if (this.activeBanner) {
      this._renderBanner(ctx, w, h, this.activeBanner);
    } else {
      this._renderTelemetry(ctx, w, h, state);
    }

    // Taškinės LED matricos tinklelis viršuje
    if (this.dotPattern) {
      ctx.fillStyle = this.dotPattern;
      ctx.fillRect(0, 0, w, h);
    }

    // Subtilus įstrižas DMD stiklo atspindys
    const glass = ctx.createLinearGradient(0, 0, w, h);
    glass.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
    glass.addColorStop(0.35, 'rgba(255, 255, 255, 0)');
    glass.addColorStop(0.65, 'rgba(255, 255, 255, 0.04)');
    glass.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glass;
    ctx.fillRect(0, 0, w, h);

    ctx.restore();
  }

  _renderBanner(ctx, w, h, b) {
    const progress = 1 - b.timeLeft / b.duration;
    const pulse = 0.85 + 0.15 * Math.sin(this.time * 18);
    ctx.save();
    ctx.fillStyle = b.color;
    ctx.shadowColor = b.color;
    ctx.shadowBlur = 14 * pulse;
    const fontSize = Math.min(24, Math.max(15, Math.floor(w * 0.039)));
    ctx.font = `800 ${fontSize}px 'Fredoka', 'Outfit', monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Įvažiavimo efektas pirmas 0.18s + mirksinčios šoninės LED juostelės
    const slideOffset = progress < 0.09 ? (1 - progress / 0.09) * 26 : 0;
    const barPulse = Math.sin(this.time * 24) > 0 ? 1 : 0.35;
    ctx.globalAlpha = barPulse;
    ctx.fillRect(10, 14, 6, h - 28);
    ctx.fillRect(w - 16, 14, 6, h - 28);
    ctx.globalAlpha = 1;
    ctx.fillText(b.text, w * 0.5, h * 0.5 + slideOffset);
    ctx.restore();
  }

  _renderTelemetry(ctx, w, h, state) {
    const scoreStr = Math.floor(this.displayedScore).toLocaleString('lt-LT');
    const mult = Math.max(1, Number(state.multiplier) || 1);
    const ballsLeft = Math.max(0, Number(state.ballsRemaining) ?? 3);
    const floorCode = state.floorCode || '1F';
    const dmdInfo = state.dmdInfo || {};
    const tableLoop = Math.max(1, Number(state.tableLoop ?? dmdInfo.loop) || 1);
    const activePower = state.activePower || null;

    // 1. Pagrindinis taškų skaitiklis kairėje (aštrus LED švytėjimas)
    ctx.save();
    ctx.fillStyle = '#fde047';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 14;
    const scoreFont = Math.min(28, Math.max(19, Math.floor(w * 0.044)));
    ctx.font = `800 ${scoreFont}px 'Fredoka', monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(scoreStr, 14, h * 0.36);
    ctx.restore();

    // 2. Apatinė eilutė: misija arba aktyvi galia
    ctx.save();
    const msgColor = activePower ? activePower.color : dmdInfo.isWizard ? '#fde047' : '#38bdf8';
    ctx.fillStyle = msgColor;
    ctx.shadowColor = msgColor;
    ctx.shadowBlur = 7;
    ctx.font = "700 12px 'Outfit', monospace";
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    let bottomText = dmdInfo.title || 'MISIJA AKTYVI';
    if (activePower) {
      bottomText = `${activePower.icon} ${activePower.name.toUpperCase()} • ${Math.ceil(state.powerTimeLeft || 0)}s`;
    } else if (dmdInfo.kicker) {
      bottomText = `${dmdInfo.kicker} • ${dmdInfo.progressText || ''}`;
    }
    if (bottomText.length > 50) {
      bottomText = `${bottomText.slice(0, 48)}…`;
    }
    ctx.fillText(bottomText, 14, h * 0.77);
    ctx.restore();

    // 3. Dešinėje: ratas (R2+), daugiklis, aukštas ir kamuoliukų rutuliukai
    ctx.save();
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    // Daugiklis
    ctx.fillStyle = mult > 1 ? '#fde047' : '#94a3b8';
    ctx.shadowColor = mult > 1 ? '#f59e0b' : 'transparent';
    ctx.shadowBlur = mult > 1 ? 10 : 0;
    ctx.font = "800 18px 'Fredoka', monospace";
    ctx.fillText(`×${mult}`, w - 14, h * 0.34);

    // Aukštas
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#38bdf8';
    ctx.font = "800 13px 'Outfit', monospace";
    ctx.fillText(floorCode, w - 62, h * 0.34);

    // Rato skaitiklis (nuo 2-ojo rato visada matomas viršuje dešinėje)
    if (tableLoop > 1) {
      ctx.fillStyle = '#fde047';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 8;
      ctx.font = "800 13px 'Fredoka', monospace";
      ctx.fillText(`🏆 R${tableLoop}`, w - 96, h * 0.34);
      ctx.shadowBlur = 0;
    }

    // Kamuoliukų LED lemputės
    for (let i = 0; i < 3; i++) {
      const cx = w - 20 - (2 - i) * 16;
      const cy = h * 0.76;
      const lit = i < ballsLeft;
      ctx.fillStyle = lit ? '#34d399' : '#1e293b';
      ctx.shadowColor = lit ? '#34d399' : 'transparent';
      ctx.shadowBlur = lit ? 8 : 0;
      ctx.beginPath();
      ctx.arc(cx, cy, 4.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
