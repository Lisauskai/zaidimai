// ==================== 6 UNIKALIŲ SLAPTŲ KAMBARIŲ ARENOS ====================
import { PinballPhysics, createFlipperGuideWall } from './physics.js?v=20261208i';

function createClosedRoomWalls(flippers, borderColor, floorColor, bottomY = 995) {
  return [
    { x1: 24, y1: 105, x2: 115, y2: 24, restitution: 0.72, color: borderColor },
    { x1: 115, y1: 24, x2: 685, y2: 24, restitution: 0.72, color: borderColor },
    { x1: 685, y1: 24, x2: 776, y2: 105, restitution: 0.72, color: borderColor },
    { x1: 776, y1: 105, x2: 776, y2: bottomY + 15, restitution: 0.72, color: borderColor },
    { x1: 24, y1: 105, x2: 24, y2: bottomY + 15, restitution: 0.72, color: borderColor },
    createFlipperGuideWall(flippers[0], 24, { restitution: 0.45, color: floorColor }),
    createFlipperGuideWall(flippers[1], 776, { restitution: 0.45, color: floorColor }),
    { x1: 24, y1: bottomY, x2: 400, y2: 1022, restitution: 0.96, color: floorColor },
    { x1: 400, y1: 1022, x2: 776, y2: bottomY, restitution: 0.96, color: floorColor }
  ];
}

function createZeroGReactorDef() {
  const crystals = [];
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    crystals.push({
      id: `zg_c_${i}`,
      x: 400 + Math.cos(ang) * 175,
      y: 425 + Math.sin(ang) * 175,
      orbitCenter: { x: 400, y: 425 },
      orbitRadius: 175,
      orbitAngle: ang,
      orbitSpeed: 1.35,
      radius: 20,
      score: 350,
      mult: 1,
      color: '#fbbf24'
    });
  }

  const zgFlippers = [
    { id: 'zg_fl', side: 'left', floor: 1, x: 252, y: 910, length: 120, baseRadius: 14, tipRadius: 8, restAngle: 0.42, activeAngle: -0.58, upSpeed: 26, downSpeed: 18, restitution: 0.84, color: '#38bdf8' },
    { id: 'zg_fr', side: 'right', floor: 1, x: 548, y: 910, length: 120, baseRadius: 14, tipRadius: 8, restAngle: Math.PI - 0.42, activeAngle: Math.PI + 0.58, upSpeed: 26, downSpeed: 18, restitution: 0.84, color: '#38bdf8' }
  ];

  return {
    id: 'zero_g_reactor',
    name: 'Nulinės Gravitacijos Reaktorius',
    subtitle: '25 sek. mėnulio gravitacijoje! 2 mentelės + šoniniai magnetiniai impulsai ir plazmos batutas!',
    ruleText: '⚡ ZERO-G REAKTORIUS – Valdyk menteles ir magnetinius impulsus!',
    duration: 25,
    gravity: 340,
    noDrain: true,
    ballCount: 1,
    minBallSpeed: 260,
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
      height: 1050,
      noDrain: true,
      plunger: null,
      bounceFloor: {
        y: 982,
        x1: 30,
        x2: 770,
        minSpeedY: 980,
        maxSpeedY: 1120,
        color: '#22d3ee',
        label: '⚡ PLAZMOS BATUTAS ⚡'
      },
      walls: createClosedRoomWalls(zgFlippers, '#38bdf8', '#22d3ee', 995),
      bumpers: [
        { id: 'zgb_tl', x: 150, y: 165, radius: 32, impulse: 680, score: 200, color: '#22d3ee', label: '200' },
        { id: 'zgb_tr', x: 650, y: 165, radius: 32, impulse: 680, score: 200, color: '#22d3ee', label: '200' },
        { id: 'zgb_bl', x: 150, y: 675, radius: 32, impulse: 680, score: 200, color: '#22d3ee', label: '200' },
        { id: 'zgb_br', x: 650, y: 675, radius: 32, impulse: 680, score: 200, color: '#22d3ee', label: '200' }
      ],
      flippers: zgFlippers,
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
      bounceFloor: {
        y: 982,
        x1: 30,
        x2: 770,
        minSpeedY: 980,
        maxSpeedY: 1120,
        color: '#fde047',
        label: '⚙️ SEIFO BATUTAS ⚙️'
      },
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
    gravity: 420,
    fluidDrag: 0.22,
    noDrain: true,
    ballCount: 1,
    minBallSpeed: 240,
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
      fluidDrag: 0.22,
      plunger: null,
      bounceFloor: {
        y: 982,
        x1: 30,
        x2: 770,
        minSpeedY: 1020,
        maxSpeedY: 1120,
        color: '#2dd4bf',
        label: '🌊 GEIZERIO BATUTAS 🌊'
      },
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
        { id: 'ccb_1', x: 255, y: 525, radius: 26, impulse: 700, score: 200, color: '#f472b6', label: '×5' },
        { id: 'ccb_2', x: 545, y: 525, radius: 26, impulse: 700, score: 200, color: '#f472b6', label: '×5' },
        { id: 'ccb_3', x: 400, y: 315, radius: 25, impulse: 700, score: 200, color: '#2dd4bf', label: '×5' },
        { id: 'ccb_4', x: 400, y: 565, radius: 25, impulse: 700, score: 200, color: '#38bdf8', label: '×5' }
      ],
      crystals: pearls
    }
  };
}

