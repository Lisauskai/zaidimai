// ==================== 3 STALAS: „KVANTINIS MIESTAS“ ====================
import { createStandardCabinet, createFlipperGuideWall } from '../physics.js?v=20261207h';

const cabinet = createStandardCabinet('#c084fc');

const flippers = [
  // 1 AUKŠTAS
  { id: 'c_f1_l', side: 'left', floor: 1, x: 236, y: 2035, length: 116, baseRadius: 14, tipRadius: 8, restAngle: 0.42, activeAngle: -0.56, upSpeed: 26, downSpeed: 18, restitution: 0.78, color: '#22d3ee' },
  { id: 'c_f1_r', side: 'right', floor: 1, x: 508, y: 2035, length: 116, baseRadius: 14, tipRadius: 8, restAngle: Math.PI - 0.42, activeAngle: Math.PI + 0.56, upSpeed: 26, downSpeed: 18, restitution: 0.78, color: '#22d3ee' },
  // 2 AUKŠTAS
  { id: 'c_f2_l', side: 'left', floor: 2, x: 212, y: 1390, length: 104, baseRadius: 13, tipRadius: 7, restAngle: 0.45, activeAngle: -0.52, upSpeed: 26, downSpeed: 18, restitution: 0.76, color: '#c084fc' },
  { id: 'c_f2_r', side: 'right', floor: 2, x: 528, y: 1390, length: 104, baseRadius: 13, tipRadius: 7, restAngle: Math.PI - 0.45, activeAngle: Math.PI + 0.52, upSpeed: 26, downSpeed: 18, restitution: 0.76, color: '#c084fc' },
  // 3 AUKŠTAS
  { id: 'c_f3_l', side: 'left', floor: 3, x: 212, y: 670, length: 104, baseRadius: 13, tipRadius: 7, restAngle: 0.45, activeAngle: -0.52, upSpeed: 26, downSpeed: 18, restitution: 0.76, color: '#f43f5e' },
  { id: 'c_f3_r', side: 'right', floor: 3, x: 528, y: 670, length: 104, baseRadius: 13, tipRadius: 7, restAngle: Math.PI - 0.45, activeAngle: Math.PI + 0.52, upSpeed: 26, downSpeed: 18, restitution: 0.76, color: '#f43f5e' }
];

