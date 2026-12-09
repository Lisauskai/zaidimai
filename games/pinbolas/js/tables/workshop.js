// ==================== 2 STALAS: „BUBIŲ IŠRADĖJO DIRBTUVĖS“ (3 AUKŠTŲ MECHANINIS BOKŠTAS • 800×1880) ====================
import { createStandardCabinet, createFlipperGuideWall } from '../physics.js?v=20261209b';

const cabinet = createStandardCabinet('#f59e0b', 800, 1880);

const flippers = [
  // 1 AUKŠTAS (2 apatinės varinės mentelės su iššokančiu Center Post tarp jų)
  { id: 'w_f1_l', side: 'left', floor: 1, x: 236, y: 1715, length: 116, baseRadius: 14, tipRadius: 8, restAngle: 0.42, activeAngle: -0.56, upSpeed: 25, downSpeed: 18, restitution: 0.76, color: '#f59e0b' },
  { id: 'w_f1_r', side: 'right', floor: 1, x: 508, y: 1715, length: 116, baseRadius: 14, tipRadius: 8, restAngle: Math.PI - 0.42, activeAngle: Math.PI + 0.56, upSpeed: 25, downSpeed: 18, restitution: 0.76, color: '#f59e0b' },
  // 2 AUKŠTAS (1 kairioji vidurinė mentelė šūviams į dešinįjį Įkalinto kamuoliuko varpo takelį!)
  { id: 'w_f2_l', side: 'left', floor: 2, x: 148, y: 1245, length: 112, baseRadius: 13, tipRadius: 7, restAngle: 0.45, activeAngle: -0.52, upSpeed: 26, downSpeed: 18, restitution: 0.76, color: '#fb923c' },
  // 3 AUKŠTAS (2 viršutinės mentelės priešais Geležinį Golemą)
  { id: 'w_f3_l', side: 'left', floor: 3, x: 218, y: 665, length: 104, baseRadius: 13, tipRadius: 7, restAngle: 0.45, activeAngle: -0.52, upSpeed: 25, downSpeed: 18, restitution: 0.74, color: '#fbbf24' },
  { id: 'w_f3_r', side: 'right', floor: 3, x: 526, y: 665, length: 104, baseRadius: 13, tipRadius: 7, restAngle: Math.PI - 0.45, activeAngle: Math.PI + 0.52, upSpeed: 25, downSpeed: 18, restitution: 0.74, color: '#fbbf24' }
];

const leftInlaneGuide = createFlipperGuideWall(flippers[0], 70, { restitution: 0.36, color: '#f59e0b' });

