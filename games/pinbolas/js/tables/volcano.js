// ==================== 3 STALAS: „UGNIKALNIO LOBIŲ SALA“ (ASIMETRINIS SALOS KRATERIS • 920×1780) ====================
import { createStandardCabinet, createFlipperGuideWall } from '../physics.js?v=20261209b';

const cabinet = createStandardCabinet('#f97316', 920, 1780);

const flippers = [
  // 1 AUKŠTAS (2 apatinės plačiosios mentelės su asimetriškais Tiki uolų atmuštuvais!)
  { id: 'v_f1_l', side: 'left', floor: 1, x: 294, y: 1615, length: 118, baseRadius: 14, tipRadius: 8, restAngle: 0.42, activeAngle: -0.56, upSpeed: 29, downSpeed: 18, restitution: 0.84, color: '#fbbf24' },
  { id: 'v_f1_r', side: 'right', floor: 1, x: 570, y: 1615, length: 118, baseRadius: 14, tipRadius: 8, restAngle: Math.PI - 0.42, activeAngle: Math.PI + 0.56, upSpeed: 29, downSpeed: 18, restitution: 0.84, color: '#fbbf24' },
  // 2 AUKŠTAS: vienintelė galinga viršutinė kairioji „snaiperio“ mentelė šūviams į Kraterį dešinėje ir Koralų portalą!
  { id: 'v_f2_l', side: 'left', floor: 2, x: 165, y: 565, length: 118, baseRadius: 14, tipRadius: 8, restAngle: 0.42, activeAngle: -0.56, upSpeed: 28, downSpeed: 19, restitution: 0.8, color: '#f97316' }
];

