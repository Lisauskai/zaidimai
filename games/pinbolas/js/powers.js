// ==================== PENKIOS KAMUOLIUKO GALIOS IR JŲ EFEKTAI ====================

export const BALL_SKINS = Object.freeze({
  chrome: Object.freeze({
    id: 'chrome',
    name: 'Chromas',
    icon: '⚪',
    unlockPoints: 0,
    core: '#f1f5f9',
    mid: '#94a3b8',
    edge: '#1e293b',
    glow: '#cbd5e1',
    trailRgb: '148, 163, 184'
  }),
  gold: Object.freeze({
    id: 'gold',
    name: 'Auksas',
    icon: '🟡',
    unlockPoints: 60000,
    core: '#fef9c3',
    mid: '#facc15',
    edge: '#854d0e',
    glow: '#fbbf24',
    trailRgb: '250, 204, 21'
  }),
  crystal: Object.freeze({
    id: 'crystal',
    name: 'Kosminis Krištolas',
    icon: '💎',
    unlockPoints: 180000,
    core: '#e0f2fe',
    mid: '#38bdf8',
    edge: '#1e3a8a',
    glow: '#22d3ee',
    trailRgb: '56, 189, 248'
  }),
  neon_steel: Object.freeze({
    id: 'neon_steel',
    name: 'Neoninis Plienas',
    icon: '🟣',
    unlockPoints: 350000,
    core: '#f5d0fe',
    mid: '#c084fc',
    edge: '#3b0764',
    glow: '#e879f9',
    trailRgb: '232, 121, 249'
  })
});

export const BALL_SKIN_LIST = Object.freeze(Object.values(BALL_SKINS));

export function getBallSkin(id) {
  return BALL_SKINS[id] || BALL_SKINS.chrome;
}

export const BALL_POWERS = Object.freeze({
  fire: Object.freeze({
    id: 'fire',
    name: 'Ugnies Kamuoliukas',
    icon: '🔥',
    tier: 1,
    duration: 35,
    scoreMult: 2,
    color: '#f97316',
    glow: '#fde047',
    desc: '×2 taškai, 2× žala Stalo Bosui ir iškart numuša gretimą krintantį taikinį!'
  }),
  magnet: Object.freeze({
    id: 'magnet',
    name: 'Magnetinis Kamuoliukas',
    icon: '🧲',
    tier: 1,
    duration: 35,
    scoreMult: 1,
    color: '#38bdf8',
    glow: '#7dd3fc',
    desc: 'Traukia link aktyvių misijos rampų/taikinių ir atstumia nuo šoninių iškritimo angų!'
  }),
  lightning: Object.freeze({
    id: 'lightning',
    name: 'Žaibo Kamuoliukas',
    icon: '⚡',
    tier: 1,
    duration: 35,
    scoreMult: 1,
    color: '#fde047',
    glow: '#fef08a',
    desc: 'Atsimušus į bamperį, žaibas trenkia į 2 artimiausius bamperius + combo!'
  }),
  shield: Object.freeze({
    id: 'shield',
    name: 'Skydo Kamuoliukas',
    icon: '🛡️',
    tier: 1,
    duration: 30,
    scoreMult: 1,
    color: '#34d399',
    glow: '#6ee7b7',
    desc: 'Tarp apatinių mentelių 30 sek. įjungia apsauginį energijos barjerą!'
  }),
  rainbow_multiball: Object.freeze({
    id: 'rainbow_multiball',
    name: 'Vaivorykštės Super-Multiball',
    icon: '🌈',
    tier: 2,
    duration: 40,
    ballSaveDuration: 15,
    scoreMult: 3,
    color: '#e879f9',
    glow: '#ffffff',
    desc: '3 spalvoti kamuoliukai vienu metu, ×3 taškai ir 15 sek. automatinis Ball Save!'
  })
});

export const TIER1_POWER_IDS = Object.freeze(['fire', 'magnet', 'lightning', 'shield']);

export class PowerManager {
  constructor() {
    this.activeId = null;
    this.timeLeft = 0;
    this.ballSaveLeft = 0;
    this.lightningBolts = [];
  }

  activate(powerId, physics = null) {
    const def = BALL_POWERS[powerId];
    if (!def) return null;

    if (physics?.setCenterShield) {
      physics.setCenterShield(false);
    }

    this.activeId = def.id;
    this.timeLeft = def.duration;
    this.ballSaveLeft = def.ballSaveDuration || 0;

    if (def.id === 'shield' && physics?.setCenterShield) {
      physics.setCenterShield(true);
    } else if (def.id === 'rainbow_multiball' && physics?.spawnMultiball) {
      const activeCount = physics.getActiveBallCount
        ? physics.getActiveBallCount()
        : physics.balls.filter((b) => !b._lockedConsumed).length;
      const maxBalls = physics.maxActiveBalls ?? 3;
      const needed = Math.max(0, maxBalls - activeCount);
      if (needed > 0) {
        physics.spawnMultiball(needed, { x: physics.playCenterX ?? 372, y: 460, layer: 0 });
      }
    }

    return def;
  }

  clear(physics = null) {
    this.activeId = null;
    this.timeLeft = 0;
    this.ballSaveLeft = 0;
    if (physics?.setCenterShield) {
      physics.setCenterShield(false);
    }
  }

