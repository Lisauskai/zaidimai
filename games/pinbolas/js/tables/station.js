// ==================== 1 STALAS: „ANTIGRAVITACIJOS STOTIS“ ====================
import { createStandardCabinet, createFlipperGuideWall } from '../physics.js?v=20261207h';

const cabinet = createStandardCabinet('#38bdf8');

const flippers = [
  // 1 AUKŠTAS
  { id: 's_f1_l', side: 'left', floor: 1, x: 236, y: 2035, length: 116, baseRadius: 14, tipRadius: 8, restAngle: 0.42, activeAngle: -0.56, upSpeed: 25, downSpeed: 18, restitution: 0.76, color: '#38bdf8' },
  { id: 's_f1_r', side: 'right', floor: 1, x: 508, y: 2035, length: 116, baseRadius: 14, tipRadius: 8, restAngle: Math.PI - 0.42, activeAngle: Math.PI + 0.56, upSpeed: 25, downSpeed: 18, restitution: 0.76, color: '#38bdf8' },
  // 2 AUKŠTAS
  { id: 's_f2_l', side: 'left', floor: 2, x: 212, y: 1390, length: 104, baseRadius: 13, tipRadius: 7, restAngle: 0.45, activeAngle: -0.52, upSpeed: 25, downSpeed: 18, restitution: 0.74, color: '#a78bfa' },
  { id: 's_f2_r', side: 'right', floor: 2, x: 528, y: 1390, length: 104, baseRadius: 13, tipRadius: 7, restAngle: Math.PI - 0.45, activeAngle: Math.PI + 0.52, upSpeed: 25, downSpeed: 18, restitution: 0.74, color: '#a78bfa' },
  // 3 AUKŠTAS
  { id: 's_f3_l', side: 'left', floor: 3, x: 212, y: 670, length: 104, baseRadius: 13, tipRadius: 7, restAngle: 0.45, activeAngle: -0.52, upSpeed: 25, downSpeed: 18, restitution: 0.74, color: '#34d399' },
  { id: 's_f3_r', side: 'right', floor: 3, x: 528, y: 670, length: 104, baseRadius: 13, tipRadius: 7, restAngle: Math.PI - 0.45, activeAngle: Math.PI + 0.52, upSpeed: 25, downSpeed: 18, restitution: 0.74, color: '#34d399' }
];

