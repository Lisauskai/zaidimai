// ==================== MISIJŲ GRANDINĖS IR WIZARD MODE VARIKLIS ====================

export const BASE_MULTIPLIER_MIN = 1;
export const BASE_MULTIPLIER_MAX = 5;
export const MAX_EFFECTIVE_MULTIPLIER = 10;
export const BOSS_VICTORY_BONUS = 25000;

export function clampBaseMultiplier(value) {
  const n = Math.floor(Number(value) || BASE_MULTIPLIER_MIN);
  return Math.max(BASE_MULTIPLIER_MIN, Math.min(BASE_MULTIPLIER_MAX, n));
}

export function computeEffectiveMultiplier(baseMultiplier, wizardActive = false, powerMultiplier = 1) {
  const base = clampBaseMultiplier(baseMultiplier);
  const bonusMult = Math.max(1, wizardActive ? 3 : 1, Math.floor(Number(powerMultiplier) || 1));
  return Math.min(MAX_EFFECTIVE_MULTIPLIER, base * bonusMult);
}

export class MultiplierState {
  constructor() {
    this.base = BASE_MULTIPLIER_MIN;
  }

  increment(by = 1) {
    this.base = clampBaseMultiplier(this.base + (Number(by) || 1));
    return this.base;
  }

  resetOnBallLoss() {
    this.base = BASE_MULTIPLIER_MIN;
    return this.base;
  }

  getEffective(wizardActive = false, powerMultiplier = 1) {
    return computeEffectiveMultiplier(this.base, wizardActive, powerMultiplier);
  }
}

export class MissionManager {
  constructor(tableDef) {
    this.tableDef = tableDef;
    this.missions = (tableDef?.missions || []).map((m) => {
      const copy = { ...m };
      if (copy.type === 'ramps') {
        copy.goal = Math.min(2, Math.max(1, Number(copy.goal) || 2));
      }
      return copy;
    });
    this.currentIndex = 0;
    this.progress = 0;
    this.completedCount = 0;
    this.loop = 1;
    this._chargeSubHits = 0;

    this.wizardMode = {
      active: false,
      timeLeft: 0,
      duration: 30,
      multiplier: 3,
      cyclesCompleted: 0
    };
  }

  get tableLoop() {
    return this.loop;
  }

  getCurrentMission() {
    if (this.wizardMode.active) return null;
    return this.missions[this.currentIndex] || null;
  }

  isSecretPortalUnlocked() {
    const m = this.getCurrentMission();
    return Boolean(m && m.type === 'secret_portal');
  }

  isBossVulnerable() {
    const m = this.getCurrentMission();
    return Boolean(m && m.type === 'boss');
  }

  getSecretPortalHint(physics = null) {
    const shLabel = physics?.sinkholes?.find((s) => s.mode === 'secret_portal')?.label;
    if (shLabel) return shLabel;
    const id = this.tableDef?.id;
    if (id === 'volcano') return 'KORALŲ URVAS';
    if (id === 'workshop') return 'SEIFO LIUKAS';
    if (id === 'station') return '0G PORTALAS';
    const shFromDef = this.tableDef?.geometry?.sinkholes?.find((s) => s.mode === 'secret_portal')?.label;
    return shFromDef || 'SLAPTAS PORTALAS';
  }

  syncPhysicsFlags(physics) {
    if (!physics) return;
    physics.setSecretPortalUnlocked(this.isSecretPortalUnlocked());
    physics.setBossVulnerable(this.isBossVulnerable());
  }

  _advanceMission(physics, completedMission) {
    this.completedCount += 1;
    this.currentIndex += 1;
    this.progress = 0;
    this._chargeSubHits = 0;
    this.syncPhysicsFlags(physics);
    return {
      missionCompleted: true,
      completedMission,
      nextMission: this.getCurrentMission(),
      bonus: Number(completedMission.bonus) || 0,
      wizardStarted: false
    };
  }

