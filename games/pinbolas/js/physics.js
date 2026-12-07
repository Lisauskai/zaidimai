// ==================== ANTIGRAVITACIJOS PINBOLAS – 10x SUB-STEP FIZIKOS VARIKLIS ====================
// Švarus, matematiškai stabilus 2D pinbolo variklis be išorinių bibliotekų ir be DOM priklausomybių.
// Palaiko 10 fizikos sub-žingsnių, kapsulines menteles, dviaukštes rampas (layer 0 <-> 1),
// besisukančius krumpliaračius, teleportus, kickback, bosus, kristalus ir slaptuosius kambarius.

export const TABLE_WIDTH = 800;
export const TABLE_HEIGHT = 2200;
export const SUB_STEPS = 10;
export const MAX_DT = 1 / 60;
export const DEFAULT_BALL_RADIUS = 13;
export const DEFAULT_MAX_SPEED = 2600;
export const DEFAULT_GRAVITY_Y = 900;

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function isFiniteNum(v) {
  return typeof v === 'number' && Number.isFinite(v);
}

/**
 * Sugeneruoja lanko atkarpų masyvą (apskritimui arba elipsei) fizikos sienelėms.
 */
export function arcToSegments(cx, cy, rx, ry, startAngle, endAngle, steps = 24, opts = {}) {
  const segs = [];
  const count = Math.max(2, Math.floor(steps));
  let prevX = cx + Math.cos(startAngle) * rx;
  let prevY = cy + Math.sin(startAngle) * ry;
  for (let i = 1; i <= count; i++) {
    const t = i / count;
    const ang = startAngle + (endAngle - startAngle) * t;
    const x = cx + Math.cos(ang) * rx;
    const y = cy + Math.sin(ang) * ry;
    segs.push({
      x1: prevX,
      y1: prevY,
      x2: x,
      y2: y,
      restitution: opts.restitution ?? 0.55,
      friction: opts.friction ?? 0.02,
      layer: opts.layer ?? 0,
      color: opts.color || null,
      isArch: Boolean(opts.isArch)
    });
    prevX = x;
    prevY = y;
  }
  return segs;
}

/**
 * Sugeneruoja standartinės 800x2200 3 aukštų pinbolo kabinos sienas, lanką, spyruoklės takelį ir vienpusius vartelius.
 */
export function createStandardCabinet(themeColor = '#38bdf8') {
  const topArch = arcToSegments(400, 260, 376, 232, Math.PI, Math.PI * 2, 32, {
    restitution: 0.52,
    friction: 0.015,
    isArch: true,
    color: themeColor
  });

  const walls = [
    ...topArch,
    // Išorinės kabinos sienos
    { x1: 24, y1: 260, x2: 24, y2: 2140, restitution: 0.48, color: themeColor },
    { x1: 776, y1: 260, x2: 776, y2: 2140, restitution: 0.48, color: themeColor },
    // Spyruoklės takelis
    { x1: 720, y1: 290, x2: 720, y2: 2120, restitution: 0.45, color: '#818cf8' },
    { x1: 720, y1: 2120, x2: 776, y2: 2120, restitution: 0.3, color: '#818cf8' },
    // Dugno piltuvas
    { x1: 24, y1: 2140, x2: 245, y2: 2210, restitution: 0.3, color: '#1e293b' },
    { x1: 720, y1: 2140, x2: 500, y2: 2210, restitution: 0.3, color: '#1e293b' }
  ];

  const oneWayGates = [
    {
      x1: 720,
      y1: 290,
      x2: 776,
      y2: 260,
      allowDir: { x: -0.47, y: -0.88 },
      restitution: 0.45,
      layer: 0
    }
  ];

  const plunger = {
    x: 748,
    y: 2070,
    laneLeft: 720,
    laneRight: 776,
    laneTop: 280,
    restY: 2070,
    maxPull: 115,
    minLaunchSpeed: 1150,
    maxLaunchSpeed: 2350
  };

  return { walls, oneWayGates, plunger, drainY: 2185 };
}

/**
 * Apskaičiuoja tikslią liestinę (tangent) kreipiančiojo bėgio atkarpą nuo startX tiesiai ant
 * siaurėjančios mentelės paviršiaus be jokio laiptelio ar kišenės.
 */
export function createFlipperGuideWall(flipper, startX, opts = {}) {
  const R0 = flipper.baseRadius ?? 14;
  const R1 = flipper.tipRadius ?? 8;
  const L = Math.max(20, flipper.length ?? 110);
  const delta = Math.asin(clamp((R0 - R1) / L, -0.5, 0.5));
  const isLeft = flipper.side === 'left';
  const inverted = Boolean(opts.inverted);

  let alpha;
  if (isLeft) {
    alpha = inverted ? -flipper.restAngle : flipper.restAngle;
  } else {
    alpha = inverted ? flipper.restAngle - Math.PI : Math.PI - flipper.restAngle;
  }
  const theta = alpha + delta;
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const tanT = Math.tan(theta);

  const tx = isLeft ? flipper.x + R0 * sinT : flipper.x - R0 * sinT;
  const ty = inverted ? flipper.y + R0 * cosT : flipper.y - R0 * cosT;
  const dx = isLeft ? tx - startX : startX - tx;
  const y1 = inverted ? ty + dx * tanT : ty - dx * tanT;

  return {
    x1: startX,
    y1: Number(y1.toFixed(2)),
    x2: Number(tx.toFixed(2)),
    y2: Number(ty.toFixed(2)),
    restitution: opts.restitution ?? 0.38,
    friction: opts.friction ?? 0.015,
    layer: opts.layer ?? (flipper.layer ?? 0),
    color: opts.color || flipper.color || '#38bdf8'
  };
}

/**
 * Pagal dviaukštės rampos centro linijos taškus sugeneruoja kairiąją ir dešiniąją layer: 1 apsaugines sieneles.
 */
export function polylineToRampWalls(points, width, opts = {}) {
  if (!Array.isArray(points) || points.length < 2) return [];
  const half = Math.max(16, (Number(width) || 44) * 0.5);
  const leftPts = [];
  const rightPts = [];

  const segNormals = [];
  for (let i = 0; i < points.length - 1; i++) {
    const dx = points[i + 1].x - points[i].x;
    const dy = points[i + 1].y - points[i].y;
    const len = Math.hypot(dx, dy) || 1;
    segNormals.push({ x: -dy / len, y: dx / len });
  }

  for (let i = 0; i < points.length; i++) {
    let nx = 0;
    let ny = 0;
    if (i === 0) {
      nx = segNormals[0].x;
      ny = segNormals[0].y;
    } else if (i === points.length - 1) {
      nx = segNormals[segNormals.length - 1].x;
      ny = segNormals[segNormals.length - 1].y;
    } else {
      const n1 = segNormals[i - 1];
      const n2 = segNormals[i];
      const mx = n1.x + n2.x;
      const my = n1.y + n2.y;
      const mLen = Math.hypot(mx, my);
      if (mLen > 0.001) {
        const ux = mx / mLen;
        const uy = my / mLen;
        const dot = ux * n1.x + uy * n1.y;
        const scale = clamp(1 / Math.max(0.55, dot), 1, 1.75);
        nx = ux * scale;
        ny = uy * scale;
      } else {
        nx = n1.x;
        ny = n1.y;
      }
    }
    leftPts.push({ x: points[i].x + nx * half, y: points[i].y + ny * half });
    rightPts.push({ x: points[i].x - nx * half, y: points[i].y - ny * half });
  }

  const walls = [];
  const baseProps = {
    restitution: opts.restitution ?? 0.45,
    friction: opts.friction ?? 0.02,
    layer: opts.layer ?? 1,
    isRampWall: true,
    rampId: opts.rampId || null,
    color: opts.color || '#38bdf8'
  };

  for (let i = 0; i < points.length - 1; i++) {
    walls.push({
      x1: leftPts[i].x,
      y1: leftPts[i].y,
      x2: leftPts[i + 1].x,
      y2: leftPts[i + 1].y,
      ...baseProps
    });
    walls.push({
      x1: rightPts[i].x,
      y1: rightPts[i].y,
      x2: rightPts[i + 1].x,
      y2: rightPts[i + 1].y,
      ...baseProps
    });
  }

  return walls;
}

function closestPointOnSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-8) {
    return { x: x1, y: y1, t: 0, dx: 0, dy: 0, lenSq: 0 };
  }
  const t = clamp(((px - x1) * dx + (py - y1) * dy) / lenSq, 0, 1);
  return {
    x: x1 + dx * t,
    y: y1 + dy * t,
    t,
    dx,
    dy,
    lenSq
  };
}