export const VOLCANO_TABLE = {
  id: 'volcano',
  name: 'Ugnikalnio Lobių Sala',
  subtitle: 'Asimetrinis Salos Krateris: kairysis Tiki lizdas + snaiperio mentelė, dešinysis Kraterio Bosas, Piratų laivas, Tiki uolų atmuštuvai ir Lavos katapultos',
  badge: '3 STALAS • PLATUS BASEINAS + 3D KALNAS',
  floorZones: [
    { id: 2, name: 'Kraterio Kalnas', shortLabel: '2A', yMin: 0, yMax: 660, color: '#f97316' },
    { id: 1, name: 'Lagūnos Baseinas', shortLabel: '1A', yMin: 660, yMax: 1780, color: '#10b981' }
  ],
  theme: {
    primary: '#f97316',
    secondary: '#fbbf24',
    accent: '#10b981',
    bgTop: '#260b07',
    bgMid: '#18140d',
    bgBot: '#070a0d'
  },
  difficulty: '★★★ Meistras',
  gravity: 920,
  unlockCost: 250000,
  secretRoom: 'coral_cave',
  secretRooms: ['coral_cave', 'lava_minecarts'],

  missions: [
    {
      id: 'v1_charge',
      step: 1,
      type: 'charge',
      title: 'Džiunglių lobis',
      desc: 'Numušk Tiki kaukių taikinius, pataikyk į Lobių Skrynią arba įsuk suktuką / Tiki lizdą!',
      goal: 4,
      bonus: 900
    },
    {
      id: 'v2_ramps',
      step: 2,
      type: 'ramps',
      title: 'Kopimas į kraterį',
      desc: '2 kartus užkilk Džiunglių ar Magmos rampa ant Kraterio terasos!',
      goal: 2,
      bonus: 1400
    },
    {
      id: 'v3_portal',
      step: 3,
      type: 'secret_portal',
      title: 'Povandeninis Urvas',
      desc: 'Nerk į žalią Koralų Urvo portalą prie ugnikalnio!',
      goal: 1,
      bonus: 1600
    },
    {
      id: 'v4_boss',
      step: 4,
      type: 'boss',
      title: 'Ugnikalnio Kraterio Bosas',
      desc: 'Suskaldik Kraterį (6 smūgiai) → 3 kamuoliukų IŠSIVERŽIMO MULTIBALL!',
      goal: 6,
      bonus: 3500
    }
  ],

  geometry: {
    width: 920,
    height: 1780,
    drainY: cabinet.drainY,
    plunger: cabinet.plunger,
    oneWayGates: cabinet.oneWayGates,

    walls: [
      ...cabinet.walls,

      // Viršus: kairiojo Tiki lizdo ir dešiniojo Kraterio bazalto uolų sienos (be jokių L-A-V-A juostų!)
      { x1: 395, y1: 185, x2: 412, y2: 345, restitution: 0.6, color: '#10b981' },
      { x1: 488, y1: 148, x2: 518, y2: 245, restitution: 0.62, color: '#f97316' },
      { x1: 722, y1: 285, x2: 678, y2: 392, restitution: 0.62, color: '#f97316' },

      // Vienintelės viršutinės kairiosios snaiperio mentelės kreiptuvas
      createFlipperGuideWall(flippers[2], 24, { restitution: 0.4, color: '#f97316' }),

      // Įrėmintos Lagūnos šoninės salos uolų sienos (aiškūs kanalai į Piratų laivą, Skrynią ir rampas)
      { x1: 24, y1: 685, x2: 115, y2: 775, restitution: 0.65, color: '#10b981' },
      { x1: 115, y1: 775, x2: 102, y2: 935, restitution: 0.65, color: '#10b981' },
      { x1: 840, y1: 615, x2: 762, y2: 715, restitution: 0.65, color: '#f97316' },
      { x1: 762, y1: 715, x2: 778, y2: 865, restitution: 0.65, color: '#f97316' },

      // Apatinių plačiųjų mentelių kreiptuvai (tiksli liestinė)
      createFlipperGuideWall(flippers[0], 24, { restitution: 0.36, color: '#fbbf24' }),
      createFlipperGuideWall(flippers[1], cabinet.laneLeft, { restitution: 0.36, color: '#fbbf24' })
    ],

    flippers,

    // Asimetriški Tiki uolų atmuštuvai apačioje (su šokinėjimo jėga ir aiškia trikampe geometrija)
    slingshots: [
      { id: 'vs_tiki_l', p0: { x: 142, y: 1365 }, p1: { x: 252, y: 1485 }, p2: { x: 126, y: 1455 }, impulse: 680, score: 90, color: '#10b981' },
      { id: 'vs_tiki_r', p0: { x: 726, y: 1325 }, p1: { x: 618, y: 1462 }, p2: { x: 742, y: 1432 }, impulse: 680, score: 90, color: '#f97316' }
    ],

    // 3 guminiai Tiki uolų stulpeliai ties Lagūnos žiotimis
    posts: [
      { id: 'vp_c_l', x: 312, y: 1335, radius: 16, restitution: 0.88, impulse: 390, score: 50, color: '#10b981' },
      { id: 'vp_c_r', x: 556, y: 1310, radius: 16, restitution: 0.88, impulse: 390, score: 50, color: '#f97316' },
      { id: 'vp_mid', x: 432, y: 1255, radius: 15, restitution: 0.88, impulse: 390, score: 50, color: '#fbbf24' }
    ],

    // 2 šoninės Lavos katapultos (pagauna 0.4 s ir iššauna skersai per plačią lagūną!)
    kickers: [
      {
        id: 'vk_left',
        x: 78,
        y: 1255,
        radius: 25,
        holdTime: 0.4,
        ejectAngle: -0.48,
        ejectSpeed: 1280,
        score: 260,
        color: '#f97316',
        label: 'LAVA'
      },
      {
        id: 'vk_right',
        x: 784,
        y: 1210,
        radius: 25,
        holdTime: 0.4,
        ejectAngle: -Math.PI + 0.48,
        ejectSpeed: 1280,
        score: 260,
        color: '#f97316',
        label: 'LAVA'
      }
    ],

    // Atviroje lagūnoje – skersai važinėjanti Aukso Lobių Skrynia
    movingTargets: [
      {
        id: 'v_chest',
        x: 432,
        y: 955,
        width: 92,
        height: 34,
        rangeX: 195,
        arcY: 24,
        speed: 1.45,
        score: 350,
        impulse: 740,
        color: '#fbbf24',
        label: 'LOBIS'
      }
    ],

    // Piratų laivas lagūnoje virš Skrynios (3 smūgiai → „Lavos Kasyklos Vagonėliai“!)
    movingToys: [
      {
        id: 'toy_pirate_ship',
        kind: 'pirate_ship',
        name: 'Piratų Laivas',
        x: 432,
        y: 785,
        minX: 195,
        maxX: 670,
        width: 100,
        height: 38,
        speed: 128,
        waveAmp: 10,
        waveFreq: 2.8,
        score: 600,
        impulse: 780,
        hitsRequired: 3,
        hitSteps: [3, 5, 7],
        roomCooldownDuration: 90,
        reverseOnHit: true,
        unlockRoomId: 'lava_minecarts',
        color: '#38bdf8'
      }
    ],

    // Dešinėje viduryje – 4 Tiki kaukių krintančių taikinių siena
    dropTargets: [
      { id: 'vdt_m1', groupId: 'tiki_masks', x1: 778, y1: 895, x2: 784, y2: 934, score: 175, groupBonus: 800, color: '#10b981' },
      { id: 'vdt_m2', groupId: 'tiki_masks', x1: 778, y1: 942, x2: 784, y2: 981, score: 175, groupBonus: 800, color: '#fbbf24' },
      { id: 'vdt_m3', groupId: 'tiki_masks', x1: 778, y1: 989, x2: 784, y2: 1028, score: 175, groupBonus: 800, color: '#f97316' },
      { id: 'vdt_m4', groupId: 'tiki_masks', x1: 778, y1: 1036, x2: 784, y2: 1075, score: 175, groupBonus: 800, color: '#ef4444' }
    ],

    // Viršutiniame kairiajame kampe – tankus 3 Tiki bamperių džiunglių lizdas
    bumpers: [
      { id: 'vb_tiki_1', x: 205, y: 225, radius: 26, impulse: 760, score: 160, color: '#10b981', label: 'TIKI' },
      { id: 'vb_tiki_2', x: 318, y: 255, radius: 26, impulse: 760, score: 160, color: '#fbbf24', label: 'TIKI' },
      { id: 'vb_tiki_3', x: 235, y: 342, radius: 26, impulse: 760, score: 160, color: '#f97316', label: 'TIKI' }
    ],

    rollovers: [],

    spinners: [
      { id: 'vsp_orbit_l', x: 88, y: 315, width: 64, angle: 0.16, scorePerRev: 65, color: '#10b981' },
      { id: 'vsp_c', x: 432, y: 1120, width: 68, angle: 0, scorePerRev: 60, color: '#fbbf24' }
    ],

    sinkholes: [
      {
        id: 'vsh_quiz',
        x: 96,
        y: 1020,
        radius: 24,
        holdTime: 0.6,
        ejectAngle: -0.35,
        ejectSpeed: 760,
        score: 300,
        mode: 'quiz',
        initialCooldown: 35,
        quizCooldownDuration: 120,
        color: '#fbbf24',
        label: 'VIKTORINA'
      },
      {
        id: 'vsh_secret',
        x: 748,
        y: 495,
        radius: 25,
        holdTime: 0.5,
        ejectAngle: 2.55,
        ejectSpeed: 740,
        score: 500,
        mode: 'secret_portal',
        color: '#22c55e',
        label: 'KORALŲ URVAS'
      }
    ],

    // 2 asimetrinės salos rampos: kairioji maitina snaiperio mentelę, dešinioji leidžiasi į viršų prie Kraterio!
    ramps: [
      {
        id: 'ramp_jungle_vine',
        name: 'Džiunglių Lianos Rampa',
        color: '#10b981',
        width: 48,
        score: 420,
        entry: { x: 185, y: 1075, radius: 34, minSpeed: 180, dirX: -0.15, dirY: -0.99 },
        exit: { x: 88, y: 465, radius: 34, dirX: 0.25, dirY: 0.97 },
        points: [
          { x: 185, y: 1080 },
          { x: 145, y: 920 },
          { x: 142, y: 720 },
          { x: 112, y: 560 },
          { x: 88, y: 465 }
        ]
      },
      {
        id: 'ramp_magma_ridge',
        name: 'Magmos Keteros Rampa',
        color: '#f97316',
        width: 48,
        score: 420,
        entry: { x: 645, y: 1085, radius: 34, minSpeed: 180, dirX: 0.15, dirY: -0.99 },
        exit: { x: 148, y: 492, radius: 36, dirX: 0.16, dirY: 0.99 },
        points: [
          { x: 645, y: 1085 },
          { x: 672, y: 945 },
          { x: 668, y: 800 },
          { x: 635, y: 660 },
          { x: 582, y: 535 },
          { x: 515, y: 438 },
          { x: 425, y: 382 },
          { x: 325, y: 365 },
          { x: 232, y: 382 },
          { x: 168, y: 428 },
          { x: 148, y: 492 }
        ]
      }
    ],

    boss: {
      id: 'boss_volcano',
      name: 'Ugnikalnio Krateris',
      type: 'volcano',
      x: 615,
      y: 270,
      radius: 50,
      maxHp: 6,
      scorePerHit: 500,
      defeatBonus: 3500,
      color: '#ef4444'
    }
  }
};
