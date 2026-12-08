// ==================== 3 UNIKALŪS SLAPTI KAMBARIAI (BONUS ARENOS) ====================
import { PinballPhysics, createFlipperGuideWall } from './physics.js?v=20261207m';

function createZeroGReactorDef() {
  const crystals = [];
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    crystals.push({
      id: `zg_c_${i}`,
      x: 400 + Math.cos(ang) * 175,
      y: 500 + Math.sin(ang) * 175,
      orbitCenter: { x: 400, y: 500 },
      orbitRadius: 175,
      orbitAngle: ang,
      orbitSpeed: 1.35,
      radius: 20,
      score: 350,
      mult: 1,
      color: '#fbbf24'
    });
  }

  return {
    id: 'zero_g_reactor',
    name: 'Nulinės Gravitacijos Reaktorius',
    subtitle: '25 sek. be gravitacijos! Valdyk magnetinius impulsus mentelėmis ir rink kristalus!',
    ruleText: '⚡ ZERO-G REAKTORIUS – Spaudinėk menteles magnetiniams smūgiams!',
    duration: 25,
    gravity: 0,
    noDrain: true,
    ballCount: 1,
    useMagneticPulses: true,
    theme: {
      primary: '#38bdf8',
      secondary: '#fbbf24',
      accent: '#22c55e',
      bgTop: '#061938',
      bgMid: '#07132c',
      bgBot: '#040a1a'
    },
    geometry: {
      width: 800,
      height: 1000,
      noDrain: true,
      plunger: null,
      walls: [
        // Aštuoniakampė uždara kamera (jokių aštrių kampų)
        { x1: 120, y1: 24, x2: 680, y2: 24, restitution: 0.9, color: '#38bdf8' },
        { x1: 680, y1: 24, x2: 776, y2: 120, restitution: 0.9, color: '#38bdf8' },
        { x1: 776, y1: 120, x2: 776, y2: 880, restitution: 0.9, color: '#38bdf8' },
        { x1: 776, y1: 880, x2: 680, y2: 976, restitution: 0.9, color: '#38bdf8' },
        { x1: 680, y1: 976, x2: 120, y2: 976, restitution: 0.9, color: '#38bdf8' },
        { x1: 120, y1: 976, x2: 24, y2: 880, restitution: 0.9, color: '#38bdf8' },
        { x1: 24, y1: 880, x2: 24, y2: 120, restitution: 0.9, color: '#38bdf8' },
        { x1: 24, y1: 120, x2: 120, y2: 24, restitution: 0.9, color: '#38bdf8' }
      ],
      bumpers: [
        { id: 'zgb_tl', x: 150, y: 160, radius: 32, impulse: 640, score: 200, color: '#22d3ee', label: '200' },
        { id: 'zgb_tr', x: 650, y: 160, radius: 32, impulse: 640, score: 200, color: '#22d3ee', label: '200' },
        { id: 'zgb_bl', x: 150, y: 840, radius: 32, impulse: 640, score: 200, color: '#22d3ee', label: '200' },
        { id: 'zgb_br', x: 650, y: 840, radius: 32, impulse: 640, score: 200, color: '#22d3ee', label: '200' }
      ],
      flippers: [],
      crystals
    }
  };
}