export const WORKSHOP_TABLE = {
  id: 'workshop',
  name: 'Bubių Išradėjo Dirbtuvės',
  subtitle: 'Kompaktiškas 3 aukštų bokštas (800×1880): Garvežys ant tilto, Center Post, Kickback, Įkalintas kamuoliukas ir Krumpliaračiai',
  badge: '2 STALAS • 3 AUKŠTŲ BOKŠTAS',
  floorZones: [
    { id: 3, name: '3 aukštas (Laboratorija)', shortLabel: '3A', yMin: 0, yMax: 720, color: '#34d399' },
    { id: 2, name: '2 aukštas (Dirbtuvės)', shortLabel: '2A', yMin: 720, yMax: 1275, color: '#a78bfa' },
    { id: 1, name: '1 aukštas (Pagrindas)', shortLabel: '1A', yMin: 1275, yMax: 1880, color: '#f59e0b' }
  ],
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
  unlockCost: 100000,
  secretRoom: 'gear_vault',
  secretRooms: ['gear_vault', 'train_tunnel'],

  missions: [
    {
      id: 'w1_charge',
      step: 1,
      type: 'charge',
      title: 'Įkrauk mechanizmą',
      desc: 'Numušk 4 varinius taikinius, uždek B-U-B-I-A-I arba paskambink Varpu!',
      goal: 4,
      bonus: 750
    },
    {
      id: 'w2_ramps',
      step: 2,
      type: 'ramps',
      title: 'Spiralinis vamzdis',
      desc: '2 kartus pakilk kairiuoju Spiralinio vamzdžio bėgiu į 3 aukštą!',
      goal: 2,
      bonus: 1150
    },
    {
      id: 'w3_portal',
      step: 3,
      type: 'secret_portal',
      title: 'Atverk Slaptąjį Seifą',
      desc: 'Pataikyk į žalią Slaptojo Seifo liuką 3 aukšto dešinėje!',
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
    height: 1880,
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

      // 3 AUKŠTAS: kreiptuvai į viršutines varines menteles
      createFlipperGuideWall(flippers[3], 24, { restitution: 0.4, color: '#f59e0b' }),
      createFlipperGuideWall(flippers[4], 720, { restitution: 0.4, color: '#f59e0b' }),

      // 2 AUKŠTAS: kairysis kreiptuvas į vidurinę mentelę K3 (palieka šoninio numetimo kanalą į Kickback)
      createFlipperGuideWall(flippers[2], 80, { restitution: 0.38, color: '#fb923c' }),

      // 1 AUKŠTAS: dešinės pusės kreipiamasis bėgis prie greitojo suktuko link VARPAS / apatinių mentelių
      { x1: 545, y1: 1295, x2: 530, y2: 1415, restitution: 0.52, color: '#f59e0b' },

      // 1 AUKŠTAS: kairysis apsauginis Kickback koridorius (tiksliai sujungtas su kairiuoju inlane bėgiu)
      { x1: 70, y1: 1400, x2: 70, y2: leftInlaneGuide.y1, restitution: 0.45, color: '#f59e0b' },

      // 1 AUKŠTAS: kreiptuvai į apatines varines menteles (tiksli liestinė)
      leftInlaneGuide,
      createFlipperGuideWall(flippers[1], 720, { restitution: 0.36, color: '#f59e0b' })
    ],

    flippers,

    kickbacks: [
      { id: 'wkb_left', x: 25, y: 1415, w: 44, h: 125, impulseY: -1350, impulseX: 95, rechargeTime: 5, score: 150, color: '#f59e0b' }
    ],

    // Iššokantis apsauginis stulpelis tarp apatinių mentelių (15 sek. įkrovus 3 taikinius!)
    centerPost: {
      id: 'w_cpost',
      x: 372,
      y: 1768,
      radius: 15,
      duration: 15,
      chargeGoal: 3,
      impulse: 580,
      score: 80,
      color: '#fbbf24'
    },

    // Didelis besisukantis Žalvario Krumpliaratis centre
    gears: [
      { id: 'wg_center', x: 372, y: 1005, radius: 58, teeth: 14, toothHeight: 9, omega: 1.85, color: '#f59e0b' }
    ],

    // Garvežys su 2 vagonėliais ant 2-ojo aukšto tilto (3 smūgiai → „Garvežio Tunelis“!)
    movingToys: [
      {
        id: 'toy_train',
        kind: 'train',
        name: 'Bubių Garvežys',
        x: 372,
        y: 780,
        minX: 145,
        maxX: 598,
        width: 126,
        height: 34,
        wagons: 2,
        speed: 118,
        waveAmp: 0,
        waveFreq: 0,
        score: 550,
        impulse: 740,
        hitsRequired: 3,
        hitSteps: [3, 5, 7],
        roomCooldownDuration: 90,
        unlockRoomId: 'train_tunnel',
        color: '#f59e0b'
      }
    ],

    bumpers: [
      // 3 AUKŠTAS (2 Teslos ritės šalia Golemo)
      { id: 'wb3_l', x: 195, y: 420, radius: 24, impulse: 730, score: 150, color: '#38bdf8', label: '⚡' },
      { id: 'wb3_r', x: 548, y: 420, radius: 24, impulse: 730, score: 150, color: '#38bdf8', label: '⚡' },
      // 2 AUKŠTAS: 5 tankūs Teslos / Žalvario bamperiai taisyklingame penkiakampyje aplink Krumpliaratį
      { id: 'wb2_p0', x: 372, y: 850, radius: 24, impulse: 745, score: 140, color: '#38bdf8', label: '140' },
      { id: 'wb2_p1', x: 519, y: 957, radius: 24, impulse: 745, score: 140, color: '#fbbf24', label: '140' },
      { id: 'wb2_p2', x: 463, y: 1130, radius: 24, impulse: 745, score: 140, color: '#f97316', label: '140' },
      { id: 'wb2_p3', x: 281, y: 1130, radius: 24, impulse: 745, score: 140, color: '#f97316', label: '140' },
      { id: 'wb2_p4', x: 225, y: 957, radius: 24, impulse: 745, score: 140, color: '#fbbf24', label: '140' }
    ],

    // Dešinėje 2 aukšte – Įkalintas kamuoliukas su varpu (daugiklio takelis!)
    captiveBalls: [
      {
        id: 'w_captive_bell',
        x1: 552,
        y1: 1210,
        x2: 675,
        y2: 1120,
        radius: 13,
        laneWidth: 36,
        restT: 0.22,
        bellScore: 500,
        multBoost: 1,
        color: '#fbbf24',
        label: 'VARPAS'
      }
    ],

    // Įstriži slingshots su anti-ping-pong geometrija
    slingshots: [
      { id: 'ws_l', p0: { x: 112, y: 1470 }, p1: { x: 214, y: 1588 }, p2: { x: 108, y: 1578 }, impulse: 700, score: 85, color: '#f59e0b' },
      { id: 'ws_r', p0: { x: 632, y: 1470 }, p1: { x: 530, y: 1588 }, p2: { x: 636, y: 1578 }, impulse: 700, score: 85, color: '#f59e0b' }
    ],

    dropTargets: [
      // 1 aukštas dešinėje: 3 žalvariniai taikiniai (įkrauna centrinį stulpelį!)
      { id: 'wdt_1', groupId: 'gear_bank_1', x1: 635, y1: 1275, x2: 653, y2: 1317, score: 160, groupBonus: 600, color: '#fbbf24' },
      { id: 'wdt_2', groupId: 'gear_bank_1', x1: 653, y1: 1323, x2: 671, y2: 1365, score: 160, groupBonus: 600, color: '#fbbf24' },
      { id: 'wdt_3', groupId: 'gear_bank_1', x1: 671, y1: 1371, x2: 689, y2: 1413, score: 160, groupBonus: 600, color: '#fbbf24' },
      // 1 aukštas kairėje šalia RAMPA 1 IN: 3 varinių taikinių bankas (pastumtas dešiniau/žemiau >= 106 px šūvio koridoriui)
      { id: 'wdt_4', groupId: 'gear_bank_2', x1: 218, y1: 1372, x2: 244, y2: 1399, score: 170, groupBonus: 600, color: '#38bdf8' },
      { id: 'wdt_5', groupId: 'gear_bank_2', x1: 248, y1: 1404, x2: 274, y2: 1431, score: 170, groupBonus: 600, color: '#38bdf8' },
      { id: 'wdt_6', groupId: 'gear_bank_2', x1: 278, y1: 1436, x2: 304, y2: 1463, score: 170, groupBonus: 600, color: '#38bdf8' }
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
      { id: 'wsp_brass', x: 372, y: 1235, width: 66, angle: 0, scorePerRev: 55, color: '#fbbf24' },
      { id: 'wsp_gear_right', x: 595, y: 1355, width: 62, angle: -0.22, scorePerRev: 65, color: '#fbbf24' }
    ],

    sinkholes: [
      // Viktorinos anga: dešinėje 2 aukšte (visiškai atskirta nuo kairiojo Spiralinio vamzdžio!)
      {
        id: 'wsh_quiz',
        x: 632,
        y: 970,
        radius: 23,
        holdTime: 0.6,
        ejectAngle: 2.35,
        ejectSpeed: 740,
        score: 280,
        mode: 'quiz',
        initialCooldown: 35,
        quizCooldownDuration: 120,
        color: '#38bdf8',
        label: 'VIKTORINA'
      },
      // Slaptasis Seifas (3 aukšte dešinėje)
      {
        id: 'wsh_secret',
        x: 602,
        y: 495,
        radius: 25,
        holdTime: 0.5,
        ejectAngle: 2.38,
        ejectSpeed: 740,
        score: 450,
        mode: 'secret_portal',
        color: '#22c55e',
        label: 'SEIFAS'
      }
    ],

    // Unikalus kairysis Spiralinis vamzdžio bėgis į 3 aukštą (glaudžiai palei kairiąją sienelę, atviras K3 mentelei!)
    ramps: [
      {
        id: 'ramp_spiral_pipe',
        name: 'Spiralinis Vamzdžio Bėgis',
        color: '#f59e0b',
        width: 42,
        score: 440,
        entry: { x: 112, y: 1365, radius: 34, minSpeed: 230, dirX: -0.35, dirY: -0.94 },
        exit: { x: 270, y: 515, radius: 34 },
        points: [
          { x: 112, y: 1370 },
          { x: 58, y: 1245 },
          { x: 54, y: 1050 },
          { x: 62, y: 860 },
          { x: 110, y: 690 },
          { x: 185, y: 585 },
          { x: 270, y: 515 }
        ]
      }
    ],

    boss: {
      id: 'boss_golem',
      name: 'Geležinis Golemas',
      type: 'golem',
      x: 372,
      y: 325,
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
