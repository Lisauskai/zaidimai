// ==================== 1 STALAS: „KOSMINĖ STOTIS“ (2 AUKŠTŲ PLATUS WIDEBODY GREITKELIS • 880×1650) ====================
import { createStandardCabinet, createFlipperGuideWall } from '../physics.js?v=20261208b';

const cabinet = createStandardCabinet('#38bdf8', 880, 1650);

const flippers = [
  // 1 AUKŠTAS (2 greitos plačiosios mentelės)
  { id: 's_f1_l', side: 'left', floor: 1, x: 274, y: 1485, length: 118, baseRadius: 14, tipRadius: 8, restAngle: 0.42, activeAngle: -0.56, upSpeed: 26, downSpeed: 18, restitution: 0.78, color: '#38bdf8' },
  { id: 's_f1_r', side: 'right', floor: 1, x: 550, y: 1485, length: 118, baseRadius: 14, tipRadius: 8, restAngle: Math.PI - 0.42, activeAngle: Math.PI + 0.56, upSpeed: 26, downSpeed: 18, restitution: 0.78, color: '#38bdf8' },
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
      desc: 'Numušk 3 dešinės sienos skydus arba pervažiuok A-N-T-I juostas!',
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

      // 2 AUKŠTAS: A-N-T-I juostų skirtukai viršuje
      { x1: 246, y1: 95, x2: 246, y2: 160, restitution: 0.55, color: '#34d399' },
      { x1: 356, y1: 95, x2: 356, y2: 160, restitution: 0.55, color: '#34d399' },
      { x1: 466, y1: 95, x2: 466, y2: 160, restitution: 0.55, color: '#34d399' },
      { x1: 576, y1: 95, x2: 576, y2: 160, restitution: 0.55, color: '#34d399' },

      // Šoninė dešinioji greitoji mentelė (kreiptuvas nuo x=800)
      createFlipperGuideWall(flippers[2], cabinet.laneLeft, { restitution: 0.38, color: '#a78bfa' }),

      // Kairysis apsauginis Kickback koridorius (tiksliai sujungtas su kairiuoju inlane bėgiu)
      { x1: 70, y1: 1180, x2: 70, y2: leftInlaneGuide.y1, restitution: 0.45, color: '#38bdf8' },

      // 1 AUKŠTAS: apatinių plačiųjų mentelių kreiptuvai (tiksli liestinė)
      leftInlaneGuide,
      createFlipperGuideWall(flippers[1], cabinet.laneLeft, { restitution: 0.36, color: '#38bdf8' })
    ],

    flippers,

    bumpers: [
      { id: 'sb3_l', x: 225, y: 340, radius: 25, impulse: 730, score: 150, color: '#34d399', label: '150' },
      { id: 'sb3_r', x: 599, y: 340, radius: 25, impulse: 730, score: 150, color: '#34d399', label: '150' },
      { id: 'sb1_l', x: 245, y: 985, radius: 26, impulse: 750, score: 130, color: '#f472b6', label: '130' },
      { id: 'sb1_r', x: 575, y: 985, radius: 26, impulse: 750, score: 130, color: '#38bdf8', label: '130' },
      { id: 'sb1_c', x: 340, y: 1120, radius: 25, impulse: 720, score: 140, color: '#a78bfa', label: '140' }
    ],

    // Kairėje šalia šoninės mentelės šūvio linijos – 3 kamuoliukų „Lock“ kapsulė
    ballLocks: [
      {
        id: 's_lock_pod',
        x: 98,
        y: 765,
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

    // Centrinis Magnetinis Greitintuvas (Warp Ring) – įsuka ir iššauna į Plazmos Reaktorių!
    warpRings: [
      {
        id: 's_warp_ring',
        x: 412,
        y: 745,
        radius: 36,
        spinTime: 0.42,
        targetX: 475,
        targetY: 270,
        ejectSpeed: 1580,
        score: 450,
        color: '#22d3ee',
        label: 'WARP RING'
      }
    ],

    // Skraidanti NSO lėkštė plačioje orbitoje (3 smūgiai → „Asteroidų Šaudykla“!)
    movingToys: [
      {
        id: 'toy_ufo',
        kind: 'ufo',
        name: 'Skraidanti NSO Lėkštė',
        x: 412,
        y: 525,
        minX: 185,
        maxX: 640,
        width: 88,
        height: 36,
        speed: 152,
        waveAmp: 22,
        waveFreq: 2.6,
        score: 3000,
        impulse: 760,
        hitsRequired: 3,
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

    // Dešinėje – 4 krintančių skydų siena palei dešinįjį kraštą (virš dešiniojo rampo išėjimo)
    dropTargets: [
      { id: 'sdt_1', groupId: 'shield_wall', x1: 774, y1: 1005, x2: 778, y2: 1041, score: 150, groupBonus: 650, color: '#38bdf8' },
      { id: 'sdt_2', groupId: 'shield_wall', x1: 774, y1: 1048, x2: 778, y2: 1084, score: 150, groupBonus: 650, color: '#38bdf8' },
      { id: 'sdt_3', groupId: 'shield_wall', x1: 774, y1: 1091, x2: 778, y2: 1127, score: 150, groupBonus: 650, color: '#38bdf8' },
      { id: 'sdt_4', groupId: 'shield_wall', x1: 774, y1: 1134, x2: 778, y2: 1170, score: 150, groupBonus: 650, color: '#38bdf8' }
    ],

    rollovers: [
      { id: 'sro_a', groupId: 'anti', x: 301, y: 128, radius: 17, score: 75, groupBonus: 550, label: 'A', color: '#34d399' },
      { id: 'sro_n', groupId: 'anti', x: 411, y: 128, radius: 17, score: 75, groupBonus: 550, label: 'N', color: '#38bdf8' },
      { id: 'sro_t', groupId: 'anti', x: 521, y: 128, radius: 17, score: 75, groupBonus: 550, label: 'T', color: '#a78bfa' },
      { id: 'sro_i', groupId: 'anti', x: 631, y: 145, radius: 17, score: 75, groupBonus: 550, label: 'I', color: '#f472b6' }
    ],

    spinners: [
      { id: 'ssp_turb', x: 412, y: 620, width: 68, angle: 0, scorePerRev: 55, color: '#22d3ee' }
    ],

    sinkholes: [
      {
        id: 'ssh_quiz',
        x: 708,
        y: 435,
        radius: 24,
        holdTime: 0.6,
        ejectAngle: 2.35,
        ejectSpeed: 760,
        score: 260,
        mode: 'quiz',
        color: '#fbbf24',
        label: 'VIKTORINA'
      },
      {
        id: 'ssh_secret',
        x: 118,
        y: 435,
        radius: 25,
        holdTime: 0.5,
        ejectAngle: 0.72,
        ejectSpeed: 760,
        score: 400,
        mode: 'secret_portal',
        color: '#22c55e',
        label: '0G PORTALAS'
      }
    ],

    // Dvi didelės susikertančios X-formos akrilinės Hyper-Rampos, aplenkiančios vidurinę mentelę ir grąžinančios švariai į inlanes!
    ramps: [
      {
        id: 'ramp_hyper_x_lr',
        name: 'X-Hyper Rampa (K → D)',
        color: '#38bdf8',
        width: 46,
        score: 450,
        entry: { x: 168, y: 920, radius: 34, minSpeed: 220, dirX: 0.42, dirY: -0.9 },
        exit: { x: 752, y: 1315, radius: 36, dirX: -0.14, dirY: 0.99 },
        points: [
          { x: 168, y: 920 },
          { x: 270, y: 740 },
          { x: 355, y: 632 },
          { x: 412, y: 602 },
          { x: 469, y: 632 },
          { x: 525, y: 760 },
          { x: 550, y: 965 },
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
        entry: { x: 605, y: 1045, radius: 34, minSpeed: 220, dirX: -0.58, dirY: -0.81 },
        exit: { x: 97, y: 1320, radius: 36, dirX: 0.14, dirY: 0.99 },
        points: [
          { x: 605, y: 1045 },
          { x: 535, y: 950 },
          { x: 500, y: 785 },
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

    boss: {
      id: 'boss_reactor',
      name: 'Plazmos Reaktorius',
      type: 'reactor',
      x: 475,
      y: 270,
      radius: 44,
      maxHp: 6,
      scorePerHit: 400,
      defeatBonus: 2500,
      color: '#f43f5e'
    }
  }
};
