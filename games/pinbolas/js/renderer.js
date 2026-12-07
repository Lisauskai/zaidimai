// ==================== ANTIGRAVITACIJOS PINBOLAS – CANVAS RENDERER ====================
import { FLOORS } from './camera.js?v=20261207c';

export class PinballRenderer {
  constructor() {
    this.popups = [];
    this.time = 0;
    this.stars = Array.from({ length: 70 }, (_, i) => ({
      x: ((i * 137.5) % 760) + 20,
      y: ((i * 293.3) % 2140) + 30,
      r: (i % 3) * 0.7 + 0.9,
      alpha: 0.16 + ((i * 19) % 45) / 100
    }));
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

  updateEffects(dt) {
    this.time += dt;
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.life -= dt;
      p.y -= 44 * dt;
      if (p.life <= 0) {
        this.popups.splice(i, 1);
      }
    }
  }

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

    this._drawTableBackdrop(ctx, physics, theme);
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

    // 0 sluoksnio kamuoliukai
    this._drawBalls(ctx, physics.balls, 0, powerState);

    // Dviaukštės stiklinės rampos (layer 1)
    this._drawRamps(ctx, physics.ramps);
    this._drawWalls(ctx, physics.walls, 1);

    // 1 sluoksnio kamuoliukai (ant pakeltos rampos)
    this._drawBalls(ctx, physics.balls, 1, powerState);

    // Pulsuojančios misijos rodyklės
    if (Array.isArray(extra.missionHighlights) && extra.missionHighlights.length > 0) {
      this._drawMissionHighlights(ctx, extra.missionHighlights);
    }

    this._drawPopups(ctx);

    ctx.restore();

    // Slaptojo kambario viršutinė informacinė juosta
    if (extra.secretRoom) {
      this._drawSecretRoomBanner(ctx, extra.secretRoom, viewW);
    }

    // TILT įspėjimas
    if (physics.tilted) {
      ctx.save();
      ctx.fillStyle = 'rgba(220, 38, 38, 0.86)';
      ctx.fillRect(0, viewH * 0.42, viewW, 64);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 30px Fredoka, Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⚠️ TILT! MENTELĖS UŽBLOKUOTOS', viewW * 0.5, viewH * 0.42 + 32);
      ctx.restore();
    }

    // 3 aukštų mini-žemėlapis
    camera.drawMiniMap(ctx, physics.balls);