function createAsteroidShooterDef() {
  const colors = ['#38bdf8', '#a78bfa', '#f472b6', '#fbbf24'];
  const xs = [175, 325, 475, 625];
  const rowsY = [165, 255, 345];
  const asteroids = [];
  rowsY.forEach((y, rIdx) => {
    xs.forEach((x, cIdx) => {
      asteroids.push({
        id: `ast_${rIdx}_${cIdx}`,
        x,
        y,
        radius: 30,
        hp: rIdx === 0 ? 2 : 1,
        vy: 11,
        swayAmp: 12,
        swayFreq: 1.2 + rIdx * 0.2,
        phase: (rIdx * 4 + cIdx) * 0.65,
        score: 2000,
        crackScore: 500,
        color: colors[(rIdx + cIdx) % colors.length]
      });
    });
  });

  const astFlippers = [
    { id: 'ast_fl', side: 'left', floor: 1, x: 252, y: 910, length: 120, baseRadius: 14, tipRadius: 8, restAngle: 0.42, activeAngle: -0.58, upSpeed: 26, downSpeed: 18, restitution: 0.84, color: '#38bdf8' },
    { id: 'ast_fr', side: 'right', floor: 1, x: 548, y: 910, length: 120, baseRadius: 14, tipRadius: 8, restAngle: Math.PI - 0.42, activeAngle: Math.PI + 0.58, upSpeed: 26, downSpeed: 18, restitution: 0.84, color: '#38bdf8' }
  ];

  return {
    id: 'asteroid_shooter',
    name: 'Asteroidų Šaudykla',
    subtitle: 'Arkanoid + pinbolo arena! Daužyk krentančius asteroidus ir rink deimantus!',
    ruleText: '☄️ ASTEROIDŲ ŠAUDYKLA – Daužyk krentančius asteroidus! Visi = +20 000!',
    duration: 25,
    gravity: 780,
    noDrain: true,
    ballCount: 1,
    clearedAllBonus: 20000,
    useMagneticPulses: false,
    theme: {
      primary: '#38bdf8',
      secondary: '#a78bfa',
      accent: '#f472b6',
      bgTop: '#081236',
      bgMid: '#0d0d2e',
      bgBot: '#050716'
    },
    geometry: {
      width: 800,
      height: 1050,
      noDrain: true,
      plunger: null,
      bounceFloor: {
        y: 982,
        x1: 30,
        x2: 770,
        minSpeedY: 980,
        maxSpeedY: 1120,
        color: '#a78bfa',
        label: '☄️ LAZERIO BATUTAS ☄️'
      },
      walls: createClosedRoomWalls(astFlippers, '#38bdf8', '#a78bfa', 995),
      flippers: astFlippers,
      bumpers: [
        { id: 'astb_l', x: 96, y: 610, radius: 26, impulse: 680, score: 250, color: '#f472b6', label: '250' },
        { id: 'astb_r', x: 704, y: 610, radius: 26, impulse: 680, score: 250, color: '#f472b6', label: '250' }
      ],
      asteroids
    }
  };
}

