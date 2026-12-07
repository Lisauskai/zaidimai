// ==================== 2 STALAS: „BUBIŲ IŠRADĖJO DIRBTUVĖS“ ====================
import { createStandardCabinet, createFlipperGuideWall } from '../physics.js?v=20261207h';

const cabinet = createStandardCabinet('#f59e0b');

const flippers = [
  // 1 AUKŠTAS
  { id: 'w_f1_l', side: 'left', floor: 1, x: 236, y: 2035, length: 116, baseRadius: 14, tipRadius: 8, restAngle: 0.42, activeAngle: -0.56, upSpeed: 25, downSpeed: 18, restitution: 0.76, color: '#f59e0b' },
  { id: 'w_f1_r', side: 'right', floor: 1, x: 508, y: 2035, length: 116, baseRadius: 14, tipRadius: 8, restAngle: Math.PI - 0.42, activeAngle: Math.PI + 0.56, upSpeed: 25, downSpeed: 18, restitution: 0.76, color: '#f59e0b' },
  // 2 AUKŠTAS
  { id: 'w_f2_l', side: 'left', floor: 2, x: 212, y: 1390, length: 104, baseRadius: 13, tipRadius: 7, restAngle: 0.45, activeAngle: -0.52, upSpeed: 25, downSpeed: 18, restitution: 0.74, color: '#fb923c' },
  { id: 'w_f2_r', side: 'right', floor: 2, x: 528, y: 1390, length: 104, baseRadius: 13, tipRadius: 7, restAngle: Math.PI - 0.45, activeAngle: Math.PI + 0.52, upSpeed: 25, downSpeed: 18, restitution: 0.74, color: '#fb923c' },
  // 3 AUKŠTAS
  { id: 'w_f3_l', side: 'left', floor: 3, x: 212, y: 670, length: 104, baseRadius: 13, tipRadius: 7, restAngle: 0.45, activeAngle: -0.52, upSpeed: 25, downSpeed: 18, restitution: 0.74, color: '#fbbf24' },
  { id: 'w_f3_r', side: 'right', floor: 3, x: 528, y: 670, length: 104, baseRadius: 13, tipRadius: 7, restAngle: Math.PI - 0.45, activeAngle: Math.PI + 0.52, upSpeed: 25, downSpeed: 18, restitution: 0.74, color: '#fbbf24' }
];