function segmentsIntersect(ax, ay, bx, by, cx, cy, dx, dy) {
  const rX = bx - ax;
  const rY = by - ay;
  const sX = dx - cx;
  const sY = dy - cy;
  const denom = rX * sY - rY * sX;
  if (Math.abs(denom) < 1e-8) return false;
  const qpx = cx - ax;
  const qpy = cy - ay;
  const t = (qpx * sY - qpy * sX) / denom;
  const u = (qpx * rY - qpy * rX) / denom;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1;
}

export class PinballPhysics {
  constructor(tableDef, options = {}) {
    this.table = tableDef || {};
    const geo = this.table.geometry || this.table;

    this.width = Number(this.table.width ?? geo.width) || TABLE_WIDTH;
    this.height = Number(this.table.height ?? geo.height) || TABLE_HEIGHT;
    this.ballRadius = Number(options.ballRadius ?? this.table.ballRadius ?? geo.ballRadius) || DEFAULT_BALL_RADIUS;
    this.maxSpeed = Number(options.maxSpeed ?? this.table.maxSpeed ?? geo.maxSpeed) || DEFAULT_MAX_SPEED;
    this.gravityX = Number(options.gravityX ?? this.table.gravityX ?? geo.gravityX ?? 0);
    this.gravityY = Number(options.gravityY ?? this.table.gravity ?? geo.gravityY ?? DEFAULT_GRAVITY_Y);
    this.noDrain = Boolean(this.table.noDrain || geo.noDrain);
    this.drainY = Number(this.table.drainY ?? geo.drainY) || this.height - 15;

    const rawPlunger = geo.plunger || this.table.plunger;
    this.hasPlunger = rawPlunger !== null && rawPlunger !== undefined;
    const pCfg = rawPlunger || {};
    this.plunger = {
      x: Number(pCfg.x) || 748,
      y: Number(pCfg.y) || 2070,
      laneLeft: Number(pCfg.laneLeft) || 720,
      laneRight: Number(pCfg.laneRight) || 776,
      laneTop: Number(pCfg.laneTop) || 280,
      restY: Number(pCfg.restY) || 2070,
      maxPull: Number(pCfg.maxPull) || 115,
      minLaunchSpeed: Number(pCfg.minLaunchSpeed) || 1150,
      maxLaunchSpeed: Number(pCfg.maxLaunchSpeed) || 2350,
      pull: 0,
      charging: false
    };

    this.ramps = (geo.ramps || []).map((r) => ({
      ...r,
      points: (r.points || []).map((p) => ({ x: p.x, y: p.y })),
      entry: {
        x: r.entry?.x ?? 0,
        y: r.entry?.y ?? 0,
        radius: r.entry?.radius ?? 30,
        minSpeed: r.entry?.minSpeed ?? 220,
        dirX: r.entry?.dirX ?? 0,
        dirY: r.entry?.dirY ?? -1
      },
      exit: {
        x: r.exit?.x ?? 0,
        y: r.exit?.y ?? 0,
        radius: r.exit?.radius ?? 32
      },
      score: Number(r.score) || 350,
      flash: 0
    }));

    const baseWalls = (geo.walls || []).map((w) => ({
      x1: w.x1,
      y1: w.y1,
      x2: w.x2,
      y2: w.y2,
      restitution: w.restitution ?? 0.55,
      friction: w.friction ?? 0.02,
      layer: w.layer ?? 0,
      color: w.color || null,
      isArch: Boolean(w.isArch),
      isRampWall: Boolean(w.isRampWall),
      rampId: w.rampId || null
    }));

    const autoRampWalls = [];
    for (const ramp of this.ramps) {
      if (ramp.autoWalls !== false && ramp.points.length >= 2) {
        autoRampWalls.push(
          ...polylineToRampWalls(ramp.points, ramp.width || 48, {
            layer: 1,
            rampId: ramp.id,
            color: ramp.color || '#38bdf8',
            restitution: 0.2,
            friction: 0.005
          })
        );
      }
    }
    this.walls = [...baseWalls, ...autoRampWalls];

    this.oneWayGates = (geo.oneWayGates || []).map((g) => {
      const len = Math.hypot(g.allowDir?.x || 0, g.allowDir?.y || -1) || 1;
      return {
        x1: g.x1,
        y1: g.y1,
        x2: g.x2,
        y2: g.y2,
        allowDir: {
          x: (g.allowDir?.x ?? 0) / len,
          y: (g.allowDir?.y ?? -1) / len
        },
        restitution: g.restitution ?? 0.45,
        layer: g.layer ?? 0,
        flapOpen: 0
      };
    });

    this.flippers = (geo.flippers || []).map((f) => ({
      id: f.id || `${f.side}_${f.floor || 1}`,
      side: f.side === 'right' ? 'right' : 'left',
      floor: f.floor || 1,
      x: f.x,
      y: f.y,
      length: f.length || 114,
      baseRadius: f.baseRadius || 13,
      tipRadius: f.tipRadius || 8,
      restAngle: f.restAngle,
      activeAngle: f.activeAngle,
      upSpeed: f.upSpeed || 25,
      downSpeed: f.downSpeed || 18,
      restitution: f.restitution ?? 0.75,
      layer: f.layer ?? 0,
      color: f.color || null,
      angle: f.restAngle,
      prevAngle: f.restAngle,
      omega: 0
    }));

    this.bumpers = (geo.bumpers || []).map((b) => ({
      id: b.id,
      x: b.x,
      y: b.y,
      radius: b.radius || 25,
      impulse: b.impulse || 680,
      score: Number(b.score) || 100,
      color: b.color || '#f472b6',
      label: b.label || '',
      layer: b.layer ?? 0,
      flash: 0
    }));

    this.slingshots = (geo.slingshots || []).map((s) => {
      const p0 = s.p0;
      const p1 = s.p1;
      const p2 = s.p2;
      const ex = p1.x - p0.x;
      const ey = p1.y - p0.y;
      const len = Math.hypot(ex, ey) || 1;
      let nx = -ey / len;
      let ny = ex / len;
      const toP2x = p2.x - p0.x;
      const toP2y = p2.y - p0.y;
      if (nx * toP2x + ny * toP2y > 0) {
        nx = -nx;
        ny = -ny;
      }
      return {
        id: s.id,
        p0: { ...p0 },
        p1: { ...p1 },
        p2: { ...p2 },
        activeNormal: { x: nx, y: ny },
        impulse: s.impulse || 580,
        score: Number(s.score) || 75,
        color: s.color || '#38bdf8',
        layer: s.layer ?? 0,
        flash: 0,
        cooldown: 0
      };
    });

    this.dropTargets = (geo.dropTargets || []).map((dt) => ({
      id: dt.id,
      groupId: dt.groupId || 'default',
      x1: dt.x1,
      y1: dt.y1,
      x2: dt.x2,
      y2: dt.y2,
      score: Number(dt.score) || 140,
      groupBonus: Number(dt.groupBonus) || 450,
      color: dt.color || '#fbbf24',
      layer: dt.layer ?? 0,
      down: false,
      flash: 0,
      resetTimer: 0
    }));

    this.rollovers = (geo.rollovers || []).map((ro) => ({
      id: ro.id,
      groupId: ro.groupId || 'top',
      x: ro.x,
      y: ro.y,
      radius: ro.radius || 18,
      score: Number(ro.score) || 60,
      groupBonus: Number(ro.groupBonus) || 400,
      label: ro.label || '',
      color: ro.color || '#34d399',
      layer: ro.layer ?? 0,
      lit: false,
      cooldown: 0,
      flash: 0
    }));

    this.spinners = (geo.spinners || []).map((sp) => ({
      id: sp.id,
      x: sp.x,
      y: sp.y,
      width: sp.width || 48,
      angle: sp.angle ?? 0,
      scorePerRev: Number(sp.scorePerRev) || 45,
      color: sp.color || '#c084fc',
      layer: sp.layer ?? 0,
      spinVel: 0,
      spinAngle: 0,
      revAccum: 0,
      flash: 0,
      insideBalls: new Set()
    }));

    this.sinkholes = (geo.sinkholes || []).map((sh) => ({
      id: sh.id,
      x: sh.x,
      y: sh.y,
      radius: sh.radius || 22,
      holdTime: sh.holdTime ?? 0.6,
      ejectAngle: sh.ejectAngle ?? Math.PI * 0.6,
      ejectSpeed: sh.ejectSpeed ?? 700,
      score: Number(sh.score) || 250,
      mode: sh.mode || 'eject', // 'eject' | 'quiz' | 'secret_portal'
      unlocked: Boolean(sh.unlocked),
      color: sh.color || '#a855f7',
      label: sh.label || '',
      layer: sh.layer ?? 0,
      capturedBallId: null,
      timer: 0,
      cooldown: 0,
      quizCooldown: 0,
      externalHold: false,
      flash: 0
    }));

    this.gravityZones = (geo.gravityZones || []).map((gz) => ({
      id: gz.id,
      x: gz.x,
      y: gz.y,
      w: gz.w,
      h: gz.h,
      gx: gz.gx ?? 0,
      gy: gz.gy ?? 200,
      layer: gz.layer ?? 0,
      label: gz.label || '',
      color: gz.color || 'rgba(56, 189, 248, 0.12)'
    }));

    this.magnets = (geo.magnets || []).map((m) => ({
      id: m.id,
      x: m.x,
      y: m.y,
      radius: m.radius || 125,
      strength: m.strength ?? 420,
      mode: m.mode || 'attract',
      active: m.active !== false,
      layer: m.layer ?? 0,
      color: m.color || '#22d3ee',
      pulse: 0
    }));

    this.kickbacks = (geo.kickbacks || []).map((kb) => ({
      id: kb.id,
      x: kb.x,
      y: kb.y,
      w: kb.w || 46,
      h: kb.h || 160,
      impulseY: kb.impulseY ?? -1350,
      impulseX: kb.impulseX ?? 60,
      active: kb.active !== false,
      cooldown: 0,
      rechargeTime: kb.rechargeTime ?? 5.0,
      flash: 0,
      score: Number(kb.score) || 150,
      color: kb.color || '#38bdf8',
      layer: kb.layer ?? 0
    }));

    this.gears = (geo.gears || []).map((g) => ({
      id: g.id,
      x: g.x,
      y: g.y,
      radius: g.radius || 52,
      teeth: g.teeth || 12,
      toothHeight: g.toothHeight ?? 9,
      omega: g.omega ?? 1.65,
      angle: g.angle ?? 0,
      color: g.color || '#f59e0b',
      layer: g.layer ?? 0,
      flash: 0,
      hitCooldown: 0
    }));

    this.teleporters = (geo.teleporters || []).map((tp) => ({
      id: tp.id,
      targetId: tp.targetId,
      x: tp.x,
      y: tp.y,
      radius: tp.radius || 24,
      exitAngle: tp.exitAngle ?? Math.PI * 0.5,
      exitSpeed: tp.exitSpeed ?? 780,
      color: tp.color || '#22d3ee',
      label: tp.label || '',
      layer: tp.layer ?? 0,
      cooldown: 0,
      flash: 0
    }));

    const rawBoss = geo.boss || this.table.boss || null;
    this.boss = rawBoss
      ? {
          id: rawBoss.id || 'boss',
          name: rawBoss.name || 'Stalo Bosas',
          type: rawBoss.type || 'reactor', // 'reactor' | 'golem' | 'sphere'
          x: rawBoss.x,
          y: rawBoss.y,
          radius: rawBoss.radius || 42,
          maxHp: Number(rawBoss.maxHp) || 6,
          hp: Number(rawBoss.maxHp) || 6,
          vulnerable: Boolean(rawBoss.vulnerable),
          shieldAngle: rawBoss.shieldAngle ?? 0,
          shieldArc: rawBoss.shieldArc ?? 1.35,
          shieldSpeed: rawBoss.shieldSpeed ?? 1.8,
          barriers: (rawBoss.barriers || []).map((b) => ({ ...b })),
          barriersActive: Boolean(rawBoss.barriersActive),
          barrierTimer: 0,
          barrierPeriod: rawBoss.barrierPeriod ?? 3.2,
          barrierHitCooldown: 0,
          flash: 0,
          hitCooldown: 0,
          scorePerHit: Number(rawBoss.scorePerHit) || 400,
          defeatBonus: Number(rawBoss.defeatBonus) || 2500,
          color: rawBoss.color || '#f43f5e',
          layer: rawBoss.layer ?? 0
        }
      : null;

    this.crystals = (geo.crystals || []).map((c) => ({
      id: c.id,
      x: c.x,
      y: c.y,
      baseX: c.x,
      baseY: c.y,
      orbitCenter: c.orbitCenter ? { ...c.orbitCenter } : null,
      orbitRadius: c.orbitRadius || 0,
      orbitAngle: c.orbitAngle || 0,
      orbitSpeed: c.orbitSpeed || 0,
      radius: c.radius || 18,
      score: Number(c.score) || 300,
      mult: Number(c.mult) || 1,
      collected: false,
      color: c.color || '#fbbf24',
      layer: c.layer ?? 0
    }));

    this.centerShield = {
      active: false,
      x1: 318,
      y1: 2102,
      x2: 426,
      y2: 2102,
      flash: 0
    };

    this.pulseEffects = [];
    this.balls = [];
    this.nextBallId = 1;
    this.leftPressed = false;
    this.rightPressed = false;

    this.tiltWarnings = 0;
    this.tilted = false;
    this.tiltDecayTimer = 0;
    this.nudgeCooldown = 0;

    this._events = [];
    this._flipperHitCooldowns = new Map();
  }

