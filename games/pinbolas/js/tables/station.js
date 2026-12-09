// ==================== 1 STALAS: „KOSMINĖ STOTIS“ (2 AUKŠTŲ PLATUS WIDEBODY GREITKELIS • 880×1650) ====================
import { createStandardCabinet, createFlipperGuideWall } from '../physics.js?v=20261209b';

const cabinet = createStandardCabinet('#38bdf8', 880, 1650);

const flippers = [
  // 1 AUKŠTAS (2 greitos plačiosios mentelės, +8% šūvio galia)
  { id: 's_f1_l', side: 'left', floor: 1, x: 274, y: 1485, length: 118, baseRadius: 14, tipRadius: 8, restAngle: 0.42, activeAngle: -0.56, upSpeed: 28, downSpeed: 18, restitution: 0.84, color: '#38bdf8' },
  { id: 's_f1_r', side: 'right', floor: 1, x: 550, y: 1485, length: 118, baseRadius: 14, tipRadius: 8, restAngle: Math.PI - 0.42, activeAngle: Math.PI + 0.56, upSpeed: 28, downSpeed: 18, restitution: 0.84, color: '#38bdf8' },
  // 2 AUKŠTAS (dešinioji greitoji mentelė skersiniam šūviui tiesiai į kairiąją Lock kapsulę!)
  { id: 's_f2_r', side: 'right', floor: 2, x: 696, y: 885, length: 114, baseRadius: 13, tipRadius: 7, restAngle: Math.PI - 0.45, activeAngle: Math.PI + 0.55, upSpeed: 27, downSpeed: 18, restitution: 0.78, color: '#a78bfa' }
];

const leftInlaneGuide = createFlipperGuideWall(flippers[0], 70, { restitution: 0.36, color: '#38bdf8' });

