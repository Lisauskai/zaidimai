// ==================== ANTIGRAVITACIJOS PINBOLAS – CANVAS RENDERER ====================
import { FLOORS } from './camera.js?v=20261122b';

export class PinballRenderer {
  constructor() {
    this.popups = [];
    this.stars = Array.from({ length: 65 }, (_, i) => ({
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
      life: 0.9,
      maxLife: 0.9
    });
  }

  updateEffects(dt) {
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.life -= dt;
      p.y -= 42 * dt;
      if (p.life <= 0) {
        this.popups.splice(i, 1);
      }
    }
  }

  render(ctx, physics, camera, viewW, viewH) {
    ctx.save();
    ctx.clearRect(0, 0, viewW, viewH);

    // Pagrindinis tamsus fonas
    const bgGrad = ctx.createLinearGradient(0, 0, 0, viewH);
    bgGrad.addColorStop(0, '#070d22');
    bgGrad.addColorStop(1, '#040814');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    camera.applyTransform(ctx);

    this._drawTableBackdrop(ctx, physics);
    this._drawGravityZones(ctx, physics.gravityZones);
    this._drawMagnets(ctx, physics.magnets);
    this._drawRollovers(ctx, physics.rollovers);
    this._drawSinkholes(ctx, physics.sinkholes);
    this._drawPlunger(ctx, physics.plunger);
    this._drawWalls(ctx, physics.walls, 0);
    this._drawOneWayGates(ctx, physics.oneWayGates);
    this._drawDropTargets(ctx, physics.dropTargets);
    this._drawSlingshots(ctx, physics.slingshots);
    this._drawSpinners(ctx, physics.spinners);
    this._drawBumpers(ctx, physics.bumpers);
    this._drawFlippers(ctx, physics.flippers, physics.tilted);

    // 0 sluoksnio kamuoliukai (ant pagrindinio stalo)
    this._drawBalls(ctx, physics.balls, 0);

    // Dviaukštės stiklinės rampos (layer 1) virš pagrindinio stalo
    this._drawRamps(ctx, physics.ramps);
    this._drawWalls(ctx, physics.walls, 1);

    // 1 sluoksnio kamuoliukai (skriejantys stikline rampa)
    this._drawBalls(ctx, physics.balls, 1);

    this._drawPopups(ctx);

    ctx.restore();

    // TILT įspėjimo juosta ekrano viršuje
    if (physics.tilted) {
      ctx.save();
      ctx.fillStyle = 'rgba(220, 38, 38, 0.85)';
      ctx.fillRect(0, viewH * 0.42, viewW, 64);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 32px Fredoka, Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⚠️ TILT! MENTELĖS UŽBLOKUOTOS', viewW * 0.5, viewH * 0.42 + 32);
      ctx.restore();
    }

    // 3 aukštų mini-žemėlapis dešiniame krašte
    camera.drawMiniMap(ctx, physics.balls);

    ctx.restore();
  }

  _drawTableBackdrop(ctx, physics) {
    const w = physics.width;
    const h = physics.height;

    const tableGrad = ctx.createLinearGradient(0, 0, 0, h);
    tableGrad.addColorStop(0, '#0d1636');
    tableGrad.addColorStop(0.38, '#0b122c');
    tableGrad.addColorStop(0.72, '#0a1026');
    tableGrad.addColorStop(1, '#070b1a');
    ctx.fillStyle = tableGrad;
    ctx.fillRect(24, 24, w - 48, h - 24);

    // Tinklelio linijos
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.05)';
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