  _emit(evt) {
    this._events.push(evt);
  }

  setGravity(gx, gy) {
    this.gravityX = Number(gx) || 0;
    this.gravityY = Number(gy) || 0;
  }

  setBossVulnerable(isVulnerable) {
    if (this.boss) {
      this.boss.vulnerable = Boolean(isVulnerable);
    }
  }

  resetBoss() {
    if (this.boss) {
      this.boss.hp = this.boss.maxHp;
      this.boss.vulnerable = false;
      this.boss.flash = 0;
    }
  }

  setSecretPortalUnlocked(unlocked) {
    for (const sh of this.sinkholes) {
      if (sh.mode === 'secret_portal') {
        sh.unlocked = Boolean(unlocked);
      }
    }
  }

  setCenterShield(active) {
    this.centerShield.active = Boolean(active);
  }

  setQuizCooldown(sinkholeId = null, seconds = 25) {
    for (const sh of this.sinkholes) {
      if (sh.mode === 'quiz' && (!sinkholeId || sh.id === sinkholeId)) {
        sh.quizCooldown = Math.max(0, Number(seconds) || 0);
      }
    }
  }

  triggerMagneticPulse(side) {
    const emitterX = side === 'left' ? 75 : this.width - 75;
    const emitterY = this.height * 0.52;
    const centerX = this.width * 0.5;
    const centerY = this.height * 0.5;

    this.pulseEffects.push({
      side,
      x: emitterX,
      y: emitterY,
      life: 0.45,
      maxLife: 0.45
    });

    for (const ball of this.balls) {
      if (ball.capturedBy) continue;
      // Nustumiame kamuoliuką nuo impulso šaltinio ir įsukame link centro kristalų
      const dxE = ball.x - emitterX;
      const dyE = ball.y - emitterY;
      const dE = Math.max(40, Math.hypot(dxE, dyE));
      const dxC = centerX - ball.x;
      const dyC = centerY - ball.y;
      const dC = Math.max(30, Math.hypot(dxC, dyC));

      const pushX = (dxE / dE) * 190 + (dxC / dC) * 150;
      const pushY = (dyE / dE) * 140 + (dyC / dC) * 160;
      ball.vx = clamp(ball.vx + pushX, -900, 900);
      ball.vy = clamp(ball.vy + pushY, -900, 900);
    }
  }

  isBallInPlungerLane(ball) {
    if (!this.hasPlunger) return false;
    return (
      ball.layer === 0 &&
      ball.x >= this.plunger.laneLeft - 2 &&
      ball.x <= this.plunger.laneRight + 2 &&
      ball.y >= this.plunger.laneTop
    );
  }

  hasBallWaitingInPlunger() {
    if (!this.hasPlunger) return false;
    return this.balls.some(
      (b) => !b.capturedBy && this.isBallInPlungerLane(b) && b.y >= this.plunger.restY - 65
    );
  }

  spawnBall(x = null, y = null, opts = {}) {
    const r = Number(opts.radius) || this.ballRadius;
    const spawnX = x !== null ? x : this.plunger.x;
    const spawnY = y !== null ? y : this.plunger.restY - r - 2;
    const ball = {
      id: this.nextBallId++,
      x: spawnX,
      y: spawnY,
      prevX: spawnX,
      prevY: spawnY,
      vx: Number(opts.vx) || 0,
      vy: Number(opts.vy) || 0,
      r,
      layer: opts.layer ?? 0,
      activeRampId: opts.activeRampId || null,
      rampGrace: 0,
      anchorX: spawnX,
      anchorY: spawnY,
      stuckTime: 0,
      _wallHitThisSub: false,
      capturedBy: null,
      trail: []
    };
    this.balls.push(ball);
    this._emit({ type: 'ball_spawned', ballId: ball.id });
    return ball;
  }