  _startWizardMode(physics, completedMission) {
    this.completedCount += 1;
    this.loop += 1;
    this.wizardMode.active = true;
    this.wizardMode.timeLeft = this.wizardMode.duration;
    this.progress = 0;
    this._chargeSubHits = 0;
    this.syncPhysicsFlags(physics);

    if (physics) {
      const activeCount = physics.getActiveBallCount
        ? physics.getActiveBallCount()
        : physics.balls.filter((b) => !b._lockedConsumed).length;
      const maxBalls = physics.maxActiveBalls ?? 3;
      const needed = Math.max(0, maxBalls - activeCount);
      if (needed > 0) {
        const origin = physics.boss
          ? {
              x: physics.boss.x,
              y: physics.boss.y + (physics.boss.type === 'volcano' ? 52 : 68),
              layer: 0
            }
          : { x: physics.playCenterX ?? 372, y: 460, layer: 0 };
        physics.spawnMultiball(needed, origin, { force: true });
      }
    }

    return {
      missionCompleted: true,
      tableDefeated: true,
      bossName: physics?.boss?.name || completedMission?.title || 'Stalo Bosas',
      newLoop: this.loop,
      completedMission,
      nextMission: null,
      bonus: 0,
      victoryBonus: BOSS_VICTORY_BONUS,
      wizardStarted: true
    };
  }

  handleEvent(ev, physics) {
    if (!ev || this.wizardMode.active) return null;
    const m = this.getCurrentMission();
    if (!m) return null;

    if (m.type === 'charge') {
      if (
        ev.type === 'drop_target' ||
        ev.type === 'moving_target' ||
        ev.type === 'captive_bell' ||
        (ev.type === 'rollover' && ev.newlyLit)
      ) {
        this.progress += 1;
        if (this.progress >= m.goal) {
          return this._advanceMission(physics, m);
        }
        return { progressChanged: true };
      }
      if (ev.type === 'spinner_rev' || ev.type === 'bumper') {
        this._chargeSubHits += 1;
        if (this._chargeSubHits >= 3) {
          this._chargeSubHits = 0;
          this.progress += 1;
          if (this.progress >= m.goal) {
            return this._advanceMission(physics, m);
          }
          return { progressChanged: true };
        }
      }
    } else if (m.type === 'ramps') {
      if (ev.type === 'ramp_exit') {
        this.progress += 1;
        if (this.progress >= m.goal) {
          return this._advanceMission(physics, m);
        }
        return { progressChanged: true };
      }
    } else if (m.type === 'secret_portal') {
      if (
        ev.type === 'secret_portal_enter' ||
        (ev.type === 'secret_room_completed' &&
          (!ev.roomId || !this.tableDef?.secretRoom || ev.roomId === this.tableDef.secretRoom))
      ) {
        this.progress = m.goal;
        return this._advanceMission(physics, m);
      }
    } else if (m.type === 'boss') {
      if (ev.type === 'boss_hit') {
        const boss = physics?.boss;
        this.progress = boss ? boss.maxHp - boss.hp : this.progress + 1;
        return { progressChanged: true };
      }
      if (ev.type === 'boss_defeated') {
        this.progress = m.goal;
        return this._startWizardMode(physics, m);
      }
    }

    return null;
  }

  update(dt, physics) {
    if (!this.wizardMode.active) return null;
    this.wizardMode.timeLeft = Math.max(0, this.wizardMode.timeLeft - dt);
    if (this.wizardMode.timeLeft <= 0) {
      this.wizardMode.active = false;
      this.wizardMode.cyclesCompleted += 1;
      this.currentIndex = 0;
      this.progress = 0;
      this._chargeSubHits = 0;
      if (physics) {
        physics.resetBoss();
        this.syncPhysicsFlags(physics);
      }
      return { wizardEnded: true };
    }
    return null;
  }