    // Perėjimo blyksnis į/iš slapto kambario
    if (extra.flashAlpha > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(186, 230, 253, ${Math.min(1, extra.flashAlpha).toFixed(3)})`;
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
    }

    ctx.restore();
  }

  _drawTableBackdrop(ctx, physics, theme) {
    const w = physics.width;
    const h = physics.height;

    const tableGrad = ctx.createLinearGradient(0, 0, 0, h);
    tableGrad.addColorStop(0, theme.bgTop || '#0d1636');
    tableGrad.addColorStop(0.5, theme.bgMid || '#0b122c');
    tableGrad.addColorStop(1, theme.bgBot || '#070b1a');
    ctx.fillStyle = tableGrad;
    ctx.fillRect(24, 24, w - 48, h - 24);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.05)';
    ctx.lineWidth = 1;
    for (let x = 80; x < w - 40; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 40);
      ctx.lineTo(x, h - 20);
      ctx.stroke();
    }
    for (let y = 80; y < h - 20; y += 64) {
      ctx.beginPath();
      ctx.moveTo(28, y);
      ctx.lineTo(w - 28, y);
      ctx.stroke();
    }

    for (const s of this.stars) {
      if (s.y > h - 20) continue;
      ctx.fillStyle = `rgba(186, 230, 253, ${s.alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (h >= 1500) {
      for (const fl of FLOORS) {
        if (fl.id !== 3) {
          ctx.save();
          ctx.setLineDash([10, 10]);
          ctx.strokeStyle = `${fl.color}44`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(32, fl.yMin);
          ctx.lineTo(714, fl.yMin);
          ctx.stroke();
          ctx.restore();
        }
        ctx.save();
        ctx.fillStyle = `${fl.color}44`;
        ctx.font = '800 17px Outfit, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(fl.name.toUpperCase(), 42, fl.yMin + 28);
        ctx.restore();
      }
    }

    if (physics.hasPlunger) {
      const p = physics.plunger;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
      ctx.fillRect(p.laneLeft, p.laneTop, p.laneRight - p.laneLeft, 2120 - p.laneTop);
    }
  }

  _drawGravityZones(ctx, zones) {
    for (const gz of zones) {
      ctx.save();
      ctx.fillStyle = gz.color || 'rgba(56, 189, 248, 0.12)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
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
      // Kairysis ir dešinysis magnetiniai spinduliuotuvai 0G kambaryje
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
      ctx.strokeStyle = w.color || (layer === 1 ? '#22d3ee' : '#38bdf8');
      ctx.lineWidth = w.isRampWall ? 4 : 5;
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = w.isRampWall ? 8 : 6;
      ctx.beginPath();
      ctx.moveTo(w.x1, w.y1);
      ctx.lineTo(w.x2, w.y2);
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
      ctx.fillStyle = ro.lit ? ro.color : 'rgba(15, 23, 42, 0.82)';
      ctx.strokeStyle = ro.color;
      ctx.lineWidth = 2.5;
      if (ro.lit || ro.flash > 0) {
        ctx.shadowColor = ro.color;
        ctx.shadowBlur = 14;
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
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 4;
      } else {
        ctx.strokeStyle = dt.flash > 0 ? '#ffffff' : dt.color;
        ctx.lineWidth = 9;
        ctx.shadowColor = dt.color;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.moveTo(dt.x1, dt.y1);
      ctx.lineTo(dt.x2, dt.y2);
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawSlingshots(ctx, slingshots) {
    for (const s of slingshots) {
      ctx.save();
      const glowing = s.flash > 0;
      ctx.fillStyle = glowing ? `${s.color}66` : 'rgba(30, 41, 59, 0.8)';
      ctx.strokeStyle = glowing ? '#ffffff' : s.color;
      ctx.lineWidth = glowing ? 5 : 3.5;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = glowing ? 18 : 6;
      ctx.beginPath();
      ctx.moveTo(s.p0.x, s.p0.y);
      ctx.lineTo(s.p1.x, s.p1.y);
      ctx.lineTo(s.p2.x, s.p2.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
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

      ctx.fillStyle = g.flash > 0 ? '#fde68a' : 'rgba(245, 158, 11, 0.28)';
      ctx.strokeStyle = g.flash > 0 ? '#ffffff' : g.color;
      ctx.lineWidth = 3;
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
      ctx.fillStyle = sp.flash > 0 ? '#ffffff' : sp.color;
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = sp.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.rect(-sp.width * 0.5, -5 * scaleY, sp.width, Math.max(2, Math.abs(10 * scaleY)));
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

      const grad = ctx.createRadialGradient(sh.x, sh.y, 4, sh.x, sh.y, sh.radius + 12 + pulse * 6);
      grad.addColorStop(0, '#020617');
      grad.addColorStop(0.65, baseColor);
      grad.addColorStop(1, 'rgba(34, 197, 94, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sh.x, sh.y, sh.radius + 12 + pulse * 6, 0, Math.PI * 2);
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
      ctx.fillStyle = c.color || '#fbbf24';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.shadowColor = c.color || '#fbbf24';
      ctx.shadowBlur = 14;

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

  _drawBumpers(ctx, bumpers) {
    for (const b of bumpers) {
      ctx.save();
      const scale = 1 + b.flash * 0.16;
      ctx.translate(b.x, b.y);
      ctx.scale(scale, scale);

      ctx.fillStyle = b.flash > 0 ? '#ffffff' : `${b.color}33`;
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 4;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 12 + b.flash * 16;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius * 0.56, 0, Math.PI * 2);
      ctx.fill();

      if (b.label) {
        ctx.fillStyle = '#040814';
        ctx.font = '800 12px Fredoka, Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.label, 0, 1);
      }
      ctx.restore();
    }
  }

  _drawBoss(ctx, boss) {
    ctx.save();

    // Lazeriniai barjerai (Kibernetinės Sferos Bosas)
    if (boss.type === 'sphere' && boss.barriersActive) {
      for (const bar of boss.barriers) {
        ctx.save();
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 7;
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(bar.x1, bar.y1);
        ctx.lineTo(bar.x2, bar.y2);
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.translate(boss.x, boss.y);

    // Švytėjimas, kai Bosas pažeidžiamas (4 misija)
    if (boss.vulnerable) {
      const pulse = 1 + 0.1 * Math.sin(this.time * 8);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, (boss.radius + 14) * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Pagrindinis Boso kūnas
    const grad = ctx.createRadialGradient(0, 0, 6, 0, 0, boss.radius);
    grad.addColorStop(0, boss.flash > 0 ? '#ffffff' : '#fef08a');
    grad.addColorStop(0.55, boss.color);
    grad.addColorStop(1, '#4c0519');
    ctx.fillStyle = grad;
    ctx.strokeStyle = boss.flash > 0 ? '#ffffff' : boss.vulnerable ? '#fde047' : '#fda4af';
    ctx.lineWidth = 4;
    ctx.shadowColor = boss.color;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(0, 0, boss.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Geležinio Golemo besisukantis skydas
    if (boss.type === 'golem') {
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.shadowColor = '#e2e8f0';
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
    }

    // Boso pavadinimas ir HP juosta virš jo
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 12px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(boss.name.toUpperCase(), 0, -boss.radius - 22);

    const barW = 92;
    const barH = 9;
    const hpRatio = Math.max(0, boss.hp / boss.maxHp);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-barW * 0.5, -boss.radius - 16, barW, barH, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = boss.vulnerable ? '#ef4444' : '#64748b';
    ctx.beginPath();
    ctx.roundRect(-barW * 0.5 + 1, -boss.radius - 15, (barW - 2) * hpRatio, barH - 2, 3);
    ctx.fill();

    ctx.restore();
  }

  _drawPlunger(ctx, p) {
    ctx.save();
    const pistonY = p.restY + p.pull * p.maxPull;
    const baseBottom = 2120;

    ctx.strokeStyle = p.pull > 0.7 ? '#f97316' : '#fbbf24';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    const coils = 8;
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

    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(p.x - 18, pistonY, 36, 12, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _drawFlippers(ctx, flippers, tilted) {
    for (const f of flippers) {
      ctx.save();
      const cos = Math.cos(f.angle);
      const sin = Math.sin(f.angle);
      const tipX = f.x + cos * f.length;
      const tipY = f.y + sin * f.length;
      const nx = -sin;
      const ny = cos;

      const color = tilted ? '#64748b' : f.color || '#38bdf8';
      ctx.fillStyle = tilted ? '#334155' : '#e0f2fe';
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.shadowColor = color;
      ctx.shadowBlur = tilted ? 0 : 12;

      ctx.beginPath();
      ctx.moveTo(f.x + nx * f.baseRadius, f.y + ny * f.baseRadius);
      ctx.lineTo(tipX + nx * f.tipRadius, tipY + ny * f.tipRadius);
      ctx.arc(tipX, tipY, f.tipRadius, f.angle + Math.PI * 0.5, f.angle - Math.PI * 0.5, true);
      ctx.lineTo(f.x - nx * f.baseRadius, f.y - ny * f.baseRadius);
      ctx.arc(f.x, f.y, f.baseRadius, f.angle - Math.PI * 0.5, f.angle + Math.PI * 0.5, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _drawRamps(ctx, ramps) {
    for (const ramp of ramps) {
      if (!ramp.points || ramp.points.length < 2) continue;
      ctx.save();

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = ramp.flash > 0 ? `${ramp.color}55` : `${ramp.color}22`;
      ctx.lineWidth = ramp.width || 48;
      ctx.beginPath();
      ctx.moveTo(ramp.points[0].x, ramp.points[0].y);
      for (let i = 1; i < ramp.points.length; i++) {
        ctx.lineTo(ramp.points[i].x, ramp.points[i].y);
      }
      ctx.stroke();

      const e = ramp.entry;
      ctx.fillStyle = `${ramp.color}33`;
      ctx.strokeStyle = ramp.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e0f2fe';
      ctx.font = '800 12px Outfit, sans-serif';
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

  _drawCenterShield(ctx, cs) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = cs.flash > 0 ? '#ffffff' : '#34d399';
    ctx.lineWidth = cs.flash > 0 ? 10 : 7;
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

  _drawBalls(ctx, balls, layer, powerState = null) {
    const activePower = powerState?.activeId || null;

    for (let idx = 0; idx < balls.length; idx++) {
      const b = balls[idx];
      if (b.layer !== layer || b.capturedBy) continue;

      let coreColor = layer === 1 ? '#67e8f9' : '#e2e8f0';
      let edgeColor = layer === 1 ? '#0284c7' : '#475569';
      let glowColor = layer === 1 ? '#22d3ee' : '#94a3b8';
      let trailRgb = layer === 1 ? '34, 211, 238' : '125, 211, 252';

      if (activePower === 'fire') {
        coreColor = '#fde047';
        edgeColor = '#ea580c';
        glowColor = '#f97316';
        trailRgb = '249, 115, 22';
      } else if (activePower === 'magnet') {
        coreColor = '#7dd3fc';
        edgeColor = '#1d4ed8';
        glowColor = '#38bdf8';
        trailRgb = '56, 189, 248';
      } else if (activePower === 'lightning') {
        coreColor = '#fef08a';
        edgeColor = '#ca8a04';
        glowColor = '#fde047';
        trailRgb = '250, 204, 21';
      } else if (activePower === 'shield') {
        coreColor = '#a7f3d0';
        edgeColor = '#059669';
        glowColor = '#34d399';
        trailRgb = '52, 211, 153';
      } else if (activePower === 'rainbow_multiball') {
        const hue = Math.floor((this.time * 180 + b.id * 95) % 360);
        coreColor = `hsl(${hue}, 95%, 72%)`;
        edgeColor = `hsl(${(hue + 60) % 360}, 90%, 45%)`;
        glowColor = `hsl(${hue}, 100%, 65%)`;
      }

      for (let i = 0; i < b.trail.length; i++) {
        const pt = b.trail[i];
        if (pt.layer !== layer) continue;
        const alpha = ((i + 1) / b.trail.length) * (activePower ? 0.42 : 0.25);
        ctx.fillStyle =
          activePower === 'rainbow_multiball'
            ? `hsla(${Math.floor((this.time * 180 + b.id * 95 + i * 22) % 360)}, 95%, 65%, ${alpha})`
            : `rgba(${trailRgb}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, b.r * ((i + 1) / b.trail.length) * (activePower === 'fire' ? 0.95 : 0.8), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      const drawR = layer === 1 ? b.r * 1.15 : b.r;
      if (layer === 1) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.beginPath();
        ctx.arc(b.x + 8, b.y + 10, drawR * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      if (activePower === 'magnet') {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(b.x, b.y, drawR + 6 + Math.sin(this.time * 8) * 2, 0, Math.PI * 2);
        ctx.stroke();
      }

      const grad = ctx.createRadialGradient(
        b.x - drawR * 0.35,
        b.y - drawR * 0.35,
        drawR * 0.15,
        b.x,
        b.y,
        drawR
      );
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, coreColor);
      grad.addColorStop(1, edgeColor);

      ctx.fillStyle = grad;
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = activePower ? 18 : layer === 1 ? 14 : 6;
      ctx.beginPath();
      ctx.arc(b.x, b.y, drawR, 0, Math.PI * 2);
      ctx.fill();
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