  spawnMultiball(count = 2, origin = null) {
    const spawned = [];
    const baseX = origin?.x ?? 380;
    const baseY = origin?.y ?? 480;
    for (let i = 0; i < count; i++) {
      const spread = (i - (count - 1) / 2) * 150;
      const b = this.spawnBall(baseX + (i - 0.5) * 20, baseY, {
        vx: spread + (Math.random() - 0.5) * 50,
        vy: -190 - i * 35,
        layer: origin?.layer ?? 0
      });
      spawned.push(b);
    }
    this._emit({ type: 'multiball_started', count: spawned.length });
    return spawned;
  }

  setFlippers(leftPressed, rightPressed) {
    this.leftPressed = Boolean(leftPressed);
    this.rightPressed = Boolean(rightPressed);
  }

  setLeftFlipper(pressed) {
    this.leftPressed = Boolean(pressed);
  }

  setRightFlipper(pressed) {
    this.rightPressed = Boolean(pressed);
  }

  setPlungerCharging(charging) {
    if (this.hasPlunger) this.plunger.charging = Boolean(charging);
  }

  setPlungerPull(pull01) {
    if (this.hasPlunger) this.plunger.pull = clamp(Number(pull01) || 0, 0, 1);
  }

  releasePlunger() {
    if (!this.hasPlunger) return false;
    const power = clamp(this.plunger.pull, 0, 1);
    this.plunger.charging = false;
    this.plunger.pull = 0;
    if (power < 0.03) return false;

    let launched = false;
    const launchSpeed =
      this.plunger.minLaunchSpeed +
      power * (this.plunger.maxLaunchSpeed - this.plunger.minLaunchSpeed);

    for (const ball of this.balls) {
      if (ball.capturedBy) continue;
      if (this.isBallInPlungerLane(ball) && ball.y >= this.plunger.restY - this.plunger.maxPull - 80) {
        ball.vy = -launchSpeed;
        ball.vx = (Math.random() - 0.5) * 14;
        ball.anchorX = ball.x;
        ball.anchorY = ball.y;
        ball.stuckTime = 0;
        launched = true;
        this._emit({ type: 'plunger_launch', ballId: ball.id, power, speed: launchSpeed });
      }
    }
    return launched;
  }

  nudge(dirX = 0, dirY = -1) {
    if (this.tilted || this.nudgeCooldown > 0) return false;
    this.nudgeCooldown = 0.35;
    this.tiltWarnings += 1;
    this.tiltDecayTimer = 0;

    if (this.tiltWarnings >= 3) {
      this.tilted = true;
      this.leftPressed = false;
      this.rightPressed = false;
      this._emit({ type: 'tilt', warnings: this.tiltWarnings });
      return true;
    }

    const len = Math.hypot(dirX, dirY) || 1;
    const ux = dirX / len;
    const uy = dirY / len;
    const strength = 155;

    for (const ball of this.balls) {
      if (ball.capturedBy || this.isBallInPlungerLane(ball)) continue;
      ball.vx = clamp(ball.vx + ux * strength, -this.maxSpeed, this.maxSpeed);
      ball.vy = clamp(ball.vy + uy * strength, -this.maxSpeed, this.maxSpeed);
      ball.anchorX = ball.x;
      ball.anchorY = ball.y;
      ball.stuckTime = 0;
    }

    this._emit({
      type: 'nudge',
      warnings: this.tiltWarnings,
      dirX: ux,
      dirY: uy
    });
    return true;
  }

  releaseSinkhole(sinkholeId) {
    const sh = this.sinkholes.find((s) => s.id === sinkholeId);
    if (!sh) return false;
    sh.externalHold = false;
    sh.timer = 0;
    return true;
  }

  _getPistonY() {
    return this.plunger.restY + this.plunger.pull * this.plunger.maxPull;
  }

  _sanitizeBall(ball) {
    if (!isFiniteNum(ball.x) || !isFiniteNum(ball.y)) {
      ball.x = this.width * 0.5;
      ball.y = 420;
    }
    if (!isFiniteNum(ball.vx) || !isFiniteNum(ball.vy)) {
      ball.vx = 0;
      ball.vy = 0;
    }
    const speed = Math.hypot(ball.vx, ball.vy);
    if (speed > this.maxSpeed) {
      const k = this.maxSpeed / speed;
      ball.vx *= k;
      ball.vy *= k;
    }
    ball.x = clamp(ball.x, ball.r, this.width - ball.r);
    if (ball.y < ball.r) {
      ball.y = ball.r;
      if (ball.vy < 0) ball.vy = -ball.vy * 0.55;
    }
    if (this.noDrain && ball.y > this.height - ball.r) {
      ball.y = this.height - ball.r;
      if (ball.vy > 0) ball.vy = -ball.vy * 0.6;
    }
  }

  _computeAcceleration(ball) {
    let ax = this.gravityX;
    let ay = ball.layer === 1 ? this.gravityY * 0.28 : this.gravityY;

    for (const gz of this.gravityZones) {
      if (
        ball.layer === gz.layer &&
        ball.x >= gz.x &&
        ball.x <= gz.x + gz.w &&
        ball.y >= gz.y &&
        ball.y <= gz.y + gz.h
      ) {
        ax = gz.gx;
        ay = gz.gy;
        break;
      }
    }

    for (const m of this.magnets) {
      if (!m.active || ball.layer !== m.layer) continue;
      const dx = m.x - ball.x;
      const dy = m.y - ball.y;
      const distSq = dx * dx + dy * dy;
      if (distSq > m.radius * m.radius) continue;
      const dist = Math.max(24, Math.sqrt(distSq));
      const falloff = 1 - dist / m.radius;
      const force = m.strength * (0.4 + 0.6 * falloff);
      const ux = dx / dist;
      const uy = dy / dist;

      if (m.mode === 'repel') {
        ax -= ux * force;
        ay -= uy * force;
      } else if (m.mode === 'vortex') {
        ax += ux * force * 0.45 + -uy * force * 0.85;
        ay += uy * force * 0.45 + ux * force * 0.85;
      } else {
        ax += ux * force;
        ay += uy * force;
      }
    }

    return { ax, ay };
  }

  _collideSegment(ball, x1, y1, x2, y2, restitution, friction, onHit = null) {
    const cp = closestPointOnSegment(ball.x, ball.y, x1, y1, x2, y2);
    const dx = ball.x - cp.x;
    const dy = ball.y - cp.y;
    const distSq = dx * dx + dy * dy;
    if (distSq >= ball.r * ball.r) return false;

    const dist = Math.sqrt(distSq);
    let nx;
    let ny;
    if (dist > 1e-6) {
      nx = dx / dist;
      ny = dy / dist;
    } else {
      const segLen = Math.sqrt(cp.lenSq) || 1;
      nx = -cp.dy / segLen;
      ny = cp.dx / segLen;
      const relX = ball.prevX - cp.x;
      const relY = ball.prevY - cp.y;
      if (nx * relX + ny * relY < 0) {
        nx = -nx;
        ny = -ny;
      }
    }

    const pen = ball.r - dist;
    ball.x += nx * pen;
    ball.y += ny * pen;

    const vn = ball.vx * nx + ball.vy * ny;
    if (vn < 0) {
      const e = vn > -32 ? 0 : restitution;
      const tx = -ny;
      const ty = nx;
      const vt = ball.vx * tx + ball.vy * ty;
      const vnNew = -e * vn;
      const vtNew = vt * (1 - friction);
      ball.vx = nx * vnNew + tx * vtNew;
      ball.vy = ny * vnNew + ty * vtNew;
      if (onHit) onHit(-vn, nx, ny, cp.x, cp.y);
    }
    return true;
  }

