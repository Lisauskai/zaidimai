// ==================== 3 STALAS: „UGNIKALNIO LOBIŲ SALA“ (JUDANČIO TAIKINIO, KATAPULTŲ IR KRATERIO STALAS) ====================
import { createStandardCabinet, createFlipperGuideWall } from '../physics.js?v=20261207n';

const cabinet = createStandardCabinet('#f97316');

const flippers = [
  // 1 AUKŠTAS (2 apatinės mentelės; BE jokių klasikinių slingshots ir BE 2-o aukšto mentelių!)
  { id: 'v_f1_l', side: 'left', floor: 1, x: 236, y: 2035, length: 116, baseRadius: 14, tipRadius: 8, restAngle: 0.42, activeAngle: -0.56, upSpeed: 26, downSpeed: 18, restitution: 0.78, color: '#fbbf24' },
  { id: 'v_f1_r', side: 'right', floor: 1, x: 508, y: 2035, length: 116, baseRadius: 14, tipRadius: 8, restAngle: Math.PI - 0.42, activeAngle: Math.PI + 0.56, upSpeed: 26, downSpeed: 18, restitution: 0.78, color: '#fbbf24' },
  // 3 AUKŠTAS: Viršutinė Ugnikalnio mini-aikštelė su 2 greitomis mentelėmis tiesiai priešais kraterį!
  { id: 'v_f3_l', side: 'left', floor: 3, x: 242, y: 585, length: 98, baseRadius: 13, tipRadius: 7, restAngle: 0.42, activeAngle: -0.56, upSpeed: 28, downSpeed: 19, restitution: 0.78, color: '#f97316' },
  { id: 'v_f3_r', side: 'right', floor: 3, x: 502, y: 585, length: 98, baseRadius: 13, tipRadius: 7, restAngle: Math.PI - 0.42, activeAngle: Math.PI + 0.56, upSpeed: 28, downSpeed: 19, restitution: 0.78, color: '#f97316' }
];