  getActivePower() {
    return this.activeId ? BALL_POWERS[this.activeId] || null : null;
  }

  getScoreMultiplier() {
    return this.getActivePower()?.scoreMult || 1;
  }

  isBallSaveActive() {
    return this.activeId === 'rainbow_multiball' && this.ballSaveLeft > 0;
  }

  getRenderState() {
    return {
      activeId: this.activeId,
      timeLeft: this.timeLeft,
      ballSaveLeft: this.ballSaveLeft,
      lightningBolts: this.lightningBolts
    };
  }

  update(dt, physics = null, missionHighlights = []) {
    for (let i = this.lightningBolts.length - 1; i >= 0; i--) {
      this.lightningBolts[i].life -= dt;
      if (this.lightningBolts[i].life <= 0) {
        this.lightningBolts.splice(i, 1);
      }
    }

    if (!this.activeId) return null;

    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (this.ballSaveLeft > 0) {
      this.ballSaveLeft = Math.max(0, this.ballSaveLeft - dt);
    }

    if (this.activeId === 'magnet' && physics) {
      for (const ball of physics.balls) {
        if (ball.capturedBy || ball.layer !== 0 || physics.isBallInPlungerLane(ball)) continue;

        // Trauka link aktyvių misijos taikinių / rampų
        if (Array.isArray(missionHighlights) && missionHighlights.length > 0) {
          let best = null;
          let bestDist = 260;
          for (const h of missionHighlights) {
            const d = Math.hypot(h.x - ball.x, h.y - ball.y);
            if (d > 14 && d < bestDist) {
              bestDist = d;
              best = h;
            }
          }
          if (best) {
            const ux = (best.x - ball.x) / bestDist;
            const uy = (best.y - ball.y) / bestDist;
            ball.vx += ux * 230 * dt;
            ball.vy += uy * 230 * dt;
          }
        }

        // Atstūmimas nuo šoninių iškritimo kampų (outlanes)
        if (ball.y > 1650 && ball.x < 125) {
          ball.vx += 360 * dt;
        } else if (ball.y > 1650 && ball.x > 615) {
          ball.vx -= 360 * dt;
        }
      }
    }

    if (this.timeLeft <= 0) {
      this.clear(physics);
      return { expired: true };
    }

    return null;
  }

  handleEvent(ev, physics = null) {
    const out = { bonusScore: 0, popups: [], extraEvents: [] };
    if (!ev || !this.activeId || !physics) return out;

    if (this.activeId === 'fire') {
      if (ev.type === 'boss_hit' && physics.boss && physics.boss.vulnerable && physics.boss.hp > 0) {
        physics.boss.hp -= 1;
        out.popups.push({
          x: physics.boss.x,
          y: physics.boss.y - 28,
          text: '🔥 2× ŽALA!',
          color: '#f97316'
        });
        if (physics.boss.hp === 0) {
          physics.boss.vulnerable = false;
          out.extraEvents.push({
            type: 'boss_defeated',
            id: physics.boss.id,
            name: physics.boss.name,
            score: physics.boss.defeatBonus,
            x: physics.boss.x,
            y: physics.boss.y
          });
        }
      } else if (ev.type === 'drop_target') {
        let nearest = null;
        let minDist = 140;
        for (const t of physics.dropTargets) {
          if (t.down || t.id === ev.id) continue;
          const mx = (t.x1 + t.x2) * 0.5;
          const my = (t.y1 + t.y2) * 0.5;
          const d = Math.hypot(mx - ev.x, my - ev.y);
          if (d < minDist) {
            minDist = d;
            nearest = t;
          }
        }
        if (nearest) {
          nearest.down = true;
          nearest.flash = 1;
          const mx = (nearest.x1 + nearest.x2) * 0.5;
          const my = (nearest.y1 + nearest.y2) * 0.5;
          out.bonusScore += nearest.score;
          out.popups.push({ x: mx, y: my - 12, text: '🔥 SPLASH!', color: '#f97316' });

          const group = physics.dropTargets.filter((t) => t.groupId === nearest.groupId);
          if (group.length > 0 && group.every((t) => t.down)) {
            for (const t of group) t.resetTimer = 1.6;
            out.extraEvents.push({
              type: 'drop_target_group',
              groupId: nearest.groupId,
              score: nearest.groupBonus,
              x: mx,
              y: my
            });
          }
        }
      }
    } else if (this.activeId === 'lightning' && ev.type === 'bumper') {
      const others = physics.bumpers
        .filter((b) => b.id !== ev.id)
        .map((b) => ({ b, dist: Math.hypot(b.x - ev.x, b.y - ev.y) }))
        .sort((a, b) => a.dist - b.dist)
        .slice(0, 2);

      for (const { b } of others) {
        b.flash = 1;
        this.lightningBolts.push({
          x1: ev.x,
          y1: ev.y,
          x2: b.x,
          y2: b.y,
          life: 0.38,
          maxLife: 0.38
        });
        out.bonusScore += b.score + 50;
        out.popups.push({
          x: b.x,
          y: b.y - 16,
          text: `⚡ +${b.score + 50}`,
          color: '#fde047'
        });
      }
    }

    return out;
  }
}