    // Kosminės žvaigždės
    for (const s of this.stars) {
      ctx.fillStyle = `rgba(186, 230, 253, ${s.alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Aukštų ribų ir pavadinimų žymės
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
      ctx.fillStyle = `${fl.color}38`;
      ctx.font = '800 18px Outfit, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(fl.name.toUpperCase(), 42, fl.yMin + 28);
      ctx.restore();
    }

    // Spyruoklės takelio fonas
    const p = physics.plunger;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
    ctx.fillRect(p.laneLeft, p.laneTop, p.laneRight - p.laneLeft, 2120 - p.laneTop);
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
        ctx.fillStyle = 'rgba(125, 211, 252, 0.65)';
        ctx.font = '700 14px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(gz.label, gz.x + gz.w * 0.5, gz.y + 24);
      }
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
      ctx.fillStyle = ro.lit ? ro.color : 'rgba(15, 23, 42, 0.8)';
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
      ctx.font = '800 15px Fredoka, Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ro.label || '★', ro.x, ro.y + 1);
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
      const grad = ctx.createRadialGradient(sh.x, sh.y, 4, sh.x, sh.y, sh.radius + 10);
      grad.addColorStop(0, '#020617');
      grad.addColorStop(0.65, sh.color);
      grad.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sh.x, sh.y, sh.radius + 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = sh.flash > 0 ? '#ffffff' : '#e9d5ff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(sh.x, sh.y, sh.radius, 0, Math.PI * 2);
      ctx.stroke();

      if (sh.label) {
        ctx.fillStyle = '#e9d5ff';
        ctx.font = '700 11px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(sh.label, sh.x, sh.y + sh.radius + 14);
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
        ctx.font = '800 13px Fredoka, Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.label, 0, 1);
      }
      ctx.restore();
    }
  }

  _drawPlunger(ctx, p) {
    ctx.save();
    const pistonY = p.restY + p.pull * p.maxPull;
    const baseBottom = 2120;

    // Spyruoklės ritės zigzagas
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

    // Stūmoklio galvutė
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

      // Ašies taškas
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

      // Pusiau permatomas stiklinis rampos takas
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = ramp.flash > 0 ? 'rgba(34, 211, 238, 0.34)' : 'rgba(34, 211, 238, 0.14)';
      ctx.lineWidth = ramp.width || 50;
      ctx.beginPath();
      ctx.moveTo(ramp.points[0].x, ramp.points[0].y);
      for (let i = 1; i < ramp.points.length; i++) {
        ctx.lineTo(ramp.points[i].x, ramp.points[i].y);
      }
      ctx.stroke();

      // Įvažiavimo rodyklė (layer 0 -> layer 1)
      const e = ramp.entry;
      ctx.fillStyle = 'rgba(34, 211, 238, 0.25)';
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#a5f3fc';
      ctx.font = '800 13px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('▲ RAMPA', e.x, e.y);

      // Išvažiavimo žymė
      ctx.fillStyle = 'rgba(52, 211, 153, 0.22)';
      ctx.strokeStyle = '#34d399';
      ctx.beginPath();
      ctx.arc(ramp.exit.x, ramp.exit.y, ramp.exit.radius * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  _drawBalls(ctx, balls, layer) {
    for (const b of balls) {
      if (b.layer !== layer || b.capturedBy) continue;

      // Pėdsakas
      for (let i = 0; i < b.trail.length; i++) {
        const pt = b.trail[i];
        if (pt.layer !== layer) continue;
        const alpha = ((i + 1) / b.trail.length) * 0.25;
        ctx.fillStyle = layer === 1 ? `rgba(34, 211, 238, ${alpha})` : `rgba(125, 211, 252, ${alpha})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, b.r * ((i + 1) / b.trail.length) * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      // Pakeltas rampa skriejantis kamuoliukas atrodo šiek tiek didesnis ir meta šešėlį
      const drawR = layer === 1 ? b.r * 1.15 : b.r;
      if (layer === 1) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.beginPath();
        ctx.arc(b.x + 8, b.y + 10, drawR * 0.9, 0, Math.PI * 2);
        ctx.fill();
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
      grad.addColorStop(0.35, layer === 1 ? '#67e8f9' : '#e2e8f0');
      grad.addColorStop(1, layer === 1 ? '#0284c7' : '#475569');

      ctx.fillStyle = grad;
      ctx.shadowColor = layer === 1 ? '#22d3ee' : '#94a3b8';
      ctx.shadowBlur = layer === 1 ? 14 : 6;
      ctx.beginPath();
      ctx.arc(b.x, b.y, drawR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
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
