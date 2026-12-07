// ==================== BANDOMASIS 3 AUKŠTŲ STALAS: „STOTIS ALPHA“ ====================
import { arcToSegments, TABLE_WIDTH, TABLE_HEIGHT } from '../physics.js?v=20261122b';

const topArch = arcToSegments(400, 260, 376, 232, Math.PI, Math.PI * 2, 32, {
  restitution: 0.52,
  friction: 0.015,
  isArch: true,
  color: '#38bdf8'
});

export const TEST_TABLE = {
  id: 'stotis_alpha',
  name: 'Stotis Alpha',
  subtitle: '3 aukštų antigravitacinis bandomasis stalas',
  badge: '1 STALAS • 3 AUKŠTAI',
  themeColor: '#38bdf8',
  width: TABLE_WIDTH,
  height: TABLE_HEIGHT,
  drainY: 2185,
  gravityY: 880,

  plunger: {
    x: 748,
    y: 2070,
    laneLeft: 720,
    laneRight: 776,
    laneTop: 280,
    restY: 2070,
    maxPull: 115,
    minLaunchSpeed: 1150,
    maxLaunchSpeed: 2350
  },

  walls: [
    ...topArch,

    // Išorinės kabinos sienos
    { x1: 24, y1: 260, x2: 24, y2: 2140, restitution: 0.48, color: '#38bdf8' },
    { x1: 776, y1: 260, x2: 776, y2: 2140, restitution: 0.48, color: '#38bdf8' },

    // Spyruoklės takelis (Plunger lane)
    { x1: 720, y1: 290, x2: 720, y2: 2120, restitution: 0.45, color: '#818cf8' },
    { x1: 720, y1: 2120, x2: 776, y2: 2120, restitution: 0.3, color: '#818cf8' },

    // 3 AUKŠTAS: viršutiniai juostų skirtukai
    { x1: 230, y1: 105, x2: 230, y2: 175, restitution: 0.55, color: '#34d399' },
    { x1: 330, y1: 105, x2: 330, y2: 175, restitution: 0.55, color: '#34d399' },
    { x1: 430, y1: 105, x2: 430, y2: 175, restitution: 0.55, color: '#34d399' },
    { x1: 530, y1: 105, x2: 530, y2: 175, restitution: 0.55, color: '#34d399' },

    // 3 AUKŠTAS: kreipiamieji bėgiai link 3-io aukšto mentelių
    { x1: 24, y1: 540, x2: 212, y2: 665, restitution: 0.42, color: '#38bdf8' },
    { x1: 720, y1: 540, x2: 528, y2: 665, restitution: 0.42, color: '#38bdf8' },

    // 2 AUKŠTAS: kairiojo suktuko koridoriaus sienelė
    { x1: 168, y1: 845, x2: 168, y2: 1045, restitution: 0.5, color: '#c084fc' },

    // 2 AUKŠTAS: kreipiamieji bėgiai link 2-o aukšto mentelių
    { x1: 24, y1: 1265, x2: 212, y2: 1390, restitution: 0.42, color: '#818cf8' },
    { x1: 720, y1: 1265, x2: 528, y2: 1390, restitution: 0.42, color: '#818cf8' },

    // 1 AUKŠTAS: pagrindinių apatinių mentelių kreiptuvai ir dugno piltuvas
    { x1: 24, y1: 1890, x2: 236, y2: 2035, restitution: 0.38, color: '#38bdf8' },
    { x1: 720, y1: 1890, x2: 508, y2: 2035, restitution: 0.38, color: '#38bdf8' },
    { x1: 24, y1: 2140, x2: 245, y2: 2210, restitution: 0.3, color: '#1e293b' },
    { x1: 720, y1: 2140, x2: 500, y2: 2210, restitution: 0.3, color: '#1e293b' }
  ],

  oneWayGates: [
    {
      x1: 720,
      y1: 290,
      x2: 776,
      y2: 260,
      allowDir: { x: -0.47, y: -0.88 },
      restitution: 0.45,
      layer: 0
    }
  ],

  flippers: [
    // 1 AUKŠTAS (pagrindinės apatinės mentelės)
    {
      id: 'f1_left',
      side: 'left',
      floor: 1,
      x: 236,
      y: 2035,
      length: 116,
      baseRadius: 14,
      tipRadius: 8,
      restAngle: 0.42,
      activeAngle: -0.56,
      upSpeed: 25,
      downSpeed: 18,
      restitution: 0.76,
      color: '#38bdf8'
    },
    {
      id: 'f1_right',
      side: 'right',
      floor: 1,
      x: 508,
      y: 2035,
      length: 116,
      baseRadius: 14,
      tipRadius: 8,
      restAngle: Math.PI - 0.42,
      activeAngle: Math.PI + 0.56,
      upSpeed: 25,
      downSpeed: 18,
      restitution: 0.76,
      color: '#38bdf8'
    },
    // 2 AUKŠTAS (vidurinės mentelės)
    {
      id: 'f2_left',
      side: 'left',
      floor: 2,
      x: 212,
      y: 1390,
      length: 104,
      baseRadius: 13,
      tipRadius: 7,
      restAngle: 0.45,
      activeAngle: -0.52,
      upSpeed: 25,
      downSpeed: 18,
      restitution: 0.74,
      color: '#a78bfa'
    },
    {
      id: 'f2_right',
      side: 'right',
      floor: 2,
      x: 528,
      y: 1390,
      length: 104,
      baseRadius: 13,
      tipRadius: 7,
      restAngle: Math.PI - 0.45,
      activeAngle: Math.PI + 0.52,
      upSpeed: 25,
      downSpeed: 18,
      restitution: 0.74,
      color: '#a78bfa'
    },
    // 3 AUKŠTAS (viršutinės mentelės)
    {
      id: 'f3_left',
      side: 'left',
      floor: 3,
      x: 212,
      y: 665,
      length: 104,
      baseRadius: 13,
      tipRadius: 7,
      restAngle: 0.45,
      activeAngle: -0.52,
      upSpeed: 25,
      downSpeed: 18,
      restitution: 0.74,
      color: '#34d399'
    },
    {
      id: 'f3_right',
      side: 'right',
      floor: 3,
      x: 528,
      y: 665,
      length: 104,
      baseRadius: 13,
      tipRadius: 7,
      restAngle: Math.PI - 0.45,
      activeAngle: Math.PI + 0.52,
      upSpeed: 25,
      downSpeed: 18,
      restitution: 0.74,
      color: '#34d399'
    }
  ],

  bumpers: [
    // 3 AUKŠTAS
    { id: 'b3_l', x: 285, y: 310, radius: 30, impulse: 720, score: 120, color: '#f472b6', label: '120' },
    { id: 'b3_r', x: 475, y: 310, radius: 30, impulse: 720, score: 120, color: '#38bdf8', label: '120' },
    { id: 'b3_c', x: 380, y: 420, radius: 32, impulse: 760, score: 150, color: '#fbbf24', label: '150' },
    // 1 AUKŠTAS
    { id: 'b1_l', x: 255, y: 1610, radius: 28, impulse: 680, score: 100, color: '#34d399', label: '100' },
    { id: 'b1_r', x: 485, y: 1610, radius: 28, impulse: 680, score: 100, color: '#a78bfa', label: '100' }
  ],

  slingshots: [
    {
      id: 'sling_left',
      p0: { x: 112, y: 1785 },
      p1: { x: 196, y: 1915 },
      p2: { x: 104, y: 1915 },
      impulse: 600,
      score: 75,
      color: '#38bdf8'
    },
    {
      id: 'sling_right',
      p0: { x: 628, y: 1785 },
      p1: { x: 544, y: 1915 },
      p2: { x: 636, y: 1915 },
      impulse: 600,
      score: 75,
      color: '#f472b6'
    }
  ],

  dropTargets: [
    { id: 'dt_1', groupId: 'alpha_bank', x1: 632, y1: 865, x2: 648, y2: 915, score: 150, groupBonus: 500, color: '#fbbf24' },
    { id: 'dt_2', groupId: 'alpha_bank', x1: 652, y1: 925, x2: 668, y2: 975, score: 150, groupBonus: 500, color: '#fbbf24' },
    { id: 'dt_3', groupId: 'alpha_bank', x1: 672, y1: 985, x2: 688, y2: 1035, score: 150, groupBonus: 500, color: '#fbbf24' }
  ],

  rollovers: [
    { id: 'ro_a', groupId: 'ant', x: 280, y: 140, radius: 18, score: 60, groupBonus: 400, label: 'A', color: '#34d399' },
    { id: 'ro_n', groupId: 'ant', x: 380, y: 140, radius: 18, score: 60, groupBonus: 400, label: 'N', color: '#38bdf8' },
    { id: 'ro_t', groupId: 'ant', x: 480, y: 140, radius: 18, score: 60, groupBonus: 400, label: 'T', color: '#f472b6' }
  ],

  spinners: [
    { id: 'sp_orbit', x: 96, y: 940, width: 64, angle: 0, scorePerRev: 45, color: '#c084fc' }
  ],

  sinkholes: [
    {
      id: 'sh_orbit',
      x: 132,
      y: 345,
      radius: 22,
      holdTime: 0.6,
      ejectAngle: 1.05,
      ejectSpeed: 740,
      score: 250,
      mode: 'eject',
      color: '#a855f7',
      label: 'PORTALAS'
    }
  ],

  // Dviaukštė stiklinė rampa (layer 0 -> layer 1 -> layer 0)
  ramps: [
    {
      id: 'ramp_sky',
      name: 'Kosminė Rampa',
      color: '#22d3ee',
      width: 52,
      score: 350,
      entry: { x: 585, y: 1445, radius: 34, minSpeed: 260, dirX: 0, dirY: -1 },
      exit: { x: 135, y: 1520, radius: 36 },
      points: [
        { x: 585, y: 1460 },
        { x: 585, y: 1320 },
        { x: 572, y: 1140 },
        { x: 518, y: 950 },
        { x: 418, y: 830 },
        { x: 288, y: 838 },
        { x: 192, y: 945 },
        { x: 145, y: 1120 },
        { x: 135, y: 1330 },
        { x: 135, y: 1520 }
      ]
    }
  ],

  gravityZones: [
    {
      id: 'gz_antigrav',
      x: 130,
      y: 790,
      w: 470,
      h: 340,
      gx: 0,
      gy: 170,
      layer: 0,
      label: 'ANTIGRAVITACIJA (0.2G)',
      color: 'rgba(56, 189, 248, 0.12)'
    }
  ],

  magnets: [
    {
      id: 'mag_vortex',
      x: 372,
      y: 965,
      radius: 130,
      strength: 380,
      mode: 'vortex',
      active: true,
      layer: 0,
      color: '#22d3ee'
    }
  ]
};