export const CYBERCITY_TABLE = {
  id: 'cybercity',
  name: 'Kvantinis Miestas',
  subtitle: 'Teleportai A/B, neoninis labirintas, kryžminės rampos ir Kibernetinė Sfera',
  badge: '3 STALAS • 3 AUKŠTAI',
  theme: {
    primary: '#c084fc',
    secondary: '#22d3ee',
    accent: '#f43f5e',
    bgTop: '#170a33',
    bgMid: '#0e0b29',
    bgBot: '#050714'
  },
  difficulty: '★★★ Meistras',
  gravity: 920,
  unlockCost: 6000,
  secretRoom: 'quantum_maze',

  missions: [
    {
      id: 'c1_charge',
      step: 1,
      type: 'charge',
      title: 'Įkrauk energiją',
      desc: 'Numušk 4 neoninius taikinius arba pervažiuok C-Y-B-E-R juostas!',
      goal: 4,
      bonus: 900
    },
    {
      id: 'c2_ramps',
      step: 2,
      type: 'ramps',
      title: 'Pakilk į orbitą',
      desc: '3 kartus pravažiuok kryžmines stiklines greitkelio rampas į 3 aukštą!',
      goal: 3,
      bonus: 1400
    },
    {
      id: 'c3_portal',
      step: 3,
      type: 'secret_portal',
      title: 'Atrakink slaptą kambarį',
      desc: 'Pataikyk į žalią Glitch Portalą 3 aukšte!',
      goal: 1,
      bonus: 1600
    },
    {
      id: 'c4_boss',
      step: 4,
      type: 'boss',
      title: 'Kibernetinės Sferos Bosas',
      desc: 'Įveik lazerinius barjerus ir sunaikink Kibernetinę Sferą (6 smūgiai) → WIZARD MODE!',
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

      // 3 AUKŠTAS: C-Y-B-E-R juostų skirtukai
      { x1: 240, y1: 100, x2: 240, y2: 165, restitution: 0.55, color: '#22d3ee' },
      { x1: 328, y1: 88, x2: 328, y2: 155, restitution: 0.55, color: '#22d3ee' },
      { x1: 416, y1: 88, x2: 416, y2: 155, restitution: 0.55, color: '#22d3ee' },
      { x1: 504, y1: 100, x2: 504, y2: 165, restitution: 0.55, color: '#22d3ee' },

      // 3 AUKŠTAS: kreiptuvai į viršutines menteles (tiksli liestinė)
      createFlipperGuideWall(flippers[4], 24, { restitution: 0.4, color: '#22d3ee' }),
      createFlipperGuideWall(flippers[5], 720, { restitution: 0.4, color: '#22d3ee' }),

      // 2 AUKŠTAS: kreiptuvai į vidurines menteles (tiksli liestinė)
      createFlipperGuideWall(flippers[2], 24, { restitution: 0.4, color: '#c084fc' }),
      createFlipperGuideWall(flippers[3], 720, { restitution: 0.4, color: '#c084fc' }),

      // 1 AUKŠTAS: kreiptuvai į apatines menteles (tiksli liestinė)
      createFlipperGuideWall(flippers[0], 24, { restitution: 0.36, color: '#c084fc' }),
      createFlipperGuideWall(flippers[1], 720, { restitution: 0.36, color: '#c084fc' })
    ],

    flippers,

    bumpers: [
      // 3 AUKŠTAS
      { id: 'cb3_r', x: 555, y: 345, radius: 25, impulse: 750, score: 170, color: '#f43f5e', label: '170' },
      // 2 AUKŠTAS (asimetriškas 5 neoninių bamperių labirintas)
      { id: 'cb2_1', x: 225, y: 905, radius: 25, impulse: 760, score: 150, color: '#22d3ee', label: '150' },
      { id: 'cb2_2', x: 435, y: 870, radius: 25, impulse: 760, score: 150, color: '#c084fc', label: '150' },
      { id: 'cb2_3', x: 545, y: 1020, radius: 25, impulse: 760, score: 150, color: '#f43f5e', label: '150' },
      { id: 'cb2_4', x: 315, y: 1060, radius: 26, impulse: 780, score: 160, color: '#fbbf24', label: '160' },
      { id: 'cb2_5', x: 450, y: 1190, radius: 24, impulse: 750, score: 150, color: '#34d399', label: '150' },
      // 1 AUKŠTAS
      { id: 'cb1_l', x: 295, y: 1675, radius: 24, impulse: 720, score: 130, color: '#22d3ee', label: '130' },
      { id: 'cb1_r', x: 450, y: 1675, radius: 24, impulse: 720, score: 130, color: '#c084fc', label: '130' }
    ],

    slingshots: [
      { id: 'cs_l', p0: { x: 118, y: 1765 }, p1: { x: 204, y: 1922 }, p2: { x: 114, y: 1876 }, impulse: 680, score: 95, color: '#22d3ee' },
      { id: 'cs_r', p0: { x: 626, y: 1765 }, p1: { x: 540, y: 1922 }, p2: { x: 630, y: 1876 }, impulse: 680, score: 95, color: '#f43f5e' }
    ],

    teleporters: [
      { id: 'tp_a', targetId: 'tp_b', x: 615, y: 1585, radius: 24, exitAngle: 0.25, exitSpeed: 800, color: '#22d3ee', label: 'TP-A' },
      { id: 'tp_b', targetId: 'tp_a', x: 125, y: 460, radius: 24, exitAngle: 0.9, exitSpeed: 760, color: '#c084fc', label: 'TP-B' }
    ],

    dropTargets: [
      // 1 aukštas: neoniniai taikiniai dešinėje apačioje
      { id: 'cdt_1', groupId: 'cyber_1', x1: 634, y1: 1665, x2: 654, y2: 1715, score: 170, groupBonus: 650, color: '#22d3ee' },
      { id: 'cdt_2', groupId: 'cyber_1', x1: 656, y1: 1722, x2: 676, y2: 1772, score: 170, groupBonus: 650, color: '#22d3ee' },
      { id: 'cdt_3', groupId: 'cyber_1', x1: 614, y1: 1495, x2: 634, y2: 1545, score: 170, groupBonus: 650, color: '#22d3ee' },
      // 2 aukštas: neoniniai taikiniai kairėje
      { id: 'cdt_4', groupId: 'cyber_2', x1: 66, y1: 945, x2: 86, y2: 995, score: 180, groupBonus: 700, color: '#f43f5e' },
      { id: 'cdt_5', groupId: 'cyber_2', x1: 66, y1: 1005, x2: 86, y2: 1055, score: 180, groupBonus: 700, color: '#f43f5e' },
      { id: 'cdt_6', groupId: 'cyber_2', x1: 66, y1: 1140, x2: 86, y2: 1190, score: 180, groupBonus: 700, color: '#f43f5e' }
    ],

    rollovers: [
      { id: 'cro_c', groupId: 'cyber', x: 196, y: 135, radius: 16, score: 75, groupBonus: 700, label: 'C', color: '#22d3ee' },
      { id: 'cro_y', groupId: 'cyber', x: 284, y: 124, radius: 16, score: 75, groupBonus: 700, label: 'Y', color: '#38bdf8' },
      { id: 'cro_b', groupId: 'cyber', x: 372, y: 120, radius: 16, score: 75, groupBonus: 700, label: 'B', color: '#c084fc' },
      { id: 'cro_e', groupId: 'cyber', x: 460, y: 124, radius: 16, score: 75, groupBonus: 700, label: 'E', color: '#f472b6' },
      { id: 'cro_r', groupId: 'cyber', x: 548, y: 135, radius: 16, score: 75, groupBonus: 700, label: 'R', color: '#f43f5e' }
    ],

    spinners: [
      { id: 'csp_l', x: 115, y: 1090, width: 58, angle: 0, scorePerRev: 60, color: '#22d3ee' },
      { id: 'csp_r', x: 635, y: 1140, width: 58, angle: 0, scorePerRev: 60, color: '#c084fc' }
    ],

    sinkholes: [
      // 1 aukštas – Holografinės Viktorinos anga
      {
        id: 'csh_quiz',
        x: 120,
        y: 1585,
        radius: 23,
        holdTime: 0.6,
        ejectAngle: 0.85,
        ejectSpeed: 760,
        score: 300,
        mode: 'quiz',
        color: '#22d3ee',
        label: 'HOLOGRAMA'
      },
      // 3 aukštas – Glitch Portalas
      {
        id: 'csh_secret',
        x: 615,
        y: 475,
        radius: 25,
        holdTime: 0.5,
        ejectAngle: Math.PI * 0.72,
        ejectSpeed: 750,
        score: 500,
        mode: 'secret_portal',
        color: '#22c55e',
        label: 'GLITCH PORTAL'
      }
    ],

    // Dvi susikertančios stiklinės greitkelio rampos
    ramps: [
      {
        id: 'ramp_cross_lr',
        name: 'Kryžminis Greitkelis K→D',
        color: '#22d3ee',
        width: 48,
        score: 420,
        entry: { x: 155, y: 1445, radius: 34, minSpeed: 240, dirX: 0, dirY: -1 },
        exit: { x: 470, y: 555, radius: 34 },
        points: [
          { x: 155, y: 1455 },
          { x: 170, y: 1260 },
          { x: 270, y: 1040 },
          { x: 420, y: 840 },
          { x: 505, y: 650 },
          { x: 470, y: 555 }
        ]
      },
      {
        id: 'ramp_cross_rl',
        name: 'Kryžminis Greitkelis D→K',
        color: '#c084fc',
        width: 48,
        score: 420,
        entry: { x: 590, y: 1445, radius: 34, minSpeed: 240, dirX: 0, dirY: -1 },
        exit: { x: 275, y: 555, radius: 34 },
        points: [
          { x: 590, y: 1455 },
          { x: 575, y: 1260 },
          { x: 475, y: 1040 },
          { x: 325, y: 840 },
          { x: 240, y: 650 },
          { x: 275, y: 555 }
        ]
      }
    ],

    boss: {
      id: 'boss_sphere',
      name: 'Kibernetinė Sfera',
      type: 'sphere',
      x: 372,
      y: 325,
      radius: 42,
      maxHp: 6,
      barrierPeriod: 3.2,
      barriersActive: true,
      barriers: [
        { x1: 275, y1: 405, x2: 350, y2: 405 },
        { x1: 394, y1: 405, x2: 469, y2: 405 }
      ],
      scorePerHit: 500,
      defeatBonus: 3500,
      color: '#f43f5e'
    }
  }
};
