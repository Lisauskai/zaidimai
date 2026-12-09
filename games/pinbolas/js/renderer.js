// ==================== ANTIGRAVITACIJOS PINBOLAS – STERN / DEMON'S TILT 2D RENDERER ====================
import { FLOORS } from './camera.js?v=20261209b';
import { getBallSkin } from './powers.js?v=20261209b';
import { paintPlayfieldArt, getTableSkinVersion } from './art.js?v=20261209b';

const MAX_PARTICLES = 160;
const VICTORY_FIREWORK_COLORS = ['#fde047', '#38bdf8', '#f472b6', '#34d399', '#fb923c', '#c084fc', '#facc15'];

function formatCompactCooldown(seconds) {
  const total = Math.max(0, Math.ceil(Number(seconds) || 0));
  const mins = Math.floor(total / 60);
  const secs = String(total % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

function hexToRgba(hex, alpha = 1) {
  if (typeof hex !== 'string' || !hex.startsWith('#')) {
    return `rgba(56, 189, 248, ${alpha})`;
  }
  let clean = hex.slice(1);
  if (clean.length === 3) {
    clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
  }
  const num = parseInt(clean, 16);
  if (!Number.isFinite(num)) return `rgba(56, 189, 248, ${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function rRect(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x + rad, y + h);
  ctx.arcTo(x, y + h, x, y + h - rad, rad);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.closePath();
}

function computeOffsetRails(points, halfWidth) {
  const left = [];
  const right = [];
  const segNormals = [];
  for (let i = 0; i < points.length - 1; i++) {
    const dx = points[i + 1].x - points[i].x;
    const dy = points[i + 1].y - points[i].y;
    const len = Math.hypot(dx, dy) || 1;
    segNormals.push({ x: -dy / len, y: dx / len });
  }
  for (let i = 0; i < points.length; i++) {
    let nx = 0;
    let ny = 0;
    if (i === 0) {
      nx = segNormals[0].x;
      ny = segNormals[0].y;
    } else if (i === points.length - 1) {
      nx = segNormals[segNormals.length - 1].x;
      ny = segNormals[segNormals.length - 1].y;
    } else {
      const n1 = segNormals[i - 1];
      const n2 = segNormals[i];
      const mx = n1.x + n2.x;
      const my = n1.y + n2.y;
      const mLen = Math.hypot(mx, my) || 1;
      const ux = mx / mLen;
      const uy = my / mLen;
      const dot = Math.max(0.55, ux * n1.x + uy * n1.y);
      const scale = Math.min(1.7, 1 / dot);
      nx = ux * scale;
      ny = uy * scale;
    }
    left.push({ x: points[i].x + nx * halfWidth, y: points[i].y + ny * halfWidth });
    right.push({ x: points[i].x - nx * halfWidth, y: points[i].y - ny * halfWidth });
  }
  return { left, right };
}

export class PinballRenderer {
  constructor() {
    this.popups = [];
    this.particles = [];
    this.shockwaves = [];
    this.time = 0;
    this._boardCache = new Map();
    this._glowSprites = new Map();
    this.lightShow = {
      mode: 'chase',
      color: null,
      timer: 0,
      maxTimer: 0,
      originY: 1100
    };
    this.screenStrobe = {
      timer: 0,
      maxTimer: 0,
      color: '#fde047'
    };
    this.glassFlare = 0;
    this.victoryShow = {
      active: false,
      timer: 0,
      maxTimer: 5.5,
      spawning: false,
      bossX: 400,
      bossY: 280,
      flashAlpha: 0,
      nextFireworkTimer: 0,
      nextLightningTimer: 0,
      fireworks: [],
      lightningBolts: []
    };
  }

  resetVictoryCelebration() {
    this.victoryShow.active = false;
    this.victoryShow.timer = 0;
    this.victoryShow.spawning = false;
    this.victoryShow.flashAlpha = 0;
    this.victoryShow.nextFireworkTimer = 0;
    this.victoryShow.nextLightningTimer = 0;
    this.victoryShow.fireworks = [];
    this.victoryShow.lightningBolts = [];
  }

  windDownVictoryCelebration() {
    if (!this.victoryShow.active) return;
    this.victoryShow.spawning = false;
    this.victoryShow.timer = Math.min(this.victoryShow.timer, 0.8);
  }

  _spawnVictoryFirework(nx = null, ny = null) {
    const cx = nx !== null ? nx : 0.14 + Math.random() * 0.72;
    const cy = ny !== null ? ny : 0.14 + Math.random() * 0.54;
    const colA = VICTORY_FIREWORK_COLORS[Math.floor(Math.random() * VICTORY_FIREWORK_COLORS.length)];
    const colB = VICTORY_FIREWORK_COLORS[Math.floor(Math.random() * VICTORY_FIREWORK_COLORS.length)];
    const sparkCount = 24;
    const sparks = [];
    for (let i = 0; i < sparkCount; i++) {
      const ang = (i / sparkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const spd = 0.24 + Math.random() * 0.36;
      const life = 0.78 + Math.random() * 0.48;
      sparks.push({
        nx: cx,
        ny: cy,
        prevNx: cx,
        prevNy: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd * 0.85,
        r: 2.2 + Math.random() * 2.4,
        color: i % 2 === 0 ? colA : colB,
        life,
        maxLife: life
      });
    }
    if (this.victoryShow.fireworks.length >= 14) {
      this.victoryShow.fireworks.shift();
    }
    this.victoryShow.fireworks.push({
      nx: cx,
      ny: cy,
      color: colA,
      life: 0.45,
      maxLife: 0.45,
      maxRadius: 56 + Math.random() * 38,
      sparks
    });
  }

  _spawnVictoryLightning(originNx = 0.5, originNy = 0.24) {
    const targets = [
      [0.06, 0.08],
      [0.94, 0.08],
      [0.08, 0.58],
      [0.92, 0.58],
      [0.24, 0.92],
      [0.76, 0.92]
    ];
    for (let i = 0; i < 5; i++) {
      const [tx, ty] = targets[(i + Math.floor(Math.random() * targets.length)) % targets.length];
      const steps = 6;
      const points = [{ nx: originNx, ny: originNy }];
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        points.push({
          nx: originNx + (tx - originNx) * t + (Math.random() - 0.5) * 0.14,
          ny: originNy + (ty - originNy) * t + (Math.random() - 0.5) * 0.1
        });
      }
      points.push({ nx: tx, ny: ty });
      const life = 0.35 + Math.random() * 0.2;
      this.victoryShow.lightningBolts.push({
        points,
        color: i % 2 === 0 ? '#fde047' : '#38bdf8',
        life,
        maxLife: life
      });
    }
  }

  triggerVictoryCelebration(bossX = 400, bossY = 280, duration = 5.5) {
    const dur = Math.max(1.5, Number(duration) || 5.5);
    this.victoryShow.active = true;
    this.victoryShow.spawning = true;
    this.victoryShow.timer = dur;
    this.victoryShow.maxTimer = dur;
    this.victoryShow.bossX = Number(bossX) || 400;
    this.victoryShow.bossY = Number(bossY) || 280;
    this.victoryShow.flashAlpha = 0.92;
    this.victoryShow.nextFireworkTimer = 0.32;
    this.victoryShow.nextLightningTimer = 0.55;
    this.victoryShow.fireworks = [];
    this.victoryShow.lightningBolts = [];

    this._spawnVictoryLightning(0.5, 0.24);
    this._spawnVictoryFirework(0.22, 0.24);
    this._spawnVictoryFirework(0.78, 0.24);
    this._spawnVictoryFirework(0.5, 0.18);
    this._spawnVictoryFirework(0.35, 0.42);
    this.triggerLightShow('strobe', '#fde047', dur, bossY);
    this.triggerScreenStrobe('#fde047', dur);
  }

  addPopup(x, y, text, color = '#fde047', scale = 1) {
    this.popups.push({
      x,
      y,
      text: String(text),
      color,
      scale: Number(scale) || 1,
      life: 1.0,
      maxLife: 1.0
    });
  }

  spawnBurst(x, y, color = '#fde047', count = 12) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= MAX_PARTICLES) this.particles.shift();
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const spd = 90 + Math.random() * 210;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2 + Math.random() * 2.8,
        color,
        life: 0.38 + Math.random() * 0.25,
        maxLife: 0.62
      });
    }
  }

  spawnShockwave(x, y, color = '#38bdf8', maxRadius = 105) {
    if (this.shockwaves.length > 14) this.shockwaves.shift();
    this.shockwaves.push({
      x,
      y,
      color,
      maxRadius,
      life: 0.36,
      maxLife: 0.36
    });
  }

  triggerScreenStrobe(color = '#fde047', duration = 0.65) {
    const dur = Math.max(0.2, Number(duration) || 0.65);
    this.screenStrobe.color = color;
    this.screenStrobe.timer = dur;
    this.screenStrobe.maxTimer = dur;
  }

  triggerLightShow(mode = 'flash', color = '#38bdf8', duration = 0.55, originY = 1100) {
    const dur = Math.max(0.2, Number(duration) || 0.55);
    const keepStrobe = this.lightShow.mode === 'strobe' && this.lightShow.timer > 0.15 && mode !== 'strobe';
    if (!keepStrobe) {
      this.lightShow.mode = mode;
      this.lightShow.color = color;
      this.lightShow.timer = dur;
      this.lightShow.maxTimer = dur;
      this.lightShow.originY = Number(originY) || 1100;
    }
    if (mode === 'strobe') {
      this.triggerScreenStrobe(color || '#fde047', dur);
    }
    this.glassFlare = Math.min(1, this.glassFlare + (mode === 'strobe' ? 0.55 : 0.22));
  }

  updateEffects(dt) {
    this.time += dt;
    if (this.lightShow.timer > 0) {
      this.lightShow.timer = Math.max(0, this.lightShow.timer - dt);
      if (this.lightShow.timer <= 0) {
        this.lightShow.mode = 'chase';
        this.lightShow.color = null;
      }
    }
    if (this.screenStrobe.timer > 0) {
      this.screenStrobe.timer = Math.max(0, this.screenStrobe.timer - dt);
    }
    if (this.glassFlare > 0) {
      this.glassFlare = Math.max(0, this.glassFlare - dt * 1.9);
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.life -= dt;
      p.y -= 44 * dt;
      if (p.life <= 0) this.popups.splice(i, 1);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.95;
      pt.vy *= 0.95;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) this.shockwaves.splice(i, 1);
    }

    if (this.victoryShow.active) {
      const vs = this.victoryShow;
      if (vs.flashAlpha > 0) {
        vs.flashAlpha = Math.max(0, vs.flashAlpha - dt * 1.9);
      }
      if (vs.spawning && vs.timer > 0) {
        vs.timer = Math.max(0, vs.timer - dt);
        vs.nextFireworkTimer -= dt;
        if (vs.nextFireworkTimer <= 0) {
          this._spawnVictoryFirework();
          vs.nextFireworkTimer = 0.34 + Math.random() * 0.22;
        }
        vs.nextLightningTimer -= dt;
        if (vs.nextLightningTimer <= 0 && vs.timer > vs.maxTimer - 2.8) {
          this._spawnVictoryLightning(0.5 + (Math.random() - 0.5) * 0.16, 0.22);
          vs.nextLightningTimer = 0.62 + Math.random() * 0.34;
        }
        if (vs.timer <= 0) {
          vs.spawning = false;
        }
      }

      for (let i = vs.lightningBolts.length - 1; i >= 0; i--) {
        vs.lightningBolts[i].life -= dt;
        if (vs.lightningBolts[i].life <= 0) vs.lightningBolts.splice(i, 1);
      }

      for (let i = vs.fireworks.length - 1; i >= 0; i--) {
        const fw = vs.fireworks[i];
        if (fw.life > 0) fw.life = Math.max(0, fw.life - dt);
        for (let j = fw.sparks.length - 1; j >= 0; j--) {
          const sp = fw.sparks[j];
          sp.prevNx = sp.nx;
          sp.prevNy = sp.ny;
          sp.nx += sp.vx * dt;
          sp.ny += sp.vy * dt;
          sp.vy += 0.28 * dt;
          sp.vx *= 0.97;
          sp.vy *= 0.97;
          sp.life -= dt;
          if (sp.life <= 0) fw.sparks.splice(j, 1);
        }
        if (fw.life <= 0 && fw.sparks.length === 0) {
          vs.fireworks.splice(i, 1);
        }
      }

      if (!vs.spawning && vs.fireworks.length === 0 && vs.lightningBolts.length === 0 && vs.flashAlpha <= 0) {
        vs.active = false;
      }
    }
  }

  // ==================== IŠ ANKSTO SUGENERUOTA 2.5D STALO LENTA (OFFSCREEN CACHE) ====================
  _getOrBuildBoardCanvas(physics, options = {}) {
    const id = physics.table?.id || 'room';
    const skinVer = getTableSkinVersion(id);
    const cleanFlag = options.cleanBlueprintFrame ? 1 : 0;
    const prefix = `${id}_${physics.width}_${physics.height}_cf${cleanFlag}_s`;
    const key = `${prefix}${skinVer}`;
    if (this._boardCache.has(key)) return this._boardCache.get(key);

    for (const oldKey of this._boardCache.keys()) {
      if (oldKey.startsWith(prefix)) {
        this._boardCache.delete(oldKey);
      }
    }

    let off = null;
    if (typeof OffscreenCanvas !== 'undefined') {
      off = new OffscreenCanvas(physics.width, physics.height);
    } else if (typeof document !== 'undefined') {
      off = document.createElement('canvas');
      off.width = physics.width;
      off.height = physics.height;
    }
    if (!off) return null;

    const octx = off.getContext('2d');
    if (octx) {
      paintPlayfieldArt(octx, physics, options);
    }
    this._boardCache.set(key, off);
    return off;
  }

  // ==================== PAGRINDINIS KADRO PIEŠIMAS ====================
  render(ctx, physics, camera, viewW, viewH, extra = {}) {
    ctx.save();
    ctx.clearRect(0, 0, viewW, viewH);

    const cleanFrame = Boolean(extra.cleanBlueprintFrame);
    const boardOpts = { cleanBlueprintFrame: cleanFrame };

    const theme = physics.table?.theme || {};
    if (cleanFrame) {
      ctx.fillStyle = '#070c18';
      ctx.fillRect(0, 0, viewW, viewH);
    } else {
      const bgGrad = ctx.createLinearGradient(0, 0, 0, viewH);
      bgGrad.addColorStop(0, theme.bgTop || '#070d22');
      bgGrad.addColorStop(1, theme.bgBot || '#040814');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, viewW, viewH);
    }

    ctx.save();
    camera.applyTransform(ctx);

    // 1. Statinė iš anksto iškepta aukštos raiškos stalo lenta (tik matomos srities 9-arg blit)
    const boardCanvas = this._getOrBuildBoardCanvas(physics, boardOpts);
    let visTop = 0;
    let visBot = physics.height;
    if (boardCanvas && boardCanvas.width > 0 && boardCanvas.height > 0) {
      const bw = Math.floor(boardCanvas.width);
      const bh = Math.floor(boardCanvas.height);
      const camY = Number.isFinite(camera?.y) ? camera.y : 0;
      const shakeY = Number.isFinite(camera?.shakeY) ? Math.abs(camera.shakeY) : 0;
      const visibleH =
        Number.isFinite(camera?.visibleWorldH) && camera.visibleWorldH > 0 ? camera.visibleWorldH : bh;
      const pad = Math.ceil(shakeY) + 28;
      const sy = Math.max(0, Math.min(bh - 1, Math.floor(camY - pad)));
      const sh = Math.max(1, Math.min(bh - sy, Math.ceil(visibleH + pad * 2)));
      visTop = sy;
      visBot = sy + sh;
      ctx.drawImage(boardCanvas, 0, sy, bw, sh, 0, sy, bw, sh);
    } else {
      paintPlayfieldArt(ctx, physics, boardOpts);
    }

    // 2. Stalo šviesos įdėklai (Light Inserts), šoninės LED lemputės ir kampiniai flasheriai
    this._drawLightInserts(ctx, physics, extra);
    this._drawCabinetLEDs(ctx, physics, extra, visTop, visBot);
    if (!cleanFrame) {
      this._drawCornerFlashers(ctx, physics, extra, visTop, visBot);
    }

    // 3. Smūgio šviesos bangos per lentą
    this._drawShockwaves(ctx);

    // 4. Stalo elementai (0 sluoksnis)
    const tableId = physics.table?.id || 'station';
    this._drawGravityZones(ctx, physics.gravityZones);
    this._drawBoostPads(ctx, physics.boostPads);
    this._drawKickbacks(ctx, physics.kickbacks);
    this._drawMagnets(ctx, physics.magnets);
    this._drawPulseEffects(ctx, physics.pulseEffects, physics);
    this._drawRollovers(ctx, physics.rollovers);
    this._drawTeleporters(ctx, physics.teleporters);
    this._drawBallLocks(ctx, physics.ballLocks);
    this._drawKickers(ctx, physics.kickers);
    this._drawWarpRings(ctx, physics.warpRings);
    this._drawSinkholes(ctx, physics.sinkholes);
    this._drawCrystals(ctx, physics.crystals, tableId);
    if (physics.hasPlunger) this._drawPlunger(ctx, physics.plunger, physics.height);
    this._drawWalls(ctx, physics.walls, 0, physics.balls, tableId);
    this._drawOneWayGates(ctx, physics.oneWayGates);
    this._drawDropTargets(ctx, physics.dropTargets);
    this._drawMovingTargets(ctx, physics.movingTargets);
    this._drawMovingToys(ctx, physics.movingToys);
    this._drawTunnelTrains(ctx, physics.tunnelTrains);
    this._drawAsteroids(ctx, physics.asteroids);
    this._drawMagmaBubbles(ctx, physics.magmaBubbles);
    this._drawToyPickups(ctx, physics.toyPickups);
    this._drawCaptiveBalls(ctx, physics.captiveBalls);
    this._drawSlingshots(ctx, physics.slingshots, tableId);
    this._drawPosts(ctx, physics.posts);
    this._drawGears(ctx, physics.gears);
    this._drawSpinners(ctx, physics.spinners);
    this._drawBumpers(ctx, physics.bumpers, tableId);
    if (physics.boss) this._drawBoss(ctx, physics.boss);
    if (physics.centerPost) this._drawCenterPost(ctx, physics.centerPost);
    if (physics.centerShield?.active && physics.hasPlunger) {
      this._drawCenterShield(ctx, physics.centerShield);
    }
    if (physics.bounceFloor) {
      this._drawBounceFloor(ctx, physics.bounceFloor);
    }
    this._drawFlippers(ctx, physics.flippers, physics.tilted, tableId);

    const powerState = extra.powerState || null;
    if (powerState?.lightningBolts?.length) {
      this._drawLightningBolts(ctx, powerState.lightningBolts);
    }

    const skinId = extra.ballSkinId || 'chrome';

    // 5. 0 sluoksnio chromuoti kamuoliukai + dinaminė šviesa ant lentos
    this._drawBalls(ctx, physics.balls, 0, powerState, skinId);

    // 6. Skaidrios 2-ojo sluoksnio stiklinės rampos su šešėliais ir poliruotais chromo bėgiais
    this._drawRamps(ctx, physics.ramps);

    // 7. 1 sluoksnio kamuoliukai (ant pakeltos rampos, +12% dydis ir atskirtas šešėlis)
    this._drawBalls(ctx, physics.balls, 1, powerState, skinId);

    // 8. Dalelės, misijos rodyklės ir taškų iššokimai
    this._drawParticles(ctx);
    if (Array.isArray(extra.missionHighlights) && extra.missionHighlights.length > 0) {
      this._drawMissionHighlights(ctx, extra.missionHighlights);
    }
    this._drawPopups(ctx);

    ctx.restore();

    // 9. Blizgus pinbolo stiklo atspindžio sluoksnis ir 4 kampų šviesos blyksniai (screen-space)
    if (!cleanFrame) {
      this._drawGlassOverlay(ctx, viewW, viewH);
      this._drawScreenCornerStrobes(ctx, viewW, viewH);
    }

    if (
      this.victoryShow.active ||
      this.victoryShow.fireworks.length > 0 ||
      this.victoryShow.lightningBolts.length > 0
    ) {
      this._drawVictoryCelebration(ctx, viewW, viewH);
    }

    if (extra.secretRoom) {
      this._drawSecretRoomBanner(ctx, extra.secretRoom, viewW);
    } else if (extra.secretRoomExitBanner) {
      this._drawSecretRoomExitBanner(ctx, extra.secretRoomExitBanner, viewW);
    }

    if (physics.tilted) {
      ctx.save();
      ctx.fillStyle = 'rgba(220, 38, 38, 0.88)';
      ctx.fillRect(0, viewH * 0.42, viewW, 64);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 30px Fredoka, Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⚠️ TILT! MENTELĖS UŽBLOKUOTOS', viewW * 0.5, viewH * 0.42 + 32);
      ctx.restore();
    }

    camera.drawMiniMap(ctx, physics.balls);

    if (extra.flashAlpha > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(186, 230, 253, ${Math.min(1, extra.flashAlpha).toFixed(3)})`;
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
    }

    ctx.restore();
  }

  _drawWarpRings(ctx, warpRings = []) {
    for (const wr of warpRings) {
      ctx.save();
      ctx.translate(wr.x, wr.y);
      ctx.strokeStyle = wr.capturedBallId !== null ? '#fde047' : wr.color || '#22d3ee';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, wr.radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, wr.radius * 0.68, this.time * 4, this.time * 4 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#e0f2fe';
      ctx.font = '800 10px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`🌀 ${wr.label}`, 0, wr.radius + 14);
      ctx.restore();
    }
  }

  _getGlowSprite(color) {
    if (!this._glowSprites) this._glowSprites = new Map();
    const key = typeof color === 'string' && color.trim() ? color.trim() : '#38bdf8';
    if (this._glowSprites.has(key)) return this._glowSprites.get(key);
    let sp = null;
    if (typeof OffscreenCanvas !== 'undefined') {
      sp = new OffscreenCanvas(32, 32);
    } else if (typeof document !== 'undefined') {
      sp = document.createElement('canvas');
      sp.width = 32;
      sp.height = 32;
    }
    if (!sp) return null;
    const sctx = sp.getContext('2d');
    if (!sctx) return null;
    const g = sctx.createRadialGradient(16, 16, 1.5, 16, 16, 16);
    try {
      g.addColorStop(0, key);
      g.addColorStop(0.42, key);
    } catch (e) {
      g.addColorStop(0, '#38bdf8');
      g.addColorStop(0.42, '#38bdf8');
    }
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, 32, 32);
    if (this._glowSprites.size >= 32) {
      const oldest = this._glowSprites.keys().next().value;
      this._glowSprites.delete(oldest);
    }
    this._glowSprites.set(key, sp);
    return sp;
  }

  // ==================== ŠONINĖS KABINOS IR LANKO LED JUOSTOS ====================
  _drawCabinetLEDs(ctx, physics, extra, visTop = -40, visBot = 9999) {
    const w = physics.width;
    const h = physics.height;
    const theme = physics.table?.theme || {};
    const primary = theme.primary || '#38bdf8';
    const secondary = theme.secondary || '#34d399';
    const accent = theme.accent || '#f472b6';

    const sideCount = physics.hasPlunger ? 20 : 14;
    const archRx = (w - 48) * 0.5;
    const archRy = Math.min(232, Math.round(h * 0.13));
    const archCy = archRy + 28;
    const yStart = physics.hasPlunger ? archCy : 120;
    const yEnd = physics.hasPlunger ? h - 120 : h - 100;
    const leds = [];

    for (let i = 0; i < sideCount; i++) {
      const y = yStart + (i / Math.max(1, sideCount - 1)) * (yEnd - yStart);
      if (y < visTop - 20 || y > visBot + 20) continue;
      leds.push({ x: 12, y, idx: i });
      leds.push({ x: w - 12, y, idx: i });
    }

    if (physics.hasPlunger && archCy - archRy <= visBot + 20 && archCy >= visTop - 20) {
      for (let i = 0; i < 12; i++) {
        const ang = Math.PI + ((i + 0.5) / 12) * Math.PI;
        leds.push({
          x: w * 0.5 + Math.cos(ang) * archRx,
          y: archCy + Math.sin(ang) * archRy,
          idx: i + sideCount
        });
      }
    }
    if (leds.length === 0) return;

    const activeShow = this.lightShow.timer > 0 ? this.lightShow.mode : 'chase';
    const isStrobe =
      Boolean(extra.wizardActive) ||
      extra.powerState?.activeId === 'rainbow_multiball' ||
      activeShow === 'strobe';

    // 1. Korpuso matiniai juodi LED lizdai su plieno žiedu
    ctx.save();
    ctx.fillStyle = '#05070b';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1;
    for (const led of leds) {
      ctx.beginPath();
      ctx.arc(led.x, led.y, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 2. Ryškūs apvalūs LED taškai su iš anksto paruoštu 32x32 švytėjimo sprite'u (be radialGradient kūrimo per kadrą)
    const palette = [primary, secondary, accent, '#fde047'];
    const states = [];

    for (const led of leds) {
      let col = primary;
      let bright = 0.35;

      if (isStrobe) {
        const hue = (Math.floor(((this.time * 280 + led.idx * 24) % 360) / 30) * 30) % 360;
        col = `hsl(${hue}, 100%, 58%)`;
        bright = 0.6 + 0.4 * Math.sin(this.time * 22 + led.idx * 0.9);
      } else if (activeShow === 'flash') {
        const dist = Math.abs(led.y - this.lightShow.originY);
        const wave = Math.max(0, 1 - dist / 460);
        const fade = this.lightShow.timer / Math.max(0.05, this.lightShow.maxTimer);
        col = this.lightShow.color || primary;
        bright = 0.28 + 0.72 * wave * fade;
      } else if (activeShow === 'chase_up') {
        const phase = (led.idx + this.time * 26) % 6;
        col = this.lightShow.color || secondary;
        bright = phase < 2.2 ? 0.96 : 0.25;
      } else {
        const wave = Math.sin(this.time * 4.5 - led.idx * 0.55);
        col = palette[led.idx % 2 === 0 ? 0 : 1];
        bright = wave > 0.2 ? 0.48 + wave * 0.52 : 0.24;
      }
      states.push({ led, col, bright });
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const st of states) {
      if (st.bright <= 0.35) continue;
      const sprite = this._getGlowSprite(st.col);
      ctx.globalAlpha = Math.min(0.6, st.bright * 0.42);
      if (sprite) {
        ctx.drawImage(sprite, st.led.x - 11, st.led.y - 11, 22, 22);
      } else {
        ctx.fillStyle = st.col;
        ctx.beginPath();
        ctx.arc(st.led.x, st.led.y, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    for (const st of states) {
      ctx.globalAlpha = Math.min(1, 0.35 + st.bright * 0.65);
      ctx.fillStyle = st.col;
      ctx.beginPath();
      ctx.arc(st.led.x, st.led.y, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.beginPath();
      ctx.arc(st.led.x - 0.9, st.led.y - 0.9, 1.0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawCornerFlashers(ctx, physics, extra = {}, visTop = -40, visBot = 9999) {
    if (!physics.hasPlunger) return;
    if (visTop > 160 || visBot < 0) return;
    const laneLeft = physics.plunger?.laneLeft ?? physics.width - 80;
    const h = physics.height;
    const activeShow = this.lightShow.timer > 0;
    const isStrobe = Boolean(extra.wizardActive) || extra.powerState?.activeId === 'rainbow_multiball';
    const intensity = isStrobe
      ? 0.55 + 0.45 * Math.sin(this.time * 24)
      : activeShow
      ? Math.min(1, (this.lightShow.timer / Math.max(0.08, this.lightShow.maxTimer)) * 1.1)
      : 0.12 + 0.08 * Math.sin(this.time * 3.5);
    const col = isStrobe ? '#fde047' : this.lightShow.color || physics.table?.theme?.accent || '#38bdf8';
    const domes = [
      [54, 72],
      [laneLeft - 28, 72]
    ];

    for (const [fx, fy] of domes) {
      ctx.save();
      ctx.translate(fx, fy);
      if (intensity > 0.16) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const flare = ctx.createRadialGradient(0, 0, 4, 0, 0, 68 * (0.6 + intensity * 0.6));
        flare.addColorStop(0, '#ffffff');
        flare.addColorStop(0.35, col);
        flare.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = Math.min(0.95, intensity * 0.85);
        ctx.fillStyle = flare;
        ctx.beginPath();
        ctx.arc(0, 0, 68 * (0.6 + intensity * 0.6), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Kupolas su metaliniu žiedu
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      const domeG = ctx.createRadialGradient(-3, -3, 1, 0, 0, 11);
      domeG.addColorStop(0, '#ffffff');
      domeG.addColorStop(0.45, intensity > 0.45 ? '#fef08a' : col);
      domeG.addColorStop(1, '#1e293b');
      ctx.fillStyle = domeG;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // ==================== ŠVIESOS ĮDĖKLAI LENTOJE (LIGHT INSERTS) ====================
  _drawLightInserts(ctx, physics, extra = {}) {
    const missionHighlights = Array.isArray(extra.missionHighlights) ? extra.missionHighlights : [];
    const mult = Math.max(1, Number(extra.multiplier) || 1);
    const wizardActive = Boolean(extra.wizardActive);
    const chaseIdx = Math.floor(this.time * 5.5) % 3;
    const isHighlighted = (x, y) =>
      missionHighlights.some((h) => Math.hypot(h.x - x, h.y - y) < 44);

    // 1. Trikampės šviesos rodyklės priešais kiekvieną rampą
    for (const r of physics.ramps) {
      const ex = r.entry.x;
      const ey = r.entry.y;
      const active = isHighlighted(ex, ey);
      for (let i = 0; i < 3; i++) {
        const yPos = ey + 42 + i * 32;
        const lit = active ? i === 2 - chaseIdx : i === 0;
        this._drawChevronInsert(ctx, ex, yPos, r.color || '#22d3ee', lit, active ? 1 : 0.45);
      }
    }

    // 2. Apatinės daugiklio rombo lemputės (2×, 3×, 4×, 5×) ir JACKPOT medalionas
    if (physics.hasPlunger) {
      const cx = physics.playCenterX ?? 372;
      const h = physics.height;
      const multLevels = [
        [2, h - 310, '#38bdf8'],
        [3, h - 348, '#34d399'],
        [4, h - 386, '#fbbf24'],
        [5, h - 424, '#f43f5e']
      ];
      for (const [lvl, ly, col] of multLevels) {
        const lit = mult >= lvl || wizardActive;
        const pulse = lit ? 0.8 + 0.2 * Math.sin(this.time * 7 + lvl) : 0.2;
        this._drawDiamondInsert(ctx, cx, ly, `${lvl}×`, col, lit, pulse);
      }

      const jackpotLit = wizardActive || mult >= 4;
      const jpPulse = jackpotLit ? 0.65 + 0.35 * Math.sin(this.time * 9) : 0.18;
      this._drawCircleInsert(ctx, cx, h - 480, 19, '★', '#fde047', jackpotLit, jpPulse);

      for (const kb of physics.kickbacks) {
        const ready = kb.cooldown <= 0;
        const pulse = ready ? 0.6 + 0.4 * Math.sin(this.time * 5) : 0.15;
        this._drawChevronInsert(ctx, kb.x + kb.w * 0.5, kb.y + kb.h + 24, kb.color || '#38bdf8', ready, pulse, 0);
      }
    }

    // 3. Viktorinos ir Slapto portalo šviesos įdėklai
    for (const sh of physics.sinkholes) {
      if (sh.mode === 'quiz') {
        const ready = (sh.quizCooldown || 0) <= 0;
        const pulse = ready ? 0.55 + 0.45 * Math.sin(this.time * 6) : 0.2;
        this._drawChevronInsert(ctx, sh.x + 28, sh.y + 42, '#fbbf24', ready, pulse, -0.5);
      } else if (sh.mode === 'secret_portal') {
        const lit = sh.unlocked;
        const pulse = lit ? 0.6 + 0.4 * Math.sin(this.time * 7) : 0.15;
        this._drawChevronInsert(ctx, sh.x, sh.y + 52, '#22c55e', lit, pulse, 0);
      }
    }

    // 4. Boso zonos įspėjamasis trikampis + naujų mechanikų šviesos įdėklai
    if (physics.boss) {
      const b = physics.boss;
      const pulse = b.vulnerable ? 0.6 + 0.4 * Math.sin(this.time * 8) : 0.2;
      this._drawChevronInsert(ctx, b.x, b.y + 72, b.color || '#f43f5e', b.vulnerable, pulse, 0);
    }

    for (const bl of physics.ballLocks || []) {
      const pulse = 0.55 + 0.45 * Math.sin(this.time * 6);
      this._drawChevronInsert(ctx, bl.x + 56, bl.y + 38, bl.color || '#38bdf8', true, pulse, -0.8);
    }

    for (const cb of physics.captiveBalls || []) {
      const pulse = 0.55 + 0.45 * Math.sin(this.time * 6.5);
      this._drawChevronInsert(ctx, cb.x1 - 36, cb.y1 + 20, cb.color || '#fbbf24', true, pulse, 0.9);
    }

    for (const mt of physics.movingTargets || []) {
      const pulse = 0.55 + 0.45 * Math.sin(this.time * 5);
      this._drawDiamondInsert(ctx, mt.x, mt.y + 42, '💰', mt.color || '#fbbf24', true, pulse);
    }

    for (const k of physics.kickers || []) {
      const pulse = 0.55 + 0.45 * Math.sin(this.time * 7);
      this._drawChevronInsert(ctx, k.x + (k.x < 400 ? 40 : -40), k.y - 24, k.color || '#f97316', true, pulse, k.ejectAngle + Math.PI * 0.5);
    }
  }

  _drawChevronInsert(ctx, x, y, color, lit, intensity = 0.8, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    if (lit) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
      glow.addColorStop(0, color);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.34 * intensity;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Brangakmenio įdėklo aštrus juodas 2.5px apvadas + sodri spalva viduje
    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.lineTo(15, 11);
    ctx.lineTo(-15, 11);
    ctx.closePath();

    const triG = ctx.createRadialGradient(0, -2, 1, 0, 2, 16);
    triG.addColorStop(0, lit ? '#ffffff' : `${color}55`);
    triG.addColorStop(0.38, lit ? color : `${color}3a`);
    triG.addColorStop(1, '#0b101d');
    ctx.fillStyle = triG;
    ctx.fill();

    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#05070b';
    ctx.stroke();

    ctx.strokeStyle = lit ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -10.5);
    ctx.lineTo(9, 7.5);
    ctx.stroke();
    ctx.restore();
  }

  _drawDiamondInsert(ctx, x, y, label, color, lit, intensity = 0.8) {
    ctx.save();
    ctx.translate(x, y);
    if (lit) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
      glow.addColorStop(0, color);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.36 * intensity;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(16, 0);
    ctx.lineTo(0, 16);
    ctx.lineTo(-16, 0);
    ctx.closePath();

    const diaG = ctx.createRadialGradient(-2, -3, 1, 0, 0, 16);
    diaG.addColorStop(0, lit ? '#ffffff' : `${color}50`);
    diaG.addColorStop(0.42, lit ? color : `${color}35`);
    diaG.addColorStop(1, '#090d18');
    ctx.fillStyle = diaG;
    ctx.fill();

    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#05070b';
    ctx.stroke();

    ctx.fillStyle = lit ? '#05070b' : '#e2e8f0';
    ctx.font = '800 10px Fredoka, Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 0.5);
    ctx.restore();
  }

  _drawCircleInsert(ctx, x, y, r, label, color, lit, intensity = 0.8) {
    ctx.save();
    ctx.translate(x, y);
    if (lit) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.85);
      glow.addColorStop(0, color);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.42 * intensity;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const g = ctx.createRadialGradient(-r * 0.25, -r * 0.25, 2, 0, 0, r);
    g.addColorStop(0, lit ? '#ffffff' : `${color}55`);
    g.addColorStop(0.55, lit ? color : `${color}35`);
    g.addColorStop(1, '#090d18');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = 2.8;
    ctx.strokeStyle = '#05070b';
    ctx.stroke();

    ctx.fillStyle = lit ? '#05070b' : color;
    ctx.font = '800 14px Fredoka, Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 1);
    ctx.restore();
  }

  _drawShockwaves(ctx) {
    for (const sw of this.shockwaves) {
      const progress = 1 - sw.life / sw.maxLife;
      const r = 18 + progress * sw.maxRadius;
      const alpha = Math.max(0, sw.life / sw.maxLife) * 0.72;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 4.5 * (1 - progress) + 1;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawParticles(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const pt of this.particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r * alpha + 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawGravityZones(ctx, zones) {
    for (const gz of zones) {
      ctx.save();
      ctx.fillStyle = gz.color || 'rgba(56, 189, 248, 0.1)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      rRect(ctx, gz.x, gz.y, gz.w, gz.h, 24);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      if (gz.label) {
        ctx.fillStyle = 'rgba(125, 211, 252, 0.78)';
        ctx.font = '700 13px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(gz.label, gz.x + gz.w * 0.5, gz.y + 22);
      }
      ctx.restore();
    }
  }

  _drawBoostPads(ctx, boostPads = []) {
    if (!Array.isArray(boostPads) || boostPads.length === 0) return;
    const pulse = 0.55 + 0.45 * Math.sin(this.time * 6.5);
    const lift = (this.time * 28) % 14;

    for (const bp of boostPads) {
      const col = bp.color || '#22d3ee';
      const flash = bp.flash || 0;
      const r = bp.radius || 34;

      ctx.save();
      ctx.translate(bp.x, bp.y);

      if (flash > 0.05) {
        const sprite = this._getGlowSprite(col);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.min(0.95, flash * 0.85);
        if (sprite) {
          const gr = r * (1.8 + flash * 0.9);
          ctx.drawImage(sprite, -gr, -gr, gr * 2, gr * 2);
        } else {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(0, 0, r * (1.3 + flash * 0.5), 0, Math.PI * 2);
          ctx.fill();
        }

        // Kylanti plazmos srovė į viršų suveikus greitintuvui
        const jetG = ctx.createLinearGradient(0, 12, 0, -130);
        jetG.addColorStop(0, '#ffffff');
        jetG.addColorStop(0.35, hexToRgba(col, 0.85));
        jetG.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.fillStyle = jetG;
        ctx.beginPath();
        ctx.moveTo(-r * 0.58, 8);
        ctx.lineTo(r * 0.58, 8);
        ctx.lineTo(r * 0.24, -128);
        ctx.lineTo(-r * 0.24, -128);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Subtilus pusiau skaidrus žydras žiedas ant stalo
      ctx.fillStyle = hexToRgba(col, 0.1 + flash * 0.26);
      ctx.strokeStyle = hexToRgba(col, 0.48 + pulse * 0.32 + flash * 0.2);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = hexToRgba('#ffffff', 0.25 + flash * 0.55);
      ctx.lineWidth = 1.3;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, -this.time * 2.2, -this.time * 2.2 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Animuotos kylančios rodyklės ▲
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 13px Outfit, sans-serif';
      for (let i = 0; i < 2; i++) {
        const yy = 12 - i * 13 - lift * 0.55;
        ctx.fillStyle = flash > 0.25 ? '#ffffff' : hexToRgba(col, 0.85 - i * 0.2);
        ctx.fillText('▲', 0, yy);
      }

      ctx.fillStyle = flash > 0.2 ? '#ffffff' : '#bae6fd';
      ctx.font = '800 8.5px Outfit, sans-serif';
      ctx.fillText(bp.label || 'TURBO', 0, r - 9);
      ctx.restore();
    }
  }

  _drawKickbacks(ctx, kickbacks) {
    for (const kb of kickbacks) {
      ctx.save();
      const ready = kb.cooldown <= 0;
      ctx.fillStyle = kb.flash > 0 ? 'rgba(56, 189, 248, 0.5)' : ready ? 'rgba(56, 189, 248, 0.22)' : 'rgba(100, 116, 139, 0.16)';
      ctx.strokeStyle = ready ? kb.color : '#475569';
      ctx.lineWidth = 2.2;
      rRect(ctx, kb.x, kb.y, kb.w, kb.h, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = ready ? '#7dd3fc' : '#64748b';
      ctx.font = '800 13px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('▲', kb.x + kb.w * 0.5, kb.y + kb.h * 0.5 - 8);
      ctx.font = '700 9px Outfit, sans-serif';
      ctx.fillText(ready ? 'KICK' : `${Math.ceil(kb.cooldown)}s`, kb.x + kb.w * 0.5, kb.y + kb.h * 0.5 + 10);
      ctx.restore();
    }
  }

  _drawMagnets(ctx, magnets) {
    for (const m of magnets) {
      if (!m.active) continue;
      ctx.save();
      const pulseR = m.radius * (0.45 + 0.12 * Math.sin(m.pulse));
      const grad = ctx.createRadialGradient(m.x, m.y, 6, m.x, m.y, m.radius);
      grad.addColorStop(0, `${m.color}4a`);
      grad.addColorStop(0.5, `${m.color}1c`);
      grad.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `${m.color}77`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(m.x, m.y, pulseR, 0, Math.PI * 2);
      ctx.stroke();

      const coreG = ctx.createRadialGradient(m.x - 3, m.y - 3, 1, m.x, m.y, 12);
      coreG.addColorStop(0, '#ffffff');
      coreG.addColorStop(0.5, m.color);
      coreG.addColorStop(1, '#0f172a');
      ctx.fillStyle = coreG;
      ctx.beginPath();
      ctx.arc(m.x, m.y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#040814';
      ctx.font = '800 11px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('G', m.x, m.y + 0.5);
      ctx.restore();
    }
  }

  _drawPulseEffects(ctx, pulseEffects, physics) {
    if (physics.table?.useMagneticPulses) {
      for (const side of ['left', 'right']) {
        const ex = side === 'left' ? 52 : physics.width - 52;
        const ey = physics.height * 0.52;
        ctx.save();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(ex, ey, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e0f2fe';
        ctx.font = '800 11px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(side === 'left' ? '◀ MAG' : 'MAG ▶', ex, ey);
        ctx.restore();
      }
    }

    for (const p of pulseEffects) {
      const progress = 1 - p.life / p.maxLife;
      const radius = 26 + progress * 220;
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 5 * alpha + 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // ==================== VEIDRODINIAI 3D METALO BĖGIAI SU KAMUOLIUKO ATSPINDŽIU ====================
  _drawWalls(ctx, walls, layer, balls = [], tableId = 'station') {
    ctx.save();
    ctx.lineCap = 'round';
    const layerBalls = balls.filter((b) => b.layer === layer && !b.capturedBy);
    const glints = [];
    const railCoreColor =
      tableId === 'workshop' ? '#fde68a' : tableId === 'volcano' ? '#fed7aa' : '#e2e8f0';

    for (const w of walls) {
      if (w.layer !== layer) continue;
      if (layer === 1 && w.isRampWall) continue;

      // 1. Šešėlis ant lentos
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.56)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(w.x1 + 3, w.y1 + 5);
      ctx.lineTo(w.x2 + 3, w.y2 + 5);
      ctx.stroke();

      // 2. Tamsus plieno pagrindas su spalviniu apvadu
      ctx.strokeStyle = w.color || '#38bdf8';
      ctx.lineWidth = 7.2;
      ctx.beginPath();
      ctx.moveTo(w.x1, w.y1);
      ctx.lineTo(w.x2, w.y2);
      ctx.stroke();

      // 3. Poliruoto metalo (chromas / žalvaris / auksas) vidurinis sluoksnis
      ctx.strokeStyle = railCoreColor;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(w.x1, w.y1);
      ctx.lineTo(w.x2, w.y2);
      ctx.stroke();

      // 4. Viršutinė veidrodinio blizgesio briauna
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(w.x1 - 0.5, w.y1 - 1.2);
      ctx.lineTo(w.x2 - 0.5, w.y2 - 1.2);
      ctx.stroke();

      // 5. Dinaminis veidrodinis atspindys nuo arti riedančio kamuoliuko
      const dx = w.x2 - w.x1;
      const dy = w.y2 - w.y1;
      const lenSq = dx * dx + dy * dy;
      if (lenSq > 4) {
        const segLen = Math.sqrt(lenSq);
        const ux = dx / segLen;
        const uy = dy / segLen;
        for (const b of layerBalls) {
          const tRaw = ((b.x - w.x1) * dx + (b.y - w.y1) * dy) / lenSq;
          const t = Math.max(0, Math.min(1, tRaw));
          const cx = w.x1 + dx * t;
          const cy = w.y1 + dy * t;
          const dist = Math.hypot(b.x - cx, b.y - cy);
          if (dist < 190) {
            const halfSpan = Math.min(segLen * 0.45, 34);
            glints.push({
              x1: cx - ux * halfSpan,
              y1: cy - uy * halfSpan,
              x2: cx + ux * halfSpan,
              y2: cy + uy * halfSpan,
              alpha: Math.max(0.15, (1 - dist / 190) * 0.92),
              color: w.color || '#bae6fd'
            });
          }
        }
      }

      // 6. Chromuoti bėgio galiniai stulpeliai (ne lanko segmentams)
      if (!w.isArch && lenSq > 400) {
        for (const [px, py] of [[w.x1, w.y1], [w.x2, w.y2]]) {
          ctx.fillStyle = '#e2e8f0';
          ctx.beginPath();
          ctx.arc(px, py, 3.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(px, py, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Additive veidrodiniai bėgių blyksniai
    if (glints.length > 0) {
      ctx.globalCompositeOperation = 'lighter';
      for (const gl of glints) {
        ctx.globalAlpha = gl.alpha;
        ctx.strokeStyle = gl.color;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(gl.x1, gl.y1);
        ctx.lineTo(gl.x2, gl.y2);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(gl.x1, gl.y1);
        ctx.lineTo(gl.x2, gl.y2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  _drawOneWayGates(ctx, gates) {
    for (const g of gates) {
      ctx.save();
      ctx.strokeStyle = g.flapOpen > 0 ? '#34d399' : '#fbbf24';
      ctx.lineWidth = 4;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(g.x1, g.y1);
      ctx.lineTo(g.x2, g.y2);
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawRollovers(ctx, rollovers) {
    for (const ro of rollovers) {
      ctx.save();
      if (ro.lit || ro.flash > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const glow = ctx.createRadialGradient(ro.x, ro.y, 2, ro.x, ro.y, ro.radius * 2.1);
        glow.addColorStop(0, ro.color);
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(ro.x, ro.y, ro.radius * 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.arc(ro.x, ro.y, ro.radius + 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = ro.lit ? ro.color : 'rgba(15, 23, 42, 0.9)';
      ctx.strokeStyle = ro.lit ? '#ffffff' : ro.color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(ro.x, ro.y, ro.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = ro.lit ? '#040814' : '#e2e8f0';
      ctx.font = '800 14px Fredoka, Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ro.label || '★', ro.x, ro.y + 1);
      ctx.restore();
    }
  }

  _drawTeleporters(ctx, teleporters) {
    for (const tp of teleporters) {
      ctx.save();
      const rot = this.time * 3.8;
      ctx.translate(tp.x, tp.y);

      const grad = ctx.createRadialGradient(0, 0, 3, 0, 0, tp.radius + 14);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.45, tp.color);
      grad.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, tp.radius + 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(rot);
      ctx.strokeStyle = tp.flash > 0 ? '#ffffff' : '#e0f2fe';
      ctx.lineWidth = 2.8;
      ctx.setLineDash([8, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, tp.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.rotate(-rot);

      if (tp.label) {
        ctx.fillStyle = '#e0f2fe';
        ctx.font = '800 11px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(tp.label, 0, tp.radius + 16);
      }
      ctx.restore();
    }
  }

  _drawDropTargets(ctx, targets) {
    for (const dt of targets) {
      ctx.save();
      ctx.lineCap = 'round';
      if (dt.down) {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(dt.x1, dt.y1);
        ctx.lineTo(dt.x2, dt.y2);
        ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(0,0,0,0.6)';
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(dt.x1 + 3, dt.y1 + 4);
        ctx.lineTo(dt.x2 + 3, dt.y2 + 4);
        ctx.stroke();

        ctx.strokeStyle = dt.flash > 0 ? '#ffffff' : dt.color;
        ctx.lineWidth = 9.5;
        ctx.beginPath();
        ctx.moveTo(dt.x1, dt.y1);
        ctx.lineTo(dt.x2, dt.y2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(dt.x1, dt.y1);
        ctx.lineTo(dt.x2, dt.y2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // ==================== 3D SLINGSHOTS SU GUMINĖMIS JUOSTOMIS IR DEKORATYVINIAIS DANGTELIAIS ====================
  _drawSlingshots(ctx, slingshots, tableId = 'station') {
    for (const s of slingshots) {
      ctx.save();
      const glowing = s.flash > 0;
      const cx = (s.p0.x + s.p1.x + s.p2.x) / 3;
      const cy = (s.p0.y + s.p1.y + s.p2.y) / 3;

      // 1. Subtilus LED švytėjimas po slingshot
      if (glowing) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const underG = ctx.createRadialGradient(cx, cy, 8, cx, cy, 78);
        underG.addColorStop(0, s.color);
        underG.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 0.55 * s.flash;
        ctx.fillStyle = underG;
        ctx.beginPath();
        ctx.arc(cx, cy, 78, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 2. Gylio šešėlis ant lentos
      ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
      ctx.beginPath();
      ctx.moveTo(s.p0.x + 5, s.p0.y + 7);
      ctx.lineTo(s.p1.x + 5, s.p1.y + 7);
      ctx.lineTo(s.p2.x + 5, s.p2.y + 7);
      ctx.closePath();
      ctx.fill();

      // 3. Stora elastinė guminė juosta su tamsiu kontūru
      const midActiveX = (s.p0.x + s.p1.x) * 0.5;
      const midActiveY = (s.p0.y + s.p1.y) * 0.5;
      const flexAmt = glowing ? s.flash * 10 : 0;
      const ctrlX = midActiveX + ((cx - midActiveX) * flexAmt) / 24;
      const ctrlY = midActiveY + ((cy - midActiveY) * flexAmt) / 24;

      ctx.beginPath();
      ctx.moveTo(s.p0.x, s.p0.y);
      ctx.quadraticCurveTo(ctrlX, ctrlY, s.p1.x, s.p1.y);
      ctx.lineTo(s.p2.x, s.p2.y);
      ctx.closePath();

      ctx.fillStyle = '#090d16';
      ctx.fill();

      ctx.strokeStyle = '#05070b';
      ctx.lineWidth = 11;
      ctx.lineJoin = 'round';
      ctx.stroke();

      ctx.strokeStyle = glowing ? '#fde047' : tableId === 'workshop' ? '#b91c1c' : '#1e293b';
      ctx.lineWidth = 6.5;
      ctx.stroke();

      ctx.strokeStyle = glowing ? '#ffffff' : s.color;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // 4. Ryškus dekoratyvinis plastiko dangtelis (Slingshot Plastic Cap)
      const shrink = (pt, k = 0.2) => ({
        x: pt.x + (cx - pt.x) * k,
        y: pt.y + (cy - pt.y) * k
      });
      const q0 = shrink(s.p0, 0.2);
      const q1 = shrink(s.p1, 0.2);
      const q2 = shrink(s.p2, 0.2);

      const plasticG = ctx.createLinearGradient(s.p0.x, s.p0.y, s.p1.x, s.p1.y);
      if (glowing) {
        plasticG.addColorStop(0, '#fef08a');
        plasticG.addColorStop(0.5, '#f59e0b');
        plasticG.addColorStop(1, s.color);
      } else if (tableId === 'workshop') {
        plasticG.addColorStop(0, '#fde047');
        plasticG.addColorStop(0.5, '#f59e0b');
        plasticG.addColorStop(1, '#b91c1c');
      } else {
        plasticG.addColorStop(0, '#38bdf8');
        plasticG.addColorStop(0.5, '#1d4ed8');
        plasticG.addColorStop(1, s.color);
      }

      ctx.beginPath();
      ctx.moveTo(q0.x, q0.y);
      ctx.lineTo(q1.x, q1.y);
      ctx.lineTo(q2.x, q2.y);
      ctx.closePath();
      ctx.fillStyle = plasticG;
      ctx.fill();
      ctx.strokeStyle = '#05070b';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Teminė emblema plastiko centre + blizgesys
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 3;
      ctx.font = '800 14px Fredoka, Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const icon = tableId === 'workshop' ? '⚙' : tableId === 'volcano' ? '🔥' : '⚡';
      ctx.strokeText(icon, cx, cy + 2);
      ctx.fillText(icon, cx, cy + 2);

      // 5. 3 chromuoti metaliniai stulpeliai su varžtų galvutėmis kampuose
      for (const pt of [s.p0, s.p1, s.p2]) {
        const postG = ctx.createRadialGradient(pt.x - 2, pt.y - 2, 1, pt.x, pt.y, 7);
        postG.addColorStop(0, '#ffffff');
        postG.addColorStop(0.55, '#cbd5e1');
        postG.addColorStop(1, '#334155');
        ctx.fillStyle = postG;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(pt.x - 3, pt.y - 2);
        ctx.lineTo(pt.x + 3, pt.y + 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  _drawGears(ctx, gears) {
    for (const g of gears) {
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(g.angle);

      const outerR = g.radius + g.toothHeight;
      const innerR = g.radius - 3;
      const teeth = g.teeth || 12;
      const step = (Math.PI * 2) / teeth;

      const grad = ctx.createRadialGradient(-10, -10, 6, 0, 0, outerR);
      grad.addColorStop(0, g.flash > 0 ? '#ffffff' : '#fef08a');
      grad.addColorStop(0.5, g.color);
      grad.addColorStop(1, '#78350f');

      ctx.fillStyle = grad;
      ctx.strokeStyle = g.flash > 0 ? '#ffffff' : '#fde68a';
      ctx.lineWidth = 2.5;

      ctx.beginPath();
      for (let i = 0; i < teeth; i++) {
        const a0 = i * step;
        const a1 = a0 + step * 0.22;
        const a2 = a0 + step * 0.55;
        const a3 = a0 + step * 0.77;
        if (i === 0) ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
        ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
        ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
        ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, 0, g.radius * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  // ==================== 3D SUKTUKAI SU TVIRTINIMO STULPELIAIS ====================
  _drawSpinners(ctx, spinners) {
    for (const sp of spinners) {
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.angle);
      const halfW = sp.width * 0.5;
      const scaleY = Math.cos(sp.spinAngle);

      // Tvirtinimo vielos stulpeliai ir ašis
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-halfW - 6, 0);
      ctx.lineTo(halfW + 6, 0);
      ctx.stroke();
      for (const px of [-halfW - 6, halfW + 6]) {
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(px, 0, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Perspektyvinis besisukantis sparnelis
      if (Math.abs(sp.spinVel) > 6) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = `${sp.color}55`;
        ctx.fillRect(-halfW, -12, sp.width, 24);
        ctx.restore();
      }

      const bladeH = Math.max(3, Math.abs(14 * scaleY));
      ctx.fillStyle = sp.flash > 0 ? '#ffffff' : scaleY >= 0 ? sp.color : '#e2e8f0';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      rRect(ctx, -halfW, -bladeH * 0.5, sp.width, bladeH, 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // ==================== VIKTORINOS IR SLAPTO PORTALO ANGOS ====================
  _drawSinkholes(ctx, sinkholes) {
    for (const sh of sinkholes) {
      ctx.save();
      const isSecret = sh.mode === 'secret_portal';
      const isQuiz = sh.mode === 'quiz';
      const isLitSecret = isSecret && sh.unlocked;
      const isQuizReady = isQuiz && (sh.quizCooldown || 0) <= 0;
      const pulse = isLitSecret || isQuizReady ? 0.5 + 0.5 * Math.sin(this.time * 6) : 0;
      const baseColor = isSecret
        ? isLitSecret
          ? '#22c55e'
          : '#475569'
        : isQuiz
        ? isQuizReady
          ? '#fbbf24'
          : '#64748b'
        : sh.color;

      // Apatinis šviesos žiedas ant lentos
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const haloR = isLitSecret ? sh.radius + 26 + pulse * 10 : sh.radius + 20 + pulse * 8;
      const halo = ctx.createRadialGradient(sh.x, sh.y, 4, sh.x, sh.y, haloR);
      halo.addColorStop(0, baseColor);
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = isLitSecret ? 0.75 + pulse * 0.2 : isQuizReady ? 0.58 : 0.2;
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(sh.x, sh.y, haloR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Metalinis įgilintos angos apvadas
      const rimG = ctx.createLinearGradient(sh.x - sh.radius, sh.y - sh.radius, sh.x + sh.radius, sh.y + sh.radius);
      rimG.addColorStop(0, isLitSecret ? '#86efac' : '#f8fafc');
      rimG.addColorStop(0.5, isLitSecret ? '#22c55e' : '#64748b');
      rimG.addColorStop(1, isLitSecret ? '#14532d' : '#1e293b');
      ctx.fillStyle = rimG;
      ctx.beginPath();
      ctx.arc(sh.x, sh.y, sh.radius + 4, 0, Math.PI * 2);
      ctx.fill();

      // Tamsus duobės vidus
      ctx.fillStyle = isLitSecret ? '#052e16' : '#020617';
      ctx.beginPath();
      ctx.arc(sh.x, sh.y, sh.radius - 1, 0, Math.PI * 2);
      ctx.fill();

      // Holografinis besisukantis sūkurys viduje arba krovimo lankas + laikmatis
      if (isLitSecret || isQuizReady) {
        ctx.save();
        ctx.translate(sh.x, sh.y);
        ctx.rotate(this.time * 3.2);
        ctx.strokeStyle = baseColor;
        ctx.lineWidth = 2.4;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, sh.radius * 0.68, 0, Math.PI * 2);
        ctx.stroke();

        ctx.rotate(-this.time * 6.4);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, sh.radius * 0.42, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      } else if (isQuiz) {
        const maxCd = Math.max(1, Number(sh.quizMaxCooldown) || 120);
        const pct = Math.max(0, Math.min(1, 1 - (sh.quizCooldown || 0) / maxCd));
        ctx.save();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(sh.x, sh.y, sh.radius + 7, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(sh.x, sh.y, sh.radius + 7, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * pct);
        ctx.stroke();

        ctx.fillStyle = '#fde68a';
        ctx.font = '800 11px Outfit, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(formatCompactCooldown(sh.quizCooldown), sh.x, sh.y);
        ctx.restore();
      }

      // Kai slaptas portalas atrakintas: ryškus pulsuojantis žiedas + besisukanti rodyklė aplink portalą!
      if (isLitSecret) {
        ctx.save();
        ctx.translate(sh.x, sh.y);
        const outerR = sh.radius + 14 + pulse * 6;
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.arc(0, 0, outerR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.rotate(this.time * 3.8);
        for (let k = 0; k < 2; k++) {
          ctx.save();
          ctx.rotate(k * Math.PI);
          ctx.fillStyle = '#fde047';
          ctx.strokeStyle = '#020617';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(outerR + 12, 0);
          ctx.lineTo(outerR + 2, -6);
          ctx.lineTo(outerR + 2, 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      }

      if (sh.label) {
        ctx.fillStyle = isLitSecret ? '#86efac' : isSecret ? '#94a3b8' : isQuizReady ? '#fde047' : '#94a3b8';
        ctx.font = '800 11px Outfit, sans-serif';
        ctx.textAlign = 'center';
        const txt = isLitSecret
          ? `★ ${sh.label}`
          : isQuiz
          ? isQuizReady
            ? `⚡ ${sh.label}`
            : `⏳ ${formatCompactCooldown(sh.quizCooldown)}`
          : sh.label;
        ctx.fillText(txt, sh.x, sh.y + sh.radius + 17);
      }
      ctx.restore();
    }
  }

  _drawCrystals(ctx, crystals, tableId = 'station') {
    const isPearls = tableId === 'coral_cave';
    for (const c of crystals) {
      if (c.collected) continue;
      ctx.save();
      ctx.translate(c.x, c.y);
      const r = c.radius;
      if (isPearls) {
        const pGrad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r);
        pGrad.addColorStop(0, '#ffffff');
        pGrad.addColorStop(0.55, '#a5f3fc');
        pGrad.addColorStop(1, '#0e7490');
        ctx.fillStyle = pGrad;
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        const grad = ctx.createLinearGradient(-r, -r, r, r);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.45, c.color || '#fbbf24');
        grad.addColorStop(1, '#b45309');

        ctx.fillStyle = grad;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.78, 0);
        ctx.lineTo(0, r);
        ctx.lineTo(-r * 0.78, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      if (c.mult > 1) {
        ctx.fillStyle = '#040814';
        ctx.font = '800 11px Fredoka, Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`×${c.mult}`, 0, 1);
      }
      ctx.restore();
    }
  }

  // ==================== 3D ŠEŠĖLIUOTI 2D POP-BUMPERS GRYBUKAI ====================
  _drawBumpers(ctx, bumpers, tableId = 'station') {
    for (const b of bumpers) {
      ctx.save();
      const scale = 1 + b.flash * 0.16;

      // 1. Trumpas blyksnis smūgio metu (be nuolatinio rūko aplink)
      if (b.flash > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const glowR = b.radius * 2.4;
        const underGlow = ctx.createRadialGradient(b.x, b.y, b.radius * 0.4, b.x, b.y, glowR);
        underGlow.addColorStop(0, '#fde047');
        underGlow.addColorStop(0.5, b.color);
        underGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.globalAlpha = b.flash * 0.65;
        ctx.fillStyle = underGlow;
        ctx.beginPath();
        ctx.arc(b.x, b.y, glowR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 2. Ryškus šešėlis ant lentos
      ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
      ctx.beginPath();
      ctx.arc(b.x + 5, b.y + 7, (b.radius + 1) * scale, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(b.x, b.y);
      ctx.scale(scale, scale);

      // 3. Aštrus juodas apvadas + LED sijonas
      ctx.fillStyle = b.flash > 0 ? '#fde047' : b.color;
      ctx.strokeStyle = '#05070b';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Šlifuoto metalo žiedas
      const skirtG = ctx.createLinearGradient(-b.radius, -b.radius, b.radius, b.radius);
      skirtG.addColorStop(0, '#f8fafc');
      skirtG.addColorStop(0.5, '#94a3b8');
      skirtG.addColorStop(1, '#1e293b');
      ctx.strokeStyle = skirtG;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius * 0.82, 0, Math.PI * 2);
      ctx.stroke();

      // 4. Ryškus 3D kupolo dangtelis
      const capGrad = ctx.createRadialGradient(-b.radius * 0.25, -b.radius * 0.28, 2, 0, 0, b.radius * 0.72);
      capGrad.addColorStop(0, b.flash > 0 ? '#fef9c3' : '#f8fafc');
      capGrad.addColorStop(0.26, b.flash > 0 ? '#fde047' : b.color);
      capGrad.addColorStop(0.82, b.color);
      capGrad.addColorStop(1, '#090d16');
      ctx.fillStyle = capGrad;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#05070b';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Vidinis žiedas ir briaunos atspindys
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius * 0.5, 0, Math.PI * 2);
      ctx.stroke();

      const symbol =
        b.label && !/^\d+$/.test(b.label)
          ? b.label
          : tableId === 'workshop'
          ? '⚙'
          : tableId === 'volcano'
          ? '🗿'
          : '★';
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#05070b';
      ctx.lineWidth = 3.2;
      ctx.font = '800 12px Fredoka, Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeText(symbol, 0, 1);
      ctx.fillText(symbol, 0, 1);
      ctx.restore();
    }
  }

  // ==================== DETALŪS 3D 3 AUKŠTO BOSAI ====================
  _drawBoss(ctx, boss) {
    ctx.save();

    if (boss.type === 'sphere' && boss.barriersActive) {
      for (const bar of boss.barriers) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(bar.x1, bar.y1);
        ctx.lineTo(bar.x2, bar.y2);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(bar.x1, bar.y1);
        ctx.lineTo(bar.x2, bar.y2);
        ctx.stroke();

        for (const [bx, by] of [[bar.x1, bar.y1], [bar.x2, bar.y2]]) {
          ctx.fillStyle = '#fda4af';
          ctx.beginPath();
          ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // Platus LED švytėjimas po bosu
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const aura = ctx.createRadialGradient(boss.x, boss.y, 12, boss.x, boss.y, boss.radius * 2.1);
    aura.addColorStop(0, boss.flash > 0 ? '#ffffff' : boss.vulnerable ? '#fde047' : boss.color);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = boss.flash > 0 ? 0.78 : boss.vulnerable ? 0.45 : 0.25;
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(boss.x, boss.y, boss.radius * 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Šešėlis ant lentos
    ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
    ctx.beginPath();
    ctx.arc(boss.x + 6, boss.y + 8, boss.radius + 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(boss.x, boss.y);

    if (boss.vulnerable) {
      const pulse = 1 + 0.1 * Math.sin(this.time * 8);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, (boss.radius + 17) * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Šarvuotas mechaninis korpusas
    const bodyGrad = ctx.createRadialGradient(-12, -12, 6, 0, 0, boss.radius);
    bodyGrad.addColorStop(0, boss.flash > 0 ? '#ffffff' : '#fef08a');
    bodyGrad.addColorStop(0.45, boss.color);
    bodyGrad.addColorStop(1, '#1e0610');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = boss.flash > 0 ? '#ffffff' : boss.vulnerable ? '#fde047' : '#fda4af';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, boss.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Šviesos šarvo segmentų siūlės
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (boss.radius * 0.45), Math.sin(a) * (boss.radius * 0.45));
      ctx.lineTo(Math.cos(a) * (boss.radius * 0.92), Math.sin(a) * (boss.radius * 0.92));
      ctx.stroke();
    }

    // Specifinė Boso detalizacija
    if (boss.type === 'reactor') {
      ctx.save();
      ctx.rotate(this.time * 2.4);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, boss.radius * 0.82, boss.radius * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(Math.PI * 0.5);
      ctx.strokeStyle = '#fde047';
      ctx.beginPath();
      ctx.ellipse(0, 0, boss.radius * 0.82, boss.radius * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (boss.type === 'golem') {
      ctx.fillStyle = '#0f172a';
      rRect(ctx, -23, -11, 46, 15, 5);
      ctx.fill();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = boss.vulnerable ? '#ef4444' : '#fbbf24';
      ctx.beginPath();
      ctx.arc(-10, -3.5, 4.2, 0, Math.PI * 2);
      ctx.arc(10, -3.5, 4.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(
        0,
        0,
        boss.radius + 9,
        boss.shieldAngle - boss.shieldArc * 0.5,
        boss.shieldAngle + boss.shieldArc * 0.5
      );
      ctx.stroke();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.stroke();
    } else if (boss.type === 'sphere') {
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.78)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, boss.radius * 0.62, 0, Math.PI * 2);
      ctx.moveTo(-boss.radius * 0.9, 0);
      ctx.lineTo(boss.radius * 0.9, 0);
      ctx.stroke();
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-3, -3, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (boss.type === 'volcano') {
      const magmaPulse = 0.7 + 0.3 * Math.sin(this.time * 5.5);
      const calderaG = ctx.createRadialGradient(0, 0, 4, 0, 0, boss.radius * 0.72);
      calderaG.addColorStop(0, '#fef08a');
      calderaG.addColorStop(0.45, '#f97316');
      calderaG.addColorStop(1, '#450a0a');
      ctx.fillStyle = calderaG;
      ctx.beginPath();
      ctx.arc(0, 0, boss.radius * (0.64 + 0.05 * magmaPulse), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    // Pavadinimas ir HP juosta
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 12px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(boss.name.toUpperCase(), 0, -boss.radius - 25);

    const barW = 96;
    const barH = 10;
    const hpRatio = Math.max(0, boss.hp / boss.maxHp);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.8)';
    ctx.lineWidth = 1.5;
    rRect(ctx, -barW * 0.5, -boss.radius - 17, barW, barH, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = boss.vulnerable ? '#ef4444' : '#64748b';
    rRect(ctx, -barW * 0.5 + 1.5, -boss.radius - 15.5, (barW - 3) * hpRatio, barH - 3, 3);
    ctx.fill();

    ctx.restore();
  }

  _drawCenterShield(ctx, cs) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = cs.flash > 0 ? '#ffffff' : '#34d399';
    ctx.lineWidth = cs.flash > 0 ? 11 : 7;
    ctx.beginPath();
    ctx.moveTo(cs.x1, cs.y1);
    ctx.lineTo(cs.x2, cs.y2);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#a7f3d0';
    ctx.font = '800 11px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🛡️ SKYDAS', (cs.x1 + cs.x2) * 0.5, cs.y1 + 17);
    ctx.restore();
  }

  _drawBounceFloor(ctx, bf) {
    const col = bf.color || '#38bdf8';
    const pulse = 0.55 + 0.45 * Math.sin(this.time * 7);
    const flash = bf.flash || 0;

    ctx.save();
    // Pusiau permatoma katapultos šviesos juosta
    ctx.fillStyle = hexToRgba(col, 0.14 + flash * 0.28);
    ctx.fillRect(bf.x1, bf.y - 10, bf.x2 - bf.x1, 22);

    // Pagrindinis energijos spindulys
    ctx.lineCap = 'round';
    ctx.strokeStyle = hexToRgba(col, 0.42 + flash * 0.45);
    ctx.lineWidth = 11 + flash * 6;
    ctx.beginPath();
    ctx.moveTo(bf.x1, bf.y);
    ctx.lineTo(bf.x2, bf.y);
    ctx.stroke();

    ctx.strokeStyle = flash > 0.25 ? '#ffffff' : col;
    ctx.lineWidth = 4 + flash * 2;
    ctx.beginPath();
    ctx.moveTo(bf.x1, bf.y);
    ctx.lineTo(bf.x2, bf.y);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.globalAlpha = 0.72 + pulse * 0.25;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(bf.x1 + 12, bf.y);
    ctx.lineTo(bf.x2 - 12, bf.y);
    ctx.stroke();

    // Smūgio blyksnis atmušimo vietoje
    if (flash > 0.05) {
      const hitX = Number.isFinite(bf.lastHitX) ? bf.lastHitX : (bf.x1 + bf.x2) * 0.5;
      const sprite = this._getGlowSprite(col);
      ctx.globalAlpha = Math.min(0.95, flash);
      if (sprite) {
        const r = 34 + flash * 24;
        ctx.drawImage(sprite, hitX - r, bf.y - r, r * 2, r * 2);
      } else {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(hitX, bf.y, 26 * flash + 8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Kylantys batuto indikatoriai ▲
    const lift = ((this.time * 26) % 10);
    ctx.globalAlpha = 0.75 + pulse * 0.2;
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 12px Outfit, sans-serif';
    ctx.textAlign = 'center';
    for (let i = 1; i <= 5; i++) {
      const x = bf.x1 + ((bf.x2 - bf.x1) * i) / 6;
      ctx.fillText('▲', x, bf.y - 6 - lift * 0.6);
    }

    // Šoniniai spindulio generatoriai
    for (const ex of [bf.x1, bf.x2]) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(ex, bf.y, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex, bf.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    if (bf.label) {
      ctx.globalAlpha = 0.88;
      ctx.fillStyle = '#e0f2fe';
      ctx.font = '800 11px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(bf.label, (bf.x1 + bf.x2) * 0.5, bf.y + 18, Math.max(120, bf.x2 - bf.x1 - 24));
    }
    ctx.restore();
  }

  _drawCenterPost(ctx, cp) {
    ctx.save();
    ctx.translate(cp.x, cp.y);

    // Lizdo pagrindas ir laikmačio žiedas
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = cp.active ? '#22c55e' : 'rgba(148, 163, 184, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, cp.radius + 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (cp.active || cp.rise > 0.05) {
      const r = cp.radius * (0.48 + 0.52 * cp.rise);
      const frac = Math.max(0, Math.min(1, cp.timeLeft / Math.max(1, cp.duration || 15)));

      // Žalias/auksinis apsauginio laiko žiedas aplink stulpelį
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, cp.radius + 7, -Math.PI * 0.5, -Math.PI * 0.5 + frac * Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 2.5);
      glow.addColorStop(0, cp.flash > 0 ? '#ffffff' : '#4ade80');
      glow.addColorStop(0.5, '#fbbf24');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.72 * cp.rise;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const postG = ctx.createRadialGradient(-3, -3, 1, 0, 0, r);
      postG.addColorStop(0, '#ffffff');
      postG.addColorStop(0.45, cp.flash > 0 ? '#fef08a' : '#22c55e');
      postG.addColorStop(1, '#14532d');
      ctx.fillStyle = postG;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 3;
      ctx.font = '800 10px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText(`${Math.ceil(cp.timeLeft)}s`, 0, cp.radius + 17);
      ctx.fillText(`${Math.ceil(cp.timeLeft)}s`, 0, cp.radius + 17);
    } else {
      ctx.fillStyle = '#fde68a';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 2.5;
      ctx.font = '800 9px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText(`${cp.charge}/${cp.chargeGoal}`, 0, cp.radius + 15);
      ctx.fillText(`${cp.charge}/${cp.chargeGoal}`, 0, cp.radius + 15);
    }
    ctx.restore();
  }

  _drawPosts(ctx, posts = []) {
    for (const p of posts) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.beginPath();
      ctx.arc(3, 5, p.radius, 0, Math.PI * 2);
      ctx.fill();

      const g = ctx.createRadialGradient(-4, -4, 1, 0, 0, p.radius);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.45, p.flash > 0 ? '#fef08a' : p.color);
      g.addColorStop(1, '#0f172a');
      ctx.fillStyle = g;
      ctx.strokeStyle = p.flash > 0 ? '#ffffff' : '#f1f5f9';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawCaptiveBalls(ctx, captiveBalls = []) {
    for (const cb of captiveBalls) {
      ctx.save();
      // 1. Stiklinė kreipiamoji su poliruotu pagrindu
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.lineWidth = cb.laneWidth + 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cb.x1, cb.y1);
      ctx.lineTo(cb.x2, cb.y2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(186, 230, 253, 0.25)';
      ctx.lineWidth = cb.laneWidth - 6;
      ctx.stroke();

      // 2. Varinis varpas gale (vibruoja ir skleidžia aukso bangas smūgio metu!)
      const vib = cb.bellFlash > 0 ? Math.sin(this.time * 90) * 3 * cb.bellFlash : 0;
      const bellX = cb.x2 - cb.ux * 5 + cb.px * vib;
      const bellY = cb.y2 - cb.uy * 5 + cb.py * vib;
      if (cb.bellFlash > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#fde047';
        ctx.globalAlpha = cb.bellFlash * 0.8;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(bellX, bellY, 16 + (1 - cb.bellFlash) * 24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      const bellG = ctx.createRadialGradient(bellX - 3, bellY - 3, 2, bellX, bellY, 13);
      bellG.addColorStop(0, '#ffffff');
      bellG.addColorStop(0.45, cb.bellFlash > 0 ? '#fef08a' : '#f59e0b');
      bellG.addColorStop(1, '#78350f');
      ctx.fillStyle = bellG;
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(bellX, bellY, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 3. Blizgus chromuotas-auksinis įkalintas kamuoliukas
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.arc(cb.bx + 3, cb.by + 4, cb.radius, 0, Math.PI * 2);
      ctx.fill();

      const grad = ctx.createRadialGradient(cb.bx - 4, cb.by - 4, 2, cb.bx, cb.by, cb.radius);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.32, cb.flash > 0 ? '#fef08a' : '#e2e8f0');
      grad.addColorStop(0.7, '#f59e0b');
      grad.addColorStop(1, '#451a03');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cb.bx, cb.by, cb.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 3;
      ctx.font = '800 10px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText(`🔔 ${cb.label}`, cb.x2, cb.y2 - 22);
      ctx.fillText(`🔔 ${cb.label}`, cb.x2, cb.y2 - 22);
      ctx.restore();
    }
  }

  _drawMovingTargets(ctx, movingTargets = []) {
    for (const mt of movingTargets) {
      ctx.save();
      // 1. Slankiojantis bėgis po lobių skrynia
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(mt.x - mt.rangeX, mt.y + 6);
      ctx.quadraticCurveTo(mt.x, mt.y + mt.arcY + 6, mt.x + mt.rangeX, mt.y + 6);
      ctx.stroke();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.translate(mt.currX, mt.currY);
      const w = mt.width;
      const h = mt.height;

      // 2. Šešėlis
      ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
      rRect(ctx, -w * 0.5 + 4, -h * 0.5 + 6, w, h, 9);
      ctx.fill();

      // 3. Medinės ir auksinės lobių skrynios korpusas
      const chestG = ctx.createLinearGradient(0, -h * 0.5, 0, h * 0.5);
      chestG.addColorStop(0, mt.flash > 0 ? '#ffffff' : '#b45309');
      chestG.addColorStop(0.55, '#78350f');
      chestG.addColorStop(1, '#451a03');
      ctx.fillStyle = chestG;
      ctx.strokeStyle = mt.flash > 0 ? '#ffffff' : '#fde047';
      ctx.lineWidth = 3;
      rRect(ctx, -w * 0.5, -h * 0.5, w, h, 9);
      ctx.fill();
      ctx.stroke();

      // Auksinės juostos ir spyna
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-w * 0.34, -h * 0.5 + 2, 7, h - 4);
      ctx.fillRect(w * 0.34 - 7, -h * 0.5 + 2, 7, h - 4);
      ctx.fillRect(-w * 0.5 + 2, -2, w - 4, 4);

      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.6;
      rRect(ctx, -8, -7, 16, 14, 4);
      ctx.fill();
      ctx.stroke();

      // Mirksintys brangakmeniai (rubinas, smaragdas, safyras)
      const sparkle = 0.65 + 0.35 * Math.sin(this.time * 10);
      ctx.globalAlpha = sparkle;
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(-w * 0.18, -h * 0.25, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.arc(w * 0.18, -h * 0.25, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(0, -h * 0.28, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 3;
      ctx.font = '800 11px Fredoka, Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText(`💰 ${mt.label}`, 0, -h * 0.5 - 8);
      ctx.fillText(`💰 ${mt.label}`, 0, -h * 0.5 - 8);
      ctx.restore();
    }
  }

  _drawMovingToys(ctx, movingToys = []) {
    for (const toy of movingToys) {
      ctx.save();
      const wobbleRot =
        toy.wobble > 0 ? Math.sin(this.time * 42) * 0.12 * toy.wobble : 0;

      if (toy.kind === 'train') {
        // 1. Mini geležinkelio tiltas su pabėgiais, bėgiais ir šviesoforu
        const bridgeL = toy.minX - 64;
        const bridgeR = toy.maxX + 64;
        const bridgeW = bridgeR - bridgeL;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        rRect(ctx, bridgeL + 4, toy.y - 16, bridgeW, 40, 8);
        ctx.fill();

        const deckG = ctx.createLinearGradient(0, toy.y - 20, 0, toy.y + 18);
        deckG.addColorStop(0, '#78350f');
        deckG.addColorStop(1, '#451a03');
        ctx.fillStyle = deckG;
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 2;
        rRect(ctx, bridgeL, toy.y - 20, bridgeW, 38, 8);
        ctx.fill();
        ctx.stroke();

        // Mediniai pabėgiai ir plieniniai bėgiai
        ctx.fillStyle = '#92400e';
        for (let sx = bridgeL + 12; sx < bridgeR - 12; sx += 22) {
          ctx.fillRect(sx, toy.y - 15, 8, 28);
        }
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(bridgeL + 6, toy.y - 11);
        ctx.lineTo(bridgeR - 6, toy.y - 11);
        ctx.moveTo(bridgeL + 6, toy.y + 9);
        ctx.lineTo(bridgeR - 6, toy.y + 9);
        ctx.stroke();

        // Šviesoforas dešinėje tilto pusėje
        ctx.fillStyle = '#1e293b';
        rRect(ctx, bridgeR - 18, toy.y - 38, 14, 24, 4);
        ctx.fill();
        ctx.fillStyle = toy.hits >= 2 ? '#22c55e' : '#facc15';
        ctx.beginPath();
        ctx.arc(bridgeR - 11, toy.y - 26, 4.2, 0, Math.PI * 2);
        ctx.fill();

        // Pats riedantis garvežys + 2 kristalų vagonėliai
        ctx.translate(toy.currX, toy.currY);
        ctx.rotate(wobbleRot);
        if (toy.dir < 0) ctx.scale(-1, 1);

        // Balti dūmeliai iš kamino
        for (let p = 0; p < 4; p++) {
          const age = (this.time * 2.2 + p * 0.25) % 1;
          const sx = 24 - age * 46;
          const sy = -18 - age * 26;
          ctx.fillStyle = `rgba(241, 245, 249, ${((1 - age) * 0.68).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, 4 + age * 8, 0, Math.PI * 2);
          ctx.fill();
        }

        // 2 vagonėliai su auksiniais kristalais
        for (let wIdx = 0; wIdx < 2; wIdx++) {
          const wx = -44 + wIdx * 32;
          ctx.fillStyle = '#334155';
          ctx.fillRect(wx + 12, -2, 8, 4);
          ctx.fillStyle = toy.flash > 0 ? '#ffffff' : wIdx === 0 ? '#0284c7' : '#059669';
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2;
          rRect(ctx, wx - 13, -12, 26, 22, 5);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.moveTo(wx - 7, -12);
          ctx.lineTo(wx - 3, -19);
          ctx.lineTo(wx + 2, -14);
          ctx.lineTo(wx + 6, -19);
          ctx.lineTo(wx + 9, -12);
          ctx.closePath();
          ctx.fill();

          for (const rx of [wx - 7, wx + 7]) {
            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.arc(rx, 11, 4.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Varinis garvežys priekyje
        const locoG = ctx.createLinearGradient(0, -18, 0, 14);
        locoG.addColorStop(0, toy.flash > 0 ? '#ffffff' : '#fb923c');
        locoG.addColorStop(0.55, '#c2410c');
        locoG.addColorStop(1, '#7c2d12');
        ctx.fillStyle = locoG;
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.2;
        rRect(ctx, 10, -14, 42, 26, 6);
        ctx.fill();
        ctx.stroke();
        // Kabina ir kaminas
        ctx.fillStyle = '#b45309';
        rRect(ctx, 8, -22, 17, 14, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(34, -22, 9, 10);
        // Ratai
        for (const lx of [18, 32, 45]) {
          ctx.fillStyle = '#facc15';
          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(lx, 12, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        // Žibinto spindulys
        ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
        ctx.beginPath();
        ctx.moveTo(52, -4);
        ctx.lineTo(86, -18);
        ctx.lineTo(86, 12);
        ctx.closePath();
        ctx.fill();
        if (toy.dir < 0) ctx.scale(-1, 1);
      } else if (toy.kind === 'ufo') {
        ctx.translate(toy.currX, toy.currY);
        ctx.rotate(wobbleRot);

        // Žalias traukos spindulys žemyn
        const beamPulse = 0.55 + 0.45 * Math.sin(this.time * 7);
        const beamG = ctx.createLinearGradient(0, 8, 0, 82);
        beamG.addColorStop(0, `rgba(52, 211, 153, ${(0.35 * beamPulse).toFixed(2)})`);
        beamG.addColorStop(1, 'rgba(52, 211, 153, 0)');
        ctx.fillStyle = beamG;
        ctx.beginPath();
        ctx.moveTo(-16, 10);
        ctx.lineTo(16, 10);
        ctx.lineTo(38, 82);
        ctx.lineTo(-38, 82);
        ctx.closePath();
        ctx.fill();

        // Sidabrinės lėkštės korpusas
        ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
        ctx.beginPath();
        ctx.ellipse(4, 9, 44, 15, 0, 0, Math.PI * 2);
        ctx.fill();

        const rimG = ctx.createLinearGradient(-42, 0, 42, 0);
        rimG.addColorStop(0, toy.flash > 0 ? '#ffffff' : '#64748b');
        rimG.addColorStop(0.5, '#f1f5f9');
        rimG.addColorStop(1, '#475569');
        ctx.fillStyle = rimG;
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(0, 2, 43, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Stiklinis kupolas
        const domeG = ctx.createRadialGradient(-6, -12, 2, 0, -6, 22);
        domeG.addColorStop(0, '#ecfeff');
        domeG.addColorStop(0.55, '#34d399');
        domeG.addColorStop(1, '#065f46');
        ctx.fillStyle = domeG;
        ctx.beginPath();
        ctx.ellipse(0, -6, 21, 13, 0, Math.PI, 0);
        ctx.fill();

        // 6 besisukančios krašto lemputės
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 + this.time * 4;
          const lx = Math.cos(ang) * 32;
          const ly = 2 + Math.sin(ang) * 7;
          ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#22d3ee';
          ctx.beginPath();
          ctx.arc(lx, ly, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Piratų laivas lagūnoje su bangų pėdsaku ir patranka
        ctx.translate(toy.currX, toy.currY);
        ctx.rotate(wobbleRot);

        // Baltų bangų pėdsakas vandenyje
        for (let wIdx = 1; wIdx <= 3; wIdx++) {
          const backX = -toy.dir * (26 + wIdx * 18);
          ctx.strokeStyle = `rgba(224, 242, 254, ${(0.55 - wIdx * 0.14).toFixed(2)})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(backX, 8, 8 + wIdx * 4, 0.2, Math.PI - 0.2);
          ctx.stroke();
        }

        if (toy.dir < 0) ctx.scale(-1, 1);

        // Medinis korpusas
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.beginPath();
        ctx.moveTo(-42, 6);
        ctx.lineTo(44, 6);
        ctx.lineTo(30, 22);
        ctx.lineTo(-32, 22);
        ctx.closePath();
        ctx.fill();

        const hullG = ctx.createLinearGradient(0, -2, 0, 18);
        hullG.addColorStop(0, toy.flash > 0 ? '#ffffff' : '#b45309');
        hullG.addColorStop(1, '#451a03');
        ctx.fillStyle = hullG;
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-44, 0);
        ctx.lineTo(48, -4);
        ctx.lineTo(34, 17);
        ctx.lineTo(-34, 17);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Stiebas ir baltos burės
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(-3, -34, 4, 34);
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-1, -32);
        ctx.quadraticCurveTo(22, -20, 18, -4);
        ctx.lineTo(-1, -6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Juoda pirato vėliava
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-16, -34, 14, 9);
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(-9, -29.5, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Patranka ir šūvio blyksnis
        ctx.fillStyle = '#334155';
        ctx.fillRect(10, 4, 14, 6);
        if (toy.cannonFlash > 0) {
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(28, 7, 10 * toy.cannonFlash, 0, Math.PI * 2);
          ctx.fill();
        }
        if (toy.dir < 0) ctx.scale(-1, 1);
      }

      // Viršutinė etiketė ir progresiniai smūgių LED taškai portalo atrakinimui (3 -> 5 -> 7)
      const isToyCooldown = (toy.roomCooldown || 0) > 0;
      ctx.fillStyle = isToyCooldown ? '#cbd5e1' : '#fef08a';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 3.5;
      ctx.font = '800 11px Fredoka, Outfit, sans-serif';
      ctx.textAlign = 'center';
      const labelY = toy.kind === 'train' ? -30 : toy.kind === 'pirate_ship' ? -40 : -26;
      const hitTag = isToyCooldown
        ? `⏳ ${formatCompactCooldown(toy.roomCooldown)}`
        : `${toy.hits}/${toy.hitsRequired}`;
      ctx.strokeText(`${toy.name.toUpperCase()} (${hitTag})`, 0, labelY);
      ctx.fillText(`${toy.name.toUpperCase()} (${hitTag})`, 0, labelY);

      if (!isToyCooldown) {
        const dotSpacing = toy.hitsRequired >= 7 ? 10 : 12;
        const dotRadius = toy.hitsRequired >= 7 ? 3.4 : 4;
        for (let i = 0; i < toy.hitsRequired; i++) {
          const px = (i - (toy.hitsRequired - 1) * 0.5) * dotSpacing;
          ctx.fillStyle = i < toy.hits ? '#22c55e' : '#1e293b';
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.arc(px, labelY + 12, dotRadius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  _drawToyPickups(ctx, pickups = []) {
    for (const pk of pickups) {
      if (pk.collected) continue;
      ctx.save();
      ctx.translate(pk.x, pk.y);
      const pulse = 0.8 + 0.2 * Math.sin(this.time * 10);
      ctx.rotate(this.time * 3.2);

      const spikes = pk.kind === 'diamond' ? 4 : 5;
      const outerR = pk.radius * pulse;
      const innerR = outerR * 0.48;
      ctx.fillStyle = pk.color || '#34d399';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = (i * Math.PI) / spikes;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawAsteroids(ctx, asteroids = []) {
    for (const ast of asteroids) {
      if (ast.destroyed) continue;
      ctx.save();
      ctx.translate(ast.x, ast.y);
      ctx.rotate(ast.phase + this.time * 0.45);

      const r = ast.radius;
      const poly = [
        [r, 0],
        [r * 0.72, r * 0.68],
        [0, r * 0.94],
        [-r * 0.76, r * 0.65],
        [-r * 0.98, 0],
        [-r * 0.68, -r * 0.72],
        [0, -r * 0.96],
        [r * 0.78, -r * 0.62]
      ];
      const grad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, 4, 0, 0, r);
      grad.addColorStop(0, ast.flash > 0 ? '#ffffff' : ast.color);
      grad.addColorStop(1, '#1e293b');
      ctx.fillStyle = grad;
      ctx.strokeStyle = ast.flash > 0 ? '#ffffff' : '#e0f2fe';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      poly.forEach(([px, py], idx) => {
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (ast.hp < ast.maxHp) {
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-r * 0.45, -r * 0.3);
        ctx.lineTo(2, 4);
        ctx.lineTo(r * 0.42, r * 0.35);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  _drawTunnelTrains(ctx, trains = []) {
    for (const tr of trains) {
      ctx.save();
      // Šviečiantys bėgiai
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(55, tr.trackY + 18);
      ctx.lineTo(745, tr.trackY + 18);
      ctx.stroke();
      ctx.fillStyle = '#78350f';
      for (let x = 70; x < 740; x += 28) {
        ctx.fillRect(x, tr.trackY + 14, 10, 8);
      }

      for (const c of tr.cars) {
        ctx.save();
        ctx.translate(c.x, c.y);
        const isGoldLoco = tr.isGolden && c.isLoco;
        const r = tr.carRadius;

        if (isGoldLoco) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, r * 1.9);
          aura.addColorStop(0, '#fef08a');
          aura.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = 0.65;
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        ctx.fillStyle = c.flash > 0 ? '#ffffff' : isGoldLoco ? '#facc15' : tr.color;
        ctx.strokeStyle = c.opened ? '#fde047' : '#ffffff';
        ctx.lineWidth = 2.4;
        if (tr.kind === 'minecart') {
          ctx.beginPath();
          ctx.moveTo(-r, -r * 0.55);
          ctx.lineTo(r, -r * 0.55);
          ctx.lineTo(r * 0.72, r * 0.65);
          ctx.lineTo(-r * 0.72, r * 0.65);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          rRect(ctx, -r, -r * 0.68, r * 2, r * 1.36, 7);
          ctx.fill();
          ctx.stroke();
        }

        // Ratai
        for (const wx of [-r * 0.52, r * 0.52]) {
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(wx, r * 0.75, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }

        if (isGoldLoco) {
          ctx.fillStyle = '#fef08a';
          ctx.font = '800 10px Fredoka, Outfit, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('★ JACKPOT', 0, -r - 8);
        } else if (c.opened) {
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(0, -r * 0.55, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
    }
  }

  _drawMagmaBubbles(ctx, bubbles = []) {
    for (const mb of bubbles) {
      if (mb.popped) continue;
      ctx.save();
      ctx.translate(mb.x, mb.y);
      const pulse = 0.94 + 0.06 * Math.sin(this.time * 7 + mb.phase);
      const r = mb.radius * pulse;

      const grad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, 3, 0, 0, r);
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(0.55, mb.color || '#f97316');
      grad.addColorStop(1, '#9a3412');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.beginPath();
      ctx.arc(-r * 0.3, -r * 0.32, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _drawBallLocks(ctx, ballLocks = []) {
    for (const bl of ballLocks) {
      ctx.save();
      ctx.translate(bl.x, bl.y);
      const pulse = 0.55 + 0.45 * Math.sin(this.time * 5.5);

      // Stiklinis vamzdis užrakinimo kapsulės šone su matomais 0–3 chromuotais kamuoliukais
      const tubeW = 66;
      const tubeH = 22;
      ctx.fillStyle = 'rgba(2, 6, 23, 0.86)';
      ctx.strokeStyle = bl.color || '#38bdf8';
      ctx.lineWidth = 2.4;
      rRect(ctx, -tubeW * 0.5, bl.radius + 6, tubeW, tubeH, 11);
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < bl.maxLocks; i++) {
        const bx = (i - (bl.maxLocks - 1) * 0.5) * 19;
        const by = bl.radius + 17;
        const hasBall = i < bl.lockedCount;
        if (hasBall) {
          const bG = ctx.createRadialGradient(bx - 2.5, by - 2.5, 1, bx, by, 7.5);
          bG.addColorStop(0, '#ffffff');
          bG.addColorStop(0.45, '#bae6fd');
          bG.addColorStop(1, '#0369a1');
          ctx.fillStyle = bG;
          ctx.beginPath();
          ctx.arc(bx, by, 7.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#0f172a';
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(bx, by, 6.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }

      // Pagrindinis įvažiavimo žiedas
      ctx.fillStyle = '#020617';
      ctx.strokeStyle = bl.flash > 0 ? '#ffffff' : bl.color;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, bl.radius + 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = `rgba(125, 211, 252, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([7, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, bl.radius * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 3;
      ctx.font = '800 10px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText(`${bl.label} ${bl.lockedCount}/${bl.maxLocks}`, 0, -bl.radius - 10);
      ctx.fillText(`${bl.label} ${bl.lockedCount}/${bl.maxLocks}`, 0, -bl.radius - 10);
      ctx.restore();
    }
  }

  _drawKickers(ctx, kickers = []) {
    for (const k of kickers) {
      ctx.save();
      ctx.translate(k.x, k.y);
      const pulse = 0.55 + 0.45 * Math.sin(this.time * 7);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, k.radius + 16);
      glow.addColorStop(0, k.flash > 0 ? '#ffffff' : k.color);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = k.capturedBallId !== null ? 0.85 : 0.35 + pulse * 0.2;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, k.radius + 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#1c0a04';
      ctx.strokeStyle = k.flash > 0 ? '#ffffff' : k.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, k.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Šūvio krypties rodyklė
      ctx.save();
      ctx.rotate(k.ejectAngle);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(k.radius * 0.65, 0);
      ctx.lineTo(-4, -7);
      ctx.lineTo(-4, 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#fed7aa';
      ctx.font = '800 10px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`🌋 ${k.label}`, 0, k.radius + 15);
      ctx.restore();
    }
  }

  _drawLightningBolts(ctx, bolts) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const bolt of bolts) {
      const alpha = Math.max(0, bolt.life / bolt.maxLife);
      const midX = (bolt.x1 + bolt.x2) * 0.5 + (Math.random() - 0.5) * 34;
      const midY = (bolt.y1 + bolt.y2) * 0.5 + (Math.random() - 0.5) * 34;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(bolt.x1, bolt.y1);
      ctx.lineTo(midX, midY);
      ctx.lineTo(bolt.x2, bolt.y2);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawPlunger(ctx, p, tableHeight = 2200) {
    ctx.save();
    const pistonY = p.restY + p.pull * p.maxPull;
    const baseBottom = (tableHeight || p.restY + 175) - 80;

    ctx.strokeStyle = p.pull > 0.7 ? '#f97316' : '#fbbf24';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    const coils = 9;
    const xLeft = p.x - 13;
    const xRight = p.x + 13;
    ctx.moveTo(p.x, pistonY + 8);
    for (let i = 1; i <= coils; i++) {
      const t = i / (coils + 1);
      const cy = pistonY + 8 + (baseBottom - pistonY - 8) * t;
      ctx.lineTo(i % 2 === 0 ? xLeft : xRight, cy);
    }
    ctx.lineTo(p.x, baseBottom);
    ctx.stroke();

    const capGrad = ctx.createLinearGradient(p.x - 18, pistonY, p.x + 18, pistonY);
    capGrad.addColorStop(0, '#64748b');
    capGrad.addColorStop(0.5, '#f8fafc');
    capGrad.addColorStop(1, '#475569');
    ctx.fillStyle = capGrad;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    rRect(ctx, p.x - 18, pistonY, 36, 13, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // ==================== ITIN AIŠKIOS STERN STILIAUS MENTELĖS ====================
  _drawFlippers(ctx, flippers, tilted, tableId = 'station') {
    for (const f of flippers) {
      ctx.save();
      const cos = Math.cos(f.angle);
      const sin = Math.sin(f.angle);
      const tipX = f.x + cos * f.length;
      const tipY = f.y + sin * f.length;
      const nx = -sin;
      const ny = cos;

      const drawCapsule = (ox, oy, expand) => {
        const br = f.baseRadius + expand;
        const tr = f.tipRadius + expand;
        ctx.beginPath();
        ctx.moveTo(f.x + ox + nx * br, f.y + oy + ny * br);
        ctx.lineTo(tipX + ox + nx * tr, tipY + oy + ny * tr);
        ctx.arc(tipX + ox, tipY + oy, tr, f.angle + Math.PI * 0.5, f.angle - Math.PI * 0.5, true);
        ctx.lineTo(f.x + ox - nx * br, f.y + oy - ny * br);
        ctx.arc(f.x + ox, f.y + oy, br, f.angle - Math.PI * 0.5, f.angle + Math.PI * 0.5, true);
        ctx.closePath();
      };

      // 1. Minkštas šešėlis ant lentos
      ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
      drawCapsule(4, 7, 1.8);
      ctx.fill();

      // 2. Storas juodas arba tamsiai raudonas guminis apvadas
      const rubberColor = tilted
        ? '#334155'
        : tableId === 'workshop' || tableId === 'volcano'
        ? '#991b1b'
        : '#141821';
      ctx.fillStyle = rubberColor;
      drawCapsule(0, 0, 0);
      ctx.fill();
      ctx.strokeStyle = '#05070b';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // 3. Ryškiai geltonas / baltas vidinis mentelės korpusas
      const bodyGrad = ctx.createLinearGradient(f.x, f.y - 12, tipX, tipY + 12);
      if (tilted) {
        bodyGrad.addColorStop(0, '#475569');
        bodyGrad.addColorStop(1, '#334155');
      } else {
        bodyGrad.addColorStop(0, '#ffffff');
        bodyGrad.addColorStop(0.45, '#fef08a');
        bodyGrad.addColorStop(1, '#f59e0b');
      }
      ctx.fillStyle = bodyGrad;
      drawCapsule(0, 0, -4.2);
      ctx.fill();
      ctx.strokeStyle = '#05070b';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // 4. Centre įspausta briauna nuo ašies iki galo
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.42)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(f.x + cos * 6, f.y + sin * 6);
      ctx.lineTo(tipX - cos * 4, tipY - sin * 4);
      ctx.stroke();

      // 5. Chromuotas ašies taškas
      const capG = ctx.createRadialGradient(f.x - 2, f.y - 2, 1, f.x, f.y, 7);
      capG.addColorStop(0, '#ffffff');
      capG.addColorStop(0.55, '#cbd5e1');
      capG.addColorStop(1, '#0f172a');
      ctx.fillStyle = capG;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#05070b';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.fillStyle = '#05070b';
      ctx.beginPath();
      ctx.arc(f.x, f.y, 2.0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  // ==================== SKAIDRIOS, SUBTILIOS AKRILO RAMPOS SU PLIENO KRAŠTAIS ====================
  _drawRamps(ctx, ramps) {
    for (const ramp of ramps) {
      if (!ramp.points || ramp.points.length < 2) continue;
      const pts = ramp.points;
      const halfW = (ramp.width || 48) * 0.5;
      const { left, right } = computeOffsetRails(pts, halfW);
      const baseHex = ramp.color || '#38bdf8';

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // 1 PASS: Švelnus tamsus šešėlis ant lentos
      ctx.strokeStyle = 'rgba(2, 6, 23, 0.42)';
      ctx.lineWidth = (ramp.width || 48) + 4;
      ctx.beginPath();
      ctx.moveTo(pts[0].x + 10, pts[0].y + 14);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x + 10, pts[i].y + 14);
      }
      ctx.stroke();

      // 2 PASS: Permatomas tonuotas stiklo/akrilo dugnas (20% skaidrumas – stalas kiaurai matomas!)
      ctx.strokeStyle = hexToRgba(baseHex, ramp.flash > 0 ? 0.32 : 0.19);
      ctx.lineWidth = ramp.width || 48;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.stroke();

      // Subtilios krypties rodyklės ant stiklo bėgio
      const flowStep = (this.time * 1.9) % 1;
      for (let i = 0; i < pts.length - 1; i++) {
        const px = pts[i].x + (pts[i + 1].x - pts[i].x) * flowStep;
        const py = pts[i].y + (pts[i + 1].y - pts[i].y) * flowStep;
        ctx.fillStyle = hexToRgba(baseHex, 0.48);
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3 PASS: Ploni blizgūs poliruoto plieno kraštai
      for (const rail of [left, right]) {
        ctx.strokeStyle = '#05070b';
        ctx.lineWidth = 4.8;
        ctx.beginPath();
        ctx.moveTo(rail[0].x, rail[0].y);
        for (let i = 1; i < rail.length; i++) ctx.lineTo(rail[i].x, rail[i].y);
        ctx.stroke();

        ctx.strokeStyle = ramp.flash > 0 ? baseHex : '#cbd5e1';
        ctx.lineWidth = 2.6;
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.lineWidth = 1.0;
        ctx.stroke();
      }

      // Įvažiavimo ir išvažiavimo lankeliai
      const e = ramp.entry;
      ctx.fillStyle = hexToRgba(baseHex, 0.22);
      ctx.strokeStyle = baseHex;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius * 0.68, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = '#05070b';
      ctx.lineWidth = 3;
      ctx.font = '800 10px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeText('▲ RAMPA', e.x, e.y);
      ctx.fillText('▲ RAMPA', e.x, e.y);

      ctx.fillStyle = 'rgba(52, 211, 153, 0.18)';
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ramp.exit.x, ramp.exit.y, ramp.exit.radius * 0.56, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  // ==================== CHROMUOTAS KAMUOLIUKAS SU DINAMINIU APŠVIETIMU ====================
  _drawBalls(ctx, balls, layer, powerState = null, skinId = 'chrome') {
    const activePower = powerState?.activeId || null;
    const skin = getBallSkin(skinId);

    for (let idx = 0; idx < balls.length; idx++) {
      const b = balls[idx];
      if (b.layer !== layer || b.capturedBy) continue;
      if (!Number.isFinite(b.x) || !Number.isFinite(b.y) || !Number.isFinite(b.r)) continue;

      let coreColor = layer === 1 ? '#bae6fd' : skin.core;
      let midColor = layer === 1 ? '#38bdf8' : skin.mid;
      let edgeColor = layer === 1 ? '#0369a1' : skin.edge;
      let glowColor = layer === 1 ? '#22d3ee' : skin.glow;
      let trailRgb = layer === 1 ? '34, 211, 238' : skin.trailRgb;

      if (activePower === 'fire') {
        coreColor = '#fef08a';
        midColor = '#f97316';
        edgeColor = '#9a3412';
        glowColor = '#f97316';
        trailRgb = '249, 115, 22';
      } else if (activePower === 'magnet') {
        coreColor = '#bae6fd';
        midColor = '#38bdf8';
        edgeColor = '#1e3a8a';
        glowColor = '#38bdf8';
        trailRgb = '56, 189, 248';
      } else if (activePower === 'lightning') {
        coreColor = '#fef9c3';
        midColor = '#facc15';
        edgeColor = '#854d0e';
        glowColor = '#fde047';
        trailRgb = '250, 204, 21';
      } else if (activePower === 'shield') {
        coreColor = '#d1fae5';
        midColor = '#34d399';
        edgeColor = '#065f46';
        glowColor = '#34d399';
        trailRgb = '52, 211, 153';
      } else if (activePower === 'rainbow_multiball') {
        const hue = Math.floor((this.time * 180 + b.id * 95) % 360);
        coreColor = `hsl(${hue}, 100%, 82%)`;
        midColor = `hsl(${(hue + 40) % 360}, 95%, 58%)`;
        edgeColor = `hsl(${(hue + 90) % 360}, 90%, 32%)`;
        glowColor = `hsl(${hue}, 100%, 65%)`;
      }

      // 1. Dinaminis šviesos spindulys ant lentos po kamuoliuku
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const lightRadius = activePower ? 108 : 54;
      const poolG = ctx.createRadialGradient(b.x, b.y, 4, b.x, b.y, lightRadius);
      poolG.addColorStop(0, glowColor);
      poolG.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.globalAlpha = activePower ? 0.42 : 0.16;
      ctx.fillStyle = poolG;
      ctx.beginPath();
      ctx.arc(b.x, b.y, lightRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Dalelių pėdsakas aktyvioms galioms
      if (activePower && Math.hypot(b.vx, b.vy) > 90 && Math.random() < 0.45) {
        if (this.particles.length < MAX_PARTICLES) {
          this.particles.push({
            x: b.x + (Math.random() - 0.5) * 8,
            y: b.y + (Math.random() - 0.5) * 8,
            vx: -b.vx * 0.08 + (Math.random() - 0.5) * 35,
            vy: -b.vy * 0.08 + (Math.random() - 0.5) * 35,
            r: 2 + Math.random() * 2.2,
            color: glowColor,
            life: 0.28,
            maxLife: 0.28
          });
        }
      }

      // Glotni greičio uodega
      for (let i = 0; i < b.trail.length; i++) {
        const pt = b.trail[i];
        if (pt.layer !== layer) continue;
        const t = (i + 1) / b.trail.length;
        const alpha = t * (activePower ? 0.44 : 0.24);
        ctx.fillStyle =
          activePower === 'rainbow_multiball'
            ? `hsla(${Math.floor((this.time * 180 + b.id * 95 + i * 22) % 360)}, 95%, 65%, ${alpha})`
            : `rgba(${trailRgb}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, b.r * t * (activePower === 'fire' ? 0.96 : 0.8), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      const drawR = layer === 1 ? b.r * 1.12 : b.r;
      const shX = layer === 1 ? 14 : 4;
      const shY = layer === 1 ? 18 : 6;

      // Realus šešėlis ant lentos
      ctx.fillStyle = layer === 1 ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.54)';
      ctx.beginPath();
      ctx.arc(b.x + shX, b.y + shY, drawR * 0.94, 0, Math.PI * 2);
      ctx.fill();

      if (activePower === 'magnet') {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(b.x, b.y, drawR + 6 + Math.sin(this.time * 8) * 2, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Šviesos atspindžio poslinkis pagal kamuoliuko padėtį stalo atžvilgiu
      const lightDx = (400 - b.x) / 400;
      const hlX = b.x - drawR * (0.34 - lightDx * 0.16);
      const hlY = b.y - drawR * 0.36;

      const grad = ctx.createRadialGradient(hlX, hlY, drawR * 0.06, b.x, b.y, drawR);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.24, coreColor);
      grad.addColorStop(0.66, midColor);
      grad.addColorStop(1, edgeColor);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(b.x, b.y, drawR, 0, Math.PI * 2);
      ctx.fill();

      // Aštrus tamsus 1.5px apvadas maksimaliam kontrastui ant bet kokio fono
      ctx.strokeStyle = '#05070b';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Veidrodinis horizonto atspindys ant rutulio + antrinis krašto blyksnis
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(b.x, b.y, drawR - 2.0, 0.35, 1.45);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath();
      ctx.arc(hlX, hlY, drawR * 0.22, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  // ==================== ŠVARUS BE MIGLOS STIKLO KRAŠTO BLIZGESYS ====================
  _drawGlassOverlay(ctx, viewW, viewH) {
    ctx.save();
    const topEdge = ctx.createLinearGradient(0, 0, viewW, 0);
    topEdge.addColorStop(0, 'rgba(255, 255, 255, 0)');
    topEdge.addColorStop(0.5, `rgba(255, 255, 255, ${(0.08 + this.glassFlare * 0.1).toFixed(3)})`);
    topEdge.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = topEdge;
    ctx.fillRect(0, 0, viewW, 2);
    ctx.restore();
  }

  _drawVictoryCelebration(ctx, viewW, viewH) {
    const vs = this.victoryShow;
    if (!vs) return;

    if (vs.flashAlpha > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(254, 240, 138, ${Math.min(0.85, vs.flashAlpha * 0.72).toFixed(3)})`;
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (const bolt of vs.lightningBolts) {
      if (!bolt.points || bolt.points.length < 2) continue;
      const alpha = Math.max(0, bolt.life / Math.max(0.05, bolt.maxLife));
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = bolt.color || '#fde047';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(bolt.points[0].nx * viewW, bolt.points[0].ny * viewH);
      for (let i = 1; i < bolt.points.length; i++) {
        ctx.lineTo(bolt.points[i].nx * viewW, bolt.points[i].ny * viewH);
      }
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }

    for (const fw of vs.fireworks) {
      const cx = fw.nx * viewW;
      const cy = fw.ny * viewH;
      if (fw.life > 0) {
        const prog = 1 - fw.life / Math.max(0.05, fw.maxLife);
        ctx.globalAlpha = Math.max(0, (1 - prog) * 0.75);
        ctx.strokeStyle = fw.color || '#fde047';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(4, fw.maxRadius * prog), 0, Math.PI * 2);
        ctx.stroke();
      }
      for (const sp of fw.sparks) {
        const alpha = Math.max(0, sp.life / Math.max(0.05, sp.maxLife));
        const x = sp.nx * viewW;
        const y = sp.ny * viewH;
        const px = sp.prevNx * viewW;
        const py = sp.prevNy * viewH;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = sp.color;
        ctx.lineWidth = Math.max(1.5, sp.r * 0.9);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(x, y);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(x, y, Math.max(1.2, sp.r * 0.65), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  _drawScreenCornerStrobes(ctx, viewW, viewH) {
    if (!this.screenStrobe || this.screenStrobe.timer <= 0) return;
    const tFrac = Math.min(1, this.screenStrobe.timer / Math.max(0.05, this.screenStrobe.maxTimer));
    const pulse = 0.5 + 0.5 * Math.sin(this.time * 36);
    const alpha = Math.min(0.85, tFrac * (0.45 + 0.45 * pulse));
    const col = this.screenStrobe.color || '#fde047';
    const corners = [
      [0, 0],
      [viewW, 0],
      [0, viewH],
      [viewW, viewH]
    ];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [cx, cy] of corners) {
      const r = Math.min(viewW, viewH) * 0.36;
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.32, col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = alpha;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawMissionHighlights(ctx, highlights) {
    const bob = Math.sin(this.time * 7) * 6;
    const pulse = 0.55 + 0.45 * Math.sin(this.time * 6);

    for (const h of highlights) {
      ctx.save();
      ctx.strokeStyle = h.color || '#fde047';
      ctx.globalAlpha = pulse;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(h.x, h.y, 34 + bob * 0.4, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = 0.95;
      ctx.fillStyle = h.color || '#fde047';
      ctx.font = '800 18px Fredoka, Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('▼', h.x, h.y - 42 + bob);
      ctx.restore();
    }
  }

  _fitTextToWidth(ctx, text, maxW) {
    const str = String(text || '');
    if (!Number.isFinite(maxW) || maxW <= 0 || ctx.measureText(str).width <= maxW) {
      return str;
    }
    let lo = 0;
    let hi = str.length;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (ctx.measureText(`${str.slice(0, mid)}…`).width <= maxW) {
        lo = mid;
      } else {
        hi = mid - 1;
      }
    }
    return lo > 0 ? `${str.slice(0, lo)}…` : '…';
  }

  _drawSecretRoomBanner(ctx, info, viewW) {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2;
    rRect(ctx, 12, 10, viewW - 24, 54, 12);
    ctx.fill();
    ctx.stroke();

    const timerText = `⏱️ ${Math.ceil(info.timeLeft)}s`;
    ctx.font = '800 18px Fredoka, Outfit, sans-serif';
    const timerBoxW = Math.max(76, Math.ceil(ctx.measureText(timerText).width) + 22);
    const timerBoxX = viewW - 20 - timerBoxW;
    const maxTextW = Math.max(110, timerBoxX - 22 - 12);

    ctx.fillStyle = 'rgba(6, 78, 59, 0.65)';
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
    ctx.lineWidth = 1.4;
    rRect(ctx, timerBoxX, 19, timerBoxW, 36, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fde047';
    ctx.font = '800 18px Fredoka, Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(timerText, timerBoxX + timerBoxW * 0.5, 37);

    ctx.fillStyle = '#86efac';
    ctx.font = '800 13px Outfit, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    const titleStr = this._fitTextToWidth(ctx, `🌀 SLAPTAS KAMBARYS: ${info.name.toUpperCase()}`, maxTextW);
    ctx.fillText(titleStr, 22, 31, maxTextW);

    let sub = `Premija: +${info.roomScore.toLocaleString('lt-LT')} tšk.`;
    if (info.gravityFlipInterval > 0) {
      sub += info.gravityDir < 0 ? ' • ⬆️ GRAVITACIJA Į VIRŠŲ' : ' • ⬇️ GRAVITACIJA ŽEMYN';
    }
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 12px Outfit, sans-serif';
    ctx.fillText(this._fitTextToWidth(ctx, sub, maxTextW), 22, 50, maxTextW);

    if (info.introTimer > 0 && info.ruleText) {
      const introAlpha = Math.min(1, info.introTimer * 2);
      ctx.globalAlpha = introAlpha;
      ctx.fillStyle = 'rgba(6, 78, 59, 0.94)';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.5;
      rRect(ctx, 18, 74, viewW - 36, 56, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = '800 14px Fredoka, Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(info.ruleText, viewW * 0.5, 102, Math.max(120, viewW - 56));
    }
    ctx.restore();
  }

  _drawSecretRoomExitBanner(ctx, info, viewW) {
    if (!info || info.timer <= 0) return;
    const fadeOut = Math.min(1, info.timer / 0.35);
    const elapsed = (info.maxTimer || 2.2) - info.timer;
    const fadeIn = Math.min(1, elapsed / 0.15);
    const alpha = Math.max(0, Math.min(1, fadeIn * fadeOut));
    const bannerW = Math.min(viewW - 24, 520);
    const bannerX = (viewW - bannerW) * 0.5;
    const bannerY = 14;
    const bannerH = info.clearedAll ? 76 : 68;
    const scoreStr = Math.floor(info.roomScore || 0).toLocaleString('lt-LT');
    const bonusStr = Math.floor(info.clearedAllBonus || 0).toLocaleString('lt-LT');

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(6, 40, 32, 0.94)';
    ctx.strokeStyle = info.clearedAll ? '#fde047' : '#4ade80';
    ctx.lineWidth = 2.5;
    rRect(ctx, bannerX, bannerY, bannerW, bannerH, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fde047';
    ctx.font = '800 17px Fredoka, Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`🗝️ SLAPTAS KAMBARYS BAIGTAS! +${scoreStr} tšk.`, viewW * 0.5, bannerY + 25);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 12px Outfit, sans-serif';
    const sub = info.clearedAll
      ? `${info.roomName} • ★ VISI TAIKINIAI (+${bonusStr})`
      : `${info.roomName} • Taškai pridėti prie rezultato`;
    ctx.fillText(sub, viewW * 0.5, bannerY + 50);
    ctx.restore();
  }

  _drawPopups(ctx) {
    for (const p of this.popups) {
      const alpha = Math.max(0, p.life / p.maxLife);
      const progress = 1 - alpha;
      const popBoost = progress < 0.14 ? 0.75 + (progress / 0.14) * 0.45 : 1;
      const sc = (p.scale || 1) * popBoost;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.scale(sc, sc);
      ctx.font = '800 20px Fredoka, Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 5.5;
      ctx.strokeStyle = '#020617';
      if ((p.scale || 1) > 1.05) {
        ctx.strokeStyle = hexToRgba(p.color, 0.34);
        ctx.lineWidth = 9.5;
        ctx.strokeText(p.text, 0, 0);
        ctx.strokeStyle = '#020617';
        ctx.lineWidth = 5.5;
      }
      ctx.strokeText(p.text, 0, 0);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, 0, 0);
      ctx.restore();
    }
  }
}
