// ==================== 3 UNIKALŪS SLAPTI KAMBARIAI (BONUS ARENOS) ====================
import { PinballPhysics, createFlipperGuideWall } from './physics.js?v=20261207h';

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

function createQuantumMazeDef() {
  const crystals = [];
  const positions = [
    [220, 260], [400, 220], [580, 260],
    [160, 460], [320, 420], [480, 420], [640, 460],
    [240, 680], [400, 720], [560, 680]
  ];
  positions.forEach(([x, y], idx) => {
    crystals.push({
      id: `qm_c_${idx}`,
      x,
      y,
      radius: 19,
      score: 250,
      mult: 5,
      color: '#22d3ee'
    });
  });

  const mazeFlippers = [
    // Apatinės mentelės
    { id: 'qm_bl', side: 'left', floor: 1, x: 245, y: 915, length: 115, baseRadius: 13, tipRadius: 8, restAngle: 0.4, activeAngle: -0.56, upSpeed: 26, downSpeed: 18, restitution: 0.8, color: '#22d3ee' },
    { id: 'qm_br', side: 'right', floor: 1, x: 555, y: 915, length: 115, baseRadius: 13, tipRadius: 8, restAngle: Math.PI - 0.4, activeAngle: Math.PI + 0.56, upSpeed: 26, downSpeed: 18, restitution: 0.8, color: '#22d3ee' },
    // Viršutinės apverstos mentelės (kai gravitacija traukia į viršų!)
    { id: 'qm_tl', side: 'left', floor: 3, x: 245, y: 135, length: 115, baseRadius: 13, tipRadius: 8, restAngle: -0.4, activeAngle: 0.56, upSpeed: 26, downSpeed: 18, restitution: 0.8, color: '#c084fc' },
    { id: 'qm_tr', side: 'right', floor: 3, x: 555, y: 135, length: 115, baseRadius: 13, tipRadius: 8, restAngle: Math.PI + 0.4, activeAngle: Math.PI - 0.56, upSpeed: 26, downSpeed: 18, restitution: 0.8, color: '#c084fc' }
  ];

  return {
    id: 'quantum_maze',
    name: 'Kvantinis Labirintas',
    subtitle: 'Apversta gravitacija keičiasi kas 6 sek.! ×5 taškų kvantiniai kristalai!',
    duration: 25,
    gravity: -480,
    noDrain: true,
    ballCount: 1,
    gravityFlipInterval: 6.0,
    useMagneticPulses: false,
    theme: {
      primary: '#c084fc',
      secondary: '#22d3ee',
      accent: '#f43f5e',
      bgTop: '#190838',
      bgMid: '#0d0929',
      bgBot: '#050618'
    },
    geometry: {
      width: 800,
      height: 1050,
      noDrain: true,
      plunger: null,
      walls: [
        { x1: 24, y1: 100, x2: 110, y2: 24, restitution: 0.7, color: '#c084fc' },
        { x1: 110, y1: 24, x2: 690, y2: 24, restitution: 0.7, color: '#c084fc' },
        { x1: 690, y1: 24, x2: 776, y2: 100, restitution: 0.7, color: '#c084fc' },
        { x1: 776, y1: 100, x2: 776, y2: 950, restitution: 0.7, color: '#c084fc' },
        { x1: 776, y1: 950, x2: 690, y2: 1026, restitution: 0.7, color: '#c084fc' },
        { x1: 690, y1: 1026, x2: 110, y2: 1026, restitution: 0.7, color: '#c084fc' },
        { x1: 110, y1: 1026, x2: 24, y2: 950, restitution: 0.7, color: '#c084fc' },
        { x1: 24, y1: 950, x2: 24, y2: 100, restitution: 0.7, color: '#c084fc' },
        // Viršutiniai ir apatiniai kreiptuvai (tiksli liestinė)
        createFlipperGuideWall(mazeFlippers[2], 24, { inverted: true, restitution: 0.45, color: '#22d3ee' }),
        createFlipperGuideWall(mazeFlippers[3], 776, { inverted: true, restitution: 0.45, color: '#22d3ee' }),
        createFlipperGuideWall(mazeFlippers[0], 24, { restitution: 0.45, color: '#22d3ee' }),
        createFlipperGuideWall(mazeFlippers[1], 776, { restitution: 0.45, color: '#22d3ee' })
      ],
      flippers: mazeFlippers,
      bumpers: [
        { id: 'qmb_1', x: 265, y: 540, radius: 26, impulse: 720, score: 200, color: '#c084fc', label: '×5' },
        { id: 'qmb_2', x: 535, y: 540, radius: 26, impulse: 720, score: 200, color: '#c084fc', label: '×5' },
        { id: 'qmb_3', x: 400, y: 345, radius: 25, impulse: 720, score: 200, color: '#22d3ee', label: '×5' },
        { id: 'qmb_4', x: 400, y: 590, radius: 25, impulse: 720, score: 200, color: '#22d3ee', label: '×5' }
      ],
      crystals
    }
  };
}

export const SECRET_ROOMS = {
  zero_g_reactor: createZeroGReactorDef,
  gear_vault: createGearVaultDef,
  quantum_maze: createQuantumMazeDef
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
  }

  enter(roomId, returnSinkholeId = null) {
    const factory = SECRET_ROOMS[roomId] || SECRET_ROOMS.zero_g_reactor;
    this.roomDef = factory();
    this.roomId = this.roomDef.id;
    this.returnSinkholeId = returnSinkholeId;
    this.physics = new PinballPhysics(this.roomDef);
    this.active = true;
    this.timeLeft = this.roomDef.duration;
    this.roomScore = 0;
    this.flashAlpha = 1.0;
    this.gravityFlipTimer = this.roomDef.gravityFlipInterval || 0;
    this.gravityDir = -1;

    const count = this.roomDef.ballCount || 1;
    for (let i = 0; i < count; i++) {
      this.physics.spawnBall(360 + i * 80, this.roomDef.height * 0.56, {
        vx: (i % 2 === 0 ? 1 : -1) * 280,
        vy: -340
      });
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

    this.timeLeft = Math.max(0, this.timeLeft - dt);

    if (this.roomDef.gravityFlipInterval > 0) {
      this.gravityFlipTimer -= dt;
      if (this.gravityFlipTimer <= 0) {
        this.gravityFlipTimer = this.roomDef.gravityFlipInterval;
        this.gravityDir *= -1;
        this.physics.setGravity(0, this.gravityDir * 480);
      }
    }

    this.physics.setFlippers(leftPressed, rightPressed);
    const events = this.physics.step(dt);

    for (const ev of events) {
      if (ev.type === 'crystal') {
        this.roomScore += (ev.score || 250) * (ev.mult || 1);
      } else if (ev.type === 'crystals_wave_clear') {
        this.roomScore += ev.score || 1500;
      } else if (ev.type === 'drop_target' || ev.type === 'drop_target_group' || ev.type === 'bumper' || ev.type === 'gear_hit') {
        this.roomScore += ev.score || 150;
      }
    }

    if (this.timeLeft <= 0) {
      const summary = {
        finished: true,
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