  _collideFlipper(ball, f) {
    const cos = Math.cos(f.angle);
    const sin = Math.sin(f.angle);
    const tipX = f.x + cos * f.length;
    const tipY = f.y + sin * f.length;
    const cp = closestPointOnSegment(ball.x, ball.y, f.x, f.y, tipX, tipY);
    const localR = f.baseRadius + (f.tipRadius - f.baseRadius) * cp.t;
    const minDist = ball.r + localR;

    const dx = ball.x - cp.x;
    const dy = ball.y - cp.y;
    const distSq = dx * dx + dy * dy;
    if (distSq >= minDist * minDist) return;

    const dist = Math.sqrt(distSq);
    let nx;
    let ny;
    if (dist > 1e-6) {
      nx = dx / dist;
      ny = dy / dist;
    } else {
      nx = -sin;
      ny = cos;
      if (f.side === 'left' && ny > 0) {
        nx = -nx;
        ny = -ny;
      }
    }

    const pen = minDist - dist;
    ball.x += nx * pen;
    ball.y += ny * pen;

    const contactX = cp.x + nx * localR;
    const contactY = cp.y + ny * localR;
    const rx = contactX - f.x;
    const ry = contactY - f.y;
    const vSurfX = -f.omega * ry;
    const vSurfY = f.omega * rx;

    const rvx = ball.vx - vSurfX;
    const rvy = ball.vy - vSurfY;
    const rvn = rvx * nx + rvy * ny;
    const isSwinging = Math.abs(f.omega) > 1.5;

    if (rvn < 0) {
      const e = isSwinging ? f.restitution : rvn > -35 ? 0 : 0.32;
      const j = -(1 + e) * rvn;
      ball.vx += nx * j;
      ball.vy += ny * j;

      const tx = -ny;
      const ty = nx;
      const rvt = rvx * tx + rvy * ty;
      const tangTransfer = isSwinging ? 0.16 : 0.04;
      ball.vx -= tx * rvt * tangTransfer;
      ball.vy -= ty * rvt * tangTransfer;

      const key = `${f.id}_${ball.id}`;
      if (-rvn > 90 && !this._flipperHitCooldowns.has(key)) {
        this._flipperHitCooldowns.set(key, 0.08);
        this._emit({
          type: 'flipper_hit',
          flipperId: f.id,
          side: f.side,
          floor: f.floor,
          ballId: ball.id,
          impact: -rvn
        });
      }
    }

    // Anti-Pinch apsauga: kai kylanti mentelė spaudžia kamuoliuką prie ašies ir bėgio
    const swingingActive = isSwinging && Math.sign(f.omega) === Math.sign(f.activeAngle - f.restAngle);
    if (swingingActive && cp.t < 0.35 && (ball._wallHitThisSub || dist < minDist * 0.995)) {
      const nyUp = (f.activeAngle - f.restAngle) * (f.side === 'left' ? 1 : -1) < 0 ? -1 : 1;
      ball.x += cos * 3.5;
      ball.y += sin * 3.5 + nyUp * 2.5;
      const dirSpeed = ball.vx * cos + ball.vy * sin;
      if (dirSpeed < 220) {
        const boost = 220 - dirSpeed;
        ball.vx += cos * boost;
        ball.vy += sin * boost;
      }
      if (nyUp < 0) {
        ball.vy = Math.min(ball.vy, -240);
      }
    }
  }

  _collideCircleBody(ball, cx, cy, bodyR, restitution, minImpulse = 0) {
    const dx = ball.x - cx;
    const dy = ball.y - cy;
    const minDist = ball.r + bodyR;
    const distSq = dx * dx + dy * dy;
    if (distSq >= minDist * minDist) return null;

    const dist = Math.sqrt(distSq);
    const nx = dist > 1e-6 ? dx / dist : 0;
    const ny = dist > 1e-6 ? dy / dist : -1;
    const pen = minDist - dist;
    ball.x += nx * pen;
    ball.y += ny * pen;

    const vn = ball.vx * nx + ball.vy * ny;
    if (vn < 0) {
      const tx = -ny;
      const ty = nx;
      const vt = ball.vx * tx + ball.vy * ty;
      const vnOut = Math.max(-vn * restitution, minImpulse);
      ball.vx = nx * vnOut + tx * vt * 0.96;
      ball.vy = ny * vnOut + ty * vt * 0.96;
    } else if (minImpulse > 0) {
      if (vn < minImpulse) {
        ball.vx += nx * (minImpulse - vn);
        ball.vy += ny * (minImpulse - vn);
      }
    }

    return { nx, ny };
  }

  _collideTwoBalls(a, b) {
    if (a.layer !== b.layer || a.capturedBy || b.capturedBy) return;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const minDist = a.r + b.r;
    const distSq = dx * dx + dy * dy;
    if (distSq >= minDist * minDist || distSq < 1e-8) return;

    const dist = Math.sqrt(distSq);
    const nx = dx / dist;
    const ny = dy / dist;
    const pen = (minDist - dist) * 0.5;
    a.x -= nx * pen;
    a.y -= ny * pen;
    b.x += nx * pen;
    b.y += ny * pen;

    const rvx = b.vx - a.vx;
    const rvy = b.vy - a.vy;
    const rvn = rvx * nx + rvy * ny;
    if (rvn > 0) return;

    const e = 0.9;
    const j = -(1 + e) * rvn * 0.5;
    a.vx -= nx * j;
    a.vy -= ny * j;
    b.vx += nx * j;
    b.vy += ny * j;
  }