export const STATION_TABLE = {
  id: 'station',
  name: 'Kosminė Stotis',
  subtitle: 'Platus 2 aukštų Widebody greitkelis su X-Hyper rampomis, Warp Ring greitintuvu, NSO ir 3× Lock kapsule',
  badge: '1 STALAS • 2 AUKŠTAI (WIDEBODY)',
  floorZones: [
    { id: 2, name: '2 aukštas (Orbita)', shortLabel: '2A', yMin: 0, yMax: 840, color: '#34d399' },
    { id: 1, name: '1 aukštas (Greitkelis)', shortLabel: '1A', yMin: 840, yMax: 1650, color: '#38bdf8' }
  ],
  theme: {
    primary: '#38bdf8',
    secondary: '#34d399',
    accent: '#f472b6',
    bgTop: '#0d183b',
    bgMid: '#0a122e',
    bgBot: '#060a1a'
  },
  difficulty: '★☆☆ Lengvas',
  gravity: 880,
  unlockCost: 0,
  secretRoom: 'zero_g_reactor',
  secretRooms: ['zero_g_reactor', 'asteroid_shooter'],

  missions: [
    {
      id: 'm1_charge',
      step: 1,
      type: 'charge',
      title: 'Įkrauk energiją',
      desc: 'Numušk Reaktoriaus ar Lock skydus arba įsuk orbitos suktukus / Jet bamperius!',
      goal: 3,
      bonus: 600
    },
    {
      id: 'm2_orbit',
      step: 2,
      type: 'ramps',
      title: 'Pakilk į X-Hyper orbitą',
      desc: '2 kartus praskriek susikertančiomis X-Hyper rampomis ant mentelių!',
      goal: 2,
      bonus: 1000
    },
    {
      id: 'm3_portal',
      step: 3,
      type: 'secret_portal',
      title: 'Atrakink slaptą kambarį',
      desc: 'Pataikyk į žalią 0G Reaktoriaus portalą kairėje viršuje!',
      goal: 1,
      bonus: 1200
    },
    {
      id: 'm4_boss',
      step: 4,
      type: 'boss',
      title: 'Plazmos Reaktoriaus Bosas',
      desc: 'Sunaikink Plazmos Reaktorių viršuje (6 smūgiai) → WIZARD MODE!',
      goal: 6,
      bonus: 2500
    }
  ],

  geometry: {
    width: 880,
    height: 1650,
    drainY: cabinet.drainY,
    plunger: cabinet.plunger,
    oneWayGates: cabinet.oneWayGates,

    walls: [
      ...cabinet.walls,

      // 2 AUKŠTAS: Asimetrinis viršus — kairės orbitos vidinis kreiptuvas, Reaktoriaus niša, Jet lizdo sienelės ir šoninės kišenės
      { x1: 146, y1: 165, x2: 142, y2: 345, restitution: 0.55, color: '#38bdf8' },
      { x1: 335, y1: 165, x2: 392, y2: 238, restitution: 0.58, color: '#f43f5e' },
      { x1: 472, y1: 195, x2: 488, y2: 325, restitution: 0.6, color: '#34d399' },
      { x1: 718, y1: 190, x2: 730, y2: 345, restitution: 0.6, color: '#34d399' },
      { x1: 24, y1: 390, x2: 74, y2: 415, restitution: 0.55, color: '#22c55e' },
      { x1: 800, y1: 390, x2: 755, y2: 415, restitution: 0.55, color: '#fbbf24' },

      // LOCK kapsulės kreipiamasis įvažiavimo takelis kairėje
      { x1: 24, y1: 685, x2: 145, y2: 715, restitution: 0.55, color: '#38bdf8' },

      // Šoninė dešinioji greitoji mentelė D3 (kreiptuvas nuo x=800)
      createFlipperGuideWall(flippers[2], cabinet.laneLeft, { restitution: 0.38, color: '#a78bfa' }),

      // Kairysis apsauginis Kickback koridorius (tiksliai sujungtas su kairiuoju inlane bėgiu)
      { x1: 70, y1: 1180, x2: 70, y2: leftInlaneGuide.y1, restitution: 0.45, color: '#38bdf8' },

      // 1 AUKŠTAS: apatinių plačiųjų mentelių kreiptuvai (tiksli liestinė)
      leftInlaneGuide,
      createFlipperGuideWall(flippers[1], cabinet.laneLeft, { restitution: 0.36, color: '#38bdf8' })
    ],

    flippers,

    // Tankus 3 bamperių „Jet“ klasteris viršutiniame dešiniajame kampe
    bumpers: [
      { id: 'sb_jet_1', x: 558, y: 232, radius: 26, impulse: 780, score: 160, color: '#34d399', label: 'JET' },
      { id: 'sb_jet_2', x: 658, y: 265, radius: 26, impulse: 780, score: 160, color: '#38bdf8', label: 'JET' },
      { id: 'sb_jet_3', x: 578, y: 345, radius: 26, impulse: 780, score: 160, color: '#f472b6', label: 'JET' }
    ],

    // Kairėje šalia šoninės mentelės šūvio linijos – 3 kamuoliukų „Lock“ kapsulė
    ballLocks: [
      {
        id: 's_lock_pod',
        x: 98,
        y: 755,
        radius: 26,
        maxLocks: 3,
        ejectAngle: 0.55,
        ejectSpeed: 820,
        scorePerLock: 450,
        multiballBonus: 1800,
        color: '#38bdf8',
        label: 'LOCK'
      }
    ],

    // Centrinis Magnetinis Greitintuvas (Warp Ring) – įsuka ir iššauna į kairįjį Plazmos Reaktorių!
    warpRings: [
      {
        id: 's_warp_ring',
        x: 412,
        y: 735,
        radius: 36,
        spinTime: 0.42,
        targetX: 245,
        targetY: 265,
        ejectSpeed: 1580,
        score: 450,
        color: '#22d3ee',
        label: 'WARP RING'
      }
    ],

    // Skraidanti NSO lėkštė atvirame kosminiame koridoriuje ties y=490 (3 smūgiai → „Asteroidų Šaudykla“!)
    movingToys: [
      {
        id: 'toy_ufo',
        kind: 'ufo',
        name: 'Skraidanti NSO Lėkštė',
        x: 412,
        y: 490,
        minX: 195,
        maxX: 630,
        width: 88,
        height: 36,
        speed: 152,
        waveAmp: 16,
        waveFreq: 2.6,
        score: 600,
        impulse: 760,
        hitsRequired: 3,
        hitSteps: [3, 5, 7],
        roomCooldownDuration: 90,
        dropStars: true,
        unlockRoomId: 'asteroid_shooter',
        color: '#34d399'
      }
    ],

    // Įstriži slingshots su anti-ping-pong geometrija ir plačiais inlane takeliais
    slingshots: [
      { id: 'ss_l', p0: { x: 128, y: 1245 }, p1: { x: 228, y: 1358 }, p2: { x: 124, y: 1348 }, impulse: 700, score: 85, color: '#38bdf8' },
      { id: 'ss_r', p0: { x: 696, y: 1245 }, p1: { x: 596, y: 1358 }, p2: { x: 700, y: 1348 }, impulse: 700, score: 85, color: '#f472b6' }
    ],

    kickbacks: [
      { id: 'kb_left', x: 25, y: 1190, w: 44, h: 120, impulseY: -1350, impulseX: 95, rechargeTime: 5, score: 150, color: '#38bdf8' }
    ],

    // 3 krintančių taikinių bankai: (1) 4 įstriži Reaktoriaus skydai, (2) 3 Lock banko taikiniai kairėje, (3) 3 šoniniai skydai dešinėje
    dropTargets: [
      { id: 'sdt_r1', groupId: 'reactor_shields', x1: 185, y1: 355, x2: 221, y2: 367, score: 180, groupBonus: 800, color: '#f43f5e' },
      { id: 'sdt_r2', groupId: 'reactor_shields', x1: 227, y1: 369, x2: 263, y2: 381, score: 180, groupBonus: 800, color: '#f43f5e' },
      { id: 'sdt_r3', groupId: 'reactor_shields', x1: 269, y1: 383, x2: 305, y2: 395, score: 180, groupBonus: 800, color: '#f43f5e' },
      { id: 'sdt_r4', groupId: 'reactor_shields', x1: 311, y1: 397, x2: 347, y2: 409, score: 180, groupBonus: 800, color: '#f43f5e' },
      { id: 'sdt_l1', groupId: 'lock_bank', x1: 110, y1: 835, x2: 128, y2: 873, score: 160, groupBonus: 650, color: '#a78bfa' },
      { id: 'sdt_l2', groupId: 'lock_bank', x1: 132, y1: 882, x2: 150, y2: 920, score: 160, groupBonus: 650, color: '#a78bfa' },
      { id: 'sdt_l3', groupId: 'lock_bank', x1: 154, y1: 929, x2: 172, y2: 967, score: 160, groupBonus: 650, color: '#a78bfa' },
      { id: 'sdt_1', groupId: 'shield_wall', x1: 772, y1: 1005, x2: 776, y2: 1044, score: 150, groupBonus: 650, color: '#38bdf8' },
      { id: 'sdt_2', groupId: 'shield_wall', x1: 772, y1: 1052, x2: 776, y2: 1091, score: 150, groupBonus: 650, color: '#38bdf8' },
      { id: 'sdt_3', groupId: 'shield_wall', x1: 772, y1: 1099, x2: 776, y2: 1138, score: 150, groupBonus: 650, color: '#38bdf8' }
    ],

    rollovers: [],

    spinners: [
      { id: 'ssp_orb_l', x: 96, y: 270, width: 62, angle: 0.16, scorePerRev: 60, color: '#22d3ee' },
      { id: 'ssp_orb_r', x: 765, y: 265, width: 58, angle: -0.16, scorePerRev: 60, color: '#a78bfa' }
    ],

    sinkholes: [
      {
        id: 'ssh_quiz',
        x: 734,
        y: 455,
        radius: 24,
        holdTime: 0.6,
        ejectAngle: 2.45,
        ejectSpeed: 760,
        score: 260,
        mode: 'quiz',
        initialCooldown: 35,
        quizCooldownDuration: 120,
        color: '#fbbf24',
        label: 'VIKTORINA'
      },
      {
        id: 'ssh_secret',
        x: 96,
        y: 455,
        radius: 24,
        holdTime: 0.5,
        ejectAngle: 0.65,
        ejectSpeed: 760,
        score: 400,
        mode: 'secret_portal',
        color: '#22c55e',
        label: '0G PORTALAS'
      }
    ],

    // V formos šūvių vėduoklė: dvi susikertančios X-Hyper rampos į inlanes ant mentelių
    ramps: [
      {
        id: 'ramp_hyper_x_lr',
        name: 'X-Hyper Rampa (K → D)',
        color: '#38bdf8',
        width: 46,
        score: 450,
        entry: { x: 235, y: 920, radius: 34, minSpeed: 220, dirX: 0.35, dirY: -0.94 },
        exit: { x: 752, y: 1315, radius: 36, dirX: -0.14, dirY: 0.99 },
        points: [
          { x: 235, y: 920 },
          { x: 295, y: 745 },
          { x: 358, y: 632 },
          { x: 412, y: 602 },
          { x: 469, y: 632 },
          { x: 525, y: 760 },
          { x: 555, y: 960 },
          { x: 748, y: 1120 },
          { x: 752, y: 1215 },
          { x: 752, y: 1315 }
        ]
      },
      {
        id: 'ramp_hyper_x_rl',
        name: 'X-Hyper Rampa (D → K)',
        color: '#34d399',
        width: 46,
        score: 450,
        entry: { x: 585, y: 994, radius: 26, minSpeed: 240, dirX: -0.45, dirY: -0.89 },
        exit: { x: 97, y: 1320, radius: 36, dirX: 0.14, dirY: 0.99 },
        points: [
          { x: 585, y: 990 },
          { x: 530, y: 895 },
          { x: 495, y: 765 },
          { x: 465, y: 635 },
          { x: 412, y: 602 },
          { x: 358, y: 635 },
          { x: 255, y: 760 },
          { x: 102, y: 1075 },
          { x: 97, y: 1200 },
          { x: 97, y: 1320 }
        ]
      }
    ],

    gravityZones: [
      {
        id: 'sgz_low',
        x: 235,
        y: 635,
        w: 355,
        h: 245,
        gx: 0,
        gy: 240,
        layer: 0,
        label: 'WARP LAUKAS (0.27G)',
        color: 'rgba(56, 189, 248, 0.1)'
      }
    ],

    // Centrinis Turbo Plazmos Greitintuvas ant geltonos žvaigždės (tik kylant aukštyn arba skersai!)
    boostPads: [
      {
        id: 's_turbo_plasma',
        x: 412,
        y: 1185,
        radius: 34,
        boostVy: -1320,
        vxDamp: 0.45,
        maxTriggerVy: 180,
        cooldownTime: 0.45,
        score: 350,
        color: '#22d3ee',
        label: 'TURBO'
      }
    ],

    boss: {
      id: 'boss_reactor',
      name: 'Plazmos Reaktorius',
      type: 'reactor',
      x: 245,
      y: 265,
      radius: 44,
      maxHp: 6,
      scorePerHit: 400,
      defeatBonus: 2500,
      color: '#f43f5e'
    }
  }
};