function createGearVaultDef() {
  const dropTargets = [];
  // 4 kairėje, 4 viršuje, 4 dešinėje = 12 auksinių skrynios taikinių
  for (let i = 0; i < 4; i++) {
    dropTargets.push({
      id: `gv_l_${i}`,
      groupId: 'vault_l',
      x1: 66,
      y1: 230 + i * 70,
      x2: 88,
      y2: 280 + i * 70,
      score: 300,
      groupBonus: 1200,
      color: '#fbbf24'
    });
    dropTargets.push({
      id: `gv_r_${i}`,
      groupId: 'vault_r',
      x1: 712,
      y1: 230 + i * 70,
      x2: 734,
      y2: 280 + i * 70,
      score: 300,
      groupBonus: 1200,
      color: '#fbbf24'
    });
    dropTargets.push({
      id: `gv_t_${i}`,
      groupId: 'vault_t',
      x1: 210 + i * 100,
      y1: 115,
      x2: 270 + i * 100,
      y2: 115,
      score: 350,
      groupBonus: 1500,
      color: '#fde047'
    });
  }

  const vaultFlippers = [
    { id: 'gv_fl', side: 'left', floor: 1, x: 252, y: 910, length: 120, baseRadius: 14, tipRadius: 8, restAngle: 0.42, activeAngle: -0.58, upSpeed: 26, downSpeed: 18, restitution: 0.82, color: '#fbbf24' },
    { id: 'gv_fr', side: 'right', floor: 1, x: 548, y: 910, length: 120, baseRadius: 14, tipRadius: 8, restAngle: Math.PI - 0.42, activeAngle: Math.PI + 0.58, upSpeed: 26, downSpeed: 18, restitution: 0.82, color: '#fbbf24' }
  ];

  return {
    id: 'gear_vault',
    name: 'Slaptasis Krumpliaračių Seifas',
    subtitle: '30 sek. su 2 kamuoliukais vienu metu! Numušk 12 auksinių skrynios taikinių!',
    ruleText: '⚙️ KRUMPLIARAČIŲ SEIFAS – 2 kamuoliukai! Numušk visus 12 taikinių!',
    duration: 30,
    gravity: 820,
    noDrain: true,
    ballCount: 2,
    useMagneticPulses: false,
    theme: {
      primary: '#f59e0b',
      secondary: '#fde047',
      accent: '#38bdf8',
      bgTop: '#241509',
      bgMid: '#180f0a',
      bgBot: '#0c080a'
    },
    geometry: {
      width: 800,
      height: 1050,
      noDrain: true,
      plunger: null,
      walls: [
        { x1: 24, y1: 100, x2: 110, y2: 24, restitution: 0.6, color: '#f59e0b' },
        { x1: 110, y1: 24, x2: 690, y2: 24, restitution: 0.6, color: '#f59e0b' },
        { x1: 690, y1: 24, x2: 776, y2: 100, restitution: 0.6, color: '#f59e0b' },
        { x1: 776, y1: 100, x2: 776, y2: 1010, restitution: 0.6, color: '#f59e0b' },
        { x1: 24, y1: 100, x2: 24, y2: 1010, restitution: 0.6, color: '#f59e0b' },
        // Kreiptuvai į 2 menteles (tiksli liestinė)
        createFlipperGuideWall(vaultFlippers[0], 24, { restitution: 0.45, color: '#fbbf24' }),
        createFlipperGuideWall(vaultFlippers[1], 776, { restitution: 0.45, color: '#fbbf24' }),
        // Uždara dugno atšokimo juosta (be kamuoliuko praradimo!)
        { x1: 24, y1: 995, x2: 400, y2: 1020, restitution: 0.95, color: '#fde047' },
        { x1: 400, y1: 1020, x2: 776, y2: 995, restitution: 0.95, color: '#fde047' }
      ],
      flippers: vaultFlippers,
      bumpers: [
        { id: 'gvb_l', x: 235, y: 420, radius: 28, impulse: 740, score: 180, color: '#f59e0b', label: '180' },
        { id: 'gvb_r', x: 565, y: 420, radius: 28, impulse: 740, score: 180, color: '#f59e0b', label: '180' }
      ],
      gears: [
        { id: 'gvg_c', x: 400, y: 495, radius: 46, teeth: 10, toothHeight: 8, omega: -2.1, color: '#fde047' }
      ],
      dropTargets
    }
  };
}