export const VOLCANO_TABLE = {
  id: 'volcano',
  name: 'Ugnikalnio Lobių Sala',
  subtitle: 'Piratų laivas lagūnoje, šoninės Lavos katapultos, Judanti Lobių Skrynia ir Kraterio išsiveržimas',
  badge: '3 STALAS • 3 AUKŠTAI',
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
      title: 'Kopimas į ugnikalnį',
      desc: '3 kartus užkilk Džiunglių ar Magmos rampa į Ugnikalnio mini-aikštelę!',
      goal: 3,
      bonus: 1400
    },
    {
      id: 'v3_portal',
      step: 3,
      type: 'secret_portal',
      title: 'Povandeninis Urvas',
      desc: 'Nerk į žalią Koralų Urvo portalą 3 aukšte!',
      goal: 1,
      bonus: 1600
    },
    {
      id: 'v4_boss',
      step: 4,
      type: 'boss',
      title: 'Ugnikalnio Kraterio Bosas',
      desc: 'Suskaldik Besiveržiantį Kraterį (6 smūgiai) → 3 kamuoliukų IŠSIVERŽIMO MULTIBALL!',
      goal: 6,
      bonus: 3500
    }
  ],

  geometry: {
    width: 800,
    height: 2200,
    drainY: cabinet.drainY,
    plunger: cabinet.plunger,
    oneWayGates: cabinet.oneWayGates,

    walls: [
      ...cabinet.walls,

      // 3 AUKŠTAS: L-A-V-A juostų skirtukai
      { x1: 235, y1: 100, x2: 235, y2: 165, restitution: 0.55, color: '#fbbf24' },
      { x1: 326, y1: 88, x2: 326, y2: 155, restitution: 0.55, color: '#fbbf24' },
      { x1: 418, y1: 88, x2: 418, y2: 155, restitution: 0.55, color: '#fbbf24' },
      { x1: 509, y1: 100, x2: 509, y2: 165, restitution: 0.55, color: '#fbbf24' },

      // 3 AUKŠTAS: Ugnikalnio mini-aikštelės kreiptuvai į greitas viršutines menteles
      createFlipperGuideWall(flippers[2], 24, { restitution: 0.42, color: '#f97316' }),
      createFlipperGuideWall(flippers[3], 720, { restitution: 0.42, color: '#f97316' }),

      // 1 AUKŠTAS: pagrindinių apatinių mentelių kreiptuvai (tiksli liestinė)
      createFlipperGuideWall(flippers[0], 24, { restitution: 0.36, color: '#fbbf24' }),
      createFlipperGuideWall(flippers[1], 720, { restitution: 0.36, color: '#fbbf24' })
    ],

    flippers,

    // Plati atvira džiunglių erdvė BE klasikinių trikampių slingshots!
    slingshots: [],

    // Vietoj slingshots – 4 guminiai džiunglių stulpeliai šonuose
    posts: [
      { id: 'vp_l1', x: 132, y: 1815, radius: 15, restitution: 0.88, impulse: 380, score: 45, color: '#10b981' },
      { id: 'vp_l2', x: 186, y: 1898, radius: 15, restitution: 0.88, impulse: 380, score: 45, color: '#fbbf24' },
      { id: 'vp_r1', x: 612, y: 1815, radius: 15, restitution: 0.88, impulse: 380, score: 45, color: '#10b981' },
      { id: 'vp_r2', x: 558, y: 1898, radius: 15, restitution: 0.88, impulse: 380, score: 45, color: '#fbbf24' }
    ],

    // 2 šoninės Lavos katapultos (pagauna 0.4 s ir iššauna skersai per visą stalą!)
    kickers: [
      {
        id: 'vk_left',
        x: 76,
        y: 1670,
        radius: 24,
        holdTime: 0.4,
        ejectAngle: -0.52,
        ejectSpeed: 1220,
        score: 260,
        color: '#f97316',
        label: 'LAVA'
      },
      {
        id: 'vk_right',
        x: 668,
        y: 1545,
        radius: 24,
        holdTime: 0.4,
        ejectAngle: -Math.PI + 0.52,
        ejectSpeed: 1220,
        score: 260,
        color: '#f97316',
        label: 'LAVA'
      }
    ],

    // 2 aukšte – nuolat važinėjanti Aukso Lobių Skrynia!
    movingTargets: [
      {
        id: 'v_chest',
        x: 372,
        y: 1095,
        width: 88,
        height: 34,
        rangeX: 165,
        arcY: 26,
        speed: 1.45,
        score: 500,
        impulse: 740,
        color: '#fbbf24',
        label: 'LOBIS'
      }
    ],

    // Piratų laivas lagūnoje virš Lobių Skrynios (3 smūgiai → „Lavos Kasyklos Vagonėliai“!)
    movingToys: [
      {
        id: 'toy_pirate_ship',
        kind: 'pirate_ship',
        name: 'Piratų Laivas',
        x: 372,
        y: 990,
        minX: 165,
        maxX: 580,
        width: 96,
        height: 38,
        speed: 124,
        waveAmp: 9,
        waveFreq: 2.8,
        score: 3000,
        impulse: 780,
        hitsRequired: 3,
        reverseOnHit: true,
        unlockRoomId: 'lava_minecarts',
        color: '#38bdf8'
      }
    ],

    // 3 krintantys tiki-totemai saugojantys kelią prie Lobių Skrynios
    dropTargets: [
      { id: 'vdt_1', groupId: 'tiki_totems', x1: 258, y1: 1235, x2: 302, y2: 1235, score: 175, groupBonus: 700, color: '#10b981' },
      { id: 'vdt_2', groupId: 'tiki_totems', x1: 350, y1: 1235, x2: 394, y2: 1235, score: 175, groupBonus: 700, color: '#fbbf24' },
      { id: 'vdt_3', groupId: 'tiki_totems', x1: 442, y1: 1235, x2: 486, y2: 1235, score: 175, groupBonus: 700, color: '#f97316' }
    ],

    bumpers: [
      // 2 AUKŠTAS: viršutiniai džiunglių būgnai už Lobių Skrynios
      { id: 'vb2_l', x: 240, y: 880, radius: 25, impulse: 760, score: 150, color: '#10b981', label: '150' },
      { id: 'vb2_c', x: 372, y: 795, radius: 25, impulse: 760, score: 160, color: '#fbbf24', label: '160' },
      { id: 'vb2_r', x: 504, y: 880, radius: 25, impulse: 760, score: 150, color: '#f97316', label: '150' },
      // 1 AUKŠTAS: 2 atviri džiunglių būgnai
      { id: 'vb1_l', x: 290, y: 1475, radius: 24, impulse: 720, score: 130, color: '#fbbf24', label: '130' },
      { id: 'vb1_r', x: 454, y: 1475, radius: 24, impulse: 720, score: 130, color: '#10b981', label: '130' }
    ],

    rollovers: [
      { id: 'vro_l', groupId: 'lava', x: 188, y: 135, radius: 17, score: 75, groupBonus: 700, label: 'L', color: '#fbbf24' },
      { id: 'vro_a1', groupId: 'lava', x: 280, y: 122, radius: 17, score: 75, groupBonus: 700, label: 'A', color: '#f97316' },
      { id: 'vro_v', groupId: 'lava', x: 372, y: 118, radius: 17, score: 75, groupBonus: 700, label: 'V', color: '#ef4444' },
      { id: 'vro_a2', groupId: 'lava', x: 464, y: 122, radius: 17, score: 75, groupBonus: 700, label: 'A', color: '#f97316' },
      { id: 'vro_s', groupId: 'lava', x: 556, y: 135, radius: 17, score: 75, groupBonus: 700, label: '★', color: '#10b981' }
    ],

    spinners: [
      { id: 'vsp_c', x: 372, y: 1355, width: 64, angle: 0, scorePerRev: 60, color: '#fbbf24' }
    ],

    sinkholes: [
      // Viktorinos anga: apatinėje dešinėje džiunglių oloje!
      {
        id: 'vsh_quiz',
        x: 642,
        y: 1715,
        radius: 23,
        holdTime: 0.6,
        ejectAngle: -2.35,
        ejectSpeed: 760,
        score: 300,
        mode: 'quiz',
        color: '#fbbf24',
        label: 'OLA'
      },
      // Povandeninis Koralų Urvas (3 aukšte kairėje)
      {
        id: 'vsh_secret',
        x: 122,
        y: 395,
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

    // 2 šoninės rampos į Ugnikalnio mini-aikštelę 3 aukšte
    ramps: [
      {
        id: 'ramp_jungle_vine',
        name: 'Džiunglių Lianos Rampa',
        color: '#10b981',
        width: 48,
        score: 420,
        entry: { x: 145, y: 1440, radius: 34, minSpeed: 230, dirX: 0, dirY: -1 },
        exit: { x: 265, y: 505, radius: 34 },
        points: [
          { x: 145, y: 1450 },
          { x: 112, y: 1220 },
          { x: 108, y: 960 },
          { x: 145, y: 720 },
          { x: 265, y: 505 }
        ]
      },
      {
        id: 'ramp_magma_ridge',
        name: 'Magmos Keteros Rampa',
        color: '#f97316',
        width: 48,
        score: 420,
        entry: { x: 595, y: 1340, radius: 34, minSpeed: 230, dirX: 0, dirY: -1 },
        exit: { x: 480, y: 505, radius: 34 },
        points: [
          { x: 595, y: 1350 },
          { x: 632, y: 1120 },
          { x: 634, y: 890 },
          { x: 595, y: 700 },
          { x: 480, y: 505 }
        ]
      }
    ],

    boss: {
      id: 'boss_volcano',
      name: 'Ugnikalnio Krateris',
      type: 'volcano',
      x: 372,
      y: 305,
      radius: 46,
      maxHp: 6,
      scorePerHit: 500,
      defeatBonus: 3500,
      color: '#ef4444'
    }
  }
};