function createTrainTunnelDef() {
  const trainFlippers = [
    { id: 'tt_fl', side: 'left', floor: 1, x: 252, y: 910, length: 120, baseRadius: 14, tipRadius: 8, restAngle: 0.42, activeAngle: -0.58, upSpeed: 26, downSpeed: 18, restitution: 0.84, color: '#fbbf24' },
    { id: 'tt_fr', side: 'right', floor: 1, x: 548, y: 910, length: 120, baseRadius: 14, tipRadius: 8, restAngle: Math.PI - 0.42, activeAngle: Math.PI + 0.58, upSpeed: 26, downSpeed: 18, restitution: 0.84, color: '#fbbf24' }
  ];

  return {
    id: 'train_tunnel',
    name: 'Garvežio Tunelis',
    subtitle: '3 bėgių krovininiai traukinukai! Vagonai +2 500× combo, Auksinis garvežys +10 000!',
    ruleText: '🚂 GARVEŽIO TUNELIS – Vagonai +2 500×, Auksinis garvežys +10 000!',
    duration: 28,
    gravity: 820,
    noDrain: true,
    ballCount: 1,
    clearedAllBonus: 10000,
    useMagneticPulses: false,
    theme: {
      primary: '#f59e0b',
      secondary: '#fde047',
      accent: '#34d399',
      bgTop: '#23140b',
      bgMid: '#18100d',
      bgBot: '#0b0809'
    },
    geometry: {
      width: 800,
      height: 1050,
      noDrain: true,
      plunger: null,
      bounceFloor: {
        y: 982,
        x1: 30,
        x2: 770,
        minSpeedY: 980,
        maxSpeedY: 1120,
        color: '#fbbf24',
        label: '⚡ BĖGIŲ BATUTAS ⚡'
      },
      walls: createClosedRoomWalls(trainFlippers, '#f59e0b', '#fde047', 995),
      flippers: trainFlippers,
      bumpers: [
        { id: 'ttb_l', x: 115, y: 735, radius: 28, impulse: 760, score: 300, color: '#f59e0b', label: 'BUFERIS' },
        { id: 'ttb_r', x: 685, y: 735, radius: 28, impulse: 760, score: 300, color: '#f59e0b', label: 'BUFERIS' }
      ],
      tunnelTrains: [
        {
          id: 'tt_gold',
          kind: 'train',
          trackY: 205,
          minX: 110,
          maxX: 690,
          currX: 390,
          dir: 1,
          speed: 165,
          carCount: 3,
          carSpacing: 64,
          carRadius: 21,
          isGolden: true,
          locoScore: 10000,
          wagonScore: 2500,
          color: '#fde047'
        },
        {
          id: 'tt_emerald',
          kind: 'train',
          trackY: 395,
          minX: 110,
          maxX: 690,
          currX: 430,
          dir: -1,
          speed: 140,
          carCount: 4,
          carSpacing: 60,
          carRadius: 20,
          isGolden: false,
          wagonScore: 2500,
          color: '#34d399'
        },
        {
          id: 'tt_copper',
          kind: 'train',
          trackY: 585,
          minX: 110,
          maxX: 690,
          currX: 340,
          dir: 1,
          speed: 122,
          carCount: 4,
          carSpacing: 60,
          carRadius: 20,
          isGolden: false,
          wagonScore: 2500,
          color: '#f97316'
        }
      ]
    }
  };
}