function createCoralCaveDef() {
  const pearls = [];
  const positions = [
    [220, 260, 1], [400, 200, 1], [580, 260, -1],
    [165, 450, 1], [320, 405, -1], [480, 405, 1], [635, 450, -1],
    [235, 650, 1], [400, 695, -1], [565, 650, 1]
  ];
  positions.forEach(([x, y, dir], idx) => {
    pearls.push({
      id: `cc_p_${idx}`,
      x,
      y,
      orbitCenter: { x, y },
      orbitRadius: 22,
      orbitAngle: idx * 0.7,
      orbitSpeed: 1.5 * dir,
      radius: 19,
      score: 260,
      mult: 5,
      color: '#67e8f9'
    });
  });

  const coralFlippers = [
    { id: 'cc_bl', side: 'left', floor: 1, x: 245, y: 905, length: 118, baseRadius: 13, tipRadius: 8, restAngle: 0.4, activeAngle: -0.56, upSpeed: 26, downSpeed: 18, restitution: 0.82, color: '#2dd4bf' },
    { id: 'cc_br', side: 'right', floor: 1, x: 555, y: 905, length: 118, baseRadius: 13, tipRadius: 8, restAngle: Math.PI - 0.4, activeAngle: Math.PI + 0.56, upSpeed: 26, downSpeed: 18, restitution: 0.82, color: '#2dd4bf' }
  ];

  return {
    id: 'coral_cave',
    name: 'Povandeninis Koralų Urvas',
    subtitle: 'Lėtesnis povandeninis pasipriešinimas ir plaukiojantys perlai už ×5 taškus!',
    ruleText: '🐚 KORALŲ URVAS – Surink plaukiojančius ×5 perlus!',
    duration: 28,
    gravity: 340,
    fluidDrag: 0.55,
    noDrain: true,
    ballCount: 1,
    useMagneticPulses: false,
    theme: {
      primary: '#2dd4bf',
      secondary: '#38bdf8',
      accent: '#f472b6',
      bgTop: '#042f2e',
      bgMid: '#072a3d',
      bgBot: '#041424'
    },
    geometry: {
      width: 800,
      height: 1050,
      noDrain: true,
      fluidDrag: 0.55,
      plunger: null,
      walls: [
        { x1: 24, y1: 110, x2: 120, y2: 24, restitution: 0.72, color: '#2dd4bf' },
        { x1: 120, y1: 24, x2: 680, y2: 24, restitution: 0.72, color: '#2dd4bf' },
        { x1: 680, y1: 24, x2: 776, y2: 110, restitution: 0.72, color: '#2dd4bf' },
        { x1: 776, y1: 110, x2: 776, y2: 990, restitution: 0.72, color: '#2dd4bf' },
        { x1: 24, y1: 110, x2: 24, y2: 990, restitution: 0.72, color: '#2dd4bf' },
        createFlipperGuideWall(coralFlippers[0], 24, { restitution: 0.45, color: '#38bdf8' }),
        createFlipperGuideWall(coralFlippers[1], 776, { restitution: 0.45, color: '#38bdf8' }),
        // Uždara koralinio dugno atšokimo juosta
        { x1: 24, y1: 990, x2: 400, y2: 1020, restitution: 0.94, color: '#67e8f9' },
        { x1: 400, y1: 1020, x2: 776, y2: 990, restitution: 0.94, color: '#67e8f9' }
      ],
      flippers: coralFlippers,
      bumpers: [
        { id: 'ccb_1', x: 255, y: 525, radius: 26, impulse: 560, score: 200, color: '#f472b6', label: '×5' },
        { id: 'ccb_2', x: 545, y: 525, radius: 26, impulse: 560, score: 200, color: '#f472b6', label: '×5' },
        { id: 'ccb_3', x: 400, y: 315, radius: 25, impulse: 560, score: 200, color: '#2dd4bf', label: '×5' },
        { id: 'ccb_4', x: 400, y: 565, radius: 25, impulse: 560, score: 200, color: '#38bdf8', label: '×5' }
      ],
      crystals: pearls
    }
  };
}

export const SECRET_ROOMS = {
  zero_g_reactor: createZeroGReactorDef,
  gear_vault: createGearVaultDef,
  coral_cave: createCoralCaveDef,
  quantum_maze: createCoralCaveDef
};

export class SecretRoomManager {
  constructor() {
    this.active = false;
    this.roomId = null;
    this.roomDef = null;
    this.physics = null;
    this.timeLeft = 0;
    this.roomScore = 0;
    this.flashAlpha = 0;
    this.gravityFlipTimer = 0;
    this.gravityDir = -1;
    this.returnSinkholeId = null;
    this.introTimer = 0;
    this.clearedTargetIds = new Set();
    this.totalTargets = 0;
    this.clearedAllBonus = 10000;
  }

  _spawnRoomBall(offsetX = 0, dir = 1) {
    if (!this.physics || !this.roomDef) return null;
    const roomW = this.roomDef.geometry?.width || 800;
    const roomH = this.roomDef.geometry?.height || 1000;
    const x = roomW * 0.5 + offsetX;
    const y = roomH * 0.52;
    return this.physics.spawnBall(x, y, {
      vx: dir * 320,
      vy: -340,
      layer: 0
    });
  }