  _stepSub(subDt) {
    for (const f of this.flippers) {
      f.prevAngle = f.angle;
      const pressed = !this.tilted && (f.side === 'left' ? this.leftPressed : this.rightPressed);
      const target = pressed ? f.activeAngle : f.restAngle;
      const diff = target - f.angle;
      const rate = pressed ? f.upSpeed : f.downSpeed;
      const maxDelta = rate * subDt;
      if (Math.abs(diff) <= maxDelta) {
        f.angle = target;
      } else {
        f.angle += Math.sign(diff) * maxDelta;
      }
      f.omega = (f.angle - f.prevAngle) / subDt;
    }

    for (const g of this.gears) {
      g.angle = (g.angle + g.omega * subDt) % (Math.PI * 2);
    }

    const pistonY = this._getPistonY();

    for (const ball of this.balls) {
      if (ball.capturedBy) continue;
      if (ball.rampGrace > 0) {
        ball.rampGrace = Math.max(0, ball.rampGrace - subDt);
      }

      ball.prevX = ball.x;
      ball.prevY = ball.y;

      const { ax, ay } = this._computeAcceleration(ball);
      ball.vx += ax * subDt;
      ball.vy += ay * subDt;

      ball.vx *= 0.9997;
      ball.vy *= 0.9997;

      const speed = Math.hypot(ball.vx, ball.vy);
      if (speed > this.maxSpeed) {
        const k = this.maxSpeed / speed;
        ball.vx *= k;
        ball.vy *= k;
      }

      ball.x += ball.vx * subDt;
      ball.y += ball.vy * subDt;

      // Spyruoklės stūmoklis
      if (
        this.hasPlunger &&
        ball.layer === 0 &&
        ball.x >= this.plunger.laneLeft &&
        ball.x <= this.plunger.laneRight &&
        ball.y >= this.plunger.laneTop &&
        ball.y + ball.r > pistonY
      ) {
        ball.y = pistonY - ball.r;
        if (ball.vy > 0) {
          ball.vy = ball.vy > 45 ? -ball.vy * 0.25 : 0;
        }
        ball.vx *= 0.92;
      }

      // Sienos (susikertančios rampos ant layer: 1 filtruojamos pagal activeRampId)
      ball._wallHitThisSub = false;
      for (const w of this.walls) {
        if (w.layer !== ball.layer) continue;
        if (ball.layer === 1 && w.isRampWall && w.rampId && ball.activeRampId && w.rampId !== ball.activeRampId) {
          continue;
        }
        if (this._collideSegment(ball, w.x1, w.y1, w.x2, w.y2, w.restitution, w.friction)) {
          ball._wallHitThisSub = true;
        }
      }

      // Vienpusiai varteliai
      for (const g of this.oneWayGates) {
        if (g.layer !== ball.layer) continue;
        const mx = (g.x1 + g.x2) * 0.5;
        const my = (g.y1 + g.y2) * 0.5;
        const sideDot = (ball.x - mx) * g.allowDir.x + (ball.y - my) * g.allowDir.y;
        const vDot = ball.vx * g.allowDir.x + ball.vy * g.allowDir.y;

        if (sideDot <= 4 && vDot >= 0) {
          const cp = closestPointOnSegment(ball.x, ball.y, g.x1, g.y1, g.x2, g.y2);
          if ((ball.x - cp.x) ** 2 + (ball.y - cp.y) ** 2 < (ball.r + 4) ** 2) {
            g.flapOpen = 0.2;
          }
        } else if (sideDot > 0 && vDot < 0) {
          this._collideSegment(ball, g.x1, g.y1, g.x2, g.y2, g.restitution, 0.02);
        }
      }

      // Mentelės
      for (const f of this.flippers) {
        if (f.layer !== ball.layer) continue;
        this._collideFlipper(ball, f);
      }

      // Skydo Galios apsauginis energijos barjeras tarp apatinių mentelių
      if (this.centerShield.active && this.height >= 1500 && ball.layer === 0) {
        const cs = this.centerShield;
        this._collideSegment(ball, cs.x1, cs.y1, cs.x2, cs.y2, 0.9, 0.01, () => {
          ball.vy = Math.min(ball.vy, -660);
          cs.flash = 1;
          this._emit({
            type: 'shield_save',
            x: (cs.x1 + cs.x2) * 0.5,
            y: cs.y1,
            ballId: ball.id
          });
        });
      }

      // Pop-Bumpers
      for (const b of this.bumpers) {
        if (b.layer !== ball.layer) continue;
        const kick = this.tilted ? 0 : b.impulse;
        const hit = this._collideCircleBody(ball, b.x, b.y, b.radius, 0.85, kick);
        if (hit && !this.tilted) {
          b.flash = 1;
          this._emit({
            type: 'bumper',
            id: b.id,
            score: b.score,
            x: b.x,
            y: b.y,
            ballId: ball.id
          });
        }
      }

      // Besisukantys krumpliaračiai (Gears)
      for (const g of this.gears) {
        if (g.layer !== ball.layer) continue;
        const effectiveR = g.radius + g.toothHeight * 0.45;
        const dx = ball.x - g.x;
        const dy = ball.y - g.y;
        const minDist = ball.r + effectiveR;
        const distSq = dx * dx + dy * dy;
        if (distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq);
          const nx = dist > 1e-6 ? dx / dist : 0;
          const ny = dist > 1e-6 ? dy / dist : -1;
          const pen = minDist - dist;
          ball.x += nx * pen;
          ball.y += ny * pen;

          const rx = nx * effectiveR;
          const ry = ny * effectiveR;
          const vSurfX = -g.omega * ry;
          const vSurfY = g.omega * rx;
          const rvx = ball.vx - vSurfX;
          const rvy = ball.vy - vSurfY;
          const rvn = rvx * nx + rvy * ny;
          if (rvn < 0) {
            const j = -(1 + 0.72) * rvn;
            ball.vx += nx * j;
            ball.vy += ny * j;
            const tx = -ny;
            const ty = nx;
            ball.vx += tx * g.omega * 65;
            ball.vy += ty * g.omega * 65;
            g.flash = 1;
            if (g.hitCooldown <= 0) {
              g.hitCooldown = 0.16;
              this._emit({
                type: 'gear_hit',
                id: g.id,
                x: g.x,
                y: g.y,
                score: 65,
                ballId: ball.id
              });
            }
          }
        }
      }

      // Slingshots
      for (const s of this.slingshots) {
        if (s.layer !== ball.layer) continue;
        this._collideSegment(ball, s.p0.x, s.p0.y, s.p1.x, s.p1.y, 0.72, 0.02, (impact, nx, ny) => {
          if (!this.tilted && s.cooldown <= 0 && impact > 45) {
            const outwardDot = nx * s.activeNormal.x + ny * s.activeNormal.y;
            if (outwardDot > 0.35) {
              ball.vx = s.activeNormal.x * s.impulse + ball.vx * 0.25;
              ball.vy = s.activeNormal.y * s.impulse + ball.vy * 0.25;
              s.flash = 1;
              s.cooldown = 0.1;
              this._emit({
                type: 'slingshot',
                id: s.id,
                score: s.score,
                x: (s.p0.x + s.p1.x) * 0.5,
                y: (s.p0.y + s.p1.y) * 0.5,
                ballId: ball.id
              });
            }
          }
        });
        this._collideSegment(ball, s.p1.x, s.p1.y, s.p2.x, s.p2.y, 0.52, 0.02);
        this._collideSegment(ball, s.p2.x, s.p2.y, s.p0.x, s.p0.y, 0.52, 0.02);
      }

      // Kickbacks
      for (const kb of this.kickbacks) {
        if (!kb.active || kb.cooldown > 0 || ball.layer !== kb.layer) continue;
        if (
          ball.x >= kb.x &&
          ball.x <= kb.x + kb.w &&
          ball.y >= kb.y &&
          ball.y <= kb.y + kb.h &&
          ball.vy > 0
        ) {
          ball.vy = kb.impulseY;
          ball.vx = kb.impulseX;
          kb.cooldown = kb.rechargeTime;
          kb.flash = 1;
          this._emit({
            type: 'kickback',
            id: kb.id,
            x: kb.x + kb.w * 0.5,
            y: kb.y + kb.h * 0.5,
            score: kb.score,
            ballId: ball.id
          });
        }
      }

      // Drop Targets
      for (const dt of this.dropTargets) {
        if (dt.down || dt.layer !== ball.layer) continue;
        this._collideSegment(ball, dt.x1, dt.y1, dt.x2, dt.y2, 0.6, 0.02, () => {
          dt.down = true;
          dt.flash = 1;
          this._emit({
            type: 'drop_target',
            id: dt.id,
            groupId: dt.groupId,
            score: dt.score,
            x: (dt.x1 + dt.x2) * 0.5,
            y: (dt.y1 + dt.y2) * 0.5,
            ballId: ball.id
          });

          const group = this.dropTargets.filter((t) => t.groupId === dt.groupId);
          if (group.length > 0 && group.every((t) => t.down)) {
            for (const t of group) t.resetTimer = 1.6;
            this._emit({
              type: 'drop_target_group',
              groupId: dt.groupId,
              score: dt.groupBonus,
              x: (dt.x1 + dt.x2) * 0.5,
              y: (dt.y1 + dt.y2) * 0.5,
              ballId: ball.id
            });
          }
        });
      }

      // Rollover Lanes
      for (const ro of this.rollovers) {
        if (ro.layer !== ball.layer || ro.cooldown > 0) continue;
        const distSq = (ball.x - ro.x) ** 2 + (ball.y - ro.y) ** 2;
        if (distSq <= (ro.radius + ball.r * 0.45) ** 2) {
          ro.cooldown = 0.45;
          const wasLit = ro.lit;
          ro.lit = true;
          ro.flash = 1;
          this._emit({
            type: 'rollover',
            id: ro.id,
            groupId: ro.groupId,
            score: ro.score,
            newlyLit: !wasLit,
            x: ro.x,
            y: ro.y,
            ballId: ball.id
          });

          const group = this.rollovers.filter((r) => r.groupId === ro.groupId);
          if (group.length > 0 && group.every((r) => r.lit)) {
            for (const r of group) r.lit = false;
            this._emit({
              type: 'rollover_group',
              groupId: ro.groupId,
              score: ro.groupBonus,
              x: ro.x,
              y: ro.y,
              ballId: ball.id
            });
          }
        }
      }

      // Spinners
      for (const sp of this.spinners) {
        if (sp.layer !== ball.layer) continue;
        const halfW = sp.width * 0.5;
        const cos = Math.cos(sp.angle);
        const sin = Math.sin(sp.angle);
        const sx1 = sp.x - cos * halfW;
        const sy1 = sp.y - sin * halfW;
        const sx2 = sp.x + cos * halfW;
        const sy2 = sp.y + sin * halfW;
        const crossed = segmentsIntersect(ball.prevX, ball.prevY, ball.x, ball.y, sx1, sy1, sx2, sy2);
        const cp = closestPointOnSegment(ball.x, ball.y, sx1, sy1, sx2, sy2);
        const near = (ball.x - cp.x) ** 2 + (ball.y - cp.y) ** 2 <= (ball.r + 3) ** 2;

        if (crossed || near) {
          if (!sp.insideBalls.has(ball.id)) {
            sp.insideBalls.add(ball.id);
            const spd = Math.hypot(ball.vx, ball.vy);
            if (spd > 60) {
              sp.spinVel += clamp(spd * 0.045, 10, 52);
              sp.flash = 1;
              this._emit({
                type: 'spinner_hit',
                id: sp.id,
                x: sp.x,
                y: sp.y,
                ballId: ball.id
              });
            }
          }
        } else {
          sp.insideBalls.delete(ball.id);
        }
      }

      // Teleporters
      for (const tp of this.teleporters) {
        if (tp.layer !== ball.layer || tp.cooldown > 0) continue;
        const dist = Math.hypot(ball.x - tp.x, ball.y - tp.y);
        if (dist <= tp.radius + ball.r * 0.35) {
          const target = this.teleporters.find((t) => t.id === tp.targetId);
          if (target) {
            tp.cooldown = 1.1;
            target.cooldown = 1.1;
            tp.flash = 1;
            target.flash = 1;
            const ang = tp.exitAngle;
            ball.x = target.x + Math.cos(ang) * (target.radius + ball.r + 5);
            ball.y = target.y + Math.sin(ang) * (target.radius + ball.r + 5);
            ball.vx = Math.cos(ang) * tp.exitSpeed;
            ball.vy = Math.sin(ang) * tp.exitSpeed;
            ball.trail = [];
            ball.anchorX = ball.x;
            ball.anchorY = ball.y;
            ball.stuckTime = 0;
            this._emit({
              type: 'teleport',
              fromId: tp.id,
              toId: target.id,
              x: target.x,
              y: target.y,
              score: 250,
              ballId: ball.id
            });
            break;
          }
        }
      }

      // Sinkholes (įprasta anga, Viktorinos anga, Slapto kambario portalas)
      for (const sh of this.sinkholes) {
        if (sh.layer !== ball.layer || sh.capturedBallId !== null || sh.cooldown > 0) continue;
        const dist = Math.hypot(ball.x - sh.x, ball.y - sh.y);
        if (dist <= sh.radius * 0.85) {
          sh.capturedBallId = ball.id;
          sh.flash = 1;
          ball.capturedBy = sh.id;
          ball.x = sh.x;
          ball.y = sh.y;
          ball.vx = 0;
          ball.vy = 0;
          ball.anchorX = ball.x;
          ball.anchorY = ball.y;
          ball.stuckTime = 0;

          if (sh.mode === 'quiz') {
            if (sh.quizCooldown > 0) {
              sh.externalHold = false;
              sh.timer = 0.25;
              this._emit({
                type: 'quiz_hole_recharging',
                id: sh.id,
                score: 200,
                remaining: sh.quizCooldown,
                x: sh.x,
                y: sh.y,
                ballId: ball.id
              });
            } else {
              sh.externalHold = true;
              sh.timer = 0;
              this._emit({
                type: 'quiz_hole_enter',
                id: sh.id,
                score: sh.score,
                x: sh.x,
                y: sh.y,
                ballId: ball.id
              });
            }
          } else if (sh.mode === 'secret_portal') {
            if (sh.unlocked) {
              sh.externalHold = true;
              sh.timer = 0;
              this._emit({
                type: 'secret_portal_enter',
                id: sh.id,
                score: sh.score,
                x: sh.x,
                y: sh.y,
                ballId: ball.id
              });
            } else {
              sh.externalHold = false;
              sh.timer = 0.45;
              this._emit({
                type: 'secret_portal_locked',
                id: sh.id,
                score: 80,
                x: sh.x,
                y: sh.y,
                ballId: ball.id
              });
            }
          } else {
            sh.externalHold = false;
            sh.timer = sh.holdTime;
            this._emit({
              type: 'sinkhole_capture',
              id: sh.id,
              mode: sh.mode,
              score: sh.score,
              x: sh.x,
              y: sh.y,
              ballId: ball.id
            });
          }
          break;
        }
      }

      // Stalo Bosas
      if (this.boss && ball.layer === this.boss.layer) {
        const boss = this.boss;
        if (boss.type === 'sphere' && boss.barriersActive) {
          for (const bar of boss.barriers) {
            this._collideSegment(ball, bar.x1, bar.y1, bar.x2, bar.y2, 0.78, 0.02, () => {
              if (boss.barrierHitCooldown <= 0) {
                boss.barrierHitCooldown = 0.2;
                this._emit({
                  type: 'boss_barrier_hit',
                  id: boss.id,
                  x: (bar.x1 + bar.x2) * 0.5,
                  y: (bar.y1 + bar.y2) * 0.5,
                  score: 50,
                  ballId: ball.id
                });
              }
            });
          }
        }

        const hit = this._collideCircleBody(ball, boss.x, boss.y, boss.radius, 0.85, 700);
        if (hit && boss.hitCooldown <= 0) {
          boss.hitCooldown = 0.25;
          let shieldBlocked = false;
          if (boss.type === 'golem') {
            const ang = Math.atan2(hit.ny, hit.nx);
            const diff = Math.atan2(
              Math.sin(ang - boss.shieldAngle),
              Math.cos(ang - boss.shieldAngle)
            );
            if (Math.abs(diff) <= boss.shieldArc * 0.5) {
              shieldBlocked = true;
            }
          }

          if (shieldBlocked) {
            this._emit({
              type: 'boss_shield_hit',
              id: boss.id,
              x: boss.x,
              y: boss.y,
              score: 80,
              ballId: ball.id
            });
          } else {
            boss.flash = 1;
            if (boss.vulnerable && boss.hp > 0) {
              boss.hp -= 1;
              this._emit({
                type: 'boss_hit',
                id: boss.id,
                hp: boss.hp,
                maxHp: boss.maxHp,
                score: boss.scorePerHit,
                x: boss.x,
                y: boss.y,
                ballId: ball.id
              });
              if (boss.hp === 0) {
                this._emit({
                  type: 'boss_defeated',
                  id: boss.id,
                  name: boss.name,
                  score: boss.defeatBonus,
                  x: boss.x,
                  y: boss.y,
                  ballId: ball.id
                });
              }
            } else {
              this._emit({
                type: 'boss_bump',
                id: boss.id,
                score: 150,
                x: boss.x,
                y: boss.y,
                ballId: ball.id
              });
            }
          }
        }
      }

      // Kristalai (Slaptuosiuose kambariuose)
      if (this.crystals.length > 0) {
        let anyCollected = false;
        for (const c of this.crystals) {
          if (c.collected || c.layer !== ball.layer) continue;
          const dist = Math.hypot(ball.x - c.x, ball.y - c.y);
          if (dist <= c.radius + ball.r) {
            c.collected = true;
            anyCollected = true;
            this._emit({
              type: 'crystal',
              id: c.id,
              score: c.score,
              mult: c.mult,
              x: c.x,
              y: c.y,
              ballId: ball.id
            });
          }
        }
        if (anyCollected && this.crystals.every((c) => c.collected)) {
          for (const c of this.crystals) c.collected = false;
          this._emit({
            type: 'crystals_wave_clear',
            score: 1500,
            x: this.width * 0.5,
            y: this.height * 0.5,
            ballId: ball.id
          });
        }
      }

      // Dviaukštės stiklinės rampos (layer 0 <-> layer 1)
      for (const ramp of this.ramps) {
        if (ball.layer === 0 && !ball.capturedBy) {
          const distEntry = Math.hypot(ball.x - ramp.entry.x, ball.y - ramp.entry.y);
          if (distEntry <= ramp.entry.radius) {
            const vAlong = ball.vx * ramp.entry.dirX + ball.vy * ramp.entry.dirY;
            if (vAlong >= ramp.entry.minSpeed) {
              ball.layer = 1;
              ball.activeRampId = ramp.id;
              ball.rampGrace = 0.25;
              ramp.flash = 1;
              this._emit({
                type: 'ramp_enter',
                rampId: ramp.id,
                name: ramp.name,
                x: ramp.entry.x,
                y: ramp.entry.y,
                ballId: ball.id
              });
              break;
            }
          }
        } else if (ball.layer === 1 && ball.activeRampId === ramp.id) {
          const distExit = Math.hypot(ball.x - ramp.exit.x, ball.y - ramp.exit.y);
          if (distExit <= ramp.exit.radius) {
            ball.layer = 0;
            ball.activeRampId = null;
            ramp.flash = 1;
            this._emit({
              type: 'ramp_exit',
              rampId: ramp.id,
              name: ramp.name,
              score: ramp.score,
              x: ramp.exit.x,
              y: ramp.exit.y,
              ballId: ball.id
            });
            break;
          }
          if (ball.rampGrace <= 0) {
            const distEntry = Math.hypot(ball.x - ramp.entry.x, ball.y - ramp.entry.y);
            const vAlong = ball.vx * ramp.entry.dirX + ball.vy * ramp.entry.dirY;
            if (distEntry <= ramp.entry.radius && vAlong < -120) {
              ball.layer = 0;
              ball.activeRampId = null;
              this._emit({
                type: 'ramp_rollback',
                rampId: ramp.id,
                ballId: ball.id
              });
              break;
            }
          }
        }
      }

      this._sanitizeBall(ball);
    }