export const STATION_TABLE = {
  id: 'station',
  name: 'Antigravitacijos Stotis',
  subtitle: 'Kosminė stotis su Gravitacijos Šuliniu, Kickback apsauga ir Plazmos Reaktoriumi',
  badge: '1 STALAS • 3 AUKŠTAI',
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

  missions: [
    {
      id: 'm1_charge',
      step: 1,
      type: 'charge',
      title: 'Įkrauk energiją',
      desc: 'Numušk 3 energijos skydo taikinius arba pervažiuok A-N-T-I juostas!',
      goal: 3,
      bonus: 600
    },
    {
      id: 'm2_orbit',
      step: 2,
      type: 'ramps',
      title: 'Pakilk į orbitą',
      desc: '2 kartus pravažiuok kairiąją arba dešiniąją stiklinę rampą į 3 aukštą!',
      goal: 2,
      bonus: 1000
    },
    {
      id: 'm3_portal',
      step: 3,
      type: 'secret_portal',
      title: 'Atrakink slaptą kambarį',
      desc: 'Pataikyk į žaliai švytintį Nulinės Gravitacijos Portalą 3 aukšte!',
      goal: 1,
      bonus: 1200
    },
    {
      id: 'm4_boss',
      step: 4,
      type: 'boss',
      title: 'Plazmos Reaktoriaus Bosas',
      desc: 'Sunaikink 3 aukšto Plazmos Reaktoriaus skydus (6 smūgiai) → WIZARD MODE!',
      goal: 6,
      bonus: 2500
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

      // 3 AUKŠTAS: A-N-T-I juostų skirtukai
      { x1: 215, y1: 100, x2: 215, y2: 170, restitution: 0.55, color: '#34d399' },
      { x1: 320, y1: 100, x2: 320, y2: 170, restitution: 0.55, color: '#34d399' },
      { x1: 425, y1: 100, x2: 425, y2: 170, restitution: 0.55, color: '#34d399' },
      { x1: 530, y1: 100, x2: 530, y2: 170, restitution: 0.55, color: '#34d399' },

      // 3 AUKŠTAS: kreipiamieji bėgiai link 3-io aukšto mentelių (tiksli liestinė)
      createFlipperGuideWall(flippers[4], 24, { restitution: 0.4, color: '#34d399' }),
      createFlipperGuideWall(flippers[5], 720, { restitution: 0.4, color: '#34d399' }),

      // 2 AUKŠTAS: kreipiamieji bėgiai link 2-o aukšto mentelių (tiksli liestinė)
      createFlipperGuideWall(flippers[2], 24, { restitution: 0.4, color: '#818cf8' }),
      createFlipperGuideWall(flippers[3], 720, { restitution: 0.4, color: '#818cf8' }),

      // 1 AUKŠTAS: Kickback kairysis apsauginis koridorius (platus tarpas iki bėgio)
      { x1: 72, y1: 1720, x2: 72, y2: 1855, restitution: 0.45, color: '#38bdf8' },

      // 1 AUKŠTAS: pagrindinių apatinių mentelių kreiptuvai (tiksli liestinė)
      createFlipperGuideWall(flippers[0], 24, { restitution: 0.36, color: '#38bdf8' }),
      createFlipperGuideWall(flippers[1], 720, { restitution: 0.36, color: '#38bdf8' })
    ],

    flippers,

    bumpers: [
      // 3 AUKŠTAS (2 orbitiniai bamperiai šalia Boso)
      { id: 'sb3_l', x: 210, y: 375, radius: 25, impulse: 720, score: 150, color: '#34d399', label: '150' },
      { id: 'sb3_r', x: 535, y: 375, radius: 25, impulse: 720, score: 150, color: '#34d399', label: '150' },
      // 2 AUKŠTAS (4 plazmos bamperių klasteris aplink Gravitacijos Šulinį)
      { id: 'sb2_tl', x: 230, y: 920, radius: 26, impulse: 740, score: 130, color: '#f472b6', label: '130' },
      { id: 'sb2_tr', x: 512, y: 920, radius: 26, impulse: 740, score: 130, color: '#38bdf8', label: '130' },
      { id: 'sb2_bl', x: 245, y: 1145, radius: 26, impulse: 740, score: 130, color: '#a78bfa', label: '130' },
      { id: 'sb2_br', x: 500, y: 1145, radius: 26, impulse: 740, score: 130, color: '#fbbf24', label: '130' },
      // 1 AUKŠTAS (2 apatiniai plazmos bamperiai)
      { id: 'sb1_l', x: 295, y: 1660, radius: 24, impulse: 690, score: 110, color: '#38bdf8', label: '110' },
      { id: 'sb1_r', x: 448, y: 1660, radius: 24, impulse: 690, score: 110, color: '#f472b6', label: '110' }
    ],

    slingshots: [
      { id: 'ss_l', p0: { x: 118, y: 1765 }, p1: { x: 204, y: 1922 }, p2: { x: 114, y: 1876 }, impulse: 610, score: 80, color: '#38bdf8' },
      { id: 'ss_r', p0: { x: 626, y: 1765 }, p1: { x: 540, y: 1922 }, p2: { x: 630, y: 1876 }, impulse: 610, score: 80, color: '#f472b6' }
    ],

    kickbacks: [
      { id: 'kb_left', x: 25, y: 1735, w: 46, h: 120, impulseY: -1350, impulseX: 85, rechargeTime: 5, score: 150, color: '#38bdf8' }
    ],

    dropTargets: [
      // 1 aukštas – 3 energijos skydo taikiniai dešinėje
      { id: 'sdt_1', groupId: 'shield_1', x1: 609, y1: 1535, x2: 629, y2: 1585, score: 150, groupBonus: 500, color: '#38bdf8' },
      { id: 'sdt_2', groupId: 'shield_1', x1: 632, y1: 1595, x2: 652, y2: 1645, score: 150, groupBonus: 500, color: '#38bdf8' },
      { id: 'sdt_3', groupId: 'shield_1', x1: 655, y1: 1655, x2: 675, y2: 1705, score: 150, groupBonus: 500, color: '#38bdf8' },
      // 2 aukštas – 3 papildomi taikiniai kairėje
      { id: 'sdt_4', groupId: 'shield_2', x1: 66, y1: 990, x2: 86, y2: 1040, score: 160, groupBonus: 550, color: '#fbbf24' },
      { id: 'sdt_5', groupId: 'shield_2', x1: 66, y1: 1050, x2: 86, y2: 1100, score: 160, groupBonus: 550, color: '#fbbf24' },
      { id: 'sdt_6', groupId: 'shield_2', x1: 66, y1: 1110, x2: 86, y2: 1160, score: 160, groupBonus: 550, color: '#fbbf24' }
    ],

    rollovers: [
      { id: 'sro_a', groupId: 'anti', x: 267, y: 135, radius: 17, score: 70, groupBonus: 500, label: 'A', color: '#34d399' },
      { id: 'sro_n', groupId: 'anti', x: 372, y: 135, radius: 17, score: 70, groupBonus: 500, label: 'N', color: '#38bdf8' },
      { id: 'sro_t', groupId: 'anti', x: 477, y: 135, radius: 17, score: 70, groupBonus: 500, label: 'T', color: '#a78bfa' },
      { id: 'sro_i', groupId: 'anti', x: 575, y: 160, radius: 17, score: 70, groupBonus: 500, label: 'I', color: '#f472b6' }
    ],

    spinners: [
      { id: 'ssp_turb', x: 372, y: 825, width: 64, angle: 0, scorePerRev: 50, color: '#22d3ee' }
    ],

    sinkholes: [
      // 1 aukštas – Viktorinos Kapsulės anga
      {
        id: 'ssh_quiz',
        x: 118,
        y: 1565,
        radius: 23,
        holdTime: 0.6,
        ejectAngle: 0.85,
        ejectSpeed: 740,
        score: 250,
        mode: 'quiz',
        color: '#fbbf24',
        label: 'VIKTORINA'
      },
      // 3 aukštas – Nulinės Gravitacijos Portalas (Slaptas kambarys)
      {
        id: 'ssh_secret',
        x: 615,
        y: 470,
        radius: 25,
        holdTime: 0.5,
        ejectAngle: Math.PI * 0.72,
        ejectSpeed: 720,
        score: 400,
        mode: 'secret_portal',
        color: '#22c55e',
        label: '0G PORTALAS'
      }
    ],

    // 2 skaidrios stiklinės rampos į 3 aukštą
    ramps: [
      {
        id: 'ramp_left_orbit',
        name: 'Kairioji Orbitos Rampa',
        color: '#38bdf8',
        width: 48,
        score: 380,
        entry: { x: 150, y: 1445, radius: 34, minSpeed: 240, dirX: 0, dirY: -1 },
        exit: { x: 275, y: 555, radius: 34 },
        points: [
          { x: 150, y: 1455 },
          { x: 138, y: 1260 },
          { x: 138, y: 1030 },
          { x: 155, y: 815 },
          { x: 205, y: 635 },
          { x: 275, y: 555 }
        ]
      },
      {
        id: 'ramp_right_orbit',
        name: 'Dešinioji Orbitos Rampa',
        color: '#34d399',
        width: 48,
        score: 380,
        entry: { x: 592, y: 1445, radius: 34, minSpeed: 240, dirX: 0, dirY: -1 },
        exit: { x: 468, y: 555, radius: 34 },
        points: [
          { x: 592, y: 1455 },
          { x: 604, y: 1260 },
          { x: 604, y: 1030 },
          { x: 585, y: 815 },
          { x: 535, y: 635 },
          { x: 468, y: 555 }
        ]
      }
    ],

    gravityZones: [
      {
        id: 'sgz_low',
        x: 185,
        y: 855,
        w: 375,
        h: 340,
        gx: 0,
        gy: 210,
        layer: 0,
        label: 'GRAVITACIJOS ŠULINYS (0.25G)',
        color: 'rgba(56, 189, 248, 0.11)'
      }
    ],

    magnets: [
      {
        id: 'smag_well',
        x: 372,
        y: 1030,
        radius: 135,
        strength: 400,
        mode: 'vortex',
        active: true,
        layer: 0,
        color: '#22d3ee'
      }
    ],

    boss: {
      id: 'boss_reactor',
      name: 'Plazmos Reaktorius',
      type: 'reactor',
      x: 372,
      y: 315,
      radius: 42,
      maxHp: 6,
      scorePerHit: 400,
      defeatBonus: 2500,
      color: '#f43f5e'
    }
  }
};