export const WORKSHOP_TABLE = {
  id: 'workshop',
  name: 'Bubių Išradėjo Dirbtuvės',
  subtitle: 'Varinės mentelės, besisukantis krumpliaratis, Teslos ritės ir Geležinis Golemas',
  badge: '2 STALAS • 3 AUKŠTAI',
  theme: {
    primary: '#f59e0b',
    secondary: '#fbbf24',
    accent: '#38bdf8',
    bgTop: '#1f140d',
    bgMid: '#150f16',
    bgBot: '#090914'
  },
  difficulty: '★★☆ Vidutinis',
  gravity: 900,
  unlockCost: 3000,
  secretRoom: 'gear_vault',

  missions: [
    {
      id: 'w1_charge',
      step: 1,
      type: 'charge',
      title: 'Įkrauk energiją',
      desc: 'Numušk 4 krumpliaračių taikinius arba uždek B-U-B-I-A-I juostas!',
      goal: 4,
      bonus: 750
    },
    {
      id: 'w2_ramps',
      step: 2,
      type: 'ramps',
      title: 'Pakilk į orbitą',
      desc: '2 kartus pravažiuok varinių vamzdžių rampas į 3 aukštą!',
      goal: 2,
      bonus: 1150
    },
    {
      id: 'w3_portal',
      step: 3,
      type: 'secret_portal',
      title: 'Atrakink slaptą kambarį',
      desc: 'Pataikyk į žalią Požeminio Rūsio Liuką 3 aukšte!',
      goal: 1,
      bonus: 1400
    },
    {
      id: 'w4_boss',
      step: 4,
      type: 'boss',
      title: 'Geležinio Golemo Bosas',
      desc: 'Pataikyk pro besisukantį skydą į Geležinį Golemą (6 smūgiai) → WIZARD MODE!',
      goal: 6,
      bonus: 3000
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

      // 3 AUKŠTAS: B-U-B-I-A-I takelių skirtukai
      { x1: 214, y1: 112, x2: 214, y2: 175, restitution: 0.55, color: '#fbbf24' },
      { x1: 293, y1: 95, x2: 293, y2: 160, restitution: 0.55, color: '#fbbf24' },
      { x1: 372, y1: 88, x2: 372, y2: 155, restitution: 0.55, color: '#fbbf24' },
      { x1: 451, y1: 95, x2: 451, y2: 160, restitution: 0.55, color: '#fbbf24' },
      { x1: 530, y1: 112, x2: 530, y2: 175, restitution: 0.55, color: '#fbbf24' },

      // 3 AUKŠTAS: kreiptuvai į viršutines varines menteles (tiksli liestinė)
      createFlipperGuideWall(flippers[4], 24, { restitution: 0.4, color: '#f59e0b' }),
      createFlipperGuideWall(flippers[5], 720, { restitution: 0.4, color: '#f59e0b' }),

      // 2 AUKŠTAS: kreiptuvai į vidurines varines menteles (tiksli liestinė)
      createFlipperGuideWall(flippers[2], 24, { restitution: 0.4, color: '#fb923c' }),
      createFlipperGuideWall(flippers[3], 720, { restitution: 0.4, color: '#fb923c' }),

      // 1 AUKŠTAS: kreiptuvai į apatines varines menteles (tiksli liestinė)
      createFlipperGuideWall(flippers[0], 24, { restitution: 0.36, color: '#f59e0b' }),
      createFlipperGuideWall(flippers[1], 720, { restitution: 0.36, color: '#f59e0b' })
    ],

    flippers,

    gears: [
      { id: 'wg_center', x: 372, y: 1055, radius: 54, teeth: 12, toothHeight: 9, omega: 1.75, color: '#f59e0b' }
    ],

    bumpers: [
      // 3 AUKŠTAS (2 Teslos ritės šalia Golemo)
      { id: 'wb3_l', x: 205, y: 425, radius: 24, impulse: 730, score: 150, color: '#38bdf8', label: '⚡' },
      { id: 'wb3_r', x: 540, y: 425, radius: 24, impulse: 730, score: 150, color: '#38bdf8', label: '⚡' },
      // 2 AUKŠTAS (5 žalvario ir Teslos ritės aplink centrinį krumpliaratį)
      { id: 'wb2_top', x: 372, y: 855, radius: 24, impulse: 750, score: 140, color: '#38bdf8', label: '140' },
      { id: 'wb2_tl', x: 208, y: 910, radius: 25, impulse: 740, score: 140, color: '#fbbf24', label: '140' },
      { id: 'wb2_tr', x: 536, y: 910, radius: 25, impulse: 740, score: 140, color: '#fbbf24', label: '140' },
      { id: 'wb2_bl', x: 195, y: 1140, radius: 25, impulse: 740, score: 140, color: '#f97316', label: '140' },
      { id: 'wb2_br', x: 550, y: 1140, radius: 25, impulse: 740, score: 140, color: '#f97316', label: '140' },
      // 1 AUKŠTAS (2 žalvariniai bamperiai)
      { id: 'wb1_l', x: 290, y: 1660, radius: 24, impulse: 700, score: 120, color: '#fbbf24', label: '120' },
      { id: 'wb1_r', x: 455, y: 1660, radius: 24, impulse: 700, score: 120, color: '#fbbf24', label: '120' }
    ],

    slingshots: [
      { id: 'ws_l', p0: { x: 118, y: 1765 }, p1: { x: 204, y: 1922 }, p2: { x: 114, y: 1876 }, impulse: 620, score: 85, color: '#f59e0b' },
      { id: 'ws_r', p0: { x: 626, y: 1765 }, p1: { x: 540, y: 1922 }, p2: { x: 630, y: 1876 }, impulse: 620, score: 85, color: '#f59e0b' }
    ],

    dropTargets: [
      // 1 aukštas: 4 krumpliaračių taikiniai dešinėje
      { id: 'wdt_1', groupId: 'gear_bank_1', x1: 599, y1: 1510, x2: 616, y2: 1555, score: 160, groupBonus: 600, color: '#fbbf24' },
      { id: 'wdt_2', groupId: 'gear_bank_1', x1: 619, y1: 1562, x2: 636, y2: 1607, score: 160, groupBonus: 600, color: '#fbbf24' },
      { id: 'wdt_3', groupId: 'gear_bank_1', x1: 639, y1: 1614, x2: 656, y2: 1659, score: 160, groupBonus: 600, color: '#fbbf24' },
      { id: 'wdt_4', groupId: 'gear_bank_1', x1: 659, y1: 1666, x2: 676, y2: 1711, score: 160, groupBonus: 600, color: '#fbbf24' },
      // 2 aukštas: 3 variniai taikiniai kairėje
      { id: 'wdt_5', groupId: 'gear_bank_2', x1: 64, y1: 970, x2: 84, y2: 1020, score: 170, groupBonus: 600, color: '#38bdf8' },
      { id: 'wdt_6', groupId: 'gear_bank_2', x1: 64, y1: 1030, x2: 84, y2: 1080, score: 170, groupBonus: 600, color: '#38bdf8' },
      { id: 'wdt_7', groupId: 'gear_bank_2', x1: 64, y1: 1090, x2: 84, y2: 1140, score: 170, groupBonus: 600, color: '#38bdf8' }
    ],

    rollovers: [
      { id: 'wro_1', groupId: 'bubiai', x: 175, y: 150, radius: 16, score: 65, groupBonus: 600, label: 'B', color: '#fbbf24' },
      { id: 'wro_2', groupId: 'bubiai', x: 254, y: 135, radius: 16, score: 65, groupBonus: 600, label: 'U', color: '#fbbf24' },
      { id: 'wro_3', groupId: 'bubiai', x: 333, y: 125, radius: 16, score: 65, groupBonus: 600, label: 'B', color: '#fbbf24' },
      { id: 'wro_4', groupId: 'bubiai', x: 412, y: 125, radius: 16, score: 65, groupBonus: 600, label: 'I', color: '#fbbf24' },
      { id: 'wro_5', groupId: 'bubiai', x: 491, y: 135, radius: 16, score: 65, groupBonus: 600, label: 'A', color: '#fbbf24' },
      { id: 'wro_6', groupId: 'bubiai', x: 570, y: 150, radius: 16, score: 65, groupBonus: 600, label: 'I', color: '#fbbf24' }
    ],

    spinners: [
      { id: 'wsp_brass', x: 372, y: 1255, width: 66, angle: 0, scorePerRev: 55, color: '#fbbf24' }
    ],

    sinkholes: [
      // 1 aukštas – Viktorinos Seifo anga
      {
        id: 'wsh_quiz',
        x: 118,
        y: 1575,
        radius: 23,
        holdTime: 0.6,
        ejectAngle: 0.85,
        ejectSpeed: 740,
        score: 280,
        mode: 'quiz',
        color: '#38bdf8',
        label: 'SEIFAS'
      },
      // 3 aukštas – Požeminio Rūsio Liukas
      {
        id: 'wsh_secret',
        x: 125,
        y: 480,
        radius: 25,
        holdTime: 0.5,
        ejectAngle: 0.72,
        ejectSpeed: 740,
        score: 450,
        mode: 'secret_portal',
        color: '#22c55e',
        label: 'RŪSIO LIUKAS'
      }
    ],

    // Dviguba varinių vamzdžių rampa
    ramps: [
      {
        id: 'ramp_copper_l',
        name: 'Kairysis Varinis Vamzdis',
        color: '#f59e0b',
        width: 48,
        score: 400,
        entry: { x: 155, y: 1445, radius: 34, minSpeed: 240, dirX: 0, dirY: -1 },
        exit: { x: 270, y: 565, radius: 34 },
        points: [
          { x: 155, y: 1455 },
          { x: 132, y: 1260 },
          { x: 128, y: 1030 },
          { x: 148, y: 810 },
          { x: 205, y: 635 },
          { x: 270, y: 565 }
        ]
      },
      {
        id: 'ramp_copper_r',
        name: 'Dešinysis Varinis Vamzdis',
        color: '#fb923c',
        width: 48,
        score: 400,
        entry: { x: 590, y: 1445, radius: 34, minSpeed: 240, dirX: 0, dirY: -1 },
        exit: { x: 474, y: 565, radius: 34 },
        points: [
          { x: 590, y: 1455 },
          { x: 612, y: 1260 },
          { x: 616, y: 1030 },
          { x: 595, y: 810 },
          { x: 540, y: 635 },
          { x: 474, y: 565 }
        ]
      }
    ],

    boss: {
      id: 'boss_golem',
      name: 'Geležinis Golemas',
      type: 'golem',
      x: 372,
      y: 335,
      radius: 42,
      maxHp: 6,
      shieldArc: 1.35,
      shieldSpeed: 1.85,
      scorePerHit: 450,
      defeatBonus: 3000,
      color: '#f97316'
    }
  }
};