    // Kamuoliukų tarpusavio susidūrimai (Multiball)
    if (this.balls.length > 1) {
      for (let i = 0; i < this.balls.length; i++) {
        for (let j = i + 1; j < this.balls.length; j++) {
          this._collideTwoBalls(this.balls[i], this.balls[j]);
        }
      }
    }
  }

  step(rawDt) {
    const dt = clamp(Number(rawDt) || 0, 0, MAX_DT);
    if (dt <= 0) return [];

    if (this.hasPlunger && this.plunger.charging) {
      this.plunger.pull = clamp(this.plunger.pull + dt * 1.15, 0, 1);
    }
    if (this.nudgeCooldown > 0) this.nudgeCooldown = Math.max(0, this.nudgeCooldown - dt);
    if (!this.tilted && this.tiltWarnings > 0) {
      this.tiltDecayTimer += dt;
      if (this.tiltDecayTimer >= 8) {
        this.tiltWarnings -= 1;
        this.tiltDecayTimer = 0;
      }
    }

    for (const [k, cd] of this._flipperHitCooldowns.entries()) {
      const next = cd - dt;
      if (next <= 0) this._flipperHitCooldowns.delete(k);
      else this._flipperHitCooldowns.set(k, next);
    }

    for (const g of this.oneWayGates) {
      if (g.flapOpen > 0) g.flapOpen = Math.max(0, g.flapOpen - dt);
    }
    if (this.centerShield.flash > 0) {
      this.centerShield.flash = Math.max(0, this.centerShield.flash - dt * 4);
    }
    for (const b of this.bumpers) {
      if (b.flash > 0) b.flash = Math.max(0, b.flash - dt * 5);
    }
    for (const s of this.slingshots) {
      if (s.flash > 0) s.flash = Math.max(0, s.flash - dt * 5);
      if (s.cooldown > 0) s.cooldown = Math.max(0, s.cooldown - dt);
    }
    for (const kb of this.kickbacks) {
      if (kb.flash > 0) kb.flash = Math.max(0, kb.flash - dt * 4);
      if (kb.cooldown > 0) kb.cooldown = Math.max(0, kb.cooldown - dt);
    }
    for (const g of this.gears) {
      if (g.flash > 0) g.flash = Math.max(0, g.flash - dt * 4);
      if (g.hitCooldown > 0) g.hitCooldown = Math.max(0, g.hitCooldown - dt);
    }
    for (const tp of this.teleporters) {
      if (tp.flash > 0) tp.flash = Math.max(0, tp.flash - dt * 3);
      if (tp.cooldown > 0) tp.cooldown = Math.max(0, tp.cooldown - dt);
    }
    for (const dtTarget of this.dropTargets) {
      if (dtTarget.flash > 0) dtTarget.flash = Math.max(0, dtTarget.flash - dt * 4);
      if (dtTarget.down && dtTarget.resetTimer > 0) {
        dtTarget.resetTimer -= dt;
        if (dtTarget.resetTimer <= 0) {
          dtTarget.down = false;
          dtTarget.resetTimer = 0;
        }
      }
    }
    for (const ro of this.rollovers) {
      if (ro.flash > 0) ro.flash = Math.max(0, ro.flash - dt * 4);
      if (ro.cooldown > 0) ro.cooldown = Math.max(0, ro.cooldown - dt);
    }
    for (const r of this.ramps) {
      if (r.flash > 0) r.flash = Math.max(0, r.flash - dt * 3.5);
    }
    for (const m of this.magnets) {
      m.pulse = (m.pulse + dt * 2.4) % (Math.PI * 2);
    }

    if (this.boss) {
      if (this.boss.flash > 0) this.boss.flash = Math.max(0, this.boss.flash - dt * 4);
      if (this.boss.hitCooldown > 0) this.boss.hitCooldown = Math.max(0, this.boss.hitCooldown - dt);
      if (this.boss.barrierHitCooldown > 0) {
        this.boss.barrierHitCooldown = Math.max(0, this.boss.barrierHitCooldown - dt);
      }
      if (this.boss.type === 'golem') {
        this.boss.shieldAngle = (this.boss.shieldAngle + this.boss.shieldSpeed * dt) % (Math.PI * 2);
      } else if (this.boss.type === 'sphere') {
        this.boss.barrierTimer += dt;
        if (this.boss.barrierTimer >= this.boss.barrierPeriod) {
          this.boss.barrierTimer = 0;
          this.boss.barriersActive = !this.boss.barriersActive;
        }
      }
    }

    for (const c of this.crystals) {
      if (c.orbitCenter && c.orbitRadius > 0) {
        c.orbitAngle = (c.orbitAngle + c.orbitSpeed * dt) % (Math.PI * 2);
        c.x = c.orbitCenter.x + Math.cos(c.orbitAngle) * c.orbitRadius;
        c.y = c.orbitCenter.y + Math.sin(c.orbitAngle) * c.orbitRadius;
      }
    }

    for (let i = this.pulseEffects.length - 1; i >= 0; i--) {
      this.pulseEffects[i].life -= dt;
      if (this.pulseEffects[i].life <= 0) this.pulseEffects.splice(i, 1);
    }

    for (const sp of this.spinners) {
      if (sp.flash > 0) sp.flash = Math.max(0, sp.flash - dt * 4);
      if (sp.spinVel > 0.1) {
        const dAngle = sp.spinVel * dt;
        sp.spinAngle += dAngle;
        sp.revAccum += dAngle;
        sp.spinVel *= Math.exp(-2.8 * dt);
        if (sp.revAccum >= Math.PI * 2) {
          const revs = Math.floor(sp.revAccum / (Math.PI * 2));
          sp.revAccum -= revs * Math.PI * 2;
          this._emit({
            type: 'spinner_rev',
            id: sp.id,
            revs,
            score: sp.scorePerRev * revs,
            x: sp.x,
            y: sp.y
          });
        }
      } else {
        sp.spinVel = 0;
      }
    }

    for (const sh of this.sinkholes) {
      if (sh.flash > 0) sh.flash = Math.max(0, sh.flash - dt * 3);
      if (sh.cooldown > 0) sh.cooldown = Math.max(0, sh.cooldown - dt);
      if (sh.quizCooldown > 0) sh.quizCooldown = Math.max(0, sh.quizCooldown - dt);
      if (sh.capturedBallId !== null && !sh.externalHold) {
        sh.timer -= dt;
        if (sh.timer <= 0) {
          const ball = this.balls.find((b) => b.id === sh.capturedBallId);
          if (ball) {
            const jitter = (Math.random() - 0.5) * 0.12;
            const ang = sh.ejectAngle + jitter;
            ball.capturedBy = null;
            ball.x = sh.x + Math.cos(ang) * (sh.radius + ball.r + 4);
            ball.y = sh.y + Math.sin(ang) * (sh.radius + ball.r + 4);
            ball.vx = Math.cos(ang) * sh.ejectSpeed;
            ball.vy = Math.sin(ang) * sh.ejectSpeed;
            ball.anchorX = ball.x;
            ball.anchorY = ball.y;
            ball.stuckTime = 0;
            this._emit({
              type: 'sinkhole_eject',
              id: sh.id,
              ballId: ball.id,
              x: sh.x,
              y: sh.y
            });
          }
          sh.capturedBallId = null;
          sh.cooldown = 0.65;
        }
      }
    }

    const subDt = dt / SUB_STEPS;
    for (let s = 0; s < SUB_STEPS; s++) {
      this._stepSub(subDt);
    }

    const remainingBalls = [];
    for (const ball of this.balls) {
      if (!ball.capturedBy) {
        const inLane = this.isBallInPlungerLane(ball);
        if (!inLane) {
          if (!isFiniteNum(ball.anchorX) || !isFiniteNum(ball.anchorY)) {
            ball.anchorX = ball.x;
            ball.anchorY = ball.y;
          }
          const moved = Math.hypot(ball.x - ball.anchorX, ball.y - ball.anchorY);
          if (moved > 12) {
            ball.anchorX = ball.x;
            ball.anchorY = ball.y;
            ball.stuckTime = 0;
          } else {
            ball.stuckTime += dt;
            if (ball.stuckTime >= 2.0) {
              if (ball.layer === 1) {
                ball.layer = 0;
                ball.activeRampId = null;
              }
              const centerX = this.hasPlunger ? 372 : this.width * 0.5;
              const towardCenter = ball.x < centerX ? 1 : -1;
              ball.x += towardCenter * 4;
              ball.y -= 4;
              ball.vx = towardCenter * Math.max(240, Math.abs(ball.vx) + 180);
              ball.vy = Math.min(ball.vy - 340, -320);
              ball.anchorX = ball.x;
              ball.anchorY = ball.y;
              ball.stuckTime = 0;
              this._emit({
                type: 'auto_unstuck',
                ballId: ball.id,
                x: ball.x,
                y: ball.y
              });
            }
          }
        } else {
          ball.anchorX = ball.x;
          ball.anchorY = ball.y;
          ball.stuckTime = 0;
        }

        ball.trail.push({ x: ball.x, y: ball.y, layer: ball.layer });
        if (ball.trail.length > 10) ball.trail.shift();

        if (!this.noDrain && !inLane && ball.y - ball.r > this.drainY) {
          this._emit({ type: 'ball_drained', ballId: ball.id });
          continue;
        }
      }
      remainingBalls.push(ball);
    }
    this.balls = remainingBalls;

    const outEvents = this._events;
    this._events = [];
    return outEvents;
  }
}