function createLavaMinecartsDef() {
  const mineFlippers = [
    { id: 'lm_fl', side: 'left', floor: 1, x: 250, y: 905, length: 120, baseRadius: 14, tipRadius: 8, restAngle: 0.42, activeAngle: -0.58, upSpeed: 26, downSpeed: 18, restitution: 0.84, color: '#f97316' },
    { id: 'lm_fr', side: 'right', floor: 1, x: 550, y: 905, length: 120, baseRadius: 14, tipRadius: 8, restAngle: Math.PI - 0.42, activeAngle: Math.PI + 0.58, upSpeed: 26, downSpeed: 18, restitution: 0.84, color: '#f97316' }
  ];

  const magmaBubbles = [
    { id: 'mb_1', x: 155, y: 360, minY: 165, maxY: 785, radius: 27, vy: -64, swayAmp: 22, swayFreq: 1.7, phase: 0.2, impulse: 720, score: 1200, color: '#fb923c' },
    { id: 'mb_2', x: 295, y: 640, minY: 165, maxY: 785, radius: 27, vy: -58, swayAmp: 24, swayFreq: 1.9, phase: 1.1, impulse: 720, score: 1200, color: '#f97316' },
    { id: 'mb_3', x: 425, y: 390, minY: 165, maxY: 785, radius: 28, vy: -70, swayAmp: 20, swayFreq: 2.0, phase: 2.3, impulse: 740, score: 1200, color: '#fbbf24' },
    { id: 'mb_4', x: 545, y: 710, minY: 165, maxY: 785, radius: 27, vy: -60, swayAmp: 25, swayFreq: 1.6, phase: 3.1, impulse: 720, score: 1200, color: '#f97316' },
    { id: 'mb_5', x: 645, y: 420, minY: 165, maxY: 785, radius: 27, vy: -66, swayAmp: 22, swayFreq: 1.8, phase: 4.2, impulse: 720, score: 1200, color: '#fb7185' },
    { id: 'mb_6', x: 220, y: 760, minY: 165, maxY: 785, radius: 26, vy: -55, swayAmp: 24, swayFreq: 2.1, phase: 5.0, impulse: 720, score: 1200, color: '#fbbf24' }
  ];

  return {
    id: 'lava_minecarts',
    name: 'Lavos Kasyklos Vagonėliai',
    subtitle: 'Apsauginis tiltas tarp mentelių, aukso vagonėliai ir sprogstantys magmos burbulai!',
    ruleText: '⛏️ LAVOS KASYKLA – Daužyk aukso vagonėlius ir sprogstančius burbulus!',
    duration: 28,
    gravity: 840,
    noDrain: true,
    ballCount: 1,
    clearedAllBonus: 10000,
    useMagneticPulses: false,
    theme: {
      primary: '#f97316',
      secondary: '#fbbf24',
      accent: '#f43f5e',
      bgTop: '#240b08',
      bgMid: '#1b0d09',
      bgBot: '#290705'
    },
    geometry: {
      width: 800,
      height: 1050,
      noDrain: true,
      plunger: null,
      bounceFloor: {
        y: 982,
        x1: 30,
        x2: 770,
        minSpeedY: 980,
        maxSpeedY: 1120,
        color: '#f97316',
        label: '🌋 MAGMOS BATUTAS 🌋'
      },
      walls: createClosedRoomWalls(mineFlippers, '#f97316', '#fbbf24', 995),
      flippers: mineFlippers,
      centerPost: {
        id: 'lm_bridge_post',
        x: 400,
        y: 948,
        radius: 20,
        active: true,
        duration: 999,
        chargeGoal: 1,
        impulse: 640,
        score: 150,
        color: '#fbbf24'
      },
      tunnelTrains: [
        {
          id: 'lm_cart_top',
          kind: 'minecart',
          trackY: 250,
          minX: 110,
          maxX: 690,
          currX: 380,
          dir: 1,
          speed: 150,
          carCount: 3,
          carSpacing: 64,
          carRadius: 21,
          isGolden: false,
          wagonScore: 2500,
          color: '#fbbf24'
        },
        {
          id: 'lm_cart_mid',
          kind: 'minecart',
          trackY: 475,
          minX: 110,
          maxX: 690,
          currX: 430,
          dir: -1,
          speed: 132,
          carCount: 3,
          carSpacing: 64,
          carRadius: 21,
          isGolden: false,
          wagonScore: 2500,
          color: '#f43f5e'
        }
      ],
      magmaBubbles
    }
  };
}

