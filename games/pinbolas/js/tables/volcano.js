// ==================== 3 STALAS: „UGNIKALNIO LOBIŲ SALA“ (PLATUS ASIMETRIŠKAS BASEINAS + 3D KALNAS • 920×1780) ====================
import { createStandardCabinet, createFlipperGuideWall } from '../physics.js?v=20261208b';

const cabinet = createStandardCabinet('#f97316', 920, 1780);

const flippers = [
  // 1 AUKŠTAS (plačiosios mentelės BE jokių klasikinių trikampių slingshots!)
  { id: 'v_f1_l', side: 'left', floor: 1, x: 294, y: 1615, length: 118, baseRadius: 14, tipRadius: 8, restAngle: 0.42, activeAngle: -0.56, upSpeed: 26, downSpeed: 18, restitution: 0.78, color: '#fbbf24' },
  { id: 'v_f1_r', side: 'right', floor: 1, x: 570, y: 1615, length: 118, baseRadius: 14, tipRadius: 8, restAngle: Math.PI - 0.42, activeAngle: Math.PI + 0.56, upSpeed: 26, downSpeed: 18, restitution: 0.78, color: '#fbbf24' },
  // KRATERIO KALNO TERASA: 2 greitos viršutinės mentelės priešais Ugnikalnio Kraterį!
  { id: 'v_f3_l', side: 'left', floor: 2, x: 306, y: 530, length: 94, baseRadius: 13, tipRadius: 7, restAngle: 0.42, activeAngle: -0.56, upSpeed: 28, downSpeed: 19, restitution: 0.78, color: '#f97316' },
  { id: 'v_f3_r', side: 'right', floor: 2, x: 558, y: 530, length: 94, baseRadius: 13, tipRadius: 7, restAngle: Math.PI - 0.42, activeAngle: Math.PI + 0.56, upSpeed: 28, downSpeed: 19, restitution: 0.78, color: '#f97316' }
];