  /**
   * Grąžina aktyvių taikinių koordinates ant stalo, kad rendereris pieštų pulsuojančią rodyklę.
   */
  getHighlightedTargets(physics) {
    if (!physics) return [];

    if (this.wizardMode.active) {
      const list = [];
      for (const r of physics.ramps) {
        list.push({ x: r.entry.x, y: r.entry.y, color: '#fde047', label: '×3' });
      }
      if (physics.boss) {
        list.push({ x: physics.boss.x, y: physics.boss.y, color: '#fde047', label: '×3' });
      }
      return list;
    }

    const m = this.getCurrentMission();
    if (!m) return [];

    if (m.type === 'charge') {
      const upright = physics.dropTargets
        .filter((t) => !t.down)
        .slice(0, 3)
        .map((t) => ({
          x: (t.x1 + t.x2) * 0.5,
          y: (t.y1 + t.y2) * 0.5,
          color: '#fbbf24',
          label: 'TAIKINYS'
        }));
      if (upright.length > 0) return upright;
      if (physics.movingTargets?.length > 0) {
        return physics.movingTargets.map((mt) => ({
          x: mt.currX,
          y: mt.currY,
          color: '#fbbf24',
          label: mt.label || 'LOBIS'
        }));
      }
      if (physics.rollovers?.some((r) => !r.lit)) {
        return physics.rollovers
          .filter((r) => !r.lit)
          .slice(0, 3)
          .map((r) => ({ x: r.x, y: r.y, color: '#34d399', label: r.label }));
      }
      if (physics.spinners?.length > 0) {
        return physics.spinners.map((sp) => ({
          x: sp.x,
          y: sp.y,
          color: sp.color || '#22d3ee',
          label: 'SUKTUKAS'
        }));
      }
      return (physics.bumpers || []).slice(0, 3).map((b) => ({
        x: b.x,
        y: b.y,
        color: b.color || '#fbbf24',
        label: b.label || 'JET'
      }));
    }

    if (m.type === 'ramps') {
      return physics.ramps.map((r) => ({
        x: r.entry.x,
        y: r.entry.y,
        color: '#22d3ee',
        label: 'RAMPA'
      }));
    }

    if (m.type === 'secret_portal') {
      return physics.sinkholes
        .filter((s) => s.mode === 'secret_portal')
        .map((s) => ({ x: s.x, y: s.y, color: '#22c55e', label: 'PORTALAS' }));
    }

    if (m.type === 'boss' && physics.boss) {
      return [
        {
          x: physics.boss.x,
          y: physics.boss.y,
          color: '#f43f5e',
          label: 'BOSAS'
        }
      ];
    }

    return [];
  }

  getDMDState() {
    if (this.wizardMode.active) {
      return {
        kicker: `🏆 R${this.loop} • 🔥 WIZARD MODE`,
        title: `×3 TAŠKAI! LIKUSIS LAIKAS: ${Math.ceil(this.wizardMode.timeLeft)}s`,
        progressText: `×3 • ${Math.ceil(this.wizardMode.timeLeft)}s`,
        isWizard: true,
        loop: this.loop,
        color: '#fde047'
      };
    }

    const m = this.getCurrentMission();
    if (!m) {
      return {
        kicker: this.loop > 1 ? `🏆 R${this.loop} • MISIJOS` : 'MISIJOS',
        title: 'Visos misijos įvykdytos!',
        progressText: '★',
        isWizard: false,
        loop: this.loop,
        color: '#38bdf8'
      };
    }

    const titleText =
      m.type === 'secret_portal'
        ? `🗝️ ${this.getSecretPortalHint()} ATVIRAS! Šauk į žalią portalą!`
        : `${m.title} — ${m.desc}`;

    const kicker =
      this.loop > 1
        ? `🏆 R${this.loop} • MISIJA ${m.step}/${this.missions.length}`
        : `MISIJA ${m.step} / ${this.missions.length}`;

    return {
      kicker,
      title: titleText,
      progressText: `${Math.min(this.progress, m.goal)} / ${m.goal}`,
      isWizard: false,
      loop: this.loop,
      color: m.type === 'secret_portal' ? '#22c55e' : m.type === 'boss' ? '#f43f5e' : '#38bdf8'
    };
  }
}