  enter(roomId, returnSinkholeId = null) {
    const factory = SECRET_ROOMS[roomId] || SECRET_ROOMS.zero_g_reactor;
    this.roomDef = factory();
    this.roomId = this.roomDef.id;
    this.returnSinkholeId = returnSinkholeId;
    this.physics = new PinballPhysics(this.roomDef);
    this.physics.balls = [];
    this.active = true;
    this.timeLeft = this.roomDef.duration;
    this.roomScore = 0;
    this.flashAlpha = 1.0;
    this.introTimer = 1.2;
    this.gravityFlipTimer = this.roomDef.gravityFlipInterval || 0;
    this.gravityDir = -1;
    this.clearedTargetIds.clear();
    this.totalTargets =
      this.physics.dropTargets.length > 0
        ? this.physics.dropTargets.length
        : this.physics.crystals.length;

    const count = this.roomDef.ballCount || 1;
    for (let i = 0; i < count; i++) {
      const offsetX = count > 1 ? (i === 0 ? -45 : 45) : 0;
      const dir = i % 2 === 0 ? 1 : -1;
      this._spawnRoomBall(offsetX, dir);
    }
    return this.roomDef;
  }

  handleFlipperPress(side) {
    if (!this.active || !this.physics || !this.roomDef?.useMagneticPulses) return;
    this.physics.triggerMagneticPulse(side);
  }

  step(dt, leftPressed, rightPressed) {
    if (!this.active || !this.physics) return null;

    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.2);
    }
    if (this.introTimer > 0) {
      this.introTimer = Math.max(0, this.introTimer - dt);
    }

    this.timeLeft = Math.max(0, this.timeLeft - dt);

    if (this.roomDef.gravityFlipInterval > 0) {
      this.gravityFlipTimer -= dt;
      if (this.gravityFlipTimer <= 0) {
        this.gravityFlipTimer = this.roomDef.gravityFlipInterval;
        this.gravityDir *= -1;
        this.physics.setGravity(0, this.gravityDir * 480);
      }
    }

    // Saugiklis 1: kambaryje visada turi būti bent 1 aktyvus kamuoliukas
    if (this.physics.balls.length === 0) {
      this._spawnRoomBall(0, 1);
    }

    // Saugiklis 2: 0G kambaryje neleidžiame kamuoliukui sulėtėti žemiau 260 px/s
    if ((this.roomDef.gravity ?? 0) === 0) {
      const roomW = this.roomDef.geometry?.width || 800;
      const roomH = this.roomDef.geometry?.height || 1000;
      const uncollected = this.physics.crystals.filter((c) => !c.collected);
      for (const ball of this.physics.balls) {
        const spd = Math.hypot(ball.vx, ball.vy);
        if (spd < 260) {
          let tx = roomW * 0.5;
          let ty = roomH * 0.5;
          if (uncollected.length > 0) {
            let bestDist = Infinity;
            for (const c of uncollected) {
              const d = Math.hypot(c.x - ball.x, c.y - ball.y);
              if (d < bestDist) {
                bestDist = d;
                tx = c.x;
                ty = c.y;
              }
            }
          }
          const dx = tx - ball.x;
          const dy = ty - ball.y;
          const len = Math.hypot(dx, dy) || 1;
          const targetSpd = 340;
          ball.vx = (dx / len) * targetSpd;
          ball.vy = (dy / len) * targetSpd;
        }
      }
    }

    this.physics.setFlippers(leftPressed, rightPressed);
    const events = this.physics.step(dt);

    let waveCleared = false;
    for (const ev of events) {
      if (ev.type === 'crystal') {
        this.roomScore += (ev.score || 250) * (ev.mult || 1);
        if (ev.id) this.clearedTargetIds.add(ev.id);
      } else if (ev.type === 'crystals_wave_clear') {
        this.roomScore += ev.score || 1500;
        waveCleared = true;
      } else if (ev.type === 'drop_target') {
        this.roomScore += ev.score || 150;
        if (ev.id) this.clearedTargetIds.add(ev.id);
      } else if (ev.type === 'drop_target_group' || ev.type === 'bumper' || ev.type === 'gear_hit') {
        this.roomScore += ev.score || 150;
      }
    }

    const clearedAll =
      waveCleared ||
      (this.totalTargets > 0 && this.clearedTargetIds.size >= this.totalTargets);

    if (clearedAll) {
      this.roomScore += this.clearedAllBonus;
    }

    if (this.timeLeft <= 0 || clearedAll) {
      const summary = {
        finished: true,
        clearedAll,
        roomId: this.roomId,
        roomName: this.roomDef.name,
        roomScore: this.roomScore,
        returnSinkholeId: this.returnSinkholeId,
        events
      };
      this.active = false;
      this.flashAlpha = 1.0;
      return summary;
    }

    return {
      finished: false,
      events,
      roomScore: this.roomScore,
      timeLeft: this.timeLeft,
      gravityDir: this.gravityDir
    };
  }
}