export const VOLCANO_TABLE = {
  id: 'volcano',
  name: 'Ugnikalnio Lobių Sala',
  subtitle: 'Platus atviras baseinas be slingshots: 4 Tiki stulpeliai, 2 Lavos katapultos, Piratų laivas ir Kraterio terasa',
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
      desc: 'Numušk 3 Tiki-Totemus, pataikyk į Judančią Skrynią arba L-A-V-A!',
      goal: 4,
      bonus: 900
    },
    {
      id: 'v2_ramps',
      step: 2,
      type: 'ramps',
      title: 'Kopimas į kraterį',
      desc: '3 kartus užkilk Džiunglių ar Magmos rampa ant Kraterio terasos!',
      goal: 3,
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

      // Viršutinės L-A-V-A juostų pertvaros
      { x1: 278, y1: 95, x2: 278, y2: 158, restitution: 0.55, color: '#fbbf24' },
      { x1: 380, y1: 88, x2: 380, y2: 152, restitution: 0.55, color: '#fbbf24' },
      { x1: 484, y1: 88, x2: 484, y2: 152, restitution: 0.55, color: '#fbbf24' },
      { x1: 586, y1: 95, x2: 586, y2: 158, restitution: 0.55, color: '#fbbf24' },

      // Viršutinės Kraterio terasos kreiptuvai į greitas menteles
      createFlipperGuideWall(flippers[2], 24, { restitution: 0.42, color: '#f97316' }),
      createFlipperGuideWall(flippers[3], cabinet.laneLeft, { restitution: 0.42, color: '#f97316' }),

      // Asimetriškas viršutinės dešinės bazalto kreiptuvas link Kraterio boso
      { x1: 690, y1: 235, x2: 615, y2: 330, restitution: 0.68, color: '#f97316' },

      // 2 asimetriški šoniniai guminiai Tiki rikošeto bėgeliai apatinėje smėlio zonoje
      { x1: 118, y1: 1445, x2: 196, y2: 1492, restitution: 0.94, color: '#10b981' },
      { x1: 744, y1: 1395, x2: 656, y2: 1478, restitution: 0.94, color: '#f97316' },

      // Apatinių plačiųjų mentelių kreiptuvai (tiksli liestinė)
      createFlipperGuideWall(flippers[0], 24, { restitution: 0.36, color: '#fbbf24' }),
      createFlipperGuideWall(flippers[1], cabinet.laneLeft, { restitution: 0.36, color: '#fbbf24' })
    ],

    flippers,

    // Platus atviras baseinas BE jokių klasikinių trikampių slingshots!
    slingshots: [],

    // Asimetriški 4 guminiai Tiki stulpeliai apatinėje smėlio zonoje
    posts: [
      { id: 'vp_l1', x: 205, y: 1496, radius: 15, restitution: 0.88, impulse: 390, score: 50, color: '#10b981' },
      { id: 'vp_l2', x: 358, y: 1470, radius: 15, restitution: 0.88, impulse: 390, score: 50, color: '#fbbf24' },
      { id: 'vp_r1', x: 744, y: 1388, radius: 15, restitution: 0.88, impulse: 390, score: 50, color: '#10b981' },
      { id: 'vp_r2', x: 562, y: 1455, radius: 15, restitution: 0.88, impulse: 390, score: 50, color: '#fbbf24' }
    ],

    // 2 šoninės Lavos katapultos (pagauna 0.4 s ir iššauna skersai per plačią lagūną!)
    kickers: [
      {
        id: 'vk_left',
        x: 80,
        y: 1240,
        radius: 25,
        holdTime: 0.4,
        ejectAngle: -0.52,
        ejectSpeed: 1280,
        score: 260,
        color: '#f97316',
        label: 'LAVA'
      },
      {
        id: 'vk_right',
        x: 784,
        y: 1140,
        radius: 25,
        holdTime: 0.4,
        ejectAngle: -Math.PI + 0.52,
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
        y: 1005,
        width: 92,
        height: 34,
        rangeX: 215,
        arcY: 28,
        speed: 1.45,
        score: 500,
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
        y: 855,
        minX: 185,
        maxX: 680,
        width: 100,
        height: 38,
        speed: 128,
        waveAmp: 10,
        waveFreq: 2.8,
        score: 3000,
        impulse: 780,
        hitsRequired: 3,
        reverseOnHit: true,
        unlockRoomId: 'lava_minecarts',
        color: '#38bdf8'
      }
    ],

    // 3 Tiki-Totemai priešais Skrynią + 2 apatiniai kairiojo kranto Tiki taikiniai
    dropTargets: [
      { id: 'vdt_1', groupId: 'tiki_totems', x1: 300, y1: 1135, x2: 344, y2: 1135, score: 175, groupBonus: 700, color: '#10b981' },
      { id: 'vdt_2', groupId: 'tiki_totems', x1: 410, y1: 1135, x2: 454, y2: 1135, score: 175, groupBonus: 700, color: '#fbbf24' },
      { id: 'vdt_3', groupId: 'tiki_totems', x1: 520, y1: 1135, x2: 564, y2: 1135, score: 175, groupBonus: 700, color: '#f97316' },
      { id: 'vdt_l1', groupId: 'tiki_lower_left', x1: 235, y1: 1380, x2: 268, y2: 1412, score: 180, groupBonus: 650, color: '#10b981' },
      { id: 'vdt_l2', groupId: 'tiki_lower_left', x1: 274, y1: 1418, x2: 307, y2: 1450, score: 180, groupBonus: 650, color: '#fbbf24' }
    ],

    bumpers: [
      { id: 'vb2_l', x: 255, y: 720, radius: 26, impulse: 760, score: 150, color: '#10b981', label: '150' },
      { id: 'vb2_c', x: 432, y: 655, radius: 26, impulse: 760, score: 160, color: '#fbbf24', label: '160' },
      { id: 'vb2_r', x: 609, y: 720, radius: 26, impulse: 760, score: 150, color: '#f97316', label: '150' },
      { id: 'vb1_l', x: 315, y: 1290, radius: 24, impulse: 720, score: 130, color: '#fbbf24', label: '130' },
      { id: 'vb1_r', x: 549, y: 1290, radius: 24, impulse: 720, score: 130, color: '#10b981', label: '130' }
    ],

    rollovers: [
      { id: 'vro_l', groupId: 'lava', x: 228, y: 128, radius: 17, score: 75, groupBonus: 700, label: 'L', color: '#fbbf24' },
      { id: 'vro_a1', groupId: 'lava', x: 329, y: 120, radius: 17, score: 75, groupBonus: 700, label: 'A', color: '#f97316' },
      { id: 'vro_v', groupId: 'lava', x: 432, y: 116, radius: 17, score: 75, groupBonus: 700, label: 'V', color: '#ef4444' },
      { id: 'vro_a2', groupId: 'lava', x: 535, y: 120, radius: 17, score: 75, groupBonus: 700, label: 'A', color: '#f97316' },
      { id: 'vro_s', groupId: 'lava', x: 636, y: 128, radius: 17, score: 75, groupBonus: 700, label: '★', color: '#10b981' }
    ],

    spinners: [
      { id: 'vsp_c', x: 432, y: 1215, width: 68, angle: 0, scorePerRev: 60, color: '#fbbf24' }
    ],

    sinkholes: [
      {
        id: 'vsh_quiz',
        x: 135,
        y: 1365,
        radius: 24,
        holdTime: 0.6,
        ejectAngle: -0.55,
        ejectSpeed: 760,
        score: 300,
        mode: 'quiz',
        color: '#fbbf24',
        label: 'VIKTORINA'
      },
      {
        id: 'vsh_secret',
        x: 132,
        y: 375,
        radius: 25,
        holdTime: 0.5,
        ejectAngle: 0.72,
        ejectSpeed: 740,
        score: 500,
        mode: 'secret_portal',
        color: '#22c55e',
        label: 'KORALŲ URVAS'
      }
    ],

    // 2 šoninės rampos į pakeltą Ugnikalnio Kraterio terasą
    ramps: [
      {
        id: 'ramp_jungle_vine',
        name: 'Džiunglių Lianos Rampa',
        color: '#10b981',
        width: 48,
        score: 420,
        entry: { x: 160, y: 1185, radius: 34, minSpeed: 225, dirX: 0, dirY: -1 },
        exit: { x: 315, y: 455, radius: 34 },
        points: [
          { x: 160, y: 1190 },
          { x: 124, y: 980 },
          { x: 128, y: 740 },
          { x: 195, y: 560 },
          { x: 315, y: 455 }
        ]
      },
      {
        id: 'ramp_magma_ridge',
        name: 'Magmos Keteros Rampa',
        color: '#f97316',
        width: 48,
        score: 420,
        entry: { x: 705, y: 1105, radius: 34, minSpeed: 225, dirX: 0, dirY: -1 },
        exit: { x: 550, y: 455, radius: 34 },
        points: [
          { x: 705, y: 1110 },
          { x: 742, y: 900 },
          { x: 735, y: 690 },
          { x: 660, y: 540 },
          { x: 550, y: 455 }
        ]
      }
    ],

    boss: {
      id: 'boss_volcano',
      name: 'Ugnikalnio Krateris',
      type: 'volcano',
      x: 395,
      y: 265,
      radius: 48,
      maxHp: 6,
      scorePerHit: 500,
      defeatBonus: 3500,
      color: '#ef4444'
    }
  }
};
