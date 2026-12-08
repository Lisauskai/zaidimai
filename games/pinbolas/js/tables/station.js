// ==================== 1 STALAS: „KOSMINĖ STOTIS“ (GREIČIO, RAMPŲ IR LOCK STALAS) ====================
import { createStandardCabinet, createFlipperGuideWall } from '../physics.js?v=20261207n';

const cabinet = createStandardCabinet('#38bdf8');

const flippers = [
  // 1 AUKŠTAS (2 apatinės mentelės)
  { id: 's_f1_l', side: 'left', floor: 1, x: 236, y: 2035, length: 116, baseRadius: 14, tipRadius: 8, restAngle: 0.42, activeAngle: -0.56, upSpeed: 25, downSpeed: 18, restitution: 0.76, color: '#38bdf8' },
  { id: 's_f1_r', side: 'right', floor: 1, x: 508, y: 2035, length: 116, baseRadius: 14, tipRadius: 8, restAngle: Math.PI - 0.42, activeAngle: Math.PI + 0.56, upSpeed: 25, downSpeed: 18, restitution: 0.76, color: '#38bdf8' },
  // 2 AUKŠTAS (1 asimetrinė šoninė mentelė dešinėje tiesiam šūviui į Hyper-Rampą!)
  { id: 's_f2_r', side: 'right', floor: 2, x: 618, y: 1295, length: 112, baseRadius: 13, tipRadius: 7, restAngle: Math.PI - 0.45, activeAngle: Math.PI + 0.54, upSpeed: 26, downSpeed: 18, restitution: 0.76, color: '#a78bfa' },
  // 3 AUKŠTAS (2 viršutinės mentelės priešais Plazmos Reaktorių)
  { id: 's_f3_l', side: 'left', floor: 3, x: 215, y: 665, length: 104, baseRadius: 13, tipRadius: 7, restAngle: 0.45, activeAngle: -0.52, upSpeed: 25, downSpeed: 18, restitution: 0.74, color: '#34d399' },
  { id: 's_f3_r', side: 'right', floor: 3, x: 525, y: 665, length: 104, baseRadius: 13, tipRadius: 7, restAngle: Math.PI - 0.45, activeAngle: Math.PI + 0.52, upSpeed: 25, downSpeed: 18, restitution: 0.74, color: '#34d399' }
];