export const SECRET_ROOMS = {
  zero_g_reactor: createZeroGReactorDef,
  asteroid_shooter: createAsteroidShooterDef,
  gear_vault: createGearVaultDef,
  train_tunnel: createTrainTunnelDef,
  coral_cave: createCoralCaveDef,
  lava_minecarts: createLavaMinecartsDef,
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
    this.trainCombo = 0;
    this.trainComboTimer = 0;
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
    this.clearedAllBonus = this.roomDef.clearedAllBonus ?? 10000;
    this.trainCombo = 0;
    this.trainComboTimer = 0;
    this.clearedTargetIds.clear();
    this.totalTargets =
      this.physics.asteroids.length > 0
        ? this.physics.asteroids.length
        : this.physics.dropTargets.length > 0
        ? this.physics.dropTargets.length
        : this.physics.crystals.length > 0
        ? this.physics.crystals.length
        : 0;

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
    if (this.trainComboTimer > 0) {
      this.trainComboTimer = Math.max(0, this.trainComboTimer - dt);
      if (this.trainComboTimer <= 0) this.trainCombo = 0;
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

    const roomW = this.roomDef.geometry?.width || 800;
    const roomH = this.roomDef.geometry?.height || 1000;

    // Saugiklis 1: kambaryje visada turi būti bent 1 aktyvus kamuoliukas su sveikomis koordinatėmis
    if (this.physics.balls.length === 0) {
      this._spawnRoomBall(0, 1);
    } else {
      for (const ball of this.physics.balls) {
        if (
          !Number.isFinite(ball.x) ||
          !Number.isFinite(ball.y) ||
          ball.x < 10 ||
          ball.x > roomW - 10 ||
          ball.y < 10 ||
          ball.y > roomH + 40
        ) {
          ball.x = roomW * 0.5;
          ball.y = roomH * 0.52;
          ball.vx = 300;
          ball.vy = -340;
        }
      }
    }

    // Saugiklis 2: 0G ir povandeniniame kambaryje neleidžiame kamuoliukui sulėtėti per mažai
    const minSpeed = this.roomDef.minBallSpeed || ((this.roomDef.gravity ?? 0) === 0 ? 260 : 0);
    if (minSpeed > 0) {
      const bfY = this.physics.bounceFloor?.y ?? roomH;
      const uncollected = this.physics.crystals.filter((c) => !c.collected);
      for (const ball of this.physics.balls) {
        const spd = Math.hypot(ball.vx, ball.vy);
        if (spd < minSpeed && (ball.y < bfY - 110 || spd < 160)) {
          let tx = roomW * 0.5;
          let ty = roomH * 0.45;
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
          const targetSpd = Math.max(340, minSpeed + 60);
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
      } else if (ev.type === 'asteroid_crack') {
        this.roomScore += ev.score || 500;
      } else if (ev.type === 'asteroid_destroy') {
        this.roomScore += ev.score || 2000;
        if (ev.id) this.clearedTargetIds.add(ev.id);
      } else if (ev.type === 'toy_pickup') {
        this.roomScore += ev.score || 500;
      } else if (ev.type === 'tunnel_wagon_hit') {
        this.trainCombo = Math.min(4, this.trainCombo + 1);
        this.trainComboTimer = 3.5;
        const pts = (ev.score || 2500) * this.trainCombo;
        ev.awardedScore = pts;
        ev.combo = this.trainCombo;
        this.roomScore += pts;
      } else if (ev.type === 'tunnel_train_jackpot') {
        this.roomScore += ev.score || 10000;
      } else if (ev.type === 'magma_bubble_pop') {
        this.roomScore += ev.score || 1200;
      } else if (
        ev.type === 'drop_target_group' ||
        ev.type === 'bumper' ||
        ev.type === 'gear_hit' ||
        ev.type === 'center_post_save'
      ) {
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
        clearedAllBonus: this.clearedAllBonus,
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
