// ==================== ANTIGRAVITACIJOS PINBOLAS – 2.5D PBR RENDERER ====================
import { FLOORS } from './camera.js?v=20261207h';
import { getBallSkin } from './powers.js?v=20261207e';

const MAX_PARTICLES = 140;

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
  }

  addPopup(x, y, text, color = '#fde047') {
    this.popups.push({
      x,
      y,
      text: String(text),
      color,
      life: 0.95,
      maxLife: 0.95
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

  updateEffects(dt) {
    this.time += dt;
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
  }

  // ==================== IŠ ANKSTO SUGENERUOTA 2.5D STALO LENTA (OFFSCREEN CACHE) ====================
  _getOrBuildBoardCanvas(physics) {
    if (typeof document === 'undefined') return null;
    const id = physics.table?.id || 'room';
    const key = `${id}_${physics.width}_${physics.height}`;
    if (this._boardCache.has(key)) return this._boardCache.get(key);

    const off = document.createElement('canvas');
    off.width = physics.width;
    off.height = physics.height;
    const octx = off.getContext('2d');
    this._paintStaticBoard(octx, physics);
    this._boardCache.set(key, off);
    return off;
  }

  _paintStaticBoard(ctx, physics) {
    const w = physics.width;
    const h = physics.height;
    const id = physics.table?.id || 'station';
    const theme = physics.table?.theme || {};

    // Pagrindinis kabinos fonas
    const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
    baseGrad.addColorStop(0, theme.bgTop || '#0d183b');
    baseGrad.addColorStop(0.5, theme.bgMid || '#0a122e');
    baseGrad.addColorStop(1, theme.bgBot || '#060a1a');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, w, h);

    if (id === 'station' || id === 'zero_g_reactor') {
      this._paintStationArtwork(ctx, w, h);
    } else if (id === 'workshop' || id === 'gear_vault') {
      this._paintWorkshopArtwork(ctx, w, h);
    } else {
      this._paintCybercityArtwork(ctx, w, h);
    }

    // Kabinos šoninės sienelės ir stiklo kraštas
    ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
    ctx.fillRect(0, 0, 24, h);
    ctx.fillRect(w - 24, 0, 24, h);

    // Aukštų skiriamosios linijos (tik pagrindiniuose 3 aukštų staluose)
    if (h >= 1500) {
      for (const fl of FLOORS) {
        if (fl.id !== 3) {
          ctx.save();
          const sepGrad = ctx.createLinearGradient(28, fl.yMin, 714, fl.yMin);
          sepGrad.addColorStop(0, 'rgba(255,255,255,0)');
          sepGrad.addColorStop(0.5, `${fl.color}55`);
          sepGrad.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.strokeStyle = sepGrad;
          ctx.lineWidth = 2;
          ctx.setLineDash([12, 8]);
          ctx.beginPath();
          ctx.moveTo(28, fl.yMin);
          ctx.lineTo(714, fl.yMin);
          ctx.stroke();
          ctx.restore();
        }
        ctx.save();
        ctx.fillStyle = `${fl.color}55`;
        ctx.font = '800 16px Outfit, sans-serif';
        ctx.fillText(fl.name.toUpperCase(), 38, fl.yMin + 26);
        ctx.restore();
      }
    }

    // Įgilintas metalinis spyruoklės takelis
    if (physics.hasPlunger) {
      const p = physics.plunger;
      const laneGrad = ctx.createLinearGradient(p.laneLeft, 0, p.laneRight, 0);
      laneGrad.addColorStop(0, '#070b18');
      laneGrad.addColorStop(0.5, '#1e293b');
      laneGrad.addColorStop(1, '#070b18');
      ctx.fillStyle = laneGrad;
      ctx.fillRect(p.laneLeft, p.laneTop, p.laneRight - p.laneLeft, 2120 - p.laneTop);

      // Takelio atstumo žymės
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = 1.5;
      for (let y = 380; y < 2050; y += 90) {
        ctx.beginPath();
        ctx.moveTo(p.laneLeft + 10, y);
        ctx.lineTo(p.laneRight - 10, y);
        ctx.stroke();
      }
    }

    // Švelni vidinio šešėlio vinjetė palei stiklo kraštus
    const vig = ctx.createLinearGradient(24, 0, w - 24, 0);
    vig.addColorStop(0, 'rgba(0,0,0,0.42)');
    vig.addColorStop(0.06, 'rgba(0,0,0,0)');
    vig.addColorStop(0.94, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.42)');
    ctx.fillStyle = vig;
    ctx.fillRect(24, 24, w - 48, h - 24);
  }

  _paintStationArtwork(ctx, w, h) {
    // Šlifuoto metalo ir safyro plokštės + kniedės
    ctx.save();
    for (let y = 40; y < h; y += 220) {
      ctx.fillStyle = y % 440 === 40 ? 'rgba(56, 189, 248, 0.035)' : 'rgba(15, 23, 42, 0.25)';
      ctx.fillRect(28, y, w - 56, 212);
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.1)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(28, y, w - 56, 212);
      // Kniedės kampuose
      ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
      for (const rx of [42, w - 42]) {
        for (const ry of [y + 12, y + 200]) {
          ctx.beginPath();
          ctx.arc(rx, ry, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Šlifuoto metalo mikro-ruoželiai
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 160; i++) {
      const y = (i * 19) % h;
      ctx.beginPath();
      ctx.moveTo(30, y);
      ctx.lineTo(w - 30, y);
      ctx.stroke();
    }

    // Švytinčios energijos gyslos
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(372, 220);
    ctx.lineTo(372, h - 260);
    ctx.moveTo(150, 680);
    ctx.lineTo(372, 920);
    ctx.lineTo(594, 680);
    ctx.stroke();

    // Kosminės stoties iliustracija centre
    const cy = h >= 1500 ? 1030 : h * 0.5;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(372, cy, 175, 68, -0.25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(372, cy, 118, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  _paintWorkshopArtwork(ctx, w, h) {
    // Tamsaus poliruoto medžio lentos ir šiltas gintarinis apšvietimas
    ctx.save();
    const plankW = 68;
    for (let x = 24; x < w - 24; x += plankW) {
      ctx.fillStyle = ((x / plankW) | 0) % 2 === 0 ? 'rgba(120, 53, 15, 0.14)' : 'rgba(69, 26, 3, 0.18)';
      ctx.fillRect(x, 24, plankW - 2, h - 24);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + plankW - 1, 24);
      ctx.lineTo(x + plankW - 1, h);
      ctx.stroke();
    }

    // Žalvarinės šoninės plokštės su varžtais
    ctx.fillStyle = 'rgba(217, 119, 6, 0.1)';
    ctx.fillRect(24, 24, 26, h - 24);
    ctx.fillRect(w - 50, 24, 26, h - 24);
    ctx.fillStyle = 'rgba(251, 191, 36, 0.38)';
    for (let y = 60; y < h; y += 110) {
      ctx.beginPath();
      ctx.arc(37, y, 3.2, 0, Math.PI * 2);
      ctx.arc(w - 37, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dekoratyviniai krumpliaračiai po stiklu
    const gears = h >= 1500 ? [[230, 520, 74], [520, 1080, 92], [372, 1690, 82]] : [[400, h * 0.5, 95]];
    for (const [gx, gy, gr] of gears) {
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.16)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(gx, gy, gr + 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  _paintCybercityArtwork(ctx, w, h) {
    // Anglies pluošto įstrižas raštas + neoninės miesto juostos
    ctx.save();
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.05)';
    ctx.lineWidth = 2;
    for (let i = -h; i < w + h; i += 24) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h * 0.35, h);
      ctx.stroke();
    }

    // Neoninio miesto siluetai po stiklu
    const baseY = h >= 1500 ? 1320 : h - 80;
    ctx.fillStyle = 'rgba(34, 211, 238, 0.07)';
    const towers = [60, 125, 200, 290, 380, 470, 560, 640];
    towers.forEach((tx, idx) => {
      const th = 120 + ((idx * 53) % 150);
      ctx.fillRect(tx, baseY - th, 44, th);
      ctx.strokeStyle = idx % 2 === 0 ? 'rgba(34, 211, 238, 0.22)' : 'rgba(244, 63, 94, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(tx, baseY - th, 44, th);
    });

    // Magentos ir žydros šviesos juostos
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.18)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(95, 200);
    ctx.lineTo(95, h - 180);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.18)';
    ctx.beginPath();
    ctx.moveTo(655, 200);
    ctx.lineTo(655, h - 180);
    ctx.stroke();
    ctx.restore();
  }

  // ==================== PAGRINDINIS KADRO PIEŠIMAS ====================
  render(ctx, physics, camera, viewW, viewH, extra = {}) {
    ctx.save();
    ctx.clearRect(0, 0, viewW, viewH);

    const theme = physics.table?.theme || {};
    const bgGrad = ctx.createLinearGradient(0, 0, 0, viewH);
    bgGrad.addColorStop(0, theme.bgTop || '#070d22');
    bgGrad.addColorStop(1, theme.bgBot || '#040814');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    camera.applyTransform(ctx);

    // 1. Statinė iš anksto sugeneruota stalo lenta (1 blit)
    const boardCanvas = this._getOrBuildBoardCanvas(physics);
    if (boardCanvas) {
      ctx.drawImage(boardCanvas, 0, 0);
    }

    // 2. Stalo šviesos įdėklai (Light Inserts) pačioje lentoje
    this._drawLightInserts(ctx, physics, extra.missionHighlights || []);

    // 3. Smūgio šviesos bangos per lentą
    this._drawShockwaves(ctx);

    // 4. Stalo elementai (0 sluoksnis)
    this._drawGravityZones(ctx, physics.gravityZones);
    this._drawKickbacks(ctx, physics.kickbacks);
    this._drawMagnets(ctx, physics.magnets);
    this._drawPulseEffects(ctx, physics.pulseEffects, physics);
    this._drawRollovers(ctx, physics.rollovers);
    this._drawTeleporters(ctx, physics.teleporters);
    this._drawSinkholes(ctx, physics.sinkholes);
    this._drawCrystals(ctx, physics.crystals);
    if (physics.hasPlunger) this._drawPlunger(ctx, physics.plunger);
    this._drawWalls(ctx, physics.walls, 0);
    this._drawOneWayGates(ctx, physics.oneWayGates);
    this._drawDropTargets(ctx, physics.dropTargets);
    this._drawSlingshots(ctx, physics.slingshots);
    this._drawGears(ctx, physics.gears);
    this._drawSpinners(ctx, physics.spinners);
    this._drawBumpers(ctx, physics.bumpers);
    if (physics.boss) this._drawBoss(ctx, physics.boss);
    if (physics.centerShield?.active && physics.height >= 1500) {
      this._drawCenterShield(ctx, physics.centerShield);
    }
    this._drawFlippers(ctx, physics.flippers, physics.tilted);

    const powerState = extra.powerState || null;
    if (powerState?.lightningBolts?.length) {
      this._drawLightningBolts(ctx, powerState.lightningBolts);
    }

    const skinId = extra.ballSkinId || 'chrome';

    // 5. 0 sluoksnio chromuoti kamuoliukai
    this._drawBalls(ctx, physics.balls, 0, powerState, skinId);

    // 6. Skaidrios 2-ojo sluoksnio stiklinės rampos su šešėliais ir metaliniais habitrail bėgiais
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

    if (extra.secretRoom) {
      this._drawSecretRoomBanner(ctx, extra.secretRoom, viewW);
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

  // ==================== ŠVIESOS ĮDĖKLAI LENTOJE (LIGHT INSERTS) ====================
  _drawLightInserts(ctx, physics, missionHighlights) {
    const chaseIdx = Math.floor(this.time * 5.5) % 3;
    const isHighlighted = (x, y) =>
      missionHighlights.some((h) => Math.hypot(h.x - x, h.y - y) < 42);

    // Trikampės šviesos rodyklės priešais kiekvieną rampą
    for (const r of physics.ramps) {
      const ex = r.entry.x;
      const ey = r.entry.y;
      const active = isHighlighted(ex, ey);
      for (let i = 0; i < 3; i++) {
        const yPos = ey + 42 + i * 32;
        const lit = active ? i === 2 - chaseIdx : i === 0;
        this._drawChevronInsert(ctx, ex, yPos, r.color || '#22d3ee', lit, active ? 1 : 0.42);
      }
    }

    // Viktorinos ir Slapto portalo šviesos įdėklai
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

    // Boso zonos įspėjamasis trikampis
    if (physics.boss) {
      const b = physics.boss;
      const pulse = b.vulnerable ? 0.6 + 0.4 * Math.sin(this.time * 8) : 0.2;
      this._drawChevronInsert(ctx, b.x, b.y + 72, b.color || '#f43f5e', b.vulnerable, pulse, 0);
    }
  }

  _drawChevronInsert(ctx, x, y, color, lit, intensity = 0.8, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    // Įgilintas tamsus rėmelis lentoje
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.lineTo(15, 11);
    ctx.lineTo(-15, 11);
    ctx.closePath();
    ctx.fill();

    // Stiklinė lemputė viduje
    ctx.fillStyle = lit ? color : `${color}33`;
    if (lit) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 14 * intensity;
    }
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(11, 8);
    ctx.lineTo(-11, 8);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  _drawShockwaves(ctx) {
    for (const sw of this.shockwaves) {
      const progress = 1 - sw.life / sw.maxLife;
      const r = 18 + progress * sw.maxRadius;
      const alpha = Math.max(0, sw.life / sw.maxLife) * 0.65;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 4 * (1 - progress) + 1;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawParticles(ctx) {
    for (const pt of this.particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.shadowColor = pt.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r * alpha + 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _drawGravityZones(ctx, zones) {
    for (const gz of zones) {
      ctx.save();
      ctx.fillStyle = gz.color || 'rgba(56, 189, 248, 0.1)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.38)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.roundRect(gz.x, gz.y, gz.w, gz.h, 24);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      if (gz.label) {
        ctx.fillStyle = 'rgba(125, 211, 252, 0.72)';
        ctx.font = '700 13px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(gz.label, gz.x + gz.w * 0.5, gz.y + 22);
      }
      ctx.restore();
    }
  }

  _drawKickbacks(ctx, kickbacks) {
    for (const kb of kickbacks) {
      ctx.save();
      const ready = kb.cooldown <= 0;
      ctx.fillStyle = kb.flash > 0 ? 'rgba(56, 189, 248, 0.45)' : ready ? 'rgba(56, 189, 248, 0.18)' : 'rgba(100, 116, 139, 0.14)';
      ctx.strokeStyle = ready ? kb.color : '#475569';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(kb.x, kb.y, kb.w, kb.h, 8);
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
      grad.addColorStop(0, `${m.color}44`);
      grad.addColorStop(0.5, `${m.color}18`);
      grad.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `${m.color}66`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(m.x, m.y, pulseR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.arc(m.x, m.y, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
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
      ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 5 * alpha + 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawWalls(ctx, walls, layer) {
    ctx.save();
    ctx.lineCap = 'round';
    for (const w of walls) {
      if (w.layer !== layer) continue;
      if (layer === 1 && w.isRampWall) continue; // Rampos bėgiai piešiami per _drawRamps
      // Sienos šešėlis
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(w.x1 + 2, w.y1 + 4);
      ctx.lineTo(w.x2 + 2, w.y2 + 4);
      ctx.stroke();

      // Metalinis bėgis
      ctx.strokeStyle = w.color || '#38bdf8';
      ctx.lineWidth = 4.5;
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 7;
      ctx.beginPath();
      ctx.moveTo(w.x1, w.y1);
      ctx.lineTo(w.x2, w.y2);
      ctx.stroke();

      // Šviesos blyksnis viršuje
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(w.x1, w.y1 - 1);
      ctx.lineTo(w.x2, w.y2 - 1);
      ctx.stroke();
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
      ctx.fillStyle = ro.lit ? ro.color : 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = ro.color;
      ctx.lineWidth = 2.5;
      if (ro.lit || ro.flash > 0) {
        ctx.shadowColor = ro.color;
        ctx.shadowBlur = 16;
      }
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
      const rot = this.time * 3.5;
      ctx.translate(tp.x, tp.y);

      const grad = ctx.createRadialGradient(0, 0, 3, 0, 0, tp.radius + 8);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.45, tp.color);
      grad.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, tp.radius + 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(rot);
      ctx.strokeStyle = tp.flash > 0 ? '#ffffff' : '#e0f2fe';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, tp.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.rotate(-rot);

      if (tp.label) {
        ctx.fillStyle = '#e0f2fe';
        ctx.font = '800 11px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(tp.label, 0, tp.radius + 15);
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
        ctx.strokeStyle = 'rgba(0,0,0,0.55)';
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(dt.x1 + 2, dt.y1 + 3);
        ctx.lineTo(dt.x2 + 2, dt.y2 + 3);
        ctx.stroke();

        ctx.strokeStyle = dt.flash > 0 ? '#ffffff' : dt.color;
        ctx.lineWidth = 9;
        ctx.shadowColor = dt.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(dt.x1, dt.y1);
        ctx.lineTo(dt.x2, dt.y2);
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(dt.x1, dt.y1);
        ctx.lineTo(dt.x2, dt.y2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  _drawSlingshots(ctx, slingshots) {
    for (const s of slingshots) {
      ctx.save();
      const glowing = s.flash > 0;
      // Šešėlis
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.moveTo(s.p0.x + 4, s.p0.y + 6);
      ctx.lineTo(s.p1.x + 4, s.p1.y + 6);
      ctx.lineTo(s.p2.x + 4, s.p2.y + 6);
      ctx.closePath();
      ctx.fill();

      // Guminė juosta ir plastmasinis viršus
      ctx.fillStyle = glowing ? `${s.color}77` : 'rgba(15, 23, 42, 0.9)';
      ctx.strokeStyle = glowing ? '#ffffff' : s.color;
      ctx.lineWidth = glowing ? 6 : 4;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = glowing ? 20 : 8;
      ctx.beginPath();
      ctx.moveTo(s.p0.x, s.p0.y);
      ctx.lineTo(s.p1.x, s.p1.y);
      ctx.lineTo(s.p2.x, s.p2.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 3D metaliniai stulpeliai su varžtų galvutėmis kampuose
      ctx.shadowBlur = 0;
      for (const pt of [s.p0, s.p1, s.p2]) {
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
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
      ctx.shadowColor = g.color;
      ctx.shadowBlur = 12;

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

      ctx.restore();
    }
  }

  _drawSpinners(ctx, spinners) {
    for (const sp of spinners) {
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.angle);
      const scaleY = Math.cos(sp.spinAngle);
      ctx.fillStyle = sp.flash > 0 ? '#ffffff' : '#e2e8f0';
      ctx.strokeStyle = sp.color;
      ctx.lineWidth = 2;
      ctx.shadowColor = sp.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.rect(-sp.width * 0.5, -5 * scaleY, sp.width, Math.max(2.5, Math.abs(11 * scaleY)));
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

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

      const grad = ctx.createRadialGradient(sh.x, sh.y, 4, sh.x, sh.y, sh.radius + 14 + pulse * 6);
      grad.addColorStop(0, '#020617');
      grad.addColorStop(0.65, baseColor);
      grad.addColorStop(1, 'rgba(34, 197, 94, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sh.x, sh.y, sh.radius + 14 + pulse * 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = sh.flash > 0 ? '#ffffff' : isLitSecret ? '#86efac' : isQuizReady ? '#fef08a' : '#e9d5ff';
      ctx.lineWidth = isLitSecret || isQuizReady ? 3.5 : 2.5;
      ctx.beginPath();
      ctx.arc(sh.x, sh.y, sh.radius, 0, Math.PI * 2);
      ctx.stroke();

      if (sh.label) {
        ctx.fillStyle = isLitSecret ? '#86efac' : isSecret ? '#94a3b8' : isQuizReady ? '#fde047' : '#cbd5e1';
        ctx.font = '800 11px Outfit, sans-serif';
        ctx.textAlign = 'center';
        const txt = isLitSecret
          ? `★ ${sh.label}`
          : isQuiz
          ? isQuizReady
            ? `⚡ ${sh.label}`
            : `${Math.ceil(sh.quizCooldown)}s`
          : sh.label;
        ctx.fillText(txt, sh.x, sh.y + sh.radius + 15);
      }
      ctx.restore();
    }
  }

  _drawCrystals(ctx, crystals) {
    for (const c of crystals) {
      if (c.collected) continue;
      ctx.save();
      ctx.translate(c.x, c.y);
      const r = c.radius;
      const grad = ctx.createLinearGradient(-r, -r, r, r);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.45, c.color || '#fbbf24');
      grad.addColorStop(1, '#b45309');

      ctx.fillStyle = grad;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.shadowColor = c.color || '#fbbf24';
      ctx.shadowBlur = 16;

      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.78, 0);
      ctx.lineTo(0, r);
      ctx.lineTo(-r * 0.78, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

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

  // ==================== 2.5D POP-BUMPERS SU DANGTELIAIS ====================
  _drawBumpers(ctx, bumpers) {
    for (const b of bumpers) {
      ctx.save();
      const scale = 1 + b.flash * 0.18;

      // Šešėlis ant lentos
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.beginPath();
      ctx.arc(b.x + 4, b.y + 6, b.radius * scale, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(b.x, b.y);
      ctx.scale(scale, scale);

      // Švytintis apatinis žiedas
      ctx.fillStyle = b.flash > 0 ? '#ffffff' : `${b.color}33`;
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 4;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 14 + b.flash * 18;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 3D kupolo dangtelis
      const capGrad = ctx.createRadialGradient(-b.radius * 0.28, -b.radius * 0.28, 2, 0, 0, b.radius * 0.7);
      capGrad.addColorStop(0, '#ffffff');
      capGrad.addColorStop(0.4, b.color);
      capGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = capGrad;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius * 0.68, 0, Math.PI * 2);
      ctx.fill();

      // Stiklinis atspindys
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath();
      ctx.ellipse(-b.radius * 0.18, -b.radius * 0.24, b.radius * 0.28, b.radius * 0.14, -0.5, 0, Math.PI * 2);
      ctx.fill();

      if (b.label) {
        ctx.fillStyle = '#040814';
        ctx.font = '800 11px Fredoka, Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.label, 0, 2);
      }
      ctx.restore();
    }
  }

  // ==================== DETALŪS 3 AUKŠTO BOSAI ====================
  _drawBoss(ctx, boss) {
    ctx.save();

    if (boss.type === 'sphere' && boss.barriersActive) {
      for (const bar of boss.barriers) {
        ctx.save();
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 8;
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.moveTo(bar.x1, bar.y1);
        ctx.lineTo(bar.x2, bar.y2);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
    }

    // Šešėlis ant lentos
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.arc(boss.x + 6, boss.y + 8, boss.radius + 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(boss.x, boss.y);

    if (boss.vulnerable) {
      const pulse = 1 + 0.1 * Math.sin(this.time * 8);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, (boss.radius + 16) * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Mechaninis išorinis rėmas
    const bodyGrad = ctx.createRadialGradient(-12, -12, 6, 0, 0, boss.radius);
    bodyGrad.addColorStop(0, boss.flash > 0 ? '#ffffff' : '#fef08a');
    bodyGrad.addColorStop(0.5, boss.color);
    bodyGrad.addColorStop(1, '#310414');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = boss.flash > 0 ? '#ffffff' : boss.vulnerable ? '#fde047' : '#fda4af';
    ctx.lineWidth = 4;
    ctx.shadowColor = boss.color;
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(0, 0, boss.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Specifinė Boso detalizacija
    ctx.shadowBlur = 0;
    if (boss.type === 'reactor') {
      // Plazmos Reaktoriaus sukamieji žiedai
      ctx.save();
      ctx.rotate(this.time * 2.2);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, boss.radius * 0.8, boss.radius * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(Math.PI * 0.5);
      ctx.strokeStyle = '#fde047';
      ctx.beginPath();
      ctx.ellipse(0, 0, boss.radius * 0.8, boss.radius * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (boss.type === 'golem') {
      // Geležinio Golemo šarvuotas vizorius + besisukantis skydas
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(-22, -10, 44, 14, 5);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(-10, -3, 4, 0, Math.PI * 2);
      ctx.arc(10, -3, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.shadowColor = '#f8fafc';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(
        0,
        0,
        boss.radius + 9,
        boss.shieldAngle - boss.shieldArc * 0.5,
        boss.shieldAngle + boss.shieldArc * 0.5
      );
      ctx.stroke();
      ctx.shadowBlur = 0;
    } else if (boss.type === 'sphere') {
      // Kibernetinės Sferos geodezinės linijos ir akis
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.7)';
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
    }

    // Pavadinimas ir HP juosta
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 12px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(boss.name.toUpperCase(), 0, -boss.radius - 24);

    const barW = 94;
    const barH = 10;
    const hpRatio = Math.max(0, boss.hp / boss.maxHp);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-barW * 0.5, -boss.radius - 17, barW, barH, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = boss.vulnerable ? '#ef4444' : '#64748b';
    ctx.beginPath();
    ctx.roundRect(-barW * 0.5 + 1.5, -boss.radius - 15.5, (barW - 3) * hpRatio, barH - 3, 3);
    ctx.fill();

    ctx.restore();
  }

  _drawCenterShield(ctx, cs) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = cs.flash > 0 ? '#ffffff' : '#34d399';
    ctx.lineWidth = cs.flash > 0 ? 11 : 7;
    ctx.shadowColor = '#34d399';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.moveTo(cs.x1, cs.y1);
    ctx.lineTo(cs.x2, cs.y2);
    ctx.stroke();

    ctx.fillStyle = '#a7f3d0';
    ctx.font = '800 11px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🛡️ SKYDAS', (cs.x1 + cs.x2) * 0.5, cs.y1 + 17);
    ctx.restore();
  }

  _drawLightningBolts(ctx, bolts) {
    for (const bolt of bolts) {
      const alpha = Math.max(0, bolt.life / bolt.maxLife);
      const midX = (bolt.x1 + bolt.x2) * 0.5 + (Math.random() - 0.5) * 34;
      const midY = (bolt.y1 + bolt.y2) * 0.5 + (Math.random() - 0.5) * 34;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#fef08a';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(bolt.x1, bolt.y1);
      ctx.lineTo(midX, midY);
      ctx.lineTo(bolt.x2, bolt.y2);
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawPlunger(ctx, p) {
    ctx.save();
    const pistonY = p.restY + p.pull * p.maxPull;
    const baseBottom = 2120;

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
    ctx.beginPath();
    ctx.roundRect(p.x - 18, pistonY, 36, 13, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // ==================== 3D MENTELĖS SU METALINIU KRAŠTU IR GUMINE JUOSTA ====================
  _drawFlippers(ctx, flippers, tilted) {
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

      // 1. Šešėlis ant lentos
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      drawCapsule(4, 7, 1);
      ctx.fill();

      // 2. Išorinė guminė juosta
      const color = tilted ? '#64748b' : f.color || '#38bdf8';
      ctx.fillStyle = tilted ? '#334155' : color;
      ctx.shadowColor = color;
      ctx.shadowBlur = tilted ? 0 : 12;
      drawCapsule(0, 0, 0);
      ctx.fill();

      // 3. Vidinis metalinis korpusas su šviesos atspindžiu
      ctx.shadowBlur = 0;
      const metalGrad = ctx.createLinearGradient(f.x, f.y - 10, tipX, tipY + 10);
      metalGrad.addColorStop(0, '#f8fafc');
      metalGrad.addColorStop(0.5, '#cbd5e1');
      metalGrad.addColorStop(1, '#64748b');
      ctx.fillStyle = tilted ? '#475569' : metalGrad;
      drawCapsule(0, 0, -3.5);
      ctx.fill();

      // 4. Plieninė ašies veržlė
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(f.x, f.y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(f.x - 1, f.y - 1, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  // ==================== SKAIDRIOS 2-OJO SLUOKSNIO STIKLINĖS RAMPOS ====================
  _drawRamps(ctx, ramps) {
    for (const ramp of ramps) {
      if (!ramp.points || ramp.points.length < 2) continue;
      const pts = ramp.points;
      const halfW = (ramp.width || 48) * 0.5;
      const { left, right } = computeOffsetRails(pts, halfW);

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // 1 PASS: Tamsus rampos šešėlis ant apatinės lentos
      ctx.strokeStyle = 'rgba(2, 6, 23, 0.56)';
      ctx.lineWidth = (ramp.width || 48) + 8;
      ctx.beginPath();
      ctx.moveTo(pts[0].x + 14, pts[0].y + 18);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x + 14, pts[i].y + 18);
      }
      ctx.stroke();

      // 2 PASS: Skaidrus akrilinis / stiklinis dugnas
      ctx.strokeStyle = ramp.flash > 0 ? `${ramp.color}4a` : `${ramp.color}1e`;
      ctx.lineWidth = ramp.width || 48;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.stroke();

      // Akrilo vidinis šviesos ruožas
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = (ramp.width || 48) * 0.32;
      ctx.stroke();

      // 3 PASS: Metaliniai šoniniai vamzdeliai (Habitrails) su blyksniais
      for (const rail of [left, right]) {
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(rail[0].x, rail[0].y);
        for (let i = 1; i < rail.length; i++) ctx.lineTo(rail[i].x, rail[i].y);
        ctx.stroke();

        ctx.strokeStyle = ramp.flash > 0 ? '#ffffff' : ramp.color || '#38bdf8';
        ctx.lineWidth = 3.8;
        ctx.shadowColor = ramp.color || '#38bdf8';
        ctx.shadowBlur = ramp.flash > 0 ? 16 : 8;
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.68)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // Įvažiavimo ir išvažiavimo lankeliai
      const e = ramp.entry;
      ctx.fillStyle = `${ramp.color}33`;
      ctx.strokeStyle = ramp.color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e0f2fe';
      ctx.font = '800 11px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('▲ RAMPA', e.x, e.y);

      ctx.fillStyle = 'rgba(52, 211, 153, 0.22)';
      ctx.strokeStyle = '#34d399';
      ctx.beginPath();
      ctx.arc(ramp.exit.x, ramp.exit.y, ramp.exit.radius * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  // ==================== TIKROVIŠKAS CHROMUOTAS KAMUOLIUKAS IR GALIOS ====================
  _drawBalls(ctx, balls, layer, powerState = null, skinId = 'chrome') {
    const activePower = powerState?.activeId || null;
    const skin = getBallSkin(skinId);

    for (let idx = 0; idx < balls.length; idx++) {
      const b = balls[idx];
      if (b.layer !== layer || b.capturedBy) continue;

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
        const alpha = t * (activePower ? 0.42 : 0.24);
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
      ctx.fillStyle = layer === 1 ? 'rgba(0, 0, 0, 0.48)' : 'rgba(0, 0, 0, 0.52)';
      ctx.beginPath();
      ctx.arc(b.x + shX, b.y + shY, drawR * 0.94, 0, Math.PI * 2);
      ctx.fill();

      if (activePower === 'magnet') {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(b.x, b.y, drawR + 6 + Math.sin(this.time * 8) * 2, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Šviesos atspindžio poslinkis pagal kamuoliuko padėtį stalo atžvilgiu
      const lightDx = (400 - b.x) / 400;
      const hlX = b.x - drawR * (0.32 - lightDx * 0.14);
      const hlY = b.y - drawR * 0.36;

      const grad = ctx.createRadialGradient(hlX, hlY, drawR * 0.08, b.x, b.y, drawR);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.28, coreColor);
      grad.addColorStop(0.68, midColor);
      grad.addColorStop(1, edgeColor);

      ctx.fillStyle = grad;
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = activePower ? 18 : layer === 1 ? 14 : 8;
      ctx.beginPath();
      ctx.arc(b.x, b.y, drawR, 0, Math.PI * 2);
      ctx.fill();

      // Apatinio krašto chromo atspindžio pusmėnulis
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(b.x, b.y, drawR - 1.5, 0.4, 1.4);
      ctx.stroke();

      ctx.restore();
    }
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

  _drawSecretRoomBanner(ctx, info, viewW) {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(12, 10, viewW - 24, 52, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#86efac';
    ctx.font = '800 13px Outfit, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`🌀 SLAPTAS KAMBARYS: ${info.name.toUpperCase()}`, 24, 30);

    let sub = `Premija: +${info.roomScore.toLocaleString('lt-LT')} tšk.`;
    if (info.gravityFlipInterval > 0) {
      sub += info.gravityDir < 0 ? ' • ⬆️ GRAVITACIJA Į VIRŠŲ' : ' • ⬇️ GRAVITACIJA ŽEMYN';
    }
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 12px Outfit, sans-serif';
    ctx.fillText(sub, 24, 49);

    ctx.fillStyle = '#fde047';
    ctx.font = '800 20px Fredoka, Outfit, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`⏱️ ${Math.ceil(info.timeLeft)}s`, viewW - 24, 42);
    ctx.restore();
  }

  _drawPopups(ctx) {
    for (const p of this.popups) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.font = '800 20px Fredoka, Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.shadowColor = '#020617';
      ctx.shadowBlur = 6;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }
  }
}