export const STATION_TABLE = {
  id: 'station',
  name: 'Kosminė Stotis',
  subtitle: 'Skraidanti NSO lėkštė, įstriža Hyper-Rampa, 3 kamuoliukų Lock kapsulė ir Gravitacijos sūkurys',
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
      title: 'Pakilk į orbitą',
      desc: '2 kartus pravažiuok įstrižąją Hyper-Rampą arba Orbitos rampą į 3 aukštą!',
      goal: 2,
      bonus: 1000
    },
    {
      id: 'm3_portal',
      step: 3,
      type: 'secret_portal',
      title: 'Atrakink slaptą kambarį',
      desc: 'Pataikyk į žalią Nulinės Gravitacijos Kambario portalą 3 aukšte!',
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

      // 3 AUKŠTAS: kreipiamieji bėgiai į 3-io aukšto menteles
      createFlipperGuideWall(flippers[3], 24, { restitution: 0.4, color: '#34d399' }),
      createFlipperGuideWall(flippers[4], 720, { restitution: 0.4, color: '#34d399' }),

      // 2 AUKŠTAS: tik dešinysis kreiptuvas link asimetrinės šoninės mentelės (kairė atvira į 1 aukštą)
      createFlipperGuideWall(flippers[2], 720, { restitution: 0.38, color: '#a78bfa' }),

      // 1 AUKŠTAS: Kickback kairysis apsauginis koridorius
      { x1: 70, y1: 1720, x2: 70, y2: 1865, restitution: 0.45, color: '#38bdf8' },

      // 1 AUKŠTAS: pagrindinių apatinių mentelių kreiptuvai (tiksli liestinė)
      createFlipperGuideWall(flippers[0], 24, { restitution: 0.36, color: '#38bdf8' }),
      createFlipperGuideWall(flippers[1], 720, { restitution: 0.36, color: '#38bdf8' })
    ],

    flippers,

    bumpers: [
      // 3 AUKŠTAS (2 orbitiniai bamperiai šalia Plazmos Reaktoriaus)
      { id: 'sb3_l', x: 225, y: 345, radius: 24, impulse: 720, score: 150, color: '#34d399', label: '150' },
      { id: 'sb3_r', x: 520, y: 345, radius: 24, impulse: 720, score: 150, color: '#34d399', label: '150' },
      // 2 AUKŠTAS (asimetrinis 3 bamperių trikampis aplink Gravitacijos sūkurį)
      { id: 'sb2_tl', x: 268, y: 910, radius: 26, impulse: 740, score: 130, color: '#f472b6', label: '130' },
      { id: 'sb2_tr', x: 465, y: 910, radius: 26, impulse: 740, score: 130, color: '#38bdf8', label: '130' },
      { id: 'sb2_bot', x: 372, y: 1175, radius: 26, impulse: 750, score: 140, color: '#a78bfa', label: '140' },
      // 1 AUKŠTAS (2 plazmos bamperiai virš inlane zonos)
      { id: 'sb1_l', x: 280, y: 1625, radius: 24, impulse: 690, score: 110, color: '#38bdf8', label: '110' },
      { id: 'sb1_r', x: 462, y: 1625, radius: 24, impulse: 690, score: 110, color: '#f472b6', label: '110' }
    ],

    // Kairėje 2 aukšte – 3 kamuoliukų „Lock“ kapsulė (užrakinus 3 – Multiball!)
    ballLocks: [
      {
        id: 's_lock_pod',
        x: 92,
        y: 945,
        radius: 26,
        maxLocks: 3,
        ejectAngle: 0.55,
        ejectSpeed: 780,
        scorePerLock: 400,
        multiballBonus: 1600,
        color: '#38bdf8',
        label: 'LOCK'
      }
    ],

    // Skraidanti NSO lėkštė virš 2-ojo aukšto (3 smūgiai → „Asteroidų Šaudykla“!)
    movingToys: [
      {
        id: 'toy_ufo',
        kind: 'ufo',
        name: 'Skraidanti NSO Lėkštė',
        x: 372,
        y: 828,
        minX: 165,
        maxX: 575,
        width: 84,
        height: 36,
        speed: 138,
        waveAmp: 22,
        waveFreq: 2.4,
        score: 3000,
        impulse: 760,
        hitsRequired: 3,
        dropStars: true,
        unlockRoomId: 'asteroid_shooter',
        color: '#34d399'
      }
    ],

    // Įstriži slingshots su anti-ping-pong geometrija
    slingshots: [
      { id: 'ss_l', p0: { x: 112, y: 1790 }, p1: { x: 214, y: 1908 }, p2: { x: 108, y: 1898 }, impulse: 700, score: 80, color: '#38bdf8' },
      { id: 'ss_r', p0: { x: 632, y: 1790 }, p1: { x: 530, y: 1908 }, p2: { x: 636, y: 1898 }, impulse: 700, score: 80, color: '#f472b6' }
    ],

    kickbacks: [
      { id: 'kb_left', x: 25, y: 1735, w: 44, h: 125, impulseY: -1350, impulseX: 95, rechargeTime: 5, score: 150, color: '#38bdf8' }
    ],

    // Dešinėje – 4 krintančių skydų siena
    dropTargets: [
      { id: 'sdt_1', groupId: 'shield_wall', x1: 606, y1: 1465, x2: 626, y2: 1515, score: 150, groupBonus: 650, color: '#38bdf8' },
      { id: 'sdt_2', groupId: 'shield_wall', x1: 626, y1: 1522, x2: 646, y2: 1572, score: 150, groupBonus: 650, color: '#38bdf8' },
      { id: 'sdt_3', groupId: 'shield_wall', x1: 646, y1: 1579, x2: 666, y2: 1629, score: 150, groupBonus: 650, color: '#38bdf8' },
      { id: 'sdt_4', groupId: 'shield_wall', x1: 666, y1: 1636, x2: 686, y2: 1686, score: 150, groupBonus: 650, color: '#38bdf8' }
    ],

    rollovers: [
      { id: 'sro_a', groupId: 'anti', x: 267, y: 135, radius: 17, score: 70, groupBonus: 500, label: 'A', color: '#34d399' },
      { id: 'sro_n', groupId: 'anti', x: 372, y: 135, radius: 17, score: 70, groupBonus: 500, label: 'N', color: '#38bdf8' },
      { id: 'sro_t', groupId: 'anti', x: 477, y: 135, radius: 17, score: 70, groupBonus: 500, label: 'T', color: '#a78bfa' },
      { id: 'sro_i', groupId: 'anti', x: 575, y: 160, radius: 17, score: 70, groupBonus: 500, label: 'I', color: '#f472b6' }
    ],

    spinners: [
      { id: 'ssp_turb', x: 372, y: 780, width: 64, angle: 0, scorePerRev: 55, color: '#22d3ee' }
    ],

    sinkholes: [
      // Viktorinos anga: 3 aukšto dešinėje po rampų išėjimu!
      {
        id: 'ssh_quiz',
        x: 628,
        y: 565,
        radius: 23,
        holdTime: 0.6,
        ejectAngle: 2.35,
        ejectSpeed: 720,
        score: 260,
        mode: 'quiz',
        color: '#fbbf24',
        label: 'VIKTORINA'
      },
      // Slaptas Nulinės Gravitacijos Kambarys (3 aukšte kairėje)
      {
        id: 'ssh_secret',
        x: 126,
        y: 445,
        radius: 25,
        holdTime: 0.5,
        ejectAngle: 0.72,
        ejectSpeed: 720,
        score: 400,
        mode: 'secret_portal',
        color: '#22c55e',
        label: '0G PORTALAS'
      }
    ],

    // Skersinė įstriža Hyper-Rampa (tiesiam šūviui iš dešinės mentelės) + dešinė Orbitos rampa
    ramps: [
      {
        id: 'ramp_hyper_cross',
        name: 'Įstrižoji Hyper-Rampa',
        color: '#38bdf8',
        width: 50,
        score: 420,
        entry: { x: 138, y: 1215, radius: 34, minSpeed: 230, dirX: -0.42, dirY: -0.9 },
        exit: { x: 540, y: 500, radius: 34 },
        points: [
          { x: 138, y: 1225 },
          { x: 145, y: 1030 },
          { x: 255, y: 840 },
          { x: 420, y: 690 },
          { x: 540, y: 500 }
        ]
      },
      {
        id: 'ramp_right_orbit',
        name: 'Dešinioji Orbitos Rampa',
        color: '#34d399',
        width: 48,
        score: 380,
        entry: { x: 575, y: 1410, radius: 34, minSpeed: 230, dirX: 0, dirY: -1 },
        exit: { x: 245, y: 515, radius: 34 },
        points: [
          { x: 575, y: 1420 },
          { x: 605, y: 1180 },
          { x: 590, y: 880 },
          { x: 470, y: 675 },
          { x: 245, y: 515 }
        ]
      }
    ],

    gravityZones: [
      {
        id: 'sgz_low',
        x: 195,
        y: 845,
        w: 355,
        h: 355,
        gx: 0,
        gy: 220,
        layer: 0,
        label: 'GRAVITACIJOS SŪKURYS (0.25G)',
        color: 'rgba(56, 189, 248, 0.11)'
      }
    ],

    magnets: [
      {
        id: 'smag_well',
        x: 372,
        y: 1035,
        radius: 138,
        strength: 420,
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
      y: 305,
      radius: 42,
      maxHp: 6,
      scorePerHit: 400,
      defeatBonus: 2500,
      color: '#f43f5e'
    }
  }
};
